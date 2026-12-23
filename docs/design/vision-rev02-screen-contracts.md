# Vision rev02 — byggkontrakt för samtliga skärmar

Uppdaterad 2026-11-27. Beställt av Erik som underlag för kommande Codex-implementation. Status: designmål, inte färdig UI eller godkänd produktionsfunktion. Läs [designreglerna](../design-rules.md), [objektkontraktet](vision-rev02-objects.md) och faktisk kod före implementation. Panelerna i `vision_rev02.jpg` numreras vänster–höger, övre raden 1–4, undre 5–8.

## Gemensam grund

Låt rev02 vägleda det visuella uttrycket. Ordna huvudhandling, fördjupning och tillbakaresa kring det ägaren försöker göra på iPhone. En dokumenterad förbättring av resan har företräde framför exakt visuell likhet enligt ägarens förtydligande 2026-11-27. För Hem och Logga är [ägarens val i DAILY-UX-02](../tasks/dev/DAILY-UX-02.md) utgångspunkt.

Den senare godkända Träningsskissen anger färger och hierarki för EDITORIAL-UI-01. Varm pappersyta, mörk mossgrön huvudaccent och gul primärhandling används på de berörda ytorna. Erik bad 2026-12-11 om en mjukare textfamilj i hela appen. Implementationens val är Nunito, vilket ersätter skissens serif i rubriker. Skärmarna behåller sina befintliga uppgifter, data och bekräftelseflöden. [Plan och verifiering](../tasks/dev/EDITORIAL-UI-01.md)

- Varm gräddvit bakgrund och nästan vita kort enligt designreglernas färgkontrakt; färgen sitter på relevanta ytor, symboler och bilder. Återanvänd destinationsfärger för destinationer, händelsefärger för händelser och grönt för status/val. Färgerna ska inte blandas ihop för att råka ge rätt kulör.
- Föreslagna basmått: sidmarginal 24 pt, sektionsgap 12–16, kortpadding 12–16, kortradie 16, radseparator 1. Skärmtitel 24/30 med vikt 700; sektionsrubrik 16/22 med vikt 700; brödtext 14–16/20–24; metadata 13/18. Hem har sitt mer precisa kontrakt. Måtten är byggmål, inte extraherade bildpixlar, och uttrycks i gemensamma tokens/varianter.
- Segmentkontroller: ljus varmgrå sammanhängande kapsel, vald del grön med kontrasterande text, höjd minst 44. Filterchips: mjukt rundade separata ytor med vald grön variant. Nuvarande `Tabs`-understrykning är inte en visuell ersättning; bygg en opt-in variant med bevarad semantik.
- Bildkort har bilden ovanför texten enligt panel 6/7. Återanvänd rätt bildroll och definierad beskärning. Text på mörk bildoverlay är inte likvärdig med referensens bild-över-text-kort.
- Listor är grupperade ytor med diskreta separatorer, inte en serie stora kort. Rubrik, ingress, metadata och primär handling får inte alla samma feta textstil.
- Aktiva navigationssymboler/etiketter är gröna, övriga neutrala. Samma fem huvudflikar finns kvar. Detaljvyer visar tillbaka och behåller ingångens huvudflik vald.
- Bild-/färgtokens införs avgränsat; andra konsumenter ändras inte genom ett ogenomgånget globalt defaultbyte. Föreslagna komponentnamn är inte befintliga API:er.

## Panel 1 — Hem

Normativt detaljkontrakt finns i [HOME-REV02-visual-ux-spec](../plans/HOME-REV02-visual-ux-spec.md) med senare ägarjusteringar nedan. Vid hundens namn och ålder öppnar **Utveckling** hundens tidslinje direkt. Porträttet öppnar Hundprofil. Ägarjustering 2026-12-18 enligt [TASSLA-HOME-19](../tasks/dev/TASSLA-HOME-19.md). Ge namn, ålder och porträtt mer plats. **Dagens uppgifter** börjar som en rad vid bekräftade uppgifter. Rubrik och pil visar eller döljer upp till tre punkter, lodräta framsteg, **Visa listan** och **Planera**. Räknaren med diagram är en separat knapp till Framsteg. Visa antal som 1/3 enbart när underlaget är komplett. Vid tom dag syns **Planera dagen** direkt. Behåll nyss skapad punkt och återhämtning synliga. Jämfört med panel 1 får användaren ett extra tryck för första avprickningen. Det frigör plats för **Snabblogga** och en guide med större bild. I fristående läge utan snabblogg finns de tre genvägarna Logga, Träna och Kunskap. Visa bara tillgängliga tränings- och historikrader. Ett tips från Hem öppnar rätt innehåll med retur till Hem. [Aktuell Hem-resa](../../src/features/home/README.md)

