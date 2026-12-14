# Första rutinen och ikonernas bakgrunder

Plan v1.1 · 14 december 2026 · Bas `47ab55cbc8c7d6c80ab33883931810e0e7c535fb` på `codex/astra-mods` med bevarade lokala ändringar. Erik beställde start på [GAP-planen](../../Tassla-GAP-2026-12-14.md) och särskilt enhetliga ikoner i knappar och inställningar. Två oberoende uppgifter med separata skrivägare, inga nya beroenden, dataändamål, råd, annonser, releaser eller ändrad sparlogik. Följ designreglerna §6–9, §14, Hem-kontraktet och panel 1, 4, 5 samt stödskärmar. Behåll de två lokala UX-färdigheternas beteendekrav och [föregående ikonbeslut](APP-ICON-FAMILY-01.md).

## TASSLA-ICONS-02 · L

Skrivägare Implementer Ikoner. `src/components/ui/TasslaIcon.tsx`, `src/components/ui/tassla-icon-shapes.ts`, `src/components/ui/SettingsIcon.tsx`, `src/components/ui/IconChip.tsx`, `src/features/more/MoreScreen.tsx`, `src/features/account/AccountSettingsScreen.tsx`, `src/features/notifications/NotificationSettingsScreen.tsx`, `assets/images/README.md`, `tests/ui-library-policy.test.mjs`, `tools/visual-check/verify-flow-log.py`.

Hem och Logga samt alla fem flikar ska visa befintliga färgade motiv utan synlig fyrkant runt bilden. Klipp de oförändrade bildresurserna i den gemensamma komponenten längs deras konturer med installerad react-native-svg. Bevara vald flik, semantik, tryckmål, etiketter och olyckstyper. Ge Mer, Konto och Påminnelser sammanhållna, mjukt skuggade motiv utan extra ikonplattor. Behåll funktionella tillbaka-, meny-, kryss- och varningskontroller. Verifiera riktiga resurser, äldre och nya ikoner vid olika storlekar, navigera till stödvyer, logga och ångra. Ändra bara föråldrade bildassertioner till verklig rendering. Inga ändrade konto- eller behörighetsanrop.

## TASSLA-ROUTINE-01 · M

Skrivägare Implementer Rutin. `src/features/home/HomeScreen.tsx`, `src/features/home/DailyActivityManagerSheet.tsx`, `src/features/home/routine-first-day.ts`, `src/features/home/README.md`, `tests/home-first-day.test.mjs`, `tests/daily-checklist-screen.test.mjs`, `tests/daily-activity-ui.test.mjs`, `tests/home-log-empty-feedback.test.mjs`, `tools/visual-check/verify-first-routine.py`.

Från tom dag på Hem ska **Planera dagen → Morgonrutin → Lägg till idag → första bocken** räcka. Förklara engångsvalet före tryck. Behåll redigering och upprepning. Återgå direkt först efter bekräftad mall och återläst matchande engångsrutin i dagens aktiviteter för rätt dag och hund. Enbart sparad mall, väntande, misslyckad, osäker eller inaktuell operation får aldrig leda till falsk bekräftelse eller sen stängning. Bibehåll återhämtning utan ny mall, avbryt, upprepad rutin och Checklistans hanteringsflöde. Prova framgång och återbesök, fel och osäkerhet, byte av hund eller dag samt manuell hantering från Checklistor.

### Precisering v1.1 efter Architect

Architect godkände ikonplanen. Använd unika id:n per instans, dekorativa motiv, semantiska färger och bibehåll standardkontrollernas funktion och tillgänglighet. Bedöm vikten i 24–44 pt.

För rutinen begärde Architect en exakt regel för stängning. Fånga avsikten bara vid Planera dagen från faktiskt tomt, färdigläst Hem. Fånga dailyScopeKey, hund och dag, submissionId och repeat_unit === null före anropet. Starta väntan på stängning först efter saved från onCreateRoutine. Detta svar bekräftar bara mallen. Kräv återläst routineDay i activities med matchande routine_id, dog_id och date_key i samma aktuella scope. Behåll återhämtning med befintlig mall och tillåt en bekräftad återläsning efter nytt försök. Rensa väntan även vid manuell stängning, ny öppning, avmontering, hund-, dag- eller scopebyte och efter utförd stängning. Prova sena svar och fel rutin. Ingen automatisk stängning vid upprepning eller från Checklistor.

### Visuell brief och Critic · v1.1

UI Critic såg före-renderingar mot panel 1, 4 och 5 samt Mer, Konto, Påminnelser, formulär och sparresultat. Behåll färgade ytor, vald flik, tydliga etiketter och den gula huvudhandlingen. Ta bort de små fyrkanterna och dekorplattorna. Critic godkände ikonplanen. Inventeringen av TasslaIcon omfattar DestinationTile, BottomNav, IconChip, LogScreen och Toast. Prova även plus och sparbock i verklig storlek.

Architect godkände rutinens stängningsregel. Efter Critic ska **Bara idag** synas intill **Lägg till idag** så att ägaren kan besvara om rutinen återkommer i morgon. Visa vald upprepning vid ändring. Efter bekräftad automatisk stängning ska fokus gå till den nya rutinens första bock. Prova tangentbordsfokus i RN Web och redovisa separat vad som återstår för VoiceOver. Avbrott får ingen styrd fokusflytt. Implementer Rutin får även använda `src/components/ui/DailyActivityItem.tsx` och `src/components/ui/Motion.tsx` enbart för en valfri referens till bocken.

## Kontroll

