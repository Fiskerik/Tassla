// Themes follow completed age weeks, not a calendar week or a test of readiness.
export type Interest = 'puppy' | 'everyday' | 'calm' | 'social' | 'focus' | 'nose' | 'retrieve' | 'senior' | 'handling' | 'environment' | 'alone' | 'recall';
type Theme = readonly [Interest, string, string, string];

export const weekSources = [
  'https://www.dogstrust.org.uk/dog-advice/training/basics/name-training',
  'https://www.dogstrust.org.uk/dog-advice/health-wellbeing/at-home/how-to-handle-your-dog',
  'https://www.dogstrust.org.uk/dog-advice/training/basics/recall-training',
  'https://www.bluecross.org.uk/advice/dog/behaviour-and-training/preventing-separation-anxiety-in-puppies',
  'https://www.skk.se/aga-hund/hundens-vardag/hundens-olika-aldrarfaser/',
  'https://www.skk.se/aga-hund/hundens-vardag/promenader/',
  'https://www.bluecross.org.uk/advice/dog/enrichment-for-dogs',
];

const preparation: Theme[] = [
  ['calm', 'En plats att landa på', 'En lugn vrå ger valpen möjlighet att dra sig undan.', 'Välj en ostörd plats där valpen kan vila nära er.'],
  ['everyday', 'Första morgonen', 'Färre beslut gör det lättare att möta valpen i lugn och ro.', 'Bestäm vem som tar första rastningen och vem som ordnar frukost.'],
  ['puppy', 'Det som redan är bekant', 'Några små detaljer från det förra hemmet kan vara värdefulla.', 'Fråga vad valpen brukar göra när den vill vila och vilka ord den redan känner igen.'],
  ['environment', 'Från dörren till gräset', 'De närmaste omgivningarna räcker långt i början.', 'Leta upp en lugn rastplats och en enkel väg dit från dörren.'],
];

