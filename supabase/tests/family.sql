begin;
insert into auth.users(id) select ('a1000000-0000-4000-8000-00000000000'||n)::uuid from generate_series(1,4) n;
insert into public.breeds(id,name) values('family-test','Synthetic');
insert into public.dogs(id,name,breed_id,birth_date)
 values('a2000000-0000-4000-8000-000000000001','Mira','family-test','2024-01-01');
insert into public.dog_memberships(dog_id,user_id)
 values('a2000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001');
insert into public.dogs(id,name,breed_id,birth_date)
 values('a2000000-0000-4000-8000-000000000002','Extra','family-test','2024-01-01');
insert into public.dog_memberships(dog_id,user_id)
 values('a2000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000001');
set local role authenticated;
do $$
declare
  owner_id text := 'a1000000-0000-4000-8000-000000000001';
  member_id text := 'a1000000-0000-4000-8000-000000000002';
  sitter_id text := 'a1000000-0000-4000-8000-000000000003';
  dog uuid := 'a2000000-0000-4000-8000-000000000001';
  routine uuid := gen_random_uuid();
  item uuid := gen_random_uuid();
  day_id uuid := gen_random_uuid();
  event_id uuid := gen_random_uuid();
  code text; member uuid; sitter uuid; snapshot jsonb;
begin
  perform set_config('request.jwt.claim.sub',owner_id,true);
  perform public.create_daily_routine_v2(dog,routine,'Kväll',jsonb_build_array(
    jsonb_build_object('id',item,'label','Mat','icon','restaurant-outline')),null,null,null,'Europe/Stockholm');
  insert into public.dog_daily_routine_days(id,dog_id,routine_id,date_key,time_zone)
    values(day_id,dog,routine,(now() at time zone 'Europe/Stockholm')::date,'Europe/Stockholm');
  insert into public.dog_events(id,dog_id,event_type,occurred_at,description) values
    (gen_random_uuid(),dog,'food',clock_timestamp(),'Privat');
  insert into public.dog_memories(dog_id,note) values(dog,'Privat minne');
  code := public.family_invite(dog,'family',true)->>'code';
  member := (public.family_access(dog)->0->>'id')::uuid;
  perform set_config('request.jwt.claim.sub',member_id,true);
  if public.family_preview(code)->>'dogName' <> 'Mira' then raise exception 'Preview'; end if;
  perform public.family_accept(code,'Mika');
  begin perform public.family_today(dog); raise exception 'Pending read'; exception when insufficient_privilege then null; end;
  begin perform public.family_approve(dog,member); raise exception 'Self approval'; exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claim.sub',owner_id,true);
  perform public.family_approve(dog,member);
  code := public.family_invite(dog,'sitter',false)->>'code';
  sitter := (public.family_access(dog)->0->>'id')::uuid;
  perform set_config('request.jwt.claim.sub',sitter_id,true);
  perform public.family_accept(code,'Kim');
  perform set_config('request.jwt.claim.sub',owner_id,true);
  perform public.family_approve(dog,sitter);
  perform set_config('request.jwt.claim.sub',member_id,true);
  begin insert into public.dog_memories(dog_id,note) values(dog,'Får ej skrivas');
    raise exception 'Guest added memory'; exception when insufficient_privilege then null; end;
  if exists(select from public.dog_memories where dog_id=dog) or exists(select from public.dogs where id=dog) or exists(select from public.dog_events where dog_id=dog)
    then raise exception 'Direct access leaked'; end if;
  if public.family_today(dog)->'events' <> '[]' then raise exception 'Earlier activity leaked'; end if;
  begin perform public.family_today('a2000000-0000-4000-8000-000000000002');
    raise exception 'Second dog accessible'; exception when insufficient_privilege then null; end;
  begin perform public.family_invite(dog,'family',true);
    raise exception 'Member invited'; exception when insufficient_privilege then null; end;
  perform public.family_log(dog,event_id,'walk');
  perform public.family_tick(dog,day_id,item,1,true);
  if (public.family_today(dog)#>>'{routines,0,items,0,done}') is distinct from 'true' then raise exception 'Not done'; end if;
  begin perform public.family_tick(dog,day_id,item,1,true); raise exception 'Stale'; exception when serialization_failure then null; end;
  perform public.family_tick(dog,day_id,item,1,false);
  perform set_config('request.jwt.claim.sub',sitter_id,true);
  snapshot := public.family_today(dog);
  if snapshot->'routines' <> '[]' or snapshot#>>'{events,0,actor}' is distinct from 'Mika' or snapshot::text like '%Privat%'
    then raise exception 'Sitter scope'; end if;
  begin perform public.family_tick(dog,day_id,item,1,true); raise exception 'Sitter tick'; exception when insufficient_privilege then null; end;
  begin perform public.family_log(dog,gen_random_uuid(),'weight'); raise exception 'Health'; exception when invalid_parameter_value then null; end;
  begin perform public.family_undo(dog,event_id); raise exception 'Undo by other'; exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claim.sub','a1000000-0000-4000-8000-000000000004',true);
  begin perform public.family_accept(code,'Eva'); raise exception 'Reused code'; exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claim.sub',member_id,true);
  perform public.family_undo(dog,event_id);
  perform public.family_log(dog,event_id,'pee');
  perform set_config('request.jwt.claim.sub',owner_id,true);
  perform public.family_revoke(dog,member);
  perform set_config('request.jwt.claim.sub',member_id,true);
  begin perform public.family_log(dog,gen_random_uuid(),'water'); raise exception 'Revoked'; exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claim.sub',owner_id,true);
  code := public.family_invite(dog,'family',false)->>'code';
  member := (public.family_access(dog)->0->>'id')::uuid;
  perform set_config('request.jwt.claim.sub',member_id,true);
  if (public.family_accept(code,'Mika')->>'check') is distinct from upper(left(member::text,8)) then
    raise exception 'Pairing code mismatch'; end if;
  perform set_config('request.jwt.claim.sub',owner_id,true);
  perform public.family_approve(dog,member);
  perform set_config('request.jwt.claim.sub',member_id,true);
  if public.family_today(dog)->'routines' <> '[]' then raise exception 'Opt-in absent'; end if;
  perform public.family_leave(dog);
  begin perform public.family_today(dog); raise exception 'Left still has access'; exception when insufficient_privilege then null; end;
end;
$$;
reset role;
update private.family_access set expires_at=now()-interval '1 minute' where role='sitter';
set local role authenticated;
set local request.jwt.claim.sub='a1000000-0000-4000-8000-000000000003';
do $$ begin
  if public.family_dogs() <> '[]' then raise exception 'Expired in list'; end if;
  begin perform public.family_today('a2000000-0000-4000-8000-000000000001'); raise exception 'Expired';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
delete from auth.users where id='a1000000-0000-4000-8000-000000000002';
do $$ begin
  if not exists(select from public.dogs where name='Mira') or exists(select from public.dog_events
    where actor_id='a1000000-0000-4000-8000-000000000002') then raise exception 'Member deletion'; end if;
end $$;
delete from auth.users where id='a1000000-0000-4000-8000-000000000001';
do $$ begin
  if exists(select from public.dog_memories where dog_id='a2000000-0000-4000-8000-000000000001') then raise exception 'Memory orphan'; end if;
  if exists(select from private.family_access where dog_id='a2000000-0000-4000-8000-000000000001')
    then raise exception 'Owner deletion'; end if;
end $$;
rollback;
