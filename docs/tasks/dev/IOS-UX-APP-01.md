# IOS-UX-APP-01 — sammanhållen iPhone-upplevelse

| Fält | Innehåll |
|---|---|
| ID / version | IOS-UX-APP-01, v2.1 |
| Bas | `1c2883723552a63812d324f6c75ff12c9267c567` på `codex/tassla-daily-ux`, med det ocommittade styrningsarbetet IOS-UX-DIRECTION-01 som utgångsläge. |
| Mål | Revidera alla befintliga produktvyer i ett paket. Varje vy har en tydlig huvuduppgift, kort väg till handling, iOS-lik tryckrespons och samma varma rev02-uttryck. |
| Mandat | Eriks beställning 2026-11-27. Genomför ett helhetsgrepp skärm för skärm med de nya styrdokumenten. Bevara Hem A och Logga A, publicerade instruktioner och källor samt sparning, hundscope, perioder och behörigheter. |
| Risk | M för ändrad presentation och ett stegvis träningsflöde. Eventuella ändringar i auth, RLS, notifieringsbehörighet, hälso- eller lagringslogik avgränsas från detta arbete. |
| Ägare | En implementerare åt gången för angivna produktvägar. Koordinatorn äger paketplan och bevis. Visual Critic, QA och Reviewer är skrivskyddade. |
| Utanför scope | Nya API:er, dependencies, scheman, datamodeller, hunddataändamål, ombyggnad av router, ny hälsorådgivning, betalflöden, live-migration och distribution. Utvecklarfixturer ändras endast för att ge provåtkomst. |

## Läsunderlag

`AGENTS.md`, de två Tassla-skillsen, `docs/design-rules.md` §0–4 och §14–17, `docs/dev/ui-and-code-standards.md`, `docs/dev/workflow.md`, `docs/MVP-EXPERIENCE-CONTRACT.md`, aktuellt avsnitt i `docs/design/vision-rev02-screen-contracts.md` och `vision_rev02.jpg`. För Hem läses också Hem-kontraktet och DAILY-UX-02.

## Arbetsordning och verifierbar acceptans

Varje skärm är en checkpoint inom samma beställda helhet. Behåll `ProductWorkspace` som ägare av route, data och skrivcallbacks. Använd befintlig sidövergång, använd `MotionPressable` i egna kort/rader och behåll `Button` och `ListRow` där de redan gör jobbet. Använd kompakt `AppBar` i fördjupning och `SupportScreenHeader` i stödet med samma tryckrespons. Mainytorna behåller sin redaktionella topp. Skärmvisa ändringar i befintliga tokens och komponentvarianter ger inga orelaterade globala färgbyten. Fullständiga redaktionella texter, säkerhetsvillkor, integritets- och samtyckesinformation förblir tillgängliga.

| Ordning | Produktionsvy | Uppgift och acceptans |
|---|---|---|
| 1 | Träning, övning och pass | Rätt övning från Hem/Träning. Tydlig start, läsning av full instruktion med samma källor, kort passval och synligt spara. Avbryt före sparning utan skrivning, bevara val vid fel, återkontrollera samma operation, visa bekräftad passkvittens. Delmål behåller egen handling. Stegbyten får kort rörelse med Minska rörelse. |
| 2 | Hem → Checklista → Dagens framsteg | Rätt hund och dag, snabb rutinmarkering med bekräftad status, checklistelänk och uppdaterad progress. Använd typografisk och visuell skillnad på aktuell, klar och tom. Täta rader, handledd fördjupning, samma filtrets datagräns. |
| 3 | Logga → historik → Insikter | Idag syns på snabbvalen, historikens datum går att hitta och ändra, registrering behåller ett tryck och ångra. Period och datatäckning hör ihop med faktisk sammanställning. |
| 4 | Utveckling | Foto, fokuspunkt, åldersetikett, kronologisk linje och primär guide. Stängd fasfördjupning öppnas med taktil respons. Tillbaka till rätt Hem och giltiga fallbacklägen kvar. |
| 5 | Kunskap, läsare, FAQ och faschecklistor | Sökning, tydlig väg in till rätt artikel/FAQ/checklista, enkel väg tillbaka. Läsaren behåller fullständigt källmärkt innehåll. Innehållsfelet påverkar bara rätt yta. |
| 6 | Mer, Hälsa, planerad hälsa, historik, Vikt, Tassla-pass, Påminnelser | Gruppera vägar efter uppgift, en tydlig åtgärd i rätt sammanhang. Behåll redigering, datumval, fokus, systemdelning, ekonomiskt och medicinskt relevanta besked samt verklig sparstatus. |
| 7 | Inloggning och återkomst, skapa/läs/redigera hund, konto och betainfo | En ledande handling per känt läge, korta etiketter, synligt avslut och tydliga uppgifter vid verkliga fel. Behåll inloggning, consent, skydd, radering och state återställning. |

