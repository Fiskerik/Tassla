import test from 'node:test';
import assert from 'node:assert/strict';

const model = await import('../src/features/training/training-progression.ts');

const dogId = 'dog-a';
const versionA = 'version-a';
const versionB = 'version-b';
const journeyA = {
  id: 'journey-a', dog_id: dogId, program_version_id: versionA, active_step_id: 'step-a2',
  state: 'active', last_operation_id: 'op-a', created_at: '2026-10-20T12:00:00Z', updated_at: '2026-10-22T12:00:00Z',
};
const journeyB = {
  id: 'journey-b', dog_id: dogId, program_version_id: versionB, active_step_id: 'step-b1',
  state: 'paused', last_operation_id: 'op-b', created_at: '2026-10-21T12:00:00Z', updated_at: '2026-10-23T12:00:00Z',
};

test('summary counts saved sessions and unique confirmed steps only for the selected journey', () => {
  const workspace = {
    journeys: [journeyA, journeyB],
    sessions: [
      { id: 'session-a1', journey_id: 'journey-a', dog_id: dogId, program_version_id: versionA, step_id: 'step-a1', operation_id: 'op-1', feedback: 'worked_as_planned', performed_at: '2026-10-20T12:00:00Z' },
      { id: 'session-a2', journey_id: 'journey-a', dog_id: dogId, program_version_id: versionA, step_id: 'step-a1', operation_id: 'op-2', feedback: 'practice_more', performed_at: '2026-10-21T12:00:00Z' },
      { id: 'session-b1', journey_id: 'journey-b', dog_id: dogId, program_version_id: versionB, step_id: 'step-b1', operation_id: 'op-3', feedback: 'paused_early', performed_at: '2026-10-22T12:00:00Z' },
    ],
    milestones: [
      { id: 'milestone-a1', journey_id: 'journey-a', dog_id: dogId, program_version_id: versionA, step_id: 'step-a1', confirmation_operation_id: 'op-4', confirmed_at: '2026-10-22T12:00:00Z' },
      { id: 'milestone-a1-duplicate-fixture', journey_id: 'journey-a', dog_id: dogId, program_version_id: versionA, step_id: 'step-a1', confirmation_operation_id: 'op-5', confirmed_at: '2026-10-22T12:01:00Z' },
      { id: 'milestone-b1', journey_id: 'journey-b', dog_id: dogId, program_version_id: versionB, step_id: 'step-b1', confirmation_operation_id: 'op-6', confirmed_at: '2026-10-22T12:02:00Z' },
    ],
  };

  const summary = model.latestHomeTrainingSummary(workspace, [
    { id: versionA, title: 'Program A', steps: [{ id: 'step-a1', title: 'Första steget' }, { id: 'step-a2', title: 'Andra steget' }] },
    { id: versionB, title: 'Program B', steps: [{ id: 'step-b1', title: 'Börja lugnt' }] },
  ]);
  assert.equal(summary.journey.id, 'journey-b');
  assert.equal(summary.programTitle, 'Program B');
  assert.equal(summary.activeStepTitle, 'Börja lugnt');
  assert.equal(summary.loggedSessions, 1);
  assert.equal(summary.confirmedMilestones, 1);
  assert.equal(summary.allMilestonesConfirmed, true);

  const byProgram = model.progressionForProgram(workspace, versionA);
  assert.equal(byProgram.journey.id, 'journey-a');
  assert.equal(byProgram.sessions.length, 2);
  assert.equal(new Set(byProgram.milestones.map((row) => row.step_id)).size, 1);
});

test('Home tie-breaks journeys deterministically and never invents withdrawn step text', () => {
  const workspace = { journeys: [
    { ...journeyA, updated_at: '2026-10-24T12:00:00Z' },
    { ...journeyB, updated_at: '2026-10-24T12:00:00Z' },
  ], sessions: [], milestones: [] };
  const summary = model.latestHomeTrainingSummary(workspace, []);
  assert.equal(summary.journey.program_version_id, versionA);
  assert.equal(summary.programTitle, null);
  assert.equal(summary.activeStepTitle, null);
  assert.equal(summary.loggedSessions, 0);
  assert.equal(summary.confirmedMilestones, 0);
});

