# IOS-UX-LOG-DATE-01 — datumet vid snabb loggning

Plan v3, 2026-11-24. Bas `d122622645eefb3f4c44ce488afea7105624d878`. Avgränsad ändring lokalt verifierad och slutgranskad. Erik har beställt genomförande enligt [iOS-granskningen](../../Tassla-iOS-UX-granskning-2026-11-24.md). Första avgränsade delen är att göra datumet före en registrering tydligt i Logg. Risk L eftersom befintlig navigations-, datum- och skrivsemantik bevaras.

## Uppgift och omfattning

Ägaren som tittar på en äldre dag ser att snabbvalen registrerar **idag** innan någon skrivning startar. Historikrubriken, **Fler** och **Lägg till händelse** förtydligar idag före öppning. Enskilda snabbval anger idag i hjälpmedelsnamnen och tilläggspanelens titel anger samma datumavsikt. En kort hjälptext om datumredigering visas först när en befintlig rad faktiskt går att redigera. Dagens vy behåller sin snabba ingång, sina typer, rättning och ångra.

Tilläggspanelen väljer typ för idag. Direkt efterhandsregistrering före första sparningen följs i `IOS-UX-LOG-BACKDATE-01` med datum och tid före skrivning, validering, avbryt utan skrivning och bekräftat resultat på rätt dag. Den separata kandidatgrenens ändring av nätåterhämtning verifieras för sig. Datumtolkning, omförsöksmodell, beroenden och produktionsmiljö ingår utanför denna avgränsning.

