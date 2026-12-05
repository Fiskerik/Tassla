# IOS-UX-TOUR-PASS-01

Bas `1c2883723552a63812d324f6c75ff12c9267c567` med lokala ändringar från IOS-UX-FINISH-01. Uppdrag 2026-12-01. Arbeta i små delar. Standardprov 390 × 844 i RN Web med normal text och separat kort yta. Tidigare render sparas som daterat underlag. Samlad bildöversikt leder till aktuell render för berörda vyer.

## A — Startguide vid huvudmenyn

Risk M. Ersätt helskärmsmodalen med ett kompakt, frivilligt tips precis ovanför den riktiga huvudmenyn. Liten tillfällig puls på aktiv flik, statisk markering vid Minska rörelse. Tipset kan öppnas och stängas. Fem korta steg följer synlig flik. Nästa använder ordinarie flikväxling. Alla flikar förblir tillgängliga och användaren kan välja sin egen ordning. Avslut från valfri flik lämnar användaren kvar. Mer öppnar guiden igen. Sätt engångsstart efter första bekräftade hundprofil med befintliga kontospärrar. Ingen lagring, mätning eller ny data.

Skrivvägar `src/features/onboarding/StartGuide.tsx`, `src/features/onboarding/README.md`, `src/components/ui/BottomNav.tsx`, `src/features/home/AppFlow.tsx`, `src/features/home/ProductWorkspace.tsx`, `src/features/more/MoreScreen.tsx`, `tools/visual-check/app.tsx`, `tools/visual-check/verify-start-guide.py`, `tests/start-guide.test.mjs`, befintlig källa till avhängigt route-test om det behöver justeras. En skrivägare. Prova fristående aktiv flik, öppen och stängd bubbla, Alla fem flikar, guiden genom Mer, skip och vanlig navigation med och utan Minska rörelse. Ingen aktiv guide i underliggande redigeringsvyer.

Critic gav PROCEED efter kontroll av engångsstart efter bekräftad första profil. Inläst befintlig profil startar ingen guide. Steget härleds från den faktiskt visade fliken. UI Critic såg 390 × 844-föreunderlaget och föreslog kort tips vid menyn.

## B — Dagens framsteg och aktuella renderbevis

Risk L. Referensbilden avser ett tidigare separat utseende för Dagens framsteg. Ersätt den stora dekorbilden med en kompakt räknare och en horisontell progressbar. Behåll källstatus, säker sparåterkoppling och den tidigare bekräftade animationen med reducerad rörelse. Använd samma kvadratiska träningsstatus som Checklistor. Behåll verkliga listan över klart och kvar, statusläsning, öppning av träning och tillbakaväg. Avgränsade skrivvägar `src/features/home/DailyProgressScreen.tsx`, `tests/daily-progress-screen.test.mjs`, `tools/visual-check/verify-vision-r02-home-panels.py`, `tools/visual-check/verify-daily-ring-motion.py`. Normaltextbilder visar aktuell skärm, oskalade 390 × 844, samt relevant jämförelse. Äldre bevis behålls som historik och märks i index.

## C — Tassla-pass som rapport

Bevara den lokala exporten, det frysta urvalet, den ägarinitierade delningen och dokumentets befintliga fält. Gör rapporten lätt att skanna. Visa ett separat märkt exempel med syntetiska loggrader. Personligt hundfoto förutsätter stöd för ägarens egen bild.

### C1 — Rapportlayout

Tryckbar A4 med personlig rubrik bara om profil är vald, nyckeluppgifter inkl. känd vikt, kronologisk tabell för redan utförda hälsohändelser, tydligt skapandedatum och omfång. Vid längre rapport får rader bryta mellan sidor utan avklippta anteckningar. Exporterar befintligt fryst snapshot lokalt. Inga nya bild- eller datakällor. `src/features/passport/passport-model.ts`, befintlig README och `tests/passport.test.mjs` vid konkret regressionsprov. Browser-PDF plus bild jämför samma syntetiska underlag före och efter.

### C2 — Syntetiskt exempel med vardagsmönster

Betainformationen anger att härledda logguppgifter inte exporteras. Compliance medger ett syntetiskt PDF-exempel och kräver granskning av rättslig grund och uppdaterad information inför aktivering för användardata. Exemplet körs i `tools/visual-check/` och har ingen koppling till produktionsdata, skärm eller delning i appen. Visa en veckas antal för tre loggtyper och median mellan positiva kissintervall samma dag. Använd minst tre intervall från minst två dagar och märk rapporten som syntetisk. Beskriv källan och att oregistrerade händelser kan saknas. Verifiera att det märkta exemplet har ett loggavsnitt och att ordinarie PDF bara visar de godkända fälten.
