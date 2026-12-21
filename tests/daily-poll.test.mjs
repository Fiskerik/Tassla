import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pollForDay, parsePoll, percentages } from '../src/features/knowledge/daily-poll.ts';
import { pollRequest } from '../src/features/knowledge/poll-api.ts';
import { localDateAtTimeZone } from '../src/features/puppy-log/insights-model.ts';

test('v2 contains 30 everyday questions with exactly three distinct answers each', () => {
  const polls = Array.from({ length: 30 }, (_, i) => pollForDay('2026-12-' + String(i + 1).padStart(2, '0')));
  assert.equal(new Set(polls.map((q) => q.title)).size, 30);
  polls.forEach(({ title, options, index }, i) => {
    assert.equal(index, i);
    assert.doesNotMatch(title, /tassla|appen|logga|kostråd|träningstips/i);
    assert.equal(options.length, 3);
    assert.equal(new Set(options).size, options.length);
  });
  assert.equal(pollForDay('2026-12-31').title, polls[0].title);
  assert.equal(pollForDay('2026-11-30').title, polls.at(-1).title);
  assert.throws(() => pollForDay('2026-02-31'));
  const sql = readFileSync('supabase/migrations/202612210004_daily_poll_v2.sql', 'utf8');
  assert.match(sql, /p_choice not between 0 and 2/);
  assert.match(sql, /having sum\(c.votes\) >= 5/);
});

test('one date throughout both Stockholm DST transitions', () => {
  const key = (utc) => localDateAtTimeZone(new Date(utc), 'Europe/Stockholm');
  assert.equal(key('2026-03-28T23:00:00Z'), '2026-03-29');
  assert.equal(key('2026-03-29T21:59:59Z'), '2026-03-29');
  assert.equal(key('2026-03-29T22:00:00Z'), '2026-03-30');
  assert.equal(key('2026-10-24T22:00:00Z'), '2026-10-25');
  assert.equal(key('2026-10-25T22:59:59Z'), '2026-10-25');
  assert.equal(key('2026-10-25T23:00:00Z'), '2026-10-26');
});

test('both days enforce threshold, validated counts, percentages sum to 100', () => {
  const snapshot = (results) => parsePoll({ day: '2026-12-18', voted: false, results, currentResults: results });
  assert.equal(snapshot([2, 1, 1]).results, null);
  assert.deepEqual(snapshot([5, 0, 0]).results, [5, 0, 0]);
  assert.equal(snapshot([2, 1, 1]).currentResults, null);
  assert.deepEqual(snapshot([2, 2, 1]).currentResults, [2, 2, 1]);
  assert.throws(() => parsePoll({ day: '2026-12-20', voted: false, results: null, currentResults: [2, 2, 1, 3] }));
  assert.deepEqual(percentages([1, 1, 2]), []);
  assert.deepEqual(percentages([2, 2, 2]), [34, 33, 33]);
  assert.deepEqual(percentages([2, 0, 1, 2]), [40, 0, 20, 40]);
  for (const counts of [[6, -1, 0], [1, 5], [2, 2, 1.1], [1, 2, '3']]) assert.throws(() => snapshot(counts));
});

test('client fences changed accounts and never sends dog data or guesses a receipt', async () => {
  const day = '2026-12-18';
  let active = true;
  let calls = 0;
  let response = { day, voted: false, results: null, currentResults: null };
  const client = { rpc(name, args) {
    calls++;
    assert.equal(name, 'daily_poll_v2');
    assert.deepEqual(args, { p_expected_day: day, p_choice: 1 });
    return { abortSignal: () => Promise.resolve({ data: response }) };
  } };
  const request = pollRequest(client, () => active);
  await assert.rejects(request(day, 1), /not confirmed/);
  response = { ...response, voted: true };
  const pending = request(day, 1);
  active = false;
  await assert.rejects(pending, /unavailable/);
  await assert.rejects(request(day, 1), /Account changed/);
  assert.equal(calls, 2);
  active = true;
  response = { ...response, day: '2026-12-19', voted: false };
  assert.equal((await request(day, 1)).voted, false);
});

test('viewing results is read-only and the fourth action is never a ballot', async () => {
  const day = '2026-12-20';
  const calls = [];
  const request = pollRequest({ rpc(name, args) {
    calls.push([name, args]);
    const data = { day, voted: false, results: null, currentResults: [3, 1, 1] };
    return { abortSignal: () => Promise.resolve({ data }) };
  } }, () => true);
  assert.equal((await request(day)).voted, false);
  for (const invalid of [-1, 1.5, 3, 4]) await assert.rejects(request(day, invalid), /Invalid vote/);
  assert.deepEqual(calls, [['daily_poll_v2', { p_expected_day: day, p_choice: null }]]);
});
