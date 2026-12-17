# TASSLA-DAILY-10 · Planera dagens rutiner direkt från Hem

Bas 7c465243460cd75c523b521811e7aea860a463f0. Koordinatorn skriver och granskar själv enligt Eriks uppdrag. Skrivvägar enligt kön samt plan, kö, rapport, historik och panelkontrakt. Befintliga dagsval, ikonkopplingar, behörigheter, API och datalager bevaras. Läsunderlag är Hem-kontraktet och gällande designregler. Ingen ändring av andra lokala arbeten eller distribution.

- Behåll Visa listan och första dagens flöde. Öppna rutiner från en känd, redan planerad dag på Hem med ett tryck.
- Lägg till en befintlig rutin direkt från översikten. Med idag kräver en dagskopia. Bevara detalj, redigering, återställning och bekräftelse inför borttagning.
- Gör det tydligt hur en punkt läggs till när en rutin skapas eller ändras. Kontrollera återgång, avbryt och sparade ikoner.

Kontroller omfattar pnpm check, git diff --check, python tools/dev_flow.py validate, RN Web med syntetiska data och jämförelse mot panel 1 och 4. En fysisk telefon kan bara verifieras om en enhet är tillgänglig.

Plan v2. Kontroll av anropsvägar visade att listvyn också behöver vidarebefordra lässtatus. DailyChecklistScreen ingår så att snabbvalet spärras vid laddning och fel där också. Omgranskat mot båda ingångarnas dataflöde.

## Kontrollpunkt 2026-12-17

Lokalt utfört från 7c46524. Fyra tryck blev två för att lägga till en sparad kvällsrutin på en dag med fem uppgifter. Kontroll med lokala testdata, formfokus, avbrott, bock och återgång dokumenteras i rapporten. Nästa prov på telefon gäller tangentbord och VoiceOver vid ny punkt samt synlig uppdatering efter verklig dagsläsning.