test('operation payload identity and saved readback stay scoped to the exact dog/version', () => {
  const action = { kind: 'record_session', programVersionId: versionA, stepId: 'step-a2', feedback: 'practice_more' };
  assert.equal(model.sameTrainingProgressionAction(action, { ...action }), true);
  assert.equal(model.sameTrainingProgressionAction(action, { ...action, feedback: 'worked_as_planned' }), false);
  assert.equal(model.sameTrainingProgressionAction(action, { ...action, programVersionId: versionB }), false);

  const workspace = { journeys: [journeyA], sessions: [
    { id: 'session-a', journey_id: journeyA.id, dog_id: dogId, program_version_id: versionA, step_id: 'step-a2', operation_id: 'operation-a', feedback: 'practice_more', performed_at: '2026-10-24T12:00:00Z' },
  ], milestones: [] };
  assert.equal(model.operationAppliedToWorkspace(workspace, dogId, action, 'operation-a'), true);
  assert.equal(model.operationAppliedToWorkspace(workspace, 'dog-b', action, 'operation-a'), false);
  assert.equal(model.operationAppliedToWorkspace(workspace, dogId, { ...action, programVersionId: versionB }, 'operation-a'), false);
  assert.equal(model.operationAppliedToWorkspace(workspace, dogId, action, 'another-operation'), false);
});

test('unknown start and milestone reads require the same operation receipt evidence', () => {
  const start = { kind: 'start_or_resume', programVersionId: versionA };
  const emptyJourneyResult = { journeys: [{ ...journeyA, state: 'active' }], sessions: [], milestones: [] };
  assert.equal(model.operationAppliedToWorkspace(emptyJourneyResult, dogId, start, 'another-operation'), false);
  assert.equal(model.operationAppliedToWorkspace(emptyJourneyResult, dogId, start, journeyA.last_operation_id), true);

  const confirm = { kind: 'confirm_step', programVersionId: versionA, stepId: 'step-a1' };
  const milestoneWorkspace = { ...emptyJourneyResult, milestones: [{ id: 'milestone-a', journey_id: journeyA.id, dog_id: dogId,
    program_version_id: versionA, step_id: 'step-a1', confirmation_operation_id: 'confirm-op', confirmed_at: '2026-10-24T12:00:00Z' }] };
  assert.equal(model.operationAppliedToWorkspace(milestoneWorkspace, dogId, confirm, 'another-confirm-op'), false);
  assert.equal(model.operationAppliedToWorkspace(milestoneWorkspace, dogId, confirm, 'confirm-op'), true);
});

test('undo requires its exact operation and cannot hide a newer confirmation', () => {
  const action = { kind: 'undo_step', programVersionId: versionA, stepId: 'step-a2', expectedMilestoneId: 'old-milestone' };
  assert.equal(model.sameTrainingProgressionAction(action, { ...action, expectedMilestoneId: 'new-milestone' }), false);
  const undone = { journeys: [{ ...journeyA, last_operation_id: 'undo-op' }], sessions: [], milestones: [] };
  assert.equal(model.operationAppliedToWorkspace(undone, dogId, action, 'undo-op'), true);
  assert.equal(model.operationAppliedToWorkspace(undone, dogId, action, 'other-op'), false);
  const newer = { ...undone, milestones: [{ id: 'new-milestone', journey_id: journeyA.id, step_id: 'step-a2' }] };
  assert.equal(model.operationAppliedToWorkspace(newer, dogId, action, 'undo-op'), false);
  const receipt = { operation_id: 'undo-op', action: 'undo_step', journey_id: journeyA.id, dog_id: dogId,
    program_version_id: versionA, active_step_id: 'step-a2', state: 'active', session_id: null, milestone_id: 'old-milestone' };
  assert.equal(model.isTrainingProgressionResult(receipt), true);
  assert.equal(model.operationAppearsInReadback(undone, receipt), true);
  assert.equal(model.operationAppearsInReadback(newer, receipt), false);
});

