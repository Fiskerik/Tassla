import { parseTrainingInstruction, type TrainingInstructionBlock } from './training-instruction.ts';
import type { TrainingSessionFeedback } from './training-progression.ts';

const feedbackHeadings: Record<TrainingSessionFeedback, string> = {
  practice_more: 'Gör det lättare',
  paused_early: 'Trygg träning',
  worked_as_planned: 'Tecken på framsteg',
};

export function splitTrainingGuidance(blocks: TrainingInstructionBlock[], feedback: TrainingSessionFeedback | null) {
  const start = feedback ? blocks.findIndex((block) => block.type === 'heading' && block.text === feedbackHeadings[feedback]) : -1;
  if (start < 0) return { guidance: [], remaining: blocks };
  let end = start + 1;
  while (end < blocks.length && blocks[end].type !== 'heading') end++;
  if (end === start + 1) return { guidance: [], remaining: blocks };
  return { guidance: blocks.slice(start, end), remaining: [...blocks.slice(0, start), ...blocks.slice(end)] };
}

const handlingHelp = 'Vid ihållande oro eller svår hantering, be veterinär om vägledning.';
const handlingSafety = 'Börja när hunden är lugn. Avbryt vid obehag och gör nästa försök lättare.';
const environmentSafety = 'Blir hunden rädd eller överväldigad? Avbryt, öka avståndet och prova något enklare nästa gång.';
const environmentHelp = 'Vid återkommande, kraftig eller svår rädsla, kontakta veterinär först.';
const distanceSafety = 'Avbryt vid oro. Gå tillbaka till det läge där hunden senast var lugn.';
const distancePace = 'Öka först när hunden är bekväm. Följ hundens takt utan fasta tidsmål.';
const distanceHelp = 'Vid kvarstående eller kraftig oro, kontakta veterinär först.';

