# TASSLA-JOURNEY-01 · Från valpens vecka till en handling

Plan v1, 2026-12-14. Bas `47ab55cbc8c7d6c80ab33883931810e0e7c535fb` på `codex/astra-mods` med befintliga lokala ändringar, även i båda skills och i kö och loggar. Bevara dem. Erik beställde en genomlysning av produktvisionen, skills och UX, sponsor- och affiliateupplägg för en gratis app, lokala sidor utan AI-stämpel samt en prioriterad GAP-analys.

## Avgränsning och ansvar

Koordinatorn äger analys och arbetsregler i `docs/Tassla-GAP-2026-12-14.md`, `docs/vision.md`, `docs/revenue.md`, `docs/design-rules.md`, `docs/design/vision-rev02-screen-contracts.md`, `.agents/skills/tassla-consumer-ux/SKILL.md`, `.agents/skills/mobile-ios-design/SKILL.md`, `src/features/home/README.md` samt plan, kö, besluts- och rapportpost i `docs/tasks/dev/TASSLA-JOURNEY-01.md`, `docs/tasks/dev/queue.json`, `docs/decisions/MASTER-LOG.md` och `docs/tasks/dev/rapport.md`. Korrigera inaktuella resbeskrivningar där de berör första handling, retur eller märkning. Inga nya skärmkrav från bilderna.

En avgränsad testuppgift i kön, `TASSLA-COPY-GUARD-01`, ägs enbart av Implementer i `tests/ui-copy-cleanup.test.mjs`. Bredda befintlig kontroll till samtliga lokala skärmar, gemensamma komponenter och copy för ordinarie visning och hjälpmedel. Prova att den fångar vanliga svenska ursprungsstämplar men tillåter metadata, källor, utkastvarning och reklamidentifiering. Ändra ingen runtime. Bevara historiska prov. Skrivskyddad QA och Reviewer granskar separat.

Läs [vision](../../vision.md), [intäkter](../../revenue.md), [MVP](../../mvp.md), [resor](../../MVP-EXPERIENCE-CONTRACT.md), [designregler](../../design-rules.md), relevanta panel- och Hemkontrakt, [arbetsflöde](../../dev/workflow.md), [APP-FEEDBACK-DEC12 del D](APP-FEEDBACK-DEC12.md) och berörda appvägar. Product, Compliance och Critic granskar förslag. Risk L för lokalt test och dokument. H vid extern distribution eller partnerspårning, som ligger utanför uppgiften. Ingen ny funktion, dependency, personuppgift, hälsotext, partnerkontakt, datadelning, publicering eller ändring av beslutad MVP. Behåll källor, intern proveniens, säkerhet, tillgänglighet och granskningsgränser.

## Acceptans och kontroll

Precisering v1.1 efter Architect. Testet inventerar deterministiskt båda mapparna `app/` och `src/` rekursivt för TypeScript och TSX. Prova fraser i vanlig text, `accessibilityLabel` och `accessibilityHint` samt tillåtna motexempel. Kontrollera med `node --test tests/ui-copy-cleanup.test.mjs`. Beroendet APP-FEEDBACK-DEC12, bas, skrivväg och kontroller finns i köposten. Ingen ny skrivväg eller förändrad produktfunktion.

- Varje prioriterad lucka har stöd i faktisk kod eller angiven bevislucka, ägarnytta och ett observerbart nästa prov. Jämför produktprincipen med Baby Journey. Skilj gratis vardagsnytta, tänkbart utrustningserbjudande, med och utan avtal, samt senare beslut.
- Båda färdigheterna leder till en testbar resa med återbesök. Validera med `quick_validate.py`. Jämför regler med verkliga ingångar.
- Inventera lokala etiketter inklusive tillgänglighet och levererat innehåll. Kör riktade tester, `pnpm check`, `git diff --check` och `python tools/dev_flow.py validate`. Redovisa lokal render, liveinnehåll, iPhone och distribution var för sig. Inget visuellt godkännande eller ändrat utseende ingår.

## Checkpoint

Product prioriterar första handling och återbesök, skild logg och progress, relevant innehåll och ägarvalda påminnelser. Compliance bedömer lokalt prov separat från extern distribution och reklam. Architect APPROVE v1.1 för testet. Critic PROCEED WITH CHANGES v1.1. Statisk källkodskontroll säger inget säkert om sammansatt text, andra filformat eller innehåll från servern. Verifiera lokala renderade exempel separat.

Precisering av dokumentdiff enligt Critic, inom v1.1 och med oförändrade kriterier.

| Plats | Nuvarande uppgift och stöd för korrigeringen |
|---|---|
| Vision, Affärsmodell | Formuleringen om låg tröskel förtydligas med Eriks beställning om gratis app. Länka intäktsförslaget. |
| Intäkter, status och gemensamma regler | Skilj tidiga idéer från dagens MVP-gräns och konkretisera framtida test och ekonomi med Product och Compliance. |
| UX-skill, Scope limits och Guide the action | Skilj analys från godkännande. Konkretisera återbesök, innehållsval och sponsorfri grundresa enligt visionen och MVP. |
| iOS-skill, Tassla’s current iPhone phase | Koppla generella iOS-råd till befintlig navigation och konkret återgång på telefon enligt §14. |
| Designregler §6, §9 och §11 | Ersätt äldre uppgifter om att alla undersidor ligger i Mer och historisk QA-status med aktuella källor. Skilj presentation från publicering enligt APP-FEEDBACK-DEC12 D och reklam från råd enligt AGENTS.md. |
| Skärmkontrakt, panel 1, 7, 8 samt startguide | Korrigera ordning, namngivna ingångar och antal steg i enlighet med dagens HomeScreen, KnowledgeScreen, LogScreen, DogProfileScreen och StartGuide. |
| Hem README, Utveckling | Ta bort felaktigt påstående om synlig AI-märkning enligt APP-FEEDBACK-DEC12 D och aktuell kod. |
| GAP, plan, kö, besluts- och rapportpost | Separera föreslagen prioritering, observerat nuläge och kontrollresultat. Ingen ändring av historiska beslut. |