test('a saved session never advances skill; confirmation stays separate and navigation is explicit', () => {
  const steps = [{ id: 'step-1', title: 'Första' }, { id: 'step-2', title: 'Andra' }];
  const session = { id: 'session', journey_id: journeyA.id, dog_id: dogId, program_version_id: versionA,
    step_id: 'step-1', operation_id: 'session-op', feedback: 'worked_as_planned', performed_at: '2026-10-24T12:00:00Z' };
  const practiced = model.trainingProgressionPresentation({ journeys: [{ ...journeyA, active_step_id: 'step-1' }], sessions: [session], milestones: [] }, versionA, steps);
  assert.equal(practiced.activeStepId, 'step-1');
  assert.equal(practiced.currentStepConfirmed, false);
  assert.equal(practiced.canConfirmStep, true);
  assert.equal(practiced.canGoNext, false);

  const milestone = { id: 'milestone', journey_id: journeyA.id, dog_id: dogId, program_version_id: versionA,
    step_id: 'step-1', confirmation_operation_id: 'confirm-op', confirmed_at: '2026-10-24T12:01:00Z' };
  const confirmed = model.trainingProgressionPresentation({ journeys: [{ ...journeyA, active_step_id: 'step-1' }], sessions: [session], milestones: [milestone] }, versionA, steps);
  assert.equal(confirmed.currentStepConfirmed, true);
  assert.equal(confirmed.canGoNext, true);
  assert.equal(confirmed.activeStepId, 'step-1', 'the saved step does not change until the owner separately chooses next');

  const paused = model.trainingProgressionPresentation({ journeys: [{ ...journeyA, state: 'paused', active_step_id: 'step-1' }], sessions: [session], milestones: [milestone] }, versionA, steps);
  assert.equal(paused.stateLabel, 'Pausad');
  assert.equal(paused.canStartOrResume, true);
  assert.equal(paused.canLogSession, false);
  assert.equal(paused.canGoNext, false);

  const legacyMaintenance = model.trainingProgressionPresentation({ journeys: [{ ...journeyA, state: 'maintenance', active_step_id: 'step-1' }], sessions: [], milestones: [] }, versionA, steps);
  assert.equal(legacyMaintenance.stateLabel, 'Pågående');
  assert.equal(legacyMaintenance.canLogSession, true);
});

test('operation result parser rejects unknown server actions and malformed saved results', () => {
  const valid = { operation_id: 'op', action: 'start_or_resume', journey_id: 'journey', dog_id: dogId,
    program_version_id: versionA, active_step_id: 'step-a1', state: 'active', session_id: null, milestone_id: null };
  assert.equal(model.isTrainingProgressionResult(valid), true);
  assert.equal(model.isTrainingProgressionResult({ ...valid, action: 'delete_everything' }), false);
  assert.equal(model.isTrainingProgressionResult({ ...valid, state: 'unknown' }), false);
});

