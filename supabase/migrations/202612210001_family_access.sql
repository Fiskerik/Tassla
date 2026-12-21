-- Only authenticated RPCs expose this data. An invitation is never an ownership row.
begin;

create table private.family_access (
  id uuid primary key default gen_random_uuid(),
  dog_id uuid not null references public.dog_memberships(dog_id) on delete cascade,
  role text not null check (role in ('family','sitter')),
  routines boolean not null check (role = 'family' or not routines),
  code_hash bytea unique,
  account_id uuid references auth.users(id) on delete cascade,
  nickname text,
  approved_at timestamptz,
  expires_at timestamptz,
  unique (dog_id, account_id),
  check ((account_id is null) = (code_hash is not null)),
  check ((account_id is null) = (nickname is null)),
  check (approved_at is null or account_id is not null),
  check ((expires_at is null) = (approved_at is not null and role = 'family'))
);
create index family_by_account on private.family_access(account_id);
create index family_expiry on private.family_access(expires_at) where expires_at is not null;
alter table private.family_access enable row level security;
revoke all on private.family_access from public, anon, authenticated;

create function private.family_user() returns uuid
language plpgsql set search_path = '' as $$
declare v_user uuid := auth.uid();
begin
  if coalesce(auth.jwt()->>'is_anonymous', 'false') <> 'false'
    or not exists(select from auth.users where id = v_user) then
    raise insufficient_privilege using message = 'Sign in required';
  end if;
  return v_user;
end;
$$;

create function private.family_owner(p_dog_id uuid) returns void
language plpgsql set search_path = '' as $$
begin
  perform private.family_user();
  if not private.owns_dog(p_dog_id) then
    raise insufficient_privilege using message = 'Owner required';
  end if;
  perform from public.dogs where id = p_dog_id for update;
  if not found then raise insufficient_privilege using message = 'Owner required'; end if;
end;
$$;

-- Hold the membership through each operation. Recheck after waiting on revocation.
create function private.family_scope(p_dog_id uuid) returns private.family_access
language plpgsql set search_path = '' as $$
declare
  v_user uuid := private.family_user();
  v_scope private.family_access;
begin
  if private.owns_dog(p_dog_id) then
    v_scope.dog_id := p_dog_id;
    v_scope.account_id := v_user;
    v_scope.role := 'owner';
    v_scope.routines := true;
    return v_scope;
  end if;
  select * into v_scope from private.family_access
    where account_id = v_user and dog_id = p_dog_id and approved_at is not null for share;
  if not found or v_scope.expires_at <= clock_timestamp() then
    raise insufficient_privilege using message = 'Access unavailable';
  end if;
  return v_scope;
end;
$$;

create function private.purge_family_access() returns void
language sql security definer set search_path = '' as $$
  delete from private.family_access where expires_at <= clock_timestamp()
$$;

