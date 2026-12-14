# Tassla — designregelverk för vision_rev02

Uppdaterad 2026-11-27. Kanonisk instruktion för nya och reviderade UI-uppgifter, på Eriks beställning av ett sammanhängande regelverk och byggunderlag mot [vision_rev02.jpg](../vision_rev02.jpg).

**Typografi:** Erik bad 2026-12-11 om en mjukare textfamilj i hela appen. Implementationens val är Nunito. Det ersätter äldre serif- och systemfontval i referensbilder och äldre panelbeskrivningar. Behåll storlekar, radavstånd, vikter och textskalning. Övriga färg- och layoutkontrakt gäller fortsatt.

## 0. Auktoritet och leveransstatus

`vision_rev02.jpg` är aktuell visuell målbild. Dess åtta paneler är enligt Eriks beslut 2026-10-15 obligatoriska funktionella MVP-mål, men är inte åtta redan verifierade funktioner. `vision_rev01.jpg` och äldre paketspecifikationer är historik. Detta regelverk ersätter motstridiga äldre visuella anvisningar för kommande arbete; tidigare leveranser skrivs inte om retroaktivt.

Rangordning: aktuella ägarbeslut → sanningsenlighet, säkerhet och tillgänglighet → detta regelverk och rev02-specifikationen → UX-skillens beteenderegler → befintlig kod. Rev02 styr det visuella uttrycket och den upplevda hierarkin. Dokumentera när den verkliga iPhone-resan behöver en annan blockordning, kortare copy eller en fördjupning. Namn, räknetal och råd i bilden är exempel, inte datakällor. Olösta faktiska konflikter dokumenteras; redan fattade beslut frågas inte om igen.

Läs tillsammans:

- [Preciserat Hem-kontrakt: färger, mått, bilder, rader och hantering](plans/HOME-REV02-visual-ux-spec.md). För Hem gäller detta framför tidigare generella mått.
- [Detaljerade byggkontrakt för alla åtta skärmar och stödskärmar](design/vision-rev02-screen-contracts.md).
- [Gemensam Codex-bygginstruktion för skärmarna](prompts/build-rev02-screens.md).
- [Skärmar, komponenter och Hem-specifikation](design/vision-rev02-spec.md).
- [Produktobjekt, datakopplingar och innehåll](design/vision-rev02-objects.md).
- [Bygginstruktion för Hem](prompts/build-home-rev02.md).
- [Byggordning, mandat och granskningar](tasks/VISION-REV02.md).

Läs även [MVP:s upplevelsekontrakt](MVP-EXPERIENCE-CONTRACT.md): en panel godkänns först när dess riktiga användarresa fungerar och skärmens form jämförts mot referensen. Behåll alla befintliga fungerande flöden, rättigheter och sanningsenliga tillstånd. Renderbevis för ett delmoment får inte stänga hela panelen.

Statusord: **befintligt** = kod finns; **föreslaget** = kontrakt att implementera; **granskningsläge** = syntetisk interaktion; **produktionskopplat** = verklig läsning/skrivning verifierad; **visuellt godkänt** = jämfört med målbilden. Ingen status ersätter en annan.

### Användarresan styr designen

Använd `vision_rev02.jpg` för färgfördelning, typografi, komponentform, bildspråk och hierarki. Eriks förtydligande 2026-11-27 ger den bättre användarresan företräde. Välj komposition och innehållstäthet utifrån om ägaren hittar nästa handling, når den och förstår resultatet. Jämför den nya vyn med referensen och dokumentera nyttan när de skiljer sig.

Återanvändning betyder att utveckla gemensamma komponenter så att de klarar referensen. Behåll inte fel radform, stora rubriker, monokroma ytor eller saknade bilder bara för att de redan finns i kod. Inför avgränsade namngivna varianter; migrera inom godkänt scope. Ingen generell ombyggnad av andra skärmar krävs för att rätta den aktuella.

Funktion, tillgänglighet och sanningsenlighet ska fungera tillsammans med designen. En nödvändig avvikelse ska avgränsas till det berörda elementet och redovisas enligt §12. Den får inte bli skäl att förenkla bort resten av bildens formspråk eller ett nytt rutinmässigt tillståndskrav för redan beställt arbete.

