# Vardagsresan i Tassla

Bas `0a117a9c868e88ce259e9ece0ec4a3ffdfe7bbda` på `codex/tassla-daily-ux`. Committens hook passerade 933 tester. Ägaren godkände Hem A, Logga A, den föreslagna prioriteringen för övriga flöden och commit/push. Ägarens valda prototyp är målbild för den här uppgiften. Lokalt RN Web, produktdata, iPhone och distribution bedöms separat.

| Del | Acceptans | Risk och beroende |
|---|---|---|
| DAILY-UX-02-HOME | Personlig hälsning och hundvägar, dagens uppgifter överst, textlänk till checklistan, läsbart antal, kompakta genvägar med samma symbol som bottenmenyn och litet bildtips därefter. Rutinmarkering, checklista, framsteg, hundbyte, utveckling och exakt guide/övning har fungerande destinationer. | M för flytt av ytor och ingångar. |
| DAILY-UX-02-LOG | Snabblogga idag ligger över historiken, med fyra tydliga snabbval. Datumväljaren styr listan. Insikter nås från sidhuvudet. Lägg till, kalender, ändra, spara och ångra visar rätt datum eller sparstatus. Direkt efterhandsregistrering använder redan behörighetsstyrda loggposter och befintligt skriv- och återkontrollflöde. Ingen real användardata i prov. | H för tidsstämpel på befintlig skrivväg. Säkerhetsreview före push. |
| DAILY-UX-02-SUPPORT | Insikter visar valda periodens faktiska registreringar före diagrammen. Första besöket och tomt Hem ger en tydlig nästa handling. Hälsa visar plan och väntande först, Vikt visar sin utveckling tydligt när underlag finns, Påminnelser klargör skillnad på önskemål och enhetstillstånd. Läsning, övning och lista får kompakt topp och tydlig handling. | L för presentation. Börjar efter checkpoint av huvudvyerna. |

## Skrivvägar och ansvar

- Hem: `src/features/home/HomeScreen.tsx`, `src/features/home/README.md`, `src/components/ui/DestinationTile.tsx`, `tests/home-vision.test.mjs`, `tests/home-log-empty-feedback.test.mjs`, relevanta gamla Hem-prober i `tools/visual-check/verify-traction-home.py` och `tools/visual-check/verify-vision-r02-home-panels.py`. Befintliga rutiner, datakopplingar och ägargränser bevaras.
- Logg: `src/features/puppy-log/LogScreen.tsx`, `src/features/puppy-log/LogDateCalendar.tsx`, `src/features/puppy-log/log-model.ts`, `src/features/puppy-log/README.md`, `src/features/home/ProductWorkspace.tsx`, `src/features/home/DevelopmentPreview.tsx`, `src/components/ui/QuickLogTile.tsx`, `src/components/ui/Toast.tsx`, `tests/log-screen-policy.test.mjs`, `tests/log-model.test.mjs`, `tests/toast-compact-policy.test.mjs`, `tools/visual-check/app.tsx` och `tools/visual-check/verify-flow-log.py`. Lägg till återanvänder samma placerade operation, ID, hund- och kontolivstid och felsvar. Tid i brusfria snabbval förblir idag. Avbryt före sparning skriver inget. Fullt datum och tid visas och framtida eller ogiltig tid stoppas innan skrivning. Ingen migration, ny datatyp, nytt behörighetsändamål eller ändring i drift.
- Stöd: `src/features/puppy-log/InsightsScreen.tsx`, `src/features/account/SignInScreenView.tsx`, `src/features/onboarding/ProfileScreen.tsx`, `src/features/health/HealthScreen.tsx`, `src/features/health/WeightScreen.tsx`, `src/features/notifications/NotificationSettingsScreen.tsx`, `src/features/knowledge/KnowledgeScreen.tsx`, `src/features/training/PublishedTrainingScreen.tsx`, `src/features/home/DailyChecklistScreen.tsx`, `src/features/home/HomeScreen.tsx` samt berörda befintliga kontraktstester, efter checkpoint för Hem och Logg.
- Koordinatorn äger denna plan, `docs/tasks/dev/queue.json`, `docs/decisions/MASTER-LOG.md`, berörda skärmkontrakt och `docs/design/evidence/daily-ux-02/`. Varje produktfils skrivare anges vid överlämning. QA och Reviewer är oberoende och skrivskyddade.

Critic gav PROCEED WITH CHANGES. Genomför separata checkpoints för Hem A, Logga A och varje användargrupp i stödytorna. Insikter sammanfattar endast redan laddade periodvärden och behåller täckningsstatus. Live RPC/RLS är en separat verifiering.

Den befintliga olycksintentionen breddas till en generell insättningsintention med oföränderligt `id` och `occurredAt`. Olycksval finns endast för typen olycka. Alla operationsvärden valideras före befintlig ägaravgränsad insättning och samma operation behålls över väntande, fel och okänt besked. De befintliga funktionsgränserna bevaras för snabbval. Domän- och browserprov täcker historisk lokal tid, framtid, ogiltig tid, avbryt, dubbeltryck samt att återkontroll återanvänder samma ID och exakta ISO-tid. Security granskar före push.

