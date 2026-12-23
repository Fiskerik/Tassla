# Träning

`PublishedTrainingScreen.tsx` is production Panel 6. Its editorial overview places the next exercise with a 16:9 bundled photo first, followed by **Alla övningar** and **Min träning**. The moss panel presents the exercise title, short program name, gold action, and a segmented confirmed milestone count when available; the accessible label retains the full confirmed count and session count. New journeys say **Börja träna**, a verified journey at the displayed step says **Fortsätt träna**, and paused, pending, or unavailable progress says **Öppna träningen** with its honest status. Legacy markers alone offer **Öppna övning**. Reading preserves those markers and only explicit start begins a new journey at step one. Verify this with the half and progressionRead=error fixtures in tools/visual-check/verify-training-continue-progress.py. Up to two age/breed-matched alternatives follow as compact image rows, excluding the hero program. All views still use published program versions, the active dog’s age/breed selection, and that dog’s `training_progress`.

## Data and behavior

`fetchTrainingWorkspace` returns only published versions and steps. Each program has `currentAgeBreedMatch`, which is true only if that exact version is selected by the current age/breed matcher. A started older version can remain resumable without being described as current-age-matched. The workspace route contract is unchanged.

`Rekommenderat` shows only age/breed-matched, unstarted programs with a real next step. Each entire card opens that exact step. `Visa alla` opens the full currently available program list. `Mina` contains programs with at least one confirmed completion in the displayed version and labels paused older versions separately. Unknown age removes age-based recommendations but keeps saved progress reachable.

The data contains no duration or subject taxonomy, so the UI does not fabricate time/category chips. Two distinct generated photos are decorative standard images without a visible badge after the owner’s 24 October cleanup request; image provenance remains in the manifest. The overview hero uses `puppy-training.jpg`; compact alternative rows use the exact mapped program-version image and fall back to a tinted training icon if the bundled photo fails. Full titles stay visible. A short preview comes only from the selected step’s published instruction; opening a row still opens that exact step. Program/detail and exercise images retain their existing image components and mapping. Home's current `Just nu` recommendation is text-only; it opens the same next exercise and does not show that photo.

A recommendation opens its exact exercise and exposes the journey start action on that page. Program details place start/resume and confirmed journey totals before the step list. When a saved start, next, or back action returns before refreshed props arrive, the screen waits; it opens only the active step returned by the refreshed workspace. A paused journey has a direct resume action.

An exercise is saved with its published version ID and step ID through insert/readback. Legacy activity marking and unmarking stay available in a collapsed “Aktivitetsmarkeringar i programmet” section. Journey totals use logged sessions and unique owner-confirmed milestones; legacy activity counts do not stand in for journey progress. Only the first incomplete step can be marked. A confirmed step may be unmarked separately; the exact dog/version/step is deleted and re-read before Home updates. Failed or unknown writes do not appear as confirmed progress. The three views use shared accessible `Tabs`. In a program detail, reset is a 44 pt icon action that opens a named confirmation dialog bound to the exact current program; cancel does nothing, and confirmation calls the existing reset path once. The dialog does not promise an atomic reset. The interface describes the owner’s mark, not a verified skill.

The separate progression journey in a program detail is bound to one dog and one published version. Program cards show owner-confirmed milestones as a progress bar against the program's step count; logged sessions remain a separate total. A logged session uses three concise feedback choices and one save action. Journey details keep the unrelated legacy activity-mark section out of the pass and milestone flow, and clear any old success toast when logging begins. Only the latest saved `Gick som planerat` response offers the owner's separate, optional milestone confirmation; partial and early-ended sessions never offer it. The exercise page shows a short decorative image, `Steg n/total` and a separate progress bar for confirmed milestones. The exercise shows save feedback above the instructions. Session logging and optional milestone confirmation precede the compact `Föregående` and `Nästa` links. Previous stays left and next stays right. Both have directional icons and at least 44 pt targets. A confirmed milestone shows the step or program completion status with an adjacent `Ångra delmål` action; the persistent status replaces a duplicate success toast. A failed confirmation stays visible beside the retryable confirmation action. Active journeys have no pause or maintenance controls; a previously paused journey can be resumed with `Fortsätt med nästa övning`, which resumes on the same exercise named in the card. Its current step can be opened as `Visa övning`, but pass logging remains unavailable until the journey is resumed. Older saved `maintenance` states are shown as `Pågår` and use the same controls as an active journey. Program sources use the shared expandable ContentSources list with distinct document titles and 44 pt targets. Unknown writes can be checked with the same operation ID. These counts remain separate from the older activity marks and Home's daily list.

