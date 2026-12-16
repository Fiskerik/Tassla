# Tasslas rörelsebibliotek

Sex fristående original för Tassla, ritade med vektorformer och nyckelrutor 2026-12-16. Varje JSON är en komposition på 256 × 256 i 30 bilder per sekund under 1,2 sekunder. Samma start- och slutpose kan användas som stillbild. Inga externa bilder, fonter, ljud eller data.

| Fil | Lämpligt sammanhang |
| --- | --- |
| daily-journal.json | Logg och dagbok |
| walk-ball.json | Lek och träningspaus |
| new-milestone.json | Ett redan bekräftat delmål |
| water-bowl.json | Vatten och vardagsrutiner |
| read-guide.json | Kunskap och läsning |
| reminder-bell.json | Introduktion till påminnelser |

Öppna i en Lottie-spelare för förhandsvisning. Ingen installation behövs för appen, som använder separata stillbilder i assets/images. Galleriet har manuellt startad uppspelning och stillbild med Minska rörelse. Lottie Web 5.13.0 i Chrome användes för att rendera varje bildruta. Kör `node --test tests/tassla-illustrations.test.mjs` för filkontroll. Uppspelning i en native-app är inte verifierad.
