# Logga, historik och Insikter

Kontroll av den befintliga lokala layouten i React Native Web med syntetiska data och normal text.

- **Logga.** Snabbvalen är synliga direkt. När användaren visar gårdagen framgår det att snabbvalen gäller idag. Kalendern styr den separata händelselistan. [Idag](390-log-today.png) · [Gårdagen](390-log-historical.png) · [Jämförelse med panel 5](panel-5-comparison.png)
- **Insikter.** Den kompakta periodinformationen ger diagrammet mer plats i den första vyn. Datatäckningen visas under intervallet och sömnmarkeringarna beskrivs som registreringar. [Jämförelse med panel 8 och förebilden](panel-8-comparison.png)
- **Återgång.** Alla fyra periodval var synliga i 390 × 844. Att öppna Insikter från gårdagen, byta period och gå tillbaka bevarade det valda datumet. Ingen skrivning startade.
- **Status.** Förhandsvisningen visade laddningsbesked och spärrad uppdateringsknapp under hämtning. Vid fel anropade **Försök igen** den befintliga återförsöksvägen en gång. Tillbaka och Uppdatera mätte minst 44 × 44 i den provade ytan.

`verify-flow-log.py` passerade 25 syntetiska kontroller. `verify-insights-events.py` provades vid 375, 390 och 430 px samt kort skärm. Den öppnade rätt händelse och visade laddnings- och fellägen för historiken. [Loggas körresultat](browser-results.json)
