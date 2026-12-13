# Vardagsfeedback från iPhone

Plan v1.2, 2026-12-12. Bas `bccfe79f9d9f75ba42fbb6501f47a657c78c3015` på `codex/tassla-daily-ux`. Ägarens text och de markerade ytorna styr. Befintliga lokala ändringar kring Insikter, profilredigering, Träning och Xcode ligger utanför uppgiften. En skrivägare per del. Följ relevanta paneler i skärmkontraktet, MVP:s upplevelsekontrakt, Hem-kontraktet och designreglerna §14. UI Critic, QA och Reviewer är skrivskyddade.

## A. Logga och delning

Risk L. Skrivvägar `src/features/puppy-log/LogScreen.tsx`, `src/features/passport/PassportScreen.tsx`, `src/features/passport/README.md`, `tests/log-screen-policy.test.mjs`, `tests/home-log-empty-feedback.test.mjs`. Flytta Loggas befintliga datumväljare direkt under rubrikraden, före snabbvalen. Historikdatum styr händelselistan och Lägg till. Snabbvalen heter fortsatt Snabblogga idag och skriver dagens datum. Kalender, pilar, framtidsgräns, datumval vid återgång och äldre sidning ska fungera. Placera Välj vad som delas nedanför hela förhandsvisningen tillsammans med Dela som PDF. Behåll valt innehåll, verifiering och samtyckeshandling via befintlig delningsdialog.

Bevis: jämförelse mot panel 5 och föregående stödvy, tryck på föregående dag och öppna/stäng kalendern, välj och avmarkera PDF-avsnitt före delning, kör `pnpm check`.

Critic PROCEED med förtydligande. Prova dagens snabbval med gårdagen vald, samt att den manuella vägen har ett tydligt datum före trycket och använder valt datum i formuläret. Datumväljaren visas i den laddade loggen där kalendern går att öppna. UI Critic såg före-render av panel 5 och passet. Behåll tabellkomposition, gula primäråtgärden och delningsvalet direkt under kortet.

## B. Hundprofil och Hem

Risk M. Skrivvägar `src/features/home/HomeScreen.tsx`, `src/features/home/ProductWorkspace.tsx`, `src/features/home/AppFlow.tsx`, `src/features/home/main-navigation.ts`, `src/features/onboarding/DogProfileScreen.tsx`, `src/features/onboarding/EditDogProfileScreen.tsx`, `src/features/onboarding/README.md`, `src/features/home/README.md`, `src/features/more/MoreScreen.tsx`, `src/components/ui/DestinationTile.tsx`, `src/components/ui/BottomNav.tsx`, `tests/home-vision.test.mjs`, `tests/main-navigation.test.mjs`, `tests/daily-activity-ui.test.mjs`, `tests/profile-screen-policy.test.mjs`. Profilen öppnas från Hemporträttet eller Mer. Läs den sparade hundens uppgifter på ett kort med Tassla-passets uttryck, med explicit Redigera uppgifter. Separat redigeringsläge bevarar befintlig osparat-/pending-/konflikthantering, radering, kennelkoppling och direktredigering från Träning. Ta bort faslänken på Hem och håll Utveckling och hundbyte åtkomliga från profilen. Återgå till rätt ingång och rätt hund även efter byte eller besök i Insikter. Visa aldrig tekniskt ras-ID som rasnamn. Formulär och PDF-export fortsätter använda egna befintliga flöden.

Centrera etiketterna i de tre markerade Hemgenvägarna. Återanvänd verifierbara Tassla-symboler för samma destinationer som huvudmenyn. Kontrollera tillgången på en eventuell separat ägarbeställd ikonuppsättning innan annan grafik väljs. Huvudmenyns fem tryckmål, läsbara etiketter och aktivt läge behålls.

Architects precisering och godkännande av arkitekturen. `profile` är läsroute och återanvänder samma `DogCard` som Tassla-passet. `profile-edit` använder redigeraren och de befintliga exitspärrarna. Spara eller gå tillbaka till läsprofilen. Träningens födelsedatumsåtgärd går direkt till redigering och tillbaka till Träning. Hem och Mer ska vara rätt returpunkt från läsprofilen. Insikter återgår till samma editroute, ägare, hund och selection-generation. Hundbyte använder befintlig selektionsmodell med engångsingång till den nya hundens läsprofil. Utveckling öppnas från läsprofilen och har retur dit. PDF-vyn har sin ordinarie ingång i Mer. Verifieringsfixture och bilder sparas i chattens bildyta under `vardagsfeedback`. UI Critic såg stödytans befintliga formulär och Hem mot panel 1.

