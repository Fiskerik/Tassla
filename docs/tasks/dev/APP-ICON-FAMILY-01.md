# En ikonfamilj för Hem, bottenmenyn och Logga

Plan v1.1, 2026-12-13. Bas `bccfe79f9d9f75ba42fbb6501f47a657c78c3015` på `codex/tassla-daily-ux` med föregående lokala `APP-FEEDBACK-DEC12` som förutsättning. Ägaren vill att Hemgenvägarna, bottenmenyn och symbolerna i Logga hör ihop i stil och form. Risk L. Färger och semantiska handlingar följer designreglernas §7, Hem-kontraktet och panelerna 1 och 5 i rev02. Behåll lokal arbetsdifferens från föregående checkpoint.

## Scope och skrivägare

- Implementer har ensam skrivansvar för integration i `src/components/ui/TasslaIcon.tsx`, `src/components/ui/DestinationTile.tsx`, `src/components/ui/BottomNav.tsx`, `src/components/ui/IconChip.tsx`, `src/components/ui/Toast.tsx`, `src/features/puppy-log/LogScreen.tsx`, `tests/log-calendar-policy.test.mjs`, `tests/ui-library-policy.test.mjs`, `tests/ui-r02-04-panelhelhet.test.mjs`, `tests/toast-compact-policy.test.mjs` och `tools/visual-check/verify-flow-log.py`.
- Bildförarbetet är fryst. Koordinatorn tog fram `assets/images/icons/home.png`, `assets/images/icons/more.png`, `assets/images/icons/pee.png`, `assets/images/icons/poop.png`, `assets/images/icons/food.png`, `assets/images/icons/sleep.png`, `assets/images/icons/awake.png`, `assets/images/icons/walk.png`, `assets/images/icons/water.png`, `assets/images/icons/accident.png`, `assets/images/icons/add.png` och `assets/images/icons/saved.png`. Originalen `home-shortcut-log.png`, `home-shortcut-training.png` och `home-shortcut-knowledge.png` används från de dokumenterade bildvägarna i föregående lokala checkpoint. [Bildkälla och arbetssätt](../../../assets/images/README.md)
- Koordinator äger taskplan, kö, kontraktsnotering och checkpoint samt bilderna från QA-körningen.

## Acceptans

1. Hemknappar och motsvarande bottenflikar visar samma tass, hatt och bok. Hus och fyra rutor matchar familjens mjuka former. Alla fem etiketter och ikoner är centrerade med lika fördelning på normalbredd och en tydlig vald markering. Anpassa vid trångt utrymme för att behålla etiketter och minst 44 pt tryckmål. Startguidens markering och fliknavigation fortsätter att fungera.
2. Logga återanvänder samma symbol per händelsetyp i snabbval, Fler typer, Lägg till, tidslinje, typen i redigering och enkla mönster. Kiss har tre gula droppar och Vatten en blå. Klassificerade olyckor respektive äldre okända har separata symboler och tillgängliga namn. Flikens fyra rutor återkommer i Fler typer. Lägg till har ett plus och bekräftad sparning får en bock ur familjen. Kalender, pilar, back och stängning är funktionella standardkontroller med gemensamt linjespråk.
3. Befintliga lokala bilder, `EditorialImage` och tokens styr rendering och skala. Dekorativa ikoner läses ihop med textkontrollernas befintliga namn, inte som extra fokusmål. Ingen ny dependency, ändrad navigationslogik, dataskrivning eller distribution. Generella UI-varianter utanför uppgiften bevaras.
4. Jämför normal RN Web 390 × 844 samt riktad 375 × 667, med Hem och Logga sida vid sida mot tidigare render och panel 1/5. Prova alla flikar, vald markering, press, snabbval → bekräftelse → händelserad → redigerare → tillbaka, Fler typer och klassificering. Kör `pnpm check` och `git diff --check`. Native iPhone redovisas separat. UI Critic, QA och Reviewer är skrivskyddade.

## Visuell brief

UI Critic öppnade panel 1 och 5 med före-render, samt det nya arket. Största avvikelsen var att mjuka bildmotiv på Hem mötte linjeglyfer i bottenmenyn och flera ikonstilar i Logga. Behåll 44 pt bildmotiv på Hem, cirka 28–32 pt i nav och läslig text i samtliga storlekar. Visa vald flik även med samma färgikon och prova motivens optiska storlek i faktiska händelserader. Använd mörk markering med tydlig kontrast.

Critic PROCEED med förtydliganden. Bildförarbetet är fryst före integrationen. Endast Loggas bekräftade toast väljer bildbocken. Prova aktiv och inaktiv bottenmeny i verkliga storlekar, med enhetlig optisk tyngd och tydlig markeringskontrast. Läs ut bilden i samma storlek som den visas och undvik att en extra bakgrundsplatta konkurrerar med motivet.

## Checkpoint

Bildkällor och prompt, verifiering och eventuella kvarstående avvikelser registreras efter stoppunkterna. Inga ändringar på äldre lokala uppgifters filer utanför de angivna sökvägarna.

Tolv nya lokala PNG-resurser väger tillsammans 304 226 byte. De tre ursprungliga Hemmotiven återanvänds också i nav. UI Critic såg före/efter mot panel 1 och 5, kort Logga och valda flikar. Alla sex delar i §14 punkt 16 bedömdes Ja. Den egna mörka ramen skiljer vald flik från övriga och symbolerna är läsbara i fönstrets verkliga storlek.

Oberoende QA körde den syntetiska browserresan i 390 × 844 samt riktat 375 × 667. De fem navvägarna, minst 44 pt tryckmål, gemensamma motiv i Hem och nav, Loggas snabbval, Fler typer, bekräftelse, historik, typval, manuell registrering och samtliga olyckskombinationer passerade. Markeringskontrasten överstiger 3:1 och texten 4,5:1. Bevisen ligger i chattens bildyta under `ikonfamilj`. `pnpm check` 942/942 och `git diff --check` passerade. Native iPhone och faktisk VoiceOver är separata prov.

Oberoende Reviewer gav PASS för den deklarerade ikonändringen, samtliga återanvända motiv och avgränsningen av standardvarianterna. Det tidigare datumflyttet och övrigt arbete i checkouten hör till andra checkpoints. Ändringen är verifierad lokalt.

Hela `tools/visual-check/verify-flow-log.py` passerade efter att det äldre provet uppdaterats till de illustrerade assetkällorna och den befintliga datumtexten på manuellknappen. Bekräftat resultat omfattar historikdatum, manuell sparning, dublettspärr, ångra, mönster, långtrycksredigering, kalender och vybredder 360–430 pt.
