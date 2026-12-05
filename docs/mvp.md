# Tassla – MVP

Status: godkänt av Erik 2026-10-04 i chatten: ”Jag godkänner MVP och stack (Erik)”. Godkännandet gäller den dokumenterade sexskärmsleveransen. Uttryckligt öppna detaljbeslut nedan kvarstår; godkännandet väljer inte en ospecificerad notifieringskanal eller PDF-fält och aktiverar inte datainsamling/distribution.

> **”Jag har precis fått en valp. Hjälp mig.”**
>
> MVP:n ska validera detta produktlöfte och lägga grunden för Tasslas långsiktiga princip: **En hund. En profil. En tidslinje.**
>
> All funktionalitet som inte direkt krävs för att validera **Distribution → Activation → Engagement → Retention** är utanför MVP-scope, om den inte uttryckligen godkänns. De åtta rev02-panelerna är ett sådant uttryckligt senare godkänt funktionellt MVP-mål.

## Syfte

Tassla ska bevisa att produkten kan nå nya valpägare genom uppfödare, ge omedelbar hjälp i valpvardagen och skapa återkommande användning över tid.

MVP-leveransen utgår från **sex användarområden: Hem, Valplogg, Träning, Hälsa, Kunskap och ett enkelt Tassla-pass**, med hundprofil/onboarding, retention, distribution och mätning som stöd. Den ska vara liten nog att pilottesta utan färdiga kommersiella partners.

Den ursprungliga sexområdes-MVP:n är fortsatt grund för användarnytta och datamodell. Eriks senare beslut 2026-10-15 gör **alla åtta paneler i `vision_rev02.jpg` till obligatoriska funktionella MVP-mål**: Hem, Utveckling, Dagens framsteg, daglig Checklista, Logga, Träning, Kunskap och Insikter. Referensens exempelvärden, råd, dekor och påhittade framsteg är inte datakällor. `docs/MVP-EXPERIENCE-CONTRACT.md` anger resor, leveransgräns och verifiering; `docs/design/vision-rev02-screen-contracts.md` anger panelernas detaljkrav. Hälsa, Tassla-pass, onboarding/profil, notifieringar, distribution och mätning kvarstår enligt detta dokument. Rev01 är historisk referens.

Varje panel måste vara nåbar i verklig app, ha fungerande huvudhandling och tillbakaresa, använda korrekt hund- och innehållskälla samt visa sanningsenliga loading/empty/error/pending/unknown-lägen. Enbart visuell mock, död flik eller review-fixture uppfyller inte MVP. Leverera i små resor: ingång → handling/läsning → bekräftat resultat → återgång, med egen checkpoint och testbevis. Bevara redan fungerande snabbvägar och stödresor.

| Hypotes | Vad MVP:n ska validera |
|---|---|
| Distribution | Kan Tassla effektivt nå nya valpägare via uppfödare? |
| Activation – aktivering | Förstår och upplever användaren snabbt Tasslas värde? |
| Engagement – engagemang | Finns återkommande beteenden som gör Tassla relevant i valpvardagen? |
| Retention | Fortsätter användaren att komma tillbaka över tid? |

Hög aktivitet första dagen är inte samma sak som retention. Båda behöver mätas.

## Måste med: produkt-MVP

### Stöd: hundprofil och onboarding

Skapa hunden en gång. Grundinformationen driver resten av upplevelsen och följer hunden när den växer upp.

**Acceptanskriterier:**

- Användaren kan skapa en hund med namn, ras och födelsedatum.
- Ras väljs i sökbar katalog. Mix kan sparas utan kända delraser eller med två olika valbara raser; sökfritext blir aldrig en egen ras.
- Hundens ålder beräknas automatiskt.
- Ägaren kan välja om profilåldern visas i veckor, månader eller år; valet används i hundprofil, Tassla-pass preview och exporterad PDF. Hem räknar sin ålder automatiskt enligt den separata Hem-specifikationen.
- Hunden får ett permanent hund-ID som används av övriga funktioner.
- Onboarding leder vidare till relevant hjälp i Home/Today.

### Skärm 1. Personligt Home/Today

