# Mer

`MoreScreen` is the presentational menu for existing support and account routes. The profile card uses the active dog's name and a library illustration. Health and passport rows sit above app and account actions. VoiceOver retains the longer descriptions behind the short row labels. Each destination keeps its established callback and route in `ProductWorkspace`.

The opt-in `tokens.colors.support.*` roles distinguish the existing destination families with color and icon; they do not change global component defaults. Sign-out confirmation, progress, and error recovery remain owned by `ProductWorkspace` and are passed into this screen.

`tools/visual-check/app.tsx` mounts the same screen with local display fixtures. That web preview is not production data or native-device/accessibility certification.
