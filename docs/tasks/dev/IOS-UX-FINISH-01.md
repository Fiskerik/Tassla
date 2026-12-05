# IOS-UX-FINISH-01 — Checklistrad, startguide och slutöversyn

Plan v1.1. Bas `1c2883723552a63812d324f6c75ff12c9267c567` på `codex/tassla-daily-ux`, med lokala pågående ändringar enligt [IOS-UX-APP-01](IOS-UX-APP-01.md). Mandat är ägarens uttryckliga beställning 2026-11-30. Bevara iPhone-upplevelsen först, delade tokens, riktig sparstatus och befintliga produktvägar. Scope omfattar produktvyerna i den planen som återstår och den uttryckligen beställda valfria startguiden. Ingen ny lagring, telemetri, samtyckesändring, dataadapter, dependency eller publicering.

## A — Enhetlig status i Checklistor

Risk L. Den större cirkeln kommer från ett presentationsundantag för Hem som följde med in i Checklistor när raderna återanvändes. I Checklistor ska träningsstatus ha samma storlek, placering och hörnradie som rutinrutan. En liten träningssymbol betyder övning att öppna. Bekräftad status ger den gemensamma gröna bocken. Hela träningsraden är en knapp till övningen. Rutiner behåller sin separata kryssruta. Bevara Hem-undantaget och befintlig träning och progress.

- En implementerare äger `src/components/ui/DailyActivityItem.tsx`, `src/features/home/DailyChecklistScreen.tsx`, `tests/daily-activity-ui.test.mjs` och den berörda äldre assertionen i `tests/home-vision.test.mjs`. Koordinatorn äger plan, skärmkontrakt, kö och bildbevis. Läs panel 4, designregler §4 och §14 samt det äldre hemundantaget i `VISION-R02-HEM-2-3-8-2026-10-21-v16.md`.
- Acceptans vid 390 × 844. Fyrkant och vänsterkant linjerar i dagens lista. Träningsraden kan öppna exakt källsteg före och efter bekräftelse. Ingen kryssrutesemantik eller egen sparning. Separata rutinknappar och synlig räknare bevaras. Jämför före och efter med panel 4 och prova status på Hem separat.

UI Critic såg före-rendern och bekräftade att 28 × 28-ringen bröt den 20 × 20 stora statuskolumnen. Rekommenderade kvadrat med liten träningssymbol och oförändrad knapp. Critic gav PROCEED för avgränsningen.

Lokal checkpoint. Oberoende UI Critic, QA och Reviewer gav PASS för samma markör i ofärdigt och bekräftat läge. Chrome vid 390 × 844 visade 20 × 20, linjerad med rutiner, en tryckbar träningsrad och rätt övning i båda lägena. Dagens framsteg visade fortsatt sin tidigare 28 pt-status. `pnpm check` 937/937. [Före och efter](../../design/evidence/ios-ux-finish-01/checklist/README.md)

## B — Valfri startguide

Risk M för ny presentationsresa i befintlig registrering och Mer. Guiden visas efter den bekräftade första hundprofilen. Tre korta steg beskriver Hem, Logg och Träning. **Hoppa över** fungerar från varje steg. **Klar** avslutar. Båda leder till Hem vid första tillfället. **Kom igång** i Mer öppnar samma guide från steg ett och stänger tillbaka till Mer. Återbesök och extra hundar öppnar den inte automatiskt. Ett avbrutet första besök kan fortsätta till befintligt Hem. Guiden skriver inget och använder vanliga ikoner och befintliga foton. Den ska kunna läsas med hjälpmedel och användas utan animation. Den ändrar inga villkor eller hunduppgifter.

- Skrivvägar `src/features/onboarding/StartGuide.tsx`, `src/features/home/AppFlow.tsx`, `src/features/more/MoreScreen.tsx`, `src/features/onboarding/README.md`, `tools/visual-check/app.tsx`, `tests/start-guide.test.mjs` och `tools/visual-check/verify-start-guide.py`. En implementerare äger alla produkt- och testfiler. Koordinatorn äger plan, kontrakt, kö och renderbevis.
- Tekniskt kontrakt. Återanvänd `BottomSheet`. Avgör första profilen före uppdatering av hundlistan och efter den befintliga kontogenerationens spärr. Befintlig lyckad callback startar guiden endast om den lokala hundlistan är tom och registreringen gäller den första hunden. En upprepad callback ser redan hunden i listan. En oklar första skrivning får börja guiden först vid senare bekräftelse i samma resa. Appstart från en redan sparad profil öppnar Hem. Extra hundar öppnar ordinarie vy. Mer äger omvisningen lokalt. Guidens vy monteras på nytt med steg ett vid varje öppning.
- Acceptans. Bekräftad första profil → guide → tillbaka mellan steg, Hoppa över eller Klar → Hem. En misslyckad eller ännu oklar profilskrivning behåller sitt befintliga besked. Källtest kontrollerar att extra hund, dubbla callbacks och äldre kontogenerationer inte startar guiden. Mer → guide → X, bakgrund eller Klar → Mer. Tryckytor, rubrik och stegstatus provas vid 390 × 844 samt kort vy. Syntetiskt browserprov skiljs från live på fysisk iPhone.

