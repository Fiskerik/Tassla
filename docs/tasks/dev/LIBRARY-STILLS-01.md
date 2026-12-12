# LIBRARY-STILLS-01

Plan v1.1, 2026-12-12. Bas `c80564341f805b51245353fea04511840c0b312d` på `codex/tassla-daily-ux`. Risk L. Erik bad att använda befintliga stillbilder ur Tasslas bildbibliotek i lämpliga avsnitt i appen. Det ersätter de tidigare animerade bildmotiven före commit. Nunito ingår fortsatt i den beställda gemensamma commiten och pushen.

## Motiven i befintliga bildytor

| Original | Placering |
|---|---|
| Första mötet | Befintlig välkomstbild vid inloggningen. Visa hela motivet inom bildytan. |
| Träning hemma | Den lilla bildytan i **Mer → Kom igång → Träning**. |
| En stunds vila | Guideillustrationen för **Hur mycket ska en valp sova?** i Kunskap och den lilla bildytan i startguidens Kunskapssteg. |
| Promenad | Bild till checklistan **Trygghet i nya miljöer**, med befintligt versionsbundet urval. |
| Pälsvård | Bild till artikeln **Trygg hantering bygger på frivillighet**, med befintligt versionsbundet urval. |

Återanvänd de fem godkända originalmotiven. Lokala appkopior får komprimeras proportionerligt utan att beskära originalkompositionen. Rollen är dekorativ. Guidetext, publiceringsgränser, befintliga fokusvägar och navigationsknappar består. Ta bort den egna rörelsekomponenten för de två bilderna som Erik vill ersätta. Sedvanlig tryck-, guide- och navigationsrespons omfattas av befintligt kontrakt.

## Skrivvägar

En implementer äger `assets/images/library-first-meeting.jpg`, `assets/images/library-walk.jpg`, `assets/images/library-home-training.jpg`, `assets/images/library-rest.jpg`, `assets/images/library-grooming.jpg`, `assets/images/README.md`, `src/features/account/SignInScreenView.tsx`, `src/features/onboarding/StartGuide.tsx`, `src/features/onboarding/StartGuideIllustration.tsx` (borttagning av tidigare lokal fil), `src/features/knowledge/editorial-image-assignment.ts`, `tests/knowledge-search-screen.test.mjs`, `docs/design/start-guide-illustrations.md`. Koordinatorn äger plan, kö, beslutslogg och verifieringsartefakter utanför repot. Inga ändringar i Tränings huvudvy eller övriga pågående arbetsuppgifter. Läs bildreglerna §7 och §14, Kunskapspanelens kontrakt och startguidens befintliga stödytekontrakt.

V1.1 tillför `docs/design/evidence/knowledge-image-focus-2026-10-25/image-focus-inventory.json` till samma skrivägares vägar. Filen används som aktiv indata av befintligt beskärningsprov. Uppdatera bara de aktuella motivens källor, observerade ansiktsgränser och bildval där testet kräver det. Äldre skärmbilder ligger kvar i sitt historiska underlag.

## Acceptans

| Kriterium | Bevis |
|---|---|
| Fem spårbara stillbilder i de avsedda sammanhangen. | Kontrollera original och lokala kopior, källmappning och motiv i referensrender. |
| Rätt bild i rätt guide utan följd för övrig publicerad bildlogik. | Riktad källkontroll, webbrender av artikelresa och `pnpm check`. |
| Befintlig ordning, svensk copy, tryckytor och läsbarhet vid 390 × 844 samt riktat 390 × 667. | UI Critic BRIEF/REVIEW, före/efter för representativa bildytor och oberoende QA/Reviewer. |
| Enbart stillbilderna och Nunito i levererad commit. | Inspektion av exakt Git-index, lokal publik iOS-export, ordinarie commit- och push-hookar samt verifierad GitHub-ref. |

## Plan- och bildgranskning

Architect gav APPROVE och Critic PROCEED för v1. UI Critic BRIEF öppnade inloggningen, Kunskapspanelen, startguiden och biblioteket. Visa hela 3:2-motivet vid inloggning och i startguiden och välj egna fokusvärden i artikelbilderna. Bevara knapparnas och textens hierarki. Prova att hund, öppen hand, borste, bok och koppel syns i de sammanhang där de bär motivet.

Architect gav APPROVE för testdatatillägget i v1.1. Efter första render justerades höjdfokus i promenad- och vilobilden så att både hund och ägarens ansikte syns. UI Critic REVIEW gav Ja inom alla sex visuella kriterier i §14 punkt 16. Hela välkomstbilden, startguidens två kompositioner och de tre läsvyernas ämnesmotiv är läsbara. Båda guideknapparna syns vid 390 × 667.

## Checkpoint

Fem lokala JPEG-kopior på 1 200 × 800 och sammanlagt 563 973 byte skapades från de oförändrade originalen. Källor, användning och storlekar finns i [bildmanifestet](../../../assets/images/README.md). Den lokala rörelsekomponenten har tagits bort.

RN Web med 390 × 844 samt 390 × 667 kontrollerade inloggningsfältet och guideknapparna. Tre läsvyer med verkliga källnycklar och syntetisk text visade rätt bild, sedan fungerade tillbakaåtgärden. Före/efter och motivöversikt ligger i chattens bildyta under `typografi`. Riktade prov 13/13, startguideprov 12/12, `pnpm check` 939/939 och diffkontroll passerade på fryst implementation.

Oberoende QA gav PASS för den avgränsade webbresan. QA bekräftade lokalt laddade dekorativa bilder för inloggningen och tre Kunskapsmotiv, utan horisontell överfyllnad, samt att den tidigare rörelsekomponenten är borttagen. Fysisk iPhone är ett separat prov.

Oberoende Reviewer gav PASS för de deklarerade skrivvägarna, de befintliga bildkomponenterna och bildmappningarna. Guiden, versionerade artikelbilder och dekorativ semantik följer kontraktet. Fysisk iPhone verifieras separat.