### Skärmar och kontrollvägar

Vyer med H nedan har känsliga produktresor. Skrivningen gäller presentation. Särskilj funktion som kan provas syntetiskt och riktig integration som behöver godkänd miljö. Ändrad behörighet, data- eller skrivlogik ingår inte.

| Vy | Risk | Första block och befintlig väg | Prov på normal iPhone-layout |
|---|---|---|---|
| Träning | M | Fortsättskort → exakt program/version → aktuell övning och full instruktion via sheet → passval och spara → kvittens → separat delmål | `verify-flow-training.py`, `verify-training-session-flow.py`, `verify-training-step-motion.py` och syntetisk lyckad/fel/osäker skrivning |
| Hem | M | Hundkontext → dagsuppgifter och progress → Checklista eller snabbväg → tillbaka till samma dag | Ref 1 + `verify-traction-home.py`, återbesök, tomt Hem och hundscope |
| Daglig Checklista | M | Filter → dagslista och status → rad, bock, rutinhantering → Hem | Ref 4 + `verify-checklist-filters.py`, ommarkering och korrekt filterstatus |
| Dagens framsteg | L | Ring → genomfört och återstår → källaktivitet → samma dag och Hem | Ref 3 + syntetisk komplett/partiell/tom dagsdata. Veckomål hålls öppet tills underlag finns. |
| Logga | M | Snabbval idag → rätt historikdatum → exakt rad och redigering/ångra | Ref 5 + `verify-flow-log.py`, äldre datum, korrekt kvittens och kort viewport |
| Insikter | L | Periodval → registrerat underlag och diagram → dagens logg | Ref 8, periodbyte och tom/partiell serie. Sömnintervall kräver separat källa. |
| Utveckling | L | Foto/ålder → kronologisk linje → guider → valfri fasfördjupning | Ref 2 + `verify-development-content.py`, vuxen/valp/fel datum, öppna/stäng fasdel |
| Kunskap och läsare | L | Sök/bibliotek → exakt titel → full läsvy → tillbaka | Ref 7 + `verify-knowledge-read-checklist.py`, sökning, läsning och återgång |
| FAQ | L | Ämne → fråga → aktuellt svar → Kunskap | Klicka expanderad fråga, byt kategori, gå tillbaka med hjälpmedelsetiketter |
| Faschecklistor | M | Fas → rätt checklista → befintlig bockstatus → Kunskap | Öppna och kontrollera kort listresa, statusval och scope |
| Mer | L | Hund/profil och vardag → rätt stödyta → Mer | Verifiera samtliga befintliga destinationer och utloggningsingång |
| Hälsa | H | Status/plan → plan/historik/vikt → tillbaka till relevant flik | `verify-health-edit-forms.py`, rätt historik- och planrutt |
| Planerad hälsa | H | Planer → exakt editformulär → spara eller avbryt | Kort viewport, datum och verkligt sparläge i fixture |
| Hälsohistorik | H | Utförd händelse → läs/ändra → historik | `verify-health-edit-forms.py`, fel och skyddat osparat formulär |
| Vikt | H | Senaste vikt/trend → Lägg till vikt → trend/historik | `verify-health-edit-forms.py`, decimalinmatning och bekräftade värden |
| Tassla-pass | H | Välj innehåll → full förhandsvy → dela via befintlig native-väg | Förhandsvy, urval, fel och knappstatus. Fysisk delning separat. |
| Påminnelser | H | Faktisk enhetsstatus → val → tillbaka till Mer | Syntetisk tillåten/nekad/okänd status och tydlig inställningsväg |
| Skapa hund | H | Nödvändiga uppgifter → befintligt sparande → Hem | Formulär/tangentbord, saknade krav och fel. Live sparning separat. |
| Hundprofil | L | Hundens sparade identitet → Mer | Underlag visar rätt hund och data även vid återgång |
| Redigera hund | H | Identitet/ålder → spara → tillbaka | Osparat skydd, fel och rätt hund behålls |
| Inloggning och callback | H | Inloggningsmetod → besked → återgång/fortsätt | Blankettens första vy, väntan/fel och synliga kontrollvägar. Native callback separat. |
| Konto | H | Kontots faktiska status → uppgifter/samtycke → fördjupning och tillbaka | Oförändrade destruktiva gränser, pending, betaingång |
| Betainfo | L | Ansvarig/support → full integritetsinformation → konto | Länk- och tillbakaväg med full information |