const firstYear: Theme[] = [
  // 8–12
  ['calm', 'Hemma i egen takt', 'Ett nytt hem rymmer många intryck. Det finns gott om tid att upptäcka dem.', 'Låt valpen välja en viloplats och ge den lugn och ro där.'],
  ['puppy', 'Ett namn att vända sig till', 'En välbekant röst kan bli början på en fin kontakt.', 'Säg namnet en gång i ett lugnt rum. Belöna när valpen vänder sig mot dig.'],
  ['everyday', 'Hitta er rytm', 'Efter sömn, mat och lek kan det vara dags att gå ut.', 'Lägg märke till vad valpen gör precis innan den vill ut. Spara en rastning i loggen.'],
  ['environment', 'Världen från tröskeln', 'Att titta på avstånd är också en upptäckt.', 'Välj en lugn plats där ni kan se något nytt. Gå undan om valpen verkar osäker.'],
  ['handling', 'När valpen säger ja', 'En paus ger valpen utrymme att välja om den vill fortsätta.', 'När valpen själv söker kontakt, klappa kort på sidan och pausa. Låt valpen gå om den vill.'],
  // 13–17
  ['focus', 'Den lilla blicken', 'Kontakt kan börja med att valpen bara vrider på huvudet.', 'Uppmärksamma en spontan blick hemma och belöna på ett sätt som valpen tycker om.'],
  ['nose', 'En doft att följa', 'En vanlig rastplats kan rymma något nytt från en dag till nästa.', 'Låt valpen undersöka en trygg doftfläck i sin egen takt. Vad fångade intresset?'],
  ['everyday', 'Kopplet som hänger mjukt', 'Ett lugnt hörn gör det lättare att hitta varandra.', 'Belöna ett steg med slakt koppel. Ge sedan valpen tid att nosa.'],
  ['social', 'Titta utan att hälsa', 'Ett möte behöver inte sluta med att hundarna är nära varandra.', 'Välj gott om avstånd till en annan hund. Ta en båge bort om valpen behöver mer plats.'],
  ['recall', 'Glädjen i att komma tillbaka', 'Den enklaste inkallningen börjar nära dig.', 'Prova hemma när valpen redan är på väg mot dig. Belöna när den kommer fram.'],
  // 18–22
  ['calm', 'Paus mitt i leken', 'Ibland vill valpen fortsätta, ibland vill den ha en paus.', 'Stanna upp under en lugn lek. Vänta in vad valpen själv väljer att göra.'],
  ['handling', 'En borste att undersöka', 'Ett nytt föremål kan vara spännande även innan det används.', 'Visa borsten på avstånd utan att röra pälsen. Låt valpen välja om den vill närma sig.'],
  ['environment', 'Bekant väg, ny utsikt', 'En liten förändring kan räcka som ny upplevelse.', 'Stanna till på en lugn del av er vanliga runda. Vad tittar valpen på när ni står still?'],
  ['retrieve', 'Leksaken som kommer tillbaka', 'För vissa hundar är bärandet den bästa delen av leken.', 'Lägg en trygg leksak nära er. Se om valpen vill bära den och låt den behålla den i fred.'],
  ['alone', 'Vila medan du är nära', 'Självständig vila kan börja med dig i samma rum.', 'Lägg märke till när valpen själv väljer att vila en bit bort. Låt den komma nära igen när den vill.'],
  // 23–27
  ['focus', 'Ett gemensamt språk', 'Det blir lättare att känna igen en signal om familjen använder samma ord.', 'Välj ett ord ni redan använder och jämför hur ni säger det i familjen.'],
  ['nose', 'Hitta favoriten', 'Det går att använda nosen även i vardagsrummet.', 'Lägg en omtyckt leksak synligt en bit bort. Ge valpen tid att upptäcka den själv.'],
  ['everyday', 'En mjuk start i hallen', 'Hallen kan vara full av förväntan inför promenaden.', 'Förbered kopplet i förväg och ge hunden gott om plats när ni går ut.'],
  ['calm', 'Vad har blivit enklare?', 'Det syns ofta mer när man blickar tillbaka än mitt i vardagen.', 'Välj ett minne från den första tiden. Vilken liten rutin fungerar smidigare nu?'],
  ['recall', 'Tillbaka till det enkla', 'En välkänd signal kan vara svårare att höra bland nya intryck.', 'Öva nära varandra inomhus igen. Belöna även om det tar en stund att komma.'],
  // 28–32
  ['social', 'Gott om plats på stigen', 'En tidig sväng kan ge er båda mer utrymme.', 'Hitta en plats där ni lätt kan byta väg vid ett möte. Prova vägen när det är lugnt.'],
  ['handling', 'En paus vid handduken', 'En vardagsrutin kan bli ett tillfälle att lyssna på hunden.', 'Visa handduken och vänta. Vill hunden gå undan får den göra det.'],
  ['everyday', 'Gå åt samma håll', 'Att byta riktning tillsammans kräver kontakt åt båda håll.', 'På en lugn plats, visa en mjuk sväng med kroppen och belöna när hunden följer utan drag.'],
  ['environment', 'Ljud på håll', 'Avståndet påverkar hur en ny miljö upplevs.', 'Lyssna en stund på omgivningen tillsammans. Gå till en tystare plats om hunden blir orolig.'],
  ['focus', 'Ett tecken från dig', 'Hundar kan lägga märke till små rörelser hos oss.', 'Titta på hur du håller händerna när ni gör en bekant övning. Vad verkar hunden följa?'],
  // 33–37
  ['nose', 'En promenad med många stopp', 'Att undersöka en liten yta kan vara en hel aktivitet.', 'Välj en lugn sträcka och låt hunden bestämma vilka trygga dofter som är värda en paus.'],
  ['calm', 'En välbekant filt', 'En känd plats kan göra det enklare att ta en paus.', 'Lägg favoritfilten i en lugn del av hemmet och se om hunden själv väljer den.'],
  ['retrieve', 'Vad vill hunden leka med?', 'Olika sätt att leka kan vara roliga vid olika tillfällen.', 'Erbjud två säkra leksaker under uppsikt. Vilken väljer hunden och vad gör den med den?'],
  ['alone', 'När du rör dig hemma', 'Att du reser dig kan vara en signal om att något roligt ska hända.', 'Observera när hunden följer efter dig och när den ligger kvar. Avbryt och gå tillbaka till hunden om den blir orolig.'],
  ['recall', 'Komma och få fortsätta', 'En inkallning kan följas av mer lek.', 'Kalla in på kort avstånd i ett tryggt rum. Belöna och låt hunden gå tillbaka till leken om den vill.'],
  // 38–42
  ['social', 'Möten på andra sidan', 'Att kunna välja bort en hälsning ger hunden utrymme.', 'Byt sida i god tid där det är säkert. Lägg märke till vilket avstånd som känns lugnt.'],
  ['everyday', 'En sak i taget', 'En ny plats och en ny övning samtidigt kan bli mycket.', 'Välj en enkel övning hunden gillar och gör den i en välbekant miljö.'],
  ['handling', 'En inbjudan till kontakt', 'Det kan finnas olika önskemål om närhet under dagen.', 'Sätt dig nära utan att sträcka dig efter hunden. Se om den söker kontakt eller föredrar lite avstånd.'],
  ['environment', 'En lugn utsiktsplats', 'En plats ser olika ut beroende på tid på dagen.', 'Besök en bekant plats när det är lugnt. Vad verkar hunden nyfiken på den här gången?'],
  ['focus', 'Hitta varandra ute', 'En spontan vändning mot dig kan vara värd att fånga.', 'Belöna när hunden självmant tar kontakt på en lugn del av promenaden.'],
  // 43–47
  ['calm', 'Var hittar ni ro?', 'Viloplatsen kan skifta med vardagen hemma.', 'Jämför två lugna stunder. Var ligger hunden och vad händer runt omkring?'],
  ['nose', 'Ett första gömställe', 'En bekant leksak kan bli början på en liten söklek.', 'Låt hunden se när du lägger leksaken delvis synlig bakom en kudde. Hjälp till om det blir svårt.'],
  ['everyday', 'Tillbaka samma väg', 'En vändning kan hjälpa er att lämna en situation i god tid.', 'Öva på att vända tillsammans i lugn miljö med slakt koppel. Belöna när hunden följer.'],
  ['retrieve', 'Dela en lekstund', 'Att komma nära med en leksak behöver inte innebära att lämna ifrån sig den.', 'Om hunden kommer till dig med en leksak, låt den behålla den. Vad bjuder den in till?'],
  ['social', 'En gäst på hundens villkor', 'En ny person kan vara lättare att upptäcka i lugn och ro.', 'Be en besökare ge hunden utrymme. Låt hunden själv välja om den vill hälsa.'],
  // 48–52
  ['recall', 'Samma ord, ny plats', 'Det som fungerar i ett rum kan behöva göras enkelt igen i ett annat.', 'Prova en välbekant inkallning på kort avstånd i ett annat rum. Belöna varje återkomst.'],
  ['handling', 'Så visar hunden att det räcker', 'En paus i hanteringen ger hunden möjlighet att välja.', 'Fundera på en stund då hunden vände sig bort. Hur kan du ge mer utrymme nästa gång?'],
  ['environment', 'Er gemensamma karta', 'En uppskattad plats behöver inte ligga långt hemifrån.', 'Välj ut en plats där ni båda trivs. Spara en bild eller ett par ord om den.'],
  ['focus', 'Ett framsteg ni märkt', 'Ett litet steg kan göra stor skillnad i vardagen.', 'Titta på ett tidigare träningspass. Vilken del vill du ta med dig in i nästa vecka?'],
  ['calm', 'Ett år av små stunder', 'Favoriter från valptiden kan leva kvar länge.', 'Välj en favoritstund att spara och en aktivitet ni gärna gör om tillsammans.'],
];

