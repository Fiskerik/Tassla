# HOME-TRIVIA-23 · 2026-12-23

Plan v1 på 0492f3863b3f9ce721248b28a09600dcee5a3891, risk M. Ägarens tre bilder och uppdrag styr panel 1 och 2. Koordinatorn är ensam skrivägare för denna uppgift. Träningens separata vyer hanteras i TRAIN-CLARITY-23. Produkt och UI-brief rekommenderar automatisk ålder, en väljare och ett lokalt quiz. Critic PROCEED. Hundexpert har sakgranskat tolv fakta om sinnen, anatomi och kroppsspråk. Ingen rådgivning, ny lagring, ändrad profil, ny dependency eller serverändring.

1. Min hundresa visar åldern med samma regel som Hem, dagens datum i aktuell vecka och veckostart vid bläddring. Behåll datum, pilar, tema och åldersurval. Ersätt fokusknappar med en väljare med bock, automatläge och oförändrat urval. Verifiera åldersgränser, datumbyte, val, stängning och återgång.
2. Ersätt omröstningen i Hem med tre alternativ, omedelbart facit med förklaring och källa. Separata svar i minnet för Igår och Idag, svensk dag, återställ vid byte av dag eller konto. Lämna v2-protokoll och lagrade röster orörda. Prova rätt, fel, svep, dagbyte, stäng och öppna igen, även utan anslutning.

Skrivvägar i src/features/home är DevelopmentScreen.tsx, HomeScreen.tsx, ProductWorkspace.tsx och README.md. I src/features/knowledge är de DailyPoll.tsx som ersätts av DailyTrivia.tsx, daily-trivia.ts och README.md. Övriga är tests/daily-trivia.test.mjs, tools/visual-check/app.tsx, tools/visual-check/verify-journey-daily.py, tools/visual-check/verify-poll.py, docs/design/vision-rev02-screen-contracts.md och denna fil. Lokal evidens i projektets outputs/tassla-20261223.

Underlag är Hem §5.1, panel 1 och 2, designregler §14, MVP-kontraktet och arbetsflödet. Riktade prov, RN Web med syntetiska data, pnpm check, diffkontroll, oberoende QA och review. Native och distribution redovisas separat. Befintliga lokala ändringar i kö och andra filer lämnas orörda.

## Checkpoint 1

DevelopmentScreen.tsx, home/README.md och verify-journey-daily.py ändrade. Syntetiskt focus.py PASS i 375×667, 390×844 och 402×874. Dag 140 och 141, ettårsgränsen, vuxen, ogiltigt datum, datumbyte med samma år, långt namn samt välja, stänga och återgå till Automatiskt. Nästa steg är quizet.

## Plan v2

Ägaren bad även om statistik, GitHub-push och att fälla in fotot i Min hundresa. Critic PROCEED. Använd nio frågor med år och tydlig population i samma rotation. Jordbruksverkets hundregister skiljs från SKK:s registreringar. Uppdatera bilden inom befintliga skrivvägar, bevara fas, ålder och den unga hundens tidslinje. Övrig omfattning enligt v1. Kontrollera särskilt att fotot inte tar egen höjd eller flyttar sig när källorna öppnas.

## Lokal kontroll

Alla planerade skrivvägar användes. 30 frågor inklusive nio statistikfrågor. Giltiga källor ligger vid varje facit. Syntetisk RN Web i lokal Chrome med standardskrift, simulerad safe area 0. Lokal byggkopia med webbläsarens Expo-teststöd utanför appen. verify-poll.py passerade offline i 375, 390, 393, 402 och 430 pt med rätt och fel svar, källrad, stängning, svep, flikar och dagbyte. Publika verify-journey-daily.py passerade vid 375, 390, 402 och 430 pt. Separat focus.py bekräftade även stabil bildhöjd när källorna öppnades och att valpens åldersmarkering gick att dölja och återställa. Ingen fristående bildhöjd. UI-granskning, QA och oberoende Reviewer gav lokal PASS för omfattningen. Tidslinjens variabelnamn återställdes efter ett misslyckat källkodstest. Omprov med home-vision, development-screen-model och daily-trivia passerade 17/17.

Nästa kontroll är Git-hookarnas pnpm check och diffkontroll vid commit och push. Inga ändringar i databas, distribution eller tidigare lokala arbetsfiler. Fysisk iPhone, VoiceOver och TestFlight inte provade.
