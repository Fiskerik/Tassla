export type TrainingJourneyState = 'active' | 'paused' | 'maintenance';
export type TrainingSessionFeedback = 'worked_as_planned' | 'practice_more' | 'paused_early';

export interface TrainingJourney {
  id: string;
  dog_id: string;
  program_version_id: string;
  active_step_id: string;
  state: TrainingJourneyState;
  last_operation_id: string;
  created_at: string;
  updated_at: string;
}

export interface TrainingSession {
  id: string;
  journey_id: string;
  dog_id: string;
  program_version_id: string;
  step_id: string;
  operation_id: string;
  feedback: TrainingSessionFeedback;
  performed_at: string;
}

export interface TrainingMilestone {
  id: string;
  journey_id: string;
  dog_id: string;
  program_version_id: string;
  step_id: string;
  confirmation_operation_id: string;
  confirmed_at: string;
}

export interface TrainingProgressionWorkspace {
  journeys: TrainingJourney[];
  sessions: TrainingSession[];
  milestones: TrainingMilestone[];
}

export type TrainingProgressionAction =
  | { kind: 'start_or_resume'; programVersionId: string }
  | { kind: 'record_session'; programVersionId: string; stepId: string; feedback: TrainingSessionFeedback }
  | { kind: 'confirm_step'; programVersionId: string; stepId: string }
  | { kind: 'undo_step'; programVersionId: string; stepId: string; expectedMilestoneId: string }
  | { kind: 'next' | 'back' | 'repeat' | 'pause' | 'maintenance'; programVersionId: string; stepId: string };

export interface PendingTrainingProgression {
  action: TrainingProgressionAction;
  operationId: string;
  status: 'pending' | 'unknown';
}

export interface TrainingProgressionResult {
  operation_id: string;
  action: TrainingProgressionAction['kind'];
  journey_id: string;
  dog_id: string;
  program_version_id: string;
  active_step_id: string;
  state: TrainingJourneyState;
  session_id: string | null;
  milestone_id: string | null;
}

type TrainingOption = {
  id: string;
  title: string;
  steps: readonly { id: string; title: string }[];
  currentAgeBreedMatch?: boolean;
  completedStepIds?: readonly string[];
};

export const trainingFeedbackAction: Record<TrainingSessionFeedback, string> = {
  worked_as_planned: 'Följ upp delmålet',
  practice_more: 'Öva igen',
  paused_early: 'Fortsätt i er takt',
};

export type TrainingFollowUp = (
  | { kind: 'advance' | 'discover' | 'repeat' }
  | { kind: 'adapt'; feedback: TrainingSessionFeedback }
) & {
  programId: string;
  programTitle: string;
  stepId: string;
  stepTitle: string;
};

export interface HomeTrainingProgressionSummary {
  followUp: TrainingFollowUp | null;
  journey: TrainingJourney;
  programTitle: string | null;
  activeStepTitle: string | null;
  loggedSessions: number;
  confirmedMilestones: number;
  allMilestonesConfirmed: boolean;
}

export interface HomeTrainingJourneyDisplay {
  summary: HomeTrainingProgressionSummary | null;
  readError: boolean;
  pending: PendingTrainingProgression | null;
}

export interface TrainingProgressionPresentation {
  journey: TrainingJourney | null;
  stateLabel: string;
  activeStepId: string | null;
  activeStepTitle: string | null;
  loggedSessions: number;
  confirmedMilestones: number;
  allMilestonesConfirmed: boolean;
  currentStepSessions: number;
  currentStepFeedback: TrainingSessionFeedback | null;
  currentStepConfirmed: boolean;
  canStartOrResume: boolean;
  canLogSession: boolean;
  canConfirmStep: boolean;
  canRepeat: boolean;
  canGoBack: boolean;
  canGoNext: boolean;
  canPause: boolean;
  canSetMaintenance: boolean;
}

