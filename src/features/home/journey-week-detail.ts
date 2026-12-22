import { validCalendarDate } from '../../content/article-targeting.ts';
import type { OwnedDog } from '../../data/app-data';
import type { PublishedTrainingProgram } from '../../data/workspace-data';
import { addMonthsClamped, ageInWeeks, automaticDogAge } from '../onboarding/dog.ts';
import { formatInsightsDate, shiftLocalDateKey } from '../puppy-log/insights-model.ts';
import { localDateTimeParts } from '../puppy-log/log-model.ts';
import { latestTrainingReflection } from './home-reflection.ts';
import { mondayOf, weekHighlights, type JourneyHistory } from './journey-week.ts';

type Profile = Pick<OwnedDog, 'birth_date' | 'expected_homecoming_date'>;

// These are prompts for the owner, never predictions about the dog.
const prompts = {
  waiting: [
    ['Första kvällen', 'Välj en sak du vill ha klar inför första kvällen.'],
    ['Frågor inför hämtningen', 'Skriv ner en fråga om valpens vardag som du vill ställa när ni ses.'],
    ['En hjälpande hand', 'Fundera på vem du kan be om hjälp den första tiden.'],
    ['Före hemkomsten', 'Ta en bild av en plats hemma som snart blir en del av er vardag.'],
    ['Något att längta till', 'Skriv ner en stund du ser fram emot att dela med din hund.'],
  ],
  early: [
    ['En liten upptäckt', 'Lägg märke till vad din valp stannar upp och tittar på idag.'],
    ['En stund att minnas', 'Fånga en liten vardagsstund i en bild eller några ord.'],
    ['En lugn stund', 'Lägg märke till var valpen väljer att vila idag.'],
    ['Dagens första gång', 'Hände något för första gången idag? Skriv ner det medan du minns.'],
  ],
  puppy: [
    ['Lek på valpens vis', 'Lägg märke till vilken lek valpen själv tar initiativ till.'],
    ['Ett litet framsteg', 'Fundera på vad som känns lite enklare nu än för en vecka sedan.'],
    ['Ett favoritställe', 'Vilken plats återvänder valpen till? Ta en bild om du vill.'],
    ['Ett eget uttryck', 'Lägg märke till hur valpen ber om din uppmärksamhet.'],
    ['Vardagen i bilder', 'Välj ett ögonblick som säger något om livet med din valp just nu.'],
  ],
  young: [
    ['Från valp till unghund', 'Tänk på en vana från valptiden. Hur ser den ut idag?'],
    ['Det som fungerar', 'Välj en vardagsrutin som du vill behålla under unghundstiden.'],
    ['Nya intressen', 'Lägg märke till vad som fångar din unghunds intresse idag.'],
    ['En plats ni känner', 'Vad gör din unghund på en välbekant plats idag? Spara ett minne.'],
    ['Ett steg tillsammans', 'Tänk tillbaka på något ni övat på. Vad vill du själv komma ihåg?'],
  ],
  everyday: [
    ['Er egen rytm', 'Lägg märke till vilken stund på dagen du uppskattar mest med din hund.'],
    ['Ett minne att spara', 'Välj en stund från veckan som du vill kunna återvända till.'],
    ['Det lilla i vardagen', 'Vilken vana får dig att le? Skriv ner den med några ord.'],
    ['En favorit i repris', 'Fundera på vad ni gärna gör tillsammans om och om igen.'],
  ],
} as const;

