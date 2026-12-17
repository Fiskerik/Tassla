# INSIGHTS-UX-REVAMP-01

Bas `c80564341f805b51245353fea04511840c0b312d` på `codex/tassla-daily-ux`. Ägaren beställde den föreslagna omarbetningen av Insikter. Risk M. Samma befintliga ägar- och hundbundna läsning från Logga, tillgång till händelser och tillbaka till samma dag. Ingen ny datainsamling, export, medicinsk tolkning eller ändrad beräkning på servern.

## Acceptans

- Behåll Idag, Vecka, Månad och Sedan första loggen. Visa datumspann och var aktuella registreringar tar slut. Den första blickpunkten är en kort observation om valda perioden. Vecka och Månad kan lyfta antal faktiskt registrerade dagar med positiva värden från giltiga dagshinkar när minst tre dagar styrker det. Månadshinkad historik får inga observationer om antal dagar. Gles data får en kort faktisk sammanfattning och en väg tillbaka till Logga. Period med noll för de visade typerna är skild från laddning, fel och begränsad händelseläsning.
- Visa ett diagram i taget, valt med **Kiss & bajs** eller **Sömn**. Promenader är en separat händelsetyp och ingår inte i diagrammet. Etiketter och antal är tillgängliga utan färg. Sömn visar enbart registreringar. En knapp vid diagrammet öppnar händelser som motsvarar vald kategori. En olycka matchar med samma klassificering som RPC:n. En oklassificerad olycka visas separat från kiss-/bajssiffrorna. Alla händelser i perioden är nåbara, med verklig sidning, fel och återförsök. Eventdetail öppnar ordinarie händelse i Logga. Navigationsknappen bevarar tidigare dag och fungerar från Hundprofil enligt tidigare regel.
- RN Web vid 390 × 844 i 2× med normal text. Jämför panel 8, före och efter. Verifiera båda kategorier, dagretur, tomt, gles logg, fel, mer historik och källförankrad observation. Kör `pnpm check` och `git diff --check`. Native och live-RLS är separata prov.

Skrivvägar för skrivägaren är `src/features/puppy-log/InsightsScreen.tsx`, `src/features/puppy-log/insights-model.ts`, `src/features/puppy-log/insights-events.ts`, `tests/insights-model.test.mjs`, `tests/insights-events.test.mjs`, `tools/visual-check/app.tsx`, `tools/visual-check/verify-insights-events.py`, `tools/visual-check/verify-insights-revamp.py`, `tools/visual-check/verify-vision-r02-home-panels.py` och `src/features/puppy-log/README.md` där nödvändigt. Koordinatorn skriver plan, bevis och panelkontrakt. Skrivägare tilldelas efter Critic och UI Critic BRIEF. QA och Reviewer är oberoende.

## Visuell brief

UI Critic öppnade panel 8 och tidigare RN Web-render vid 390 × 844 i 2×. En varm observationsyta ersätter fyra antalsrutor som tidigare konkurrerade om uppmärksamheten. Antalen hör till diagrammets legend. Ett ämne i taget och en tydlig väg till registreringarna förkortar den första vyn. Använd panelens gröna Kiss och bruna Bajs och behåll textetiketter. Den nya renderingen måste visa både flera registreringsdagar och glest underlag. Sömn visar händelseantal enligt nuvarande datakontrakt. Critic gav PROCEED med de avgränsningar om etiketter, klassificering och dagshinkar som nu ingår i acceptansen.

## Bildens SDK-varning

App Store Connect anger lyckad leverans av build 83 och ett kommande uppladdningskrav från april 2027. De två Codemagic-flödena anger Xcode 26.6. Maskintypen `mac_mini_m2` har Xcode 27.2 tillgängligt. [Apples uppladdningskrav](https://developer.apple.com/app-store/submitting/) · [Codemagics Xcode 27.2-miljö](https://docs.codemagic.io/specs-macos/xcode-27-2/)

Tassla har Expo 57.0.26, som passerar Expos krav på minst 57.0.23 för opt-in. Den minsta stödda ändringen är att lägga till `expo-build-properties`, slå på `ios.enableSceneSupport` och uppdatera Codemagic till Xcode 27.2. Projektets beroenderegel kräver godkännande för paketet. Verifiera sedan den genererade scenmanifesten och en signerad build med kallstart och återkomst från inloggning på iOS. [Expos guide för scene-stöd på SDK 57](https://github.com/expo/fyi/blob/main/ios-scene-lifecycle.md#staying-on-sdk-57-with-xcode-27)

## Bildbevis

Visuell REVIEW vid 390 × 844 i 2× såg inga blockerande avvikelser i vecka, vald sömnvy eller tom period. Observation, diagram och nästa handling ryms i första vyn. Diagramkortet är cirka 275 pt och diagramvärdena går att skanna. De gröna och bruna staplarna motsvarar sina etiketter. Sömndata avser registreringar. [Bildserie](../../design/evidence/insights-ux-revamp-01/README.md)

## Lokal verifiering

- `pnpm check` passerade med 939 tester. `git diff --check` passerade. `node --test tests/insights-model.test.mjs tests/insights-events.test.mjs tests/log-insights-route.test.mjs tests/profile-insights-route.test.mjs` gav 16/16.
- `python -u -X utf8 tools/visual-check/verify-insights-revamp.py` passerade med RN Web 390 × 844 och 375 × 844 i Chrome. Den tidigare `verify-insights-events.py` passerade också, med exakt äldre händelse efter 45 rader och kort yta 375 × 667. Separat browserprov verifierade återgång till föregående datum och noll skrivningar, exakt händelse till befintlig editor och återförsök från Hundprofil. Efter QA:s visuella anmärkning flyttades olycksnotisen in i diagramkortet. Slutlig oberoende QA gav PASS med de omrenderade bilderna.
- Native VoiceOver, fysisk iPhone, verklig Supabase/RLS och en signerad build är separata prov. SDK-utredningen påverkade ingen byggkonfiguration.

## Avgränsning av den lokala ändringen

Produktändringen omfattar `InsightsScreen.tsx`, `insights-model.ts`, `insights-events.ts` och modulens `README.md`. Testpaketet omfattar de två `insights-*.test.mjs`-filerna för modell och händelser samt `tools/visual-check/app.tsx`, `verify-insights-events.py` och `verify-insights-revamp.py`. Koordinatorns underlag finns i denna plan, uppgiftskön, skärmkontraktet, beslutsloggen, teknikrapporten och den länkade evidenskatalogen. Fem befintliga lokala ändringar i `AGENTS.md`, `.agents/skills/` och `.codex/agents/` följde med arbetsytan från start. De ligger utanför detta paket och har inte redigerats eller lagts i Git-index.

Slutcheckpoint 2026-12-06. Oberoende Reviewer gav PASS för det avgränsade paketet. Återgång till föregående loggdatum med noll skrivningar ingår nu också i den återkörbara browserverifieraren. Syntetisk verifiering är klar lokalt. SDK-byte är en separat ändring med öppet beroendebeslut.

Efter checkpointen godkände ägaren beroendet och Xcode-bytet. [Aktuell byggstatus](IOS-XCODE27-01.md)
