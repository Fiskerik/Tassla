import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { registerHooks } from 'node:module';
import { join } from 'node:path';

const resolution = registerHooks({
  resolve(specifier, context, next) {
    const needsExtension = specifier.startsWith('.') && !/\.[a-z0-9]+$/i.test(specifier);
    return next(needsExtension ? `${specifier}.ts` : specifier, context);
  },
});
const { createPassportSnapshot, renderPassportHtml } = await import('../../src/features/passport/passport-model.ts');
resolution.deregister();

const output = process.argv[2];
if (!output) throw new Error('Provide an output directory for the HTML fixtures.');

const createdOn = '2026-12-01';
const periodStart = '2026-11-25';
const events = [
  ['pee', '2026-11-29T07:10'], ['walk', '2026-11-29T07:08'],
  ['pee', '2026-11-29T10:10'], ['poop', '2026-11-29T10:08'],
  ['pee', '2026-11-29T13:40'], ['walk', '2026-11-29T13:35'],
  ['pee', '2026-11-30T08:15'], ['walk', '2026-11-30T08:10'],
  ['pee', '2026-11-30T11:00'], ['poop', '2026-11-30T11:05'],
  ['pee', '2026-11-30T14:00'], ['walk', '2026-11-30T13:56'],
];

// Fixture timestamps are Stockholm wall time during a week with a single UTC offset.
function summarizeFixture(rows) {
  const counts = { pee: 0, poop: 0, walk: 0 };
  const timesByDay = new Map();
  for (const [type, time] of rows) {
    const day = time.slice(0, 10);
    if (day < periodStart || day > createdOn) continue;
    counts[type] += 1;
    if (type !== 'pee') continue;
    const minutes = Number(time.slice(11, 13)) * 60 + Number(time.slice(14, 16));
    timesByDay.set(day, [...(timesByDay.get(day) ?? []), minutes]);
  }
  const intervalsByDay = [...timesByDay.values()].map((times) => {
    times.sort((a, b) => a - b);
    return times.slice(1).map((time, index) => time - times[index]).filter((gap) => gap > 0);
  }).filter((gaps) => gaps.length > 0);
  const intervals = intervalsByDay.flat().sort((a, b) => a - b);
  const middle = Math.floor(intervals.length / 2);
  const median = intervals.length < 3 || intervalsByDay.length < 2 ? null
    : intervals.length % 2 ? intervals[middle] : Math.round((intervals[middle - 1] + intervals[middle]) / 2);
  return { counts, median, intervalCount: intervals.length };
}

const { counts, median, intervalCount } = summarizeFixture(events);
assert.deepEqual({ counts, median, intervalCount }, { counts: { pee: 6, poop: 2, walk: 4 }, median: 180, intervalCount: 4 });
assert.equal(summarizeFixture(events.slice(0, 6)).median, null);
const duration = `${Math.floor(median / 60)} tim${median % 60 ? ` ${median % 60} min` : ''}`;

const input = {
  dog: { id: 'fixture-dog', name: 'Luna', breed_id: 'golden', birth_date: '2026-09-10', age_display_unit: 'weeks' },
  breedName: 'Golden retriever',
  weights: [{ id: 'w1', occurred_on: '2026-11-28', weight_kg: 7.6 }],
  performedHistory: [
    { id: 'h1', event_type: 'vet_visit', occurred_on: '2026-11-16', description: 'Hälsokontroll och vägning.' },
    { id: 'h2', event_type: 'vaccination', occurred_on: '2026-11-03', description: 'Vaccination registrerad av ägaren.' },
  ],
  selection: { profile: true, latestWeight: true, healthHistory: true },
  createdOn,
};
const report = renderPassportHtml(createPassportSnapshot(input));
assert.doesNotMatch(report, /Vardagsmönster|Syntetiskt exempel/);
const example = report
  .replace('<span>Sammanställd från valda avsnitt</span>', '<strong>Syntetiskt exempel</strong>')
  .replace('<section class="history-section">', `<section class="weight-section">
    <div class="section-heading"><h2>Vardagsmönster</h2></div>
    <p class="section-intro">25 november–1 december 2026 · Från loggade händelser</p>
    <p class="section-intro"><strong>${counts.pee}</strong> kisshändelser &nbsp;·&nbsp; <strong>${counts.poop}</strong> bajshändelser &nbsp;·&nbsp; <strong>${counts.walk}</strong> promenader</p>
    <p class="section-intro"><strong>${duration}</strong> i median mellan registrerade kisshändelser samma dag, beräknat på ${intervalCount} intervall.</p>
    <p class="note">Händelser som saknas i loggen ingår inte i sammanställningen.</p>
  </section><section class="history-section">`);
assert.match(example, /3 tim<\/strong> i median/);

const longHistory = Array.from({ length: 50 }, (_, index) => ({
  id: `row-${index}`,
  event_type: 'vet_visit',
  occurred_on: new Date(Date.UTC(2026, 9, 1 + index)).toISOString().slice(0, 10),
  description: `Provanteckning ${index + 1}. `.repeat(8),
}));
const longReport = renderPassportHtml(createPassportSnapshot({ ...input, performedHistory: longHistory }));
await mkdir(output, { recursive: true });
await Promise.all([
  writeFile(join(output, 'tassla-pass.html'), report),
  writeFile(join(output, 'tassla-pass-loggexempel.html'), example),
  writeFile(join(output, 'tassla-pass-lang-historik.html'), longReport),
]);