export function emptyTrainingProgression(): TrainingProgressionWorkspace {
  return { journeys: [], sessions: [], milestones: [] };
}

export function progressionForProgram(
  workspace: TrainingProgressionWorkspace,
  programVersionId: string,
): { journey: TrainingJourney | null; sessions: TrainingSession[]; milestones: TrainingMilestone[] } {
  const journey = workspace.journeys.find((row) => row.program_version_id === programVersionId) ?? null;
  if (!journey) return { journey: null, sessions: [], milestones: [] };
  return {
    journey,
    sessions: workspace.sessions.filter((row) => row.journey_id === journey.id && row.dog_id === journey.dog_id && row.program_version_id === programVersionId),
    milestones: workspace.milestones.filter((row) => row.journey_id === journey.id && row.dog_id === journey.dog_id && row.program_version_id === programVersionId),
  };
}

function latestStepFeedback(sessions: readonly TrainingSession[]): TrainingSessionFeedback | null {
  let latest = -Infinity;
  let feedback: TrainingSessionFeedback | null = null;
  for (const session of sessions) {
    const time = Date.parse(session.performed_at);
    // Never infer success when two different answers cannot be ordered.
    if (!Number.isFinite(time)) return null;
    if (time > latest) {
      latest = time;
      feedback = session.feedback;
    } else if (time === latest && feedback !== session.feedback) {
      feedback = null;
    }
  }
  return feedback && Object.hasOwn(trainingFeedbackAction, feedback) ? feedback : null;
}

export function trainingProgressionPresentation(
  workspace: TrainingProgressionWorkspace,
  programVersionId: string,
  steps: readonly { id: string; title: string }[],
): TrainingProgressionPresentation {
  const selected = progressionForProgram(workspace, programVersionId);
  const journey = selected.journey;
  if (!journey) {
    return {
      journey: null,
      stateLabel: 'Inte påbörjad',
      activeStepId: null,
      activeStepTitle: null,
      loggedSessions: 0,
      confirmedMilestones: 0,
      allMilestonesConfirmed: false,
      currentStepSessions: 0,
      currentStepFeedback: null,
      currentStepConfirmed: false,
      canStartOrResume: steps.length > 0,
      canLogSession: false,
      canConfirmStep: false,
      canRepeat: false,
      canGoBack: false,
      canGoNext: false,
      canPause: false,
      canSetMaintenance: false,
    };
  }
  const stepIndex = steps.findIndex((step) => step.id === journey.active_step_id);
  const stepIds = new Set(steps.map((step) => step.id));
  const confirmedStepIds = new Set(selected.milestones.filter((milestone) => stepIds.has(milestone.step_id)).map((milestone) => milestone.step_id));
  const allMilestonesConfirmed = steps.length > 0 && stepIds.size === steps.length
    && steps.every((step) => Boolean(step.id.trim()) && confirmedStepIds.has(step.id));
  const stepSessions = selected.sessions.filter((session) => session.step_id === journey.active_step_id);
  const currentStepFeedback = latestStepFeedback(stepSessions);
  const currentStepConfirmed = selected.milestones.some((milestone) => milestone.step_id === journey.active_step_id);
  const canPractice = journey.state !== 'paused' && stepIndex >= 0;
  return {
    journey,
    stateLabel: journey.state === 'paused' ? 'Pausad' : allMilestonesConfirmed ? 'Programmet klart' : 'Pågående',
    activeStepId: stepIndex >= 0 ? journey.active_step_id : null,
    activeStepTitle: stepIndex >= 0 ? steps[stepIndex].title : null,
    loggedSessions: selected.sessions.length,
    confirmedMilestones: confirmedStepIds.size,
    allMilestonesConfirmed,
    currentStepSessions: stepSessions.length,
    currentStepFeedback,
    currentStepConfirmed,
    canStartOrResume: journey.state === 'paused' && stepIndex >= 0,
    canLogSession: canPractice,
    canConfirmStep: canPractice && currentStepFeedback === 'worked_as_planned' && !currentStepConfirmed,
    canRepeat: canPractice,
    canGoBack: canPractice && stepIndex > 0,
    canGoNext: canPractice && currentStepConfirmed && stepIndex < steps.length - 1,
    canPause: canPractice,
    canSetMaintenance: canPractice && journey.state !== 'maintenance',
  };
}

