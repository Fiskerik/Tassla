# MVP EXPERIENCE CONTRACT — vision_rev02

Gällande MVP-kontrakt enligt ägarbesluten 2026-10-15 och 2026-11-27. Beslutskälla: [MASTER-LOG.md](decisions/MASTER-LOG.md), avsnittet ”MVP och användarresor”. Historisk arbetsbas: `codex/ux-rethink-2026-10-15` @ `2e230be44c1bdd74e74173064fdce5e60e7e9dbc`.

## Leveransvillkor

Eriks beslut: leverera alla åtta paneler som fungerande MVP-resor i små checkpoints. En panel är färdig först när en valpägare kan nå den från avsedd ingång, utföra dess centrala uppgift med riktig datakälla, se bekräftat eller ärligt okänt resultat och navigera tillbaka med bekräftad data kvar. Behåll Tasslas visuella uttryck och bedöm layouten efter hur användarresan fungerar på iPhone. Referensens exempelvärden, hälsoråd, hundkänslor och dekor är inte produktdata.

Checkpoint = avgränsad fungerande resa + verifierat repo-läge + köhistorik med exakt nästa steg. Stäng inte panelen genom att stänga en checkpoint. Status redovisas per nivå: dokumenterat mål / kod / lokal QA / live DB-RLS / native / release. `done` i befintlig kö betyder endast att den gamla taskens uttryckliga acceptans klarats enligt dess historik.

## Upplevelse på iPhone

En ny ägare ska kunna välja nästa handling och slutföra den utan att läsa en introduktion. Skriv kort copy vid handlingen. Ge full läsning en tydlig väg, med villkor och säkerhetsinformation före berörda steg. Använd systemnära navigation, respons vid tryck och tydlig återgång. Prova den kompletta resan enligt [designreglernas §14](design-rules.md#14-obligatorisk-visuell-och-funktionell-granskning), inklusive återbesök där data förväntas finnas kvar.

## Paneler och verifierbar slutacceptans

| Panel | Resa och datakälla | Kritisk evidens |
|---|---|---|
| 1 Hem | Inloggad ägare ser vald hund, korrekt lokal dag/ålder, publicerat relevant innehåll, sina dagsuppgifter och tre riktiga genvägar. Markera rutin eller öppna träningskälla; bekräftad status återkommer efter flikresa. | Scopebyte, partial/unknown, dagsgräns, public/review, normal iPhone-layout enligt §14; live rutin-RPC/RLS separat. |
| 2 Utveckling | Hem → härledd ålder/livsfas → publicerade sakgranskade milstolpar → verklig guide → Hem. Ålder är inte bevisad utveckling. | Saknat/ogiltigt/framtida datum, publiceringsgräns, guideväg, bildroll och skärmläsning. |
| 3 Dagens framsteg | Hem → samma fullständiga dagspopulation/räknare → exakt källaktivitet → uppdaterad ring/lista → Hem. | Inga/partiella/okända läsningar, olänkad logg, återtagen träning, dagsbyte, ring/lista-paritet och ett verifierat veckomål med definierad population/period. |
| 4 Daglig Checklista | Hem → full dagslista → skapa/ändra/ta bort rutin eller markera/ångra → bekräftad Hem-status. Separat från Kunskaps faschecklista. | RPC/RLS, legacy veckodagar, idempotens, pending/failed/unknown, 30-dagars gallring; Idag/Denna vecka/Alla och Kommande måste ha verkliga avgränsningar för full panelacceptans; inga låtsasfilter. |
| 5 Logga | Logg → etttrycks-snabbval eller detaljerad post → bekräftad tidslinje → rätta/radera/ångra → Insikter. | Dublett/unsure, faktisk händelsetid, bevarade typer/Fler/layout, ägarscope och visuell paneljämförelse. |
| 6 Träning | Publicerat program → rätt version/övning → kort vägledning och full instruktion vid behov → spara pass → återuppta samma hunds progress. Delmål kan bekräftas separat när befintliga villkor är uppfyllda. | Hitta nästa handling från Hem/Träning, gå framåt och tillbaka, avbryt före sparning, bevara valt svar vid failed/unknown och visa bekräftat resultat efter omläsning. Bevara ångra, innehåll och versionsgränser. |
| 7 Kunskap | Publicerat innehåll → fungerande sök/filter där synligt → läsvy med källa → tillbaka; FAQ och faschecklista kvar. | Review-spärr, tom sökning, begränsat urval märkt, cache-scope och bild/kortjämförelse. |
| 8 Insikter | Logg → periodval → fullständigt inlästa loggar → täckningsmärkt graf och numerisk läsning → Logg. Sömndiagrammet kräver godkänt intervallkontrakt innan full panelacceptans; ofullständiga perioder visas som luckor. | Sidning/period/tidszon, tomt kontra okänt, överlapp/luckor, skärmläsning och inga medicinska slutsatser. |

Hälsa, Tassla-pass, onboarding/profil, notifieringar, kontoradering, samtycken, distribution och mätning kvarstår enligt `docs/mvp.md` och får inte tappas genom rev02-arbete. Nya dataändamål, migrationskörningar, externa tjänster och release följer separata beslut.

## Risk och prioritering

Följ [queue.json](tasks/dev/queue.json) för faktisk status. Den [aktuella UX-checkpointen](tasks/dev/IOS-UX-DIRECTION-01.md) föreslår Träning från val till sparat pass som första UX-resa. Därefter följer Hem, Checklista och Logga som en vardagsloop och sedan vägen till läsning i Kunskap. Varje del baseras på aktuell kod och sina verifierade beroenden.

L = lokal presentation utan dataskrivning; M = förändrad användarresa eller befintlig datalogik; H = auth/RLS/migration/radering/hälsa/notifiering/nya ändamål/oklar integration. Dokumentera skälet och höj vid osäkerhet. Riskbaserad QA avser val av bevis; `pnpm check`, Git-hookar, sanningsenlighet, tillgänglighet och oberoende slutgranskning består. Ett lokalt PASS säger inget om live Supabase eller native om detta inte uttryckligen provats.
