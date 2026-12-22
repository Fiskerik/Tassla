import { programStatus, type OverviewProgram } from './training-overview.ts';
import { weekTheme, type Interest } from '../home/weekly-journey.ts';

type Guide = { interest: Interest; ages: string; goal: string; min: number; max?: number };
// Exact published versions only. Draft instructions are never part of the client bundle.
const guides: Record<string, Guide> = {
  '62000000-0000-4000-8000-000000000009': { interest: 'handling', min: 8, ages: 'Från 8 veckor, när hunden söker kontakt', goal: 'Hunden kan välja att fortsätta eller ta paus vid beröring.' },
  '62000000-0000-4000-8000-000000000010': { interest: 'environment', min: 8, ages: 'Från 8 veckor, på en lugn plats', goal: 'Hunden kan undersöka en ny miljö och dra sig undan i egen takt.' },
  '62000000-0000-4000-8000-000000000011': { interest: 'alone', min: 8, ages: 'När hunden är trygg hemma, tidigast från 8 veckor', goal: 'Hunden kan vila medan du rör dig en kort bit bort. Gå tillbaka direkt vid oro.' },
  'e3176338-849e-54ee-bd9c-ed0a8aa75f64': { interest: 'recall', min: 8, ages: 'Från 8 veckor, börja inomhus', goal: 'Hunden vänder och kommer till dig på en välbekant signal.' },
  '72000000-0000-4000-8000-000000000001': { interest: 'puppy', min: 8, max: 52, ages: 'Från 8 veckor, när valpen landat hemma', goal: 'Valpen vänder sig mot dig när den hör sitt namn.' },
  '72000000-0000-4000-8000-000000000002': { interest: 'everyday', min: 12, ages: 'Från cirka 3 månader, när selen känns trygg', goal: 'Ni kan gå några steg tillsammans med en mjuk båge på kopplet.' },
  '72000000-0000-4000-8000-000000000003': { interest: 'calm', min: 8, ages: 'Från 8 veckor, i en lugn stund', goal: 'Hunden väljer att koppla av på filten medan du sitter bredvid.' },
  '72000000-0000-4000-8000-000000000004': { interest: 'social', min: 16, ages: 'Från cirka 4 månader, på trygga promenader', goal: 'Hunden kan se en annan hund och sedan gå vidare med dig på tryggt avstånd.' },
  '72000000-0000-4000-8000-000000000005': { interest: 'focus', min: 12, ages: 'Från cirka 3 månader, när hunden söker kontakt', goal: 'Hunden nuddar din öppna hand med nosen och kan följa den ett steg.' },
  '72000000-0000-4000-8000-000000000006': { interest: 'nose', min: 12, ages: 'Från cirka 3 månader, när hunden vill leta', goal: 'Hunden följer ett kort spår av godbitar runt en sväng.' },
  '72000000-0000-4000-8000-000000000007': { interest: 'retrieve', min: 16, ages: 'Från cirka 4 månader, för hundar som gillar att bära', goal: 'Hunden bär en leksak mot dig och släpper den frivilligt för att byta.' },
  '72000000-0000-4000-8000-000000000008': { interest: 'handling', min: 12, ages: 'Från cirka 3 månader, efter trygg beröring', goal: 'Hunden väljer att komma tillbaka för ett mjukt borsttag.' },
  '72000000-0000-4000-8000-000000000009': { interest: 'senior', min: 364, ages: 'För äldre hundar, i egen takt', goal: 'Hunden får välja doftstopp och väg på en kort, välbekant runda.' },
};

export function programGuide(id: string): Guide | undefined {
  return guides[id];
}