[Veckan först, 2026-12-18](../tasks/dev/TASSLA-HOME-20.md). Erik vill börja med en tillbakablick. Efter identiteten visas **Din vecka med hundens namn**, sedan **Dagens uppgifter** och **Snabblogga**. Veckan tar plats före checklistan för att visa vad som hänt även om inga uppgifter är planerade. En tryckyta leder direkt till Insikter med Vecka valt. Ingen upprepning längre ned. Staplarna motsvarar bekräftade loggningar per dag. Träningspass och delmål redovisas separat i text. Ingen tom stapel för framtid eller ofullständigt underlag.

[Din vecka, 2026-12-18](../tasks/dev/TASSLA-HOME-21.md). En egen sjöillustration i dagsljus eller kvällsljus ger kortet en tydligare identitet. Låt rubriken och Se insikter ligga på den lugna vänstersidan. Visa veckans antal med större siffror och sju små dagmarkeringar till höger när loggen ger underlag. På så sätt förblir den första vyn luftig med plats för både dagslista och snabbval. Rubriken och sammanfattningen är text som följer systemets inställningar.

Ägarjustering 2026-12-12. Hundporträttet öppnar den läsbara hundprofilen. Utveckling öppnas därifrån, och identitetsraden på Hem visar namn och ålder. De tre tonade genvägarna visar ägarens tass, hatt och bok med centrerade etiketter. [Uppgift och verifiering](../tasks/dev/APP-FEEDBACK-DEC12.md)

Ägarjustering 2026-12-13. Tass, hatt och bok återkommer i bottenmenyn tillsammans med ett hus och fyra rutor i samma bildstil. Behåll läsbar text och en egen tydlig markering av aktiv flik. [Ikonfamilj och verifiering](../tasks/dev/APP-ICON-FAMILY-01.md)

Kodankare: `src/features/home/HomeScreen.tsx`, `ProductWorkspace.tsx`, `daily-activity-model.ts`, `src/components/ui/DailyActivityItem.tsx`, `DestinationTile.tsx`. Den aktuella arbetsbasen har Hem A från DAILY-UX-02. Historiska QA-resultat för R02-2 v11 gäller den dåvarande layouten. Aktuell paketstatus och verifieringsgränser finns i kön och i DAILY-UX-02.

## Panel 2 — Utveckling

- **Uppgift/ingång:** förstå hundens aktuella ålder och kommande faser. Öppnas med **Utveckling** på Hem eller Mer, eller den fullbreda primärknappen **Visa utveckling** på Hundprofil. Återgå till samma ingång. Redigera och Byt hund har sekundära knappar.
- **Komposition:** tillbaka och `{namn}s utveckling`, sedan det rundade porträttet med en gemensam ålders- och fasetikett. Valp och unghund har en tunn rak tidslinje direkt efter bilden. Vuxenvyn går direkt från foto till **Läs vidare**. Rekommenderade guider bildar en sammanhållen lista. **Förslag för fasen** är en separat stängd öppningsrad.
- **Form och färg:** behåll bildmotivet och den varma bakgrunden. Åldersetikettens vita text har full opacitet och en mörkgrön bakgrund med cirka 80 procent opacitet. Etiketten ska gå att läsa över en ljus del av bilden. Tidslinjen har grön förfluten tid och en grön markör mot neutral bana. Ägarens raka tidslinje och placering på bilden från november ersätter referensbågen.
- **Objekt och handling:** ålder härleds från befintligt födelsedatum. Tidslinjen visar kalenderålder fram till 24 månader. Guidens rad öppnar exakt befintlig publicerad version. Fasraden öppnar de tre uttryckliga kontextvalen och visar endast publicerade, versionerade förslag med källor.
- **Tillstånd:** vuxen har en åldersetikett och ingen egen tidslinjeyta. Okänt, framtida eller ogiltigt födelsedatum får en kort neutral förklaring. Fasdelen visar sina egna laddnings-, tom- och fellägen när den öppnas. Läsningen har separat status. Hundbilden är dekorativ och generisk.
- **Acceptans:** jämför bildens fokus, den enda åldersetiketten, linjen, listan och den stängda fasraden vid 320/375/430. Prova etikettens synlighet, fasval, källor, guide och tillbaka med större text. Aktuell deluppgift och evidens finns i [IOS-UX-DEVELOPMENT-01](../tasks/dev/IOS-UX-DEVELOPMENT-01.md).

## Panel 3 — Dagens framsteg

