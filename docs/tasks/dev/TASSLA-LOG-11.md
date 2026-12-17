# TASSLA-LOG-11 · Snabbval, historik, Insikter och rörelse i Framsteg

Bas 7c465243460cd75c523b521811e7aea860a463f0. Koordinatorn skriver och granskar själv enligt Eriks uppdrag. Skrivvägar enligt kön samt plan, kö, rapport, historik och panelkontrakt. Befintlig lokal Insikter-vy, dagsval, behörigheter, API och datalager bevaras som utgångspunkt. Läsunderlag är Hem-kontraktet, skärmkontrakten och gällande designregler. Ingen ändring av andra lokala arbeten eller distribution.

- Behåll snabbloggning med ett tryck. Gör anpassning och val av ordning synligt utan ändrade dataskrivningar.
- Ge Insikter tydlig väg till alla händelser och valt diagram. Undvik missvisande observation vid filterbyte och låt tomt innehåll ha en väg till loggen.
- Använd kort avbrytbar rörelse vid bekräftade framsteg, sortering och diagramväxling. Respektera Minska rörelse.

Kontroller omfattar pnpm check, git diff --check, python tools/dev_flow.py validate, RN Web med syntetiska data och jämförelser med panel 1, 5 och 8. En fysisk telefon kan bara verifieras om en enhet är tillgänglig.

Plan v2. Kontroll av äldre prov fann två namn i verify-flow-log.py som använder Mer för Fler typer. Följ synligt namn i layoutredigeraren även i detta prov. Alla ikon- och långtryckskontroller kvarstår.

Delkontroll Logg. Synlig Anpassa, valbar tidsordning, befintlig standard och loggning kvar. Kontroll av log-screen-policy 10/10. Nästa del är observations- och filterkopplingen i Insikter.

Delkontroll Insikter. Modellprov 12/12. Sidprov visade att filterbyte efter sidladdning måste behålla det utökade antalet. Återställt för samma period.

Plan v3. Granskning av bekräftelselogiken visar att den befintliga useConfirmedCheckFeedback redan har rätt identitet och skydd för fördröjd läsning. DailyActivityItem och denna hook ingår för en frivillig visuell callback efter samma kontroll. Ingen ny haptik eller signal på enbart omläsning.

Plan v4. Två tester kräver en exakt sträng för hela Framsteg-knappens anrop. Anpassa båda till den nya animationsparametern i daily-activity-ui och home-vision. Bevara samtliga tidigare kontroller för datakällor och åtkomst.

Plan v5. Helkontrollen hittade också ett rörelsekontrakt i tests/motion-policy.test.mjs. Kontrollera exakt en övergång med datum och visningsordning som enda beroenden. En sparning får fortfarande bara animera sin egen rad.

## Kontrollpunkt 2026-12-17

Logg har fått Anpassa, valbar tidsordning och en tydlig ingång till Insikter. Visa detaljer tar med diagrammets kategori till listan. Alla händelser visar hela perioden. Antalet redan inlästa rader behålls när filtret byts. Framstegsikonen rör sig först vid bekräftad avbockning. Räknaren och tryckytan ligger still. Minska rörelse stänger av övergångarna.

Vid egen granskning tog jag bort dubbla tomlägen och observationer som kunde avse fel urval. Jag samordnade ikonens bekräftelse med befintlig haptik och avgränsade tidslinjens övergång till datum och sortering. Ingen ändring av lagring eller beroenden.

Lokalt klar med syntetiska data. pnpm check gav 968 av 968. git diff --check och kövalidering gick igenom. Fyra körningar i React Native Web omfattade loggning, återgång, laddningsfel, sidindelning, filter och rörelse. Före och efter finns i daily3/logg-insikter.html. Jämförelse med panel 1, 5 och 8 finns i daily3/rev11-*.png. På webben mättes rörelse vid avbockning och stillastående vid ångra och Minska rörelse. Lokal osignerad iOS-export med alla 82 resurser på plats och granskningsinnehåll avstängt.

Nästa kontroll är att på iPhone bocka av och ångra med och utan Minska rörelse, kontrollera haptik och VoiceOver samt logga en händelse och återläsa den via Insikter mot testserver. Ingen commit, push eller TestFlight i detta steg.
