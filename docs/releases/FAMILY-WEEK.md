# Familjeprofil, pilotprov och Vår vecka

Utgår från 130a7a5. Den nya ordningen är familjeprofil, lokal pilotkontroll och personlig vecka. Detta är kod och lokala prov. Serverinstallation, personuppgiftsbedömning och signerad iPhone-verifiering är separata steg.

## Familjeprofil

Öppna Mer → Familjeprofil. Delade hundar ger aldrig ägarrättigheter i dog_memberships. En person utan egen hund når Familjeprofil från första profilformuläret och kan öppna sina delningar utan att skapa en hund. En kod ger bara möjlighet att begära tillgång. Jämför kontrollnumret direkt med personen innan du godkänner. Koden får bara användas en gång, lagras hashad och måste godkännas inom 24 timmar.

| Roll | Vardagslogg | Rutiner | Administration |
| --- | --- | --- | --- |
| Ägare | Dagens delade händelser och den vanliga loggen | Alla | Bjud in, godkänn, återkalla |
| Familj | Sju händelsetyper från godkännande, bara idag | Om ägaren uttryckligen delar samtliga dagliga rutintexter och bockar | Lämna |
| Hundvakt | Som familj i 24 timmar från godkännande | Inga | Lämna |

Familjedagen följer svensk tid. Kontroll av konto, hund och giltighet sker på servern för varje anrop. Vyn hämtar på nytt var 20:e sekund och vid återkomst. Även befintliga klienter fortsätter att skriva till samma dog_events. Endast egna delade loggningar kan ångras i familjevyn. Ordinarie ändringar av rutinbockar valideras fortfarande av databastriggern. Behörighet till en rutin omfattar även text som ägaren själv skrivit. Lämna känsliga uppgifter utanför delade rutiner.

Återkallelse avslutar åtkomst, befintliga händelser finns kvar. Vid kontoradering raderas personens egna loggar även i andras profiler genom befintlig främmande nyckel. Ägaren kan se användar-ID i de underliggande loggposterna. Privata minnen och hunddata raderas med ägarens hund. Utgångna rader rensas vid listning. För schemalagd rensning finns private.purge_family_access(). Säkerställ driftsrutin för inaktiva konton, granska lagring och information innan familjer bjuds in till extern pilot.

## Pilotkontroll

Kör pnpm check, python -m unittest discover -s tests -p test_ios_sdk.py och pnpm bundle:ios med publik innehållskanal. För lokal PostgreSQL ska TASSLA_SQL_TOOLS peka på en separat katalog med @electric-sql/pglite i node_modules. Kör node tools/verify-family-sql.mjs från repot. Den provar först äldre dagsrutiner på deras ursprungliga schema i en separat minnesdatabas. Därefter laddar den alla migreringar i en ny tom minnesdatabas, läser in granskat FAQ- och fasinnehåll för testerna och kör tolv prov inklusive fyra syntetiska konton. Kör aldrig fixturerna i produktion. Äldre träningsprov använder sina egna migrationsbaser, se tools/verify-daily-training-selection-sql.mjs.

1. Använd först en testmiljö med befintliga Tassla-migreringar. Tillämpa 202612210001, 202612210002 och 202612210003 i ordning. Kontrollera serverns faktiska release och att de nya RPC-anropen finns. Starta sedan ett nytt signerat iOS-bygge med tassla-ios-public. Native bildpaket kräver ny binär.
2. Använd separata provkonton och två enheter. Testa fel kod, förbrukad kod, fel kontrollnummer, väntan på godkännande, delad logg, ångra, återkallelse, hundbyte och slut på passet. Prova två samtidiga bockar samt avbruten anslutning. Kontrollera att B inte kan öppna A:s hälsa eller minnen.
3. Verifiera kallstart, e-postretur, VoiceOver, bakgrund, notisleverans, träning och PDF. Kontrollera att appens publika innehåll är tillgängligt och granskat. Strukturell validering intygar inte sakkunniggranskning. Kontrollera även att avstängd mätning respekteras. Prova kontoradering endast med avsedda testkonton.
4. Låt nya användare lösa första självvalda uppgiften utan hjälp. Prova om de når den inom två minuter. Dokumentera tid och konkreta hinder. Inga användarresultat finns ännu.

## Vår vecka

Hem → Dagens fokus öppnar fas, veckans bekräftade logg- och träningshistorik, frivillig avstämning och egna minnen. Planerat datum är aldrig bevis på hemkomst. Sex månader markerar Tasslas övergång till unghund. Promenadjämförelsen gäller lika många avslutade veckodagar och visas bara när båda perioderna har täckning. Dagsläget finns endast i den öppna vyn, utan spårning. Minnen sparas av ägaren som text med valfri förminskad JPEG i en RLS-skyddad tabell. Kameran och mikrofonen används inte. Testa bildval, avbrott, läsning från annan enhet, borttagning och tomt album i signerad app.