- **Uppgift/ingång:** se dagens bekräftat klara aktiviteter; öppnas från Hem/dagsvyn när byggd. Pushad detalj med synlig tillbaka-knapp, Hem vald. Bakåtknappen är en dokumenterad navigationsavvikelse från panelens avbildade titelrad, eftersom vyn öppnas från Hem. Den återför till samma ingång och scrollposition.
- **Komposition:** synlig tillbaka-knapp och centrerad titel → kompakt överblick med `{klart} av {alla}` och horisontell progressbar → **Klart idag** → **Kvar idag** när aktiviteter återstår → varm sammanfattning när allt är klart. Den kortare överblicken ger plats för fler uppgifter direkt på skärmen. [Jämförelse med rev02 och föregående layout](evidence/ios-ux-tour-pass-01/progress-jamforelse.png)
- **Form/färg:** neutral bana med grön fyllning. **Visa dagens uppgifter** öppnar dagsvyn. Fyrkantiga statusmarkeringar följer Dagens uppgifter och gör det lätt att skanna om en uppgift återstår. Den varma slutförandeytan visas när hela listan är klar.
- **Objekt/handling:** samma hela dagsmängd/count som Hem. Varje utförd rad måste komma från exakt tillåten källa och visa faktisk tid om den finns. Logghändelser får inte räknas som dagsuppgifter bara för att referensen visar en kissrad. Aktivitet öppnar rätt källa.
- **Lucka/tillstånd:** inga aktiviteter ger tomt läge. Progressbaren visar enbart bekräftat antal. Händelser med känd klocktid visar den. Veckomål kräver eget mål- och periodkontrakt.
- **Acceptans:** progressbaren och listan visar samma bekräftade dataläge. Markering via rätt källa ändrar Hem och denna vy konsekvent.

## Panel 4 — Daglig Checklista/hantering

- **Uppgift/ingång:** se och hantera de dagsaktiviteter som Hem sammanfattar. Tillbaka till Hem. Detta är separat från Kunskaps faschecklistor.
- **Komposition:** tillbaka + Dagens uppgifter (Uppgifter för övriga perioder) → kapselsegment → dagskort med rubrik/count/progress → fulla uppgiftsrader → kommande aktiviteter endast där faktisk plan finns. Befintlig rutin-/träningshantering får en tydlig undersektion/åtgärd här, utan att fylla Hem.
- **Form/färg:** fyrkantig checkbox/status; här kan radens ämnessymbol och kort hjälprad finnas, till skillnad från Hem. Rad minst 56–64 pt vid två textrader och kan växa. Gröna statusmarkeringar, varierade diskreta ämnesytor. Ändra/ta bort finns i radens detalj/meny med återhämtning.
- **Objekt/handling:** samma dags-ID, datum, tidszon och källhärledda completion som Hem. Egen rutin markeras av ägaren. Träning öppnar källsteget och använder läsbar status, ingen andra checkboxskrivning. Fulla namn är tillgängliga. `Välj aktiviteter` når befintliga val av rutin och träningssteg.
- **Lucka/tillstånd:** referensens `Idag/Denna vecka/Alla` kräver verkliga avgränsningar och kompletta läsningar för respektive flik. Bygg Idag-resan först; visa inte tomma låtsasflikar. Vecka/Alla och Kommande är uttryckliga senare funktioner tills deras urval finns. Visa datum/hjälp begripligt i fördjupningen utan interna käll-ID:n.
- **Acceptans:** fem/sju/inga uppgifter; hantering, rätt completion-källa, fel/osäkert svar och tillbaka till samma Hem. En framtida vaccinationsplan är aldrig en utförd vaccination. Bildens filterblock kan inte rapporteras färdigt innan alla visade filter fungerar.
- **Hanteringsingång i dagskortet.** Kugghjulet skiljer rutinhanteringen från periodvalen ovanför. Kontrollens namn för hjälpmedel är **Hantera rutiner och aktiviteter**. Tryckytan är minst 44 × 44 pt. [Före och efter samt vardagsresan](evidence/ios-ux-app-01/checklist/README.md)
- **Välj en exempelrutin.** Fliken Rutiner visar tre ifyllda exempel i tomläget och via en åtgärd i rutinlistan. Ett valt exempel öppnar det vanliga formuläret. Innehåll och upprepning går att ändra före **Spara rutin**.
- **Träningsstatus i dagens lista.** Rutan följer samma storlek och vänsterlinje som rutinrutan. En träningssymbol visar att hela raden öppnar övningen. Bekräftat klar träning visar grön bock. [Före och efter](evidence/ios-ux-finish-01/checklist/README.md)

## Panel 5 — Logga

