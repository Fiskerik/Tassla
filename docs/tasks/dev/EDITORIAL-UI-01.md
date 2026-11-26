# Tasslas nya visuella riktning

Bas `d122622645eefb3f4c44ce488afea7105624d878` med tidigare lokala UI-checkpoints. Ägaren beställde den visade träningsskissen och samma stil över appen. Skissens riktning styr den yta som arbetet ändrar. Befintliga användarresor, datakällor, ägargränser, skrivstatus, säkerhet och tillgänglighet gäller.

| Del | Mål och acceptans | Risk |
|---|---|---|
| EDITORIAL-TRAINING-01 | Träning öppnar med **Alla övningar** och **Min träning** under rubriken. Bildkortet visar nästa övning, **Fortsätt träna** och gula streck för bekräftade delmål. Två rekommendationer blir korta bildrader. Exakt steg, paus, läsfel och okänd sparstatus kontrolleras. Medföljande bilder provas efter laddning och vid bildfel. | M för omplacering av navigationsingångar. |
| EDITORIAL-APP-01 | Huvud- och detaljvyer får den gräddvita basen, mörkgröna rubrikerna, mjuka ytorna och den tydliga målstrukturen. Hem, Utveckling, Logg, Dagens framsteg, daglig Checklista, Kunskap och Insikter får visuell prioritering efter respektive uppgift. Stödvyer använder samma bas utan att formulärens befintliga uppgifter skyms. | L för presentation. |

## Skrivvägar och granskning

- Träning: `src/theme/editorial.ts`, `src/features/training/PublishedTrainingScreen.tsx`, `src/features/training/README.md`, `tests/training-overview.test.mjs`, `tools/visual-check/verify-training-continue-progress.py`, `tools/visual-check/verify-flow-training.py`, `tools/visual-check/verify-training-program-images.py` och `tools/visual-check/verify-vision-r02-home-panels.py` för ändrade visuella mätningar och ingångsetiketter.
- Koordinatorn äger planen, `docs/tasks/dev/queue.json`, `docs/design/vision-rev02-screen-contracts.md`, `docs/decisions/MASTER-LOG.md` och `docs/design/evidence/editorial-ui-01/training.png`.
- Appens skrivvägar: `src/theme/tokens.ts`, `src/theme/README.md`, `src/components/AppPrimitives.tsx`, `src/components/ui/AppBar.tsx`, `src/components/ui/BottomNav.tsx`, `src/components/ui/Button.tsx`, `src/components/ui/Card.tsx`, `src/components/ui/SectionHeader.tsx`, `src/features/home/HomeScreen.tsx`, `src/features/home/DailyProgressScreen.tsx`, `src/features/home/DevelopmentScreen.tsx`, `src/features/home/DailyChecklistScreen.tsx`, `src/features/puppy-log/LogScreen.tsx`, `src/features/puppy-log/InsightsScreen.tsx`, `src/features/knowledge/KnowledgeScreen.tsx`, `src/features/more/MoreScreen.tsx`, `tests/home-log-empty-feedback.test.mjs`, `tests/home-vision.test.mjs` och `tests/knowledge-search-screen.test.mjs` vid verifierad kontraktsförändring. Koordinatorn sparar efterbilder under `docs/design/evidence/editorial-ui-01/` och registrerar bevis i gemensamma taskdokument.

Appens två skrivdelar delar inga produkt- eller testfiler. Ändringen i gemensamma komponenter begränsas till former, kontrast, typografi och färg. Träning använder samma temavärden via `editorial.ts`. Appens dedikerade ändringar lyfter rekommendationen på Hem, datumvalet i Logg, läsningen i Kunskap och Utveckling samt de bekräftade resultaten i Framsteg. Checklistor och Insikter använder samma typografi och ytor för uppgifterna respektive periodunderlaget. Sök, filter, tid, radering, backflöden och skrivstatus behålls. Stödskärmar får samma rubriker, ytor och primära knappstil via delade komponenter. Ingen ny innehållslogik, funktion eller navigationsgren tillkommer.

