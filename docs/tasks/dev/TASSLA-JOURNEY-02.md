# TASSLA-JOURNEY-02 · Personlig läsning från tre ingångar

Plan v1 · 14 december 2026 · Bas `7603c572bfa443227afd2174943d3f656db3d134`, pushad till `codex/astra-mods` före detta steg. Risk M. Erik beställde steg 2 enligt [GAP P0.2](../../Tassla-GAP-2026-12-14.md). Följ [MVP](../../mvp.md), [upplevelsekontrakt](../../MVP-EXPERIENCE-CONTRACT.md), [panel 1, 2 och 7](../../design/vision-rev02-screen-contracts.md), [Hem](../../plans/HOME-REV02-visual-ux-spec.md) och designregler §14. Bevara lokala ändringar från andra uppgifter.

## Mål och avgränsning

Samma relevanta läsning och kort motivering från Hem, Kunskap och Utveckling när texten passar i alla tre. Återanvänd befintlig läsare, navigation, datum, hund, rasfilter och publicerade versioner. Inget nytt råd, ingen antagen faktisk flytt, ingen ändring av träning, annonser, samtycke, hämtade fält, lagring, mätning, beroenden eller distribution. Interaktiva faslistor är separata från läsbara checklistor.

## Urval enligt Architect

Behåll befintlig behörighet vid `fetchKnowledgeContent`. Använd samma lokala dag som ProductWorkspace även vid nytt försök. Behåll utbud och ordning i hämtat bibliotek. Härled valfri lokal information per rekommenderad version från den bästa regel som verkligen träffade. Använd en gemensam regelkontroll för matchning och urval. Äldre rader utan artikelmetadata följer befintlig selectContent. Rangordna endast på kopior.

1. Matchning mot planerad hemkomst går först. Visa **Inför hemkomsten** även på själva planerade dagen, utan påstående att hunden flyttat in.
2. Avgränsade veckointervall kommer därefter, smalast först. Visa till exempel **8–12 veckor**. Sedan följer intervall med enbart lägsta ålder över noll, därefter allmän läsning. Saknas relevant skäl används ordinarie text. Utgå från träffat intervall, inte namngivna utvecklingsfaser.
3. Vid lika relevans, använd stabil innehållsnyckel, högre versionsnummer för samma innehåll och till sist versions-id. Radordning och titel får inte avgöra. Håll redaktionella urval åtskilda från granskningsmaterial. Bevara existerande filter. Utveckling kräver explicit rekommenderad artikel eller guide. Hem och Kunskap får även visa läsbara checklistor. Versions-id styr öppning och återgång.
4. Motivera förstavalet kort inom befintlig hierarki på de tre vyerna. Bevara valfri läsning, läsbara etiketter och tillgängliga namn. Visa inte rekommendationsskäl i sök eller när ägaren bläddrar i hela biblioteket. Behåll svensk titelordning där.

## Ägare och verifiering

Implementer är ensam skrivägare för `src/content/article-targeting.ts`, `src/content/reading-priority.ts`, `src/data/app-data.ts`, `src/data/workspace-data.ts`, `src/features/home/ProductWorkspace.tsx`, `src/features/home/HomeScreen.tsx`, `src/features/home/development-content.ts`, `src/features/home/DevelopmentScreen.tsx`, `src/features/knowledge/KnowledgeScreen.tsx`, `src/features/home/README.md`, `tests/reading-priority.test.mjs`, `tests/article-delivery.test.mjs`, `tests/home-vision.test.mjs`, `tests/knowledge-search-screen.test.mjs`, `tests/development-content.test.mjs`. Ändra bara berörda tester vid behov. Koordinator äger plan, kö, beslutslogg, rapport och syntetiska före- och efterprov i chattens bildyta. Beroenden TASSLA-ROUTINE-01 och TASSLA-ICONS-02. Arkitektur, Critic och UI Critic före kod, därefter visuell review, oberoende QA och Reviewer.

Prova två lika gamla hundar med olika planerat datum, saknat datum, dagbyte, fasbyte, okänd ålder, ogiltiga och flera regler, omvänd radordning, rasfilter och versionsval. Kontrollera bibliotek, aktiv sökning, kontakt med rätt versions-id och återgång till alla tre ursprung. Bevara tomt, fel, laddning och granskningsgräns. Kör riktade tester, RN Web 390 × 844 samt kort prov, `pnpm check`, `git diff --check` och kövalidering. Redovisa fysisk iPhone, verklig databas och faktisk innehållstäckning separat.

## Underlag före genomförande

Architect godkände att använda valfria prioriteringsuppgifter i HomeContent med samma lokala dag som arbetsytan och en gemensam sorteringsfunktion. Critic godkände plan v1. I RN Web med syntetiska databasrader från repoartiklarna, elva veckor och hemkomst om två dagar visade Hem och Utveckling **Vardagslogg och rutiner i Tassla** först. Kunskap visade **Första dygnet hemma**. Utan planerat datum bytte bara Kunskap till **Första veckan hemma**. Båda fallen provades med öppning och återgång från varje ingång.

UI Critic öppnade panel 1, 2 och 7 med före-render. Använd Hemmets befintliga rad vid glödlampan, en kort sekundär rad under den första titeln i Kunskap och motsvarande rad i Utveckling. Behåll läsarens titel och övriga rader, befintliga färger, mått och navigation. Utan särskild träff behålls ordinarie text.

Implementer avslutade efter inspektion utan filändringar. Koordinatorn tog därför över som ensam skrivägare för samma kod, tester och guide på oförändrad bas. QA och Reviewer är fortsatt oberoende.

