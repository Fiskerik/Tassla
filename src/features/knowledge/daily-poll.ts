import { shiftLocalDateKey } from '../puppy-log/insights-model.ts';

// v2 is immutable. A different order, choice or cycle length needs a new RPC version.
const questions = [
  ['Vad gör din hund helst på promenaden?', 'Nosar länge', 'Håller högt tempo', 'Spanar på omgivningen'],
  ['Vilken stund tillsammans gillar du mest?', 'Morgonrundan', 'Lekstunden', 'Kvällsmyset'],
  ['Vad kallar du oftast din hund?', 'Sitt namn', 'Ett smeknamn', 'Olika namn varje dag'],
  ['Hur valde du hundens namn?', 'Det passade personligheten', 'Jag gillade hur det lät', 'Namnet fanns redan'],
  ['Vilket väder verkar din hund gilla bäst?', 'Sol', 'Regn', 'Snö'],
  ['Hur visar din hund att det är dags att leka?', 'Hämtar en leksak', 'Gör en lekbugning', 'Puffar på mig'],
  ['Vad är roligast att göra ihop?', 'Upptäcka nya platser', 'Öva på något', 'Bara vara tillsammans'],
  ['Vilken typ av leksak är favoriten?', 'Mjukisdjur', 'Boll', 'Kampleksak'],
  ['Vem vaknar först hemma hos er?', 'Jag', 'Hunden', 'Det varierar'],
  ['Hur reagerar din hund när kameran kommer fram?', 'Poserar', 'Tittar bort', 'Kommer jättenära'],
  ['Vad är bäst med att vara hundägare?', 'Sällskapet', 'Tiden utomhus', 'Alla roliga upptåg'],
  ['Vad väljer din hund när ni kommer hem?', 'En viloplats', 'Vattenskålen', 'Mer lek'],
  ['Var går ni helst på helgen?', 'I skogen', 'Vid vattnet', 'I kvarteret'],
  ['Vad har du flest hundbilder på?', 'Sovstunder', 'Äventyr', 'Roliga miner'],
  ['Hur hälsar din hund på dig hemma?', 'Viftar på svansen', 'Hämtar något', 'Tar det lugnt'],
  ['Vad tycker din hund om vattenpölar?', 'Rakt igenom', 'Går runt', 'Måste undersökas'],
  ['Hur brukar ni välja promenadväg?', 'En favorit i repris', 'En ny väg', 'Hunden får välja'],
  ['Vad packar du helst för en hundutflykt?', 'En favoritleksak', 'En filt', 'Något gott'],
  ['Vad är mest typiskt för din hund?', 'Nyfiken upptäckare', 'Lugn livsnjutare', 'Busig kompis'],
  ['Hur tar ni er oftast till en ny promenadplats?', 'Till fots', 'Med bil', 'Med buss eller tåg'],
  ['När tar ni helst en längre runda?', 'På morgonen', 'Mitt på dagen', 'På kvällen'],
  ['Var trivs din hund bäst när du läser?', 'Alldeles intill', 'På sin egen plats', 'Där det händer något'],
  ['Hur ser drömhelgen med hund ut?', 'Stugliv', 'Hemma i lugn och ro', 'En dagsutflykt'],
  ['Vad vill du lära dig mer om som hundägare?', 'Hundens kroppsspråk', 'Lek och aktivering', 'Vardagsrutiner'],
  ['Vad är svårast att hålla fritt från hundhår?', 'Kläderna', 'Soffan', 'Bilen'],
  ['Hur ser din hunds sovstil ut?', 'Hopkurad', 'Utsträckt', 'Med tassarna i vädret'],
  ['Hur ofta pratar du med din hund på promenaden?', 'Hela tiden', 'Ibland', 'Vi går mest i tystnad'],
  ['Vad gör hunden när du tar fram kopplet?', 'Kommer direkt', 'Väntar lugnt', 'Blir alldeles sprallig'],
  ['Vilken hundpryl använder du mest ute?', 'Godisväskan', 'Reflexerna', 'Långlinan'],
  ['Vilken del av hundlivet överraskade dig mest?', 'Hur mycket jag lär mig', 'Hur ofta jag skrattar', 'Hur vardagen förändras'],
] as const satisfies readonly (readonly [string, string, string, string])[];

export function pollForDay(day: string) {
  const offset = (Date.parse(day + 'T00:00:00Z') - Date.UTC(2026, 11, 1)) / 86400000;
  if (!Number.isInteger(offset) || shiftLocalDateKey(day, 0) !== day) throw new Error('Invalid poll date');
  const index = ((offset % questions.length) + questions.length) % questions.length;
  const [title, ...options] = questions[index];
  return { day, index, title, options };
}

export type PollState = { day: string; voted: boolean; currentResults: number[] | null; results: number[] | null };
export type PollRequest = (day: string, choice?: number) => Promise<PollState>;

export function parsePoll(value: unknown): PollState {
  if (!value || typeof value !== 'object') throw new Error('Missing poll');
  const { day, voted, currentResults, results } = value as Partial<PollState>;
  if (typeof day !== 'string' || typeof voted !== 'boolean') throw new Error('Invalid poll');
  pollForDay(day);
  return { day, voted, currentResults: parseTotals(currentResults), results: parseTotals(results) };
}

function parseTotals(results: unknown): number[] | null {
  if (results === null) return null;
  if (!Array.isArray(results) || results.length !== 3
    || !results.every((n) => Number.isSafeInteger(n) && n >= 0 && n <= 2147483647)) throw new Error('Invalid totals');
  return results.reduce((sum, n) => sum + n, 0) >= 5 ? results : null;
}

export function percentages(counts: number[]) {
  const total = counts.reduce((sum, n) => sum + n, 0);
  if (total < 5) return [];
  const shares = counts.map((n) => 100 * n / total);
  const rounded = shares.map(Math.floor);
  const left = 100 - rounded.reduce((sum, n) => sum + n, 0);
  const order = shares.map((share, i) => ({ i, fraction: share - rounded[i] })).sort((a, b) => b.fraction - a.fraction);
  for (const { i } of order.slice(0, left)) rounded[i]++;
  return rounded;
}