## Skrivvägar

- `src/features/training/PublishedTrainingScreen.tsx`, `src/features/training/README.md`
- `src/features/home/HomeScreen.tsx`, `src/features/home/DailyChecklistScreen.tsx`, `src/features/home/DailyProgressScreen.tsx`, `src/features/home/DevelopmentScreen.tsx`, `src/features/home/README.md`
- `src/features/puppy-log/LogScreen.tsx`, `src/features/puppy-log/InsightsScreen.tsx`, `src/features/puppy-log/README.md`
- `src/features/knowledge/KnowledgeScreen.tsx`, `src/features/knowledge/FAQScreen.tsx`, `src/features/knowledge/PuppyChecklistScreen.tsx`, `src/features/knowledge/README.md`
- `src/features/more/MoreScreen.tsx`, `src/features/health/HealthScreen.tsx`, `src/features/health/HealthHistoryScreen.tsx`, `src/features/health/PlannedHealthScreen.tsx`, `src/features/health/WeightScreen.tsx`, `src/features/passport/PassportScreen.tsx`, `src/features/notifications/NotificationSettingsScreen.tsx`
- `src/features/account/SignInScreenView.tsx`, `src/features/account/AuthCallbackView.tsx`, `src/features/account/AccountSettingsScreen.tsx`, `src/features/account/BetaInfoScreen.tsx`, `src/features/onboarding/ProfileScreen.tsx`, `src/features/onboarding/ProfileScreenHeader.tsx`, `src/features/onboarding/DogProfileScreen.tsx`, `src/features/onboarding/EditDogProfileScreen.tsx`
- `src/components/ui/AppBar.tsx`, `src/components/ui/SupportScreenHeader.tsx`
- `tests/training-screen-policy.test.mjs`, `tests/daily-activity-ui.test.mjs`, `tests/planned-health-feedback.test.mjs`, `tests/ui-r02-04-panelhelhet.test.mjs`
- `docs/tasks/dev/IOS-UX-APP-01.md`, `docs/design/vision-rev02-screen-contracts.md`, `docs/tasks/dev/rapport.md`, `tools/visual-check/app.tsx`

## Bevis

Använd standardstående 390×844 som jämförbart RN Web-prov. Fånga alla åtta paneler, relevanta stödroutes, öppnade detaljer och minst huvudhandling och relevant fel-/tomläge. Prova vägledningen i Träning från rätt övning till resultat, tillbaka, fel och Minska rörelse. Jämför före/efter och mot rev02 med §14. Kör `pnpm check` och `git diff --check`. Redovisa skärm, visuell evidens, funktionsbevis, live-data och native separat.

## Checkpoint

Plan v2. Architect föreslog oförändrad route/data-gräns och befintliga rörelse- och headerkomponenter. Critic gav PROCEED efter att skärminventering, risk och bevis per resa lades till.

Förebilder vid 390×844 finns under `node_modules/.cache/tassla-ux-tools-20261124/ios-app-before/`. UI Critic öppnade åtta rev02-jämförelser, en träningsövning och två bildmontage med stödrutter. Högst prioritet är synlig passhandling, jämnare rubriker, grön progressring, tydliga checklistfilter, luftigare statistik och samstämmiga detaljhuvuden.

### Del 1 — Träning, lokal checkpoint 2026-11-30

Ägarens förtydligande 2026-11-27 ger användbarheten företräde framför exakt likhet med A. Del 1 återupptar den lokala diffen för Träning på basen ovan. Scope är övningsdetalj, väg till pass och bekräftelse. Skrivvägar för implementeraren är `src/features/training/PublishedTrainingScreen.tsx`, `src/features/training/README.md`, `tests/training-screen-policy.test.mjs` och `tools/visual-check/verify-training-session-flow.py`. Koordinatorn äger underlag, bevis och kö. Övriga lokala skärmar och styrningsfiler har egna statusar.