Bevis: panel 1, profilkort före och efter, Hem/Mer → profil → redigera → tillbaka, avbryt osparat, Träning → redigera → Träning, hundbyte och Insikter-retur i syntetisk fixture och riktade tester.

Anpassa de två tidigare förväntningarna på profilrutten i `tests/knowledge-training-empty-feedback.test.mjs` till separata läs- och editvyer. Ägarens ikonbilaga förtydligar ikonkravet i del E.

Före slutkontrollen lades `tests/start-guide.test.mjs` till för ett befintligt kontrakt. Första registreringen går till Hem med Kom igång. När ägaren lägger till fler hundar från en läsprofil bevarar AppFlow ingången från Hem eller Mer.

## C. Exempelrutiner

Risk M. Skrivvägar `src/features/home/DailyActivityManagerSheet.tsx`, `src/features/home/daily-routine-examples.ts`, `src/features/home/README.md`. I den befintliga rutinfliken går det att välja mellan Morgonrutin, Promenadrutin och Kvällsrutin. Ett val fyller i det nuvarande formuläret med redigerbart namn, punkter och befintliga checklistikoner. Ägaren väljer upprepning och sparar i samma flöde som för egna rutiner. Ett redan ifyllt exempel kan sparas direkt, och får egen rutin- och punktidentitet för varje kopia. Visa exempel även när en egen rutin finns via en kompakt knapp. Inga nya hälsoråd, datakontrakt eller automatiska skrivningar. Fortsatt rätt hund, återgång till översikt och sanningsenlig bekräftelse. Koordinatorn uppdaterar den delade README-filen efter del B.

Bevis: panel 4 och rutinflödets före/efter. Prova välja, ändra, avbryta, spara, se i dagens lista och redigera igen samt befintlig konflikt och återhämtning.

## D. Synlig copy och bildavsnitt

Risk L för lokal presentation och H för extern distribution med ändrad märkning. Skrivvägar `src/features/home/DevelopmentScreen.tsx`, `src/features/knowledge/KnowledgeScreen.tsx`, `src/features/knowledge/guide-topics.ts`, `src/features/training/PublishedTrainingScreen.tsx`, `src/features/training/README.md`, `tests/content-delivery.test.mjs`, `tests/training-screen-policy.test.mjs`, `tests/knowledge-search-screen.test.mjs`, `tools/visual-check/verify-flow-training.py`, `tools/visual-check/verify-knowledge-read-checklist.py`, `assets/images/README.md`. Inventera och ta bort användarsynlig copy om AI-ursprung i Utveckling, Kunskap och Träning. Bevara källor, intern proveniens, gransknings- och publiceringskontroller. Delens lokala verifiering ändrar ingen publiceringsstatus.

Visa ämnesavsnitten Vardag, Träning samt Skötsel och hälsa i Kunskap → Biblioteket när de innehåller publicerade guider. Befintliga kort och läsvyer behåller sina bilder och källor. Redaktören kan koppla nästa motiv till en guide via befintlig bildmappning. Både sökresultat och För dig behåller nuvarande ordning. En guide visas bara en gång i biblioteket och okategoriserade guider ligger fortsatt åtkomliga. Ange i bildmanifestet var nästa motiv kan läggas in.

