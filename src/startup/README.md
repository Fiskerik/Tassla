# Startskärm

I `app.json` använder Expo SplashScreen en skogsgrön bakgrund (`#194C35`) och Tasslas valpikon i bredd 148. Appikonen i `assets/images/tassla-icon.png` är en opak PNG på 1024 × 1024 pixlar. `app/_layout.tsx` skapar `createStartupSplash` på modulnivå; första rootlayout eller en 2 s watchdog från JS-modulstart döljer den. Om förhindrandet svarar sent efter layout begärs döljning igen. SDK-fel blockeras inte. Ingen nätverks-/authväntan. Standardfaden på Android ställs till noll och iOS-fade stängs av; faktisk nativeeffekt är inte verifierad här. Watchdog kan inte hantera fel eller blockering innan JS körs.

Kontroll: `node --test tests/native-readiness.test.mjs`, `pnpm check`, `pnpm bundle:ios`. Expo JS-export visar inte native startbild. Kontrollera övergången mellan ikonen och bakgrunden i en ny iOS-version på telefon.

## Laddning efter första bildrutan

Vid kallstart och efter en lyckad inloggning håller `AuthenticatedAppFlow` en och samma `StartupLoading` synlig i minst fyra sekunder med rörelse. Kontroll av konto och startlänk samt hämtning i `DogWorkspace` sker under tiden. En återställd session fortsätter samma intro. DogWorkspace laddar Ionicons samtidigt som hunduppgifterna. Om ikonerna dröjer fortsätter samma scen med Förbereder vyn tills ikonerna är klara. Hundvyn är fortfarande knuten till ägare och kontogeneration. När uppgifterna är klara visar vyn **Välkommen!** utan laddningsstatus tills tiden gått ut. Om hämtningen tar längre tid visas rätt laddningstext hela vägen och innehållet öppnas så snart det är klart.

Tiden startar när systemet tillåter rörelse och `Animated.loop` börjar. I väntan på systemets svar står valp och boll stilla. Om svaret uteblir släpper tidsgränsen efter fyra sekunder. Minska rörelse avbryter både rörelsen och den extra väntan. Fel och utloggning avbryter introt direkt. Återkomst till inloggningsvyn efter en misslyckad inloggning, återförsök, senare hundhämtning och utvecklingsförhandsvisning har ingen minimitid.

Kör `node --test tests/startup-loading.test.mjs` för startvyn och dess tidsgräns.

Bygg RN Web med tools/visual-check/build.cjs och TASSLA_UI_ENTRY=tools/visual-check/startup.tsx. Kör verify-startup.py med TASSLA_UI_BASE_URL, TASSLA_UI_EVIDENCE och vid behov TASSLA_UI_CHROMIUM. Fixturen växlar läge via URL-fragment och använder inget konto.

Bygg även med TASSLA_UI_ENTRY=tools/visual-check/app-start.tsx. Kör python tools/visual-check/verify-app-start.py med samma miljövariabler mot det bygget. Provet kör AppFlow och den verkliga animationen med styrda svar för session och hunduppgifter samt förenklade målvyer.