- Ett aktivt steg öppnar sin fulla instruktion och visar nästa handling i den första vyn. Ett avgränsat foto kan ge mer plats åt målet. Lässtegets fasta knapp, separat passval och tydlig tillbakaväg är avvikelser med hörbar och synlig användarnytta.
- Första och efterföljande pass: välj, avbryt tillbaka till hela instruktionen utan sparanrop, eller spara med en tydlig primär handling. Väntande och okänt sparande använder sina befintliga begränsningar och kontroller. Ett definitivt fel behåller valet för ett nytt försök. Bekräftat pass har egen kvittens och delmål kräver separat handling.
- Kontrollera vid 390×844 med normal text, samt riktat kort scrollprov. Återanvänd befintliga sparcallbacks, versions-ID, källor och innehåll. Visa före/efter i samma fixture med möjlig väg från Träning och Hem. Åtminstone börja, välj, avbryt, sparfel, okänd status och bekräftelse ska bedömas.

Critic gav PROCEED WITH CHANGES för v2.1. Visual Critic såg före- och efterbilder för läsning, passval och kvittens och fann inga blockerande visuella problem i 390×844. Efter en reproducerad regression rensar också stängknappen det osparade valet. Återöppning visar instruktionen. En osäker sparning hör till exakt steg och återkontrolleras med samma operations-ID.

Skrivvägar är de fyra angivna träningsfilerna. Koordinatorn uppdaterade skärmkontrakt, beslutsregister, designregler, MVP-kontrakt, bygginstruktioner, kö och rapport samt tillförde [före/efter och körresultat](../../design/evidence/ios-ux-app-01/training/README.md). Riktad genomgång av produktdiffen bevarade den befintliga spargränsen och keep-awake knöts till den faktiskt synliga instruktionen. Designavvikelse IOS-UX-APP-01-P6 placerar passknappen fast i nederkanten och använder lägre foto, så att instruktionen kan rulla oberoende av handlingen.

| Kriterium | Resultat |
|---|---|
| Synlig handling och exakt övning | Syntetisk RN Web vid 390×844. Både fortsättkortet i Träning och Hemmets träningsrad öppnade rätt steg. Det korta testfönstret 375×667 visar att knappen ligger kvar under rullning. |
| Avbryt, stäng och återbesök | X och Avbryt gav noll operationer före sparning. Två bekräftade pass visades när samma steg öppnades på nytt. |
| Sparläge och delmål | Väntande, fel och osäkert svar provades. Återkontroll återanvände operations-ID. Bekräftat pass och delmål krävde separata handlingar. |
| Visuell kontroll §14 | Punkt 1–2 och 8–13 bedömda i sekvensen. Främsta handlingen syns, val har etiketter och sparbesked är åtskilt. Radering och Hem-specifika punkt 3–4 är utanför den ändrade träningsresan. Punkt 5–7 och 15 gäller renderad layout, delade tokens, tillgängliga etiketter och reducerad rörelse i browser. Native safe area och VoiceOver är NOT TESTABLE. Punkt 14, 16–18 stöds av de öppnade bilderna och de observerade stegen, källkopplingen och tillbakavägen. |
| Kontroller | `verify-training-session-flow.py` 11 godkända kontroller utan sidfel. `pnpm check` 933/933, diffkontroll, kövalidering och lokal publik iOS JS-export passerade. |
| Granskning | Oberoende QA och Reviewer PASS för avgränsad lokal resa. Fysisk iPhone och live-databas/RLS återstår som separata prov. |

### Kontroller för redan ändrade ytor

Vid återupptagning fanns separata lokala ändringar för övriga skärmar. Inledande `pnpm check` gav 929 av 933. Fyra assertions kontrollerade tidigare layout och komponentvägar i Checklista, Hem, Kunskap och Hundprofil. Koordinatorn kontrollerade alla fyra i Chrome vid 390×844 och uppdaterade föråldrade assertions i `tests/daily-checklist-screen.test.mjs`, `tests/home-vision.test.mjs`, `tests/knowledge-search-screen.test.mjs` och `tests/knowledge-training-empty-feedback.test.mjs`. De 28 riktade testerna passerade efter ändringen.

Som första prov för del 2 kördes Hem → Checklista → markera rutin → Hem → Dagens framsteg → avmarkera → Hem vid 390×844. Räknarna och checklistans status följde samma syntetiska data från 2 av 5 till 3 av 5 och tillbaka. Nästa avgränsade steg är att granska upptäckbarheten för rutinhanteringen och prova väntande, fel och osäkert resultat i samma vardagsresa.

### Del 2 — Hem, Checklistor och Dagens framsteg

