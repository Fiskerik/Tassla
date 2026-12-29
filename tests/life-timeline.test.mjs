import test from 'node:test';
import assert from 'node:assert/strict';
import { lifeTimeline, timelinePage } from '../src/features/home/life-timeline.ts';

const today = '2026-12-19';
const now = Date.parse(today + 'T12:00:00');
const goal = { id: 'm', journey_id: 'j', dog_id: 'luna', program_version_id: 'p', step_id: 'one',
  confirmed_at: today + 'T09:30:00' };
const memory = { id: 'm', created_at: today + 'T10:00:00', note: 'Bad i havet', photo: 'foto' };
function story(overrides = {}, milestones = [goal]) {
  const training = { journeys: [{ id: 'j', dog_id: 'luna', program_version_id: 'p' }],
    milestones, sessions: [{ ...goal, feedback: 'secret' }] };
  return lifeTimeline({ birthDate: '2026-08-01', today, now, history: { dogId: 'luna', training },
    programs: [{ id: 'p', title: 'Kontakt', steps: [{ id: 'one', title: 'Lyssna' }] }],
    memories: [memory], ...overrides });
}

test('timeline combines dated memories, verified milestones and profile dates without treating sessions as achievements', () => {
  const { moments, ahead } = story();
  assert.deepEqual(moments.map(m => m.key), ['memory:m', 'goal:m', 'age:0']);
  assert.equal(moments[0].memory.photo, 'foto');
  assert.equal(moments[1].title, 'Lyssna');
  assert.equal(moments[1].detail, 'Kontakt');
  assert.ok(!JSON.stringify(moments).includes('secret'));
  assert.deepEqual(ahead.map(m => m.date), ['2027-02-01', '2027-08-01', '2028-08-01']);
});

test('exclude duplicate, foreign, mismatched and future records, preserving past milestones without a current title', () => {
  const extra = ['other','orphan','version','future','broken'].map((id,i)=>({ ...goal, id, ...[
    {dog_id:'another'}, {journey_id:'unknown'}, {program_version_id:'another-version'},
    {confirmed_at:today+'T13:00:00'}, {confirmed_at:'bad'},
  ][i] }));
  const { moments } = story({ programs: [], memories: [memory,memory,
    { ...memory,id:'bad',created_at:'?' }, { ...memory,id:'late',created_at:today+'T12:01:00' }] }, [goal, goal, ...extra]);
  assert.deepEqual(moments.map(m => m.key), ['memory:m', 'goal:m', 'age:0']);
  assert.equal(moments[1].title, 'Delmål bekräftat');
});

test('future and past expected arrival are never asserted as completed', () => {
  const result = story({ expectedArrival:'2026-12-20' });
  assert.equal(result.waiting,true);
  assert.equal(result.ahead[0].kind,'arrival');
  assert.equal(story({expectedArrival:today}).waiting,true);
  const old = story({expectedArrival:'2026-12-18'});
  assert.equal(old.waiting,false);
  assert.equal([...old.ahead,...old.moments].some(m=>m.kind==='arrival'),false);
});

test('calendar anniversaries clamp month ends and return to Feb 29 on leap years', () => {
  const { age,moments,ahead } = story({birthDate:'2024-02-29',today:'2026-02-28'});
  assert.equal(age.stage,'VUXEN');
  assert.equal(moments[0].key,'age:24');
  assert.equal(moments[0].date,'2026-02-28');
  assert.deepEqual(ahead.map(m=>m.date),['2027-02-28']);
  assert.equal(story({birthDate:'2024-02-29',today:'2027-03-01'}).ahead[0].date,'2028-02-29');
  const young = story({birthDate:'2026-08-31', today:'2027-02-28'});
  assert.equal(young.age.stage,'UNGHUND');
  assert.equal(young.moments[0].key,'age:6');
});

test('timeline keeps private memories available without age or training data', () => {
  for (const birthDate of [null,'2026-02-30','2027-02-01']) {
    const result = story({ birthDate, history: { dogId:'luna',training:null } });
    assert.equal(result.age,null);
    assert.deepEqual(result.ahead,[]);
    assert.deepEqual(result.moments.map(m=>m.key),['memory:m']);
  }
});

test('one timeline pager exhausts newer goals then loads memories before earlier anniversaries', () => {
  const goals=Array.from({length:10},(_,i)=>({...goal,id:String(i)}));
  const { moments } = story({ memories: [{...memory,created_at:'2026-10-10T09:00:00'}] },goals);
  const first=timelinePage(moments,8,true);
  assert.equal(first.visible.length,8);
  assert.equal(first.fetchOlder,false);
  assert.ok(first.hasNext);
  const next=timelinePage(moments,16,true);
  assert.equal(next.visible.at(-1).kind,'memory');
  assert.ok(next.fetchOlder);
  const last=timelinePage(moments,19,false);
  assert.equal(last.visible.at(-1).key,'age:0');
  assert.equal(last.hasNext,false);
});