test('program completion requires every distinct published step for the same journey, dog and version', () => {
  const steps = [{ id: 'step-a1', title: 'Ett' }, { id: 'step-a2', title: 'Två' }];
  const mark = (id, stepId, overrides = {}) => ({ id, journey_id: journeyA.id, dog_id: dogId, program_version_id: versionA,
    step_id: stepId, confirmation_operation_id: `op-${id}`, confirmed_at: '2026-10-24T12:00:00Z', ...overrides });
  const a = mark('a', 'step-a1'), b = mark('b', 'step-a2');
  const view = (milestones, currentSteps = steps, journey = journeyA) => model.trainingProgressionPresentation({ journeys: [journey], sessions: [], milestones }, versionA, currentSteps);
  assert.equal(view([a, b]).allMilestonesConfirmed, true);
  assert.equal(view([a, b]).stateLabel, 'Programmet klart');
  assert.equal(view([a, b]).canLogSession, true);
  assert.equal(view([a]).stateLabel, 'Pågående');
  assert.equal(view([a, b]).confirmedMilestones, 2);
  assert.equal(view([a]).allMilestonesConfirmed, false);
  assert.equal(view([a, { ...a, id: 'duplicate' }, mark('foreign', 'other')]).allMilestonesConfirmed, false);
  assert.equal(view([a, mark('wrong-dog', 'step-a2', { dog_id: 'dog-b' })]).allMilestonesConfirmed, false);
  assert.equal(view([a, mark('wrong-version', 'step-a2', { program_version_id: versionB })]).allMilestonesConfirmed, false);
  assert.equal(view([a, mark('wrong-journey', 'step-a2', { journey_id: journeyB.id })]).allMilestonesConfirmed, false);
  assert.equal(view([a, b], []).allMilestonesConfirmed, false);
  assert.equal(view([a, b], [steps[0], steps[0]]).allMilestonesConfirmed, false);
  assert.equal(model.trainingProgressionPresentation({ journeys: [], sessions: [], milestones: [a, b] }, versionA, steps).allMilestonesConfirmed, false);
  const paused = view([a, b], steps, { ...journeyA, state: 'paused' });
  assert.equal(paused.allMilestonesConfirmed, true);
  assert.equal(paused.stateLabel, 'Pausad');
  assert.equal(paused.canStartOrResume, true);
  assert.equal(view([a]).allMilestonesConfirmed, false, 'undo removes the derived completion status');
});

test('a confirmed step suggests exactly one transition, then a fresh matched program or repetition', () => {
  const active = { ...journeyA, active_step_id: 'a' };
  const milestone = (id) => ({ journey_id: active.id, dog_id: dogId, program_version_id: versionA, step_id: id });
  const workspace = { journeys: [active], sessions: [], milestones: [milestone('a')] };
  const program = { id: versionA, title: 'Första', steps: [{ id: 'a', title: 'Ett' }, { id: 'b', title: 'Två' }] };
  const fresh = { id: versionB, title: 'Andra', currentAgeBreedMatch: true, completedStepIds: [], steps: [{ id: 'c', title: 'Tre' }] };
  const action = (candidate = fresh, blocked = new Set(), allow = true) =>
    model.latestHomeTrainingSummary(workspace, [program, candidate], blocked, allow).followUp;
  assert.deepEqual(action(), { kind: 'advance', programId: versionA, programTitle: 'Första', stepId: 'b', stepTitle: 'Två' });
  assert.equal(action(fresh, new Set([versionA])), null);
  active.state = 'paused';
  assert.equal(action(), null);
  active.state = 'active';
  active.active_step_id = 'b';
  assert.equal(action(), null);
  workspace.milestones.push(milestone('b'));
  assert.deepEqual(action(), { kind: 'discover', programId: versionB, programTitle: 'Andra', stepId: 'c', stepTitle: 'Tre' });
  for (const result of [action({ ...fresh, currentAgeBreedMatch: false }), action({ ...fresh, completedStepIds: ['c'] }),
    action(fresh, new Set([versionB])), action(fresh, new Set(), false), action({ ...fresh, steps: [] })]) {
    assert.equal(result.kind, 'repeat');
    assert.equal(result.stepId, 'b');
  }
  workspace.journeys.push({ ...journeyB, updated_at: '2026-10-01' });
  assert.equal(action().kind, 'repeat');
  workspace.milestones.pop();
  assert.equal(action(), null);
});

const adaptiveProgram = { id: versionA, title: 'Program', steps: [
  { id: journeyA.active_step_id, title: 'Aktiv' }, { id: 'later', title: 'Senare' },
] };
const positive = { id: 'positive', dog_id: dogId, journey_id: journeyA.id, program_version_id: versionA,
  step_id: journeyA.active_step_id, feedback: 'worked_as_planned', performed_at: '2026-10-24T13:00:00+02:00' };