UI Critic såg ägarens förebild. Nästa handling saknar visuell tyngd och fotoplatserna kan visas helt tomma. Träning får en egen fotoburen huvudhandling, lägre rekommendationsrader och tonade reservytor. Prov i 320/375/393/430, kort vy och förstoring samt riktad QA, oberoende review och `pnpm check`. Fysisk enhet, live-data och distribution redovisas separat.

Plan v1 fick Critic PROCEED och Architect APPROVE. Tema-API sparat med blob `89e59c3d88e52305bb5b04c61a2b9081dcbf3f30` före appanpassningen. Appdelen fick separat tekniskt APPROVE. UI Critic såg träningsskissen och sex före-renderar vid 393 × 852. Läsbar serif, ett tydligt visuellt ankare per skärm och första vardagshandlingen i bild prioriterades.

Ägaren visade sedan två förstoringar av Hem och Träning. Den kompakta varianten ska visa dagsuppgifter och hela träningshandlingen tidigt vid 320 × 667 och 140 % text. Hem visar hundens ålder, en kort faslänk och ett rekommendationskort med titel. Ingressen läses i guiden. Träning ger bild och displayrubriker mindre plats i kompakta lägen, med bibehållen systemtextskalning. Detta ersätter berörda presentationsmått, och befintliga vägar till hundbyte, utveckling, guide och övning ligger kvar.

Träningsdelens exklusiva testyta omfattar även `tests/training-screen-policy.test.mjs`, `tests/knowledge-training-empty-feedback.test.mjs` och `tests/ui-r02-04-panelhelhet.test.mjs` när befintliga källtester behöver följa de nya ingångarna. Efter överlämning uppdaterar koordinatorn endast Hem-delen av `tools/visual-check/verify-vision-r02-home-panels.py`.

Ägaren bad därefter om granskning av hela appen vid smal bredd och större text. Aktuellt scope omfattar också `Tabs.tsx`, `DogCard.tsx`, `PlannedHealthScreen.tsx`, `PassportScreen.tsx` och `FAQScreen.tsx`. Fyra filter på Checklista, Insikter och Hälsa och tre frågekategorier visas på flera rader när bredden är liten eller systemtexten förstoras. Appfält lämnar plats åt titeln, långa planrubriker bryts och passets förhandsvisning använder bredden för hunduppgifterna. Sök- och läsvägen i Kunskap ska visa första rekommendationens titel tidigare. Riktade befintliga källtester följer dessa små ändringar.

Senaste beslut för Träning placerar de två katalogvägarna under sidtiteln, före övningen. Delmål visas med en gul segmenterad markering när de är bekräftade. De rekommenderade raderna förenklas och minskar i normal höjd. Vid större text växer innehållet med bibehållen huvudhandling.

Tre äldre webbprov förstorade hela dokumentet. Koordinatorn ersatte den metoden med ett gemensamt textprov i `tools/visual-check/text_scale.py` och använder det i `verify-compact-layout.py`, `verify-flow-training.py`, `verify-checklist-toggle-affordance.py` och `verify-ui-r02-04.py`. Visningsytan och de dekorativa bilderna behåller sina mått i testet.

## Lokal verifiering

