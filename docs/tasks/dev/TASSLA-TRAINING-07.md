# TASSLA-TRAINING-07 · Sparat pass och separat delmål vid återkomst

Plan v1 · 2026-12-16 · Bas 520b5fcb58be1fd04c2f27c00d6cc2e5d3cc5949. Uppdraget är att fortsätta med nästa prioritering efter verifierad push. Koordinatorn är ensam skrivare och granskar själv enligt Eriks uppdrag.

P1.1. Visa bekräftade pass även vid återkomst, skilt från bekräftade delmål. Från träningskortet kan ägaren spara ett pass, avstå från att bekräfta delmål, gå tillbaka och öppna samma steg med sparad status. Bekräfta delmål kräver ett eget tryck. Läsning, stängning och återbesök skriver inget. Visa inga obekräftade pass.

Använd befintlig presentation av rätt programversion och aktivt steg. Ingen ändring av råd, sparning, urval, behörigheter eller beroenden. Visa pass för hela programmet vid programnamnet och för aktuellt steg vid stegets position om proven visar att informationen saknas. Ersätt otydliga bekräftelser i samma resa. Behåll knapparna nåbara med tummen.

Skrivvägar är src/features/training/PublishedTrainingScreen.tsx, src/features/training/README.md, tests/training-screen-policy.test.mjs, tools/visual-check/verify-training-continue-progress.py samt plan, rapport, kö, historik och panelkontrakt. Kontrollera pnpm check, git diff --check, python tools/dev_flow.py validate, RN Web med syntetiska data, kontroll av operationsföljd och egen granskning. Jämför panel 6 och hela resan med standardtext.

## Checkpoint · 2026-12-16

Samtliga fyra skrivvägar ändrade och jämförda med startkopior, dessutom plan, kö, rapport, panelkontrakt och föregående leverans i historiken. Föreprovet visade 0 av 3 delmål utan synligt pass på översikten. Programraden visar nu verkligt antal pass i resan. Övningen visar sitt eget antal och Bekräfta delmål har samma namn i båda lägen. Städning av gammal reservtext, villkor och knappnamn i flödet. Inga ändrade sparanrop.

Egen granskning med före och efter vid 390 × 844 samt panel 6. På 390 × 844 och 375 × 667 skrevs ett pass, stängning och återbesök gav ingen extra skrivning, sedan gav separat bekräftelse ett delmål. 14 översiktsfall och 10 passflöden i RN Web, även omförsök, avbrott och 430 × 844. Modellprov skiljer hund, programversion, resa och steg. Riktat 22/22 och pnpm check 959/959. Chattens uppdateringar.html innehåller 19 jämförelser. Ingen iPhone-verifiering, skarp databas eller verkligt hundbyte i en fysisk session. Lokal checkpoint efter föregående push. Nästa lokala uppgift är en enklare tom vy för Insikter.