test('only the latest saved answer for this exact exercise drives both entrances and the manual prompt', () => {
  for (const [feedback, label] of [['practice_more', 'Öva igen'], ['paused_early', 'Fortsätt i er takt'],
    ['worked_as_planned', 'Följ upp delmålet']]) {
    const latest = { ...positive, id: 'latest', feedback, performed_at: '2026-10-24T11:01:00Z' };
    const other = [{ dog_id: 'other' }, { journey_id: 'other' }, { program_version_id: versionB }, { step_id: 'later' }]
      .map((fields) => ({ ...positive, ...fields, feedback: 'paused_early', performed_at: '2026-10-24T15:00:00Z' }));
    const workspace = { journeys: [journeyA], sessions: Object.freeze([latest, ...other, positive]), milestones: [] };
    const view = model.trainingProgressionPresentation(workspace, versionA, adaptiveProgram.steps);
    const home = model.latestHomeTrainingSummary(workspace, [adaptiveProgram]);
    assert.deepEqual(home.followUp, model.trainingFollowUp(workspace, adaptiveProgram, view, [], new Set()));
    assert.equal(home.followUp.kind, 'adapt');
    assert.equal(home.followUp.stepId, journeyA.active_step_id);
    assert.equal(home.followUp.feedback, feedback);
    assert.equal(model.trainingFeedbackAction[home.followUp.feedback], label);
    assert.equal(view.currentStepSessions, 2);
    assert.equal(view.canConfirmStep, feedback === 'worked_as_planned');
    assert.equal(view.canGoNext, false);
    assert.equal(view.currentStepConfirmed, false);
    assert.equal(model.latestHomeTrainingSummary(workspace, [adaptiveProgram], new Set([versionA])).followUp, null);
  }
});

test('ambiguous answers and paused journeys offer no adaptive action, confirmed milestones retain priority', () => {
  const other = { ...positive, id: 'other', feedback: 'practice_more' };
  const workspace = { journeys: [journeyA], sessions: [], milestones: [] };
  const suggestion = () => model.latestHomeTrainingSummary(workspace, [adaptiveProgram]).followUp;
  for (const sessions of [[], [positive, other], [other, positive], [positive, { ...other, performed_at: 'invalid' }],
    [{ ...other, feedback: 'unknown' }]]) {
    workspace.sessions = sessions;
    assert.equal(suggestion(), null);
    assert.equal(model.trainingProgressionPresentation(workspace, versionA, adaptiveProgram.steps).canConfirmStep, false);
  }
  workspace.sessions = [other];
  workspace.journeys = [{ ...journeyA, state: 'paused' }];
  assert.equal(suggestion(), null);
  workspace.journeys = [journeyA];
  workspace.milestones = [{ journey_id: journeyA.id, dog_id: dogId, program_version_id: versionA, step_id: journeyA.active_step_id }];
  assert.equal(suggestion().kind, 'advance');
});

test('priority guidance preserves the entire section once, with a fallback for missing or empty headings', async () => {
  const { splitTrainingGuidance, presentTrainingInstruction } = await import('../src/features/training/training-step-presentation.ts');
  const blocks = presentTrainingInstruction('Test', `## Du behöver
Start
## Gör det lättare
Ett

1. Två
2. Tre
## Trygg träning
Stopp
## Tecken på framsteg`).blocks;
  const { guidance, remaining } = splitTrainingGuidance(Object.freeze(blocks), 'practice_more');
  assert.deepEqual(guidance, blocks.slice(2, 5));
  assert.deepEqual(remaining, [...blocks.slice(0, 2), ...blocks.slice(5)]);
  assert.deepEqual(splitTrainingGuidance(blocks, 'paused_early').guidance, blocks.slice(5, 7));
  for (const feedback of ['worked_as_planned', null]) {
    assert.deepEqual(splitTrainingGuidance(blocks, feedback), { guidance: [], remaining: blocks });
  }
  assert.deepEqual(splitTrainingGuidance(remaining, 'practice_more'), { guidance: [], remaining });
});