## 1. Arbetsordning

1. Läs regelverk, UX-skill, aktuell skärmspecifikation och exakt taskmandat.
2. Öppna rev02 och aktuell render. Identifiera motsvarande panel, synliga objekt och resan från tryck till resultat.
3. Beskriv först vad ägaren ska kunna göra och hur nästa steg, tillbakaväg, feedback och sparfel visas. Skriv sedan en jämförelsematris: referenselement → nuvarande skillnad → komponent/token/bildasset → avsedd korrigering → visuell acceptans. Ange skrivfiler, verkliga API:er och beroenden. Saknad bild eller innehållsmetadata blir en konkret leveranspunkt, inte en tyst ersättning. Följ planreview i `docs/dev/workflow.md`.
4. Implementera en vertikal del med gemensamma komponenter. Föreslagna API:er får inte beskrivas som befintliga.
5. Rendera jämförbara skärmar med matchande innehållslängd, tillstånd och dokumenterad viewport. Jämför sida vid sida och rätta de största synliga avvikelserna i berörd del. Kör beteendekontroll och §14. Använd samma presentationskomponenter i referensfixture och verkligt dataflöde; en separat demo godkänner inte produktvyn.
6. Separat QA och Reviewer bedömer helheten. Spara bilder, resultat, luckor och nästa steg.

## 2. Visuellt språk

Varm gräddvit bakgrund, ljusa mjukt rundade kort, gröna markeringar och mjuka kategorifärger. Bilder är bärande delar av kompositionen. Rubriker har tydlig hierarki; metadata är dämpad och relevant. Följ målbildens visuella vikt: hundporträtt, kort relevant text, sammanhängande uppgiftslista och tre tonade genvägar.

Undvik ett kort runt varje rad. Grupperade rader ligger på gemensam yta med diskreta avdelare. Välj färre synliga uppgifter och tydlig fördjupning framför ett fullt första skärmfält.

Hem ska uttryckligen visa blå Logga-, gröna Träna- och lila Kunskap-ytor i standardvyn, varm gul tips-/solaccent och ljusare grön progress. Färgroller och startvärden finns i Hem-kontraktets §3. En enfärgad hundsilhuett och gröna ikoner överallt uppfyller inte visionens färg- och bildmål.

### Färger ska finnas på ytorna

| Visuell roll | Föreslagen Home-token / färg | Regel |
|---|---|---|
| Bakgrund / kort | `home.canvas #F5F0E8` / `home.card #FFFCF7` | Varm gräddvit helhet; ingen hård grå ram runt varje kort |
| Text / sekundär text | `home.text #20262D` / `home.textMuted #626871` | Neutral mörk text; grönt reserveras för betydelsebärande accenter |
| Progress / bana | `home.greenFill #35875A` / `home.progressTrack #E9E5DE` | Grön fyllning på varm neutral bana |
| Aktiv vecka, bock, aktiv nav | `home.greenStrong #217448` | Kontrasterande grön status; inte grönt på alla objekt |
| Tips och sol | `home.bulb`, `home.sun #F5B63F` | Varm gul accent, kompletterad med text |
| Logga-yta / tass | `destination.log.surface #E9F0FB` / `.icon #3978D4` | Tydligt blått destinationskort |
| Träna-yta / träningshatt | `destination.training.surface #E8F2E7` / `.icon #277A49` | Tydligt grönt destinationskort |
| Kunskap-yta / bok | `destination.knowledge.surface #F1EAF7` / `.icon #8061B5` | Tydligt lila destinationskort |

Tabellen återger Hem-kontraktets §3. Vid ändring ska båda uppdateras tillsammans; motsägande värden rättas före implementation. Detta är färgmål för namngivna tokens, inte redan införda kodvärden. Kalibrering ska bevara färgroller och uppmätt kontrast. Ingen monokrom standardvariant får godkännas som full färgmatchning när referensen visar flera färgade ytor.

