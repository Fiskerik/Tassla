# TASSLA-DAILY-03 · Dagens uppgifter, faslistor och utveckling

Plan v1 · Bas `a94c7d24e363d0ba6920486b9a3c8bc3bd3dfb92` på `codex/astra-mods` efter verifierad push av TASSLA-JOURNEY-02. Risk M. Erik beställde [P0.3](../../Tassla-GAP-2026-12-14.md) och en tydligare väg till hundens utveckling. Följ [panel 1–4, 7 och stödvyer](../../design/vision-rev02-screen-contracts.md), [Hem](../../plans/HOME-REV02-visual-ux-spec.md), [upplevelsekontrakt](../../MVP-EXPERIENCE-CONTRACT.md) och designregler §14. Bevara sparlogik, publicering, status, scope per hund och dag, huvudflikar och historik. Inga nya råd, partnerfunktioner, tjänster, data, beroenden eller distribution.

## Två avgränsade resor i ordning

1. **Utveckling.** Använd befintlig valfri onOpenDevelopment i HomeScreen, aktivera den i ProductWorkspace med currentSelectionKey och returnPage home. En kompakt, tydligt grön textlänk med chevron vid namn och ålder öppnar Utveckling direkt. Behåll läsbar ålder även när ålder saknas, porträttknappen går fortsatt till hundprofilen. Behåll dagens kort först och undvik en separat åldersremsa. Gör Visa utveckling i Hundprofil till tydlig primär knapp i full bredd under hundkortet. Behåll Redigera och Byt hund synliga som sekundära val. Inga nya bilder eller dubbla primära knappar. Testa båda vägar, återgång till rätt källa, lång text och minst 44 pt. Spara avgränsad checkpoint efter riktade tester före nästa del.
2. **Vad påverkar dagens antal?** Skilj Dagens uppgifter på Hem och i dagsvyn från Listor för valpens fas i Kunskap. Visa listan på Hem och Visa dagens uppgifter i Framsteg öppnar samma dagsvy. Andra tidsfilter får neutral rubrik Uppgifter. Behåll alla filter. Använd konsekventa namn även för återhämtning och återgång från träning och planerad hälsa. I Kunskap används befintlig fasväljare, sök och listdetalj. Behåll interna identifierare och läsbara checklistor. En loggning sparar en händelse i historiken. En bekräftad rutinbock uppdaterar Hem, uppgifterna och Framsteg. Verifiera skillnaden med tester och faktisk återgång. Vid fel, dubbeltryck och osäkert svar ska ingen extra rad eller falsk bock synas. Ändra bara presentation, etiketter och tillhörande prov om befintlig sparlogik klarar proven.

## Skrivansvar och kontroll

Implementer är ensam skrivare av berörd appkod, prov och Hem-guiden. Bara berörda rader i tidigare ändrade filer i Träning och renderingsverktyget. Skrivvägar vid behov

- `src/features/home/HomeScreen.tsx`
- `src/features/home/ProductWorkspace.tsx`
- `src/features/onboarding/DogProfileScreen.tsx`
- `src/features/home/DailyChecklistScreen.tsx`
- `src/features/home/DailyProgressScreen.tsx`
- `src/features/home/daily-activity-recovery.ts`
- `src/features/home/RoutineNotSelectedNotice.tsx`
- `src/features/knowledge/KnowledgeScreen.tsx`
- `src/features/knowledge/PuppyChecklistScreen.tsx`
- `src/features/health/PlannedHealthScreen.tsx`
- `src/features/training/PublishedTrainingScreen.tsx`
- `src/features/home/README.md`
- `tests/home-vision.test.mjs`
- `tests/profile-screen-policy.test.mjs`
- `tests/daily-activity-ui.test.mjs`
- `tests/daily-checklist-route.test.mjs`
- `tests/daily-checklist-screen.test.mjs`
- `tests/home-log-empty-feedback.test.mjs`
- `tests/knowledge-search-screen.test.mjs`
- `tests/knowledge-training-empty-feedback.test.mjs`
- `tests/daily-activity-model.test.mjs`
- `tools/visual-check/render-tour-pass-evidence.py`
- `tools/visual-check/verify-checklist-filters.py`
- `tools/visual-check/verify-compact-layout.py`
- `tools/visual-check/verify-knowledge-read-checklist.py`
- `tools/visual-check/verify-know02.py`
- `tools/visual-check/verify-start-guide.py`
- `tools/visual-check/verify-traction-home.py`
- `tools/visual-check/verify-ui-copy-cleanup.py`
- `tools/visual-check/verify-ui-r02-04.py`
- `tools/visual-check/verify-vision-r02-home-panels.py`
- `tools/visual-check/verify.py`
- `tools/visual-check/app.tsx`
- `tools/visual-check/verify-daily-journey.py`

