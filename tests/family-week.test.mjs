import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { createClient } from '@supabase/supabase-js';

const hooks = registerHooks({
  resolve(specifier, context, next) {
    return next(specifier.startsWith('.') && !/\.[a-z0-9]+$/i.test(specifier) ? specifier + '.ts' : specifier, context);
  },
});
const { familyService, inviteCode, validAlias, familyTime } = await import('../src/features/family/family-service.ts');
const { dayFocus, journeyWeekDetail } = await import('../src/features/home/journey-week-detail.ts');
hooks.deregister();

test('private invite code, reserved roles and Stockholm day', () => {
  assert.equal(inviteCode(' ' + 'A1'.repeat(16) + ' '), 'a1'.repeat(16));
  assert.equal(inviteCode('0'.repeat(16) + '\n' + '1'.repeat(16)), '0'.repeat(16) + '1'.repeat(16));
  for (const bad of ['12', 'g'.repeat(32), 'a'.repeat(33)]) assert.equal(inviteCode(bad), null);
  for (const bad of [' Du ', 'Ägare', 'Tidigare medlem', 'X\nY', 'a'.repeat(25)]) assert.equal(validAlias(bad), false);
  assert.equal(validAlias('Åsa'), true);
  assert.equal(familyTime('2026-06-02T22:30:00Z'), '00:30');
});

test('RPC requests never grant a sitter routines or post a client-selected account', async () => {
  const calls = [];
  const client = createClient('https://example.invalid','synthetic', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: async (url, init) => {
      calls.push([new URL(url).pathname.split('/').pop(),JSON.parse(init.body)]);
      return Response.json(calls.length === 4 ? { code: '42501' } : true, { status: calls.length === 4 ? 403 : 200 });
    } },
  });
  try {
    const api = familyService(client);
    await api.invite('dog', 'sitter', true);
    await api.accept('code',' Kim ');
    await api.tick('dog',{ id: 'day', revision: 3 },{ id: 'point', done: true });
    await assert.rejects(api.today('other'), /42501/);
    assert.deepEqual(calls, [
      ['family_invite',{ p_dog_id:'dog',p_role:'sitter',p_routines:false }],
      ['family_accept',{ p_code:'code',p_nickname:'Kim' }],
      ['family_tick',{ p_dog_id:'dog',p_day_id:'day',p_item_id:'point',p_revision:3,p_done:false }],
      ['family_today',{ p_dog_id:'other' }],
    ]);
  } finally { await client.auth.dispose(); }
});

test('daily focus respects planned arrival, stage change and first birthday', () => {
  const dog = { birth_date: '2026-01-02' };
  const expected = { ...dog, expected_homecoming_date: '2026-03-15' };
  assert.equal(dayFocus(expected,'2026-03-15').arrival, 'Planerad hemkomst idag');
  assert.equal(dayFocus(expected,'2026-03-16').arrival, null);
  assert.equal(dayFocus(dog,'2026-07-01').stage, 'Valp');
  assert.equal(dayFocus(dog,'2026-07-02').stage, 'Unghund');
  assert.equal(dayFocus(dog,'2027-01-02').title,'Ett år idag!');
  assert.notEqual(dayFocus(dog,'2026-05-01').prompt, dayFocus(dog,'2026-05-02').prompt);
});

test('weekly comparison requires completed logged weekdays on both weeks and isolates dogs', () => {
  const days = ['01','02','08','09','10'];
  const events = days.map(id => ({ id,dogId:'one',type:'walk',occurredAt:'2026-06-' + id + 'T12:00:00Z' }));
  const detail = (overrides = {}) => journeyWeekDetail('one','2026-06-10',{
    dogId:'one',events,hasMore:false,loadedThrough:null,training:null,...overrides,
  },[], Date.parse('2026-06-10T14:00:00Z'));
  assert.equal(detail().logCount,3);
  assert.equal(detail().comparison.current,2);
  assert.equal(detail().comparison.previous,2);
  assert.equal(detail({ events: events.slice(1) }).comparison,null);
  assert.equal(detail({ hasMore:true }).comparison,null);
  assert.equal(detail({ dogId:'other' }).logCount,null);
  assert.equal(detail({ events: [...events,events[1],{...events[3],dogId:'other',id:'extra'}] }).comparison.current,2);
});