// Goals describe the exercise purpose; they never certify ability or drive progress.
const PLAIN_EXERCISES = [
  {
    "title": "Låt hunden välja kontakt",
    "summary": {
      "why": "Hunden får själv välja om den vill ta kontakt.",
      "steps": [
        "Sitt stilla med handen avslappnad en bit bort.",
        "Belöna om hunden närmar sig eller nosar.",
        "Låt hunden gå undan utan att locka tillbaka den."
      ],
      "safety": handlingSafety,
      "help": handlingHelp
    },
    "goal": "Ge utrymme för frivillig kontakt utan att locka närmare.",
    "steps": [
      "Sitt stilla och erbjud en avslappnad hand en bit ifrån hunden.",
      "Belöna om hunden själv närmar sig eller nosar.",
      "Försök inte locka den närmare om den väljer att gå undan."
    ]
  },
  {
    "title": "Prova en kort beröring",
    "summary": {
      "why": "Pausen ger hunden möjlighet att välja om den vill fortsätta.",
      "steps": [
        "Vänta tills hunden själv söker kontakt och verkar bekväm.",
        "Rör lätt och kort vid ett ställe den accepterar.",
        "Belöna och pausa direkt."
      ],
      "safety": "Avbryt om hunden stelnar, vänder bort sig eller går undan. Tolka signalerna tillsammans och i sitt sammanhang. Börja senare om med ”Låt hunden välja kontakt”.",
      "help": handlingHelp,
      "originalIncludesStopRule": true
    },
    "clarification": "Med steg 1 avses övningen Låt hunden välja kontakt.",
    "goal": "Prova en lätt, kort beröring när kontakten är frivillig och bekväm.",
    "steps": [
      "När hunden självmant söker kontakt och verkar bekväm, prova en lätt, kort beröring på en plats den accepterar.",
      "Belöna och pausa direkt.",
      "Om den blir stel, vänder bort sig eller går undan (tolka signalerna tillsammans och i sitt sammanhang), sluta och återgå senare till steg 1."
    ]
  },
  {
    "title": "Låt hunden välja om ni fortsätter",
    "summary": {
      "why": "Ni övar på att hunden kan välja även efter första beröringen.",
      "steps": [
        "Erbjud samma lätta beröring en annan gång.",
        "Pausa mellan försöken. Håll aldrig fast hunden.",
        "Fortsätt bara om hunden stannar frivilligt och verkar bekväm."
      ],
      "safety": handlingSafety,
      "help": handlingHelp
    },
    "goal": "Låta fortsatt kontakt vara frivillig, med pauser mellan försöken.",
    "steps": [
      "Erbjud samma enkla beröring igen en annan gång och pausa mellan försöken.",
      "Fortsätt bara när hunden själv stannar kvar och verkar bekväm.",
      "Avsluta om den visar obehag; gör inte övningen till fasthållning."
    ]
  },
  {
    "title": "Börja med att titta",
    "summary": {
      "why": "Hunden får utforska utan att behöva gå närmare.",
      "steps": [
        "Välj en lugn, välbekant plats.",
        "Låt hunden titta på något vardagligt på bekvämt avstånd.",
        "Belöna frivillig uppmärksamhet. Låt hunden vila eller gå undan."
      ],
      "safety": environmentSafety,
      "help": environmentHelp
    },
    "goal": "Observera en vardagssak på ett bekvämt avstånd.",
    "steps": [
      "Välj en lugn och bekant plats.",
      "Låt hunden observera en vardagssak på avstånd där den verkar bekväm.",
      "Belöna frivillig uppmärksamhet och låt den vila eller gå undan."
    ]
  },
  {
    "title": "Låt hunden närma sig själv",
    "summary": {
      "why": "Hunden får bestämma avståndet till det nya.",
      "steps": [
        "Låt hunden själv närma sig eller nosa när den är lugn.",
        "Belöna lugn nyfikenhet.",
        "Stanna längre bort om hunden tvekar. För den inte framåt."
      ],
      "safety": environmentSafety,
      "help": environmentHelp
    },
    "goal": "Ge utrymme för frivillig nyfikenhet utan att föra fram.",
    "steps": [
      "När hunden är lugn kan den själv få nosa eller närma sig samma sak.",
      "Belöna lugn nyfikenhet.",
      "Om den tvekar, stanna på lättare avstånd i stället för att föra den fram."
    ]
  },
  {
    "title": "Pausa när hunden behöver det",
    "summary": {
      "why": "Du övar på att anpassa avståndet efter hundens signaler.",
      "steps": [
        "Se efter sänkt kropp, bortvänt huvud, munslick eller försök att gå undan.",
        "Avsluta och öka avståndet vid sådana signaler.",
        "Prova något enklare senare."
      ],
      "safety": "Tolka signalerna tillsammans och i sitt sammanhang. En signal är ingen diagnos.",
      "help": environmentHelp,
      "originalIncludesHelp": true,
      "originalIncludesStopRule": true
    },
    "goal": "Uppmärksamma obehag och anpassa avstånd och svårighet.",
    "steps": [
      "Om hunden sänker kroppen, vänder bort sig, slickar sig om munnen eller försöker gå undan, avsluta och öka avståndet.",
      "Tolka signalerna tillsammans och i sitt sammanhang; en enstaka signal är inte en diagnos.",
      "Prova en enklare situation senare.",
      "Vid återkommande, kraftig eller svår rädsla, kontakta veterinär först; efter medicinsk bedömning kan veterinären vid behov hänvisa till kvalificerad, belöningsbaserad beteendehjälp."
    ]
  },
  {
    "title": "Gör viloplatsen trygg när du är hemma",
    "summary": {
      "why": "Ni börjar på viloplatsen medan du fortfarande finns nära.",
      "steps": [
        "Låt hunden utforska sin valda viloplats.",
        "Sitt lugnt i närheten utan att kräva kontakt.",
        "Låt hunden välja om den vill stanna eller gå."
      ],
      "safety": distanceSafety,
      "help": distanceHelp,
      "pace": distancePace
    },
    "goal": "Utforska viloplatsen frivilligt med närhet till en person.",
    "steps": [
      "Låt hunden utforska sin valda viloplats medan du finns i närheten.",
      "Du kan sitta lugnt där utan att kräva kontakt.",
      "Låt hunden själv stanna eller gå därifrån."
    ]
  },
  {
    "title": "Prova lite avstånd",
    "summary": {
      "why": "Ni övar på avstånd medan du fortfarande är hemma.",
      "steps": [
        "Vänta tills hunden är avslappnad på platsen.",
        "Flytta dig en liten bit. Stanna hemma.",
        "Gå tillbaka innan hunden blir orolig."
      ],
      "safety": distanceSafety,
      "help": distanceHelp,
      "pace": distancePace
    },
    "goal": "Öva ett litet avstånd i hemmet medan situationen är lugn.",
    "steps": [
      "När hunden är avslappnad på platsen, flytta dig en liten bit medan du fortfarande är hemma och återvänd medan den är lugn.",
      "Öka utmaningen bara efter att hunden bekvämt klarat det föregående steget."
    ]
  },
  {
    "title": "Gå ur sikte och backa vid oro",
    "summary": {
      "why": "Ni går från lite avstånd till en kort stund utom synhåll.",
      "steps": [
        "Börja först när hunden klarar avståndet lugnt.",
        "Gå kort ur sikte.",
        "Kom tillbaka innan hunden blir orolig."
      ],
      "safety": distanceSafety,
      "help": distanceHelp,
      "originalIncludesHelp": true,
      "originalIncludesStopRule": true,
      "pace": distancePace
    },
    "goal": "Öva en kort stund ur sikte på en bekväm nivå.",
    "steps": [
      "När hunden klarar avståndet lugnt kan du kort gå ur sikte och komma tillbaka innan den blir orolig.",
      "Om den visar oro, avbryt och gå tillbaka till senast bekväma nivå.",
      "Vid kvarstående eller kraftig oro, kontakta veterinär först; efter medicinsk bedömning kan veterinären vid behov hänvisa till kvalificerad, belöningsbaserad beteendehjälp."
    ]
  }
];

