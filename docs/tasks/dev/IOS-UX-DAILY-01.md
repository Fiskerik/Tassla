# Fyra luftigare vardagsvyer

Plan v1. Bas `d122622645eefb3f4c44ce488afea7105624d878` med de avslutade lokala UI-ändringarna för Utveckling och Logg i arbetskopian. Eriks senaste uppdrag godkänner turordningen och hierarkin nedan. Det förtydligar rev02:s visuella layout. Samma datakällor, val av hund, versioner, flikar, sparflöden och åtkomstgränser gäller. Läs berörda paneler i [skärmkontraktet](../../design/vision-rev02-screen-contracts.md), Hem-specifikationen för del 1 och designreglernas §14 för samtliga. Risk L för ändrad presentation och prioritet. För Kunskap provas separat återgång mellan läsytorna.

## Deluppgifter och acceptans

| ID | Användaruppgift och scope | Bevis |
|---|---|---|
| IOS-UX-DAILY-HOME | På Hem ser jag aktuell ålder och fas, en relevant rekommendation och dagens aktiviteter utan att först gå förbi tränings- och historikkort. Visa guidens titel och kort ingress i Just nu. Välj en befintlig övning som fallback. Träning vid sidan av guiden och senaste bekräftade aktivitet ligger i kompakta rader längre ned. Bevara tillgängliga fel och väntande ändringar. Ge ett tydligt nästa steg via befintlig rutinhantering vid tom dag. | Hem laddad/tom, 375/430, 375×667 och stor text. Rätt artikel, träningssteg, logghändelse, Checklista och Framsteg. |
| IOS-UX-DAILY-TRAINING | Jag hittar nästa övning direkt efter flikväljaren när ett program kan återupptas. Befintliga riktiga progressvärden och status visas i ett varmt kompakt bildkort. Programkatalogen ligger nedanför i Rekommenderat. Filtersemantik och program/steg bevaras. | Relevanta katalog- och träningsprov, aktiv övning, inget pågående, pausad/okänd, smal och stor text. |
| IOS-UX-DAILY-KNOWLEDGE | Jag kan välja Checklistor eller Vanliga frågor direkt intill sök. En faktiskt vald relevant guide får bild och tydlig titel. Övriga guider ligger som korta rader med befintliga motiv där de fungerar. Sök, tomt, återförsök och val av exakt version behålls. | Riktiga knappmål, guide/sök/tillbaka, öppna FAQ och checklistor från första vyn. Prova lång titel och stor text. |
| IOS-UX-DAILY-PROGRESS | Jag ser dagens bekräftat klara aktiviteter först. Resten ligger under **Kvar idag**. Den befintliga ringen blir en kompakt överblick med samma dagsmängd och källa som Hem. Bock, detalj, återförsök och rörelse behålls. | Blandad dag, ingen klar, alla klara, tom, partiell/okänd, markera/ångra och återgång. Stor text och kontrast. |

## Skrivägare och skrivvägar

En implementer äger varje del i tur och ordning. Koordinatorn skriver denna specifikation, panelkontrakt, kö, beslutscheckpoint och bilder. Endast QA och Reviewer granskar självständigt och skrivskyddat. Inga källor, beroenden, bildtjänster, nya dataändamål eller native-/TestFlight-operationer ingår. Befintliga lokala fotografier och Ionicons används där de passar.