- **Uppgift/ingång:** snabbt registrera en vardagshändelse och se dagens tidslinje. Huvudflik Logg; ingen ny huvudnavigation.
- **Komposition.** Ägarens Logga A börjar med titel, kompakt **Insikter** och den ljusa datumväljaren före **Snabblogga idag**. **Fler typer** och gult **Lägg till** ligger tillsammans under de fyra snabbvalen, på bredd från 360 pt och uppåt. Valt datum styr **Händelser**. Ett historiskt val förklarar datumskillnaden före snabbvalen. Snabbval registrerar idag med befintligt dublettskydd. Vid manuell registrering kan användaren välja typ och kontrollera lokalt datum och tid före sparning.
- **Form och färg.** Tid ligger till vänster om färgad kategorisymbol och händelsenamn. Kategorins färg och symbol återkommer i snabbval och historik. Datumytan är ljus och språkligt knuten till listan. Primär manuell registrering använder den gemensamma gula knappen.
- **Ikoner.** Loggas händelsemotiv följer samma mjuka skulpterade uttryck som Hem och bottenmenyn. Snabbval, tidslinje och redigering delar symbol per typ. Tre gula droppar betyder Kiss och en blå betyder Vatten. Text, symbolform och vald markering hålls läsbara även där färgerna ligger nära varandra.
- **Objekt/handling:** `dog_events` via befintlig loggmodell/dataadapter; tid och anteckning från sparad händelse. Befintliga typer, snabbval, Fler, dubbeltrycksskydd, historik och ångra bevaras. Datumfilter använder verklig händelsetid och befintligt datumkontrakt. Raden öppnar detalj, inte en ny registrering.
- **Lucka/tillstånd:** Insikter öppnas från sidhuvudet. Ingen dekorativ tom flik. Ingen påhittad sovduration eller matmängd. Tom dag är ett vänligt tomt tillstånd. Avbruten manuell registrering skriver inget. Ogiltig, framtida eller obefintlig lokal tid stoppas före skrivning. Spara/fel/osäkert/ångra syns nära handlingen utan permanenta sparbadges på normala rader.
- **Kod/acceptans:** `src/features/puppy-log/LogScreen.tsx`, befintliga loggmoduler och workspace. Jämför tidskolumn, ämnesfärger och listtäthet. Verifiera särskilt att primär kissregistrering fortfarande startar med ett tryck från Loggs landning, samt datumbyte, redigering/radering/ångra och att stort textläge inte döljer knappen. Ingen omskrivning av loggpersistens för designens skull.

## Panel 6 — Träning

- **Uppgift/ingång:** hitta relevant träning och återuppta rätt steg. Huvudflik Träning.
- **Komposition.** Under titeln kommer nästa övning först. När pass finns visar programraden antalet sparade pass i hela resan. I övningen visas antalet på det aktiva steget vid stegnumret. Delmål kräver alltid en separat bekräftelse. **Fortsätt träna** kräver rätt aktivt steg i en sparad resa. Vid tidigare markeringar utan resa öppnar **Öppna övning** det visade steget och en separat start förklarar steg 1. Därefter följer **Alla övningar**, **Min träning** och **Prova något nytt** med upp till två kompakta bildrader. Katalogytorna har synlig tillbakaåtgärd. Paus och väntande eller okänd status öppnar respektive programyta med egen beskedstext.
- **Form och färg.** Varm fotoyta över mossgrönt, Nunito i övningstiteln, gul huvudhandling och gula streck för bekräftade delmål. Rekommendationerna har varmvita radytor och små ämnesbilder. Tonad grafik fyller bildramen när fotot saknas. På en smal eller kort skärm tar fotot mindre plats så att huvudhandlingen syns vid större text.
- **Objekt/handling:** publicerade versionsbundna program/steg och `training_progress`. Fortsätt öppnar samma programversion och nästa tillåtna steg. Filtrens urval måste definieras; `Mina` kräver en uttrycklig betydelse, exempelvis program med sparad progress, inte ett påhittat sparat/favoritfält.
- **Lucka/tillstånd:** bildroll, korttitel, ämnestaggar och duration måste ha verklig källa eller versionsbundet lokalt manifest. Ingen fabricerad 5-minutersetikett eller åldersrekommendation. Ett tillgängligt program ger ett kort, inte en dublett för att fylla raden. Ingen rekommendation ger lugnt tomt läge. Korten får lägga sig i en kolumn när bredden kräver det.
- **Kod och acceptans.** Granska översikt, program och övning mot `PublishedTrainingScreen.tsx` och befintliga innehålls- och progressadaptrar. Kontrollera att de båda katalogvägarna och huvudhandlingen syns tidigt, att bekräftad progress är korrekt och att exakt övning öppnas. Den stora bilden och rekommendationsbilderna ska beskäras efter sina ramar så att motiven framgår. [Bildprov](evidence/training-image-frame-01/README.md)

**Vägledd övning och passlogg.** Visa aktuell övning, en tydlig nästa handling och läget i flödet. Visa det ägaren behöver inför varje steg och ge en tydlig väg till hela instruktionen. Vid passlogg väljer ägaren befintligt kort svar, sparar och får synlig återkoppling när sparandet bekräftats. Fel eller osäkert svar bevarar valet och ger en tydlig väg vidare. Backa eller stäng före sparning utan skrivning. Eventuell delmålsbekräftelse förblir en separat handling enligt befintliga villkor.

