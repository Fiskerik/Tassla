# TRAINING-IMAGE-FRAME-01

Planversion 1, bas `c80564341f805b51245353fea04511840c0b312d`. Ägarens iPhone-bild visar himmel i träningshjälten och suddiga utsnitt i två rekommendationsbilder. Risk L. Samma bildkomponent används för hjälte och rekommendationsrader. På iOS tilldelar React Native Image bundlade bilder filens bredd och höjd före anroparens stil. En absolut stil med fyra kanter saknar explicit bredd och höjd. Förklara detta som den sannolika orsaken till att stora original klipps av sin kortyta. Förebilden i RN Web är separat och behöver inte reproducera det native-specifika felet.

Ge översiktens `OverviewImage` en uttrycklig bredd och höjd som motsvarar ramen. Behåll `cover`, rundning, lokal källa och befintlig felikon. Kontrollera hjältebilden, två rekommendationer och att respektive övning öppnas med rätt bild. Träningsprogress, ämnesval, tillstånd, text, detaljens befintliga fokusberäkning samt bilder och data utanför Träning ändras inte. Befintliga bilder innehåller rätt motiv och ska återanvändas.

Skrivvägar för skrivägaren är `src/features/training/PublishedTrainingScreen.tsx`, `src/features/training/README.md`, `tests/training-screen-policy.test.mjs` och `tools/visual-check/verify-training-program-images.py`. Koordinatorn äger plan och evidens. Acceptans: explicit storlek som överstyr React Natives iOS-originalmått, kontrollerad cover i riktig ram vid 390 × 844 i 2×, två bildrader, rätt detaljbild och synlig fallback vid avkodningsfel. Kör `pnpm check` och diffkontroll. Fysisk iPhone krävs för att bekräfta att det observerade native-felet är borta i en ny build.

UI Critic öppnade ägarens iPhone-bild, referenspanel 6, RN Web-förebilden och originalfotona. Motiven är intakta i originalen och på webben. Den avsedda ändringen låter samma bildram styra hjälte och rekommendationsbilder utan ändring av kortens komposition.

## Verifiering

- `OverviewImage` anger nu både bredd och höjd efter den absoluta positioneringen. Kontroll av installerad React Native bekräftar att anroparens stil har företräde över filens originalmått på iOS.
- Syntetiskt Chrome-prov vid 375, 390 och 430 pt bredd bekräftade att både den stora bilden och två rekommendationsbilder fyller sina ramar inom en pixel. Rekommendationsraderna öppnade varsin övning med rätt bild. Ett avbrutet bildanrop vid 390 × 844 i 2× visade träningssymbolen. [Skärmbilder och paneljämförelse](../../design/evidence/training-image-frame-01/README.md)
- `pnpm check` 939/939, riktad svit 11/11 och diffkontroll passerade. Visuell REVIEW och oberoende QA bekräftade resultatet i RN Web. Beskärningen på iPhone behöver bekräftas i en ny signerad build.
