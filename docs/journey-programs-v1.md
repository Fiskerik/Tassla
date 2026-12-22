# Hundens utvecklingsresa

Hem, Vår vecka och Utveckling delar åldersveckor. Åldern är ett redaktionellt förslag. Före planerad hemkomst visas förberedelser. Vid okänd ålder väntar rekommendationerna. Vecka 8–52 har 45 teman, sedan återkommer teman för unghundar, vuxna och äldre. Från 364 veckor erbjuds även ett lugnare spår. Det är ingen medicinsk gräns.

## Träning

Välj fokus gäller det aktiva kontot och hunden under sessionen. En exakt rasmatchning kan ge ett valfritt spår. Ras ändrar sorteringen och ger ett tips. Den låser aldrig övningar. Vid blandras eller okänd ras går det att välja själv. Övningens huvudprogram måste vara tillgängligt för att ett spår ska föreslås. Tidigare versioner och träningshistorik behåller sina id:n.

| Program | Passar | Mål |
| --- | --- | --- |
| Valpen lär sig sitt namn | Från 8 veckor, när valpen landat hemma | Valpen vänder sig mot dig när den hör sitt namn. |
| Gå med slakt koppel | Från cirka 3 månader, när selen känns trygg | Ni kan gå några steg tillsammans med en mjuk båge på kopplet. |
| Varva ner på filten | Från 8 veckor, i en lugn stund | Hunden väljer att koppla av på filten medan du sitter bredvid. |
| Hundmöten med gott om plats | Från cirka 4 månader, på trygga promenader | Hunden kan se en annan hund och sedan gå vidare med dig på tryggt avstånd. |
| Nosa på handen | Från cirka 3 månader, när hunden söker kontakt | Hunden nuddar din öppna hand med nosen och kan följa den ett steg. |
| Följ ett doftspår hemma | Från cirka 3 månader, när hunden vill leta | Hunden följer ett kort spår av godbitar runt en sväng. |
| Hämta och byt leksak | Från cirka 4 månader, för hundar som gillar att bära | Hunden bär en leksak mot dig och släpper den frivilligt för att byta. |
| Borstning i hundens takt | Från cirka 3 månader, efter trygg beröring | Hunden väljer att komma tillbaka för ett mjukt borsttag. |
| Seniorens nosrunda | För äldre hundar, i egen takt | Hunden får välja doftstopp och väg på en kort, välbekant runda. |

## Publicering och kontroll

De nio programmen i `src/features/training/journey-programs.json` har genomgått en AI-assisterad genomgång av steg, ton, åldersförslag och källor. Ingen mänsklig eller veterinärmedicinsk granskning intygas. Gå igenom texterna före produktionspublicering. Varje program har källor i underlaget. De allmänna veckotemana har källor i `weekly-journey.ts`.

Kör `node tools/generate-journey-programs.mjs --check` för att verifiera SQL. Kör utan flaggan för att generera om filerna. Ändra aldrig en redan publicerad version på plats. Nya versioner behöver nya id:n och en ny granskning.

* För enbart utkast kan `supabase/content/journey-programs-v1.sql` köras separat.
* För publicering räcker `supabase/content/publish-journey-programs-v1.sql` i Supabase SQL Editor på befintligt Tassla-schema. Den innehåller hela importen, 27 övningar och 23 handvalda rasnamn för profiler som saknar alternativen. Inga hundprofiler skrivs om. Kontroll av befintlig version, källor, steg och metadata sker inom samma transaktion. Vid konflikt avbryts importen.
* Kontrollera med en testprofil att programmen visas i rätt ålder och att en tidigare träningsresa kan fortsätta. Kontrollera även att ett pausat program inte föreslås som nytt.

## Smarta insikter

Beräkningen sker lokalt för en hund och en fullständigt hämtad vecka eller månad hittills. Ett återkommande mönster kräver träffar på minst tre lokala datum och minst två tredjedelar av jämförbara dagar. Visa tider visar de matchande loggposterna. Saknade loggar är okända. Inga extra databasfält eller externa analysanrop behövs.

För visuell provning finns `?screen=development&ageExample=week20&trainingScenario=journey` och `?screen=log&logScenario=smart&today=2026-12-19` i den lokala visningsmiljön.
