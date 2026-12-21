-- Owner-only keepsakes. Family RPCs have no access path to this table.
begin;
create table public.dog_memories (
  id uuid primary key default gen_random_uuid(),
  dog_id uuid not null references public.dogs(id) on delete cascade,
  created_at timestamptz not null default now(),
  note text not null check (char_length(btrim(note)) between 1 and 280),
  photo text check (photo is null or (char_length(photo) between 4 and 360000
    and photo like '/9j/%' and photo !~ '[^a-zA-Z0-9+/=]'))
);
create index dog_memories_recent on public.dog_memories(dog_id,created_at desc,id desc);
alter table public.dog_memories enable row level security;
revoke all on public.dog_memories from public,anon,authenticated;
grant select, delete, insert(id,dog_id,note,photo) on public.dog_memories to authenticated;
create policy memory_owner on public.dog_memories for all to authenticated
  using (private.owns_dog(dog_id)) with check (private.owns_dog(dog_id));
commit;
