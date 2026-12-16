# TASSLA-TRAINING-04 · Rätt nästa steg i Träning

Plan v1 · 2026-12-16 · Bas a94c7d24e363d0ba6920486b9a3c8bc3bd3dfb92 med föregående lokala checkpoint. Koordinatorn är ensam skrivare och granskar själv på Eriks uppdrag. Startkopior före ändring i chattens daily3/before4.

P1.1. Skilj tidigare aktivitetsmarkeringar från en sparad träningsresa på översikten och vid start.

Panel 6 och träningsguiden styr form och navigering. Föreprovet visar Fortsätt träna för steg 2 men Starta träningsresa i detaljen. SQL 202610240001 väljer första steget vid ny resa. Behåll valt program och läsbar övning, befintlig startknapp och separata markeringar. Kontrollera även att laddningsfel inte erbjuder start.

## Skrivvägar och kontroll

- `src/features/training/PublishedTrainingScreen.tsx`
- `src/features/training/README.md`
- `tests/training-overview.test.mjs`
- `tests/training-screen-policy.test.mjs`
- `tools/visual-check/verify-training-continue-progress.py`

Dessutom plan, kö, rapport och panelkontrakt. Inga nya beroenden, råd, ändringar i sparning, distribution eller behandling av uppgifter.

Fortsätt kräver bekräftad resa och rätt steg. Öppning och retur ändrar ingen status. Förklara första steget vid ny resa med tidigare markering. Prova aktiv, ny, pausad och osäker status. pnpm check, git diff --check, python tools/dev_flow.py validate, Syntetiska RN Web-prov och egen granskning enligt Eriks uppdrag.

## Checkpoint · 2026-12-16

Samtliga angivna filer ändrade. Rättade skillnaden mellan läsning och fortsättning, status vid läsfel och förklaring före start. Ingen skrivning vid öppning. Städade villkor, ikonval och gammal ordningsbeskrivning. Jämförde panel 6 och före/efter inklusive retur. 75 riktade tester, 954/954 i pnpm check, 12 scenarier i RN Web. Efter aktiv start öppnades steg 1 utan tillgodoräknat pass, sedan program, tillbaka och samma steg. Äldre Insikter och Tränings bildbeskärning provade separat inklusive bildfel. Ingen ny extern granskning, ingen verifiering mot live-RLS, iPhone, gammal publicerad version eller hundbyte i en fysisk session.

Nästa steg är val före behörighet i Påminnelser och hela datum i hundkortet.
