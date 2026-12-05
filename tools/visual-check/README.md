# Lokal UI-verifiering

Den här isolerade provytan renderar produktionskomponenterna via React Native Web med syntetiska uppgifter. Den ingår inte i appens routes eller Codemagic-bundle. `app.tsx` håller testdata i minnet. `native.jsx` ersätter PDF/delning, typsnittsladdning och safe-area med testimplementationer. Ionicons använder projektets riktiga font och glyfer. Inga konton eller nätdata används. I R02-2 v10 är review-bannern ett separat element ovanför den 844 pt höga app-viewporten; total sidvy är därför 876 pt. Bannerhöjden räknas inte som apphöjd.

Buildverktyget föredrar React Native Webs `.web`-moduler före native entrypoints, i linje med Metro, så plattformsspecifika paket som `react-native-svg` kan renderas i samma harness. Installera själva renderverktygen separat:

```sh
npm install --prefix /tmp/tassla-ui-tools --no-package-lock react-native-web@0.21.2 react-dom@19.2.3 esbuild@0.25.12
TASSLA_UI_TOOLS=/tmp/tassla-ui-tools node tools/visual-check/build.cjs
python -m http.server 4173 --bind 127.0.0.1 --directory /tmp/tassla-preview/site
```

I en annan terminal, med Python Playwright och `/usr/bin/chromium` installerade:

```sh
python tools/visual-check/verify.py
```

QA-11-resultat och skärmbilder sparas som standard i `docs/design/QA-11/evidence/`. `TASSLA_UI_EVIDENCE` kan styra resultatkatalogen. Home-verifiering avgränsas med `TASSLA_UI_SCOPE=home` så att den inte kör äldre Kunskapsflödesassertioner. Checklistan i designregler §14 och oberoende renderade skärmdumpar jämförda med `vision_rev02.jpg` är obligatoriska QA-grindar; saknad evidens är inte ett godkännande.

## QA med normal iPhone-visning

