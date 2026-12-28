import type { PublishedTrainingProgram } from '../../data/workspace-data';
import type { HomeTrainingProgressionSummary, TrainingProgressionWorkspace } from '../training/training-progression';
import type { selectNextHomeTraining } from './home-training-suggestion';
import type { journeyWeekDetail } from './journey-week-detail';
import type { WeeklyTrainingPlan } from '../training/weekly-training';

type Report = ReturnType<typeof journeyWeekDetail>;
export type ShareKey = 'activity' | 'routines' | 'training' | 'goal';
export type ShareSection = { key: ShareKey; label: string; text: string };

export function routineChangeText(row: Report['changes'][number]) {
  const delta = row.current - row.previous;
  return row.label + ' · ' + row.current + (delta === 0 ? ' (lika många)' : ' (' + Math.abs(delta) + (delta > 0 ? ' fler)' : ' färre)'));
}

// Deliberately allowlist aggregate counts and public exercise titles. No free-text log fields.
export function reportSections(week: Report, plan?: WeeklyTrainingPlan | null): ShareSection[] {
  const choices: ShareSection[] = [];
  if (week.logCount && week.loggedDays) choices.push({ key: 'activity', label: 'Vardagen',
    text: week.logCount + (week.logCount === 1 ? ' loggning' : ' loggningar') + ' under ' + week.loggedDays
      + (week.loggedDays === 1 ? ' dag.' : ' dagar.') + (week.walkHighlight ? ' ' + week.walkHighlight + '.' : '') });
  if (week.changes.length) choices.push({ key: 'routines', label: 'Rutiner',
    text: 'Loggat ' + week.changes[0].period.toLowerCase() + ' jämfört med samma dagar veckan före\n'
      + week.changes.map(routineChangeText).join('\n') });
  if (week.trainingSummary) choices.push({ key: 'training', label: 'Träning och delmål',
    text: 'Träning · ' + week.trainingSummary + (week.training ? '\n' +
      (week.training.kind === 'milestone' ? 'Bekräftat delmål' : 'Övning') + ' · ' + week.training.label : '') });
  if (plan) choices.push({ key: 'goal', label: 'Nästa träningsmål', text: 'Nästa träningsmål · ' + plan.title });
  return choices;
}

export function shareText(period: string, sections: readonly ShareSection[], selected: readonly ShareKey[], name?: string) {
  const chosen = sections.filter(row => selected.includes(row.key));
  if (!chosen.length) return '';
  const title = name?.trim() ? 'Veckorapport för ' + name.trim().replace(/\s+/g, ' ') : 'Veckorapport';
  return [title + ' · ' + period, ...chosen.map(row => row.text)].join('\n\n');
}

// A new journey has no feedback yet. Offer only the verified active exercise or a fresh suggestion.
export function reportTrainingGoal({ dogId, history, programs, summary, blocked, suggestion }: {
  dogId: string;
  history: TrainingProgressionWorkspace | null;
  programs: readonly PublishedTrainingProgram[];
  summary: HomeTrainingProgressionSummary | null;
  blocked: ReadonlySet<string>;
  suggestion: ReturnType<typeof selectNextHomeTraining>;
}): WeeklyTrainingPlan | null {
  if (!history || summary?.followUp) return null;
  const journey = summary?.journey;
  if (journey) {
    if (journey.state !== 'active' || journey.dog_id !== dogId || !history.journeys.some(row =>
      row.id === journey.id && row.dog_id === dogId && row.state === 'active'
      && row.active_step_id === journey.active_step_id && row.program_version_id === journey.program_version_id)) return null;
    const matches = (row: { journey_id: string; step_id: string }) =>
      row.journey_id === journey.id && row.step_id === journey.active_step_id;
    if (history.sessions.some(matches) || history.milestones.some(matches)) return null;
  } else if (history.journeys.length) return null;
  const id = journey?.program_version_id ?? suggestion?.programId;
  const stepId = journey?.active_step_id ?? suggestion?.stepId;
  if (!id || !stepId || blocked.has(id)) return null;
  const program = programs.find(p => p.id === id && p.currentAgeBreedMatch === true);
  const step = program?.steps.find(item => item.id === stepId);
  if (!program || !step?.title.trim()) return null;
  return { programId: id, stepId, title: step.title, reason: program.title, guidance: null, preview: null, action: 'Visa övningen' };
}