const outdoorPreparation = 'Ta med en belöning. Välj en säker inhägnad plats eller använd långlina fäst i en välpassande sele.';

const STRUCTURED_EXERCISES = [
  {
    "title": "Kom nära inomhus",
    "summary": {
      "why": "Ni börjar nära så att ni kan öva på själva signalen.",
      "steps": [
        "Stå nära och vänta på hundens uppmärksamhet.",
        "Säg signalen vänligt. Ta ett steg bakåt.",
        "Ge hunden tid att svara innan du upprepar signalen.",
        "Beröm och belöna när hunden kommer."
      ]
    },
    "goal": "Öva inkallningssignalen på kort avstånd inomhus.",
    "instruction": "### Du behöver\nEn lugn plats och en belöning som hunden uppskattar.\n\n### Så gör ni\n1. Stå nära hunden och vänta tills uppmärksamheten finns hos dig.\n2. Säg en kort inkallningssignal med vänlig röst, ta ett steg bakåt och ge hunden tid att svara innan signalen upprepas.\n3. Beröm och belöna när hunden kommer fram.\n\n### Gör det lättare\nMinska avståndet och ta bort störningar.\n\n### Gör det svårare\nProva från en annan plats i samma rum när övningen känns trygg.\n\n### Trygg träning\nVid oro: pausa och ge hunden utrymme. Om hunden inte kommer, ge tid och gå vid behov lugnt fram utan att jaga. Gör nästa försök lättare."
  },
  {
    "title": "Lite mer avstånd",
    "summary": {
      "why": "Ni övar på att samma signal gäller på olika avstånd.",
      "steps": [
        "Öka avståndet lite när det fungerar nära.",
        "Ge samma signal. Belöna när hunden kommer.",
        "Variera plats utan att alltid öka avståndet."
      ]
    },
    "goal": "Öva samma inkallningssignal med lite större avstånd inomhus.",
    "instruction": "### Du behöver\nSamma belöning och en säker plats inomhus.\n\n### Så gör ni\n1. Öka avståndet lite när det korta avståndet fungerar.\n2. Ge samma inkallningssignal och belöna när hunden kommer.\n3. Variera var ni står utan att göra avståndet längre varje gång.\n\n### Gör det lättare\nGå närmare igen.\n\n### Gör det svårare\nProva från ett intilliggande rum när vägen mellan er är fri.\n\n### Trygg träning\nVid oro: pausa och ge hunden utrymme. Om hunden inte kommer, ge tid och gå vid behov lugnt fram utan att jaga. Gör nästa försök lättare."
  },
  {
    "title": "En lätt störning",
    "summary": {
      "why": "Ni provar signalen när något annat också fångar intresset.",
      "steps": [
        "Välj en mild störning på avstånd. Undvik sådant som skrämmer.",
        "Börja nära. Ge signalen när hunden kan uppmärksamma dig.",
        "Belöna när hunden kommer. Pausa."
      ]
    },
    "goal": "Öva inkallning med en mild störning på bekvämt avstånd.",
    "instruction": "### Du behöver\nBelöning och en lugn, kontrollerad miljö.\n\n### Så gör ni\n1. Lägg till en mild, kontrollerad vardagsstörning på avstånd. Låt inte hunden behöva närma sig något som skrämmer eller överväldigar.\n2. Börja nära hunden och ge inkallningssignalen när hunden har möjlighet att uppmärksamma dig.\n3. Belöna när hunden kommer och ta sedan en paus.\n\n### Gör det lättare\nÖka avståndet till störningen eller ta bort den.\n\n### Gör det svårare\nVariera störningen försiktigt när hunden kan fokusera.\n\n### Trygg träning\nVid oro: pausa och ge hunden utrymme. Om hunden inte kommer, ge tid och gå vid behov lugnt fram utan att jaga. Gör nästa försök lättare."
  },
  {
    "title": "Utomhus i lugn miljö",
    "summary": {
      "why": "Ni tar med den välbekanta signalen till en lugn plats utomhus.",
      "steps": [
        "Kontrollera inhägnaden eller använd långlina i sele.",
        "Ha uppsikt över linan. Ryck eller dra inte.",
        "Börja nära och ge samma signal som inne.",
        "Beröm och belöna när hunden kommer."
      ]
    },
    "goal": "Öva inkallning nära i en lugn och säker utomhusmiljö.",
    "instruction": "### Du behöver\nBelöning och en säker inhägnad plats eller långlina fäst i en välpassande sele.\n\n### Så gör ni\n1. Välj en lugn utomhusplats och kontrollera att inhägnaden är säker, eller använd långlina i sele. Håll linan under uppsikt utan att rycka eller dra.\n2. Börja nära och använd samma inkallningssignal som inomhus.\n3. Beröm och belöna när hunden kommer.\n\n### Gör det lättare\nGå närmare eller välj en lugnare plats.\n\n### Gör det svårare\nÖka avståndet lite när hunden är redo.\n\n### Trygg träning\nVid oro: pausa och ge hunden utrymme. Om hunden inte kommer, ge tid och gå vid behov lugnt fram utan att jaga. Gör nästa försök lättare. Håll långlinan under uppsikt och dra inte i den."
  },
  {
    "title": "Mer som händer runtomkring",
    "summary": {
      "preparation": outdoorPreparation,
      "why": "Ni provar en liten störning utan att samtidigt öka avståndet till dig.",
      "steps": [
        "Vänta tills det fungerar i en enklare miljö.",
        "Välj en mild, kontrollerad störning på tillräckligt avstånd.",
        "Stå nära hunden och ge signalen.",
        "Belöna när den kommer. Anpassa nästa försök efter hur det gick."
      ]
    },
    "goal": "Öva inkallning med en mild störning på tillräckligt avstånd.",
    "instruction": "### Du behöver\nBelöning och långlina i sele eller en säker inhägnad plats.\n\n### Så gör ni\n1. När den lättare miljön fungerar, välj en plats där en mild, kontrollerad störning finns på tillräckligt avstånd.\n2. Börja med kort avstånd mellan dig och hunden och använd signalen.\n3. Belöna när hunden kommer och anpassa nästa försök efter hur det gick.\n\n### Gör det lättare\nÖka avståndet till störningen och gå närmare hunden.\n\n### Gör det svårare\nVariera antingen avstånd eller störning gradvis, inte båda samtidigt.\n\n### Trygg träning\nVid oro: pausa och ge hunden utrymme. Om hunden inte kommer, ge tid och gå vid behov lugnt fram utan att jaga. Gör nästa försök lättare. Håll långlinan under uppsikt och dra inte i den."
  },
  {
    "title": "Öva i vardagen",
    "summary": {
      "preparation": outdoorPreparation,
      "why": "Ni övar på att kalla in mitt i en vardagsaktivitet.",
      "steps": [
        "Välj en lugn plats med säker inhägnad eller långlina i sele.",
        "Börja enkelt. Belöna när hunden kommer på signalen.",
        "Låt gärna hunden fortsätta en trygg aktivitet om det passar."
      ]
    },
    "goal": "Öva inkallning i lugna, säkra vardagsmiljöer.",
    "instruction": "### Du behöver\nBelöning och en säker inhägnad plats eller långlina fäst i sele.\n\n### Så gör ni\n1. Välj en lugn vardagsmiljö på en säker inhägnad plats eller med långlina fäst i sele.\n2. Börja enkelt och belöna när hunden kommer på signalen.\n3. Låt gärna hunden fortsätta med en trygg aktivitet efter belöningen, när situationen tillåter.\n\n### Gör det lättare\nÅtergå till en välbekant plats eller kortare avstånd.\n\n### Gör det svårare\nProva en ny lugn miljö med samma säkerhet och börja nära igen.\n\n### Trygg träning\nVid oro: pausa och ge hunden utrymme. Om hunden inte kommer, ge tid och gå vid behov lugnt fram utan att jaga. Gör nästa försök lättare. Håll långlinan under uppsikt och dra inte i den."
  }
];

