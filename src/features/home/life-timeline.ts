import type { PublishedTrainingProgram } from '../../data/workspace-data';
import { addMonthsClamped, automaticDogAge } from '../onboarding/dog.ts';
import { localDateTimeParts } from '../puppy-log/log-model.ts';
import type { JourneyHistory } from './journey-week';
import { validCalendarDate } from '../../content/article-targeting.ts';

export type Memory = { id: string; created_at: string; note: string; photo: string | null };
type Moment = {
  key: string;
  date: string;
  time: number;
  kind: 'birthday' | 'stage' | 'goal' | 'memory' | 'arrival';
  title: string;
  detail?: string;
  memory?: Memory;
};

export function lifeTimeline({ birthDate, today, expectedArrival, history, programs, memories, now = Date.now() }: {
  birthDate: string | null; today: string; expectedArrival?: string | null;
  history: JourneyHistory; programs: readonly PublishedTrainingProgram[]; memories: readonly Memory[]; now?: number;
}) {
  const age = automaticDogAge(birthDate, today);
  const moments: Moment[] = [];
  const ahead: Moment[] = [];
  const waiting = validCalendarDate(expectedArrival) && expectedArrival >= today;
  if (waiting) ahead.push({ key: 'arrival', kind: 'arrival', date: expectedArrival, time: 0, title: 'Planerad hemkomst' });
  if (age && birthDate) {
    const mark = (months: number, title: string, detail?: string) => {
      const date = addMonthsClamped(birthDate, months);
      (date > today ? ahead : moments).push({
        key: 'age:' + months, date, time: 0, kind: months === 6 ? 'stage' : 'birthday', title, detail,
      });
    };
    mark(0, 'Födelsedagen');
    mark(6, 'Sex månader', 'Unghundstiden börjar i Tassla.');
    const years = Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4));
    for (let year = 1; year <= Math.max(2, years + 1); year++) {
      const upcoming = addMonthsClamped(birthDate, year * 12) > today;
      mark(year * 12, year === 1 ? 'Första födelsedagen' : year + ' år',
        year === 2 ? 'Vuxentiden börjar i Tassla.' : undefined);
      if (upcoming && year >= 2) break;
    }
  }
  const seen = new Set<string>();
  function add(key: string, timestamp: string, fields: Omit<Moment, 'key' | 'date' | 'time'>) {
    const time = Date.parse(timestamp);
    if (!(time <= now) || seen.has(key)) return;
    const date = localDateTimeParts(timestamp).date;
    if (date > today) return;
    seen.add(key);
    moments.push({ key, date, time, ...fields });
  }
  for (const memory of memories) {
    add('memory:' + memory.id, memory.created_at, { kind: 'memory', title: memory.note, memory });
  }
  const { dogId, training } = history;
  const journeys = new Map(training?.journeys.filter(j => j.dog_id === dogId).map(j => [j.id, j.program_version_id]));
  for (const row of training?.milestones ?? []) {
    if (row.dog_id !== dogId || journeys.get(row.journey_id) !== row.program_version_id) continue;
    const program = programs.find(p => p.id === row.program_version_id);
    const step = program?.steps.find(s => s.id === row.step_id);
    add('goal:' + row.id, row.confirmed_at, {
      kind: 'goal', title: step?.title.trim() || 'Delmål bekräftat', detail: program?.title,
    });
  }
  ahead.sort((a, b) => a.date.localeCompare(b.date));
  moments.sort((a, b) => b.date.localeCompare(a.date) || b.time - a.time || a.key.localeCompare(b.key));
  return { age, waiting, ahead, moments };
}

// Don't skip over unseen memories when merging the paged album with the full training history.
export function timelinePage(moments: readonly Moment[], limit: number, moreMemories: boolean) {
  const oldest = moreMemories ? moments.findLastIndex(item => item.kind === 'memory') : -1;
  const boundary = oldest < 0 ? moments.length : oldest + 1;
  const visible = moments.slice(0, Math.min(boundary, limit));
  const fetchOlder = moreMemories && visible.length === boundary;
  return { visible, fetchOlder, hasNext: fetchOlder || visible.length < boundary };
}
