# Mer

`MoreScreen` visar den aktiva hundens namn och en återanvänd illustration. Profilkortets övre del öppnar Hundprofil. Den gröna raden öppnar Utveckling direkt och visar samma automatiska ålder som Hem när födelsedatumet kan användas. Anropen kommer från `ProductWorkspace`. Både direktvägen och vägen genom Hundprofil behåller Mer markerad, även vid läsning av en guide.

Hälsa och Tassla-pass visar korta beskrivningar. Övriga menyrader behåller utförliga tillgänglighetsnamn. `SettingsIcon` använder befintliga färger i `tokens.colors.support`. Behörigheter, utloggningsbekräftelse och hantering av fel ligger kvar i arbetsytan.

Kör `pnpm check` och [webbprovet](../../../tools/visual-check/verify-profile-journey.py) enligt [verktygsguiden](../../../tools/visual-check/README.md). Ange TASSLA_UI_BASE_URL och TASSLA_UI_EVIDENCE. Testet använder lokala exempel. Verkligt hundbyte, kontohantering och VoiceOver kräver separata prov.