function normalizeWhitespace(value: string): string { return value.replace(/\s+/gu, ' ').trim(); }

type ExerciseSummary = {
  why: string;
  steps: string[];
  preparation?: string;
  equipmentReminder?: string;
  safety: string;
  originalIncludesStopRule?: boolean;
  originalIncludesHelp?: boolean;
  pace?: string;
  help: string;
};

export function presentTrainingInstruction(title: string, instruction: string): { goal: string | null; blocks: TrainingInstructionBlock[]; clarification?: string; summary?: ExerciseSummary } {
  const exact = normalizeWhitespace(instruction);
  const plain = PLAIN_EXERCISES.find((entry) => entry.title === title && normalizeWhitespace(entry.steps.join(' ')) === exact);
  if (plain) return {
    goal: plain.goal,
    summary: plain.summary,
    clarification: plain.clarification,
    blocks: [{ type: 'heading', text: 'Steg för steg' }, { type: 'ordered', items: plain.steps.map((text, index) => ({ number: String(index + 1), text })) }],
  };
  const structured = STRUCTURED_EXERCISES.find((entry) => entry.title === title && normalizeWhitespace(entry.instruction) === exact);
  // Use the canonical line breaks when whitespace alone differs in a matched exercise.
  const blocks = parseTrainingInstruction(structured?.instruction ?? instruction);
  const goalIndex = blocks.findIndex((block) => block.type === 'heading' && block.text === 'Mål');
  const explicitGoal = goalIndex >= 0 ? blocks[goalIndex + 1] : undefined;
  const goal = explicitGoal?.type === 'paragraph' ? explicitGoal.text : structured?.goal ?? null;
  return {
    goal,
    summary: structured ? {
      ...structured.summary,
      originalIncludesStopRule: true,
      pace: 'Ändra en sak i taget. Belöna även om hunden dröjer. Straffa aldrig hunden när den kommer.',
      help: 'Kontakta veterinär vid en ny beteendeförändring eller misstänkt smärta. Vid träningssvårigheter kan en kvalificerad belöningsbaserad tränare hjälpa.',
      preparation: structured.summary.preparation ?? structured.instruction.split('\n')[1],
      equipmentReminder: structured.summary.preparation ? 'Fäst långlinan i en välpassande sele om du använder en.' : undefined,
      safety: structured.instruction.split('### Trygg träning\n')[1],
    } : undefined,
    blocks: blocks.filter((_, index) => explicitGoal?.type !== 'paragraph' || (index !== goalIndex && index !== goalIndex + 1))
      .map((block) => block.type === 'heading' && block.text === 'Så gör ni' ? { ...block, text: 'Steg för steg' } : block),
  };
}
