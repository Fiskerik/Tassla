# TASSLA-PROFILE-13 · Mer, Hundprofil och Utveckling

Bas b80cea007fac554b27c2e3e90e594fc7937e5364. Lokal Hälsa och tidigare ändringar bevaras. En resa med tre uttryckligen beställda ytor. Koordinatorn är ensam skrivägare med egen granskning enligt Eriks uppdrag. Risk M för navigering. Använd befintlig hund och urval, skydd för konto och aktiv hund, redaktionella bilder, navigationshistorik, designregler, upplevelsekontrakt, panel 2 och stödskärmskontrakt. Inga nya råd, ändamål, dataanrop, beroenden, delning eller ändrad profilskrivning.

## Före och mål

Föreprovet visar olika profilbilder, en statisk tass på profilkortet, merutrymme för befintliga sparade uppgifter och små filter utan centrering. Hem markeras även när Utveckling öppnas från Mer via Hundprofil. Prioritera direkt tillgång, rätt markerad flik och återgång.

- Mer visar aktiv hund och direktval till Utveckling. Profil och direktväg bevarar ursprungsfliken genom läsning och återgång. Behåll utloggning, inställningar, guide och övriga vägar.
- Hundprofil visar redan sparade uppgifter med en gemensam illustration, redigera, hundväljare och Visa utveckling. Ingen gissning om flytt eller saknade uppgifter.
- Utveckling visar fasval med en centrerad rad per val även vid smal bredd, lästips med samma bildutsnitt som Kunskap och kort rörelse som följer Minska rörelse. Behåll vuxen, okänd ålder, källor och felvägar.

## Skrivvägar och bevis

- src/features/more/MoreScreen.tsx
- src/features/more/README.md
- src/features/onboarding/DogProfileScreen.tsx
- src/features/onboarding/README.md
- src/components/ui/DogCard.tsx
- src/features/home/DevelopmentScreen.tsx
- src/features/home/ProductWorkspace.tsx
- src/features/home/main-navigation.ts
- src/features/home/README.md
- tests/home-panel-routes.test.mjs
- tests/development-screen-model.test.mjs
- tools/visual-check/app.tsx
- tools/visual-check/verify-profile-journey.py

Därtill plan, kö, rapport och skärmkontrakt. Före och efter i webbprovet, kontroll av olika åldrar, redigering och retur, smal vy, rörelse, länk till rätt guide, pnpm check, git diff --check och kövalidering. Separata prov behövs för fysisk iPhone och verklig server.

## Kontrollpunkt 2026-12-17

Mer öppnar Utveckling direkt eller via Hundprofil. Både läsning och återgång behåller rätt ingång. Samma dekorativa illustration används i Mer och Hundprofil. Profilen visar befintligt kön och planerat hemkomstdatum när de är angivna. Vuxenvyn använder den befintliga bilden dog-welcome.jpg. Guider återanvänder Kunskaps omslag och bildfokus. Vid egen granskning korrigerades ett typfel i den valfria porträttstilen, en felaktig flikmarkering och ett fasval som hamnade på en andra rad vid 375 punkter. Profilskrivning och datalager är oförändrade.

pnpm check 971/971, git diff --check och kövalidering utan fel. I RN Web med testdata gav verify-profile-journey 12 kontroller vid 375, 390, 402 och 430. verify-daily-journey passerade vid 390 och 375. Provat hundväljare, öppna och lämna redigering, valda flikar, guide med retur, okänd ålder, vuxen, lång ras, källor och oberoende återförsök. Vid Minska rörelse var fasbytet omedelbart. Före/efter i daily3/hundprofil.html, referens jämförd i daily3/rev13-development.png. Prov med och utan lästips använder olika syntetiska urval. Lokal osignerad iOS-export dist/ios-profile-13 med 82 resurser, granskningsinnehåll avstängt.

Egen granskning enligt ägarens instruktion. Ingen commit eller push av denna del. Nästa prov är att på iPhone med testserver byta mellan två hundar, återläsa profilen, öppna en artikel från båda ingångarna och prova retur och VoiceOver. Verkligt hundbyte, signerad build och TestFlight har inte verifierats.