export function dayFocus(dog: Profile, today: string) {
  const birth = dog.birth_date;
  const age = automaticDogAge(birth, today);
  const expected = dog.expected_homecoming_date;
  const waiting = validCalendarDate(expected) && expected >= today;
  const arrival = waiting ? expected === today ? 'Planerad hemkomst idag'
    : 'Planerad hemkomst ' + formatInsightsDate(expected, expected.slice(0, 4) !== today.slice(0, 4)) : null;
  const stage = waiting ? 'Inför hemkomsten' : age?.stage === 'VALP' ? 'Valp'
    : age?.stage === 'UNGHUND' ? 'Unghund' : age ? 'Vuxen' : 'Vardagen';
  const group = waiting ? 'waiting' : age?.stage === 'VALP' ? ageInWeeks(birth, today) < 12 ? 'early' : 'puppy'
    : age?.stage === 'UNGHUND' ? 'young' : 'everyday';
  const options = prompts[group];
  const day = Date.parse(today + 'T00:00:00Z') / 86_400_000;
  const [title, prompt] = options[Number.isFinite(day) ? ((day % options.length) + options.length) % options.length : 0];
  const base = { age: age?.label ?? null, stage, arrival, title, prompt, special: false };
  if (!age || waiting) return base;
  if (today === addMonthsClamped(birth, 12)) {
    return { ...base, special: true, title: 'Ett år idag!', prompt: 'Vilket minne från det första året vill du spara till nästa födelsedag?' };
  }
  const transition = addMonthsClamped(birth, 6);
  if (today === transition) {
    return { ...base, special: true, title: 'Sex månader idag', prompt: 'Nu visar Tassla unghundstiden. Vad vill du ta med dig från valptiden?' };
  }
  if (today === shiftLocalDateKey(transition, -1)) {
    return { ...base, special: true, title: 'Snart sex månader', prompt: 'I morgon börjar unghundstiden i Tassla. Välj ett minne från valptiden.' };
  }
  return base;
}

// Compare the same finished weekdays only. Sparse logging cannot support a comparison.
function walkComparison(history: JourneyHistory, monday: string, today: string, now: number) {
  if (!history.events || today < shiftLocalDateKey(monday, 2)) return null;
  const previous = shiftLocalDateKey(monday, -7);
  const yesterday = shiftLocalDateKey(today, -1);
  const previousEnd = shiftLocalDateKey(yesterday, -7);
  const currentDays = weekHighlights(history, monday, yesterday, now).dailyLogs;
  const previousDays = weekHighlights(history, previous, previousEnd, now).dailyLogs;
  if (!currentDays?.every(Boolean) || !previousDays?.every(Boolean)) return null;
  const currentWalks = new Set<string>();
  const previousWalks = new Set<string>();
  for (const event of history.events) {
    if (event.type !== 'walk' || event.dogId !== history.dogId || !(Date.parse(event.occurredAt) <= now)) continue;
    const date = localDateTimeParts(event.occurredAt).date;
    if (date >= monday && date <= yesterday) currentWalks.add(event.id);
    if (date >= previous && date <= previousEnd) previousWalks.add(event.id);
  }
  if (!currentWalks.size || !previousWalks.size) return null;
  const through = ['mån', 'tis', 'ons', 'tors', 'fre', 'lör'][currentDays.length - 1];
  return { period: 'Mån–' + through, current: currentWalks.size, previous: previousWalks.size };
}

export function journeyWeekDetail(dogId: string, today: string, history: JourneyHistory,
  programs: readonly PublishedTrainingProgram[], now: number) {
  const monday = mondayOf(today);
  const period = monday === today ? formatInsightsDate(today) : formatInsightsDate(monday) + ' – ' + formatInsightsDate(today);
  const scoped = history.dogId === dogId ? history : { ...history, events: null, training: null };
  const week = weekHighlights(scoped, monday, today, now);
  const inWeek = (timestamp: string) => {
    if (!(Date.parse(timestamp) <= now)) return false;
    const date = localDateTimeParts(timestamp).date;
    return date >= monday && date <= today;
  };
  const training = scoped.training ? latestTrainingReflection({
    journeys: scoped.training.journeys,
    sessions: scoped.training.sessions.filter((item) => inWeek(item.performed_at)),
    milestones: scoped.training.milestones.filter((item) => inWeek(item.confirmed_at)),
  }, programs, dogId, new Set(), new Date(now)) : null;
  return {
    period, loggedDays: week.dailyLogs?.filter(Boolean).length ?? null,
    logCount: week.logCount, walkHighlight: week.walkHighlight,
    comparison: week.logComplete ? walkComparison(scoped, monday, today, now) : null,
    trainingSummary: week.trainingComplete ? week.trainingSummary : null,
    training: training && { kind: training.kind, label: training.label, date: training.date },
  };
}
