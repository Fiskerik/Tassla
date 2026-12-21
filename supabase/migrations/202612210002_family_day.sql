-- Shared actions use the existing log and checklist. No direct table grants to guests.
begin;
create table private.family_log_receipts (
  event_id uuid primary key references public.dog_events(id) on delete cascade
);
alter table private.family_log_receipts enable row level security;
revoke all on private.family_log_receipts from public, anon, authenticated;

create function public.family_today(p_dog_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  a private.family_access := private.family_scope(p_dog_id);
  t timestamptz := clock_timestamp();
  d date := (t at time zone 'Europe/Stockholm')::date;
  events jsonb;
  routines jsonb;
begin
  select jsonb_agg(jsonb_build_object('id',e.id,'type',e.event_type,'occurredAt',e.occurred_at,
    'actor',case when e.actor_id = m.user_id then 'Ägare'
      when f.approved_at <= e.occurred_at and (f.expires_at is null or f.expires_at > t) then f.nickname else 'Tidigare medlem' end,
    'mine',e.actor_id = a.account_id and r.event_id is not null) order by e.occurred_at desc,e.id)
    into events from public.dog_events e join public.dog_memberships m on m.dog_id=e.dog_id
    left join private.family_access f on f.dog_id=e.dog_id and f.account_id=e.actor_id
    left join private.family_log_receipts r on r.event_id=e.id
    where e.dog_id=p_dog_id and e.event_type in ('food','walk','water','pee','poop','sleep','awake')
      and e.occurred_at between greatest(d::timestamp at time zone 'Europe/Stockholm',a.approved_at) and t;
  if a.routines then
    select jsonb_agg(jsonb_build_object('id',x.id,'label',x.routine_label_snapshot,'revision',x.routine_day_revision,
      'items',(select jsonb_agg(jsonb_build_object('id',i->>'id','label',i->>'label',
        'done',x.completed_item_ids ? (i->>'id')) order by n)
        from jsonb_array_elements(x.checklist_snapshot) with ordinality as items(i,n))) order by x.id)
      into routines from public.dog_daily_routine_days x where x.dog_id=p_dog_id and x.date_key=d;
  end if;
  return jsonb_build_object('dateKey',d,'events',coalesce(events,'[]'),'routines',coalesce(routines,'[]'));
end;
$$;

create function public.family_log(p_dog_id uuid,p_event_id uuid,p_type text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare a private.family_access := private.family_scope(p_dog_id);
begin
  if p_type is null or p_type not in ('food','walk','water','pee','poop','sleep','awake') then
    raise invalid_parameter_value using message='Invalid activity';
  end if;
  insert into public.dog_events(id,dog_id,actor_id,event_type,occurred_at)
    values(p_event_id,p_dog_id,a.account_id,p_type,clock_timestamp());
  insert into private.family_log_receipts values(p_event_id);
  return true;
end;
$$;

create function public.family_undo(p_dog_id uuid,p_event_id uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare a private.family_access := private.family_scope(p_dog_id);
begin
  delete from public.dog_events e using private.family_log_receipts r
    where e.id=p_event_id and r.event_id=e.id and e.dog_id=p_dog_id and e.actor_id=a.account_id
      and e.event_type in ('food','walk','water','pee','poop','sleep','awake')
      and e.occurred_at >= coalesce(a.approved_at,'-infinity')
      and (e.occurred_at at time zone 'Europe/Stockholm')::date=(clock_timestamp() at time zone 'Europe/Stockholm')::date;
  if not found then raise insufficient_privilege using message='Cannot undo'; end if;
  return true;
end;
$$;

create or replace function private.guard_daily_routine_checklist_day() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_now timestamptz;
  v_routine public.dog_daily_routines%rowtype;
  v_skip public.dog_daily_routine_day_skips%rowtype;
  v_mutation_text text;
  v_mutation_id uuid;
  v_ids_changed boolean;
  v_at_changed boolean;
  v_item_id text;
  v_requested text[] := '{}'::text[];
  v_snapshot_count integer;
  v_completed_count integer;
  v_canonical jsonb;
begin
  if tg_op = 'UPDATE' and (
    new.id is distinct from old.id or new.dog_id is distinct from old.dog_id
    or new.routine_id is distinct from old.routine_id or new.date_key is distinct from old.date_key
    or new.time_zone is distinct from old.time_zone
    or new.routine_label_snapshot is distinct from old.routine_label_snapshot
    or new.checklist_snapshot is distinct from old.checklist_snapshot
    or new.is_recurring_occurrence is distinct from old.is_recurring_occurrence
    or new.routine_revision_snapshot is distinct from old.routine_revision_snapshot
    or new.routine_day_revision is distinct from old.routine_day_revision
    or new.last_state_mutation_id is distinct from old.last_state_mutation_id
  ) then
    raise exception using errcode = '22023', message = 'Daily routine selection snapshot is immutable';
  end if;
  -- RLS still permits only owners to write directly. family_tick is limited
  -- to one item and cannot update the timestamp or definition.
  if not private.owns_dog(new.dog_id) and not (
    tg_op = 'UPDATE' and new.completed_at is not distinct from old.completed_at
    and new.completed_item_ids is distinct from old.completed_item_ids
    and exists(select from private.family_access where dog_id=new.dog_id
      and account_id=auth.uid() and role='family' and approved_at is not null
      and expires_at is null and routines)
  ) then
    raise exception using errcode = '42501', message = 'Dog ownership is required';
  end if;
  perform 1 from public.dogs d where d.id = new.dog_id for update;
  if not exists (select 1 from pg_catalog.pg_timezone_names z where z.name = new.time_zone) then
    raise exception using errcode = '22023', message = 'Expected an IANA time zone';
  end if;

  if tg_op = 'INSERT' then
    select r.* into v_routine from public.dog_daily_routines r
      where r.id = new.routine_id and r.dog_id = new.dog_id for update;
    if not found then raise exception using errcode = '23503', message = 'Routine does not belong to this dog'; end if;
    v_now := pg_catalog.clock_timestamp();
    if new.date_key <> (v_now at time zone new.time_zone)::date then
      raise exception using errcode = '22023', message = 'Daily selection date is no longer today';
    end if;
    select s.* into v_skip from public.dog_daily_routine_day_skips s
      where s.dog_id = new.dog_id and s.routine_id = new.routine_id and s.date_key = new.date_key for update;
    if found then
      if v_skip.date_key <> (v_now at time zone v_skip.time_zone)::date then
        raise exception using errcode = '22023', message = 'Skipped routine date is no longer today';
      end if;
      v_mutation_text := nullif(pg_catalog.current_setting('tassla.daily_routine_skip_mutation_id', true), '');
      v_mutation_id := case when v_mutation_text is null then gen_random_uuid() else v_mutation_text::uuid end;
      new.id := v_skip.day_id;
      new.time_zone := v_skip.time_zone;
      new.routine_label_snapshot := v_skip.routine_label_snapshot;
      new.checklist_snapshot := v_skip.checklist_snapshot;
      new.completed_item_ids := v_skip.completed_item_ids;
      new.completed_at := v_skip.completed_at;
      new.is_recurring_occurrence := v_skip.is_recurring_occurrence;
      new.routine_revision_snapshot := v_skip.routine_revision_snapshot;
      new.routine_day_revision := v_skip.routine_day_revision + 1;
      new.last_state_mutation_id := v_mutation_id;
      delete from public.dog_daily_routine_day_skips s
        where s.dog_id = v_skip.dog_id and s.routine_id = v_skip.routine_id and s.date_key = v_skip.date_key;
      return new;
    end if;
    if new.completed_at is not null then
      raise exception using errcode = '22023', message = 'Routine completion is server controlled';
    end if;
    new.routine_label_snapshot := v_routine.label;
    new.checklist_snapshot := v_routine.checklist;
    new.completed_item_ids := '[]'::jsonb;
    new.completed_at := null;
    new.is_recurring_occurrence := private.is_daily_routine_due(new.date_key, v_routine.repeat_unit,
      v_routine.repeat_interval, v_routine.repeat_anchor_date);
    new.routine_revision_snapshot := v_routine.checklist_revision;
    new.routine_day_revision := 1;
    new.last_state_mutation_id := null;
    return new;
  end if;

  select r.* into v_routine from public.dog_daily_routines r
    where r.id = new.routine_id and r.dog_id = new.dog_id for update;
  if not found then raise exception using errcode = '23503', message = 'Routine does not belong to this dog'; end if;

  v_ids_changed := new.completed_item_ids is distinct from old.completed_item_ids;
  v_at_changed := new.completed_at is distinct from old.completed_at;
  if v_ids_changed and v_at_changed then
    raise exception using errcode = '22023', message = 'Update either checklist completion IDs or legacy completion timestamp';
  end if;
  if not v_ids_changed and not v_at_changed then return new; end if;
  v_now := pg_catalog.clock_timestamp();
  if new.date_key <> (v_now at time zone new.time_zone)::date then
    raise exception using errcode = '22023', message = 'Only today can be marked or undone';
  end if;

  v_snapshot_count := pg_catalog.jsonb_array_length(old.checklist_snapshot);
  if v_ids_changed then
    if pg_catalog.jsonb_typeof(new.completed_item_ids) <> 'array' then
      raise exception using errcode = '22023', message = 'Completion IDs must be an array';
    end if;
    for v_item_id in select value from pg_catalog.jsonb_array_elements_text(new.completed_item_ids) as entries(value) loop
      if v_item_id !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        or not exists (select 1 from pg_catalog.jsonb_array_elements(old.checklist_snapshot) as points(item) where points.item ->> 'id' = v_item_id)
        or v_item_id = any(v_requested) then
        raise exception using errcode = '22023', message = 'Completion ID is invalid or repeated';
      end if;
      v_requested := pg_catalog.array_append(v_requested, v_item_id);
    end loop;
    select coalesce(pg_catalog.jsonb_agg(pg_catalog.to_jsonb(points.item ->> 'id') order by points.ordinality), '[]'::jsonb)
      into v_canonical
      from pg_catalog.jsonb_array_elements(old.checklist_snapshot) with ordinality as points(item, ordinality)
      where points.item ->> 'id' = any(v_requested);
    new.completed_item_ids := v_canonical;
    v_completed_count := pg_catalog.cardinality(v_requested);
    if v_completed_count = v_snapshot_count then
      new.completed_at := coalesce(old.completed_at, v_now);
    else
      new.completed_at := null;
    end if;
    return new;
  end if;

  -- Old binaries toggle only completed_at. Convert their intent to the new ID set.
  if old.completed_at is null and new.completed_at is not null then
    select coalesce(pg_catalog.jsonb_agg(pg_catalog.to_jsonb(points.item ->> 'id') order by points.ordinality), '[]'::jsonb)
      into new.completed_item_ids
      from pg_catalog.jsonb_array_elements(old.checklist_snapshot) with ordinality as points(item, ordinality);
    new.completed_at := v_now;
    return new;
  end if;
  if old.completed_at is not null and new.completed_at is null then
    new.completed_item_ids := '[]'::jsonb;
    return new;
  end if;
  raise exception using errcode = '22023', message = 'Invalid legacy completion transition';
end;
$$;

create function public.family_tick(p_dog_id uuid,p_day_id uuid,p_item_id uuid,p_revision integer,p_done boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  a private.family_access := private.family_scope(p_dog_id);
  x public.dog_daily_routine_days;
begin
  if not a.routines then raise insufficient_privilege using message='No routine access'; end if;
  select * into x from public.dog_daily_routine_days where id=p_day_id and dog_id=p_dog_id
    and date_key=(clock_timestamp() at time zone 'Europe/Stockholm')::date for update;
  if not found or p_done is null or x.routine_day_revision is distinct from p_revision
    or not exists(select from jsonb_array_elements(x.checklist_snapshot) i where i->>'id'=p_item_id::text)
    or (x.completed_item_ids ? p_item_id::text) = p_done then
    raise serialization_failure using message='Refresh checklist';
  end if;
  update public.dog_daily_routine_days set completed_item_ids=case when p_done
    then x.completed_item_ids || jsonb_build_array(p_item_id) else x.completed_item_ids - p_item_id::text end
    where id=x.id and dog_id=p_dog_id;
  return true;
end;
$$;

revoke all on function public.family_today(uuid),public.family_log(uuid,uuid,text),
  public.family_undo(uuid,uuid),public.family_tick(uuid,uuid,uuid,integer,boolean) from public,anon,authenticated;
grant execute on function public.family_today(uuid),public.family_log(uuid,uuid,text),
  public.family_undo(uuid,uuid),public.family_tick(uuid,uuid,uuid,integer,boolean) to authenticated;
commit;
