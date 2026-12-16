# TASSLA-LIBRARY-06 · Framsteg och fler motiv

Plan v1 · 2026-12-16 · Bas a94c7d24e363d0ba6920486b9a3c8bc3bd3dfb92 med föregående lokala checkpoint. Koordinatorn är ensam skrivare och granskar själv på Eriks uppdrag. Startkopior före ändring i chattens daily3/before6.

Hem, Mer och Kom igång. Gör framstegen lättare att läsa och ge olika uppgifter egna motiv.

Befintliga navigationsvägar och bildytor. Egen prövning mot Hem, panel 1–2 och stödvyer. Granska före och efter lokalt. Appen behåller sina stillbilder och behöver ingen ny spelare. Separat kopia av bildbiblioteket med förhandsvisning i chattens bildyta. Spara checkpoint efter Framsteg och före commit.

## Skrivvägar och kontroll

- `src/features/home/HomeScreen.tsx`
- `src/features/home/README.md`
- `tests/home-vision.test.mjs`
- `tools/visual-check/verify-daily-journey.py`
- `tools/visual-check/verify-traction-home.py`
- `tools/visual-check/verify-vision-r02-home-panels.py`
- `src/features/more/MoreScreen.tsx`
- `src/features/onboarding/StartGuide.tsx`
- `tools/visual-check/verify-start-guide.py`
- `docs/design/start-guide-illustrations.md`
- `assets/images/README.md`
- `assets/images/library-profile.jpg`
- `assets/images/library-journal.jpg`
- `assets/images/library-window.jpg`
- `assets/images/library-home.jpg`
- `assets/lottie/daily-journal.json`
- `assets/lottie/walk-ball.json`
- `assets/lottie/new-milestone.json`
- `assets/lottie/water-bowl.json`
- `assets/lottie/read-guide.json`
- `assets/lottie/reminder-bell.json`
- `assets/lottie/README.md`
- `tests/tassla-illustrations.test.mjs`

Dessutom plan, kö, rapport och panelkontrakt. Inga nya beroenden, råd, ändringar i sparning, distribution eller behandling av uppgifter.

Direktväg till dagens framsteg med diagramikon, riktig räknare och minst 44 pt. Oförändrat tillgängligt namn och återgång. Sex egna Lottie-motiv för biblioteket och fyra lokala stillbilder i passande vyer. Kontrollera återgivning, bildkällor och att rörelse är frivillig i galleriet. pnpm check, git diff --check, python tools/dev_flow.py validate, Syntetiska RN Web-prov och egen granskning enligt Eriks uppdrag.

## Checkpoint 1

Hem använder grön diagramikon, kort räknare vid fullständigt underlag och befintligt tillgängligt namn. Kontroll av 44 pt, 1/3, öppning, retur och dagsflödet passerade på 390 × 844 samt 375 × 667. Nästa steg är de nya bildkällorna, Lottie och galleri.

## Checkpoint · 2026-12-16

Alla angivna filer ändrade. Granskade före och efter för Hem, panel 1, framsteg och återgång samt Kom igång. Diagrammet och 1/3 har kvar tillgängligt namn. Fyra nya stillbilder är kopplade till Hem, Logg, Mer och tomt innehåll. Sex nya vektoranimeringar i assets/lottie med 36 renderade rutor vardera i Lottie Web. Chattens bibliotek innehåller nio illustrationer och åtta animationer med manuell uppspelning. Provade länkar, avkodning, Minska rörelse och båda guidehöjderna. Städade bildval och gamla kontrolltexter. pnpm check 957/957 och RN Web godkända lokalt. Ingen ny spelare eller native-verifiering.

Isolera ändringarna sedan startkopiorna före commit och push. Fortsätt därefter med träningspass och separat delmål.