Koordinator äger denna plan, kö, rapport, beslutslogg, historik, panelkontrakt och bilder i chattens bildyta. Bevara övriga ändringar. Gamla testtexter får bara ersättas med motsvarande verifierade kontrakt. Kvar för iPhone är fysisk tryckrespons, VoiceOver och native-retur. Kör riktade prov, RN Web med syntetiska profiler och simulerade svar, 390 × 844 samt kort skärm med standardtext, statisk kontroll av datavägar, pnpm check, git diff --check och kövalidering. Redovisa visuell avvikelse och datakoppling var för sig. Inga påståenden om ägarprov, live RLS eller distribution.

## Planbesked och visuell brief

Architect och Critic godkände v1. Utvecklingsvyn har redan stöd för båda returvägarna. Hund-, konto- och dagsavgränsning samt skydd vid omförsök gäller som tidigare. UI Critic såg före-render mot panelerna 1–4, 7 och stödvyn Hundprofil, public RN Web 390 × 844 i normaltext. Behåll färger, typografi, innehållstäthet, bildmotiv och komponentformer.

| Yta | Före | Genomförande och synligt mål |
| --- | --- | --- |
| Hundprofil | Redigera dominerar | Visa utveckling som enda primära Button i full bredd under kortet. Båda sekundära val syns. |
| Hem | Ingen direkt väg | Grön Utveckling med chevron intill hunduppgifterna, separat tryckyta minst 44 pt. Behåll porträtt och dagskort. |
| Hem, Framsteg och dagsvy | Tre namn för samma lista | Visa listan och Visa dagens uppgifter leder till Dagens uppgifter. Övriga tidsfilter har rubriken Uppgifter. |
| Kunskap | Benämningen förväxlas med dagen | Listor för valpens fas får radbrytas. Samma höjd och vikt som Vanliga frågor. |

Föreprovet visade 1 av 3 på Hem, i dagsvyn och Framsteg. Faslistor provades med både tomt public-utbud och separat reviewläge med öppning och retur från 8–12 veckor.

Implementer avslutade utan skrivning. Koordinatorn har läst kontrakt och brief och tar över som enda skrivare av samma kod, guide och testfiler. QA och Reviewer är fortsatt oberoende.

## Checkpoint 1 · Utveckling

Hem och ProductWorkspace använder befintlig valfri åtgärd och returkontext. DogProfileScreen har en fullbred primärknapp samt två sekundära knappar. Ändrade också tests/home-vision.test.mjs och enbart berörda navigeringsrader i tools/visual-check/app.tsx. Riktat 20/20. RN Web i 390 × 844 och 375 × 667 öppnade och återgick från båda ingångar samt från separat profil tillbaka till Mer. Återanvände befintlig markeringsyta och tryckrespons efter provet. Nästa steg är de två listornas benämningar och prov av dagens bekräftade resultat.

## Checkpoint 2 · Egen slutgranskning 2026-12-16

Utveckling, dagsnamn och faslistor är genomförda lokalt. Samtliga skrivvägar ovan utom tests/profile-screen-policy.test.mjs och tests/daily-activity-model.test.mjs berördes, plus koordinatorns filer. Förelistan och sparade startkopior skiljer tidigare ändringar i bland annat Insikter och Träning från denna diff. Granskaren stoppade först på avgränsning och feltext. Erik bad koordinatorn själv granska helheten. Faslistan har nu eget felmeddelande och regressionstest. Jag kontrollerade diff, importvägar, återgång, text och tidigare ändringar utan att tillskriva den externa granskaren ett nytt besked.

1 av 3 syntes i alla tre dagsvyer. Dubbeltryck och avbruten dubblett lämnade en loggning utan ny bock. Okänt sparresultat behöll samma försök. Faslistor provades med tomt utbud och separat läsläge. Före och efter i RN Web vid 390 × 844 och 375 × 667, paneler 1–4 och 7 samt Hundprofil. 160 riktade prov, tidigare QA 35/35, slutlig pnpm check 954/954. Städning av dubbletter och gamla etiketter i berörda vägar kontrollerad. Inget telefon-, databas- eller distributionsbesked.

Egen översyn av 28 syntetiska vyer och lägen utan synlig genereringsstämpel. Insikters filter, gles period, hämtfel, omförsök, detalj och retur provades lokalt. Träningens gamla markeringar kan ge ett falskt löfte om fortsättning. Nästa steg är att rätta och prova detta. Datum bryts i Hundprofil och Tassla-pass, och Påminnelser använder ett äldre namn.
