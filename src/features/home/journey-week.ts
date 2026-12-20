import { formatInsightsDate, shiftLocalDateKey } from '../puppy-log/insights-model.ts';
import { localDateTimeParts, LOG_EVENT_LABELS, type LogEvent } from '../puppy-log/log-model.ts';
import type { TrainingProgressionWorkspace } from '../training/training-progression';

export type JourneyHistory = {
  dogId: string;
  events: readonly LogEvent[] | null;
  loadedThrough: string | null;
  hasMore: boolean;
  training: TrainingProgressionWorkspace | null;
};

const reflections = [
  'Vilken liten stund tillsammans vill du minnas?',
  'Vad har blivit enklare i vardagen?',
  'Vilken plats tycker din hund om att vila på?',
  'Vad väcker mest nyfikenhet just nu?',
  'Vilken lek väljer din hund helst?',
  'Vad fick er att skratta den här veckan?',
  'När brukar ni ha som lugnast tillsammans?',
  'Vilken rutin fungerar bäst för er?',
];

export function ageWeek(birthDate: string, weeks: number) {
  const start = shiftLocalDateKey(birthDate, 7 * weeks);
  const end = shiftLocalDateKey(start, 6);
  return { start, end, prompt: reflections[weeks % reflections.length] };
}

export function mondayOf(today: string) {
  const day = new Date(today + 'T12:00:00Z').getUTCDay();
  return shiftLocalDateKey(today, -((day + 6) % 7));
}

function dayKey(timestamp: string) {
  return Number.isFinite(Date.parse(timestamp)) ? localDateTimeParts(timestamp).date : '';
}

export function weekHighlights(history: JourneyHistory, start: string, end: string, now = Date.now()) {
  const { dogId, training, events, hasMore, loadedThrough } = history;
  const boundary = loadedThrough && dayKey(loadedThrough);
  const complete = events && (!hasMore || (boundary && boundary < start));
  const included = (instant: string) => {
    const date = dayKey(instant);
    return date >= start && date <= end && Date.parse(instant) <= now;
  };
  const trainingLabels: string[] = [];
  let logCount: number | null = null;
  let memory = '';
  let walkHighlight = '';
  let dailyLogs: number[] | null = null;
  if (complete) {
    const rows = [...new Map(events.filter((row) => row.dogId === dogId && included(row.occurredAt))
      .map((row) => [row.id, row])).values()].sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt));
    const byDay = new Map<string, number>();
    for (const row of rows) {
      const date = dayKey(row.occurredAt);
      byDay.set(date, (byDay.get(date) ?? 0) + 1);
    }
    dailyLogs = [];
    for (let i = 0; i < 7; i++) {
      const date = shiftLocalDateKey(start, i);
      if (date > end) break;
      dailyLogs.push(byDay.get(date) ?? 0);
    }
    logCount = rows.length;
    if (rows.length) {
      const walks = rows.filter((row) => row.type === 'walk');
      if (walks.length) {
        const date = formatInsightsDate(dayKey(walks[0].occurredAt));
        walkHighlight = walks.length === 1 ? 'Promenad den ' + date : walks.length + ' promenader, senast ' + date;
      }
      const moment = walks[0] ?? rows[0];
      memory = LOG_EVENT_LABELS[moment.type] + ' · ' + formatInsightsDate(dayKey(moment.occurredAt));
    }
  }
  if (training) {
    const sessions = training.sessions.filter((row) => row.dog_id === dogId && included(row.performed_at));
    const goals = training.milestones.filter((row) => row.dog_id === dogId && included(row.confirmed_at));
    if (sessions.length) trainingLabels.push(sessions.length + ' pass');
    if (goals.length) {
      trainingLabels.push(goals.length + ' delmål');
      memory = 'Delmål bekräftat · ' + formatInsightsDate(dayKey(goals[0].confirmed_at));
    }
  }
  const logSummary = logCount ? logCount === 1 ? '1 loggning' : logCount + ' loggningar' : '';
  const trainingSummary = trainingLabels.join(' · ');
  const summary = [logSummary, trainingSummary].filter(Boolean).join(' · ');
  return { summary, logCount, trainingSummary, memory, walkHighlight, dailyLogs,
    logComplete: Boolean(complete), trainingComplete: Boolean(training) };
}