Följ [designreglernas §14](../../docs/design-rules.md#14-obligatorisk-visuell-och-funktionell-granskning). Använd standardskrift och standardvisning i alla aktiva prov. 390×844 är en startpunkt för nya webbprover. Befintliga mindre viewports kan användas för riktade regressionsprov av scroll och tangentbord. Ange en ny, separat resultatkatalog när du kör äldre verifierare så att bevis från tidigare versioner bevaras.

## VISION-R02-2 v11 Home (historiskt underlag)

Bygg public och syntetisk review separat; spara bilder/resultat i `docs/design/evidence/vision-rev02/r02-2/correction-v11/{public,review}/`. App-only fit mäts vid 375×844 och 430×844. Reviewens totala skärmbild blir 375×876 respektive 430×876 på grund av den 32 pt banner som ligger ovanför appen och visar `AI-GENERERAD STANDARDBILD`. Båda lägena använder samma runda AI-genererade generiska portrait asset och visar `Standardbild` med solid varm bakning; verifieraren mäter etikett- och veckonummerkontrast, läsbarhet vid standardskrift, porträtt-/remsöverlapp, z-ordning och exakt markörfade.

Publicläge:

```sh
TASSLA_UI_REVIEW=false TASSLA_UI_TOOLS=/tmp/tassla-ui-tools TASSLA_UI_OUTPUT=/tmp/tassla-preview/r02-2-v11/public node tools/visual-check/build.cjs
python -m http.server 4173 --bind 127.0.0.1 --directory /tmp/tassla-preview/r02-2-v11/public
TASSLA_UI_SCOPE=home TASSLA_UI_REVIEW=false TASSLA_UI_EVIDENCE=docs/design/evidence/vision-rev02/r02-2/correction-v11/public python tools/visual-check/verify.py
```

Reviewläge:

```sh
TASSLA_UI_REVIEW=true TASSLA_UI_TOOLS=/tmp/tassla-ui-tools TASSLA_UI_OUTPUT=/tmp/tassla-preview/r02-2-v11/review node tools/visual-check/build.cjs
python -m http.server 4173 --bind 127.0.0.1 --directory /tmp/tassla-preview/r02-2-v11/review
TASSLA_UI_SCOPE=home TASSLA_UI_REVIEW=true TASSLA_UI_EVIDENCE=docs/design/evidence/vision-rev02/r02-2/correction-v11/review python tools/visual-check/verify.py
```

Home-harnessen täcker varm Home-komposition, porträttets public/review-roll, fem dagsrader och tre destinationskort, rutinhantering, träningsradsnavigation, pending/failed/unknown/readback samt loading/empty/error, 375/430 px, 375×667, reducerad rörelse och navigation. `homeScenario` väljer syntetiska tillstånd; `TASSLA_UI_REVIEW` avgör om reviewfixture byggs in. Verifieringen av initialfit sker före scroll och kontrollerar appens egna viewportgränser. Detta är en React Native Web-rendering med syntetiska data, inte native Dynamic Type/VoiceOver eller databas/RLS-verifiering.

## 2026-10-21 — Hem / panel 1 checkpoint

`vision-r02-home-panels-app.tsx` renderar produktions-`HomeScreen` och `DailyChecklistScreen` i en fristående RN Web-yta. Publicläget använder tom dagsdata och visar därför det riktiga tomläget; syntetiska aktivitetsrader finns bara i reviewläget. Reviewmärkningen ligger utanför appens 844 pt viewport. Verifieraren sparar 375/430, kort 375×667 samt loading/empty/error/unknown/partial-state och kontrollerar destinationsmarginal, pil-only 44×44-knappen, Checklistor-routen, vanlig rutintryckning till fokuserad manager, managerpennan och verkligt långt pointer-tryck till editläge. Den kontrollerar att långtryck inte öppnar vanlig tap-vy eller ändrar checkboxen, att den synliga hjälpen har exakt instruktion och att samma instruktion skickas i komponentens native `accessibilityHint`. RN Web exponerar inte den native-egenskapen i DOM-trädet; därför verifieras hint-prop-ledet direkt i källan/testerna. Separat verifieras pending och syntetisk checkboxbekräftelse; inget av detta provar backend eller RLS.

Installera renderverktygen utanför projektets dependencies enligt kommandot ovan. Bygg och servera public-läget:

```sh
TASSLA_UI_REVIEW=false TASSLA_UI_ENTRY=tools/visual-check/vision-r02-home-panels-app.tsx TASSLA_UI_TOOLS=/tmp/tassla-ui-tools TASSLA_UI_OUTPUT=/tmp/tassla-preview/home/public node tools/visual-check/build.cjs
python -m http.server 4173 --bind 127.0.0.1 --directory /tmp/tassla-preview/home/public
TASSLA_UI_REVIEW=false TASSLA_UI_BASE_URL=http://127.0.0.1:4173 TASSLA_UI_EVIDENCE=docs/design/evidence/vision-rev02/2026-10-21-home-panels-2-3-8/home/public python tools/visual-check/verify-vision-r02-home-panels.py
```

Bygg review i en separat katalog och kör en separat server för samma verifierare med `TASSLA_UI_REVIEW=true` och evidencekatalogen `.../home/review`. Reviewbilder är syntetisk UI-evidens. De verifierar inte native Dynamic Type/VoiceOver, live ägardata, Supabase/RLS eller betaacceptans.

### FLOW-INSIGHTS-01 — panel 8 och ingång från Hundprofil

Samma harness kan öppna den faktiska `EditDogProfileScreen` och produktions-`LogScreen`/`InsightsScreen`. Public bygger tomma loggar; review bygger tydligt syntetiska antal och gles historik. URL-parametrarna `screen=profile`, `screen=insights&origin=profile`, `insightsState=loading|error|empty|ready` och `insightsPeriod=week|month|since_first_log` väljer vyn. Verifieraren provar profilens utkastsspärr, den gemensamma periodvyn, explicit retur till profilen, Idag/Översikt-retention, loading/error/empty, månadsglapp, senaste månaden, kort viewport. Detta är RN Web- och syntetisk evidens. Den bekräftar inte live-RPC/RLS, migration i målmiljö, native VoiceOver/Dynamic Type eller sömnintervall.

```sh
TASSLA_UI_REVIEW=false TASSLA_UI_ENTRY=tools/visual-check/vision-r02-home-panels-app.tsx TASSLA_UI_TOOLS=/tmp/tassla-ui-tools TASSLA_UI_OUTPUT=/tmp/tassla-preview/panel7-insights/public node tools/visual-check/build.cjs
python -m http.server 5203 --bind 127.0.0.1 --directory /tmp/tassla-preview/panel7-insights/public
TASSLA_UI_PANEL=insights TASSLA_UI_REVIEW=false TASSLA_UI_BASE_URL=http://127.0.0.1:5203 TASSLA_UI_EVIDENCE=docs/design/evidence/vision-rev02/2026-10-21-home-panels-2-3-8/insights/public python tools/visual-check/verify-vision-r02-home-panels.py
```

Bygg en andra separat bundle med `TASSLA_UI_REVIEW=true`, servera på port 5204 och kör verifieraren med samma miljöflagga samt `.../insights/review` som evidence-katalog. Inspektera sparade vyer och registrera §14 i `insights/VERIFICATION.md`.

### FLOW-PANELS-6-7 — bildvariation i aktiva Kunskap- och Träning-vyer

Samma produktionsskärmar kan öppnas med `?screen=knowledge&imageFixture=knowledge` respektive `?screen=training&imageFixture=training`. Publicläge visar det ärliga tomläget; review innehåller tre tydligt märkta guidebilder och en syntetisk fortsättningsövning. Verifieraren mäter ID/version-bundna motiv, 200/132 pt Knowledge-bilder, Training-kortets 88×88 pt-bild, faktisk Home-navigering till rätt guide/steg, 375/430 px, 375×667. Hemmets aktiva `Just nu`-kort är textbaserat; den fristående gamla `HomeCarousel` är inte monterad och används inte som visuell evidens.

Bygg public/review-var för sig med harness-kommandona ovan. Kör separat verifiering mot respektive server:

```sh
TASSLA_UI_PANEL=image-diversity TASSLA_UI_REVIEW=false TASSLA_UI_BASE_URL=http://127.0.0.1:5203 TASSLA_UI_EVIDENCE=docs/design/evidence/vision-r02/2026-10-21-panels-6-7-image-diversity/public python tools/visual-check/verify-vision-r02-home-panels.py
TASSLA_UI_PANEL=image-diversity TASSLA_UI_REVIEW=true TASSLA_UI_BASE_URL=http://127.0.0.1:5204 TASSLA_UI_EVIDENCE=docs/design/evidence/vision-r02/2026-10-21-panels-6-7-image-diversity/review python tools/visual-check/verify-vision-r02-home-panels.py
```

RN Web och syntetiska callbacks verifierar inte native VoiceOver/Dynamic Type, live Supabase/RLS, migrering i målmiljön eller full panel-§14-acceptans.

### UI-R02-01A — gemensam rasväljare i skapa/redigera profil

Verifieraren renderar produktionsskärmarna `ProfileScreen` (`?screen=profile-create`) och `EditDogProfileScreen` (`?screen=profile`) med en lokal syntetisk raskatalog. Den provar att skapa saknar förvalt ras, att stängning bevarar nuvarande värde, sökning utan nätverksanrop per tecken, listscrollning, tomt resultat med befintlig `unknown`-post, fel och retry, gammalt ID som saknas, lång etikett, 375×667/375×844/430×844. Reviewläget visar en banner för syntetiskt innehåll. Utdata och JSON finns i `docs/design/evidence/vision-rev02/ui-r02-01a-breed-picker/{public,review}/`.

Bygg public/review separat med samma entry som Panel 2–8 ovan; kör sedan:

```sh
TASSLA_UI_PANEL=breed-picker TASSLA_UI_REVIEW=false TASSLA_UI_BASE_URL=http://127.0.0.1:5211 TASSLA_UI_EVIDENCE=docs/design/evidence/vision-rev02/ui-r02-01a-breed-picker/public python tools/visual-check/verify-vision-r02-home-panels.py
TASSLA_UI_PANEL=breed-picker TASSLA_UI_REVIEW=true TASSLA_UI_BASE_URL=http://127.0.0.1:5206 TASSLA_UI_EVIDENCE=docs/design/evidence/vision-rev02/ui-r02-01a-breed-picker/review python tools/visual-check/verify-vision-r02-home-panels.py
```

RN Web-fixturen bekräftar inte fysisk tangentbordshantering, native VoiceOver/Dynamic Type, verklig `breeds`-katalog eller Supabase/RLS. `aria-checked` kontrolleras i webbrenderingen; native-radio semantics kräver separat iOS-verifiering.

KNOW-02 har en separat entry/output och skriver normalt till `docs/design/KNOW-02/evidence/`. Nyare paket ska ange en task-specifik `TASSLA_UI_EVIDENCE`-katalog så historisk evidens inte skrivs över:

```sh
TASSLA_UI_TOOLS=/tmp/tassla-ui-tools TASSLA_UI_ENTRY=tools/visual-check/know02-app.tsx TASSLA_UI_OUTPUT=/tmp/tassla-preview/site/know02 TASSLA_UI_REVIEW=true node tools/visual-check/build.cjs
TASSLA_UI_EVIDENCE=docs/design/evidence/vision-rev02/ui-r02-02-checklists/knowledge python tools/visual-check/verify-know02.py
```

Browserklockan låses till 2026-10-11 kl. 15 UTC för reproducerbara loggtider. `?screen=log&mutation=failed` respektive `unsure` provar återhämtning utan backend. `?state=empty|loading|error` provar lästillstånd.

### UI-R02-02 — egna faschecklistepunkter

`verify-checklist-custom-icons.py` provar Kunskap → Checklistor i den syntetiska review-fixturen: ikonens 20 radioalternativ, 44 pt målytor, ingen horisontell overflow, nåbar Spara-footer på 375×667 / 375×844 / 430×844, ny ikon med readback, dirty-stängning och textad raderingsbekräftelse. Den här smalare kontrollen skriver separat evidens i `docs/design/evidence/vision-rev02/ui-r02-02-checklists/knowledge/` och lämnar äldre KNOW-02-material orört.

```sh
TASSLA_UI_TOOLS=/tmp/tassla-ui-tools TASSLA_UI_ENTRY=tools/visual-check/know02-app.tsx TASSLA_UI_OUTPUT=/tmp/tassla-preview/ui-r02-02/know02 TASSLA_UI_REVIEW=true node tools/visual-check/build.cjs
python -m http.server 4273 --bind 127.0.0.1 --directory /tmp/tassla-preview/ui-r02-02
TASSLA_UI_BASE_URL=http://127.0.0.1:4273/know02/ TASSLA_UI_EVIDENCE=docs/design/evidence/vision-rev02/ui-r02-02-checklists/knowledge python tools/visual-check/verify-checklist-custom-icons.py
```

Synthetic browser evidence verifies the UI contract and mock row updates, not the new SQL migration, live RLS, native VoiceOver/Dynamic Type or TestFlight.

### UI-R02-03 — Logg och Hälsa: editorflöden

`verify-flow-log.py` kontrollerar den aktiva LogScreen i public/review: snabbval, Fler, kalenderavstånd och markerings-/tom-/laddnings-/felstatus, 360/375/430 px, 375×667. `verify-health-edit-forms.py` kontrollerar utförd hälsa, vikt samt plan create/edit: fast Spara-footer, dirty close, multiline Return, viktens decimalfält, raderingsavbryt och korta/fullängdsbredder. Båda använder samma produktionskomponenter men syntetiska callbacks/data. De verifierar inte live Supabase/RLS, native tangentbord, VoiceOver/Dynamic Type eller full Panel 5 §14-acceptans.

Bygg produktionskomponentfixturen separat för public/review, servera respektive katalog och kör:

```sh
TASSLA_UI_REVIEW=false TASSLA_UI_BASE_URL=http://127.0.0.1:4183 TASSLA_UI_EVIDENCE=docs/design/evidence/vision-rev02/ui-r02-03-logg-halsa/log/public python tools/visual-check/verify-flow-log.py
TASSLA_UI_REVIEW=true TASSLA_UI_BASE_URL=http://127.0.0.1:4184 TASSLA_UI_EVIDENCE=docs/design/evidence/vision-rev02/ui-r02-03-logg-halsa/log/review python tools/visual-check/verify-flow-log.py
TASSLA_UI_REVIEW=false TASSLA_UI_BASE_URL=http://127.0.0.1:4183 TASSLA_UI_EVIDENCE=docs/design/evidence/vision-rev02/ui-r02-03-logg-halsa/health/public python tools/visual-check/verify-health-edit-forms.py
TASSLA_UI_REVIEW=true TASSLA_UI_BASE_URL=http://127.0.0.1:4184 TASSLA_UI_EVIDENCE=docs/design/evidence/vision-rev02/ui-r02-03-logg-halsa/health/review python tools/visual-check/verify-health-edit-forms.py
```

Appens viewports är 375×667, 375×844 och 430×844. Review-fixturens banner ligger utanför appytan och ökar bildens totala höjd. Capturekatalogerna innehåller JSON-resultat och skärmbilder; UI-/QA-checkpoints får inte beskrivas som en native eller live-backend verifiering.

React Native Web-harnessen registrerar RN `Alert`-alternativen och kan anropa en vald callback via `window.__tasslaAlertActions`; detta verifierar menyvalens kopplade åtgärder, inte native Alert-visning, tangentbords-/VoiceOver-beteende, native PDF eller databas/RLS. Harnessen verifierar inte animationers native bildfrekvens.

## Historical Training continuation checkpoint — 2026-10-15 (superseded)

The production `PublishedTrainingScreen` historically rendered with `?screen=training&trainingScenario=default|unstarted|half|complete|several|long-title|unknown-age`. Use `state=empty` and `state=error` for its read states. `TASSLA_UI_REVIEW=false|true` builds public and review fixtures separately. The content is synthetic; no account or backend data is read. Archived captures and the prior §14 assessment are in `docs/design/evidence/vision-rev02/ux-fix-2026-10-15/continue-card/`. Current Panel 6 rendering is documented below under FLOW-TRAINING-01.

For `UX-TRAINING-UNMARK-01`, use `?screen=training&trainingScenario=later-completed` to render two completed steps with one unfinished step between them. Open `Mina`, choose `Utforska i egen takt`, then select `Avmarkera`. `trainingUnmark=pending` keeps the previous progress visible while the operation is pending and then confirms; `trainingUnmark=failed|unknown` keeps progress and shows one retry state without a success message. The confirmed fixture removes only the chosen step, leaving `Vila nära` checked. These fixtures exercise the production screen with synthetic callbacks; they do not validate Supabase/RLS or native accessibility. Evidence and the §14 delta are in `docs/design/evidence/vision-rev02/ux-fix-2026-10-15/training-unmark/`.

## UX-FIX 2026-10-15 — Knowledge checklist cache

The Knowledge review fixture exposes `window.__know02UnmountRoute`, `__know02RemountRoute` and `__know02ChangeScope` for a manual warm-return/scope check. Set `window.__know02ReadDelayMs` before opening a previously unseen phase to inspect its honest loading state. `?state=detail-newer` returns a newer synthetic progress row from the template-detail read than from its overview read, exposing summary/detail reconciliation. The fixture counts reads in `__know02ChecklistReads`; expected behavior is three overview reads on cold entry, three more on first phase open, none when reopening that phase or remounting within the same scope, and three fresh reads after changing the synthetic account/dog scope. Captures and §14 delta notes are in `docs/design/evidence/vision-rev02/ux-fix-2026-10-15/knowledge-cache/`. The fixture uses synthetic review content and does not verify live Supabase, native accessibility, or persistent cache behavior.

## FLOW-HOME-CHECKLIST-01

`TASSLA_UI_CHROMIUM` can point to Playwright Chromium on Windows or another host without `/usr/bin/chromium`; when unset, the verifier uses the documented Linux path. Run the public and review bundles separately with `TASSLA_UI_SCOPE=home`, `TASSLA_UI_BASE_URL` set to the served bundle, and `TASSLA_UI_EVIDENCE` set to the matching evidence folder. The checklist cases cover 0/1/5/7 rows, 375/430 px, 375×667, loading/error, return from a lower training row with confirmed count and preserved scroll position, leave/reopen at the top, and dog-scope invalidation/reopen at the top (`checklistScopeReset=true`). All data is synthetic; browser rendering does not verify live RLS, native VoiceOver/Dynamic Type, or a physical device.

### A02 — rutinpunkternas valbara ikoner

`verify-checklist-icons.py` använder den aktuella Checklistan och syntetiska rutinmallar. Den provar långtryck till rätt rutinpunkt, alla 20 tillgängligt namngivna 44×44-ikoner vid 375×844, 430×844 och 375×667, sparat val/readback, skapande av en rutin med vald ikon, oförändrad status på dagens frysta checklistrad samt båda ikonknapparnas separata bekräftelsetexter och bekräftade/avbrutna handlingar. Kör public och review var för sig:

```sh
TASSLA_UI_REVIEW=false TASSLA_UI_TOOLS=/tmp/tassla-ui-tools TASSLA_UI_OUTPUT=/tmp/tassla-preview/a02/public node tools/visual-check/build.cjs
python -m http.server 4173 --bind 127.0.0.1 --directory /tmp/tassla-preview/a02/public
TASSLA_UI_BASE_URL=http://127.0.0.1:4173 TASSLA_UI_EVIDENCE=docs/design/evidence/flow-home-checklist-filters-2026-10-20/a02/public python tools/visual-check/verify-checklist-icons.py
```

Bygg review separat i `/tmp/tassla-preview/a02/review`, servera den på en annan port och kör samma verifierare med `TASSLA_UI_REVIEW=true` och evidenskatalogen `.../a02/review`. Bilderna visar syntetiskt React Native Web; de bekräftar inte native Alert/VoiceOver/gestures, Supabase/RLS, migrationsutrullning eller TestFlight. Den framåtriktade SQL-migrationen körs inte av denna kontroll.

### A04 — rutinändringar som misslyckas, är okända eller har konflikt

`verify-routine-save-recovery.py` öppnar Checklistor och redigerar en syntetisk rutin med både ändrad text och ikon. `routineMutation=failed` kontrollerar att utkastet behålls och att ägaren kan trycka Spara igen; `unknown` kontrollerar låst utkast och exakt retry; `conflict` kontrollerar read-only-utkast, uttrycklig ersättning med senaste revisionen och att en ny redigering efter ersättningen kan sparas. Public och review körs separat vid 375 och 430 px. Resultat och skärmbilder skrivs till `docs/design/evidence/flow-home-checklist-filters-2026-10-20/a04/{public,review}/`.

```sh
TASSLA_UI_REVIEW=false TASSLA_UI_TOOLS=/tmp/tassla-ui-tools TASSLA_UI_OUTPUT=/tmp/tassla-preview/a04/public node tools/visual-check/build.cjs
python -m http.server 4193 --bind 127.0.0.1 --directory /tmp/tassla-preview/a04/public
TASSLA_UI_BASE_URL=http://127.0.0.1:4193 TASSLA_UI_REVIEW=false TASSLA_UI_EVIDENCE=docs/design/evidence/flow-home-checklist-filters-2026-10-20/a04/public python tools/visual-check/verify-routine-save-recovery.py
```

Bygg review i `/tmp/tassla-preview/a04/review`, servera på port 4194 och kör verifieraren med `TASSLA_UI_REVIEW=true`, motsvarande bas-URL och `.../a04/review` som evidenskatalog. Båda lägena använder syntetiska callbacks; de bekräftar inte live Supabase/RLS, applicerad migration, äldre klienters runtime, native VoiceOver/Dynamic Type eller TestFlight.

### A03 — Checklistans fyra filter och källresor

`verify-checklist-filters.py` renderar produktionsskärmarna från `vision-r02-home-panels-app.tsx`. Public visar tomläget med lokal syntetisk data; review injicerar tydligt märkt syntetiskt innehåll för filter, kommande rutin/hälsoplan och historiskt träningssteg. Verifieraren täcker fyra filter i 375/430 pt-bredder, 44×44-mål, horisontell overflow, Kommande loading/empty/partial/error, historisk och planerad read-only-semantik samt öppning/retur från exakt källa. Review provar även layout i ett kompakt fönster. Kör public och review som separata byggen:

```sh
TASSLA_UI_REVIEW=false TASSLA_UI_ENTRY=tools/visual-check/vision-r02-home-panels-app.tsx TASSLA_UI_TOOLS=/tmp/tassla-ui-tools TASSLA_UI_OUTPUT=/tmp/tassla-preview/a03/public node tools/visual-check/build.cjs
python -m http.server 45674 --bind 127.0.0.1 --directory /tmp/tassla-preview/a03/public
TASSLA_UI_REVIEW=false TASSLA_UI_BASE_URL=http://127.0.0.1:45674 TASSLA_UI_EVIDENCE=docs/design/evidence/flow-home-checklist-filters-2026-10-20/a03/public python tools/visual-check/verify-checklist-filters.py
```

```sh
TASSLA_UI_REVIEW=true TASSLA_UI_ENTRY=tools/visual-check/vision-r02-home-panels-app.tsx TASSLA_UI_TOOLS=/tmp/tassla-ui-tools TASSLA_UI_OUTPUT=/tmp/tassla-preview/a03/review node tools/visual-check/build.cjs
python -m http.server 45673 --bind 127.0.0.1 --directory /tmp/tassla-preview/a03/review
TASSLA_UI_REVIEW=true TASSLA_UI_BASE_URL=http://127.0.0.1:45673 TASSLA_UI_EVIDENCE=docs/design/evidence/flow-home-checklist-filters-2026-10-20/a03/review python tools/visual-check/verify-checklist-filters.py
```

Välj andra lediga loopback-portar om dessa är upptagna. Resultat och skärmbilder sparas i `docs/design/evidence/flow-home-checklist-filters-2026-10-20/a03/{public,review}/`. Körningen gav 10/10 public och 19/19 review-kontroller. Detta är avgränsad syntetisk RN Web-verifiering, inte full §14-granskning, oberoende QA/Reviewer, live Supabase/RLS, migrations-/äldre-klientruntime, native VoiceOver/Dynamic Type, fysiska gester eller TestFlight.

## FLOW-TRAINING-01 — aktuell Panel 6-render och träningsprogression

Bygg `tools/visual-check/app.tsx` separat för public/review och servera respektive output. Kör `tools/visual-check/verify-flow-training.py` med `TASSLA_UI_BASE_URL`, `TASSLA_UI_REVIEW` och `TASSLA_UI_EVIDENCE`. Syntetiska fixture-program märks i visningsläget; inga konton eller backenddata läses.

Verifieraren täcker 375×844, 430×844, 375×667, två olika 4:3 standardbilder, fortsättkort, alla tre tabbar, exakt öppnad övning, okänd ålder med sparad progress, ingen matchande rekommendation med väg till Alla övningar, pausad äldre version, läsfel med fungerande retry, slutfört program, lång svensk text utan horisontell overflow. Bevisen sparas i `docs/design/evidence/flow-training-01/{public,review}/`. RN Web täcker inte native VoiceOver/Dynamic Type, live content/RLS eller iOS-buildens native beteende.

`TRAINING-PROGRESSION-01` utökar samma verifierare. Den provar en aktiv träningsresa med exakt ett aktivt steg, separata aktivitetsmarkeringar, pass och ägarbekräftade delmål, uttryckligt nästa/back/paus/underhåll, slutsteg, okänd skrivstatus med samma operation-ID, Hemmets versionsexakta fortsättning, saknad källa utan instruktioner och läsfel utan bekräftade mått. Public- och review-bundlar använder lokala syntetiska callbacks; de läser eller skriver inte Supabase. Review-harnessen stänger bara av skärmens review-skydd för dessa isolerade `progression=`-scenarier så att den lokala UI-resan kan provas; övriga review-fixtures behåller sitt skydd mot mutationsknappar.

Spara resultat och skärmbilder under `docs/design/evidence/training-progression-mvp/{public,review}/`. Detta är RN Web med lokala fixtures, inte native VoiceOver/Dynamic Type, riktig Supabase/RLS, JWT, iOS-bygge eller TestFlight.

## UI-R02-01B — kompakt profil och säkert avslut

Samma verkliga `ProfileScreen` och `EditDogProfileScreen` renderas i public/review. Harnessen mäter fält före valfri kennelinformation vid 375×667, 375×844 och 430×844; provar aktiv hundrad, gemensam hundväljarsheet och hundval, scope-bundet utkast, enda informationsingång, kollapsat kennelvärde, explicit öppning, kennelns fel/retry. Reviewbanner står utanför appens viewport och syntetiska hund-/kenneldata används. Resultat/skärmbilder sparas i `docs/design/evidence/vision-rev02/ui-r02-01b-profile-density/{public,review}/`.

Bygg separata public/review-bundlar:

```sh
TASSLA_UI_ENTRY=tools/visual-check/vision-r02-home-panels-app.tsx TASSLA_UI_TOOLS=/tmp/tassla-ui-tools TASSLA_UI_OUTPUT=/tmp/tassla-preview/profile-density/public TASSLA_UI_REVIEW=false node tools/visual-check/build.cjs
TASSLA_UI_ENTRY=tools/visual-check/vision-r02-home-panels-app.tsx TASSLA_UI_TOOLS=/tmp/tassla-ui-tools TASSLA_UI_OUTPUT=/tmp/tassla-preview/profile-density/review TASSLA_UI_REVIEW=true node tools/visual-check/build.cjs
```

Servera dem på två lediga localhost-portar och kör samma verifierare var för sig:

```sh
TASSLA_UI_PANEL=profile-density TASSLA_UI_REVIEW=false TASSLA_UI_BASE_URL=http://127.0.0.1:5291 TASSLA_UI_EVIDENCE=docs/design/evidence/vision-rev02/ui-r02-01b-profile-density/public python tools/visual-check/verify-vision-r02-home-panels.py
TASSLA_UI_PANEL=profile-density TASSLA_UI_REVIEW=true TASSLA_UI_BASE_URL=http://127.0.0.1:5292 TASSLA_UI_EVIDENCE=docs/design/evidence/vision-rev02/ui-r02-01b-profile-density/review python tools/visual-check/verify-vision-r02-home-panels.py
```

Detta är lokal RN Web-/syntetisk QA, inte native iOS, verklig SecureStore, live Supabase/RLS, fysisk VoiceOver/Dynamic Type eller oberoende QA-bevis. Profil är en stödyta utan egen rev02-panel; screenshoten stänger inte visuell acceptans för en panel.

## Jämförelsebild mot referenspanel (design-rules §14 punkt 16)

`compare_panel.py` klipper en panel ur `vision_rev02` och lägger den bredvid en eller flera skärmdumpar i samma bredd, så att storlekar och innehållstäthet går att jämföra. Den behöver bara Pillow (redan tillgängligt i denna körmiljö; eventuell installation följer repots dependency-policy), gör inga nätverks- eller API-anrop och bedömer ingenting själv.

```sh
python tools/visual-check/compare_panel.py --list
python tools/visual-check/compare_panel.py --panel 7 --render docs/design/evidence/article-card-render-fix-2026-10-25/library-Nemo-375.png
python tools/visual-check/compare_panel.py --panel 1 --render före.png --render efter.png --label före --label efter
python tools/visual-check/compare_panel.py --panel 1 --render home-default-375.png --trim-top 32
python tools/visual-check/compare_panel.py --dump-panels docs/design/reference-panels
```

Panelnumren följer läsordning (övre raden 1–4, nedre 5–8) och motsvarar `docs/design/vision-rev02-screen-contracts.md`. Bilden sparas bredvid första renderingen som `compare-panel<N>-<namn>.png`, eller där `--out` pekar. Rosa linjer markerar var 10:e procent av respektive bilds höjd.

Begränsningar: referensen har statusfält och telefonram, renderingen har inte det, så jämför ordning, proportioner och täthet och inte exakta pixlar. Jämför mot en 375-rendering (1:1); en 430-rendering skalas ner och ser därför mindre ut. `--trim-top 32` kan ta bort en 32 px reviewbanner om inbilden har en sådan; använd inte trim på en bild utan banner. Beskärningen är uppmätt på `vision_rev02.jpg` (1214×1295) och skalas om för en annan upplösning; ange `--box x0,y0,x1,y1` om arket har andra proportioner.

Standardreferensen är `vision_rev02.jpg` (PNG används bara om JPG saknas); `--ref` väljer ett annat ark. Ogiltig bredd, trimning och beskärning avvisas. `--out` får inte skriva över referensen eller en rendering.

Bilden är underlag till agenten `ui_critic` och till QA/reviewer. Den ersätter inte checklistan i §14 och ger inget visuellt godkännande.

## UI-MODAL-CENTER-01 — centrerade modaler

`verify-flow-modals.py` mäter produktionskomponenter i RN Web vid 320/375/430/768 px. Den täcker planerad hälsas inforuta, datumväljare, formulär och nästlad påminnelsetid, Loggs "Lägg till händelse", hälsohistorik, notisinställningar, fasta footers och backdrop-stängning. Den korta viewporten mäter responsivitet för planerad-hälsa-formuläret. `?screen=action-menu-contract` är en dev-fixture som räknar Edit/Delete/close-callbacks. Komponentgalleriet används endast för isolerade Dialog/BottomSheet/ActionMenu-prov. Galleriet är en utvecklingsvy och dess skelettplatshållare är inte produktdesign. Bilder från riktiga skärmar och testfixturer namnges separat i `docs/design/evidence/ui-modal-center-01/`.

```sh
TASSLA_UI_REVIEW=false TASSLA_UI_TOOLS=/tmp/tassla-ui-tools TASSLA_UI_OUTPUT=/tmp/tassla-preview/modal/public node tools/visual-check/build.cjs
python -m http.server 4382 --bind 127.0.0.1 --directory /tmp/tassla-preview/modal/public
TASSLA_UI_BASE_URL=http://127.0.0.1:4382/ TASSLA_UI_EVIDENCE=docs/design/evidence/ui-modal-center-01 python -X utf8 tools/visual-check/verify-flow-modals.py
```

Checklistans redigerarvy använder en separat KNOW-02-fixture för de 20 egna ikonvalen. Den äldre verifieraren kan sparas in i taskens evidensmapp:

```sh
TASSLA_UI_ENTRY=tools/visual-check/know02-app.tsx TASSLA_UI_REVIEW=true TASSLA_UI_TOOLS=/tmp/tassla-ui-tools TASSLA_UI_OUTPUT=/tmp/tassla-preview/modal/knowledge node tools/visual-check/build.cjs
python -m http.server 4383 --bind 127.0.0.1 --directory /tmp/tassla-preview/modal/knowledge
TASSLA_UI_BASE_URL=http://127.0.0.1:4383/ TASSLA_UI_EVIDENCE=docs/design/evidence/ui-modal-center-01/checklist-icons python -X utf8 tools/visual-check/verify-checklist-custom-icons.py
```

Detta är webbrendering med syntetiska fixtures. Den kan inte intyga iOS/Android-native overlay, verkligt software keyboard, safe-area-insets, VoiceOver/TalkBack, Dynamic Type eller TestFlight. Ett 375×667-fönster är ett responsivitetstest, inte native-keyboardtest.

## TRAINING-TIMELINE-01 — journey history and step previews

`verify-flow-training.py` renders the production `PublishedTrainingScreen` with synthetic data. `?screen=training&trainingScenario=timeline&progression=timeline` seeds a confirmed past milestone, an active exercise, and a future step with stale legacy activity so its main status and separate activity label can be checked together. It verifies the 112 pt dog banner, milestone date, active-step uniqueness, read-only historic/future previews, zero progression mutations from future previews, target size, 375/430 pt widths, short viewport. This is a development-only fixture, not an app route or production data.

```sh
TASSLA_UI_REVIEW=false TASSLA_UI_TOOLS=/tmp/tassla-ui-tools TASSLA_UI_OUTPUT=/tmp/tassla-preview/training-timeline node tools/visual-check/build.cjs
python -m http.server 4384 --bind 127.0.0.1 --directory /tmp/tassla-preview/training-timeline
TASSLA_UI_BASE_URL=http://127.0.0.1:4384/ TASSLA_UI_EVIDENCE=docs/design/evidence/training-timeline-01 python -X utf8 tools/visual-check/verify-flow-training.py
```