**Vald layout för övningsdetaljen.** På ett aktivt steg inför första passet ligger **Logga träningspass** fast nedanför den rullbara instruktionen. Den lägre bildytan lämnar plats åt målet. Passvalet har egen vy med **Spara pass** och **Avbryt**. Avbryt fungerar också när ägaren loggar ytterligare ett pass. Stängning före sparning öppnar läsläget nästa gång. [Arbetsunderlag](../tasks/dev/IOS-UX-APP-01.md)

## Panel 7 — Kunskap

- **Uppgift/ingång:** hitta och läsa en relevant guide, FAQ eller faschecklista. Huvudflik Kunskap.
- **Komposition.** Titel och sökfält följs av **För dig** och **Biblioteket**. Under För dig ligger **Listor för valpens fas** och **Vanliga frågor** före rekommenderad läsning. Sökresultat och bibliotekslista använder kompakta rader. Bibliotekets ämnesgrupper bygger på [guidernas ämnen](../../src/features/knowledge/guide-topics.ts). Behåll tillgång till guider som saknar ämne.
- **Form/färg:** stor liggande bild ungefär 16:9 över rubrik, ingress och metadata. Kompakta guider har kvadratisk miniatyr bredvid den fullständiga titeln. Varma fotografier ger motivanknytning, grönt visar vald flik och lila ikoner visar de två likvärdiga genvägarna.
- **Objekt/handling:** publicerade guideversioner; tryck på bild eller text öppnar samma läsvy. Sök och ämnesfilter gäller en tydligt definierad tillgänglig mängd. Om sökningen bara täcker redan laddat urval anges det begripligt. Artikelns källa/fulltext bevaras.
- **Lucka/tillstånd:** kategorier kräver verklig taxonomi. Visa inte filter som alltid ger samma lista eller en icke-fungerande sökruta. Läs-/övningstid kräver publicerad metadata eller dokumenterad beräkning. Tom sökning, innehållsfel och initial laddning är skilda. Reviewgated FAQ/checklistor får inte exponeras som public genom layoutändringen.
- **Kod/acceptans:** `src/features/knowledge/KnowledgeScreen.tsx`, `FAQScreen.tsx`, `PuppyChecklistScreen.tsx` och befintliga innehållsläsare. Jämför stort kontra mindre bildkort och chipformer. Verifiera sök/filter där byggda, läsning/tillbaka samt fortsatt åtkomst till FAQ och faschecklistor.

## Panel 8 — Insikter

- **Uppgift och ingång.** Se en beskrivande översikt över registreringar via **Insikter** i Logga. Logg förblir vald. Tillbaka återställer datum och rulläge. Från **Hundprofil → Redigera → Insikter** ska ägaren kunna återgå till samma redigeringsvy för rätt hund. Vid osparade eller osäkra ändringar gäller profilens befintliga spärrar. [Profil och återgång](../../src/features/onboarding/README.md)
- **Komposition:** tillbaka och titel → periodval → kort observation med periodens datum → **Kiss & bajs** eller **Sömn** → ett diagram med legend, axlar och staplar → väg till registreringarna. Observationen först och ett diagram i taget ger loggens användare ett snabbt svar och behåller detaljerna inom räckhåll. [Uppgiftskontrakt](../tasks/dev/INSIGHTS-UX-REVAMP-01.md)
- **Form/färg:** gröna kiss-staplar, bruna bajs-staplar och ljusa rutnät. Sömn och Vaken har egna färger och visar registreringsantal. Tillgänglig legend och konkreta textvärden kompletterar diagrammet. Kortet får växa vid radbrytning.
- **Objekt/handling:** fullständigt inläst och periodavgränsad händelsemängd. Periodbyte läser rätt data och visar laddning/otillräckligt underlag. En numerisk eller tabellformad tillgänglig sammanfattning måste kunna återge diagrammet.
- **Lucka/tillstånd:** sömnintervall kräver ett eget datakontrakt. Sömndiagrammet återger registreringar av Sömn och Vaken. Luckor i historiken markeras och glest underlag får en kort faktisk text. Dagar med registrering räknas endast i observationer med dagshinkar. Händelselistan anger begränsad läsning där fler sidor kan finnas.
- **Acceptans:** ringa/tomt/ofullständigt/fullständigt underlag ska gå att skilja åt. Kontrollera periodgränser, legend, verkliga tal och tillgänglig text. Saknat sömnkontrakt blockerar sömndiagrammet, inte annan godkänd beskrivande loggöversikt; kvarstående panelavvikelse redovisas.
- **Återgång till Logga.** Insikter nås från Loggas rubrikrad. Tillbaka bevarar Loggas valda historikdatum. En direktöppnad registrering använder händelsens eget datum. [Aktuella bilder och jämförelse](evidence/insights-ux-revamp-01/README.md)

## Stödskärmar utan egen referenspanel

