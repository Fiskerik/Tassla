import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

const hooks = registerHooks({ resolve(specifier, context, nextResolve) {
  if (specifier.startsWith('.') && !/\.[a-z0-9]+$/i.test(specifier)) return nextResolve(`${specifier}.ts`, context);
  return nextResolve(specifier, context);
} });
const { smartInsight } = await import('../src/features/puppy-log/smart-insights.ts');
hooks.deregister();

const scope = {
  dogId: 'luna', startDate: '2026-03-23', asOf: '2026-03-29T20:00:00Z',
  periodLoaded: true, timezone: 'Europe/Stockholm', chart: 'potty',
};
const event = (day, time, type, extra = {}) => ({
  id: `${day}-${time}-${type}`, type, dogId: 'luna', occurredAt: `2026-03-${day}T${time}:00Z`,
  accidentKinds: null, origin: 'local-test', ...extra,
});
const meals = [23, 24, 25, 26].flatMap((day) => [
  event(day, '06:00', 'food'), event(day, '06:10', 'food'),
  event(day, day === 26 ? '07:01' : '07:00', 'pee'),
]);
const observe = (events, options = {}) => smartInsight({ ...scope, events, ...options });

test('only the first food log each day is used, inclusive 60-minute limit and exact underlying rows', () => {
  const pattern = observe(meals.toReversed());
  assert.equal(pattern.title, 'Kiss efter mat');
  assert.match(pattern.summary, /3 av 4 dagar/);
  assert.deepEqual(pattern.eventIds.toSorted(), meals.filter((_, i) => i < 9 && i % 3 !== 1).map(e => e.id));
  assert.deepEqual(observe([...meals, ...meals]), observe(meals));
  assert.equal(observe(meals, { chart: 'sleep' }), null);
  assert.doesNotMatch(observe([...meals, event(27, '06:00', 'food')])?.summary ?? '', /efter dagens/);
});

test('requires a complete period, three distinct matching days, one dog and real entries', () => {
  assert.equal(observe(meals, { periodLoaded: false }), null);
  assert.equal(observe(meals, { timezone: 'bad' }), null);
  assert.equal(observe(meals, { startDate: '2026-02-29' }), null);
  assert.equal(observe(meals, { startDate: '2026-02-26' }), null);
  assert.equal(observe(meals, { dogId: 'another' }), null);
  const twoDays = meals.slice(0, 6);
  assert.equal(observe([...twoDays, ...twoDays,
    event(25, '07:00', 'pee', { dogId: 'other' }), event(26, '07:00', 'pee', { origin: 'example' }),
    event(27, '07:00', 'accident'), event(28, '07:00', 'pee', { occurredAt: 'bad' }),
    event(22, '07:00', 'pee'), event(30, '07:00', 'pee'),
  ]), null);
});

test('incomplete hours, cross-midnight food and simultaneous timestamps do not create matches', () => {
  const extra = [event(29, '19:50', 'food'), event(29, '19:51', 'pee'), event(26, '22:40', 'food')];
  const result = observe([...meals.slice(0, 9), ...extra, event(26, '23:01', 'pee')]);
  assert.match(result.summary, /3 av 3 dagar/);
  assert.equal(result.eventIds.length, 6);
  const tied = [23, 24, 25].flatMap((day, i) => [event(day, `0${i}:00`, 'food'), event(day, `0${i}:00`, 'pee')]);
  assert.equal(observe(tied), null);
});

test('uses elapsed time over the clock change, and includes only classified pee accidents', () => {
  const spring = [event(29, '00:45', 'food'), event(29, '01:15', 'accident', { accidentKinds: ['poop', 'pee'] })];
  assert.match(observe([...meals.slice(0, 6), ...spring]).summary, /3 av 3 dagar/);
  assert.equal(observe([...meals.slice(0, 6), spring[0], event(29, '01:15', 'accident', { accidentKinds: ['poop'] })]), null);
});

test('first marking uses the local clock, including local midnight, and never claims sleep duration', () => {
  const nights = [event(22, '23:15', 'sleep'), event(23, '23:20', 'sleep'), event(24, '23:51', 'sleep')];
  const result = observe([...nights, event(23, '00:01', 'sleep')], { chart: 'sleep' });
  assert.match(result.summary, /första sömnmarkering .*00.00 och 00.59 på 3 av 3/);
  assert.deepEqual(result.eventIds, nights.map(item => item.id));
  assert.equal(observe(nights), null);
  assert.equal(observe(nights, { chart: 'sleep', startDate: '2026-03-24' }), null);
  const wake = [event(27, '06:00', 'awake'), event(28, '06:30', 'awake'), event(29, '05:55', 'awake')];
  assert.match(observe(wake, { chart: 'sleep' }).summary, /07.00 och 07.59/);
});

test('does not present a weak pattern or treat unlogged days as zeroes', () => {
  const mixed = [23, 24, 25, 26, 27].map((day, i) => event(day, i < 3 ? '08:00' : '12:00', 'poop'));
  assert.equal(observe(mixed), null);
  assert.match(observe(mixed.slice(0, 4)).summary, /bajsmarkering .*3 av 4 loggade dagar/);
});