const young: Theme[] = [
  ['focus', 'Kontakt på nya platser', 'En ny plats kan göra det svårare att hålla fokus.', 'Välj en lugn plats och belöna en spontan blick.'],
  ['calm', 'En paus på vägen', 'Avbrott ger utrymme för att ta in omgivningen.', 'Stanna där ni har gott om plats och låt hunden nosa i lugn och ro.'],
  ['recall', 'Tillbaka till leken', 'Att bli inkallad kan också leda till mer lek.', 'Kalla in på kort avstånd inomhus, belöna och låt hunden leka vidare.'],
  ['social', 'Plats att passera', 'Avståndet gör skillnad vid möten.', 'Välj en väg där ni lätt kan ta en omväg. Vänd om hunden blir orolig.'],
];
const adult: Theme[] = [
  ['nose', 'En ny doft på en vanlig runda', 'En bekant väg kan fortfarande rymma överraskningar.', 'Låt hunden välja var ni tar en längre nospaus.'],
  ['handling', 'En inbjudan till kontakt', 'Pauser gör det lättare att se vad hunden vill.', 'Om hunden söker kontakt, klappa kort och vänta. Vill den fortsätta?'],
  ['everyday', 'Följsamhet i vardagen', 'Ett litet vägval ger er tillfälle att samarbeta.', 'Belöna när hunden följer en lugn sväng med slakt koppel.'],
  ['environment', 'Favoritplatsen från ett nytt håll', 'Små variationer kan räcka som omväxling.', 'Prova en ny väg till en välkänd plats om hunden verkar nyfiken.'],
  ['focus', 'Ert bästa samarbete', 'En favoritlek kan säga mycket om vad hunden uppskattar.', 'Låt hunden välja mellan två välbekanta lekar. Spara vilken det blev.'],
  ['calm', 'En vilostund tillsammans', 'Lugn samvaro kan vara en fin del av dagen.', 'Slå dig ner nära hundens favoritplats och låt den själv välja avstånd.'],
];
const older: Theme[] = [
  ['senior', 'En runda i egen takt', 'En välbekant plats ger utrymme att välja tempo.', 'Välj ett jämnt underlag och låt hunden stanna när den vill.'],
  ['nose', 'En bekant doft', 'Ett litet sök kan rymmas där ni redan är.', 'Lägg en välkänd leksak synligt och nära på ett halkfritt underlag. Låt hunden undersöka den om den vill.'],
  ['calm', 'En skön stund hemma', 'Enkel tillgång till favoritplatsen gör vardagen smidigare.', 'Se över vägen till viloplatsen. Finns det något i vägen?'],
  ['focus', 'En omtyckt signal', 'Ett välbekant ord kan räcka för en stund av samspel.', 'Prova en enkel kontaktsignal när hunden är vaken och intresserad. Belöna och avsluta.'],
];

export function weekTheme(weeks: number | null, waiting = false) {
  if (weeks === null || !Number.isInteger(weeks) || weeks < 0) return null;
  const [interest, title, why, action] = waiting || weeks < 8 ? preparation[weeks % preparation.length]
    : weeks <= 52 ? firstYear[weeks - 8]
    : weeks < 104 ? young[(weeks - 53) % young.length]
    : weeks < 364 ? adult[(weeks - 104) % adult.length]
    : older[(weeks - 364) % older.length];
  return { interest, title, why, action };
}