create function public.family_invite(p_dog_id uuid, p_role text, p_routines boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_code text := replace(gen_random_uuid()::text, '-', '');
  v_expiry timestamptz;
begin
  perform private.family_owner(p_dog_id);
  if p_role is null or p_role not in ('family','sitter') or p_routines is null
    or (p_role = 'sitter' and p_routines) then
    raise invalid_parameter_value using message = 'Invalid role or routine preference';
  end if;
  delete from private.family_access where dog_id = p_dog_id and expires_at <= clock_timestamp();
  v_expiry := clock_timestamp() + interval '24 hours';
  insert into private.family_access(dog_id, role, routines, code_hash, expires_at)
    values(p_dog_id, p_role, p_routines, sha256(convert_to(v_code, 'UTF8')), v_expiry);
  return jsonb_build_object('code', v_code, 'expiresAt', v_expiry);
end;
$$;

create function private.family_code(p_code text) returns private.family_access
language plpgsql set search_path = '' as $$
declare
  v_user uuid := private.family_user();
  v_access private.family_access;
begin
  if char_length(p_code) = 32 then
    select * into v_access from private.family_access
      where code_hash = sha256(convert_to(lower(p_code), 'UTF8')) for update;
  end if;
  if v_access.id is null or v_access.expires_at <= clock_timestamp()
    or private.owns_dog(v_access.dog_id)
    or exists(select from private.family_access where dog_id = v_access.dog_id
      and account_id = v_user and (expires_at is null or expires_at > clock_timestamp())) then
    raise insufficient_privilege using message = 'Invitation unavailable';
  end if;
  return v_access;
end;
$$;

create function public.family_preview(p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_access private.family_access := private.family_code(p_code);
begin
  return jsonb_build_object('dogName', (select name from public.dogs where id = v_access.dog_id),
    'role', v_access.role, 'routines', v_access.routines, 'expiresAt', v_access.expires_at);
end;
$$;

create function private.family_summary(a private.family_access, dog_name text) returns jsonb
language sql set search_path = '' as $$
  select jsonb_build_object('dogId', a.dog_id, 'check', upper(left(a.id::text,8)), 'dogName', dog_name, 'role', a.role,
    'routines', a.routines, 'expiresAt', a.expires_at, 'nickname', a.nickname, 'pending', a.approved_at is null)
$$;

create function public.family_accept(p_code text, p_nickname text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_access private.family_access := private.family_code(p_code);
  v_name text := btrim(p_nickname);
begin
  if v_name is null or char_length(v_name) not between 1 and 24
    or v_name ~ '[[:cntrl:]]' or v_name !~ '[^[:space:]]'
    or lower(v_name) in ('ägare','du','tidigare medlem') then
    raise invalid_parameter_value using message = 'Invalid nickname';
  end if;
  delete from private.family_access where dog_id = v_access.dog_id and account_id = auth.uid()
    and expires_at <= clock_timestamp();
  update private.family_access set account_id = auth.uid(), nickname = v_name, code_hash = null
    where id = v_access.id and expires_at > clock_timestamp() returning * into v_access;
  if not found then raise insufficient_privilege using message = 'Invitation unavailable'; end if;
  return private.family_summary(v_access, (select name from public.dogs where id = v_access.dog_id));
exception when unique_violation then
  raise insufficient_privilege using message = 'Invitation unavailable';
end;
$$;

create function public.family_dogs() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.family_user();
begin
  delete from private.family_access where account_id=v_user and expires_at<=clock_timestamp();
  return (select coalesce(jsonb_agg(private.family_summary(a, d.name) order by d.name, a.id), '[]')
    from private.family_access a join public.dogs d on d.id = a.dog_id
    where a.account_id = v_user and (a.expires_at is null or a.expires_at > clock_timestamp()));
end;
$$;

create function public.family_access(p_dog_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform private.family_owner(p_dog_id);
  delete from private.family_access where dog_id=p_dog_id and expires_at<=clock_timestamp();
  return (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'role', role, 'routines', routines,
    'nickname', nickname, 'pending', approved_at is null, 'expiresAt', expires_at)
    order by approved_at nulls first, expires_at, id), '[]')
    from private.family_access where dog_id = p_dog_id and (expires_at is null or expires_at > clock_timestamp()));
end;
$$;

create function public.family_approve(p_dog_id uuid, p_id uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_now timestamptz;
begin
  perform private.family_owner(p_dog_id);
  v_now := clock_timestamp();
  update private.family_access set approved_at = v_now,
    expires_at = case when role = 'sitter' then v_now + interval '24 hours' end
    where dog_id = p_dog_id and id = p_id and account_id is not null
      and approved_at is null and expires_at > v_now;
  if not found then raise insufficient_privilege using message = 'Request unavailable'; end if;
  return true;
end;
$$;

create function public.family_revoke(p_dog_id uuid, p_id uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform private.family_owner(p_dog_id);
  delete from private.family_access where dog_id = p_dog_id and id = p_id;
  if not found then raise insufficient_privilege using message = 'Access unavailable'; end if;
  return true;
end;
$$;

create function public.family_leave(p_dog_id uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.family_user();
begin
  delete from private.family_access where dog_id = p_dog_id and account_id = v_user;
  if not found then raise insufficient_privilege using message = 'Access unavailable'; end if;
  return true;
end;
$$;

revoke all on function private.family_user(), private.family_owner(uuid), private.family_scope(uuid),
  private.family_code(text), private.family_summary(private.family_access,text), private.purge_family_access()
  from public, anon, authenticated;
grant execute on function private.purge_family_access() to service_role;
revoke all on function public.family_invite(uuid,text,boolean), public.family_preview(text),
  public.family_accept(text,text), public.family_dogs(), public.family_access(uuid),
  public.family_approve(uuid,uuid), public.family_revoke(uuid,uuid), public.family_leave(uuid)
  from public, anon, authenticated;
grant execute on function public.family_invite(uuid,text,boolean), public.family_preview(text),
  public.family_accept(text,text), public.family_dogs(), public.family_access(uuid),
  public.family_approve(uuid,uuid), public.family_revoke(uuid,uuid), public.family_leave(uuid)
  to authenticated;
commit;
