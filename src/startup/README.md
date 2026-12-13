# Startskärm

I `app.json` använder Expo SplashScreen en skogsgrön bakgrund (`#194C35`) och Tasslas valpikon i bredd 148. Appikonen i `assets/images/tassla-icon.png` är en opak PNG på 1024 × 1024 pixlar. `app/_layout.tsx` skapar `createStartupSplash` på modulnivå; första rootlayout eller en 2 s watchdog från JS-modulstart döljer den. Om förhindrandet svarar sent efter layout begärs döljning igen. SDK-fel blockeras inte. Ingen nätverks-/authväntan. Standardfaden på Android ställs till noll och iOS-fade stängs av; faktisk nativeeffekt är inte verifierad här. Watchdog kan inte hantera fel eller blockering innan JS körs.

Kontroll: `node --test tests/native-readiness.test.mjs`, `pnpm check`, `pnpm bundle:ios`. Expo JS-export visar inte native startbild. Kontrollera övergången mellan ikonen och bakgrunden i en ny iOS-version på telefon.
