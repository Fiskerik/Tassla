import type { PublishedTrainingProgram } from '../../data/workspace-data';
import { eligible } from './personal-programs.ts';
import { presentTrainingInstruction, splitTrainingGuidance } from './training-step-presentation.ts';
import {
  progressionForProgram, trainingFeedbackAction,
  type HomeTrainingProgressionSummary, type TrainingProgressionWorkspace, type TrainingSessionFeedback,
} from './training-progression.ts';

export type WeeklyTrainingPlan = {
  programId: string;
  stepId?: string;
  title: string;
  action: string;
  reason: string;
  guidance: { label: string; text: string } | null;
  preview: string | null;
};

type Input = {
  dogId: string;
  weeks: number | null;
  summary: HomeTrainingProgressionSummary | null;
  history: TrainingProgressionWorkspace | null;
  programs: readonly PublishedTrainingProgram[];
  now: number;
};

const reasons: Record<TrainingSessionFeedback, [string, string]> = {
  practice_more: ['Ni ville öva mer efter förra passet.', 'Ni valde att öva mer efter båda de senaste passen.'],
  paused_early: ['Ni avslutade förra passet tidigare.', 'Ni avslutade de två senaste passen tidigare.'],
  worked_as_planned: ['Förra passet gick som planerat.', 'De två senaste passen gick som planerat.'],
};

// Reuse whole published sections. Never shorten a stop rule or invent advice for a missing section.
function guidanceFor(step: PublishedTrainingProgram['steps'][number], feedback: TrainingSessionFeedback) {
  const { blocks, summary, goal } = presentTrainingInstruction(step.title, step.instruction);
  const { guidance } = splitTrainingGuidance(blocks, feedback);
  if (guidance.length === 2 && guidance[0].type === 'heading' && guidance[1].type === 'paragraph') {
    return { label: guidance[0].text, text: guidance[1].text };
  }
  if (feedback === 'paused_early' && summary?.safety) return { label: 'Trygg träning', text: summary.safety };
  if (feedback === 'worked_as_planned' && goal) return { label: 'Mål', text: goal };
  return feedback === 'practice_more' && summary?.pace ? { label: 'I er takt', text: summary.pace } : null;
}

/** One read-only suggestion for the current age week, and a conditional preview for the next. */
export function weeklyTrainingPlan({ dogId, weeks, summary, history, programs, now }: Input): WeeklyTrainingPlan | null {
  const follow = summary?.followUp;
  if (!history || !summary || !follow || weeks === null || !Number.isFinite(now)
    || summary.journey.dog_id !== dogId || summary.journey.state !== 'active') return null;
  const active = history.journeys.filter(row => row.program_version_id === summary.journey.program_version_id);
  if (active.length !== 1 || active[0].id !== summary.journey.id || active[0].dog_id !== dogId
    || active[0].state !== 'active' || active[0].active_step_id !== summary.journey.active_step_id) return null;
  const program = programs.find(p => p.id === follow.programId);
  if (!program || !eligible(program, weeks) || !follow.stepTitle.trim()) return null;
  const index = program.steps.findIndex(step => step.id === follow.stepId);
  const step = program.steps[index];
  if (!step || program.steps.some(item => !item.id.trim()) || new Set(program.steps.map(item => item.id)).size !== program.steps.length) return null;
  const base = { programId: program.id, title: step.title, guidance: null, preview: null };
  if (follow.kind === 'discover') return {
    ...base, title: program.title, reason: 'Ni har bekräftat alla delmål i ' + summary.programTitle + '.',
    action: 'Utforska programmet',
  };
  if (program.id !== active[0].program_version_id) return null;
  if (follow.kind === 'advance') return {
    ...base, reason: 'Ni har bekräftat delmålet för ”' + summary.activeStepTitle + '”.', action: 'Se nästa steg',
  };
  if (follow.kind !== 'adapt' || step.id !== active[0].active_step_id) return null;

  const { sessions, milestones } = progressionForProgram(history, program.id);
  const attempts = sessions.filter(row => row.step_id === step.id)
    .sort((a, b) => Date.parse(b.performed_at) - Date.parse(a.performed_at));
  const recent = attempts[0];
  if (!recent || recent.feedback !== follow.feedback || attempts.some(row =>
    !Number.isFinite(Date.parse(row.performed_at)) || Date.parse(row.performed_at) > now)) return null;
  const previous = attempts[1];
  const repeated = previous && previous.feedback === recent.feedback && previous.id !== recent.id
    && previous.operation_id !== recent.operation_id && Date.parse(previous.performed_at) < Date.parse(recent.performed_at)
    && now - Date.parse(previous.performed_at) <= 14 * 86400000
    && !attempts.slice(2).some(row => Date.parse(row.performed_at) === Date.parse(previous.performed_at));
  const guidance = guidanceFor(step, follow.feedback);
  const next = program.steps[index + 1];
  const preview = follow.feedback === 'worked_as_planned'
    ? next?.title.trim() && !milestones.some(item => item.step_id === next.id)
      ? 'Om du bekräftar delmålet kan ni gå vidare till ”' + next.title + '”.'
      : 'Följ upp hur övningen gick. Du väljer när du vill bekräfta delmålet.'
    : follow.feedback === 'paused_early'
      ? guidance ? 'Om ni vill ta upp övningen igen kan ni börja med att läsa råden för trygg träning.'
        : 'Ni väljer själva när ni vill ta upp övningen igen.'
      : repeated && guidance?.label === 'Gör det lättare' ? 'Fortsätt med den enklare varianten om den passar er. Logga hur det går så uppdateras förslaget.'
        : 'Om ni vill öva mer kan ni fortsätta med samma steg innan ni går vidare.';
  return {
    ...base, stepId: step.id, action: trainingFeedbackAction[follow.feedback],
    reason: reasons[follow.feedback][repeated ? 1 : 0],
    guidance,
    preview: eligible(program, weeks + 1) ? preview : null,
  };
}
