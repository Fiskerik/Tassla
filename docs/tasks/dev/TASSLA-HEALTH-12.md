# TASSLA-HEALTH-12 · Hälsa

Bas b80cea007fac554b27c2e3e90e594fc7937e5364. Koordinatorn är ensam skrivägare med egen granskning på uppdrag av Erik. Risk H på grund av hälsoytan. Avgränsning till presentation, befintliga vägar och syntetisk testdata. Inga råd, ändringar i vårdinnehåll, lagring, validering, dataändamål, PDF eller delning. Inga nya beroenden. Bevara övriga lokala ändringar. Beroende TASSLA-LOG-11.

Läs GAP P1.5, stödskärmskontraktet, MVP:s upplevelsekontrakt och designreglerna. Förebilden i 390 × 844 visar att registrering hamnar under historiken och kräver en extra valruta, att vikt har samma ikon som veterinärbesök och att valt filter har låg visuell kontrast. Behåll grupperade rader, befintliga datum och oberoende lässtatus. Jämför mot stödskärmskontraktet, Hälsa saknar egen panel.

## Skrivvägar

- src/features/health/HealthScreen.tsx
- src/features/health/README.md
- tests/health-history.test.mjs
- tools/visual-check/app.tsx
- tools/visual-check/verify-flow-modals.py
- tools/visual-check/verify-health-overview.py

Därtill plan, kö, rapport, skärmkontrakt och historik för föregående push.

## Acceptans

- Planera och registrera nås direkt. Genomfört avser bara utförd historik. Behåll utkast, rätt flik, avbryt och retur.
- Visa vikt före historiken med egen ikon och hantera hämtning, tomt, fel och osäker sparning. Kontrollera samma ändrade vikt i passet med syntetiska data och utan delning.
- Korta centrerade knappar, grön markering och avbrytbar övergång vid filterbyte med Minska rörelse.

Verifiera med pnpm check, git diff --check, kövalidering och RN Web. Kontrollera formulär, sparning, fel, återgång, avmarkering av vikt och att planer hålls utanför passet. Håll fysisk iPhone, verklig server och native PDF åtskilda från det lokala provet.

Plan v2. Vid kontroll av etikettberoenden tillkom tests/planned-health.test.mjs. Kontrollera direktknappens korta synliga text, oförändrade tillgänglighetsnamn och returflik. Testvyn ska använda samma syntetiska rader i Hälsa och passet, inklusive efter ändring. Inga ändringar i verkliga datakällor.

Plan v3. Direktprovet på webben visade att radiovalets markering saknades i tillgänglighetsträdet. Lägg till aria-checked med samma värde som befintlig native-markering i src/features/health/HealthHistoryScreen.tsx. Kontrollera förvald typ både vid öppning och efter sparning.

## Kontrollpunkt 2026-12-17

Översikten öppnar registrering direkt från befintlig kategori. Viktraden med vågikon ligger före listorna. Egen granskning enligt Eriks uppdrag. Tog bort den extra valrutan, samlade återhämtningsvillkor och kontrollerade att symbolen för veterinärbesök är samma i formulär och lista. Syntetisk historik och vikt används genom hela webbprovet, med fler planerade besök i rullprovet eftersom den kortare vyn annars rymde hela listan.

pnpm check 969/969, git diff --check och kövalidering utan fel. RN Web med normal text vid 375, 390, 402 och 430. verify-health-overview gav 12 kontroller, verify-health-edit-forms 9 och verify-flow-modals 27. I webbläsaren visades valt filter, rätt besök, samma rullposition efter återgång och stillastående vid Minska rörelse. Före och efter samt körbara exempel i daily3/halsa.html. Granskning mot stödskärmskontrakt utan egen panel.

Testbesök och 5,7 kg i översikt och förhandsvisning, därefter bortvald vikt. Syntetiska uppgifter kontrollerades också i utskriftsvyn från createPassportSnapshot och renderPassportHtml. Två lokala ensidiga PDF-filer skapades med Chromium. Ingen native delning eller distribuerad build. Nästa prov är att återläsa en ändrad vikt och ett utfört besök från testserver på iPhone och kontrollera VoiceOver, tangentbord och PDF med och utan vikt. Ingen commit eller push av Hälsa i detta steg.