För övriga skärmar styr respektive panel färgernas placering och visuella vikt. Tvinga inte in Hemmets tre destinationsfärger där panelen använder foto, segmenterade flikar eller händelsekategorier. Normal text kräver minst 4,5:1, nödvändiga kontrollgränser/statussymboler minst 3:1 mot angränsande ytor.

## 3. Tokens och proportioner

`src/theme/tokens.ts` är kodens gemensamma källa. Befintliga värden är utgångspunkt, inte ett hinder för att matcha rev02. Kalibrera gemensamt i en granskad komponentdel.

| Område | Regel |
|---|---|
| Avstånd | Skala 4/8/12/16/24/32; skärmens kontrakt bestämmer sektion och padding; Hem använder 12, rubrik–innehåll normalt 8 |
| Sidmarginal | Gemensam token, utgångspunkt 24; ändringar bedöms på hela berörda kompositionen |
| Typografi | Semantiska title/heading/body/caption/label; ingen lokal textkrympning för att pressa in innehåll |
| Ytor | Gemensam kortbas med namngivna neutral/tonad/bild/list-varianter |
| Färger | Semantiska tokens; normal text har minst 4,5:1 kontrast |
| Träffytor | Minst 44×44 pt; visuell ikon kan vara mindre |
| Bilder | Gemensamma porträtt-/kortformat, radier och definierad beskärning |

Inga råa hexvärden eller ad hoc-mått i skärmfiler. Nya komponentbehov får dokumenterade tokens. Telefonram, systemklocka och statusikoner i målbilden är inte appkomponenter.