- Hem: `src/features/home/HomeScreen.tsx`, `src/features/home/README.md`, `tests/home-vision.test.mjs`, `tests/home-log-empty-feedback.test.mjs`, `tests/daily-activity-ui.test.mjs` för den beställda tomlägesåtgärden, `tools/visual-check/verify-home-log-source.py`, `tools/visual-check/verify-home-memory.py`, `tools/visual-check/verify-traction-home.py`, `tools/visual-check/verify-vision-r02-home-panels.py`.
- Träning: `src/features/training/PublishedTrainingScreen.tsx`, `src/features/training/README.md`, `tests/training-overview.test.mjs`.
- Kunskap: `src/features/knowledge/KnowledgeScreen.tsx`, `src/features/knowledge/README.md`, `tests/knowledge-search-screen.test.mjs`, `tests/knowledge-training-empty-feedback.test.mjs` för befintliga tomlägesingångar. Koordinatorn justerar det befintliga bildformatsprovet i `tools/visual-check/verify-vision-r02-home-panels.py`.
- Framsteg: `src/features/home/DailyProgressScreen.tsx`, `src/features/home/README.md`, `src/theme/tokens.ts` enbart måtten för den befintliga ringen i Framsteg, `tests/daily-progress-screen.test.mjs`, `tools/visual-check/verify-vision-r02-home-panels.py`.
- Koordinator: `docs/tasks/dev/IOS-UX-DAILY-01.md`, `docs/tasks/dev/queue.json`, `docs/design/vision-rev02-screen-contracts.md`, `docs/decisions/MASTER-LOG.md`, före/efter-jämförelse per panel i lokal rendercache och `docs/design/evidence/ios-ux-daily-01/home.png`, `training.png`, `knowledge.png`, `progress.png`.

## Checkpoint

Förejämförelser för panel 1, 6, 7 och 3 finns i den lokala rendercachen `daily-ux-before`. Bygg och granska Hem först. Efter varje avgränsad del körs funktionsprov, RN Web-render mot rev02 och `pnpm check`. Native och live-data redovisas separat.

UI Critic såg alla fyra före-renderingar. För Hem prioriteras en enda rekommendation före dagslistan och en kompakt historikrad. För Träning ska nästa övning synas före programkatalogen. För Kunskap ska genvägarna och det visuella avståndet mellan huvudguide och övriga guider vara tydliga. För Framsteg är genomförda och återstående rader i separata grupper den viktigaste skillnaden. Varm palett och fotografier återanvänds. Critic v1 PROCEED, med särskild kontroll av Hemmets genvägar, exakt destinationsval, bekräftad aktivitet och bevarad felåterkoppling.

### Hem

[Lokal render](../../design/evidence/ios-ux-daily-01/home.png) med syntetisk dagsdata och produktionskomponenter. Vid 375 och 430 × 844 ligger väg till den valda guiden, Dagens att göra och tre genvägar i första vyn. Vid 320 × 667 med 140 procent text ligger framstegskontrollerna på egen rad. Just nu-kortet har en kompakt etikett, titel och kort ingress. Senaste bekräftade logg eller träningsminne ligger efter genvägarna. Tom dag kan öppna den befintliga aktivitetsväljaren direkt.

§14.1–2, 4–13, 15, 17–18 Ja i lokal render för ändringsytan: huvudhandling, synlig titel, ärliga statusar, kontrast, delade symboler, minst 44 pt, textprov, navigationsmål och rätt hundsammanhang. Punkt 3 ej tillämplig för översikten. För punkt 14 provas laddning, tomt, fel och bekräftad historik separat. Punkt 16 blev Ja för komposition, färg, typografi, komponentformer, täthet och bildspråk efter att UI Critic såg andra jämförelsen och den omsatta textlayouten. Native Dynamic Type/VoiceOver och verkligt konto står separat.

Vid återstart tog koordinatorn skrivansvaret från den avbrutna implementeraren. Pausad träningsresa med en okänd ändring visar kontrollen för samma ändring. Bara ett exakt ID-bundet träningsförslag visar övningstiteln. Den neutrala reservvägen heter **Utforska träning**. Oberoende QA och Reviewer gav avgränsat PASS. Hemmets fyra bredd-/textprov och `verify-home-log-source.py`, `verify-home-memory.py` samt `verify-traction-home.py` passerade efter korrigeringarna.

Slutlig `pnpm check` 932/932 och `git diff --check` passerade. Nästa del är Träning.

### Träning

