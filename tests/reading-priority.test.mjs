import test from 'node:test';
import assert from 'node:assert/strict';
import { articleMatch, matchesArticleRules } from '../src/content/article-targeting.ts';
import { ageMatch, compareReading, readingReason } from '../src/content/reading-priority.ts';
import { recommendedDevelopmentReading } from '../src/features/home/development-content.ts';

const ageRule = (min, max) => ({
  min_age_weeks: min, max_age_weeks: max, event_kind: 'none', start_days: null, end_days: null,
});
const arrival = { ...ageRule(8, 24), event_kind: 'expected_homecoming', start_days: -7, end_days: 0 };
const today = '2026-12-14';

test('only the strongest rule that actually matched explains a recommendation', () => {
  const rules = [ageRule(0, null), ageRule(10, null), ageRule(8, 52), arrival, ageRule(7, 11), ageRule(8, 12)];
  for (const order of [rules, rules.toReversed()]) {
    for (const date of [today, '2026-12-21']) {
      assert.equal(readingReason(articleMatch(order, 11, date, today)), 'Inför hemkomsten');
    }
    for (const date of [null, '2026-02-31', '2026-12-13', '2026-12-22']) {
      assert.equal(readingReason(articleMatch(order, 11, date, today)), '8–12 veckor');
    }
    assert.equal(readingReason(articleMatch(order, 14, null, today)), '8–52 veckor');
    assert.equal(readingReason(articleMatch(order, 60, null, today)), 'Från 10 veckor');
    assert.deepEqual(articleMatch(order, null, today, today), { kind: 'general' });
  }
  assert.equal(readingReason(ageMatch(0, null)), undefined);
  assert.equal(readingReason(undefined), undefined);
  assert.equal(readingReason(ageMatch(1, 1)), '1 vecka');
  assert.equal(readingReason(ageMatch(1, null)), 'Från 1 vecka');
});

test('malformed rules, ages and dates cannot create a reason or suppress a valid rule', () => {
  const invalid = [null, {}, ageRule(-1, 12), ageRule(12, 8), ageRule(0.5, 12),
    { ...arrival, end_days: 1 }, { ...arrival, start_days: -366 }, { ...arrival, event_kind: 'none' }];
  for (const rules of [invalid, [], undefined, 'invalid']) {
    assert.equal(articleMatch(rules, 11, today, today), undefined);
    assert.equal(matchesArticleRules(rules, 11, today, today), false);
  }
  assert.equal(articleMatch([arrival], 11, today, '2026-02-29'), undefined);
  for (const age of [null, NaN, -1, 8.5]) assert.equal(articleMatch([arrival], age, today, today), undefined);
  assert.deepEqual(articleMatch([...invalid, ageRule(8, 12)], 11, today, today), ageMatch(8, 12));
});

test('shared ranking uses stable content and version keys, keeps review rows last and preserves inputs', () => {
  const item = (id, readingMatch, contentId = id, version = 1) =>
    Object.freeze({ id, contentId, version, title: id, contentType: 'article', recommended: true, readingMatch });
  const rows = Object.freeze([
    item('a-review'), item('b-general', ageMatch(0, null)), item('c-from', ageMatch(6, null)),
    item('d-wide', ageMatch(0, 52)), item('e', ageMatch(8, 12), 'beta'),
    item('f', ageMatch(8, 12), 'alpha'), item('g', ageMatch(8, 12), 'alpha', 2),
    item('h', ageMatch(8, 12), 'alpha', 2), item('z', { kind: 'homecoming' }),
  ]);
  const expected = ['z', 'g', 'h', 'f', 'e', 'd-wide', 'c-from', 'b-general', 'a-review'];
  for (const input of [rows, rows.toReversed()]) {
    assert.deepEqual(input.toSorted(compareReading).map(({ id }) => id), expected);
    assert.deepEqual(recommendedDevelopmentReading([
      { ...rows.at(-1), id: 'checklist', contentType: 'checklist' },
      { ...rows.at(-1), id: 'ineligible', recommended: false }, ...input,
    ]).map(({ id }) => id), expected);
  }
});