Product bedömde en kort introduktion IN MVP enligt ägarens beställning. Den kräver inga nya uppgifter eller lagrad visningsmarkering. Läs designregler §16, MVP-onboarding, `AppFlow`, `MoreScreen` och befintligt sheet-kontrakt. Critic gav PROCEED med kontosäker trigger, dublettprov och kontroller av alla stängvägar. Architect gav APPROVE för v1.1 med lokala visningslägen i AppFlow och Mer. UI Critic såg den befintliga Mer-vyn och första hundprofilen i 390 × 844 och rekommenderade tonade ämnessymboler, primär handling i fast nederkant och en kompakt Mer-rad. Security granskar den befintliga kontogenerationsspärren mot sena callbacks i slutdiffen.

Lokal checkpoint. Guiden och Mer ingår i produktens vanliga vyer. En äldre kontogeneration, redan känd hund eller upprepad bekräftelse passerar inte öppningsvillkoret. Security ACCEPT för lokalt kontoscope. UI Critic såg de tre stegen och Mer-raden. Oberoende QA körde om browserprovet och Reviewer gav PASS för guide, callback och återgång. Åtta kontrollgrupper vid 390 × 844 och 390 × 667, fyra riktade Node-tester och `pnpm check` 937/937. Automatisk öppning är verifierad i källan. VoiceOver, systemback och livekontots registrering är separata enhets- och integrationstester. [Bilder och resultat](../../design/evidence/ios-ux-finish-01/start/README.md)

## C — Slutöversyn av återstående ytor

Följ [IOS-UX-APP-01](IOS-UX-APP-01.md) del 4–7 och bedöm de påbörjade lokala layouterna innan ytterligare ändring. Utveckling, Kunskap/läsare/FAQ/checklistor, Mer och stödet samt registrering/profil/konto får evidens för hela den relevanta resan. Korrigera konkreta problem och bevara redan provad layout där flödet är tydligt. Spara aktuell före/efter och nästa exakta steg per del. Skilj iPhone på enhet, lokala syntetiska prov och live-data.

### C1 — Stöd där första vyn behöver förtydligas

Basen ovan med aktiva separata A och B. Inventering av 14 faktiska stöd- och panelvyer i RN Web vid 390 × 844. Tre problem går att lösa i befintliga vyer utan att flytta data, publicera text eller ändra sparning. Risk L för avgränsad presentation. Den medicinska och integritetsrelaterade texten bevaras. Relevanta tidigare genomgångar i `DAILY-UX-02.md`, stödskärmkontraktet och respektive README gäller.

| Vy | Observerat och avsett | Acceptans |
|---|---|---|
| Planerad hälsa | Tvåradig titel upptar toppen. Sidostatus som **Passerat datum** tränger ihop en lång posttitel. Använd kort sidrubrik **Planerad hälsa**, samla datum, tid och status under posttiteln. Behåll kort förklaring och full befintlig information. | Rubrik och ordinarie posttitlar ryms vid 390. Förfallna och kommande uppgifter går att urskilja utan en smal statuskolumn. Öppna exakt plan, prova sparning, avbryt och korrekt återgång via befintliga formulärprov. |
| Tassla-pass | Alternativet att välja vad som delas ligger efter den långa förhandsvyn. Lägg det tidigt före dokumentet, ersätt den duplicerade uppmaningen ovanför och låt **Dela som PDF** ligga efter förhandsvyn. | Valet är åtkomligt i första vyn även när många hälsorader visas. Ett urval visas i förhandsvyn och hindrar delning när inget avsnitt finns. Verklig systemdelning provas separat. |
| Betainfo | Varje avsnitt ligger i en egen tonad meddelanderuta. Använd en läsvy med rubriker, typografi och diskreta avdelare. | Hela informationen och e-postlänken består. Felbesked för länken och tillbaka till Konto fungerar. |

