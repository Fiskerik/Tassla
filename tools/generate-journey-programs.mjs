import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const catalog = JSON.parse(readFileSync(new URL('../src/features/training/journey-programs.json', import.meta.url), 'utf8'));
const ids = {
  'valpens-namn': 1,
  'slappt-koppel': 2,
  'paus-pa-filten': 3,
  'hundmoten-med-avstand': 4,
  'nos-mot-hand': 5,
  'sok-med-nosen': 6,
  'hamta-och-byt': 7,
  'frivillig-borstning': 8,
  'seniorens-nosrunda': 9,
};
const id = (prefix, n) => prefix + '000000-0000-4000-8000-' + String(n).padStart(12, '0');
const payload = JSON.stringify(catalog.map(p => {
  const n = ids[p.slug];
  if (!n || p.versionId !== id('72', n) || p.steps.length !== 3) throw new Error(p.slug);
  return { ...p, contentId: id('71', n), steps: p.steps.map((step, i) => ({
    ...step, id: id('73', n * 100 + i + 1), position: i + 1, step_key: p.slug + '-' + (i + 1),
  })) };
}));
if (payload.includes('$payload$') || payload.includes('$journey$')) throw new Error('Invalid delimiter');
const reference = 'ai-assisted-dog-expert:journey-v1:sha256=' + createHash('sha256').update(payload).digest('hex');

for (const publish of [false, true]) {
  const file = new URL('../supabase/content/' + (publish ? 'publish-' : '') + 'journey-programs-v1.sql', import.meta.url);
  const sql = `-- Generated with tools/generate-journey-programs.mjs. See docs/journey-programs-v1.md.
-- ${publish ? 'Owner publication of AI-reviewed content. No human review represented.' : 'Draft import only.'}
begin;
do $journey$
declare
  d jsonb;
  v public.content_versions%rowtype;
  s record;
begin
  perform pg_advisory_xact_lock(hashtextextended('tassla.journey.v1', 0));
${publish ? `  -- Hand-selected profile options for these tracks. Preserve existing names and IDs.
  insert into public.breeds(id, name)
    select 'journey-' || lower(replace(b.name, ' ', '-')), b.name
    from unnest(array[
      'Labrador retriever',
      'Golden retriever',
      'Flatcoated retriever',
      'Nova scotia duck tolling retriever',
      'Curly coated retriever',
      'Border collie',
      'Australian shepherd',
      'Shetland sheepdog',
      'Tysk schäferhund',
      'Australian kelpie',
      'Lagotto romagnolo',
      'Beagle',
      'Tax',
      'Drever',
      'Cocker spaniel',
      'Engelsk springer spaniel',
      'Basset hound',
      'Bichon havanais',
      'Pudel',
      'Shih tzu',
      'Malteser',
      'Lhasa apso',
      'Bichon frisé'
    ]) as b(name)
    where not exists (select 1 from public.breeds old where lower(trim(old.name))=lower(b.name)
      or (b.name='Labrador retriever' and lower(trim(old.name))='labrador')
      or (b.name='Tysk schäferhund' and lower(trim(old.name))='schäfer'))
    on conflict (id) do nothing;
` : ''}  for d in select value from jsonb_array_elements($payload$${payload}$payload$::jsonb) loop
  insert into public.content_items(id, slug, content_type)
    values ((d->>'contentId')::uuid, d->>'slug', 'training_program') on conflict (id) do nothing;
  perform 1 from public.content_items where id=(d->>'contentId')::uuid for update;
  if not exists(select 1 from public.content_items where id=(d->>'contentId')::uuid
      and slug=d->>'slug' and content_type='training_program') then
    raise exception 'Journey content identity differs from existing data';
  end if;

  insert into public.content_versions(id, content_id, version, title, body, min_age_weeks, max_age_weeks, status, is_ai_generated, sources)
    values ((d->>'versionId')::uuid, (d->>'contentId')::uuid, 1,
      d->>'title', d->>'body', (d->>'minAgeWeeks')::integer, (d->>'maxAgeWeeks')::integer, 'draft', true,
      array(select jsonb_array_elements_text(d->'sources'))) on conflict (id) do nothing;
  select * into v from public.content_versions where id=(d->>'versionId')::uuid for update;
  if not found or v.content_id is distinct from (d->>'contentId')::uuid
    or v.version is distinct from 1 or v.title is distinct from d->>'title'
    or v.body is distinct from d->>'body' or v.min_age_weeks is distinct from (d->>'minAgeWeeks')::integer
    or v.max_age_weeks is distinct from (d->>'maxAgeWeeks')::integer or v.is_ai_generated is distinct from true
    or v.sources is distinct from array(select jsonb_array_elements_text(d->'sources'))
    or to_jsonb(v)->>'context' is not null or coalesce(to_jsonb(v)->>'delivery_contract', '1') <> '1'
    or v.status not in ('draft', 'published') then
    raise exception 'Journey version differs from generated content';
  end if;
  if v.status='draft' and (v.reviewed_at is not null or v.review_reference is not null or v.published_at is not null) then
    raise exception 'Journey draft already contains review or publication metadata';
  end if;
${publish ? `  if v.status='published' and (v.review_reference is distinct from '${reference}' or v.reviewed_at is null or v.published_at is null) then
    raise exception 'Published journey provenance differs';
  end if;` : ''}
  if exists(select 1 from public.content_breed_targets where content_version_id=v.id) then
    raise exception 'Journey program must not have unexpected breed targets';
  end if;

  if v.status='draft' then
    for s in select * from jsonb_to_recordset(d->'steps') as x(id uuid, step_key text, position integer, title text, instruction text) loop
      insert into public.training_steps(id, program_version_id, step_key, position, title, instruction)
        values (s.id, v.id, s.step_key, s.position, s.title, s.instruction) on conflict (id) do nothing;
    end loop;
  end if;
  if (select count(*) from public.training_steps where program_version_id=v.id) <> 3
    or exists(select 1 from jsonb_to_recordset(d->'steps') as x(id uuid, step_key text, position integer, title text, instruction text)
      where not exists(select 1 from public.training_steps t where t.id=x.id and t.program_version_id=v.id
        and t.step_key=x.step_key and t.position=x.position and t.title=x.title and t.instruction=x.instruction)) then
    raise exception 'Journey steps differ from generated content';
  end if;
${publish ? `
  if v.status='draft' then
    update public.content_versions set status='published', reviewed_at=transaction_timestamp(),
      published_at=clock_timestamp(), review_reference='${reference}' where id=v.id and status='draft';
  end if;` : ''}
  end loop;
end;
$journey$;
commit;
`;
  if (!process.argv.includes('--check')) writeFileSync(file, sql);
  else if (readFileSync(file, 'utf8').replaceAll('\r\n', '\n') !== sql) throw new Error(file.pathname);
}
