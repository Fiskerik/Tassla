# Stillbilder i startguiden

## Syfte

Tränings- och kunskapssteget i den frivilliga **Kom igång**-guiden visar en liten dekorativ stillbild vardera. Träning använder motivet hemmaträning och Kunskap använder vila och läsning. Bilderna kommer från det lokala Tassla-bildbiblioteket och har proportionerligt skalats till 1200 × 800 JPEG.

## Ingång och dataflöde

`StartGuide.tsx` visar `EditorialImage` vid aktiv flik för Träning eller Kunskap. Övriga steg har ingen bild. Bilden ligger i en 96 × 64 pt-yta, följer bildens 3:2-format och är dekorativ, så den är dold för VoiceOver/TalkBack. Texten och startguidens knappar behåller sina roller och funktioner.

## Utveckling och verifiering

Ingen asset-hämtning, miljövariabel eller ny dependency krävs. Kör `pnpm check` och `git diff --check`. `EditorialImage` använder installerade `expo-image`-komponenten och dess lokala bundlade källa.

Motiven är dekorativa och föreställer inte profilhundar. De gör inga påståenden om hundens känslor, lydnad eller träning. Native rendering verifieras separat från RN Web.