`PublishedTrainingScreen` visar övningen eller programtexten på en egen sida i fliken. AppBar leder tillbaka. Bilden följer sidans rullning. `usePageStart` återställer läspositionen vid stegbyte och växling till återkoppling. `training-program-image.ts` kopplar programidentitet och versions-ID till samma bild i Rutiner, översikt och övning. Bildfilerna finns i `training-image-sources.ts`.

I Mina program och Alla övningar får avslutade träningsresor en grön bock intill Klart när alla delmål är bekräftade. Pausad och okänd status har företräde. I programmet visas en kompakt sammanfattning före tidslinjen. Öva igen ligger vid den aktuella övningen. Efter sista delmålet kommer ett eventuellt nytt program och Visa alla program efter tidslinjen.

Logga träningspass öppnar återkoppling i samma flik. Avbryt återgår till läsning utan skrivning. Under pågående eller okänd skrivning spärras dubbla sparningar. Kvittensen Passet sparat bygger på bekräftad skrivning. Bekräfta delmål kräver ett eget val. Kör `pnpm check`, `verify-training-session-flow.py`, `verify-training-step-motion.py` och `verify-training-program-images.py` mot den lokala RN Web-fixturen. Testa verklig sparning och bildavkodning på telefon separat.

Home can open an exact published program version and step using scoped initial focus. The focused step must exist in the current program data; a removed step shows an unavailable message instead of opening another exercise. This navigation does not write training progress.

`TrainingScreen.tsx` and `training-model.ts` are local preview fixtures only. They are not production references. Review fixtures are memory-only; a real fetch error never falls back to examples. A real published-content read and RLS verification need a development Supabase environment.

## TRAINING-TIMELINE-01 — history and progress in the program view

The opened program uses a short decorative dog banner, a compact journey status row, and a vertical timeline. The active exercise is rendered only once in the timeline; earlier and future steps open as readable previews. Future steps are muted while keeping readable contrast and a 44 pt target. Journey history and upcoming previews have no write controls. Only the active step exposes journey actions.

Completion dates come only from `training_milestones.confirmed_at`. Older `training_progress.completed_at` remains a separate “Aktivitet markerad” date; on a future step it never replaces the primary “Kommande” state. Session `performed_at` stays a practice record and is not shown as the date a skill was completed. Missing or invalid timestamps are omitted. Date text uses the device timezone and includes a year when it differs from the current local year.

The current overview summarizes journey state and counts, then shows the step path without a second active-step card. Full instructions and pause guidance remain in the step detail. The banner reuses `training-recommendation-puppy-black-tan-park.jpg` with a vertical focus adjustment that keeps the generic dog's face and ears visible; it is decorative, not a photo of the owner's dog.

The synthetic RN Web flow is verified with `python -X utf8 tools/visual-check/verify-flow-training.py`. Evidence lives in `docs/design/evidence/training-timeline-01/`. This does not verify native iOS/Android rendering, VoiceOver/Dynamic Type, live Supabase/RLS, or TestFlight.

## Bildramar

Översiktens `OverviewImage` använder samma tydliga bredd/höjd som sin beskurna bildram. På iOS kan en bundlad bildkälla bidra med originalmått; därför får `Image` uttryckliga `100%`-mått efter `absoluteFill` så `cover` beskär inom ramen i hjälten och de två rekommendationsraderna. Den befintliga felikonen ligger kvar under bilden och visas om bildavkodningen misslyckas. Program- och detaljbildernas separata komponenter och motivval påverkas inte.

`tools/visual-check/verify-training-program-images.py` kontrollerar att bild och ram har samma renderade mått, att två rekommendationer öppnar exakt motsvarande detaljbild och att hjälten visar fallback vid simulerat avkodningsfel. Standardfallet innehåller 390 × 844 i 2× med normal text samt 375/430 px bredd; fixturen använder syntetiska träningsdata och bevisar inte native iOS-beteende.

## Verification

Focused model/data/screen tests are in `tests/training-overview.test.mjs`, `tests/training-activity-date.test.mjs`, `tests/workspace-data.test.mjs`, and `tests/training-screen-policy.test.mjs`. Public/review render evidence for the production screen is in `docs/design/evidence/flow-training-01/` and the current reset/tab review is in `docs/design/evidence/vision-rev02/ui-r02-04-panelhelhet/`. Panel 6 remains partial until its full panel review, native accessibility, and live published-content/RLS are verified.

## Historical record

An earlier local redesign temporarily removed the three views. That decision is superseded by `FLOW-TRAINING-01` and current panel 6 in `vision_rev02.jpg`; it does not govern the active component.

