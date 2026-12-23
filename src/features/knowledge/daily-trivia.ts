type TriviaQuestion = {
  title: string;
  options: readonly [string, string, string];
  correct: 0 | 1 | 2;
  explanation: string;
  source: string;
};

const statistics = {
  names: 'https://jordbruksverket.se/download/18.715de5b19b9142b1b3f08a/1767944570204/De-popularaste-hundnamnen-2025-tga.pdf',
  counties: 'https://jordbruksverket.se/download/18.715de5b19b9142b1b3f087/1767944570012/Antal-hundar-per-lan-och-kommun-2025-tga.pdf',
  breeds: 'https://jordbruksverket.se/download/18.715de5b19b9142b1b3f088/1767944570101/Antal-hundar-per-ras-2025-tga.pdf',
  registry: 'https://jordbruksverket.se/e-tjanster-databaser-och-appar/e-tjanster-och-databaser-djur/hundregistret/statistik-ur-hundregistret',
  skk: 'https://www.skk.se/nyheter/2026/1/okad-marknadsandel-2025-nar-fler-valde-rashund',
};

const questions: readonly TriviaQuestion[] = [
  {
    title: 'Vilka färger har en hund lättast att skilja åt?',
    options: ['Rött och grönt', 'Blått och gult', 'Bara olika gråtoner'], correct: 1,
    explanation: 'Hundar ser färger. De har två typer av tappar i ögat, medan de flesta människor har tre.',
    source: 'https://vcahospitals.com/resources/behavior/pets-don-t-just-see-in-black-and-white',
  },
  {
    title: 'Vilket hundnamn toppade Jordbruksverkets lista 2025?',
    options: ['Bella', 'Charlie', 'Molly'], correct: 2,
    explanation: 'I hundregistret fanns 8 636 hundar som hette Molly. Bella kom tvåa och Charlie trea.',
    source: statistics.names,
  },
  {
    title: 'Hur många tår har en norsk lundehund normalt på varje tass?',
    options: ['Fyra', 'Fem', 'Sex'], correct: 2,
    explanation: 'Sex tår på varje tass är ett av rasens kännetecken.',
    source: 'https://www.skk.se/hundraser/norsk-lundehund',
  },
  {
    title: 'Vad kan en viftande svans betyda?',
    options: ['Både glädje och oro', 'Alltid glädje', 'Alltid en inbjudan till lek'], correct: 0,
    explanation: 'Svansens läge, hur den rör sig och resten av kroppen ger fler ledtrådar.',
    source: 'https://vcahospitals.com/resources/behavior-dog/communication/what-your-dog-s-tail-is-saying',
  },
  {
    title: 'Vilket län hade flest registrerade hundar vid slutet av 2025?',
    options: ['Stockholms län', 'Skåne län', 'Västra Götalands län'], correct: 0,
    explanation: 'Stockholms län hade 158 869 hundar i registret. Det var bara 1 661 fler än i Skåne.',
    source: statistics.counties,
  },
  {
    title: 'Vad är en lagotto romagnolo särskilt känd för att nosa upp i Italien?',
    options: ['Oliver', 'Tryffel', 'Kastanjer'], correct: 1,
    explanation: 'När våtmarker i Italien torrlades fick den tidigare vattenhunden ett nytt jobb som tryffelletare.',
    source: 'https://www.skk.se/hundraser/lagotto-romagnolo',
  },
  {
    title: 'Hur många mjölktänder har en valp när alla har kommit fram?',
    options: ['20', '32', '28'], correct: 2,
    explanation: 'Valpens mjölktänder byts senare ut mot permanenta tänder.',
    source: 'https://vcahospitals.com/know-your-pet/teeth-teething-and-chewing-in-puppies',
  },
  {
    title: 'Vilken ras toppade Svenska Kennelklubbens registreringslista 2025?',
    options: ['Golden retriever', 'Labrador retriever', 'Tysk schäferhund'], correct: 1,
    explanation: 'Med 2 899 nyregistreringar låg labradoren etta för femtonde året i rad.',
    source: statistics.skk,
  },
  {
    title: 'Vad kan hundens morrhår känna av?',
    options: ['Små luftrörelser', 'Skiftningar i ljuset', 'Dofter på långt håll'], correct: 0,
    explanation: 'När morrhåren rör sig registrerar känsliga nerver vid hårsäckarna rörelsen.',
    source: 'https://vcahospitals.com/know-your-pet/why-do-dogs-have-whiskers',
  },
  {
    title: 'Vilket jobb hade västgötaspetsen på gården?',
    options: ['Dra mjölkvagnar', 'Valla kor', 'Vakta bikupor'], correct: 1,
    explanation: 'Den lilla spetshunden hjälpte till att hålla ihop nötboskapen. Förr kallades rasen svensk vallhund.',
    source: 'https://www.skk.se/hundraser/vastgotaspets',
  },
  {
    title: 'Hur många hundar fanns i Sveriges hundregister vid slutet av 2025?',
    options: ['Cirka 650 000', 'Cirka 1,1 miljoner', 'Cirka 1,8 miljoner'], correct: 1,
    explanation: 'Jordbruksverkets siffror för de 21 länen blir tillsammans 1 064 851 hundar.',
    source: statistics.counties,
  },
  {
    title: 'Vad kan en gäspning betyda även när hunden är pigg?',
    options: ['Att hunden känner sig osäker', 'Att hunden har fångat ett doftspår', 'Att hunden hör ett högt ljud bättre'], correct: 0,
    explanation: 'Hundar kan gäspa när de känner sig stressade. Sammanhanget ger ledtrådar till varför.',
    source: 'https://vcahospitals.com/resources/behavior-dog/why-do-dogs-yawn',
  },
  {
    title: 'Vilka arbetade den portugisiska vattenhunden med längs kusten?',
    options: ['Fyrvaktare', 'Lotsar', 'Fiskare'], correct: 2,
    explanation: 'Hundarna hjälpte fiskarna både ombord på båtarna och i vattnet.',
    source: 'https://www.skk.se/hundraser/portugisisk-vattenhund',
  },
  {
    title: 'Vilken månad 2025 fick Jordbruksverkets hundregister flest nya hundar?',
    options: ['Juli', 'December', 'Mars'], correct: 0,
    explanation: 'I juli nyregistrerades 6 182 hundar. Juni kom närmast med 5 803.',
    source: statistics.registry,
  },
  {
    title: 'Varför kan hundens ögon lysa i ficklampans sken?',
    options: ['Tårarna lagrar dagsljus', 'Ett skikt i ögat reflekterar ljus', 'Pupillen bildar eget ljus'], correct: 1,
    explanation: 'Ljuset får en andra chans att nå näthinnan. Det hjälper hunden att se i skymningen.',
    source: 'https://vcahospitals.com/resources/conditions-dog/eyes-ears-nose/why-do-pet-s-eyes-glow-in-the-dark',
  },
  {
    title: 'Vilken sport avlades whippeten fram för?',
    options: ['Kapplöpning', 'Agility', 'Dragkamp'], correct: 0,
    explanation: 'Snabbheten kom också till nytta när rasen användes för harjakt.',
    source: 'https://www.skk.se/hundraser/whippet',
  },
  {
    title: 'När brukar en valp öppna ögonen?',
    options: ['Direkt efter födseln', 'Efter ungefär en till två veckor', 'Efter två månader'], correct: 1,
    explanation: 'Valpar föds med slutna ögonlock. Ögonen öppnas gradvis.',
    source: 'https://vcahospitals.com/all-our-pets/know-your-pet/breeding-for-dog-owners-caring-from-birth-to-weaning',
  },
  {
    title: 'Hur många hundar hette Luna i Jordbruksverkets hundregister 2025?',
    options: ['Ungefär 500', 'Ungefär 1 500', 'Ungefär 5 500'], correct: 2,
    explanation: 'Luna låg på sjunde plats med 5 460 hundar.',
    source: statistics.names,
  },
  {
    title: 'Var har samojedhunden sitt ursprung?',
    options: ['På Island', 'I Alaska', 'I Sibirien'], correct: 2,
    explanation: 'I Sibirien användes hundarna bland annat för att dra och jaga.',
    source: 'https://www.skk.se/hundraser/samojedhund',
  },
  {
    title: 'Vad hjälper Jacobsons organ hunden att uppfatta?',
    options: ['Kemiska signaler', 'Tonhöjd', 'Ljusstyrka'], correct: 0,
    explanation: 'Organet sitter i näshålan och fångar bland annat upp feromoner.',
    source: 'https://vcahospitals.com/know-your-pet/why-dogs-sniff-butts',
  },
  {
    title: 'Vilken svensk ras kom fyra på Svenska Kennelklubbens topplista 2025?',
    options: ['Drever', 'Jämthund', 'Västgötaspets'], correct: 1,
    explanation: 'Svenska Kennelklubben registrerade 1 117 jämthundar under året.',
    source: statistics.skk,
  },
  {
    title: 'Vilken fågel användes norsk lundehund för att fånga?',
    options: ['Tjäder', 'Ripa', 'Lunnefågel'], correct: 2,
    explanation: 'Rasens namn ger en ledtråd. I flera hundra år användes den till att fånga lunnefåglar.',
    source: 'https://www.skk.se/hundraser/norsk-lundehund',
  },
  {
    title: 'Hur många tänder har en vuxen hund med full tanduppsättning?',
    options: ['32', '42', '36'], correct: 1,
    explanation: 'En vuxen hund har då 14 fler tänder än en valp med alla sina mjölktänder.',
    source: 'https://vcahospitals.com/know-your-pet/teeth-teething-and-chewing-in-puppies',
  },
  {
    title: 'Hur många labradorer fanns i Jordbruksverkets hundregister vid slutet av 2025?',
    options: ['Cirka 4 000', 'Cirka 14 000', 'Cirka 40 000'], correct: 2,
    explanation: 'Registret innehöll 40 002 labradorer i alla åldrar.',
    source: statistics.breeds,
  },
  {
    title: 'Vad går hundsporten lure coursing ut på?',
    options: ['Att följa ett doftspår', 'Att valla får', 'Att jaga en rörlig låtsashare'], correct: 2,
    explanation: 'Sporten efterliknar harjakt. Basenji är en av raserna som tävlar i grenen.',
    source: 'https://www.skk.se/hundraser/basenji',
  },
  {
    title: 'När får en valp sina första morrhår?',
    options: ['Före födseln', 'När ögonen öppnas', 'Vid tandbytet'], correct: 0,
    explanation: 'Morrhåren är bland de första hårstråna som utvecklas hos valpen.',
    source: 'https://vcahospitals.com/know-your-pet/why-do-dogs-have-whiskers',
  },
  {
    title: 'Vilka ljud kan hundar höra som ligger utanför människans hörselområde?',
    options: ['Mycket djupa bastoner', 'Mycket ljusa toner', 'Inga alls'], correct: 1,
    explanation: 'Hundens hörsel når högre frekvenser än vår. En ton kan alltså vara för ljus för oss men hörbar för hunden.',
    source: 'https://www.akc.org/expert-advice/training/why-music-is-therapeutic-for-dogs/',
  },
  {
    title: 'Vilket område hade flest hundar i hundregistret i slutet av 2025?',
    options: ['Stockholms kommun', 'Göteborg och Malmö tillsammans', 'Det var precis lika många'], correct: 0,
    explanation: 'Stockholm hade 50 530 hundar i registret. Göteborg och Malmö hade tillsammans 49 076.',
    source: statistics.counties,
  },
  {
    title: 'Var ska en basenji enligt rasstandarden ha vita tecken?',
    options: ['På öronspetsarna', 'Runt båda ögonen', 'På tassarna, bröstet och svansspetsen'], correct: 2,
    explanation: 'Pälsen kan ha flera olika färger, men de vita tecknen på de tre ställena hör till rasens kännetecken.',
    source: 'https://www.skk.se/hundraser/basenji',
  },
  {
    title: 'Hur kan en nyfödd valp känna igen sin mamma?',
    options: ['På doften', 'På pälsens färg', 'På öronens form'], correct: 0,
    explanation: 'Valpen kan urskilja sin mammas doft redan innan den har öppnat ögonen.',
    source: 'https://vcahospitals.com/know-your-pet/why-dogs-sniff-butts',
  },
];

// The caller supplies the Stockholm calendar day. UTC arithmetic avoids daylight-saving offsets.
export function triviaForDay(day: string): TriviaQuestion {
  const date = new Date(day + 'T00:00:00Z');
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== day) throw new Error('Invalid trivia date');
  const offset = (date.getTime() - Date.UTC(2026, 11, 23)) / 86_400_000;
  return questions[((offset % questions.length) + questions.length) % questions.length];
}
