import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tipsForDay } from '../src/features/knowledge/daily-tips.ts';

import { ageWeek, mondayOf, weekHighlights } from '../src/features/home/journey-week.ts';

const bundle = JSON.parse(readFileSync(new URL('../docs/content/daily-tips-v1.json', import.meta.url), 'utf8'));

test('daily library rotates once per calendar day within each eligible category', () => {
  const tips = (date, age = 10) => tipsForDay(date, age, false, [], bundle.items);
  const days = Array.from({ length: 21 }, (_, i) => tips('2026-12-' + (i + 10)));
  assert.equal(new Set(days.map(([a]) => a.id)).size, 21);
  assert.equal(new Set(days.map(([, b]) => b.id)).size, 21);
  assert.deepEqual(tips('2026-12-10'), days[0]);
  for (const age of [null, 52, 200]) {
    for (let i = 10; i < 30; i++) assert.ok(tips('2026-12-' + i, age).every((item) => !item.puppyOnly));
  }
  assert.equal(bundle.status, 'draft');
  assert.equal(bundle.items.filter((item) => item.urgent).length, 3);
  assert.ok(bundle.items.every((item) => item.source.startsWith('https://') && item.answer && item.title));
});

test('public home only selects published questions for the right context and never falls back to app questions', () => {
  const published = ['before_homecoming', 'by_age', 'first_days'].map((context) =>
    ({ id: context, context, question: context, answer: 'Svar', sources: [] }));
  for (const before of [true, false]) {
    const tips = tipsForDay('2026-12-18', 10, before, published, []);
    assert.deepEqual(tips.map((item) => item.id), [before ? 'before_homecoming' : 'by_age']);
  }
  assert.deepEqual(tipsForDay('2026-12-18', null, false, [], []), []);
});

test('age weeks follow birth date, calendar weeks start Monday even across a year change', () => {
  assert.equal(mondayOf('2027-01-03'), '2026-12-28');
  assert.equal(mondayOf('2027-01-04'), '2027-01-04');
  assert.equal(ageWeek('2024-02-22', 1).start, '2024-02-29');
  assert.equal(ageWeek('2024-02-22', 1).end, '2024-03-06');
});

test('highlights require full coverage per source, matching dog and local dates', () => {
  const event = { dogId: 'luna', id: 'one', type: 'walk', occurredAt: '2026-12-14T00:01:00' };
  const training = {
    sessions: [{ dog_id: 'luna', performed_at: '2026-12-18T22:00:00' }, { dog_id: 'other', performed_at: event.occurredAt }],
    milestones: [{ dog_id: 'luna', confirmed_at: event.occurredAt }],
  };
  const history = { dogId: 'luna', events: [event, event, { ...event, dogId: 'other', id: 'two' },
    { ...event, id: 'early', occurredAt: '2026-12-13T23:59:59' }, { ...event, id: 'late', occurredAt: '2026-12-19T00:00:00' }],
    hasMore: false, loadedThrough: null, training };
  const summarize = (changes, now = Date.parse('2026-12-18T23:59:59')) =>
    weekHighlights({ ...history, ...changes }, '2026-12-14', '2026-12-18', now);
  assert.equal(summarize({}, Date.parse('2026-12-18T18:00:00')).summary, '1 loggning · 1 delmål');
  assert.match(summarize({}).walkHighlight, /Promenad den 14 dec/);
  assert.deepEqual(summarize({}).dailyLogs, [1, 0, 0, 0, 0]);
  assert.deepEqual(summarize({ events: [] }).dailyLogs, [0, 0, 0, 0, 0]);
  assert.equal(summarize({ events: null }).dailyLogs, null);
  assert.equal(summarize({ hasMore: true, loadedThrough: event.occurredAt }).dailyLogs, null);
  assert.equal(summarize({}).summary, '1 loggning · 1 pass · 1 delmål');
  assert.equal(summarize({}).logCount, 1);
  assert.equal(summarize({}).trainingSummary, '1 pass · 1 delmål');
  assert.equal(summarize({ events: [] }).logCount, 0);
  assert.equal(summarize({ events: null }).logCount, null);
  assert.equal(summarize({ hasMore: true, loadedThrough: event.occurredAt }).logCount, null);
  assert.equal(summarize({ training: null }).trainingSummary, '');
  assert.equal(summarize({ hasMore: true, loadedThrough: event.occurredAt }).summary, '1 pass · 1 delmål');
  assert.equal(summarize({ hasMore: true, loadedThrough: '2026-12-13T23:59:00', training: null }).summary, '1 loggning');
  assert.equal(summarize({ events: null, training: null }).summary, '');
  assert.equal(summarize({ events: null, training: null }).logComplete, false);
});

test('the weekly log chart covers local days through today without counting later entries or training', () => {
  const events = ['2026-12-28T23:59:59', '2026-12-29T00:00:00', '2026-12-29T00:01:00',
    '2027-01-01T10:00:00', '2027-01-01T15:00:00'].map((occurredAt, id) => ({ id, occurredAt, dogId: 'luna', type: 'pee' }));
  const history = { dogId: 'luna', events, hasMore: true, loadedThrough: '2026-12-27T23:58:00', training: null };
  const now = Date.parse('2027-01-01T12:00:00');
  const week = weekHighlights(history, mondayOf('2027-01-01'), '2027-01-01', now);
  assert.deepEqual(week.dailyLogs, [1, 2, 0, 0, 1]);
  assert.equal(week.summary, '4 loggningar');
  assert.deepEqual(weekHighlights(history, '2026-12-28', '2026-12-28', now).dailyLogs, [1]);
});
