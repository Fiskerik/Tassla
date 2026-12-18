# Startskärm

I `app.json` använder Expo SplashScreen en skogsgrön bakgrund (`#194C35`) och Tasslas valpikon i bredd 148. Appikonen i `assets/images/tassla-icon.png` är en opak PNG på 1024 × 1024 pixlar. `app/_layout.tsx` skapar `createStartupSplash` på modulnivå; första rootlayout eller en 2 s watchdog från JS-modulstart döljer den. Om förhindrandet svarar sent efter layout begärs döljning igen. SDK-fel blockeras inte. Ingen nätverks-/authväntan. Standardfaden på Android ställs till noll och iOS-fade stängs av; faktisk nativeeffekt är inte verifierad här. Watchdog kan inte hantera fel eller blockering innan JS körs.

Kontroll: `node --test tests/native-readiness.test.mjs`, `pnpm check`, `pnpm bundle:ios`. Expo JS-export visar inte native startbild. Kontrollera övergången mellan ikonen och bakgrunden i en ny iOS-version på telefon.

## Laddning efter första bildrutan

AppFlow visar StartupLoading när startlänk och konto förbereds samt medan hunduppgifter hämtas. ProductWorkspace använder samma vy om ikonerna dröjer. Aktuellt laddningsläge styr text och livslängd. Bakgrund och valp är samma som i Expo. Bollen och stjärnorna är ritade i komponenten. Animated.loop driver bollen medan vyn finns, med statisk start tills systemets rörelseval är känt. Fel och färdigt innehåll ersätter laddningen direkt.

Bygg RN Web med tools/visual-check/build.cjs och TASSLA_UI_ENTRY=tools/visual-check/startup.tsx. Kör verify-startup.py med TASSLA_UI_BASE_URL, TASSLA_UI_EVIDENCE och vid behov TASSLA_UI_CHROMIUM. Fixturen växlar läge via URL-fragment och använder inget konto.