`training-step-presentation.ts` visar mål och korta moment bara för övningar där både titel och instruktion matchar underlaget efter normalisering av blanksteg. Förberedelser och säkerhetsvillkor visas före loggning. Varför och mer om övningen växlar till syftet och fulltexten. Ändrade och okända instruktioner visas med befintlig tolkning utan föråldrad sammanfattning. Korta formuleringar är presentationsändringar och behöver egen sakgranskning inför publicering.

Träningsläsning: expo-keep-awake57.0.2 används endast medan en verklig övningsinstruktion syns och AppState är active. Detta gäller även en hämtad historisk instruktion, men inte programöversikt, laddning/fel eller väntande readback. Unikt tag per livstid släpps vid bakgrund/stängning/unmount och igen om sen aktivering hinner bli klar efter cleanup. Fel blockeras aldrig; web behåller normalt skärmsläckningsbeteende. Kontrollera tester/native-readiness.test.mjs; fysisk sleep-/bakgrundsfunktion kräver native enhet och är inte bevisad av JS-export.

`trainingProgressionPresentation` visar alla delmål som bekräftade endast när varje unikt giltigt steg i aktuell version har en sparad milestone för samma resa, hund och version. Under sparning/kontroll döljs osäkra statusar och tidslinjen; vid läsfel erbjuds omläsning. Bekräftade delmål kan fortfarande öppnas och ångras. En explicit återkontroll känner igen samma operations-ID även om resultatet redan hämtats. Syntetiska skärmprov finns i `tools/visual-check/verify-training-completion.py`; native tillgänglighet och produktionsdata är inte verifierade.

Träningsbilder väljs efter explicit innehålls-ID och version i `training-program-image.ts`. Samma generiska dekorativa foto och fokus används i rekommendation, program och steg; okänd version får en fast fallback. Stegen ärver programmets foto och fotot påstår inget om ägarens hund eller genomförda övningar. Se `assets/images/README.md` och syntetisk crop-evidens under `docs/design/evidence/training-program-images-01/`; innehållsfixturerna är inte bevis för publicering.

## Återkomst efter ett pass

Översikten använder loggedSessions för den visade resan. Den aktiva övningen använder currentStepSessions för just det steget. Båda kommer från trainingProgressionPresentation. Pass och bekräftade delmål räknas separat. Vid osäker sparstatus visas ingen ny passräknare. Prova Spara pass, stäng kvittot, gå tillbaka och öppna övningen igen i tools/visual-check/verify-training-continue-progress.py. Kontrollera fel och omförsök med verify-training-session-flow.py. Inga nya inställningar behövs.

## Korta övningar och direktöppning

TrainingInstruction i PublishedTrainingScreen använder presentTrainingInstruction för både genvägar och träningsfliken. Titel och hela instruktionen måste stämma med en känd version, med undantag för blanktecken. Vid ändringar visas källinstruktionen utan gammal sammanfattning. Säkerhetsråd följer övningen även när läsaren saknar programmets inledning. Originalets egna råd behöver bara visas en gång i utfällt läge. Läsning skriver ingen träningsdata.

Kör node --test tests/training-step-presentation.test.mjs och därefter tools/visual-check/verify-training-guidance.py mot en lokal visuell testserver med TASSLA_UI_BASE_URL och TASSLA_UI_EVIDENCE satt till en separat bildmapp. Vid behov anger TASSLA_UI_CHROMIUM sökvägen till Chromium. Parametern exercisePreview väljer enbart kända steg i testvyn. Se [granskningsunderlaget](../../../docs/content/training-short-review-2026-12-17.md) för versioner, källor och kvarvarande mänsklig bedömning.

## Repetition och avslut

trainingProgressionPresentation räknar bekräftade steg för aktuell hund, resa och version. Hem och Träning föreslår nästa övning när det aktiva delmålet är bekräftat. Positionen flyttas först när användaren väljer att fortsätta. Efter sista delmålet visas ett nytt matchande program om det finns, annars en möjlighet att öva igen. Positionen styr vilken övning som går att logga och ångra. En bock ersätter aktiv markering när steget är bekräftat. Öva igen öppnar instruktionen utan att nollställa något. Föregående och Nästa flyttar positionen för att logga en annan övning. Sparade pass och bekräftade delmål är separata även efter repetition.

Kör verify-training-completion.py och verify-training-session-flow.py i tools/visual-check mot samma lokala server som ovan. Fixturen använder syntetiska pass. Verifiera riktiga konton och iOS separat.

## Visning av delmål i övningen

Stegnumret i PublishedTrainingScreen är positionen. Stapeln använder det bekräftade antalet även efter stegbyte. Progress med showLabel=false behåller den uppläsbara etiketten och utelämnar den synliga textraden. Översikten och faslistorna har kvar sina antal. Kör verify-clarity.py med samma lokala server och miljö som övriga prov. Kontrollera både 3/3 med tre bekräftelser och 2/3 med en.
