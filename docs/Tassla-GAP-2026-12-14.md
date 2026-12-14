# Tassla från hemkomst till vardag

Genomlysning 14 december 2026 · [Underlag och kontroll](tasks/dev/TASSLA-JOURNEY-01.md) · Förslag till prioritering inom och efter [MVP](mvp.md).

**Bygg först för den andra öppningen.** När en ägare öppnar Tassla igen ska det vara lätt att se vad som gäller för just den här hunden, fortsätta där man slutade och göra en sak direkt. Börja med att korta vägen till första rutinbocken. Ge sedan Hem, Kunskap och Utveckling ett gemensamt svar på varför en viss text är viktig just nu.

## Vad som är värt att låna från Baby Journey

[Baby Journey](https://babyjourney.se/) beskriver veckovis utveckling, innehåll och praktiska verktyg. De har också [frivilliga erbjudanden](https://babyjourney.se/erbjudanden/) i en gratis app. För Tassla är det användbara sambandet **livsfas → en begriplig uppgift → eget resultat → något att återvända till**. Beskrivningarna visar hur produkten erbjuds. De bevisar varken hur ofta människor återvänder eller hur ekonomin fungerar.

Tassla har två tidslinjer redan från början. En hund kan vara elva veckor och flytta hem på fredag. En annan kan vara lika gammal och ha bott hemma i tre veckor. Åldern är densamma, uppgiften är olika. Använd befintligt frivilligt hemkomstdatum, ålder och bekräftade val där de har betydelse. Dra ingen slutsats om faktisk flytt, färdighet eller hälsa från kalendern.

| När ägaren öppnar | Ägarens fråga | Förslag inom befintliga vägar |
|---|---|---|
| Före planerad hemkomst | Vad kan jag förbereda? | Lyft en publicerad förberedelse som matchar datumet. Ge tillgång till faslistan även om datumet saknas. |
| Första tomma dagen | Hur börjar jag? | Låt **Planera dagen** leda från en färdig, redigerbar rutin direkt tillbaka till dagens lista efter bekräftelse. **Logga** är fortsatt en genväg. |
| Mitt i vardagen | Vad gjorde jag senast? | Visa senaste bekräftade händelse med begriplig tid. Låt det gå att rätta och ångra. Skilj den från dagens uppgifter. |
| Ny vecka eller träningspass | Vad passar nu och vad fortsätter vi med? | Behåll ett aktivt träningssteg. Lyft en tydligt motiverad text om fasen när det finns en sådan. Låt läsning vara frivillig. |
| Efter valpåret | Vad har vi gjort och vad kommer härnäst? | Behåll samma profil, historik, egna datum och Tassla-pass. Dölj irrelevanta valpuppmaningar. Vänta med en stor livstidsvy. |

## GAP och föreslagen arbetsordning

P0 är nästa sammanhängande arbete. P1 följer när vardagsresan fungerar. P2 kräver separat prioritering. Risker inför en extern pilot behöver hanteras oavsett turordning. Inget i tabellen är ett uppmätt användaromdöme eller ett nytt genomförandebeslut.

| Prio | Iakttagelse | Nästa ändring och godkänt prov |
|---|---|---|
| **P0.1 · Första vardagsnyttan** | I [rutinhanteraren](../src/features/home/DailyActivityManagerSheet.tsx) krävdes fem tryck från tom dag till första bock. Efter sparning blev **Skapa rutin** den största knappen igen. | Prova fyra tryck enligt nedan. En ny ägare ska kunna börja utan rundtur. En redan planerad dag ska gå att bocka av direkt. |
| **P0.2 · Rätt hjälp i rätt vecka** | [Hem](../src/features/home/HomeScreen.tsx) tar första matchningen, [Kunskap](../src/features/knowledge/KnowledgeScreen.tsx) sorterar efter titel och [Utveckling](../src/features/home/development-content.ts) filtrerar på rekommendation och typ. En läsbar checklista är inte samma objekt som en interaktiv faslista. | Rangordna överlappande lästips gemensamt. Prova omvänd svarsordning, hundbyte, okänt datum, hemkomst och fasbyte. Samma rekommenderade artikel ska öppna samma version från alla tillämpliga ingångar. |
| **P0.3 · Begripligt resultat** | I mobilprovet fungerade ett tryck på Kiss och Ångra. [Logga](../src/features/puppy-log/LogScreen.tsx), [Dagens framsteg](../src/features/home/DailyProgressScreen.tsx) och båda typerna av checklistor har olika betydelser. **Checklistor** är rubrik både för dagsplanering och för fasförslag. | Prova **Dagens uppgifter** respektive **Listor för valpens fas** med nya ägare. Loggning ändrar bara historiken. Bekräftad rutinbock uppdaterar Hem, dagslistan och framsteg. Efter fel, dubbeltryck eller osäkert svar ska ingen extra rad eller falsk bock synas. |
| **P1.1 · Fortsätt träna** | [Träning](../src/features/training/PublishedTrainingScreen.tsx) har övning, pass och delmål. I ett syntetiskt fall följdes **Fortsätt träna** av **Starta träningsresa**. Det kan bero på äldre aktivitetsmarkeringar i provet. | Jämför äldre markeringar och aktiv resa med verkliga datakontrakt. Säg **Öppna övning** om det saknas en pågående resa. Prova avbrott, återupptagning på samma steg, sparat pass, separat delmål, gammal version och annan hund. |
| **P1.2 · Återkomst utan tjat** | [Lokala påminnelser](../src/features/notifications/README.md) skiljer redan ägarens val från telefonens tillstånd. Den granskade skärmen börjar med telefonens behörighet. | Prova att låta ägaren välja nytta först och be om åtkomst när den behövs. På iPhone ska nekad behörighet, sparat önskemål och aktivt schema gå att skilja åt. Tryck på levererad notis ska öppna rätt uppgift för rätt hund. |
| **P1.3 · Förstå historiken** | [Insikter](../src/features/puppy-log/InsightsScreen.tsx) visar registreringar. Ett veckomål och faktisk sovtid behöver fortfarande definierade underlag enligt [upplevelsekontraktet](MVP-EXPERIENCE-CONTRACT.md). | Behåll antal och luckor. Verifiera period, tidszon, uteblivet slut och överlapp innan tid summeras. Definiera vad ett veckomål räknar och hur tomma dagar hanteras före en målindikator. |
| **P1.4 · Distribution och effekt** | [MVP](mvp.md#måste-med-mätning) efterfrågar uppföljning per kennel och D30. [Rapporten](../supabase/migrations/202610270003_traction_metrics.sql) ger aggregerad D1/D7 med frivillig mätning. En registrerad hänvisning är ingen komplett QR-statistik. | Prova profil med och utan kod och med mätning av. Redovisa vad som faktiskt kan följas. Avgör D30 och kennelnivå separat med hänsyn till gallring och små grupper. Ingen utökad insamling för detta förslag. |
| **P1.5 · En hund, en historik** | I provet visade Hälsa planerat och genomfört separat. [Tassla-passet](../src/features/passport/PassportScreen.tsx) hade förhandsvisning och delningsval. Provet styrker inte innehållet i en skapad PDF på telefonen. | Ändra en sparad vikt och lägg till ett framtida datum. Jämför översikt, förhandsvisning och PDF för rätt hund. Framtida datum får aldrig presenteras som genomförd vård. Välj bort vikt och kontrollera exporten igen. |
| **P2 · Intäkter** | [Affiliatelänkar och partnererbjudanden](mvp.md#utanför-mvp) ligger utanför nuvarande leverans. | Pröva först en fristående utrustningsförmån med fiktiv avsändare enligt [intäktsförslaget](revenue.md). Samma gratisresa ska fungera lika bra när annonsen saknas. |

### Första bygguppgiften

Börja provet redan i [hundprofilen](../src/features/onboarding/ProfileScreen.tsx). Hemkomstdatum ligger under **Fler uppgifter · valfritt**. Testa om en ägare som väntar på valpen hittar fältet med etiketten **Hemkomst och fler uppgifter**. En ägare som hoppar över datum, kennelkod, mätning och startguide ska komma till samma fungerande Hem. Lägg inte till nya obligatoriska fält.

**Nu i syntetiskt prov** · Planera dagen → Morgonrutin → Spara rutin → Klar → bocka av första punkten. Checklistan och Hem visade båda 1 av 3 vid återgång. Exemplet hade ingen upprepning. Nästa dag behöver ägaren förstå om rutinen återkommer.

**Föreslaget prov** · Planera dagen → Morgonrutin → Lägg till idag → bocka av första punkten. Behåll möjligheten att ändra innehåll och upprepning före sparning. Visa **Bara idag** eller den valda upprepningen vid knappen. Återgå direkt till Hem enbart vid bekräftad placering idag från just denna ingång. Hantering av flera rutiner via Checklistor ska fortsatt gå att göra i samma vy.

**Viktig detalj i koden.** [createRoutineForToday](../src/features/home/ProductWorkspace.tsx) kan rapportera en sparad mall även om valet för dagen kräver återhämtning. Att bara stänga rutan vid `saved` skulle ge ett missvisande resultat. Kontrollera den aktuella hundens och dagens återlästa lista. Vid delvis lyckad skrivning ska ägaren kunna lägga till den befintliga rutinen utan en ny kopia. Bevara valt exempel vid fel, erbjud kontroll vid osäkerhet och prova dagbyte mitt i sparningen. [Befintligt återhämtningsprov](../tests/routine-saved-not-selected.test.mjs)

### Varför veckans innehåll behöver prioriteras

[Arbetsytan](../src/features/home/ProductWorkspace.tsx) hämtar [publicerade versioner](../src/data/workspace-data.ts) och filtrerar för Hem. Hämtningen anger ingen redaktionell sortering. Första matchningen kan därför variera med svarsordningen. Kunskaps **För dig** visar högst tre kort i titelordning. Matchning fungerar redan. Den saknade delen är att välja vad som bör komma först.

Jag körde [åldersurvalet](../src/content/select-content.ts) och [artikelreglerna](../src/content/article-targeting.ts) på [grundpaketet](content/mvp-content-bundle-v1.json) och [tre ytterligare artiklar](content/artiklar/drive-articles-v1.json). Syntetisk ras, lokal dag 14 december, inget angivet hemkomstdatum. Tabellen räknar matchande lästexter, inklusive läsbara checklistor, utan träningsprogram, FAQ eller utkast. Den beskriver filerna i repot. Verklig publicering och sammanlagd katalog i databasen är inte verifierade.

| Ålder | Grundpaket + artiklar | Vad som särskiljer urvalet |
|---|---|---|
| Okänd eller 7 veckor | 3 + 0 | Allmänna texter om vardagslogg, vikt och hälsoregistrering |
| 8–12 veckor | 4 + 2 | Första veckan hemma |
| 13–16 veckor | 4 + 2 | Hantering |
| 17–26 veckor | 4 + 2 | Nya miljöer, läsbar checklista |
| 27–52 veckor | 4 + 2 | Ensamhet |
| 53 veckor | 3 + 0 | Samma tre allmänna texter |

Med planerad hemkomst den 16 december matchade även en förberedande artikel för en elvaveckorsvalp. Den har ett eget datumvillkor. Det äldre utkastet `before-homecoming` ska fortfarande hållas utanför. Ingen av de undersökta texterna hade ett särskilt rasurval. Säg därför inte att tipset är rasspecifikt.

**Föreslagen urvalsregel.** Välj bland publicerade, tillåtna versioner. För redaktionell läsning kommer ett träffat datumvillkor först, sedan en aktuell avgränsad fas, därefter bredare åldersinnehåll och sist allmän hjälp. Använd stabil nyckel vid lika prioritet. Låt avtal, köp och databasens radordning sakna betydelse. Återuppta en påbörjad övning i dess egen väg. Behåll titelordning vid aktivt bläddrande i biblioteket.

Visa vad som motiverar valet, exempelvis **Inför planerad hemkomst**. Undvik att kalla en gammal text ny vid varje inloggning. Om inget relevant tips finns och andra handlingar fungerar, prova att utelämna kortet med ”Inget nytt innehåll att visa just nu”. Behåll återförsök när hämtningen misslyckats. För den som saknar innehåll vid en fasgräns är nästa redaktionella uppgift en granskad text för just luckan. Beställ inga nya hundråd utan källor och sakgranskning.

## Så skulle jag mäta förbättringen

1. Ge nya testare uppgiften *Lägg in något du vill göra idag och markera första punkten*. Notera om de klarar det utan hjälp, antal tryck, felval och om de förstår morgondagens läge. Fem tryck är baslinjen för det provade exemplet. Fyra är en hypotes.
2. Be dem sedan registrera en händelse, ångra och beskriva vad som ändrades. Vid nästa öppning ska de hitta en påbörjad uppgift och kunna förklara varför tipset visas. Prova samma ålder med två olika datum och byt hund.
3. I en godkänd pilot, följ [befintliga mätdefinitioner](../src/analytics/README.md) för första nytta och meningsfull återkomst D1/D7. Skilj träningsstart från sparat pass, undertryckt värde från noll och samtyckande konton från hela målgruppen. Mät läsförståelse genom observation. Inget nytt analysverktyg behövs för första provet.

## Granskning före extern visning

Den generella AI-stämpeln försvann lokalt i [APP-FEEDBACK-DEC12](tasks/dev/APP-FEEDBACK-DEC12.md). Det nya [källkodstestet](../tests/ui-copy-cleanup.test.mjs) kontrollerar även texter för hjälpmedel. Behåll källor, utkastvarning och versionsuppgifter. [Byggkontrollen](../tools/check-content-release.cjs) skiljer granskningsläge från publik kanal. Den verifierar inte vem som granskat en text.

| Börja här vid granskningen | Kontrollera |
|---|---|
| [Inkallningsprogrammet](content/recall-program-draft-v1.md) | Underlaget saknar dokumenterad mänsklig sakkunniggranskning. Kontrollera faktisk exponering först. |
| [FAQ](content/knowledge-faq-review-v1.md) och [faslistor](content/knowledge-phase-checklists-review-v1.md) | Läs villkor och jämför version, källor och granskare med det som faktiskt går att öppna. |
| [Grundpaketets tio versioner](content/mvp-content-approval-v1.md) och [artikelunderlaget](content/artiklar/README.md) | Återanvänd befintliga bevis för exakt rätt version. Kontrollera även äldre träningsversioner som kan öppnas igen. |

Inför extern pilot bör Erik och jurist avgöra vilka texter som omfattas av artikel 50.4, vilken mänsklig granskning eller redaktionell kontroll som skett och vem som bär redaktionellt ansvar. Dokumentera bedömningen för varje berörd version. Håll berörda texter utanför extern distribution tills frågan är löst. [EU-kommissionens vägledning om artikel 50](https://digital-strategy.ec.europa.eu/en/faqs/transparency-obligations-under-article-50-ai-act) beskriver villkoren för AI-genererad text om frågor av allmänintresse. Bedömningen här är ett granskningsunderlag. Reklam har [egna krav](revenue.md).

## Vad som ändrats i repot

De två befintliga färdigheterna räcker för nästa steg. [Tassla UX](../.agents/skills/tassla-consumer-ux/SKILL.md) täcker nu relevans, återbesök, skillnaden mellan läsning och utförande samt gratisresan. [iOS](../.agents/skills/mobile-ios-design/SKILL.md) följer faktisk ingång, fokus, datum, hundbyte och retur. [Designreglerna](design-rules.md) och [skärmkontrakten](design/vision-rev02-screen-contracts.md) har uppdaterats där äldre beskrivningar pekade åt olika håll. Behåll den gemensamma komponent- och färgbasen.

Vid nästa skärmändring bör även äldre beskrivningar av Hemmets åldersremsa i MVP och träningskortens ordning i panel 6 stämmas av mot aktuell kod och senare beslut. Redan borttagna element ska inte återinföras av misstag. Den nya arbetsordningen ovan är ett förslag. Ingen ny appfunktion, annons, datainsamling eller release följer av genomlysningen.
