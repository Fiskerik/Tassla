import { isValidInsightTimeZone, localDateAtTimeZone, shiftLocalDateKey, type InsightChart } from './insights-model';
import type { LogEvent } from './log-model';

interface SmartInsightInput {
  events: readonly LogEvent[];
  dogId: string;
  timezone: string;
  startDate: string;
  asOf: string;
  periodLoaded: boolean;
  chart: InsightChart;
}

export interface SmartInsight {
  title: string;
  summary: string;
  basis: string;
  eventIds: readonly string[];
}

type Entry = { event: LogEvent; time: number; hour: number };
const hourMs = 60 * 60 * 1000;

function recurring(matches: number, days: number) {
  return matches >= 3 && matches * 3 >= days * 2;
}

function marks({ event }: Entry, type: 'pee' | 'poop' | 'awake' | 'sleep') {
  return event.type === type || (event.type === 'accident' && (type === 'pee' || type === 'poop')
    && event.accidentKinds?.includes(type));
}

// One observation per local day. A partial hour cannot count for or against the pattern.
function afterFood(days: Entry[][], through: number, timezone: string): SmartInsight | null {
  const ids: string[] = [];
  let eligible = 0;
  for (const day of days) {
    const food = day.find(({ event }) => event.type === 'food');
    if (!food) continue;
    const end = food.time + hourMs;
    if (end > through || localDateAtTimeZone(new Date(end), timezone) !== localDateAtTimeZone(new Date(food.time), timezone)) continue;
    eligible++;
    const pee = day.find((entry) => marks(entry, 'pee') && entry.time > food.time && entry.time <= end);
    if (pee) ids.push(food.event.id, pee.event.id);
  }
  const matches = ids.length / 2;
  if (!recurring(matches, eligible)) return null;
  return {
    title: 'Kiss efter mat',
    summary: `På ${matches} av ${eligible} dagar loggades kiss inom en timme efter dagens första matlogg.`,
    basis: 'Här visas dagarna med en träff. Vi räknar bara matloggar där hela timmen efteråt ryms i samma dag och i perioden.',
    eventIds: ids,
  };
}

const firstLabels = {
  pee: 'första kissmarkering', poop: 'första bajsmarkering',
  awake: 'första vakenmarkering', sleep: 'första sömnmarkering',
} as const;

function sameHour(days: Entry[][], type: keyof typeof firstLabels): SmartInsight | null {
  const byHour = new Map<number, string[]>();
  let eligible = 0;
  for (const day of days) {
    const first = day.find((entry) => marks(entry, type));
    if (!first) continue;
    eligible++;
    const bucket = byHour.get(first.hour) ?? [];
    bucket.push(first.event.id);
    byHour.set(first.hour, bucket);
  }
  for (const [hour, ids] of byHour) {
    if (!recurring(ids.length, eligible)) continue;
    const clock = String(hour).padStart(2, '0');
    return {
      title: 'Samma timme flera dagar',
      summary: `Dagens ${firstLabels[type]} låg mellan ${clock}.00 och ${clock}.59 på ${ids.length} av ${eligible} loggade dagar.`,
      basis: 'Här visas tiderna som matchar. Bara dagar med den här typen av markering räknas.',
      eventIds: ids,
    };
  }
  return null;
}

/** Use confirmed events only. Never infer a daily routine from a partially loaded page. */
export function smartInsight({ events, dogId, timezone, startDate, asOf, periodLoaded, chart }: SmartInsightInput): SmartInsight | null {
  const through = Date.parse(asOf);
  if (!periodLoaded || !dogId || !Number.isFinite(through) || !isValidInsightTimeZone(timezone)
    || !/^\d{4}-\d{2}-\d{2}$/.test(startDate) || shiftLocalDateKey(startDate, 0) !== startDate) return null;
  const lastDay = localDateAtTimeZone(new Date(through), timezone);
  if (startDate > lastDay || shiftLocalDateKey(startDate, 30) < lastDay) return null;

  const local = new Intl.DateTimeFormat('sv-SE', {
    timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23',
  });
  const grouped = new Map<string, Entry[]>();
  const seen = new Set<string>();
  for (const event of events) {
    if (event.dogId !== dogId || event.origin === 'example') continue;
    const time = Date.parse(event.occurredAt);
    if (!Number.isFinite(time) || time > through || seen.has(event.id)) continue;
    seen.add(event.id);
    const parts = Object.fromEntries(local.formatToParts(time).map((part) => [part.type, part.value]));
    const date = `${parts.year}-${parts.month}-${parts.day}`;
    if (date < startDate || date > lastDay) continue;
    const day = grouped.get(date) ?? [];
    day.push({ event, time, hour: Number(parts.hour) });
    grouped.set(date, day);
  }
  if (grouped.size < 3) return null;
  const days = [...grouped.values()].map((day) => day.sort((a, b) => a.time - b.time || a.event.id.localeCompare(b.event.id)));
  if (chart === 'sleep') return sameHour(days, 'awake') ?? sameHour(days, 'sleep');
  return afterFood(days, through, timezone) ?? sameHour(days, 'pee') ?? sameHour(days, 'poop');
}
