# Nunito font assets

Tassla bundles six static Nunito weights for native app UI so text uses one rounded family from the sign-in flow through the main screens. Assets come from the official `@expo-google-fonts/nunito` package, version 0.4.2; the package's original SIL Open Font License 1.1 is preserved in `OFL.txt`.

## Entry points and data flow

`app.json` registers each local TTF with the installed Expo Font config plugin. iOS bundles the font files; Android groups the same files under the `Nunito` family with explicit weights from 400 through 900. Theme roles in `src/theme/editorial.ts` and `src/theme/tokens.ts` select `Nunito`, while native text rendering chooses the requested weight. The app does not download fonts at runtime.

The local React Native Web visual harness reads those font paths and Android weight declarations from `app.json`, copies the configured assets to its output, and creates matching local `@font-face` declarations. This keeps preview behavior aligned with app configuration.

## Updating

Replace font files only with a reviewed, licensed static family. Keep paths and weights synchronized in the Expo plugin configuration, and preserve the original license and source/version details here. Do not add a runtime font download or a second manually maintained list for the web preview.

## Verification and limitations

Use `pnpm check` and the task's local visual harness for app checks. Expo Go uses a platform fallback because native config plugins only take effect in a built app. Confirm installed-font appearance and weight selection in a development/native build before claiming device proof. System text scaling remains enabled. System dialogs, the image logo, icon glyphs, and exported documents keep their own typography.