Home är produktens hjärta och svarar på:

> **Vad behöver jag veta, göra eller tänka på med min valp idag?**

Loggning, träning och innehåll ska nås i denna kontext. Användaren ska inte behöva veta vad hen ska söka efter.

**Acceptanskriterier:**

- Startsidan visar ett dynamiskt flöde baserat på hundens ålder och, där det är relevant, ras.
- Hem visar `Hundnamn | Ras`, automatisk ålder och separat ungefärlig livsfas. Remsan visar veckor till och med 20 veckor, månader till och med första födelsedagen och år därefter; den går att bläddra visuellt men väljer inte innehåll eller ändrar data.
- Hem använder samma automatiska hela ålder i identitetsraden och `Just nu`. Ålder saknas visuellt när födelsedatum saknas, är ogiltigt eller ligger i framtiden. På huvudflikarna kan vänstersvep gå till nästa flik och högersvep till föregående, med bottenmenyn kvar som fullvärdigt alternativ.
- Flödet förändras över tid med hundens utveckling och visar relevanta råd, aktiviteter, träningssteg och uppmaningar.
- Användaren kan gå från relevant hjälp till konkret handling.
- Innehåll distribueras främst genom Home och relevanta flöden. Ett stort fristående artikelbibliotek krävs inte.
- Ägaren kan välja egna dagsrutiner och nästa tillåtna publicerade träningssteg för en lokal dag. En rutin kan vara manuell eller upprepas enligt ägarens dag-, vecka- eller månadsintervall; veckorutiner kan välja en eller flera veckodagar.
- Egna rutinbockar är ägarens markeringar. Träningsuppgifter blir klara endast genom sparad `training_progress` för exakt hund, innehållsversion, steg och vald lokal dag.
- Guideöppning, planerad vård, olänkad logg och checklistfas räknas inte som utförda dagsuppgifter.
- Hem och utökad dagslista visar samma fullständigt hämtade uppgifter och bekräftade count. Unknown save/read visas inte som klart.
- Daterade val/completions visas bara för vald dag och gallras 30 dagar efter respektive lagrade lokala datum; routine templates finns kvar tills ägaren tar bort dem eller konto/hund raderas.

### Skärm 2. Snabb vardagsloggning

Hjälp ägaren att hålla koll på valpens rutiner och börja bygga hundens historik med mycket låg friktion: **Tryck → klart.**

**Acceptanskriterier:**

- Kiss, bajs, mat, sömn/vaken och promenader kan registreras med så få steg som möjligt.
- Händelser sparas med tidpunkt och koppling till hundens permanenta ID.
- Användaren kan se och förstå relevant logghistorik.
- Ägaren kan rätta och ta bort egna loggposter.
- En avancerad separat tidslinjeskärm krävs inte.

### Skärm 3. Guidande valpflöden

Ett litet antal högkvalitativa tränings- och utvecklingsflöden ska bevisa mekaniken **steg → utför → progression → nästa steg**.

**Acceptanskriterier:**

- Två till tre avgränsade flöden finns, exempelvis ensamhetsträning, hantering och miljöträning.
- Varje flöde ger konkreta instruktioner och ett tydligt nästa steg.
- Användaren kan registrera genomförda steg och återuppta sin progression.
- Relevanta steg kan lyftas i Home.

MVP:n ska bevisa guidningen, inte bygga en komplett hundskola.

Video är ett möjligt innehållsformat, inte ett krav för varje övning. Bildens övriga träningsflikar innebär inte ett större programutbud.

### Skärm 4. Hälsa – enkel ägarregistrerad översikt

Som valpägare vill jag hålla ordning på vaccinationer, veterinärhändelser och vikt utan att Tassla ställer diagnoser eller föreskriver behandling.

**Acceptanskriterier:**
- Ägaren kan lägga till, rätta och ta bort vaccinationer, veterinärhändelser och vikt med datum och koppling till hund-ID.
- Översikten visar registrerad historik och skiljer den från kommande händelser/påminnelser.
- Ägaren kan ange datum för kommande händelser och välja påminnelse; datum märks som ägarangivet, inte rekommenderat vårdschema. Appen härleder inte kliniska intervall. Leveranskanal avgörs enligt notifieringsbeslutet nedan.
- Informationen framgår som ägarregistrerad, inte verifierad journal eller officiellt vaccinationskort.