Mer, Hälsa, planerad/utförd hälsa, vikt, Tassla-pass, profil, kontoinställningar, notifieringsinställningar, inloggning och läs-/formulärvyer är fortsatt del av produkten. För dem gäller samma tokens, typografi, varma ytor, navigation och återkoppling. Lista först deras befintliga användaruppgifter och härled en dokumenterad layout från närmast relevanta referensmönster (grupperad lista, bildkort eller detalj), inte från påhittad nionde panel.

Bevara funktioner, medicinsk information, kontoradering, samtycken, behörigheter och sparflöden. Ingen automatisk migration av dessa skärmar via globala tokenändringar. Ta dem som egna avgränsade designuppgifter med skärmdump före/efter och samma §14. Ägarens önskan om sammanhållen design är mandat för byggunderlaget, inte ett nytt data-/integrationskontrakt.

**Påminnelser.** Ägarens val och Spara val kommer överst. Telefonens aktuella tillstånd visas separat och obekräftad åtkomst skiljs från nekad. Den separata knappen för notiser är den enda som kan begära åtkomst. Den här ordningen gör att ägaren kan välja nytta först. [Provplan](../tasks/dev/TASSLA-SUPPORT-05.md)

**Valfri startguide.** Efter bekräftad första hundprofil kan ägaren välja **Visa tips** eller hoppa över guiden. De fem stegen följer Hem, Logg, Träning, Kunskap och Mer. **Hoppa över** och **Klar** stänger guiden på aktuell flik. **Mer → Kom igång** börjar om på Hem. [Startguidens steg](../../src/features/onboarding/StartGuide.tsx) och [flikbyten](../../src/features/home/ProductWorkspace.tsx)

**Planerad hälsa, Hundprofil, Tassla-pass och Betainfo.** Planens datum och status läses under namnet så att varje rad får plats. Hundprofil delar kortkomponent med Tassla-passet och har ett centrerat porträtt för att kännas igen från Mer. Födelsedatum får en egen rad i båda vyerna så att dagen hålls ihop med månad och år. **Redigera** öppnar formuläret. I Tassla-passets exportvy ligger **Välj vad som delas** efter förhandsvisningen och direkt före **Dela som PDF**. Betainfo visar innehållet som löpande avsnitt med kontakt och retur till Konto. [Uppgift och verifiering](../tasks/dev/APP-FEEDBACK-DEC12.md)

## Leveransmatris för nästa Codex-pass

För varje skärm ska arbetsplanen ange: panel, användaruppgift, synliga block i ordning, token/komponent/asset, verkligt produktobjekt, öppnings-/sparhandling, datalucka och acceptansbild. Alla interaktiva exempel måste ha en verklig destination; obebyggda funktioner skiljs från dokumenterat designmål.

| Del | Beroende | Minsta avslutningsbara leverans |
|---|---|---|
| Gemensam grund + Hem-korrigering | Nya visuella kontrakt; R02-2-status | Tokens, rader, genvägar, hanteringsfördjupning och bildroller i samma riktiga presentation som review |
| R02-3 Logg / Träning / Kunskap | Stabil R02-2-checkpoint och exakt plan | Migrera en vy åt gången; bevara sparning/progress/FAQ/checklistor; bildmanifest före bildacceptans |
| Utveckling | Ålder + publicerade fas-/milstolpskällor | Ålders-/fasresa med sanningsenlig bildroll och klart avgränsade luckor |
| Dagens framsteg / daglig Checklista | Samma fungerande dagsmängd och källregler | Hem → fördjupning → handling → uppdaterat Hem; inga nya falska veckomål/filter |
| Insikter | Fullständiga periodläsningar och avgränsad diagrammodell | Beskrivande faktisk loggdata; sömn som separat del när intervalldata räcker |
| Personligt foto | Separat godkänt foto-/säkerhetskontrakt | Ägarfoto med behörighet, laddning och radering; exempelassets behöver inte vänta på detta |
| Stödskärmar | Gemensamma varianter, respektive fungerande flöde | En skärm/resa åt gången med före/efter-evidens |

