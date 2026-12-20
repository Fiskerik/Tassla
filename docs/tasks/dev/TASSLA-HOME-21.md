# TASSLA-HOME-21 · Din vecka med hunden

Bas 2cc5cc42eb8fec9416567ab685d8d4fa90df643e med lokal TASSLA-HOME-20. Erik vill ha ett personligare, mer genomarbetat veckokort under hundprofilen och rubriken Din vecka med hundens namn. Codex är ensam skrivare med egen granskning enligt Erik. Skrivvägar i kön samt detta dokument, skärmkontrakt, kö och rapport.

Prova två visuella utföranden med egen illustration. Håll isär titel, huvudtal, faktiska loggningar per dag och vägen till Insikter. Visa inga påhittade värden, inga staplar vid luckor. Dagslistan och snabbval ska fortfarande rymmas i normalfallet. Hantera långt namn, tom vecka, enstaka loggning, snabblogg med Ångra, byte av hund och läsfel. Samma beräkningar, lagring och navigation. Inga nya beroenden eller ändringar av andra vyer.

Jämför med panel 1 och TASSLA-HOME-20. Kontrollera RN Web i 375–430 px, normal och minskad rörelse, publik vy och granskningsvy samt pnpm check, diff, kö och osignerad iOS-export. Visa klickbart före och efter med testdata.

## Genomförande

Egen granskning enligt Erik. Två varianter provades. Den ljusa scenen med sol över sjön följer daghälsningen, kvällens mörkgröna scen har måne och stjärnor. Samma illustration med annan palett och kontrast. Kodritad för Tassla i WeekLandscape med befintliga react-native-svg. Färger samlade i src/theme/week-landscape.ts. Rubrik och länk har egen textyta. Den döljer inget motiv som behövs för att tolka statistiken. Hela kortet leder till Insikter. Ingen separat ikonknapp.

Vid kontroll av längre namn syntes överlapp mot profilbilden och en onödig radbrytning i rubriken. Profilen och veckokortet fick anpassad typografi och ny kontroll med Alexanderson. Veckomodellen lämnar ut antal och träningssammanfattning separat för placering i kortet. Samma källor och filter, samma sammansatta text i Utveckling. Kortets statistik och staplar läses från samma bekräftade händelser.

Underlag i daily3/rev21.png, daily3/checks21 och klickbara daily3/din-vecka.html. Förhandsvisningens simulerade klockslag påverkar bara lokala exempelsidor. Inga verkliga användare, ingen signerad build och inget fysiskt telefonprov.