- [Byggda bilder och jämförelser](../../design/evidence/editorial-ui-01). Testdata är syntetiska. Spelrummet vid 320 × 667 har skrift förstärkt till 140 % i Chrome. En egen zoomversion finns inte i appen. Jämförelsen med godkänd skiss beaktar ägarens senare beslut om topplänkar och kompaktare ytor.
- 21 huvudsidor, detalj- och stödytestater renderades vid 393 × 852 samt 320 × 667 och 140 % text. Inga JavaScript-sidfel eller åtgärder utanför den horisontella vyn i detta urval. Hem visade de tre dagsuppgifterna, Kunskap hela guidetiteln, Checklista/Insikter/Hälsa alla filter och planerad hälsa hela första planens rubrik.
- `verify-compact-layout.py` provade båda kataloglänkarna, gula träningsknappen och ett av tre segment, första dagsuppgiften, bottenflikarnas etiketter, fyra filtergrupper, klick till Vikt och sparad planrubriks bredd. Det separata klickprovet kontrollerade exakt guide från Hem, snabblogg från historiken, återställd sökning och Mer → Hälsa → Vikt.
- Slutlig `pnpm check` passerade 933/933, `git diff --check` var grön och lokal public iOS JavaScript-export byggde 1 637 moduler. `verify-ui-r02-04.py` passerade 19/19 och `verify-flow-training.py` passerade 30/30 i review. Kunskapschecklistans särskilda prov med 140 % text behöll läsbara etiketter, tryckytor och möjlighet att markera och avmarkera.
- Träning provades vid 320/375/393/430 punkter, med 140 % text på de två korta ytorna. Bekräftad, aktiv, färdig, pausad, pågående, okänd, första start, ensam rekommendation och tomt läge samt kort layout ingick i progressprovet. Bildprovet kontrollerade två avkodade rekommendationer, deras exakta övningsbilder och avkodad översiktsbild. Vid simulerat bildfel visades reservytorna.
- QA och Reviewer gav avgränsat PASS för båda uppgifterna. Reviewer fann en motsägande tomtext när ett enda träningsprogram fanns. Fyndet åtgärdades och provades med en ensam rekommendation innan PASS. UI Critic såg slutrender och fann dubblerad Logga-rubrik i Insikter och avvikande planrubriker. Korrigerade omrenderingar visar en Insikter-rubrik och serif i Planerade hälsohändelser.

### Designkontroll §14 för det här ändringsomfånget

| Punkt | Status och bevis |
|---|---|
| 1–2 | Ja. Träning har en gul förstahandling och två likvärdiga katalogvägar. Dagliga uppgifter och huvudguide har egen tydlig plats. |
| 3 | Ja i berört urval. Radering har kvar avvikande färg och bekräftelseflöden, och ändrade träningsingångar bevarar reset-dialogen. |
| 4 | Ja. Hemmets rutinrader har en checkbox och en väg till fördjupning. |
| 5–6 | Ja för renderad layout. Sidmarginaler, rubriker och färger återanvänder delade tokens. Native safe area kräver separat verifiering. |
| 7–9 | Ja. Befintliga ikoner och färgroller används. I de granskade färgparen har gul knapptext 9,18:1, papper mot moss 10,24:1 och dämpad text mot duk 5,48:1. |
| 10–11 | Ja i provade tillstånd. Gul progress använder bekräftade delmål och tas bort under okänd ändring. |
| 12–13 | Ja i granskade vyer. Kortare text på Hem och i träningsöversikten, med hela artikeln och instruktionen i fördjupningen. |
| 14 | Ja för renderade träningslägen och bildreserv. Full tillståndsmatris för varje stödvy ingår inte i detta arbete. |
| 15 | Ja för provade tryckytor och webbläsarens textförstoring med reducerad rörelse. Native VoiceOver och Dynamic Type är NOT TESTABLE lokalt. |
| 16 | Se bedömningen nedan. |
| 17–18 | Ja för de provade resorna. Program-, filter- och bakåtknappar behåller sina destinationer. Hem visar hundnamn och ålder. Generiska bilder beskriver övning eller ämne. |

Visuell riktning och funktion är verifierade för det lokala urvalet. Faktisk publicerad träningsdata, native iPhone och distribution återstår separat.

| Del av punkt 16 | Resultat |
|---|---|
| Komposition | Ja. Topplänkar och nästa övning kan nås tidigt i [Träning](../../design/evidence/editorial-ui-01/training.png). Insikter har en skärmrubrik. |
| Färger | Ja. Papper, mossgrönt och gul handling knyter ihop [Hem](../../design/evidence/editorial-ui-01/home.png), Träning och Kunskap. |
| Typografi | Ja. Serif används för rubrikhierarkin, inklusive [planerad hälsa](../../design/evidence/editorial-ui-01/planned-320-text140.png). |
| Komponentformer | Ja. Sammanhållen, låg bildlista och rundade ytor. Filtren får flera rader på smal skärm. |
| Bildspråk | Ja. Godkänd hero-foto och ämnesbilder i Träning. [Reservläge](../../design/evidence/editorial-ui-01/training-photo-fallback.png) verifierades separat. |
| Innehållstäthet | Ja för ändringsomfånget. [Smal Träning](../../design/evidence/editorial-ui-01/training-320-text140.png) visar själva träningshandlingen och de båda katalogvägarna. |