## Lokal kontroll före oberoende QA

Skrivna filer följer listan ovan med undantag för `tests/development-content.test.mjs`, som kördes oförändrad. Koordinatorns filer är denna plan, `docs/tasks/dev/queue.json`, `docs/tasks/dev/rapport.md` och `docs/decisions/MASTER-LOG.md`. Vid genomgången förenklades uppdelningen mellan artikelregler och äldre rader. Samma funktion validerar och rangordnar artikelns regler. Befintliga versioner, filter, läsare, navigation och bildytor behålls.

Riktade Node-prov 29/29. Lokalt RN Web i 390 × 844 med syntetiska svar från nio texter. Samtliga tre ingångar öppnades och återbesöktes i fem scenarier. Det ger 15 läsresor och 45 efterbilder. Före- och eftergalleriet kontrollerades i alla 30 lägen. I 375 × 667 ryms skälet på alla ingångar. Vid laddning, fel och tom lista visade Hem och Kunskap inget gammalt tips. Nio texter i biblioteket och sju träffar på ”valp” i svensk titelordning från båda flikarna.

| Prov | Förstaval från Hem, Kunskap och Utveckling |
| --- | --- |
| 11 veckor, planerat datum om två dagar | Första dygnet hemma · Inför hemkomsten |
| 11 veckor utan datum | Första veckan hemma · 8–12 veckor |
| 14 veckor utan datum | Trygg hantering bygger på frivillighet · 13–16 veckor |
| 23 veckor utan datum | Trygghet i nya miljöer · 17–26 veckor. Utveckling visar Rumsrenhet · 8–52 veckor eftersom det första valet är en läsbar checklista. |
| Okänd ålder utan datum | Vardagslogg och rutiner i Tassla utan särskilt skäl |

UI Critic granskade före, efter och rev02 på panel 1, 2 och 7. Alla tre motiveringar är underordnade titeln och ingen ytterligare visuell korrigering föreslogs. Den extra raden i Kunskap ger något mindre plats för nästa kort. Sekundär text följer befintliga tokens. Security gav ACCEPT för den lokala härledningen. Inga nya datafält hämtas, lagras eller delas. Byggkontrollen för public med granskningsflaggan avstängd passerade.

Lokala bilder och provloggar ligger i chattens bildyta under `journey/`, inklusive `hundresan.html`, `after-{1,2,7}.png`, `flow-after/results.json` och `extra.log`. Provet använder skärmkomponenter, verkligt urval, simulerad databas och lokala navigeringsanrop. Det verifierar inte hela den inloggade appen, fysisk iPhone, VoiceOver, live Supabase/RLS, tillgängliga innehållsversioner i produktion eller TestFlight.

## Plan v1.1 · profilprov

Första `pnpm check` gav 949/951. Två tester i `tests/profile-edit.test.mjs` avbröts innan den inlästa effekten kunde köras. Den exakta beroendelistan saknade `homeToday`. Lägg till den filen i samma skrivares uppdrag, behåll befintliga kontroller och verifiera att den faktiska effekten skickar rätt datum samt hanterar ett sent svar efter dagbyte. Samma bas och godkända produktionsbeteende. Kör om profilprov och full kontroll före oberoende slutgranskning.

### Utfall v1.1

Architect och Critic godkände tillägget. Den gamla testmiljön saknade dagen. Testet matar nu in samma lokala datum som arbetsytan och kontrollerar faktiskt anrop, avbruten signal och att gårdagens sena svar inte ersätter dagens tips vid oförändrad veckålder. Oanvänd inparameter i samma hjälpfunktion togs bort efter referenskontroll. Befintligt felprov är kvar. Riktade prov 59/59. Oberoende QA gav PASS för 29/29 och efterkontroll 30/30.

QA noterade skillnader mot originalbildens veckoremsa, tidslinjebåge, närbilder och korttäthet. Dagens handlingar ligger först på Hem och åldern finns vid namnet. Utveckling följer den beslutade raka tidslinjen i panelkontraktet. Bilden följer vald text. En extra textrad i Kunskap förklarar varför texten visas och minskar hur mycket av nästa kort som syns. Ingen fullständig visuell överensstämmelse med rev02 hävdas. Beräknad kontrast för skälen med `#536657` mot `#FFFCF6` är 6,02 mot 1.

Extra prov i 375 × 667 bekräftade laddning, fel och tom lista även i Utveckling. En artikel utanför rekommendationerna gick att öppna och återgå till med bibehållen sökning. Lång titel med skäl gick att öppna från alla tre ingångarna med unik tillgänglig etikett och minst 44 punkters höjd i webbrenderingen. Se `states.log`.

Status jämfördes med `start.txt` inklusive enskilda ospårade filer. Tidigare arbete i bland annat Insikter, Träning, agentregler och byggkonfiguration är separat. Föregående push dokumenterades i `docs/releases/HISTORY-2026.md` enligt repots historikregel. Inga nya sökvägar utanför uppgiften och den historiknotisen.

### Slutkontroll

Reviewer gav PASS v1.1 efter kontroll av datum, omförsök, exakt version, urval, bibliotek och återgång. `pnpm check` passerade med båda typkontrollerna, lint och 952/952 tester. Diffkontroll och kövalidering passerade. Steg 2 är lokalt, utan ny commit, push eller distribution. Nästa förslag är P0.3. Prova Dagens uppgifter och Listor för valpens fas, följ sedan en loggning och en bekräftad rutinbock genom Hem, dagslistan och Framsteg.