## Loggkontrakt v1

Skapa intentionen en gång vid Spara. Använd `parseLocalDateTime` för lokal omvandling, inklusive kontroll av framtid och ogiltig tid vid sommartidsväxling. Härled hund, ägare och generation från den befintliga livstiden i `ProductWorkspace`. Vid byte av livstid återställs osparat utkast, dialog och datum, och en gammal callback får aldrig skriva för den nya hunden. Öppna sparandets lokala datum så väntande, fel, osäkert och sparat syns samma dag och rätt månad uppdateras.

Hemkontrollens skrivvägar innefattar även den berörda checklistelänkens test i `tests/daily-activity-ui.test.mjs`.

## Bevis

Jämför befintlig app, ägarens prototyp A och den nya öppningsvyn i RN Web. Prova 393 × 852 och 320 × 667 med 140 procent text. Kontrollera dagsuppgifter, exakt guide/övning, rätt historikdatum, snabbval från historiken, sparat, ångra, dubbeltryck, fel/okänt svar och att formulärval inte skriver förrän användaren trycker Spara. Verifiera att stödvyer har läsbar första åtgärd. Kör `pnpm check`, diffkontroll och lokal iOS-export. Markera fysisk iPhone, TestFlight, live-logg och RLS separat.

## Checkpoint Hem

Skrivägaren lämnade Hem A med 19/19 kontraktstest och två uppdaterade webbprober. Avkodad [jämförelse mot A](../../design/evidence/daily-ux-02/home-comparison.png) och [320 med 140 procent text](../../design/evidence/daily-ux-02/home-320-text140.png) visar dagslistan, genvägarna och bildtipset. Det publika syntetiska Hem-provet verifierade rätt övningssteg, träningslås och historik för 375/430 samt 375 med 140 procent. Bildgranskaren hittade en ofullständigt laddad capture och en för liten tipstumnagel. Omrendering efter avkodning visar porträtt och en större tipstumnagel med serifrubrik. Den första dagsåtgärden och checklistelänken ryms på 320.

## Checkpoint Logga

Oberoende QA verifierade Insikter tur och retur, stängning utan skrivning och en sparad händelse på angiven dag och tid. `verify-flow-log.py` passerade 25 lokala kontroller. Den manuella registreringen stoppade framtid, sparade en gång efter två snabba tryck och kunde ångras. Det gamla snabbvalet bytte från historik till idag. Befintliga modeller och tester täcker återförsök, okänt resultat och sessionsbyte. Security och Reviewer fann inga blockerare i ägarskap, tidsvalidering, operationens ID eller återkontroll. Live Supabase/RLS och prov på fysisk iPhone återstår som separata kontroller.

Den visuella granskningen öppnade [Loggas jämförelse](../../design/evidence/daily-ux-02/log-comparison.png) och [kompakta textläget](../../design/evidence/daily-ux-02/log-320-text140.png). Efter korrigering har knappraden verklig höjd, kalenderpilarna ryms, rubriken har serif och historiken är samlad. Tomma, långsamma och felaktiga kalenderavläsningar visades separat i proben.

## Checkpoint stöd

Insikter har fyra summerade värden från den valda perioden och behåller datatäckningen. På smal skärm ligger värdena i två kolumner efter QA:s fynd om orddelning. Hälsa visar planeringsingången högt och Vikt visar en kurva först när vikter finns från flera datum. Påminnelser visar telefonens tillstånd ovanför de val som sparas i Tassla. Första inloggningen och profilen får kortare ingångar. Tom Checklista öppnar aktivitetshanteringen och guide-/övningsbilder är lägre på smala skärmar. Lokalt browserprov verifierade periodvärden, vikt efter två registreringar, systemtillstånd och sparval, inloggningsingång, första profilfält och tom checklistas åtgärd.

### Visuell kontroll enligt §14

| Punkt | Resultat i det lokala urvalet |
|---|---|
| 1–4 | Dagsuppgifter och checklistelänk först på Hem. Två separata vägar för snabbval och datumregistrering. Destruktiv bekräftelse och befintligt ångraflöde kvar. |
| 5–9 | Redaktionell palett, delade typografiska tokens och symboler. Färgade snabbval har textetiketter. Kalendern behåller 44 pt-pilar på provade bredder. |
| 10–13 | Bekräftad progress och loggsparstatus visar verkliga värden. Första kontexten ligger ovanför historik och fulltext. |
| 14–15 | Proverna omfattar tomt, laddning och kalenderfel. Smal översikt provades med 140 procent text och reducerad rörelse i webbläsaren. Native safe area och VoiceOver kräver telefonkontroll. |
| 16 | Hem och Logga jämförda mot valda A vid 393. Komposition, färg, typografi, form, bild och täthet granskade igen efter bildavkodning och sista korrigering. |
| 17–18 | Exakt guide, övning och insiktsretur provade. Syntetiska hunddata användes i browsern. |
