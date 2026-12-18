-- Development only. Run as postgres. No settings or synthetic records persist.
begin;
insert into auth.users(id, email) values
 ('ea180000-0000-4000-8000-000000000001','poll-1@example.invalid'),
 ('ea180000-0000-4000-8000-000000000002','poll-2@example.invalid');
do $$
declare
  today date := (statement_timestamp() at time zone 'Europe/Stockholm')::date;
  yesterday_question integer := (((today - 1 - date '2026-12-01') % 30) + 30) % 30;
  client_role text;
  relation text;
  verb text;
begin
  foreach client_role in array array['anon','authenticated'] loop
    foreach relation in array array['private.daily_poll_counts','private.daily_poll_voters'] loop
      foreach verb in array array['SELECT','INSERT','UPDATE','DELETE'] loop
        if has_table_privilege(client_role, relation, verb) then raise exception 'Exposed table'; end if;
      end loop;
    end loop;
    if has_function_privilege(client_role, 'private.purge_daily_poll()', 'execute')
      or has_function_privilege(client_role, 'public.daily_poll_v1(date,integer)', 'execute')
      then raise exception 'Unexpected grant before activation'; end if;
  end loop;
  insert into private.daily_poll_counts values (today - 1, 1, yesterday_question, 0, 4);
end;
$$;
grant execute on function public.daily_poll_v1(date, integer) to authenticated;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"ea180000-0000-4000-8000-000000000001","role":"authenticated"}',true);
do $$
declare today date := (statement_timestamp() at time zone 'Europe/Stockholm')::date;
begin
  if public.daily_poll_v1() -> 'results' <> 'null'::jsonb then raise exception 'Four leaked'; end if;
  if public.daily_poll_v1(today - 1, 0) ->> 'voted' <> 'false' then raise exception 'Stale vote accepted'; end if;
  begin
    perform public.daily_poll_v1(today, 4);
    raise exception 'Invalid choice accepted';
  exception when invalid_parameter_value then null; end;
  if public.daily_poll_v1(today, 0) ->> 'voted' <> 'true' then raise exception 'Receipt missing'; end if;
  perform public.daily_poll_v1(today, 1);
end;
$$;
reset role;
do $$
declare today date := (statement_timestamp() at time zone 'Europe/Stockholm')::date;
begin
  if (select sum(votes) from private.daily_poll_counts where poll_day = today) is distinct from 1
    then raise exception 'Duplicate counted'; end if;
  update private.daily_poll_counts set votes = 5 where poll_day = today - 1;
  insert into private.daily_poll_voters values (today - 1, 'ea180000-0000-4000-8000-000000000002');
  insert into private.daily_poll_counts values (today - 2,1,0,0,9);
  perform private.purge_daily_poll();
  if exists(select from private.daily_poll_voters where poll_day < today)
    or exists(select from private.daily_poll_counts where poll_day < today - 1)
    then raise exception 'Retention failed'; end if;
end;
$$;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"ea180000-0000-4000-8000-000000000002","role":"authenticated"}',true);
do $$
declare today date := (statement_timestamp() at time zone 'Europe/Stockholm')::date;
begin
  if public.daily_poll_v1() ->> 'voted' <> 'false' then raise exception 'Account mixup'; end if;
  if public.daily_poll_v1() #>> '{results,0}' is distinct from '5' then raise exception 'Five not visible'; end if;
  perform public.daily_poll_v1(today, 0);
end;
$$;
reset role;
delete from auth.users where id='ea180000-0000-4000-8000-000000000002';
do $$
declare today date := (statement_timestamp() at time zone 'Europe/Stockholm')::date;
begin
  if exists(select from private.daily_poll_voters where account_id='ea180000-0000-4000-8000-000000000002')
    or (select sum(votes) from private.daily_poll_counts where poll_day = today) is distinct from 2
    then raise exception 'Account removal or counter failed'; end if;
end;
$$;
rollback;
