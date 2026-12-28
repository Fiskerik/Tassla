import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { weeklyTrainingPlan } from '../src/features/training/weekly-training.ts';
import { latestHomeTrainingSummary } from '../src/features/training/training-progression.ts';

const now = Date.parse('2026-12-22T12:00:00Z');
const catalog = JSON.parse(readFileSync(new URL('../src/features/training/journey-programs.json', import.meta.url), 'utf8'));
const programs = catalog.map(p => ({
  ...p, id: p.versionId, currentAgeBreedMatch: true, completedStepIds: [],
  steps: p.steps.map((s, i) => ({...s, id: p.slug + i})),
}));
const first = programs[0];
const dogId = 'luna';
const journey = { id: 'one', dog_id: dogId, state: 'active', active_step_id: first.steps[0].id,
  program_version_id: first.id, updated_at: new Date(now).toISOString() };
const session = (feedback, hours, overrides = {}) => ({
  feedback, dog_id: dogId, journey_id: journey.id, step_id: journey.active_step_id, program_version_id: first.id,
  performed_at: new Date(now - hours * 3600000).toISOString(), id: 's'+hours, operation_id: 'o'+hours, ...overrides,
});
const workspace = (...sessions) => ({ journeys: [journey], sessions, milestones: [] });
function plan(history, overrides = {}) {
  const available = overrides.programs ?? programs;
  const summary = latestHomeTrainingSummary(history, available);
  return weeklyTrainingPlan({ dogId, programs:available, history, now, weeks:20, summary, ...overrides });
}

test('last answer on this step determines an actionable plan and a read-only conditional preview', () => {
  for (const [feedback,action,guidance,preview] of [
    ['worked_as_planned','Följ upp delmålet','Valpen lystrar','Fånga en liten vändning'],
    ['paused_early','Fortsätt i er takt','Låt valpen vila','trygg träning'],
    ['practice_more','Öva igen','Prova när det är tyst','samma steg'],
  ]) {
    const input = workspace(session(feedback,1),session(feedback === 'practice_more' ? 'paused_early' : 'practice_more',35));
    const before = structuredClone(input);
    const result = plan(input);
    assert.equal(result.action, action);
    assert.ok(result.guidance.text.includes(guidance));
    assert.ok(result.preview.includes(preview));
    assert.equal(result.stepId, journey.active_step_id);
    assert.deepEqual(input,before);
  }
});

test('two separate recent attempts can change the plan, with no claims from duplicated or old rows', () => {
  const saved = session('practice_more',1);
  const recent = session('practice_more',24);
  assert.match(plan(workspace(recent,saved)).preview,/enklare/);
  assert.match(plan(workspace(saved,recent)).reason,/båda/);
  for (const other of [saved,session('practice_more',337),{...recent,operation_id:saved.operation_id},
    {...recent,dog_id:'milo'},{...recent,step_id:'other'},{...recent,journey_id:'previous'},
    {...recent,program_version_id:'old'},session('paused_early',3)]) {
    assert.doesNotMatch(plan(workspace(saved,other)).reason,/båda/);
  }
});

test('no advice for unknown, paused, ambiguous or incomplete states', () => {
  const good = session('worked_as_planned',1);
  const input = workspace(good);
  for (const history of [workspace(),workspace({...good,dog_id:'other'}),workspace({...good,performed_at:'bad'}),
    workspace(session('worked_as_planned',-1)), workspace(good,session('paused_early',1)),
    {...input,journeys:[journey,journey]}, ...['paused','maintenance'].map(state => ({...input,journeys:[{...journey,state}]}))]) {
    assert.equal(plan(history),null);
  }
  for(const overrides of [{weeks:null},{weeks:7},{weeks:53},{history:null},{dogId:'other'},{summary:null},
    {programs:[{...first,currentAgeBreedMatch:false}]},{programs:[]}]) assert.equal(plan(input,overrides),null);
  assert.equal(plan(input,{weeks:52}).preview,null);
});

test('confirmed milestones route via the program instead of opening the next exercise early', () => {
  const row = { journey_id: journey.id, program_version_id:first.id, dog_id: dogId };
  const input = {...workspace(session('worked_as_planned',1)),milestones:[{...row,step_id:journey.active_step_id}]};
  const advance = plan(input);
  assert.equal(advance.title,first.steps[1].title);
  assert.equal(advance.stepId,undefined);
  assert.equal(advance.preview,null);
  const discover = plan({...input, journeys:[{...journey,active_step_id:first.steps.at(-1).id}],
    milestones:first.steps.map(step=>({...row,step_id:step.id}))});
  assert.equal(discover.programId,programs[1].id);
  assert.equal(discover.stepId,undefined);
  assert.equal(discover.preview,null);
});

test('missing exercise sections retain an opening action without fabricated instruction', () => {
  const result = plan(workspace(session('paused_early',1)),{programs:[{...first,
    steps:[{...first.steps[0],instruction:'Kort övning.'}]}]});
  assert.equal(result.guidance,null);
  assert.equal(result.action,'Fortsätt i er takt');
});
