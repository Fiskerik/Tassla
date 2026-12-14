import type { HomeDailyActivity } from './daily-activity-model';

export type FirstDayRoutineIntent = {
  dailyScopeKey: string;
  dogId: string;
  dateKey: string;
  submissionId: string;
};

export function firstDayRoutineItemId(intent: FirstDayRoutineIntent, current: {
  dailyScopeKey?: string;
  dogId: string;
  dateKey: string;
  activities: readonly HomeDailyActivity[];
}): string | null {
  if (!intent.dailyScopeKey || intent.dailyScopeKey !== current.dailyScopeKey
    || intent.dogId !== current.dogId || intent.dateKey !== current.dateKey) return null;

  const activity = current.activities.find((item) => item.kind === 'routine'
    && item.routineDay?.routine_id === intent.submissionId
    && item.routineDay.dog_id === intent.dogId
    && item.routineDay.date_key === intent.dateKey
    && item.routineItemId);
  return activity?.routineItemId ?? null;
}