För Hem preciseras ovanstående standardvärden i [Hem-kontraktets §4](plans/HOME-REV02-visual-ux-spec.md#4-geometri-och-typografi): 12 pt sektionsgap/kortpadding, radie 16, kompakta textroller, 44 pt listrader och namngivna färgvarianter. Dessa ska införas i gemensamma tokens/opt-in komponentvarianter, inte som skärmlokala råvärden.

## 4. Komponentfamiljer

Utveckla befintliga `Card`, `Tabs`, `Button`, `ListRow`, `ChecklistItem`, `Progress`, `HeroCard`, `IconChip` och `BottomNav` med avgränsade varianter. [Komponentmatrisen](design/vision-rev02-spec.md#komponentkontrakt) skiljer nuvarande API från föreslaget.

Rev02 behöver segmenterade flikar, filterchips, bild över text, kompakt checklistrad, tonat destinationskort och progress med definierad uppgiftsmängd. Visa varianterna i komponentgalleriet med standardskrift och relevanta tillstånd.

Hem har personlig hälsning som huvudrubrik. Lägg inte till extra Tassla-appbar/notisknapp från rev01. Logga/Träning/Kunskap har vänsterställda titlar; detaljvyer kan ha centrerad titel och bakåtknapp enligt motsvarande panel.

### Hem: former som ska följas

- Exakt en dagsrubrik: **Dagens att göra**. Visa räknare, progress och en synlig textlänk till checklistan enligt DAILY-UX-02.
- Sammanhållen listyta med diskreta separatorer. Manuella rutiner har fyrkantig visuell checkbox inom separat 44×44 pt träffyta. Träningsrad har icke-interaktiv fyrkantig status och en öppningshandling till rätt träningssteg.
- Hem-rader har kort titel och fungerande detaljväg. Kategoriikon, separat `Visa`-text, `Ta bort` och extra program-/veckorubriker ingår inte i översiktsraden.
- Rutinredigering, träningsval och borttagning finns i fungerande fördjupning enligt Hem-kontraktet. Enbart att fälla ihop formulär räcker inte om hanteringsrubriker och teknisk text fortfarande fyller översikten.
- Tre jämställda kompakta pastellgenvägar efter dagsuppgifterna. Ikonerna följer huvudmenyn.
- Kortpadding 12, radie 16, kompakta textroller och normalviktig uppgiftstext enligt Hem-kontraktets §4. Träffytor och stor text får inte krympas för att få plats.

## 5. Layout, scrollning och safe area

Bottenmenyn respekterar safe area. Scrollinnehållet får utrymme för meny och safe area utan dubbel kompensation. Allt innehåll ska gå att nå.

I normal iPhone-layout ska ägaren se dagens huvudhandling och vägen till checklistan tidigt. Genvägar och tips följer i DAILY-UX-02:s ordning. Verifiera att allt nås ovanför bottenmenyn även när innehållet behöver scrolla.

Långa titlar, reviewmarkering, fler uppgifter eller större text får ge naturlig scrollning. Krymp aldrig text/tryckytor och dölj aldrig innehåll bakom menyn. Bedöm första vyn med den normala iPhone-layouten i §14. Visningsgräns och total progressmängd får inte blandas ihop.

## 6. Handlingar och navigation

- Högst en primär handling per vy; Hemmets tre destinationskort är jämställda genvägar.
- Logga öppnar Logg, Träna öppnar Träning, Kunskap öppnar Kunskap. Dessa kort loggar ingen händelse.
- Fem huvudflikar: **Hem, Logg, Träning, Kunskap, Mer**. Hälsa och Tassla-pass ligger under Mer.
- Utveckling och Dagens framsteg hör till Hem. Insikter visas i Logg. Behåll rätt returväg även när en detalj har flera ingångar. Exempelvis ska en artikel från Hem gå tillbaka dit och en guide från Utveckling återgå till Utveckling. Kontrollera [flikval](../src/features/home/main-navigation.ts) och [returväg](../src/features/home/ProductWorkspace.tsx) var för sig.
- Kunskaps Checklistor och FAQ ska vara lätta att hitta även med nya filterchips.
- Radtext öppnar detalj; separat checkbox ändrar status där funktionen finns. Undvik nästlade tryckytor med dubbla handlingar.
- Radera ligger i detalj/åtgärdsmeny med bekräftelse eller fungerande ångra. Bevara återhämtning och inmatning.

## 7. Bilder och ikoner

Skilj **personligt foto**, **generiskt porträtt**, **redaktionellt foto** och **illustration**. Redaktionella hundbilder kan användas i guider och träningskort utan att föreställa ägarens hund. Saknat profilfoto blockerar inte dessa bildkort.

**Uppdaterat ägarbeslut 2026-10-24:** synliga Test/Preview/granskningsrutor och `Standardbild`-badges tas bort ur användarvyerna. Detta ersätter det tidigare kravet på synlig etikett på Hemporträttet och liknande reviewmarkeringar. Använd fortfarande samma runda, fotoestetiska generiska hundbild tills personligt fotostöd finns. Asseten är AI-genererad bildkonst, inte ägarens hund eller ett faktiskt fotografi av en verklig hund. Bildroll/proveniens dokumenteras i manifest och verifieringsmetadata utanför appinnehållet; dekorativa bilder är fortsatt utanför skärmläsarfokus och ingen alttext, copy eller datamodell får påstå personlig hundidentitet. Innehålls-/publiceringsgrindar, riktiga fel/sparstatus, säkerhets-/samtyckes-/reklaminformation ändras inte av presentationsstädningen.

Utveckling använder ägarfoto när verifierat stöd finns; annars en tydligt beskriven generisk platshållare eller illustration enligt sitt eget kontrakt. Syntetiska granskningsdata och standardplatshållare hålls åtskilda från produktionsidentitet. Bildmanifest anger fil, källa/generation, användningsrätt, roll, tillgänglighet och beskärning. Ingen skärmbild från visionen används som fungerande UI.

En ikonfamilj: Hemmets destinationskort använder tass, träningshatt och bok med samma visuella tyngd som referensen. Händelser använder kategorisymboler: droppe, matskål, måne. Vaken/ögat får inte återanvändas som Kunskapsikon. Verifiera att symbolen finns i installerat ikonpaket eller befintlig vektorkomponent. Solen i hälsningen kan återges med samma ikonstil; inga emoji som interaktiva kategoriikoner.

En godkänd fallback verifierar fallbackbeteendet. Den verifierar inte fotografisk likhet. Foto-/illustrationsasset, färgvariation, fokus och mask/beskärning är egna leveranspunkter; en förstorad grön platshållare får inte godkännas som visionens varma valpporträtt. Jämför referensrender med spårbar generisk porträttasset i märkt granskningsläge och prova eventuellt framtida personligt foto separat.

## 8. Status och återkoppling

Pending visar Sparar…; först bekräftat sparande ändrar bock och räknare. Failed ger retry med kvarvarande inmatning. Unsure ger ”Vi kunde inte kontrollera om det sparades” och kontrollhandling. Inga rutinmässiga SPARAD-/ÄGARREGISTRERAD-badges.

Tillgängligt träningssteg, öppnad artikel och planerad vaccination betyder inte utförd aktivitet. Ingen global progress beräknas av blandade källor utan definierad uppgiftsmängd.

Högst en handlingskrävande banner per vy. Målbildens uppmuntrande kort är en separat valfri sammanfattning, bara vid verifierat resultat. Det får inte tolka hundens känslor, hälsa eller färdighet.

## 9. Innehåll och svensk copy

Kort, varmt, konkret: ”Dagens att göra”, ”Fortsätt där ni var”, ”Just nu med {namn}”. Verkligt hundnamn; hälsning följer lokal tid eller använder neutrala ”Hej!”. Hårdkoda inte God morgon hela dygnet.

Visa vad användaren kan göra först. Förklarande korttext används när den tillför något och ryms normalt på högst två rader vid standardskrift. Flytta bakgrund och sällanval till en tydligt märkt fördjupning. Håll fält- och knappetiketter korta. Läsvyer i Träning och Kunskap visar fullständigt innehåll och källor.

Publicerat, versionsmärkt och ålders-/rasrelevant innehåll driver råd och övningar. ”Tandbyte 20 veckor” i bilden är inte sakgranskat innehåll. Skriv inte ”Milo har blivit tryggare” från loggantal. Återkoppling beskriver registreringen: ”Ni har markerat två aktiviteter idag”.

### Redaktionellt innehåll och reklam

Behåll den lokala appens presentation utan generell ”AI-genererat”-stämpel i text och hjälpmedelsnamn enligt [APP-FEEDBACK-DEC12 del D](tasks/dev/APP-FEEDBACK-DEC12.md). Låt originaltext, källor, intern ursprungsinformation per version och utkastvarning vara kvar. En borttagen etikett ändrar ingen granskningsstatus. Före extern distribution ska ansvar, granskning och eventuella märkningskrav bedömas för de versioner som går att öppna, även äldre träningssteg.

Hela ägarresan ska fungera gratis utan partner. [Partnerförslag](revenue.md) ligger utanför beslutad MVP. I en framtida skiss ska ägaren se och kunna få uppläst **Reklam**, avsändare och eventuell provision före tryck. Särskilj annonsen från råd och dagsuppgifter. Kontrollera att samma kostnadsfria handling går att slutföra utan erbjudandet.

### Långform: artiklar, guider och träningsläsning

Alla nya och befintliga långformstexter ska vara vänsterställda och stödja snabb skumning i ett F-mönster: bild överst när en relevant redaktionell bild finns, tydlig Tassla-grön titel och feta underrubriker, en kort fet ingress, därefter neutral brödtext i korta stycken och riktiga listor när innehållet kräver dem. Brödtexten får inte centreras eller marginaljusteras. Läsvyn använder sidans normala läsmarginal för text och fyller ut tillgänglig bredd; en artikel får ingen yttre kort-/boxbakgrund eller inre extra textbox. Bilden får fylla appens tillgängliga bredd och ska beskäras mot hunden/ämnets motiv, inte mot en oskarp bakgrundshörna. Använd befintliga Tassla-typografi- och färgtokens; håll färg till rubriker och nödvändiga säkerhets-/Tips/Viktigt-markörer.

Samma publicerade artikel-, guide- och träningscopy visas oavsett vald hund. Skriv aldrig hundens namn eller könade personliga pronomen i redaktionell långform; generiska ord som *valpen*, *hunden* och *den* är tillåtna. Hundens matchning får styra rekommendationsurvalet, aldrig texten. Läsaren visar hela källmärkta innehållet; kort/läsningstid får inte ersätta eller skriva om det. Nya redaktionella texter och ändrade läsvyer ska följa denna regel och granskas med den normala iPhone-layouten enligt §14.

Tekniska driftord hör hemma i rapporter. Medicinsk säkerhetsinformation och sanningsenlig osäker sparstatus får aldrig döljas för att passa målbilden.

### Ägarjustering 2026-10-29: träningsläsning och källor

Nya träningsinstruktioner ska ha ett kort neutralt mål och en numrerad Steg för steg-lista. Målet beskriver övningens avsikt, inte uppnådd färdighet. Befintligt innehåll får struktureras om endast med bevarade ord, villkor och säkerhetsråd; ändrade/okända versioner ska inte få ett mål från äldre text. Hänvisningar till andra programsteg ska vara entydiga även när instruktionen får egen numrering. Senaste ägarjusteringen samma dag: källor visar endast kort utgivarnamn (Avsab, RSPCA, Dogs Trust), med full granskad sidtitel kvar i hjälpmedelsnamnet och värdnamn för säker okänd källa. Öppnad-status visas inte rutinmässigt; verkliga länkfel ska kunna förstås. Dessa uttryckliga ägarbeslut ersätter äldre önskemål om enbart numeriska källmarkörer.

### Ägarjustering 2026-10-30: planera rutiner och träning

Rutiner och Träning i dagshanteringen har samma centrerade ram med fasta segment och footer, medan innehållet scrollar. Rutinöversikten är kompakt; redigering och radering finns i detalj. Formuläret har en primär sparaåtgärd och bevarad osparat-/unknown-hantering. Träningsval hämtar faktiskt aktuellt steg från sparad resa, annars nästa behöriga förslag; val för idag betyder inte utförd träning eller bekräftat delmål.

## 10. Tillstånd och tillgänglighet

Varje del har ready/loading/empty/error och relevanta partial/pending/failed/unsure-lägen. Läsfel är inte noll aktiviteter. Konto-/hundbyte tömmer gamla data och ignorerar sena svar. Publicerings- och reviewgränser gäller vid både läsning och skrivning.

Skärmläsare ska skilja ålder, vald flik, bock, destination och progress. Färg/bild/rörelse är aldrig enda information. Prova standardskrift, realistiskt långa svenska namn/titlar, reducerad rörelse och tangentbord. Behåll systemets textskalning och flexibel layout. Följ QA-urvalet i §14.

## 11. Skärmar och produktresor

Alla åtta paneler måste nås via riktiga ingångar och ha verkliga destinationer för synliga kontroller. Inför inte dekorativa filter, diagram, veckomål eller milstolpar. Dela leveransen i små fungerande resor; status för panelen redovisas separat från status för varje deluppgift. Se `docs/MVP-EXPERIENCE-CONTRACT.md`.

[Skärmkontrakten](design/vision-rev02-screen-contracts.md) preciserar varje panels blockordning, färgroller, bildandel, komponentformer, handlingar, datakällor och acceptans. De gäller före den äldre översiktens generella råd. Stödskärmar får samma formspråk med bevarade användarresor.

[Skärmspecifikationen](design/vision-rev02-spec.md) täcker Hem, Utveckling, Dagens framsteg, daglig Checklista, Logga, Träning, Kunskap och Insikter. Hälsa, Tassla-pass, profil, inställningar och FAQ bevaras som stödresor.

För dagens uppgifter ska Hem, Checklistor och Dagens framsteg visa samma bekräftade resultat för samma hund och dag, även efter återgång. En loggpost ändrar inte i sig antalet avklarade uppgifter. Kunskapens faschecklista följer fasen och nollställs inte varje morgon. Se [aktuell kö](tasks/dev/queue.json) för verifieringsläge. Syntetiska räkneexempel visar layout och beteende.

## 12. Referens och avvikelser

Rev02-bilden och aktuella skärmkontrakt är referens. För aktuell Hem- och Logga-komposition gäller Eriks senare val i [DAILY-UX-02](tasks/dev/DAILY-UX-02.md) för berörda delar. Tidigare R02-1-granskning avser sin dåvarande render och kan inte godkänna den senare R02-2-vyn. Eriks jämförelse 2026-10-13 visar kvarstående fel i färg, bildspråk, radkomposition och synliga genvägar; `HomeScreen.tsx` är inte visuellt facit.

Avvikelser får ID, panel/objekt, orsak, påverkan, ansvarig, beslut och åtgärd. Ägarens förtydligande 2026-11-27 täcker visuella avvikelser inom aktuellt scope när de ger en beskriven och kontrollerad förbättring av resan. Ändringar av accepterade produktbeslut eller scope följer ordinarie beslutsväg. Tillfälliga dataluckor och godkända fallbacklägen har egen status.

## 13. Produktobjekt och byggordning

[Objektkontraktet](design/vision-rev02-objects.md) beskriver befintliga källor, föreslagna objekt, skrivning, datum, progress och innehåll. Presentationskomponenter läser inte databasen; återanvänd workspace/data-gränsen.

Byggordningen följer [upplevelsekontraktet](MVP-EXPERIENCE-CONTRACT.md#risk-och-prioritering) och aktuella beroenden. Foto är en separat vertikal del. Dokumenterat mål skiljs från färdig kod och miljöaktivering.

## 14. Obligatorisk visuell och funktionell granskning

**QA i denna fas.** Prova stående standardmodeller i iPhone 14–18-familjen med normal text och standardvisning. För webbproxy kan 390×844 användas som startpunkt. Komplettera vid behov med en tillgänglig nyare standardmodell eller motsvarande viewport. Ange exakt modell eller viewport, iOS-version när känd och safe-area-antagande. iPhone 18 anges som verifierad först efter ett prov på den modellen. RN Web ger jämförbar layout och syntetisk interaktion. Simulator/enhet ger separat bevis för native-navigation, tangentbord och rörelse.

**Uppskjuten QA.** Redovisa dessa lägen som uppskjutna när de listas i en rapport. Utelämna manuella och automatiska tester, provmatriser och godkännandekrav för större Dynamic Type, simulerad textförstoring, Bildskärmszoom och systemzoom. Behåll systemtextskalning, VoiceOver-semantik, tryckytor, kontrast och Minska rörelse. Ett kort fönster med standardskrift kan fortfarande användas för en avgränsad scroll- eller tangentbordsregression.

Numreringen 1–18 behålls. Svara Ja, Nej eller Ej tillämpligt med motivering. Saknade bevis = NOT TESTABLE. Nej blockerar berörd acceptans; inget medelvärde kan dölja det.

1. Högst en primär handling och tydlig nästa handling?
2. Jämställda handlingar har samma visuella vikt, format och storlek?
3. Radera skiljs från normal handling och har rätt bekräftelse/ångra?
4. Hem-rader saknar kategoriikon och repetitiva Visa-/Ändra-/Ta bort-länkar; hantering har en tydlig fördjupningsväg?
5. Avstånd, sektioner, safe area och fri marginal följer specifikationen?
6. Delade tokens/komponenter används utan lokala stylingundantag?
7. Ikoner använder samma familj och verifierade symboler?
8. Referensens färgfördelning syns på ytor och symboler; Hem visar blå/grön/lila genvägar samt varm tipsaccent; kontrast är kontrollerad?
9. Symbol, etikett och faktisk handling betyder samma sak?
10. Normala poster saknar onödiga statusbadges; bockar är bekräftade?
11. Banners/uppmuntran följer §8 utan brus eller falska slutsatser?
12. Copy är vardaglig och korrekt utan interna driftbeskrivningar?
13. Copy, metadata och bildandel har målbildens ton och hierarki?
14. Relevanta loading/empty/error/partial/sparlägen har renderats?
15. Minst 44×44 pt, skärmläsarsemantik, kontrast och reducerad rörelse fungerar?
16. **Hänger komposition, färgfördelning, typografi, komponentformer, objekt, innehållstäthet och bildspråk ihop med Tasslas visuella riktning och den verkliga användarresan?** Jämför sida vid sida och redovisa referensskillnader, deras användarnytta och kvarstående problem.
17. Nästa handling är tydlig och fungerar från ingång till resultat och tillbaka. Tryck, övergångar, tangentbord och återställning av fokus/scroll fungerar där de är relevanta?
18. Hundnamn, bildroll och relevant innehåll används där målbilden visar dem?

Spara referenspanel och aktuell skärmbild i jämförbar skala, komponentdetaljer, viewport/safe-area-antagande, textskala, fixture, public/reviewläge, diff/commit och datum. Bedöm separat **visuell likhet**, **fungerande resa**, **produktionsdata**. Alla tre behöver verifierad status innan full rev02-funktion rapporteras levererad.

### Visuell granskning bedömer formspråk och användbarhet

Bedöm punkt 16 separat för **komposition, färger, typografi, komponentformer, bildspråk och innehållstäthet** med Ja/Nej/NOT TESTABLE och bildhänvisning för varje del. Ett samlat Ja kräver att alla tillämpliga delar är verifierade. Godkänt fallbackbeteende får egen status; det ersätter inte saknat fotobevis.

Synliga problem som försämrar hierarki, igenkänning eller användbarhet ger **Nej** för den berörda delen. Ett godkänt överlappstest eller gröna kodtester ersätter visuell granskning. Bedöm en dokumenterad designavvikelse med stöd av resultatet i den faktiska resan.

Granska om kompositionen efter datakoppling och ändringar i token, radkontroller, rubriker eller textmängd. Äldre skärmdumpar gäller sin dokumenterade version. Saknad render ger NOT TESTABLE. Rapportera kvarstående problem och rätta dem inom mandatet. Dokumenterade avvikelser med verifierad användarnytta kan ingå i visuellt godkänd leverans.

## 15. Rörelse

Prioritera respons som känns direkt och hjälper ägaren att följa ett byte av vy, träningssteg eller tillstånd. Återanvänd native stack/sheet-konventioner och befintliga MotionPressable, React Native Animated och `tokens.motion`. Egen rörelse är kort, normalt 120–350 ms, avbrytbar och får aldrig fördröja input eller sparbesked. Framgångsrörelse och eventuell befintlig bekräftelsehaptik följer bekräftat sparande. Ge samma innebörd med synlig och uppläsbar status vid Minska rörelse. Nya beroenden kräver gällande mandat. [Apple HIG – Motion](https://developer.apple.com/design/human-interface-guidelines/motion)

## 16. Första användning

Befintliga avfärdbara tips kan stödja huvudhandlingen. Högst ett per skärm, ingen kritisk funktion bakom tipset, ingen påtvingad ny onboarding. Behåll ägarspecifik seen-status och radering enligt befintlig implementation.

En liten valfri startnotis visas efter den första bekräftade hundprofilen. Tipset öppnas som en pratbubbla vid huvudmenyn. Alla fem flikar går att använda samtidigt. Det går att hoppa över guiden på varje steg och börja om från **Mer → Kom igång**. Den korta markeringen i menyn är statisk med Minska rörelse. [Kontrakt och verifiering](tasks/dev/IOS-UX-TOUR-PASS-01.md#a--startguide-vid-huvudmenyn)

## 17. Illustrationer och valpfigur

Illustration är dekorativ och kan ersätta saknat foto. Reaktioner beskriver bekräftad appaktivitet, aldrig hundens känsla, hälsa eller lydnad. Inga ledsna/skuldbeläggande lägen. Porträtt på Hem innebär inte att en animerad maskot ska återinföras.

## 18. Leveransgränser

Regelverket är inte bevis på implementerade vyer. Bilden godkänner inte externa tjänster, nya kostnader, fotoinsamling eller produktionsmigreringar. Hantera konkreta frågor i respektive vertikal del och fortsätt med oberoende arbete.

Commit/push, signerad build, distribution och verklig databasverifiering redovisas var för sig. Ingen automatisk telefon-/TestFlight-grind införs. Källor, säkerhet och tillgänglighet gäller även där målbilden förenklar dem.