En implementerare äger `src/features/health/PlannedHealthScreen.tsx`, `src/features/passport/PassportScreen.tsx`, `src/features/account/BetaInfoScreen.tsx`, `tools/visual-check/verify-health-edit-forms.py` och `tools/visual-check/verify-checklist-filters.py` för ändrade titelassertions. Koordinatorn äger denna plan, skärmkontrakt och bildbevis. Övrig stöd- och panellayout verifieras mot befintliga arbetsvägar i C2.

Critic gav PROCEED med krav på säkra spärrar för Tassla-pass vid ingen vald uppgift eller oläst vald källa. UI Critic såg före-renderingarna och bedömde att alla tre ändringar förbättrar ordning och läsbarhet. Behåll PDF-spärrar och status eftersom båda använder den valda förhandsbilden.

### C2 — Tillgängligt språk i Hem och Kunskap

I webbrenderingen tilldelas utvecklingsknappen ett namn som utelämnar den synliga fasen. Det befintliga native-hintet kom inte med i webbläsarens hjälpmedelsträd. Inkludera fasen i själva tillgänglighetsnamnet så att både läsning och aktivering kan utgå från den synliga texten. Behåll kort text och datumlogik. FAQ visar redan skillnad mellan visa och dölj i namnet. Exponera dessutom boolesk öppningsstatus med `aria-expanded` så att syntetisk RN Web och native använder samma semantik.

Risk L. Exakta skrivvägar `src/features/home/HomeScreen.tsx`, `src/features/knowledge/FAQScreen.tsx` och `tools/visual-check/verify-vision-r02-home-panels.py`. Inga nya datafält och ingen visuell ändring. Kontrollera tillgängligt fasnamn och exakt rutt samt fråga → öppet svar med källor → stäng → återgå till biblioteket. Övriga befintliga vyer får funktionsprov och kort notering om layouten behålls.

### Slutprov

- Planerad hälsa visar rubrik, datum och planstatus tidigare. Det fokuserade formulärprovet öppnade exakt plan från Hälsa, provade avbryt och sparning och återgick till samma flik. Tassla-passets avsnitt uppdaterade den faktiska förhandsvyn i fixturen. Delning var spärrad vid tomt urval, laddning och fel. Betainfo behöll alla textavsnitt, kontaktlänk, det syntetiska felbeskedet och retur till Konto.
- `verify-health-edit-forms.py` 9/9. `verify-checklist-filters.py` 19/19, inklusive återgång från exakt hälsoplan och läsbehörigt träningssteg. Fixturens datum är nu fast så samma veckoutfall kan provas på måndagar. Utvecklingsprov 72/72 i den uppdaterade panel-fixturen, inklusive vuxenläge och fel, valp, guide/scrollretur samt tillgängligt fasnamn.
- Kunskaps sök- och läsprov passerade i fyra layouter. Kompletterande 390 × 844-prov visade källor, FAQ:s booleska öppningsstatus och bibliotekets retur. Den särskilda syntetiska faschecklistan bekräftade ett sparanrop och 1 av 3 i både detalj och översikt efter tillbaka.
- Direktprov av Mer visade alla fem befintliga ingångar och tillbaka, synligt tidsfält i Påminnelser, namnfält och uppdaterad tillgänglighet för Spara i Hundprofil, spärr på tom första profil, Google- och e-postingång samt väntande och misslyckad inloggning. Åtta stödskärmar renderades på nytt utan sidfel. Den befintliga kompakta layouten krävde ingen ytterligare synlig korrigering där.
- Slutlig produktkontroll `pnpm check` 937/937, lokal iOS JavaScript-export, diff och kövalidering passerade. Oberoende UI Critic såg de tre före/efter-jämförelserna utan blockerande fynd. [Samlad bildöversikt](../../design/evidence/ios-ux-finish-01/README.md)

Lokal slutcheckpoint 2026-11-30. Oberoende QA körde om hela sviten och de nio hälsoproven och såg slutbilderna. Reviewer gav PASS för presentationsändringarna och de befintliga hälsodata-, PDF- och kontogränserna. Betainfos tre fullständiga textstycken jämfördes ordagrant mot basen. Del A, B och C är klara i den lokala arbetsytan. Automatisk registrering och delning på fysisk iPhone, native hjälpmedel och verklig tjänst återstår för enhets- och releaseprov.