/** Never skip a step or treat an older activity check as a confirmed milestone. */
export function trainingFollowUp(
  workspace: TrainingProgressionWorkspace,
  program: TrainingOption,
  view: TrainingProgressionPresentation,
  candidates: readonly TrainingOption[],
  unavailable: ReadonlySet<string>,
): TrainingFollowUp | null {
  if (!view.canLogSession || unavailable.has(program.id)
    || view.journey?.program_version_id !== program.id) return null;
  const index = program.steps.findIndex((step) => step.id === view.activeStepId);
  const current = program.steps[index];
  if (!current || new Set(program.steps.map((step) => step.id)).size !== program.steps.length) return null;
  if (!view.currentStepConfirmed) {
    if (!view.currentStepFeedback || !current.id.trim() || !current.title.trim()) return null;
    return { kind: 'adapt', feedback: view.currentStepFeedback, programId: program.id, programTitle: program.title,
      stepId: current.id, stepTitle: current.title };
  }
  const next = program.steps[index + 1];
  if (view.canGoNext && next?.id.trim() && next.title.trim()
    && !progressionForProgram(workspace, program.id).milestones.some((row) => row.step_id === next.id)) {
    return { kind: 'advance', programId: program.id, programTitle: program.title, stepId: next.id, stepTitle: next.title };
  }
  if (view.allMilestonesConfirmed) {
    const fresh = candidates.find((candidate) => candidate.currentAgeBreedMatch === true
      && candidate.id !== program.id && !unavailable.has(candidate.id)
      && candidate.completedStepIds?.length === 0 && candidate.steps[0]?.id.trim() && candidate.steps[0].title.trim()
      && !workspace.journeys.some((row) => row.program_version_id === candidate.id));
    if (fresh) return { kind: 'discover', programId: fresh.id, programTitle: fresh.title,
      stepId: fresh.steps[0].id, stepTitle: fresh.steps[0].title };
  }
  return { kind: 'repeat', programId: program.id, programTitle: program.title, stepId: current.id, stepTitle: current.title };
}

export function latestHomeTrainingSummary(
  workspace: TrainingProgressionWorkspace,
  programs: readonly TrainingOption[],
  unavailable: ReadonlySet<string> = new Set(),
  allowDiscovery = true,
): HomeTrainingProgressionSummary | null {
  const journey = [...workspace.journeys].sort((left, right) =>
    right.updated_at.localeCompare(left.updated_at)
      || left.program_version_id.localeCompare(right.program_version_id)
      || left.id.localeCompare(right.id))[0];
  if (!journey) return null;
  const program = programs.find((row) => row.id === journey.program_version_id);
  const step = program?.steps.find((row) => row.id === journey.active_step_id);
  const view = trainingProgressionPresentation({ ...workspace, journeys: [journey] }, journey.program_version_id, program?.steps ?? []);
  return {
    journey,
    followUp: program ? trainingFollowUp(workspace, program, view, allowDiscovery ? programs : [], unavailable) : null,
    programTitle: program?.title ?? null,
    activeStepTitle: step?.title ?? null,
    loggedSessions: view.loggedSessions,
    confirmedMilestones: view.confirmedMilestones,
    allMilestonesConfirmed: view.allMilestonesConfirmed,
  };
}

export function homeTrainingJourneyDisplay(
  summary: HomeTrainingProgressionSummary | null,
  progressionState: 'ready' | 'error',
  pending: PendingTrainingProgression | null,
): HomeTrainingJourneyDisplay {
  return {
    summary: progressionState === 'ready' ? summary : null,
    readError: progressionState === 'error',
    pending,
  };
}

