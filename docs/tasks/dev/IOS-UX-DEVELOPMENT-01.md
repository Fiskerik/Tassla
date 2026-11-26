# IOS-UX-DEVELOPMENT-01 — luftig Utveckling

Plan v1, 2026-11-24. Bas `d122622645eefb3f4c44ce488afea7105624d878`. Erik beställde ett visuellt omtag av Utveckling med mindre text. Han pekade ut åldersblocket under bilden och bad att fasvalen skulle ligga bakom en öppningskontroll. Förebilden från telefon visar att **6 år · Vuxen** upprepas. Risk L för lokal presentation och öppningsstatus. Utveckling behåller sin ingång, publiceringsgräns, källor, profil-/kontoscope och länkar till befintliga guider.

## Gällande design och ändring

- Ålder och fas visas tillsammans en gång i en läsbar etikett vid bildens nederkant. Fotot och det mjuka bildformatet behålls. Bilden förblir en generisk dekorativ bild. Vuxenläget får en statisk etikett över bilden utan ett separat åldersblock eller tidslinje.
- Valp och unghund har en rak tunn linje direkt efter bilden utan vit kortruta. Ägarens beslut om rak linje och åldersetikett med cirka 80 procent opak bakgrund hämtas från `4bf41c7` och ersätter den äldre bågen i skärmkontraktet. Ålder, fasgränser och grön förfluten kalenderålder härleds som förut. Etikettens befintliga visa/dölj med återställning via markören och minst 44 pt träffyta bevaras. För fotoöverläggets text krävs minst 4,5:1 även över ljusaste bakgrund. Ogiltigt, framtida och saknat datum får ett kort neutralt besked och inga åldersmarkörer.
- Ta bort dubblerande `DU ÄR HÄR`, teknisk åldersrubrik, upprepad ålder och läsräknare. Sätt **Läs vidare** före den valfria fasdelen. Rekommenderade guider ligger som en sammanhållen lista med en tryckbar rad per faktisk guide. Långa titlar får plats och befintligt urval och innehåll används.
- **Förslag för fasen** är en tydligt namngiven, stängd öppningsrad som standard. Först när den öppnas visas fasvalen **Utifrån ålder**, **Före hemkomst** och **Första dagarna**. Stängt läge har varken filter, låtsasråd eller tomförklaring. Öppet läge behåller samtliga verkliga fasrader, märkning, källa, tomt/laddar/fel och återförsök. En guide och fasdelen kan fortfarande fungera när den andra har läsfel.
- Skydda foto, svenska faktatexter, källa, content release, router och läsadapter samt övriga skärmar. Inga dependencies eller datakällor tillkommer.

## Skrivvägar och granskning

Implementer äger produkt och test i `src/features/home/DevelopmentScreen.tsx`, `src/theme/tokens.ts`, `src/theme/README.md`, `src/features/home/README.md`, `tests/development-screen-model.test.mjs`, `tools/visual-check/verify-development-content.py`, `tools/visual-check/verify-vision-r02-home-panels.py` och `tools/visual-check/vision-r02-home-panels-app.tsx` (syntetiskt sent åldersprov efter QA). Koordinatorn äger denna plan, `docs/design/vision-rev02-screen-contracts.md`, `docs/tasks/dev/queue.json`, `docs/decisions/MASTER-LOG.md` och verifieringsbilder `docs/design/evidence/ios-ux-development-01/before-adult.png`, `after-adult.png`, `after-puppy.png`, `after-expanded.png`, `comparison.png`. Tidigare Logg-arbete och andra redan ändrade filer ingår utanför denna uppgift. Critic och Architect för plan/kö, UI Critic före och efter, därefter självständig QA och Reviewer.

## Acceptans

| Scenario | Förväntat bevis |
|---|---|
| Vuxen med samma foto som telefonexemplet, provad med syntetisk profil | En ålder och en fas i etiketten på fotot. Inget stort block under fotot, ingen ungdjurstidslinje, innehållet börjar direkt efter. |
| Valp och unghund | Rak kronologisk linje med rätt etikett, dot och legend. 44 pt för att dölja och visa igen. Kontroll av tidiga och sena positioner, vuxen, okänt och datumfel. |
| Guider och faser | Läs vidare före fasvalen, inga synliga fasval före öppning. Öppna, välj alla tre sammanhang, se giltig källa/märkning, behåll laddning, tomt, fel och retry. Tryck öppnar rätt guiderevision och återgår. |
| Render | Jämför före och efter samt rev02 med ägarens avsiktliga avvikelse. Prova 320, 375, 430 pt, 375 × 667 och 140 procent textproxy. Porträttfokus, långa texter, scroll och träffytor provas. Native och live står separat. |
| Teknisk | Riktad lokal RN Web och Node, `pnpm check`, `git diff --check` och kövalidering. |

