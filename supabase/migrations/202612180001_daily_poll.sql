-- V1 question order and option counts are fixed in daily-poll.ts.
begin;
create table private.daily_poll_voters (
  poll_day date not null,
  account_id uuid not null references auth.users(id) on delete cascade,
  primary key (poll_day, account_id)
);

create table private.daily_poll_counts (
  poll_day date not null,
  version smallint not null check (version = 1),
  question smallint not null check (question between 0 and 29),
  choice smallint not null check (choice >= 0 and choice < case when question in (19,24) then 4 else 3 end),
  votes integer not null check (votes > 0),
  primary key (poll_day, version, question, choice)
);

alter table private.daily_poll_voters enable row level security;
alter table private.daily_poll_counts enable row level security;
revoke all on private.daily_poll_voters, private.daily_poll_counts from public, anon, authenticated;

create function public.daily_poll_v1(p_expected_day date default null, p_choice integer default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  owner_id uuid := auth.uid();
  today date := (statement_timestamp() at time zone 'Europe/Stockholm')::date;
  current_question integer := (((today - date '2026-12-01') % 30) + 30) % 30;
  previous_question integer := (current_question + 29) % 30;
  results jsonb;
begin
  if owner_id is null or coalesce(auth.jwt() ->> 'is_anonymous', 'false') <> 'false' then
    raise exception 'Sign in required' using errcode = '42501';
  end if;
  -- The submitted date only fences stale ballots. It never determines the voting day.
  if p_choice is not null and p_expected_day = today then
    if p_choice < 0 or p_choice >= (case when current_question in (19,24) then 4 else 3 end) then
      raise exception 'Invalid option' using errcode = '22023';
    end if;
    insert into private.daily_poll_voters(poll_day, account_id)
      values (today, owner_id) on conflict do nothing;
    if found then
      insert into private.daily_poll_counts as c (poll_day, version, question, choice, votes)
        values (today, 1, current_question, p_choice, 1)
        on conflict (poll_day, version, question, choice) do update set votes = c.votes + 1;
    end if;
  end if;

  select jsonb_agg(coalesce(c.votes, 0) order by n.i) into results
  from generate_series(0, case when previous_question in (19,24) then 3 else 2 end) as n(i)
  left join private.daily_poll_counts c on c.poll_day = today - 1
    and c.version = 1 and c.question = previous_question and c.choice = n.i
  having sum(c.votes) >= 5;

  return jsonb_build_object('day', today, 'voted', exists (
    select 1 from private.daily_poll_voters where poll_day = today and account_id = owner_id
  ), 'results', results);
end;
$$;

create function private.purge_daily_poll() returns void
language plpgsql security definer set search_path = '' as $$
declare today date := (statement_timestamp() at time zone 'Europe/Stockholm')::date;
begin
  delete from private.daily_poll_voters where poll_day < today;
  delete from private.daily_poll_counts where poll_day < today - 1;
end;
$$;

-- Intentionally closed until activation review and a verified retention job.
revoke all on function public.daily_poll_v1(date, integer) from public, anon, authenticated;
revoke all on function private.purge_daily_poll() from public, anon, authenticated;
commit;
