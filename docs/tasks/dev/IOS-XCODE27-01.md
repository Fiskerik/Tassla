# IOS-XCODE27-01

Planversion 1.1, 2026-12-06. Arkitekt och Critic stödjer SDK 57-vägen. Expo CLI 57 genererar iOS från mallen som standard vid prebuild. Projektet har inga versionshanterade iOS-filer.

Bas `c80564341f805b51245353fea04511840c0b312d` på `codex/tassla-daily-ux`, med den tidigare lokala Insikter-ändringen utanför byggpaketet. Ägaren godkände övergången till iOS 27 SDK inklusive `expo-build-properties`. Risk M. Målet är att båda befintliga Codemagic-flödena genererar ett projekt med UIKit-scenlivscykel och väljer Xcode 27.2.

Använd Expo 57.0.26 och dess rekommenderade versionslinje för det enda nya beroendet, låst i pnpm. Slå på `ios.enableSceneSupport` i Expo-konfigurationen. Sätt Xcode-versionen i båda flödena. Befintligt deployment target, app-ID, innehållskanal, signering och publiceringsval följer nuvarande kontrakt. Ingen distribution ingår här.

En lokal skrivägare för `package.json`, `pnpm-lock.yaml`, `app.json`, `codemagic.yaml` och den länkade byggguiden `docs/dev/app-start.md`. Koordinatorn ansvarar för plan, kö och checkpoint. Läs den befintliga byggkonfigurationen, arbetsflödet, Expo SDK 57:s dokumenterade opt-in och Codemagics Xcode 27.2-specifikation. [Expo](https://github.com/expo/fyi/blob/main/ios-scene-lifecycle.md#staying-on-sdk-57-with-xcode-27) · [Codemagic](https://docs.codemagic.io/specs-macos/xcode-27-2/)

Acceptans lokalt: beroendet går att installera från låsdokumentet, båda flödena har den dokumenterade Xcode-versionen och Expo löser den aktiva scen-pluginen. Windows-CLI hoppar över iOS-prebuild. Verifiera genererade filer lokalt om Expos rena projektgenerator kan köras mot en isolerad kopia. Kontrollera `UIApplicationSceneManifest` med `EXExpoAppSceneDelegate`, `ExpoReactNativeFactoryProvider` i `AppDelegate.swift`, samt en launch-screen-nyckel med fungerande storyboard när en sådan refereras. `pnpm check` och `git diff --check` ska passera.

Separat Mac-/enhetsprov kan börja med ett lokalt arkiv på Mac. Om Codemagic används, omfattar båda befintliga flödena en uppladdning till App Store Connect. Flaggorna för TestFlight och App Store gäller efterföljande granskning. Kontrollera byggloggens SDK-version, kallstart från splash till första interaktiva vy, inloggningsretur, notifieringsöppning från avslutad och bakgrundad app, vanlig återgång till förgrund och PDF/delningsdialog. [Codemagics publiceringsflöde](https://docs.codemagic.io/yaml-publishing/distribution/)

## Verifiering

- Installerad och låst `expo-build-properties` 57.0.22, Expo 57.0.26. `pnpm install --frozen-lockfile --offline`, `expo config --type prebuild`, kontroll av båda YAML-definitionerna inklusive publiceringsval, samt diffkontroll passerade.
- Expo 57:s faktiska mallgenerator och configmods kördes direkt mot en isolerad projektkopia. Utdata hade `EXExpoAppSceneDelegate` i `Info.plist`, `ExpoReactNativeFactoryProvider` i Swift-delegaten, `SplashScreen.storyboard` och URL-schemat `tassla`. Det verifierar de genererade filerna. Xcode, CocoaPods och signerad appstart kördes inte på Windows.
- Den installerade SDK 57-versionen av `expo-modules-core` använder fortfarande `UIApplication.shared.keyWindow` för att hitta aktuell vycontroller. `expo-sharing` använder samma väg när systemdialogen öppnas. Verifiera särskilt PDF-delning på iOS 27 inför distribution. Beteendet har ingen reproduktion på Tasslas native-build här. [Rapporterat till Expo](https://github.com/expo/expo/issues/50363)

Slutcheckpoint 2026-12-06. `pnpm check` 939/939, oberoende QA och Reviewer PASS för lokal konfiguration. Ändringen är lokal. Ingen Codemagic-körning har startats.