Compliance bedömde 2026-12-12 att UI-ändringen får provas lokalt och reversibelt. Före extern distribution måste redaktionellt ansvar och substantiell mänsklig granskning vara verifierbara för berörda innehållsversioner, inklusive historisk läsning där artikel 50.4 gäller. Erik och jurist avgör tillämplighet och eventuellt behov av synlig märkning per version. Bevara intern källdata, rättigheter och granskningsbevis. [Artikel 50 i AI-förordningen](https://eur-lex.europa.eu/eli/reg/2024/1689/2026-07-27/eng) · [Kommissionens riktlinjer, punkterna 133–138](https://eur-lex.europa.eu/eli/C/2026/6005/oj)

Bevis: bildvisning i faktisk Kunskapsresa, märkning borttagen genom samtliga berörda ingångar och både aktuella och historiska träningsversioner. Innehåll ligger kvar med full text, källor och befintliga publiceringsgränser.

UI Critic BRIEF såg Kunskap mot panel 7 och den befintliga siffer- och bildhierarkin. Återanvänd kompakta bildrader och befintlig rubriknivå i grupperna. Låt gruppernas utrymme försvinna helt om data saknas.

## E. Bildikoner i Hemgenvägarna

Risk L. Ägarens bilaga `codex-clipboard-6137c168-41b7-4030-99ff-eb122e0ba956.png` visar den valda ikonuppsättningen. Använd översta radens tass för Logga, hatt för Träna och bok för Kunskap. Separera exakt motivytan från arket och visa den som lokal resurs med centrerad text under. Knapparna ska fortsatt ha samma beteende och skärmläsarnamn. Övrig grafik på arket ingår i framtida bildplaceringar.

Skrivvägar `src/components/ui/DestinationTile.tsx`, `assets/images/home-shortcut-log.png`, `assets/images/home-shortcut-training.png`, `assets/images/home-shortcut-knowledge.png`, `assets/images/README.md`. Bevis: de tre ursprungsmotiven renderas på rätt knapp, normal iPhone-bredd, centrerade etiketter och bildens egna dekorativa semantik. Jämför panel 1 och tryck igenom de tre ingångarna.

## Checkpoint

Lokalt arbete. Resultat, skrivvägar, bevis, oberoende granskning och nästa steg förs in per del. Fysisk iPhone, verklig Supabase och publicering är separata kontroller.

- Del A. Fem deklarerade filer ändrade. Riktade Node-prov 48/48. RN Web 390 × 844 bekräftade datumordning, kalenderns framtidsgräns, manuell registrering på gårdagen, snabbval som flyttar listan till idag, ändrat PDF-urval och retur till Mer. UI Critic såg före och efter och rapporterade båda placeringspunkterna åtgärdade. Native PDF och verklig sparning är separata prov.
- Del B. RN Web 390 × 844 med riktiga AppFlow- och Workspace-rutter och syntetisk REST verifierade Hem och Mer till Hundprofil, redigera, osparat avbryt, bekräftad sparning, Insikter och Utveckling tillbaka till rätt profilvy samt hundbyte med samma ingång. UI Critic såg den passliknande läsvyn och ändringen på Hem. Security ACCEPT för befintligt session-, ägar- och hundscope.
- Del C. Två produktionsfiler med lokala mallar och befintligt formulär. Riktade Node-prov 14/14. RN Web 390 × 844 bekräftade alla tre exempel, redigerat namn och punkt, direkt sparbart oförändrat exempel, dagens lista och avbrutet osparat formulär.
- Del D. Riktade Node-prov 34/34. RN Web bekräftade ämnesavsnitt, lokal bild och källor per läsvy, sökning och retur. QA såg inga ursprungsetiketter i Kunskap och Utveckling. UI Critic såg kompakta grupper och läsvy. Avgränsningen är synlig apptext och biblioteksgrupper. Intern proveniens, metadata och innehållsgränser ligger kvar.
- Del E. Tre valda motiv från ägarens ark i Hemgenvägarna. Prov mot riktiga appflödet mätte bild och etikett till samma mittaxel inom 1 pt och öppnade alla tre destinationerna. UI Critic såg referens och efterrender, utan nya materiella avvikelser. Rasterikonerna väger tillsammans 114 552 byte.

Oberoende QA gav PASS för avgränsade webbresor och såg Logga, profiler, rutiner, Kunskap och Hemikonerna. Första inloggade hundregistreringen provades också från tom ägarlista till bekräftad profil, Hem med startguide, profil utan guide och tillbaka med guiden kvar. Reviewer gav PASS för A–E. Den riktade träningskontrollen såg ett aktivt steg med bild och framsteg utan synlig ursprungsetikett. Den äldre breda webbläsarkontrollen stannade före den ändrade kontrollen i ett tidigare träningsscenario; riktade prov och Node-sviten verifierade uppgiftens delar.

Fryst lokalt underlag finns i chattens bildyta under `vardagsfeedback`: `vardagsandringar.png`, paneljämförelser för Hem, Logga och Kunskap samt körbara syntetiska browserprov. `pnpm check` 942/942 och `git diff --check` passerade. Den tidigare separata träningsbildsgranskningen pausades i kön på grund av överlappande filer; dess implementation och bevis ligger kvar. Ingen distribution har initierats. Nästa steg för version med borttagen ursprungsetikett är att verifiera redaktionellt ansvar och versionsbunden granskning med Erik före extern distribution.