Underlag är [iOS-granskningen](../../Tassla-iOS-UX-granskning-2026-11-24.md), [panel 5](../../design/vision-rev02-screen-contracts.md#panel-5--logga), [designreglerna](../../design-rules.md), denna plan och befintlig Logg-kod. En implementerare skriver produkt, test och modulguide. Koordinatorn äger plan, verifieringsbilder och kö. Critic granskar planen. UI Critic bedömer bilder före och efter. QA och Reviewer granskar oberoende.

Skrivvägar för implementation:

- `src/features/puppy-log/LogScreen.tsx`
- `src/features/puppy-log/README.md`
- `tests/log-screen-policy.test.mjs`
- `tests/home-log-empty-feedback.test.mjs`
- `tests/toast-compact-policy.test.mjs`
- `tools/visual-check/verify-flow-log.py`

Koordinatorns skrivvägar är denna plan, `docs/tasks/dev/queue.json`, `docs/decisions/MASTER-LOG.md` och de utvalda bilderna `docs/design/evidence/ios-ux-log-date-01/before.png`, `after.png` och `comparison.png`.

## Acceptans

| Prov | Förväntat resultat |
|---|---|
| Idag, inklusive första logg | Ordinarie snabbval och tillgänglighetsnamn kvar. Kiss startar en registrering med ett tryck. Bekräftad rad och ångra fungerar som tidigare. |
| Äldre dag med och utan rader | Rubriken **Snabblogga idag** syns före snabbvalen. Datumhjälpen visas när en befintlig rad är redigerbar. Tom historikdag visar idagkontext. Snabbvalet anger idag i hjälpmedelsnamnet. Ett tryck på Kiss byter till idag och lägger där exakt en post via oförändrad skrivväg. |
| Fler och tilläggspanel | Båda ingångarna anger idag före öppning. Tilläggspanelens titel och hjälpmedelsnamnen i den anger idag. Öppna och stäng ger noll skrivningar. En redan sparad posts datum är redigerbart i befintlig editor. |
| Layout | Kontrollera 375 × 667, 375 × 844 och 140 % textproxy i RN Web. Jämför panel 5, dokumentera synliga avvikelser och bevara etablerad hierarki, kontrast och tryckytor. |
| Lokala kontroller | Riktat beteendeprov med syntetiska data, `pnpm check`, `git diff --check` och kövalidering. Tidigare Windows-fel ska redovisas om de kvarstår. Native och live markeras separat. |

## Checkpoint

Critic v1 PROCEED WITH CHANGES. V2 preciserar varje ingångs idagkontext, redigeringshjälp enbart vid redigerbar rad och egen uppgift för direkt efterhandsregistrering. UI Critic såg förebilden på 375 × 667. Gårdagens datum verkade omfatta snabbvalen. Rekommendationen var en tydlig rubrik, kort hjälptext utan informationskort och samma fixture före och efter. Typografi, komponentformer och bildspråk bedömdes visuellt matcha. Komposition, färgfördelning och täthet har befintliga skillnader, bland annat den avtalade snabbvalsgruppen.

Critic v2 PROCEED. Architect v2 APPROVE för lokal copy och hjälpmedelsnamn med samma skrivväg. Nästa steg är implementation och RN Web-verifiering.

För full lokal kontroll på Windows gör koordinatorn en separat testjustering i `tests/checklist-data.test.mjs`, `tests/knowledge-catalog-content.test.mjs` och `tests/knowledge-faq-content.test.mjs`. Syftet är att testernas oförändrade kontroller ska kunna köras med CRLF och giltiga sökvägar. Appens innehålls- och SQL-filer ingår utanför den justeringen.

Windows-checkpoint före Logg-diffen. Node skickar lokala sökvägar via `fileURLToPath` till Python. SQL-testets radgränser godtar både LF och CRLF och samma ikonlista jämförs. `pnpm check` på Windows gav 932 godkända, 0 fel. Produktacceptansen prövas i den efterföljande körningen.

V3 tillför en uttrycklig testväg efter att fullsviten hittade en assertion som sökte efter ett statiskt Fler-etikettvärde. Toasttestet ska fortsatt verifiera att bekräftelsen ligger efter huvudrutnätet och före Fler och dess utökade val, i båda datumlägen. Produktkoden och acceptanskriterierna är desamma som i v2.

Critic v3 PROCEED och Architect v3 APPROVE. Testet följer den stabila Fler-behållaren. Implementeringen är avgränsad till Loggskärmen, dess guide och deklarerade tester. Slutlig produktfil har blob `63d108f112643bdf63bac2a221e32aeb229cb963`.

## Lokala resultat

- `pnpm check` på Windows klarade app- och edge-typkontroll, lint och **932/932** Node-tester. Riktad körning gav **34/34**. Kövalidering och `git diff --check` passerade.
- `python tools/visual-check/verify-flow-log.py` gav **24 godkända kontroller, 0 sidfel** i public RN Web med syntetiska data. Äldre dag, tom historik, Fler och tilläggspanel med noll skrivningar provades. Ett Kiss-tryck skapade en syntetisk post idag och Ångra tog bort den. Verifieraren provar även 375 × 844, 375 × 667, 140 % text, kalenderns tillstånd och datumkontrollens träffyta.
- Public-innehållsgrinden och lokal iOS JavaScript-export med `node node_modules/expo/bin/cli export --platform ios --max-workers 2 --output-dir node_modules/.cache/tassla-ux-tools-20261124/ios-log-date` passerade med **1 637 moduler**. Signerad build, distribution och fysisk enhet har egen verifiering.
- Vid 375 × 667 har hela tilläggsknappen 32 px fri marginal i nedersta scrolläget vid standard och 140 % textproxy. Bildparet använder samma historiska dag och rad i båda fallen. UI Critic såg slutbilden och bedömde att datumavsikt, redigeringshjälp och nåbarhet inom ändringen är lösta. Befintlig datumtext ligger tätt mot kalenderikonen vid 140 %. Det kvarstår i den bredare tillgänglighetsöversynen. [Panel 5, före och efter](../../design/evidence/ios-ux-log-date-01/comparison.png)
- Oberoende QA gav PASS för v3:s avgränsade uppgift och bekräftade testportabiliteten. QA redovisade visuella FAIL för hel panel i samtliga sex jämförelsedimensioner. De skillnaderna fanns också i förebilden. Full panelacceptans är fortsatt öppen.
- Oberoende Reviewer gav PASS för fryst v3-diff och verifierade produktblob, oförändrad skrivväg, datumhjälpens villkor, relevant testtäckning och faktisk jämförelsebild.

## Designkontroll §14

Resultaten gäller Loggändringen och den jämförda fixturen med en händelse i går. Native och live är NOT TESTABLE i dessa prov.

| Punkt | Bedömning |
|---|---|
| 1 | Ja. Snabbvalen är en samlad vardagshandling, och en separat primär knapp öppnar fler typer. |
| 2 | Ja. Snabbvalen har jämställd storlek, vikt och form. |
| 3 | Ja för bekräftad ångra i provet. Radering provas separat i befintligt kontrakt. |
| 4 | Ej tillämpligt. Punkten gäller Hem. |
| 5 | Ja i RN Web. Full knapp och 32 px marginal ovanför bottenmenyn vid slutscroll. Native safe area är NOT TESTABLE. |
| 6 | Ja. Befintliga sektioner, snabbval, panel och tokens används. |
| 7 | Ja. Verifieraren ser samma kategorisymboler på snabbval och i historik. |
| 8 | Ja för de ändrade texterna. Kontrast beräknad från tokens är 5,75:1 för hjälprad på bakgrund och 6,55:1 för tilläggsknappens text. Full panel har befintliga färgskillnader. |
| 9 | Ja. Synlig etikett och hjälpmedelsnamn förmedlar dagens registrering. |
| 10 | Ja. Sparbekräftelse och ångra visas efter bekräftat syntetiskt resultat. |
| 11 | Ej tillämpligt för ny banner. Datumhjälpen ligger som vanlig text vid historiken. |
| 12 | Ja. Svensk vardagsformulering anger datum och handling. |
| 13 | Ja för ändringsytan. Snabbvalen ligger nära rubriken och vägledningen nära historiken. |
| 14 | Ja för ändringens vanliga och tomma historik, öppnad och stängd panel och bekräftat syntetiskt resultat. Kalenderprovet täcker laddning och läsfel. |
| 15 | Ja i lokala stickprov för åtkomstnamn, textproxy och träffytor. VoiceOver, faktisk Dynamic Type och reducerad rörelse på iPhone är NOT TESTABLE. |
| 16 | Ja inom ändringsytan för komposition, färg, typografi, form, objekt, täthet och bildspråk. För hela panelen kvarstår avvikelser i komposition, färg och täthet, inklusive den avtalade snabbvalsgruppen. |
| 17 | Ja i Loggprovet. Vald historikdag, dagens vy och tilläggspanel går att särskilja. |
| 18 | Ej tillämpligt. Referensens Logg-panel har inga hundporträtt eller hundnamn. |

## Överlämning

Ändrade produkt- och verifieringsvägar motsvarar v3. Windows-teständringarna är det separata delarbete som anges i checkpointen. Den tidigare iOS-översynen och den tidigare rapportanteckningen är separata redan påbörjade ändringar i arbetskopian. Nästa uppgift i Logg är `IOS-UX-LOG-BACKDATE-01`. Dygnsbyte, tidszon och osäkert serversvar behöver ingå i dess kontrakt för direkt efterhandsregistrering. Därefter följer första sessionen och de övriga resorna i iOS-granskningens ordning.