Koordinator äger denna plan, kö, rapport, beslutslogg samt bildbevis i chattens bildyta. Syntetisk RN Web 390 × 844 i normalläge, kort kompletterande prov. Spara före/efter för handlingar och jämförelser med panelerna. Kör riktade tester, `pnpm check`, `git diff --check` och kövalidering. Visuell brief och review, oberoende QA och Reviewer var för sig. Live Supabase och fysisk iPhone är separata prov. Återstående GAP-arbete följer efter lokala checkpoints.

## Lokal genomförandelogg

Critic godkände båda underlagen efter preciseringen. Ikonuppgiften använder alla angivna sökvägar utom `IconChip.tsx`. Klippningen i `TasslaIcon` räcker även där. Alla 15 motiv provades med 24, 32, 44 och 72 punkter mot två bakgrunder med 120 separata klippnings-id:n. Sju nya motiv återanvänds i Mer, Konto och Påminnelser. Koordinatorn kontrolläste konturerna mot bilderna och återställde den befintliga källhänvisningen i bildguiden. Riktat komponentprov 9/9. `verify-flow-log.py` gav 26 godkända kontroller både före och efter. Fem flikar och deras markerade lägen samt återgång från Konto och Påminnelser provades separat. En vald flik behåller ramen enligt ägarens tidigare beslut.

Rutinuppgiften använder samtliga angivna sökvägar inklusive de två referenserna i förtydligandet. Riktade prov 31/31. Med start från Planera dagen kan ägaren ändra ett exempel eller skriva en egen rutin. **Bara idag** gäller engångsvalet. I det syntetiska provet var följande dag tom. Vid dagsfel gick den befintliga mallen att välja igen. Vid osäkerhet gav nytt försök en enda skapad mall. Efter bekräftad återgång fick första bocken tangentbordsfokus. Efter bock, besök på dagslistan och återgång visade Hem 1 av 3. Återkommande val och skapande via Checklistor låg kvar i hanteringen. Detta är ett funktionellt prov med testdata. Begriplighet för nya ägare behöver prövas med människor.

Bildbevis i chattens bildyta omfattar `tassla-jamforelse.html` med 15 jämförelser, `after-1.png`, `after-4.png`, `after-5.png` och `flow-icons/all.png`. Lokala prov använder `tools/visual-check/build.cjs` i publik konfiguration och respektive verifierare med lokal URL, Chrome och separat utdatakatalog.

UI Critic bedömde komposition, färgfördelning, typografi, komponentformer, innehållstäthet och bildspråk som Ja inom båda uppgifterna. Inga ytterligare visuella korrigeringar föreslogs. I kodkontrollen flaggades två onödiga tillståndsuppdateringar. Rutinens skrivägare tog bort dem. Ett bekräftat tillägg kan bara utlösa återgång en gång per öppning och rutin. Hem skapar en ny hanterare vid byte av dag, datakontext eller öppningsläge. Riktad lint och rutinprov 4/4 efter rättning.

## Återstående arbete i GAP-planen

1. **P0.1, kvarvarande användarprov.** Låt en blivande ägare hitta det frivilliga hemkomstdatumet vid registrering. Kontrollera också vägen utan datum och om en ny ägare förstår vad som återkommer i morgon.
2. **P0.2, nästa kodändring.** Låt Hem, Kunskaps rekommendationer och Utveckling prioritera samma publicerade guide när den passar i alla tre vyer. Börja med två lika gamla valpar med olika hemkomstdatum. Prova omvänd svarsordning och byte av hund. Samma guide ska då öppna samma version från alla tillämpliga ingångar. Behåll alfabetisk ordning när ägaren själv bläddrar i biblioteket.
3. **P0.3.** Prova rubrikerna Dagens uppgifter och Listor för valpens fas. Stäm av att en loggning bara ändrar historiken och att en bekräftad bock ändrar alla tre visningarna av dagsläget.
4. **P1.** Kontrollera återupptagen träning, påminnelser, historik, mätning och Tassla-pass i var sitt flöde. Fortsätt ikoninventeringen på berörda skärmar. Pröva kritiska resor på iPhone.
5. **P2.** Förbered ett avgränsat prov av en tydligt märkt utrustningsförmån enligt [intäktsförslaget](../../revenue.md) efter separat beslut. Behåll hela gratisresan utan partner. Inga partnerlänkar eller spårningsflöden är aktiverade i detta arbete.

### Verifieringsresultat

Oberoende QA gav PASS för båda uppgifterna med 40/40 riktade tester. QA verifierade funktion och använde separata bilder. UI Critic granskade paneljämförelserna. Reviewer gav PASS för båda lokala avgränsningarna. Efter rättningen gick `pnpm check` igenom med 947/947, inklusive typkontroller och lint. `git diff --check` passerade. Sökvägarna jämfördes mot status före arbetet med individuella ospårade filer. Inga nya sökvägar utanför uppgifterna hittades. Befintliga ändringar i bland annat Träning, Insikter och byggkonfiguration hör till tidigare arbete.

RN Web kördes om efter rättning med de två återhämtningsfallen, egna och återkommande rutiner, manuell hantering och återbesök. På 375 × 667 byttes dag före nytt försök vid osäkert svar. Den äldre operationen stängde inte hanteraren och gav ingen bock på den nya dagen. Enhetstest kontrollerade fel hund och fel rutin. Fysisk iPhone, VoiceOver, snabba faktiska hundbyten vid nätverksfördröjning och live Supabase/RLS återstår. Ingen distribution.
