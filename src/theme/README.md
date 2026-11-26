# Theme tokens

`tokens.ts` is the source for all new shared UI color, spacing, radius, sizing, category and type values. New components import `tokens`; existing screens may continue using the exact `theme` legacy alias until a separately approved migration. `size.iconLg` is the 28 pt large icon size, used only when a reviewed screen needs a more prominent symbol than `iconMd`.

`editorial.ts` defines the warm paper, moss and gold palette and serif title roles approved for Tassla. `tokens.ts` connects the palette to shared surfaces and titles. Body text, inputs and row labels use the system sans-serif. Primary buttons use gold with dark text. Error and destructive controls keep their semantic colors.

No setup is needed. Verify with `pnpm typecheck` and `node --experimental-strip-types --test tests/ui-library-policy.test.mjs`. Native font rendering and visual contrast still require device/screenshot review.

`typography.screenTitle` är en opt-in 24/30 pt skärmrubrik för AppBar. Utvecklingsvyn använder `developmentHeroAspectRatio`, `developmentAgeOverlay`, `developmentAgeTrackThickness` och `developmentAgeMarkerDiameter` för bildetikett och rak ålderslinje. Det äldre `developmentHeroHeight`-måttet behålls eftersom andra befintliga vyer fortfarande använder det.

`tokens.motion` är enda källa för rörelse-durationer: tryck (120 ms), återgång (180 ms), sidinträde (240 ms), progress (220 ms), Toast in (240 ms), Toast ut (180 ms) och checklistbock (180 ms). React Native `Animated` och `useReducedMotion` används utan ny dependency. `size.quickLogHeight` är 104 pt. Figma-bibliotekets befintliga färg- och kategoritokens behålls. Fotokort och kompakta listor följer målbildens hierarki.