Granska normal iPhone-layout enligt [designreglernas §14](../design-rules.md#14-obligatorisk-visuell-och-funktionell-granskning), med realistiska svenska titlar, relevanta fel/tomma lägen och reducerad rörelse. Huvudhandlingen ska synas tidigt. Fördjupning och historik får scrolla. Hem följer sin aktuella överenskommelse om första vyn.

Referensfixturer och produktvyer ska dela presentationskomponenter. Syntetisk märkning ligger permanent i granskningsramen utanför deklarerad appviewport och ingår i exporten; befintlig banner inne i appytan mäts separat. §14 kräver separat bedömning av komposition, färger, typografi, komponentformer, bildspråk och innehållstäthet. Designkontraktets granskning är inte appens visuella godkännande.

### Ägarjustering 2026-12-16 · TASSLA-UX-08

- Panel 1, 3 och 4 visar samma sparade rutinikon för varje punkt i dagens lista. Rutiner öppnar en egen sida i fliken. Behåll skillnaden mellan dagens urval och att radera en rutin.
- Panel 6 behåller ett huvudkort för rätt programversion. Övningen använder sidans hela läsyta med gemensam tillbaka-knapp. Säkerhet och nästa handling finns i det korta läget. Syfte och originalinstruktion kan öppnas vid behov. En lång övning kan kräva rullning till åtgärden.
- Panel 7 har två korta genvägar, centrerade ämnesfilter och en utfällbar källista med skilda mål. Det ger mer plats åt artikeln och gör två dokument från samma utgivare urskiljbara.
- Egen jämförelse med rev02 i RN Web. Utseende, rapporterad data och verifiering på iPhone redovisas separat i [uppgiften](../tasks/dev/TASSLA-UX-08.md).

### Panel 6 · Direktöppnad träningsövning

TASSLA-TRAINING-09. Översiktens kort i rev02 ger plats åt en sammanhängande läsyta i övningen. Mål och handling står först. Stoppregler och råd om hjälp finns i samma vy även när användaren kommer från en genväg. Längre villkor kan kräva rullning. Vid växling till originalet ska samma råd gå att hitta utan att dubbleras. Pass och delmål är fortsatt separata handlingar.

### Panel 1 och 4 · Planera dagen från Hem

TASSLA-DAILY-10. Under Hemmets tre första uppgifter ligger Visa listan och Planera på samma centrerade rad. Första dagens knapp och flöde finns kvar när listan är tom. Panel 4 styr läsrytm, ikoner och avgränsning i den separata planeringsvyn. Namnet öppnar detaljerna. Lägg till idag är en separat tryckyta så att användaren kan välja en sparad rutin utan att öppna den först. Med idag anger bekräftat val och skiljs från bockar för utförda punkter i checklistan.

### Panel 1, 5 och 8 · Logg och Insikter

TASSLA-LOG-11. Framsteg behåller sin tryckyta och räknare medan diagramikonen gör en kort rörelse efter en bekräftad avbockning. Anpassa i Logg öppnar snabbvalen utan att användaren behöver känna till långtryck. Visa dagshistorik i tidsordning med möjlighet att byta till nyast först. Behåll valt datum när användaren återvänder från Insikter.

Insikter visar ett diagram åt gången så att det finns plats för verklig täckning och väg till händelserna. Knappen Visa detaljer leder till diagrammets kategori, Alla händelser till periodens samlade lista. Visa inte en observation för ett annat urval ovanför listan. Minska rörelse ersätter övergångarna med omedelbara lägesbyten. Jämför statisk färg och hierarki separat från rörelsemätningen.

### Stödskärm · Hälsa

Från Mer leder **Planera** till en plan och **Registrera utfört** direkt till historikformuläret. Båda valen syns ovanför listorna. Senaste vikten med datum och vågikon öppnar vikthistoriken även när listan med besök är lång. Visa laddning, fel och pågående kontroll i stället för en inaktuell vikt. Behåll valt filter vid återgång från en plan. Planerade datum med och utan passerat datum skiljs från Genomfört. Jämför mot stödskärmarnas grupperade listor och den gröna markeringen i Logg och Insikter. [Provplan](../tasks/dev/TASSLA-HEALTH-12.md)

### Panel 2 och stödskärmar · Mer och Hundprofil

Mer har en egen utvecklingsrad med ålder så att hundägaren slipper gå genom profilen. Mer förblir markerad även under läsning när användaren kommer därifrån. Hundprofil visar befintlig illustration och valfria sparade uppgifter om kön och förväntad hemkomst. Ingen personlig bild förutsätts. Passet behåller sin tidigare utformning.

Den raka tidslinjen följer ägarens tidigare val. Vuxen får vuxenbilden dog-welcome.jpg. Läsrader återanvänder Kunskaps bilder och fasraden visar vald fas när en mall finns. Det synliga filtret Ålder har tillgänglighetsnamnet Utifrån ålder. Korta etiketter och centrerade val ger tre hela tryckytor även vid 375 punkter. [Provplan](../tasks/dev/TASSLA-PROFILE-13.md)

### Stödvy · Laddning (TASSLA-START-14)

Start har ingen egen rev02-panel. Första statiska nativebildens skogsgröna yta och valp fortsätter genom appens uppstart. [Ägarjustering 20 december, START-22](../tasks/dev/TASSLA-START-22.md). Vid kallstart och ny inloggning får valpen och bollen fyra sekunder tillsammans. En återställd session, hämtning av hundar och ikonladdning delar tiden. Visa verkligt laddningsläge eller Välkommen! när allt är klart. Vid fel, återförsök, utloggning och Minska rörelse tillkommer ingen väntan. Felvyn behåller Försök igen.

### Panel 6 · Repetition och avslut (TASSLA-TRAINING-15)

Eriks bilder från 18 december styr status efter pass och delmål. Huvudkortet anger när programmet är klart och erbjuder Öva igen. Översikten visar sparade pass separat från bekräftade delmål. I tidslinjen väger bekräftelsen tyngre än senast besökt position. Föregående och Nästa är likvärdiga riktningsval. Det befintliga stora bildkortet och en direkt väg till repetition behålls framför rev02-panelens flera samtidiga rekommendationer för att göra återbesök enkelt.

### Panel 4, 6, 8 och startflödet · TASSLA-CLARITY-16

Efter Eriks markering 18 december används ett datum under Idag i dagslistan. I övningen visas position och pass ovanför stapeln. Delmål läses upp med stapeln och visas i översikten. När passkvittot syns upprepas inte sparbeskedet i tidslinjen. I Insikter namnger fliken diagramtypen, rubriken berättar vad som räknas och datumintervallet slutar på senaste observerade dag. Enskilda registreringar beskriver inte faktisk sovtid. Profilformuläret börjar med namnfältet, valfri kod markeras en gång och en eventuell kopplingsstatus får en separat rad. Bara vald inloggningsmetod visar vänteläge.

## TASSLA-JOURNEY-17 · 2026-12-18

Avvikelser för panel 1, 2, 4 och 7 efter Eriks önskemål. Dagens uppgifter ligger högt på Hem. Tre snabbloggar och Fler ersätter dubbletter av fliknavigeringen i produktvyn. Frågor i lavendel och kostråd i gult fälls ut på plats. Rubrik och ikon kompletterar färgen. Kostråden finns enbart i lokal granskning. Din vecka leder till veckans Insikter. På Utveckling ligger Min hundresa direkt under åldern så att en vald vecka kan jämföras med verklig ålder.

Dagsuppgifter och faslistor visar varsin lodrät stapel med egen nämnare. Framstegsdetaljen behåller sin egen sammanfattning. Vanliga frågor samlar biblioteket. Färger, foto, typografi och bottenmeny följer Tassla. Syntetiska jämförelser i daily3/rev17-1.png, rev17-2.png, rev17-4.png och rev17-7.png visar tidigare vy och ny vy. Olika testinnehåll och detaljlägen förekommer. Fysisk iPhone och slutligt visuellt godkännande återstår.

## TASSLA-POLL-18 · 2026-12-18

Panel 1 och 4 behåller uppgifternas prioritetsordning. Den lodräta stapeln är infälld, rundad och fyra punkter bred. I dagslistan börjar den under rubrikraden. Panel 7 har en större granskningskatalog. På Hem skiljer lila omröstning, blå fråga med redaktionellt svar och gult kostråd på tre olika syften med både färg, ikon och rubrik. Resultat från andra ägare hör enbart till omröstningen.

Frågerutan är ett avgränsat undantag från utfällning på Hem. Ett svar i taget, fast röstknapp, synligt val mellan Igår och Idag samt högersvep till gårdagen. Stäng återgår till Hem. Vid avstängd röstning finns inga simulerade svar i appen. Slutligt visuellt godkännande på iPhone återstår.

### Detaljvyer, startguide och inloggning · TASSLA-UI-23

[Granskning 20 december](../tasks/dev/TASSLA-UI-23.md). Bakåtknappen ligger i en rund yta om minst 44 punkter till vänster om en vänsterställd rubrik. Mål för återgång finns i knappens tillgängliga namn. Utrymme till höger kan användas för information och uppdatering. Tassla-passets kryss behåller sin stängfunktion. Samma rubrikläge förenklar igenkänning vid byte mellan huvudflikar och fördjupning. Inloggningsbilden följer originalets proportioner. På Hem ger närmare sektioner och en kortare inbjudan till guiden plats för de fyra snabbvalen vid normal text.

## Panel 1, 2 och 6 · 2026-12-23

Ägarens bilder och uppdrag i HOME-TRIVIA-23 och TRAIN-CLARITY-23 ändrar tidigare detaljkrav.

- Hem ersätter omröstningen i TASSLA-POLL-18 med ett lokalt quiz. Tre val ger facit, en förklaring och en källa direkt. Igår och Idag kan användas utan nätverk.
- Utveckling låter Min hundresa börja direkt under sidtiteln. En tonad bakgrundsbild ersätter det fristående porträttet för att ge övningarna plats. Ålder och fas följer dagens datum. Vid bläddring visas även den valda veckans ålder och datum. Valp och unghund behåller tidslinjen. Fokus fälls ut i en kolumn och visar en bock vid valt alternativ.
- Träning visar en grön bock och Klart vid bekräftat avslut. Status och tidslinje föregår förslag på nästa program. I övningen kommer sparbeskedet vid stegräknaren. Loggning och separat delmålsbekräftelse får företräde framför de mindre navigationsknapparna.