Basen är `1c2883723552a63812d324f6c75ff12c9267c567` med den lokala vardagslayouten. På Checklistor visar en reglageikon vägen till rutinhanteringen. Den kan tolkas som ännu ett filter. Återställ det kugghjul som valdes 2026-10-25. Behåll kontrollens plats, tillgängliga namn och tryckyta samt den befintliga rutinhanteringen. Critic gav PROCEED. Visual Critic såg före-rendern vid 390×844 och bedömde att kugghjulet tydligare skiljer hanteringen från periodvalen.

- Implementeraren äger `src/features/home/DailyChecklistScreen.tsx` och den befintliga assertionen i `tests/daily-activity-ui.test.mjs`. Koordinatorn äger plan, kö, skärmkontrakt och renderbevis.
- Visa före och efter vid 390×844 och jämför Checklistor mot panel 4. Prova att knappen öppnar rutinhanteringen, har minst 44×44 pt och går att stänga till samma dagslista.
- Markera från Checklistor, läs samma antal på Hem och i Dagens framsteg och avmarkera där. Prova också väntande, fel och okänt sparande i Hemmets dagslista. En bock visas först när ändringen bekräftats.

Lokal checkpoint 2026-11-30. Visual Critic såg [före och efter](../../design/evidence/ios-ux-app-01/checklist/panel-4-comparison.png) och bekräftade att den nya symbolen skiljer hantering från filter utan att tränga ihop räkneraden. Oberoende QA och Reviewer gav PASS för den avgränsade ändringen. Chrome-provet öppnade och stängde hanteringen, följde räknarna 2–3–2 mellan de tre vyerna samt kontrollerade väntande, misslyckad och osäker status. `pnpm check` 933/933, riktad assertion 14/14 och `git diff --check` passerade. Tidigare lokal filterlayout och felcopy har egen granskning. Fysisk iPhone och live-databas återstår.

Exakta produktändringar är glyph i `src/features/home/DailyChecklistScreen.tsx` och assertion i `tests/daily-activity-ui.test.mjs`. Koordinatorn sparade plan, kö, rapport, skärmkontrakt och [bildbevis för vardagsresan](../../design/evidence/ios-ux-app-01/checklist/README.md). Nästa steg är Logga och Insikter, inklusive återgång från Insikter till valt historikdatum.

### Del 3 — Logga och Insikter

Den lokala diffen i `LogScreen.tsx` och `InsightsScreen.tsx` fanns vid start. Inga nya produktändringar i förprovet. Samma dataväg provades med 25 godkända Logga-kontroller och befintligt Insikter-prov för period, händelseredigering och paginering. Vid 390 × 844 bevaras gårdagens datum efter periodbyte och återgång. Alla fyra perioder syns. [Bilder och körresultat](../../design/evidence/ios-ux-app-01/log/README.md)

Avgränsning för review på samma bas som del 2. `src/features/puppy-log/LogScreen.tsx` och `src/features/puppy-log/InsightsScreen.tsx` omfattas. Datum, sparning och navigationskoppling bevaras. Den kompakta periodvyn avviker från äldre panelens struktur genom att visa faktisk täckning och antalsrutor före diagrammet. Användaren ser diagrammet tidigare. Sömndiagram med varaktighet har ett separat datakrav.

Visual Critic såg både panel 5 och panel 8 utan blockerande fynd. Oberoende QA och Reviewer gav PASS för layout, periodval, sparresa och återgång i lokal fixture. Granskningen hittade en skickad ikonprop som den installerade knappen inte använder i sin variant. Implementeraren tog bort den oanvända propen. Tryckytorna för Insikters tillbaka- och uppdateringsknapp mätte minst 44 × 44. Laddnings- och feltillstånd för sammanfattningen provades med ett återförsöksanrop. Slutlig `pnpm check` passerade med 933 tester. Nästa del är Hem → Utveckling → guide → Utveckling med valfria fasval och rätt åldersläge.

### Del 4 — Utveckling, första prov

Syntetisk RN Web med normal text vid 390 × 844. Hem öppnade Utveckling för Luna med åldersetikett i den första vyn och stängda fasval. **Så bygger ni lugna rutiner** öppnade guiden med tillbaka till Utveckling. Där gick **Före hemkomst** att välja, följt av tillbaka till Hem. Ingen produktändring i detta prov. Nästa kontroll gäller vuxenläget, läslast och egna fel- och tomlägen för guider och fasförslag före oberoende granskning.
