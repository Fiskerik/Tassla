-- V2 has three votes. Looking at results never creates a voting receipt.
begin;
alter table private.daily_poll_counts
  drop constraint daily_poll_counts_version_check,
  add constraint daily_poll_counts_version_check check (version = 1 or (version = 2 and choice < 3)),
  add column published_votes integer not null default 0 check (published_votes between 0 and votes);

create function public.daily_poll_v2(p_expected_day date default null, p_choice integer default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  owner_id uuid := auth.uid();
  today date := (statement_timestamp() at time zone 'Europe/Stockholm')::date;
  current_question integer := (((today - date '2026-12-01') % 30) + 30) % 30;
  current_results jsonb;
  results jsonb;
begin
  if owner_id is null or coalesce(auth.jwt() ->> 'is_anonymous', 'false') <> 'false' then
    raise exception 'Sign in required' using errcode = '42501';
  end if;
  if p_choice is not null and p_expected_day = today then
    if p_choice not between 0 and 2 then
      raise exception 'Invalid option' using errcode = '22023';
    end if;
    insert into private.daily_poll_voters(poll_day, account_id)
      values (today, owner_id) on conflict do nothing;
    if found then
      -- Serialize the three counters so only whole batches of five are visible during voting.
      perform pg_advisory_xact_lock(20261221, today - date '2026-12-01');
      insert into private.daily_poll_counts as c (poll_day, version, question, choice, votes)
        values (today, 2, current_question, p_choice, 1)
        on conflict (poll_day, version, question, choice) do update set votes = c.votes + 1;
      if (select sum(votes - published_votes) from private.daily_poll_counts
          where poll_day = today and version = 2 and question = current_question) >= 5 then
        update private.daily_poll_counts set published_votes = votes
          where poll_day = today and version = 2 and question = current_question;
      end if;
    end if;
  end if;

  select jsonb_agg(coalesce(c.published_votes, 0) order by n.i) into current_results
  from generate_series(0, 2) as n(i)
  left join private.daily_poll_counts c on c.poll_day = today
    and c.version = 2 and c.question = current_question and c.choice = n.i
  having sum(c.published_votes) >= 5;

  select jsonb_agg(coalesce(c.votes, 0) order by n.i) into results
  from generate_series(0, 2) as n(i)
  left join private.daily_poll_counts c on c.poll_day = today - 1
    and c.version = 2 and c.question = (current_question + 29) % 30 and c.choice = n.i
  having sum(c.votes) >= 5;

  return jsonb_build_object('day', today, 'voted', exists (
    select 1 from private.daily_poll_voters where poll_day = today and account_id = owner_id
  ), 'currentResults', current_results, 'results', results);
end;
$$;
-- Same opt-in activation and retention requirements as v1.
revoke all on function public.daily_poll_v2(date, integer) from public, anon, authenticated;
commit;
