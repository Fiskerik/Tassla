# Tassla — bilder från den avslutande UX-genomgången

För aktuell startguide, framstegsvy och normaltextbilder, se [renderar från 1 december](../ios-ux-tour-pass-01/README.md). Bilderna nedan visar föregående omgång.

## Ändringar i denna omgång

| Vy | Vad som märks | Bilder |
|---|---|---|
| Checklistor | Träningens markör är lika stor som rutinernas. Symbolen leder till övningen och ersätts av bock när träningen är bekräftad. | [Före och efter](checklist/panel-4-comparison.png) · [Bekräftad träningsstatus](checklist/confirmed.png) |
| Registrering och Mer | Tre korta steg om Hem, Logg och Träning. Hoppa över finns i varje steg. Mer öppnar guiden från början. | [Alla tre steg och Mer](start/README.md) |
| Planerad hälsa | En kortare rubrik och en sammanhållen rad för datum, tid och status. | [Före och efter](support/planerad-jamforelse.png) |
| Tassla-pass | Avsnittsvalet syns före förhandsvyn. Delning ligger efter dokumentet. | [Före och efter](support/pass-jamforelse.png) · [Avsnittsval](support/pass-urval.png) |
| Betainfo | Sammanhängande läsvy med avdelare mellan avsnitten. | [Före och efter](support/betainfo-jamforelse.png) |

## Övriga produktresor

| Flöde | Prov och bild |
|---|---|
| Hem → Checklistor → Dagens framsteg | Samma dag, markerad rutin och bekräftat antal. [Bilder](../ios-ux-app-01/checklist/README.md) |
| Hem → Utveckling → guide | Guideöppning, returer, valpfas, vuxenläge, giltig ålder, saknade uppgifter och felprov. Hemmets tillgängliga knappnamn läser även fasen. [Vuxenläge](support/utveckling-vuxen.png) · [Läsvy](support/utveckling-guide.png) |
| Träning → övning → pass → delmål | Fast passknapp och en separat kvittens före delmålsvalet. [Före och efter](../ios-ux-app-01/training/README.md) |
| Logga → historik → Insikter | Ett tryck till dagens snabbval, datum i historiken, ångra och tillbaka till det valda datumet. [Prov och jämförelser](../ios-ux-app-01/log/README.md) |
| Kunskap → sökning → läsare, FAQ eller faslista | Rätt versionsbundna artikel i fixturen, källor och tillbaka. FAQ anger öppen och stängd status. Faslistan öppnas och visar bekräftad bock efter provsparning. [FAQ](support/faq.png) · [Faslista](support/faslistor-detail.png) |
| Mer, Hälsa, vikt, påminnelser och Hundprofil | Vägar från Mer, plan och historik, viktformulär, systemstatus för påminnelser och profilredigering. [Skärmöversikt](support/oversikt-vardag.png) |
| Inloggning, återkomst, första hundprofilen och Konto | Huvudhandlingar, validering, väntande och misslyckad återkomst samt information och returvägar. [Skärmöversikt](support/oversikt-konto.png) |

Bilderna är från React Native Web med syntetiska data. `pnpm check`, riktade browserprov och publik iOS-export kördes lokalt. Fysisk iPhone, verklig registrering, VoiceOver och systemdelning har separata kontroller. [Hälsas provresultat](support/halsa-prov.json) · [Checklistfiltrens provresultat](support/checklistfilter-prov.json)