## Checkpoint

Syntetiska provbilder sparas i repot. Eriks fotounderlag används för att förstå uppgiften. Nästa steg är plan- och bildgranskning.

UI Critic öppnade valpens förebild och identifierade fem prioriteringar. Samla ålder och fas vid fotot, ta bort den separata åldersytan, håll fasfiltren stängda som standard, gör läsningen synlig tidigare och behåll fotots motiv och beskärning. Visuell granskning av vuxenläget använder ett separat syntetiskt förebevis. [Vuxen före](../../design/evidence/ios-ux-development-01/before-adult.png)

Critic v1 PROCEED genom reservagent när ordinarie modell nådde användningsgränsen. Architect v1 APPROVE. Öppningsraden har text, minst 44 pt och explicit öppet eller stängt tillgänglighetstillstånd. Publicerade källor och märkning följer råden.

Implementeraren sparade produkt och verifierare. Koordinatorn tog över sista verifieringskorrigeringen efter modellens användningsgräns. Layoutkontrollen använder Playwrights uppmätta positioner som booleskt testresultat.

Oberoende QA upptäckte att tidslinjemarkören beräknades från en bredare yta än spåret. Koordinatorn korrigerade spårets och markörens gemensamma koordinater. Vid syntetisk ålder 715 dagar ligger markeringscentrum vid fyllningens slut vid 375 och 430 pt. Hela tryckytan på minst 44 × 44 pt ryms i tidslinjen och återöppnar åldersetiketten med ett klick.

### Designkontroll §14

| Punkter | Bedömning |
|---|---|
| 1–2 | Ja. Läsningen har förtur. Guider och öppnade fasval behåller enhetliga radformat och visar vilket sammanhang som är valt. |
| 3–4 | Ej tillämpligt. Utveckling saknar raderingsflöde och ändrar inga Hem-rader. |
| 5–8 | Ja i RN Web. Avstånd, proportioner, färgtokens, ikonfamilj och kontrast för den mörka fotoetiketten är kontrollerade. |
| 9–10 | Ja. Pil öppnar guiden eller fäller ut fasval enligt radens text. Fotoetiketten ger ålder och fas i en rad. |
| 11 | Ej tillämpligt. Ytan har inga uppmuntrans- eller statusbanners. |
| 12–13 | Ja. Vardaglig copy, foto med bevarat fokus och väg till läsning direkt efter åldersinformationen. |
| 14 | Ja i RN Web. Katalogen visar färdig, laddande, tom och fel med separat möjlighet till återförsök. Sparande är ej tillämpligt. |
| 15 | Ja för RN Webs träffytor, semantik och textprov. VoiceOver och Dynamic Type i native är NOT TESTABLE lokalt. |
| 16 | Ja mot uppgiftens ägarreviderade kontrakt i granskad del. Komposition och innehållstäthet ändras enligt omtaget. Färger, typografi, komponentformer och bildspråk har jämförts separat. Full bildlikhet med den äldre panellayouten ingår utanför uppgiften. |
| 17–18 | Ja i lokal fixture. Hem leder till rätt utvecklingsruta, guiden återvänder till Utveckling, längder och hundnamn fungerar i provade fall och fotot används för stämning. |

UI Critic såg [jämförelsen med panel 2](../../design/evidence/ios-ux-development-01/comparison.png), vuxenläget och 320 pt med 140 procent text. [Vuxen efter](../../design/evidence/ios-ux-development-01/after-adult.png) visar hur läsningen börjar direkt efter bilden. Ytterligare syntetiska prov visar exakt **6 år · Vuxen** och tre fungerande guider vid 375 pt respektive 320 pt och 140 procent text. Såväl native prov som faktisk publicerad data hålls öppna separat.

Slutkörning 2026-11-24. `pnpm check` 932/932, RN Web review 72/72, RN Web public 64/64 och oberoende katalogkontroller 9/9. Källor, tre fasval och rätt artikelrevision provades i syntetisk data genom den befintliga adaptern. Vid 320 × 667 med 140 procent text kan den sista guiden tryckas och fasvalen öppnas och väljas. Public content-guard och lokal iOS JavaScript-export passerade. UI Critic bekräftade efter omrendering att den rättade markören inte introducerade någon visuell avvikelse. Oberoende QA PASS för ändringsytan.

Oberoende Reviewer PASS efter att utvecklingsguiden konsoliderats. Faktisk route, dataavgränsning, importer och komponentprops bekräftades. Fotoetikettens kontrast mot ett helt vitt bakomliggande foto är cirka 5,63:1. Ändrade filer följer de deklarerade skrivvägarna. Rekommenderat nästa visuella omtag är Hem, med tydlig fas och en synlig vardagshandling, som separat uppgift. Native, live och fullständig panelacceptans står öppna.