[Lokal render](../../design/evidence/ios-ux-daily-01/training.png). Fortsätt ligger direkt efter vyväljaren, med övningsnamn före programnamn och bekräftad progress. Återupptagning öppnar exakt steg. En pausad eller obekräftad träningsresa öppnar programöversikten med rätt status. När bara den pågående övningen finns visas det att nya rekommendationer saknas.

§14.1–2, 5–10, 12–13, 15, 17–18 Ja i lokal RN Web för berörd översiktsyta. Punkt 3–4 och 11 ej tillämpliga där. §14.14 skiljer på tillgänglig, pausad, obekräftad och tom. §14.16 Ja för komposition, färg, typografi, komponentformer, täthet och bildspråk efter omrendering där fotot ligger ovanför bred text vid 320 pt. Native och publicerad databas ej provade.

QA och Reviewer PASS. `pnpm check` 932/932 och diffkontroll. Slutlig browserkörning 4/4 för 320/375/430 pt, inklusive exakt aktiv övning, paus till program, väntande status och avsaknad av fortsättkort när ingen träningsresa är påbörjad. Nästa del är Kunskap.

### Kunskap

[Lokal render](../../design/evidence/ios-ux-daily-01/knowledge.png). Checklistor och Vanliga frågor finns direkt efter sök. Vid liten bredd eller stor text får varje genväg sin egen rad. För dig visar en huvudguide med foto och ingress. Övriga guider, biblioteket och sökresultat använder kompakta rader med hela titeln och befintligt bildfokus. Sökterm bevaras i läsresans retur.

§14.1–2, 5–10, 12–13, 15, 17–18 Ja på ändringsytan i lokal RN Web. 3–4 och 11 ej tillämpliga. §14.14 omfattar laddnings-, tom- och felvägar med existerande destinationskontroller. §14.16 Ja i alla sex dimensioner efter UI Critics andra jämförelse. Bildverifieringen mäter clip-ytan för huvudkortets 16:9, miniatyrernas kvadrat och artikelns 16:9. Native och live skiljs från de syntetiska testresorna.

QA och Reviewer PASS. `pnpm check` 933/933, fyra bredd-/textprov, bild- och returprovet i review 23/23 och public 4/4, samt diffkontroll passerade. Nästa del är Dagens framsteg.

### Dagens framsteg

[Lokal render](../../design/evidence/ios-ux-daily-01/progress.png). En 124 pt ring visar samma verifierade dagsmängd som Hem. Porträttet ligger i ringen och antalet står bredvid. Valda aktiviteter grupperas med **Klart idag** före **Kvar idag**. Vid bockning och ångring följer raden den bekräftade statusen och behåller samma komponentidentitet. Den redan befintliga rörelsen använder samma bekräftelseunderlag.

§14.1–2, 5–10, 12–13, 15, 17–18 Ja på ändringsytan i RN Web. Punkt 3–4 ej tillämpliga, och punkt 11 gäller det befintliga faktiska klarmeddelandet. Ring/listrader, textskala och tryck provas med samma dagsdata. Punkt 16 fick Ja i sex visuella dimensioner från UI Critic. Native Dynamic Type, VoiceOver och faktiskt konto/live-data återstår separat.

QA och Reviewer PASS. Ringen är explicit tillgänglig i React Native-komponenten och den visuella kopian av antalet döljs för hjälpmedel. Punkt 14 verifierades med färdig, tom, laddande, fel, okänd, partiell och fullt avbockad dag. Fyra slutliga breddprov och `verify-vision-r02-home-panels.py` i progressläge passerade 16/16 review och 2/2 public. Bockning och ångring provades med bevarat element-ID och korrekt antal.

Slutcheckpoint för alla fyra delarna. Samlat RN Web-prov 16/16, `pnpm check` 933/933, `git diff --check` och kövalidering passerade. Lokal public iOS JavaScript-export passerade med 1 637 moduler. De fyra skärmbilderna och respektive checkpoint finns ovan. Fysisk iPhone och live-data är ej verifierade.