export function sameTrainingProgressionAction(left: TrainingProgressionAction, right: TrainingProgressionAction): boolean {
  return left.kind === right.kind
    && left.programVersionId === right.programVersionId
    && ('stepId' in left ? left.stepId : null) === ('stepId' in right ? right.stepId : null)
    && ('expectedMilestoneId' in left ? left.expectedMilestoneId : null) === ('expectedMilestoneId' in right ? right.expectedMilestoneId : null)
    && ('feedback' in left ? left.feedback : null) === ('feedback' in right ? right.feedback : null);
}

export function isTrainingProgressionResult(value: unknown): value is TrainingProgressionResult {
  if (!value || typeof value !== 'object') return false;
  const row = value as Record<string, unknown>;
  const validAction = row.action === 'start_or_resume' || row.action === 'record_session'
    || row.action === 'confirm_step' || row.action === 'undo_step' || row.action === 'next' || row.action === 'back'
    || row.action === 'repeat' || row.action === 'pause' || row.action === 'maintenance';
  return typeof row.operation_id === 'string'
    && validAction
    && typeof row.journey_id === 'string'
    && typeof row.dog_id === 'string'
    && typeof row.program_version_id === 'string'
    && typeof row.active_step_id === 'string'
    && (row.state === 'active' || row.state === 'paused' || row.state === 'maintenance')
    && (row.session_id === null || typeof row.session_id === 'string')
    && (row.milestone_id === null || typeof row.milestone_id === 'string');
}

export function operationAppearsInReadback(
  workspace: TrainingProgressionWorkspace,
  result: TrainingProgressionResult,
): boolean {
  const journey = workspace.journeys.find((row) => row.id === result.journey_id
    && row.dog_id === result.dog_id && row.program_version_id === result.program_version_id);
  if (!journey) return false;
  if (result.action === 'record_session') {
    return Boolean(result.session_id && workspace.sessions.some((row) => row.id === result.session_id
      && row.operation_id === result.operation_id && row.journey_id === journey.id));
  }
  if (result.action === 'confirm_step') {
    return Boolean(result.milestone_id && workspace.milestones.some((row) => row.journey_id === journey.id
      && row.id === result.milestone_id));
  }
  if (result.action === 'undo_step') return Boolean(result.milestone_id && journey.last_operation_id === result.operation_id
    && journey.active_step_id === result.active_step_id && !workspace.milestones.some(row => row.journey_id === journey.id && row.step_id === result.active_step_id));
  if (result.action === 'start_or_resume') return true;
  return journey.last_operation_id === result.operation_id
      && journey.active_step_id === result.active_step_id
      && journey.state === result.state;
}

export function operationAppliedToWorkspace(
  workspace: TrainingProgressionWorkspace,
  dogId: string,
  action: TrainingProgressionAction,
  operationId: string,
): boolean {
  const journey = workspace.journeys.find((row) => row.dog_id === dogId
    && row.program_version_id === action.programVersionId);
  if (!journey) return false;
  if (action.kind === 'start_or_resume') return journey.last_operation_id === operationId && journey.state === 'active';
  if (action.kind === 'record_session') return workspace.sessions.some((row) => row.dog_id === dogId
    && row.program_version_id === action.programVersionId && row.operation_id === operationId);
  if (action.kind === 'confirm_step') return workspace.milestones.some((row) => row.journey_id === journey.id
    && row.step_id === action.stepId && row.confirmation_operation_id === operationId);
  if (action.kind === 'undo_step') return journey.last_operation_id === operationId && journey.active_step_id === action.stepId
    && !workspace.milestones.some(row => row.journey_id === journey.id && row.step_id === action.stepId);
  return journey.last_operation_id === operationId;
}