## Lokalt resultat 14 december 2026

Skrivvägarna ovan användes enligt ansvarsfördelningen. Testfilen är den enda implementerade ändringen i köuppgiften. Koordinatorns analys finns i [GAP](../../Tassla-GAP-2026-12-14.md). Ingen skärm eller produktionslogik ändrades. Tidigare lokala ändringar behölls. Inget är committat eller distribuerat genom detta arbete.

| Kontroll | Resultat och gräns |
|---|---|
| Båda `SKILL.md` med skill-creators `quick_validate.py` | PASS. PyYAML installerades isolerat i chattens verktygsmapp. Inga projektberoenden tillkom. |
| `node --test tests/ui-copy-cleanup.test.mjs` | PASS 5/5. TypeScript 6.0.3 läste 177 TS-/TSX-filer. Positiva prov för text, tillgänglighetsnamn, hint och mallfragment. Negativa prov för bl.a. källor, kommentarer, metadata, reklam och utkastvarning. Inget anspråk på full språktäckning eller kontroll av dynamiskt sammanfogad text. |
| `pnpm check` | PASS 944/944, båda typkontrollerna och lint. Sandlådans körning fastnade i DNS-försök och avslutades efter lyckad separat körning utanför sandlådan. |
| `git diff --check` och `python tools/dev_flow.py validate` | PASS med UTF-8 för Python. Git varnade för radslut. Befintliga köposter jämfördes med en kopia från uppgiftens start. |
| Syntetisk RN Web | Lokal Chromium-baserad Chrome, 390 × 844, normal text, testverktygets simulerade safe area. Byggde `tools/visual-check/build.cjs` med `TASSLA_UI_REVIEW=false` respektive `true`. Ingen träff på kontrollerade stämplar i sidtext eller tillgänglighetsträd, inga rapporterade sidfel. |
| Native, VoiceOver, verklig databas/RLS, externa artiklar, signerad build och distribution | NOT TESTABLE i detta underlag. Varken visuell panelacceptans eller juridiskt klartecken. |

**Renderunderlag.** I vardera läget kontrollerades 20 ingångar samt tom dag, första dagen, hämtfel och Insikter. De 20 var Hem, startguide, framsteg, dagslista, Logga, Träning, Kunskap, Utveckling, Mer, Hälsa, planerad hälsa, pass, profil, redigering, påminnelser, konto, inloggning, profilskapande, inloggningsretur och betainfo. Därutöver 21 detaljlägen och 16 lägen under handlingsprov. Totalt 85 observationer med upprepade vyer, ingen garanti att varje möjlig kombination visats. En publik FAQ-observation gällde laddning. Öppet svar provades med granskningsdata. I granskningsläget innehöll exempeldagen redan aktiviteter och saknade `Planera dagen`. Det försöket ingår inte i antalet. Hela rutinresan kördes i lokal publik konfiguration med tom dag. Kontroll av lokala innehållsfiler i `docs/content` och `supabase/content` hittade inga motsvarande svenska stämplar i JSON eller SQL.

För reproduktion, använd [renderverktyget](../../../tools/visual-check/README.md) med `app.tsx` och separata utdata för respektive läge. Öppna `?screen=home&firstDay=true&state=empty&homeScenario=all-complete` i public. Välj Planera dagen → Morgonrutin → Spara rutin → Klar → första bocken → Visa checklistan → Tillbaka. Båda vyerna visade 1 av 3 i samma syntetiska session. `?screen=log` gav synlig bekräftelse och återställd lista efter Ångra. `?screen=home` och `?screen=knowledge` öppnade samma provtext med skilda returknappar. Det historiska R02-2-provet i `verify.py` förväntar äldre bildmärkning och användes inte som godkännande av dagens app. Skärmbilder och mätningar finns lokalt i chattens bildyta under `evidence-public`, `evidence-review`, `details-public`, `details-review`, `flow-public` och `flow-review`.

**Granskning.** Implementer gick igenom testdiffen och ersatte en första strängtolkning med installerad TypeScript-parser. Oberoende QA PASS med 5/5 och diffkontroll. Oberoende Reviewer PASS för testets skrivväg, API:er och lokala avgränsning. Statiska prov hittar varken alla formuleringar eller serverinnehåll. Compliance skiljer lokal visning från extern distribution. Se källor och kvarstående beslut i GAP och intäktsförslag.

**Nästa föreslagna arbete.** Prova en bekräftad återgång direkt från första rutinen till Hem, med separat prov för sparad mall där dagstilldelningen misslyckades. Inför extern distribution inventeras nåbara versioner, mänsklig kontroll och redaktionellt ansvar. Inga partnerfunktioner har beställts i utvecklingskön.
