# Tassla · aktuella vyer den 5 december 2026

Skärmbilderna är tagna i React Native Web med syntetiska data, normal text, 390 × 844 i layouten och 780 × 1688 bildpixlar. Webbläsarens zoom är 100 procent. Provet på kort höjd är 390 × 667 i layouten med samma pixeltäthet. Fysisk iPhone, verklig registrering och systemdelning har separata kontroller.

| Vy | Skärmbild |
|---|---|
| Hem | [Dagens översikt](hem.png) |
| Logga | [Snabbval och historik](logga.png) |
| Träning | [Nästa övning, Alla övningar och Min träning](traning.png) |
| Kunskap | [Sökning och guider](kunskap.png) |
| Mer | [Ingång till guiden](mer.png) |
| Checklistor | [Fyrkantiga markeringar](checklistor.png) |
| Utveckling | [Hundens ålder och fas](utveckling.png) |
| Insikter | [Beskrivande loggöversikt](insikter.png) |
| Dagens framsteg | [Horisontell progressbar](dagens-framsteg.png) · [Rev02, tidigare och nu](progress-jamforelse.png) |
| Startguide | [Notis](startguide-notis.png) · [Öppen pratbubbla](startguide-bubbla.png) · [Kort skärm](startguide-kort-skarm.png) |
| Tassla-pass | [Val av avsnitt](tassla-pass-urval.png) · [Bild av A4-rapporten](tassla-pass.png) · [PDF](tassla-pass.pdf) |

Den tidigare [startguiden med modal](../ios-ux-finish-01/start/README.md) finns kvar för jämförelsen. Den aktuella guiden provades genom alla fem flikar, med Hoppa över, Klar och omstart från Mer. Framstegen provades med bekräftad markering, ångra, misslyckad skrivning och Minska rörelse.

## Syntetiskt exempel med vardagsmönster

[PDF med loggexempel](tassla-pass-loggexempel.pdf) · [Bild](tassla-pass-loggexempel.png)

Exemplet räknar fiktiva kisshändelser, bajshändelser och promenader för en vecka. Medianen **3 timmar** gäller fyra mellanrum mellan kissregistreringar inom samma dag. Händelser som saknas i loggen ingår inte. Avsnittet finns bara i det märkta exemplet. Det finns ingen koppling till användarnas loggdata. Tassla-passets avsnitt för hundprofil använder den märkta Tassla-illustrationen.

## Återskapa

Bygg `tools/visual-check/app.tsx` med det befintliga byggverktyget. Kör `node tools/visual-check/render-passport-example.mjs <katalog>` och `python tools/visual-check/render-tour-pass-evidence.py` med `TASSLA_PASSPORT_FIXTURES` satt till samma katalog. Ange även `TASSLA_UI_BASE_URL`, `TASSLA_UI_EVIDENCE` och vid behov `TASSLA_UI_CHROMIUM`. Renderaren använder Playwright, pypdf och Popplers pdftoppm. Källan till A4-rapporten är densamma som i appens PDF-export.