export const tracks = {
  nose: { label: 'Nosa', order: ['nose', 'environment', 'recall'], tip: 'Göm en välkänd leksak nära er. Låt hunden visa hur länge den vill leta.' },
  retrieve: { label: 'Bära', order: ['retrieve', 'recall', 'nose'], tip: 'Prova ett frivilligt byte om hunden gärna bär leksaker. Låt den behålla saken om den vill.' },
  focus: { label: 'Samarbeta', order: ['focus', 'calm', 'everyday'], tip: 'Växla mellan en kort kontaktövning och en paus så att hunden får välja att fortsätta.' },
  calm: { label: 'Koppla av', order: ['calm', 'environment', 'alone'], tip: 'Börja på en välkänd plats. Ta med samma filt när ni provar en ny miljö.' },
  handling: { label: 'Pälsvård', order: ['handling', 'focus', 'calm'], tip: 'Låt hunden själv komma fram till borsten. Börja med trygg beröring och pausa ofta.' },
  social: { label: 'Hundmöten', order: ['social', 'everyday', 'focus'], tip: 'Välj en bred väg där ni kan gå undan tillsammans i god tid.' },
} satisfies Record<string, { label: string; order: Interest[]; tip: string }>;
export type Track = keyof typeof tracks;

const breeds: Record<string, Track> = {
  'labrador': 'retrieve', 'labrador retriever': 'retrieve', 'golden retriever': 'retrieve', 'flatcoated retriever': 'retrieve',
  'nova scotia duck tolling retriever': 'retrieve', 'curly coated retriever': 'retrieve',
  'border collie': 'focus', 'australian shepherd': 'focus', 'shetland sheepdog': 'focus',
  'tysk schäferhund': 'focus', 'schäfer': 'focus', 'australian kelpie': 'focus',
  'lagotto romagnolo': 'nose', 'beagle': 'nose', 'tax': 'nose', 'drever': 'nose',
  'cocker spaniel': 'nose', 'engelsk springer spaniel': 'nose', 'basset hound': 'nose',
  'bichon havanais': 'handling', 'pudel': 'handling', 'shih tzu': 'handling',
  'malteser': 'handling', 'lhasa apso': 'handling', 'bichon frisé': 'handling',
};

export function breedTrack(breed: string): Track | null {
  const name = breed.trim().toLowerCase().replace(/\s+/g, ' ');
  return Object.prototype.hasOwnProperty.call(breeds, name) ? breeds[name] : null;
}

export function eligible(program: OverviewProgram, weeks: number | null) {
  const guide = programGuide(program.id);
  return program.currentAgeBreedMatch === true && weeks !== null && weeks >= (guide?.min ?? 8)
    && (guide?.max == null || weeks <= guide.max);
}

export function personalPrograms<T extends OverviewProgram>(programs: readonly T[], weeks: number | null,
  breed: string, choice: Track | null, waiting: boolean) {
  const track = choice ?? breedTrack(breed);
  const theme = weekTheme(weeks, waiting);
  const order: Interest[] = [
    ...(choice ? tracks[choice].order : []),
    ...(weeks !== null && weeks < 12 ? ['puppy' as const] : []),
    ...(weeks !== null && weeks >= 364 ? ['senior' as const] : []),
    ...(!choice && track ? tracks[track].order : []),
    ...(theme ? [theme.interest] : []),
  ];
  function score(p: T) {
    const guide = programGuide(p.id);
    const rank = guide ? order.indexOf(guide.interest) : -1;
    return rank < 0 ? order.length : rank;
  }
  return programs.map(p => !waiting && eligible(p, weeks) ? p : { ...p, currentAgeBreedMatch: false })
    .sort((a, b) => score(a) - score(b));
}

export function trainingPath<T extends OverviewProgram>(programs: readonly T[], track: Track | null, unavailable: ReadonlySet<string>) {
  const order: readonly Interest[] | undefined = track ? tracks[track].order : undefined;
  const available = programs.filter(p => {
    const guide = programGuide(p.id);
    return p.currentAgeBreedMatch && !unavailable.has(p.id) && guide && (!order || order.includes(guide.interest))
      && ['not_started', 'in_progress'].includes(programStatus(p));
  });
  // A supporting exercise must never unlock a focus before the main activity is available.
  if (track && !available.some(p => programGuide(p.id)?.interest === track)) return [];
  return available.slice(0, 3);
}

/** Keep the age-specific starting point visible before optional breed suggestions. */
export function automaticTrack(programs: readonly OverviewProgram[], breed: string, unavailable: ReadonlySet<string>) {
  const first = trainingPath(programs, null, unavailable)[0];
  const interest = first && programGuide(first.id)?.interest;
  if (interest === 'puppy' || interest === 'senior') return null;
  return breedTrack(breed);
}
