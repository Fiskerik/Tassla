# APP-TYPOGRAPHY-01

Plan v1.1, 2026-12-11. Bas `c80564341f805b51245353fea04511840c0b312d` på `codex/tassla-daily-ux` med befintliga lokala checkpoints. Erik beställde mjukare typsnitt i hela appen. Samma typografi ska följa användaren genom huvudflikar, formulär, dialoger och läsvyer. Risk M på grund av bredd och native-fontkonfiguration. De åtta funktionella panelmålen, färger, layout, innehåll, navigationsflöden och data följer gällande kontrakt.

## Plan

Välj Nunito med rundade avslut och tydlig skillnad mellan vikterna. Det ersätter tidigare serif- och systemval i appens textroller och är en uttrycklig typografisk avvikelse från äldre rev02- och EDITORIAL-UI-01-bilder. Behåll storlekar, radavstånd, vikter och reaktion på systemets textskalning. Återanvänd samma viktfamilj i formulär, knappar och rubriker. Fånga de kvarvarande otemade texterna i AppPrimitives och raderingsdialogen i Hälsohistorik. De nästlade etiketterna i Profil och Planerad hälsa ärver redan sin familj från föräldratext. Systemdialoger, bildlogotyp, ikonglyfer och exporterade dokument har egna format.

Lägg sex statiska vikter 400–900 från Expo-familjens paketversion 0.4.2 i `assets/fonts/nunito` med OFL 1.1 och källnot. Registrera alla i installerade Expo Font 57-pluginen. På iOS läses familjen från fontfilerna. På Android registreras samma namn med uttryckliga vikter. Fonten finns från byggd appstart utan vänteläge. Expo Go använder plattformens reservfont. Projektets isolerade RN Web-prov bygger lokala fontdeklarationer från samma konfiguration. Inget paket installeras i appen och ingen font hämtas under användning.

## Skrivvägar

Implementer äger `app.json`, `src/theme/editorial.ts`, `src/theme/tokens.ts`, `src/components/AppPrimitives.tsx`, `src/features/health/HealthHistoryScreen.tsx`, `tools/visual-check/build.cjs`, `docs/design-rules.md`, `docs/design/vision-rev02-screen-contracts.md`, `assets/fonts/nunito/README.md`, `assets/fonts/nunito/OFL.txt`, `assets/fonts/nunito/Nunito-Regular.ttf`, `assets/fonts/nunito/Nunito-Medium.ttf`, `assets/fonts/nunito/Nunito-SemiBold.ttf`, `assets/fonts/nunito/Nunito-Bold.ttf`, `assets/fonts/nunito/Nunito-ExtraBold.ttf` och `assets/fonts/nunito/Nunito-Black.ttf`. Koordinatorn äger planen och kö-/checkpointmetadata. Andra pågående kodvägar berörs via de befintliga temarollerna. QA och Reviewer är skrivskyddade.

## Acceptans

| Kriterium | Bevis |
|---|---|
| En rundad familj från inloggning till de åtta panelerna. Rubriker, vanlig text, knappar, flikar, dialoger och inmatning följer samma tema. | Inventera `Text` och `TextInput` och kontrollera lokalt laddad font. Spara före/efter för Hem, Utveckling, Dagens framsteg, Daglig checklista, Logga, Träning, Kunskap och Insikter vid 390 × 844 samt inloggning, profilformulär och artikel. UI Critic BRIEF på representativa jämförelsepaneler före kod och REVIEW på ändrade vyer med rev02-avvikelsen redovisad. |
| Normal iPhone-läsning behåller hierarki och minst 44 pt tryckytor. Längre rubriker, svenska ÅÄÖ, länkar och inmatning ryms. | RN Web 390 × 844 i standardskrift och riktat prov i en kortare viewport. Återanvänd guiden för samma navigation, inloggningsformulärets testdata och artikelöppning med återgång. |
| Rätt font finns offline i native-konfigurationen och i RN Web-provet. | Läs familj/vikt/teckenstöd i TTF. Kontrollera genererade iOS-resurser och Android XML/native familj eller rapportera otillgänglig del. Separat fysisk iPhone-verifiering. |
| Bara typografi, lokala fonter och berörd byggdokumentation ingår. | Avgränsad diff, `pnpm check`, `git diff --check`, oberoende QA och Reviewer. |

## Plan- och bildgranskning

Architect gav APPROVE och Critic PROCEED för v1.1. UI Critic såg Hem, Träning och Kunskap före kod. Behåll storlek, vikt, färg och hierarki. Kontrollera särskilt den långa rekommendationsrubriken i Kunskap och texterna i Tränings huvudkontroller.

UI Critic REVIEW öppnade före/efter för åtta paneler och tre stödytor samt fullskalejämförelser för Träning och Kunskap. Ja för komposition, färgfördelning, typografi, komponentformer, innehållstäthet och bildspråk. Den långa rekommendationsrubriken ryms och knappetiketterna är läsbara. Ingen materiell följd i granskade vyer. Underlag med standardskrift, 390 × 844 i syntetisk RN Web finns i chattens bildyta under `typografi`.

## Checkpoint

AST-inventeringen hittade fyra återstående nästlade texter som ärver förälderns typsnitt. Webbläsarprovet registrerade Nunito i samtliga 216 synliga textprov över elva vyer. Koordinatorn öppnade artikeln i Kunskap och återgick till biblioteket. Startguideprovet passerade tolv kontroller på 390 × 844 och 390 × 667.

FontTools läste sex statiska vikter med separata PostScript-namn, gemensam familj och ÅÄÖåäö i varje fil. Installerad Expo Font-plugin genererade motsvarande iOS-resurser i Xcode-projektet och Android-resurser med familjen Nunito och sex vikter. Testet använde en isolerad provkopia av native-projekten. Det visar registreringen i byggfilerna. Fysisk iPhone, fysisk Android och VoiceOver ligger utanför den lokala verifieringen.

Oberoende QA gav PASS för syntetisk RN Web efter att ha läst jämförelserna, provat kort inloggningsvy och kontrollerat teckensnitt, huvudåtgärd, flikars tryckytor och sökfält. `pnpm check` 939 av 939 och `git diff --check` passerade. Erik beställde 2026-12-12 en gemensam commit för fontbytet och bildarbetet. Senaste avgränsningen är [stillbilder ur biblioteket](LIBRARY-STILLS-01.md).

Oberoende Reviewer gav PASS för ändringarna enligt de deklarerade skrivvägarna. I nästa native-build kontrolleras att typsnittet syns från appstart och att stillbilderna visas på iPhone.