Generella avmaskningsscheman, automatiska behandlingsråd, diagnoser, läkemedelshantering och veterinärintegrationer ingår inte. Kliniska råd och eventuella föreslagna hälsoscheman kräver separat hundexpert-/veterinärgranskning innan publicering.

### Skärm 5. Kunskap – avgränsad egen vy

Som valpägare vill jag hitta relevanta artiklar, guider och checklistor för hundens ålder.

**Acceptanskriterier:**
- Ett avgränsat, granskat innehållsurval omfattar artiklar, guider och checklistor.
- Definierade åldersfaser ger olika relevanta urval.
- Samma innehåll kan nås från Hem och Kunskap utan dubblerade innehållsversioner.
- Innehåll med hälso-, tränings- eller utfodringspåståenden granskas enligt AGENTS.md före publicering.

Ett stort bibliotek, omfattande sök-/FAQ-system och partnerstyrda råd ingår inte. Exakt piloturval fastställs innan innehållsuppgifterna startar.

### Skärm 6. Tassla-pass – enkel sammanfattning

Som ägare vill jag skapa en sammanfattning av uppgifter jag själv har registrerat och själv kunna lämna den vidare.

**Acceptanskriterier:**
- Ägaren initierar och förhandsgranskar sammanfattningen för sin hund.
- En PDF kan skapas från ett uttryckligen fastställt urval av egna uppgifter; det exakta urvalet beslutas före implementation.
- PDF visar skapandedatum och att uppgifterna är ägarregistrerade. Den är inget officiellt pass, intyg eller vaccinationskort.
- Export initieras av ägaren. Ingen automatisk överföring, publik delningslänk, mottagaråtkomst eller partnerkoppling ingår.

Rekommenderat första urval är grundprofil och registrerade vaccinationer, veterinärhändelser och vikt; detta urval är ännu inte beslutat. Bildens foder-, allergi- och medicinrader är inte automatiskt krav på nya registreringsfunktioner. Compliance och Security granskar dataändamål, export och kontroller före berörd implementation. Detta dokumentbeslut godkänner inte faktisk persondatainsamling eller distribution.

## Måste med: retentionlager

En enkel notifieringsmotor med push/påminnelser ingår i MVP:n som stöd för produktloopen.

**Öppet beslut:** tidigare önskemål om senare push står i konflikt med detta krav. Bilden avgör inte leveranskanalen; Erik behöver fastställa vad som gäller före implementation. Datumstyrd visning i appen är inte samma sak som en levererad pushnotis.

**Acceptanskriterier:**

- Påminnelser kan kopplas till relevant innehåll, träning, rutiner eller hundens utvecklingsfas.
- En notifiering leder användaren till den relevanta hjälpen eller handlingen.
- Användaren kan välja om hen vill få notifieringar.
- Påminnelser ger konkret nytta; generella utskick för att enbart öka antalet öppningar ingår inte.

Återkomsten ska drivas av nytt värde och nya behov, med påminnelser som stöd.

## Måste med: distributions-MVP

Uppfödarflödet är en distributionspilot, separat från de sex huvudsakliga användarytorna.

**Kennel → unik QR/länk → Tassla → onboarding → hundprofil**

**Acceptanskriterier:**

- Varje pilotuppfödare får en unik länk och QR-kod att ge till valpköpare.
- Länken leder till onboarding.
- Kennel/distributionskälla sparas och kan kopplas till den skapade hundprofilen.
- Utfallet kan följas per kennel från inbjudan till återkommande användning.

Piloten behöver uppfödare, men ingen omfattande uppfödarportal eller integration. Distributionslösningen kan ändras utan att produkt-MVP:n omdefinieras.

## Måste med: mätning

Grundläggande instrumentering ska finnas från start. Ett avancerat analyssystem krävs inte.

Minsta händelsekedja att följa:

**QR/invite → onboarding start → dog created → Home viewed → first log / training started → return D1/D7/D30**

Loggning och valpflöden är alternativa vägar till värde, inte obligatoriska steg i en enda sekvens.

| Steg | Minsta uppföljning |
|---|---|
| Distribution | Antal utdelade inbjudningar i piloten, öppnade QR/länkar och startade onboardingar per kennel. Utdelade inbjudningar kan rapporteras manuellt. |
| Activation | Skapad hund, visat Home och första värdeskapande handling, exempelvis första logg eller påbörjat valpflöde. |
| Engagement | Aktiva dagar, återkommande loggning, användning av relevant innehåll och genomförda steg i valpflöden. |
| Retention | Återkomst D1, D7 och D30, följd per startkohort och distributionskälla. |

Inför piloten ska definitionen av aktivering, meningsfull återkomst, mätfönster och önskade målnivåer fastställas. Numeriska framgångströsklar är ännu inte beslutade.

Mätningen ska skilja på att öppna appen och att använda den. Antal installationer eller tekniskt fungerande funktioner räcker inte för att validera MVP:n.

## Tekniska krav och datamodell

**En hund. En profil. En tidslinje.**

- All hundrelaterad produktdata kopplas till hundens permanenta ID och kan återanvändas mellan funktioner.
- Loggar och utvecklingshändelser sparas kronologiskt med tidpunkt och händelsetyp, exempelvis `event_type`.
- Datamodellen omfattar MVP-händelser för loggning, vikt, vaccination och veterinärhändelser utan separata datasilos; fler händelsetyper kan tillkomma genom senare godkända krav.
- Hundprofilen ska leva vidare när valpen blir vuxen, utan att en ny profil behöver skapas.
- Fler signaler ska kunna användas för personalisering efter hand.

Tidslinjen är en dataprincip. Den kräver inte en avancerad tidslinjeprodukt i MVP:n. Den enkla hälsoöversikten ovan ingår, men en fullständig veterinärjournal gör det inte.

## Central produktloop

**Uppfödare/QR → onboarding → hundprofil → Home visar relevant hjälp → ägaren loggar, tränar eller läser råd → data och progression sparas på hunden → Tassla kan bli mer relevant → push, nytt innehåll eller nytt behov → tillbaka till Home.**

MVP:n ska validera att denna loop ger verkligt värde och upprepas över tid. Initial relevans kommer framför allt från ålder och ras; mer avancerad personalisering kan utvecklas senare.

## App-design
**Tassla ska kännas som en iPhone-app för valpvardagen.** Rev02 styr formspråket. Skärmar och steg utformas för att en ny ägare snabbt ska förstå vad som går att göra, trycka och se vad som händer.

- Hem, Checklista och Logga visar vardagshandlingen före bakgrund och historik. Fullständiga texter hör hemma i läsvyer. Fel, sparstatus och säkerhetsinformation syns där de påverkar handlingen.
- Träning ger en kort, interaktiv väg från övning till sparat pass. Det ska gå att läsa hela instruktionen separat. Att spara ett pass och att bekräfta ett delmål är två olika handlingar.
- Tryckrespons, övergångar och bekräftelser är del av acceptansen när de hjälper användaren att följa resan. Minska rörelse ger samma funktion med direkt tillståndsbyte.
- Första kvalitetsmålet är iPhone 14–18 i standardmodell med normal text och standardvisning. Följ designreglernas §14 för aktuellt QA-urval.


## Rev02-panelernas minsta funktionella innebörd

