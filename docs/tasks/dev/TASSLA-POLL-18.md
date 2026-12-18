# TASSLA-POLL-18 · Dagens fråga och dagslistans stapel

Bas 51ea128ca835f729261bfbf0a056589db425b033 på codex/astra-mods med lokalt underlag från 17. Codex är ensam skrivare med egen genomgång enligt Erik. Skrivvägar enligt kön samt plan, rapport, skärmkontrakt och kö. Hög risk för ny svarshantering. Produkt rekommenderade separat gemenskapsfråga och senare aktivering. Ägaren har uttryckligen beställt funktionen och godkänt en frivillig röst per konto och svensk dag, tillfällig spärr utan hunduppgifter och enbart summerade resultat vid minst fem svar.

1. Ge Dagens lista, Hem och faslistorna en mjukare infälld stapel med samma värde, etikett och nämnare. Jämför före/efter och mät fyllnad.
2. Fler källbelagda vanliga frågor och kostråd i granskning. Inga frågor om appen. Separera omröstningar från råd. Ingen publicering av utkast.
3. Dagens fråga med vardagliga alternativ, bekräftelse, högersvep och knapp till igår, vänstersvep till idag, begripliga tom- och fellägen. Endast stängda resultat. Prova kontobyte, dagbyte, dubblett, osäkert utfall, gräns 4/5 och nekad direktåtkomst.

Befintlig Expo-app och Supabase. Endast syntetiska testdata. Ingen fjärrmigrering, faktisk insamling, marknadsföring, ny dependency eller distribution. Underlag i AGENTS.md, upplevelse- och panelkontrakt samt föregående uppgift. Bevis genom pnpm check, diff, kö, lokalt webbprov, SQL-prov om tillgängligt och osignerad iOS-export.

Critic gav PROCEED WITH CHANGES. Enligt arkitektur och compliance hanteras serverns auth.uid, unik svensk kontodag i Europe/Stockholm, fasta 30 frågor v1, separata privata räknare och en stängd gårdag med minst fem röster. Gallring via pg_cron. Separata kontroller av stapel, innehåll och röstning. Endast lokala syntetiska prov. Rättslig grund, integritetsinformation, små svarsgrupper och gallringsbevis ska bedömas med jurist före aktivering.

### Del 1

VerticalProgress har 4 punkters bredd och rundade ändar. Mätning 0,429 för 3/7. Inpassning under rubrik via DailyChecklistScreen ingår i skrivvägarna efter första bildkontroll. Sju riktade tester. Nästa steg är de 25 källbelagda utkasten.

### Del 2

Hundexpert granskade 14 ytterligare vardagsfrågor och 11 kostråd. Totalt 21 av varje i daglig rotation för valpar. Källor per kort, enbart granskningsläge. Sex reservfrågor om appen borttagna enligt ägaren. Fyra riktade tester. Nästa steg är separat omröstning med fasta alternativ.

### Del 3

Security godkände lokal kod med separata behörigheter. Kontoskyddet granskades på nytt mot förälderns nyckel med konto, generation och datum. Ingen röst lagras per konto. Privat spärr och summering hålls skilda. SQL-prov med PGlite 0.3.15 i separat testkatalog, förenklade auth-funktioner och syntetiska roller. Varken Supabase-projektet eller cron har ändrats. Visuell korrigering efter kontroll av högersvep och kort skärm. Fast röstknapp i sidfoten och webbläsaren får behålla lodrät rullning.

### TASSLA-POLL-18 · 2026-12-18 · lokal kontroll

Bas 51ea128ca835f729261bfbf0a056589db425b033. Ändringar i 21 skrivvägar enligt kön samt plan, rapport, skärmkontrakt och kö. Tidigare arbete kvar. Granskning i egen regi enligt Erik. Produkt, arkitektur, kritik, hundexpert, compliance och säkerhet beaktade. Kontoskydd verifierat i HomeScreen och API. Rensade gamla appfrågor, kortade rösttext och återanvände befintlig modal, status- och färgkomponenter.

pnpm check 983/983. git diff --check och kövalidering. 53 bilder från vardagsresan, 14 från frågerutan och 4 från avstängt läge. RN Web 375, 390, 402 och 430 px. Högersvep, vänstersvep, flikval, fast knapp, återöppning, få svar, osäkert utfall och läsfel. Före/efter i daily3/rev18-1.png, rev18-4.png och rev18-7.png. Interaktivt prov i daily3/fragan.html. Uppmätt stapel 4 i stället för 8 punkter och 3/7 i båda lägen. Publik osignerad iOS-export till dist/ios-poll-18 med avstängd insamling.

SQL-prov i isolerad PGlite 0.3.15 med förenklad auth och syntetiska roller. Nekade behörigheter, 4/5-gräns, återförsök, kontobyte, kontoradering, gallring och för gammalt datum. Separat felinjektion för transaktionsåterställning och anonym session. Extra prov med ersatt serverklocka matchade klientens rotation över 32 datum. Ingen samtidig körning med flera riktiga databasanslutningar, Supabase Auth/RLS i projektet, cron eller fysisk iPhone är verifierad.

Nästa åtgärd före aktivering är bedömning med Erik och jurist av ändamål, rättslig grund, integritetsinformation och små svarskategorier. Följ supabase/README.md för behörigheter och bevis på gallring i avskild miljö. Namngiven veterinär ska granska utkast före publicering. Ingen commit, push eller fjärrändring.
