# TRAIN-CLARITY-23 · 2026-12-23

Plan v1 på 0492f3863b3f9ce721248b28a09600dcee5a3891. Uppdraget utgår från ägarens tre träningsbilder och återkoppling om knappordning. Risk M, lokal presentation av bekräftad progression. Critic PROCEED. Underlag är panel 6, designreglerna §14, MVP-kontraktet och Tasslas konsument- och iOS-stöd.

Implementer är ensam skrivägare för src/features/training/PublishedTrainingScreen.tsx, src/features/training/README.md, tests/training-screen-policy.test.mjs, tests/training-overview.test.mjs, tools/visual-check/verify-training-completion.py, tools/visual-check/verify-training-session-flow.py och denna fil. Koordinatorn hanterar panelkontrakt, slutprov, QA och review separat. Ingen ny lagring, ändrad träningslogik, nya hundråd, beroenden eller ändrade rutter.

UI-brief och acceptans
- I Mina program och Alla övningar visar bekräftat avslut grön bock och Klart. Inga falska markeringar vid okänd status, ångrat delmål eller paus.
- Öppnat program visar status och antal, sedan övningar och repetition. Rekommendationen hör hemma efter tidslinjen.
- I övningen visas sparbesked vid stegräknaren. Samla loggning och mindre delmålsknapp före riktningsval. Låt loggning, bekräftelse och ångra vara skilda åtgärder. Behåll återförsök.
- Kontrollera med träningens Node-tester, lokala RN Web-prov i träningssviterna, pnpm check och diffkontroll. Fysisk telefon och live-databas prövas separat.

Lokal checkpoint. Ägarens förtydligande om mindre Föregående följs i båda riktningarna med länkform och minst 44 pt. Implementerat i skrivvägarna ovan. Tester för rubrikens ordning i översikten söker i den aktuella översikten eftersom Prova något nytt även visas efter ett avslutat program. Första körningen av träningstesterna visade den föråldrade textsökningen. Nästa steg är omprov efter korrigering, RN Web och oberoende granskning.

## Verifiering

Omprov av träning 82/82. Syntetiska verify-training-completion.py, verify-training-session-flow.py och verify-training-continue-progress.py passerade. Testade både programlistor, ordning, separat pass och delmål, ångra, återbesök, okänd status, fel och försök igen. UI-granskning rekommenderade att precisera Ångra. Koordinatorn tog över skrivansvaret för sluttexten Ångra delmål och tillhörande test efter implementeringspasset. Oberoende QA och Reviewer gav PASS för flödet. Slutlig etikett provas separat. Ingen fysisk iPhone eller liveintegration i detta prov.
