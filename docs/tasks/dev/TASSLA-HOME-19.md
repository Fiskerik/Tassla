# TASSLA-HOME-19 · Ett lugnare Hem

Bas 2cc5cc42eb8fec9416567ab685d8d4fa90df643e. Erik vill att Hem blir luftigare med dagslistan hopfälld. Dagens status, profil, Utveckling och snabbval ska vara lätta att hitta. Codex är ensam skrivare med egen granskning enligt Erik. Skrivvägar i kön samt plan, skärmkontrakt, kö och rapport. Inga nya beroenden, data, råd, ändringar i sparflöden eller distribution. Låg risk för data, medelrisk för tillgänglighet och återkoppling vid fällning.

Behåll hundens identitet, separata vägar till Framsteg och checklistan, Planera dagen och befintlig uppgiftsstatus. Normal dag startar hopfälld med räknare och pil. Tryck visar de tre första uppgifterna, avprickning, Visa listan och Planera. Nyss skapad första punkt ska synas. Fel och osäkra ändringar får aldrig döljas. Datum- och hundbyte får inte visa gammal status. Ge Snabblogga tydlig egen rubrik. En guide får bild och luft, övriga avsnitt nås med lodrät rullning. Samma färger och typsnitt som i Tassla.

Underlag i ägarens två bilder, Hem-kontraktet och panel 1. Kontrollera syntetiskt på 375, 390, 402 och 430 px, normal och minskad rörelse, med/utan innehåll, byte, fel, öppna, bocka av, stänga och återgå. Jämför före/efter med panel 1. Kör pnpm check, diff, kö, RN Web och osignerad iOS-export. Verklig telefon och livekonto redovisas separat.

## Utfört 2026-12-18

Critic gav PROCEED WITH CHANGES. Första avprickningen kräver nu att användaren öppnar raden. Diagrammet har egen tryckyta med antal, pilen och rubriken delar knapp, och ingen sparstatus kräver att användaren först öppnar raden. I provet vid 390 px krympte ett normalt kort med tre synliga uppgifter från cirka 257 till 70 px. Fällningen är lokal och påverkar inga loggningar. Extra bildutrymme går till befintligt porträtt och en aktuell guide.

Vid genomgången togs en duplicerad bildgren bort. Hemvyn har en gemensam beräkning av räknaren och den öppna listan. Tester för återkomst till Hem och det tidigare modalflödet uppdaterades för att följa de verkliga knapparna. Skärmbilder i daily3/checks19 och paneljämförelse i daily3/rev19.png. Interaktiv jämförelse med föregående version i daily3/hem.html. Testdata och generell porträttbild. Ingen ny datakälla eller ändring av profilbilder.