| Panel | Verifierbar användarresa |
|---|---|
| 1 Hem | Se rätt hund/dag och relevant innehåll, öppna dagsuppgift eller destination, se endast bekräftad progress. |
| 2 Utveckling | Öppna från Hem, se härledd ålder/fas och publicerade milstolpar, öppna verklig guide, gå tillbaka. Ingen bedömning av uppnådd utveckling utan observation. |
| 3 Dagens framsteg | Öppna från Hem, se samma fullständiga dagsmängd och bekräftade markeringar, öppna källa och återvänd med uppdaterat läge. Veckomål visas först när en verklig målpopulation och periodmodell finns; full panelacceptans kräver att denna del är byggd och verifierad. |
| 4 Daglig Checklista | Se och hantera samma dagsuppgifter som Hem; skapa/ändra/ta bort rutin och markera/ångra med bekräftat resultat. Träningsstatus kommer från träningskällan. Idag/Denna vecka/Alla och Kommande får visas stegvis, men full panelacceptans kräver verkliga avgränsningar, komplett läsning och fungerande filter/planunderlag. |
| 5 Logga | Snabbregistrera, se rätt daterad historik, redigera/radera/ångra och gå till Insikter. Befintlig etttrycksresa bevaras. |
| 6 Träning | Hitta publicerat program, öppna rätt version/steg, spara/ångra progress och fortsätta där man var. Filter och bildmetadata måste ha verklig betydelse. |
| 7 Kunskap | Hitta publicerad relevant guide via fungerande sök/filter där de visas, läsa med källa och återvända; FAQ/faschecklistor förblir tillgängliga och review spärras. |
| 8 Insikter | Öppna från Logg, välja period och se täckningsmärkt sammanställning ur fullständigt relevant loggurval. Sömn visas endast när validerade intervall finns; luckor och osäkra data visas ärligt. |

En panel får levereras i flera checkpoints men kallas inte klar förrän hela raden fungerar och har relevant QA, oberoende review och visuell evidens. Säkerhet, innehållsgranskning, dataskydd och existerande användargodkännanden gäller vid varje steg. Påhittade råd, djurtillstånd, tider eller progress ingår inte.

## Utanför MVP

Följande passar den långsiktiga visionen men ingår inte i första versionen:

- Avancerad tidslinjeskärm, fullständig livshistorik och stort artikelbibliotek.
- Komplett hundskola eller brett utbud av träningsprogram.
- Läkemedels-/symptomhantering, diagnoser och fullständig hälso-/veterinärjournal.
- Officiella vaccinationskort/pass/intyg och export utöver det avgränsade ägarinitierade Tassla-passet.
- Avancerad AI-assistent, mönsterigenkänning och AI baserad på hundens samlade historik.
- Veterinärfrågor, försäkringsförmedling, foderrekommendationer med partnerkoppling och partnerintegrationer.
- Rabattkoder, affiliatelänkar, partnererbjudanden, generell e-handel och avancerade betalflöden.
- Hundvaktsmarknadsplats, hunddagis, pensionat, lokala tjänster och bokningssystem.
- Socialt nätverk, omfattande partnerportal och uppfödarens eget FAQ-system.
- Delad digital åtkomst för externa aktörer, temporära behörigheter och importer från veterinär eller andra tjänster. Ägarinitierad PDF-export enligt Tassla-pass är det avgränsade undantaget.

Kommersiella partners ska inte vara beroenden för lansering. Framtida funktioner prioriteras först när de stärker användarnyttan och den validerade produktloopen.

## Scope och lärande

Prioritera låg friktion, relevant hjälp och återkommande värde framför funktionsbredd. Nya behov från användartester kan motivera en scopeändring, men ska uttryckligen godkännas och skrivas in här innan de blir krav.

Exempelvis är delning av vardagsloggen med en partner inte beslutad MVP-funktionalitet. Den kan omprövas om piloten visar att den är avgörande för användning i hushållet.

### Eriks tillägg 2026-10-10, utanför ursprunglig MVP

För MOTION-paketet godkände Erik mikrorörelse, tips vid första användning och en valpfigur utanför den ursprungliga MVP:n. Omfattning och begränsningar finns i [beslut 0004](decisions/0004-motion-package.md). Detta tillägg gäller endast MOTION-paketets fyra avgränsade slices; det ändrar inte övrig MVP-scope.

## Definition av framgång

MVP:n är validerad när pilotdata visar att:

**Distribution fungerar → användaren skapar hunden → får omedelbart värde → använder Tassla återkommande i vardagen → återkommer över tid → hundens profil och historik växer.**

Detta lägger grunden för nästa steg: **MVP: Valpen → MID: Hunden → långsiktigt: Hundens digitala ekosystem.**
