# Tillfälliga bildassets

## Fyra nya stillbilder · TASSLA-LIBRARY-06

Originalillustrationer för Tassla skapade 2026-12-16 med OpenAI ImageGen. Referenserna var bibliotekets hemmaträning och vila. Lokala appkopior är proportionellt komprimerade till 1200 × 800. SHA-256 gäller originalet.

- `library-home.jpg` · Hemma i hallen · Hem i startguiden · `exec-1ebb595b-20b2-4bf6-99f9-f86f0f041d25.png` · `0f6c2842818e466ee53ad8aa49fe1c1568f28cf3f1b8e873ef4b39800a023fd4`
- `library-journal.jpg` · Dagens anteckning · Logg i startguiden · `exec-7ce3e56c-148f-455d-bbd4-46b5be2c93d5.png` · `630e16da43140037a10933fd17f676f8777331df1f7dcd192a3c4b5e6668d22e`
- `library-profile.jpg` · Egen profil · Hundprofil under Mer · `exec-f81da75a-f471-4a9d-b941-f63052076dfd.png` · `f12d7e91ad25c6e29670787b952ae6c816225a9efc0e8ee8ac57a2de3d32262f`
- `library-window.jpg` · Vid fönstret · Hem utan aktuellt läs- eller träningstips · `exec-0423936d-dfae-4715-985d-4bc34e9602d7.png` · `592a566df14bf2360792e4f8a8ba1c738246f50256581808d394d2097666ef4e`

## Bildbibliotekets stillbilder — LIBRARY-STILLS-01

Fem tidigare framtagna illustrationer från `Tasslas bildbibliotek` återanvänds i appen. Lokala kopior är hela 1200 × 800 JPEG-bilder, komprimerade proportionerligt utan beskärning. Originalnamn och SHA-256 för källfilerna finns i den lokala asset-provenansen från urvalet. De avsedda användningarna och artikelversionernas fokus anges i `src/features/knowledge/editorial-image-assignment.ts`.

| Appfil | Biblioteksmotiv | Användning |
|---|---|---|
| `library-first-meeting.jpg` | `forsta-motet.png` · `exec-07561a15-edbd-45d2-af6e-b6c73bbb03e1.png` · SHA-256 `e00f47d26c801972885ee1855aaa7d32ad9243b5dc911b753eabd34d3fb33b33` | Inloggningens välkomstbild, hela motivet visas inom ramen. |
| `library-walk.jpg` | `promenad.png` · `exec-29292ef6-b2d6-40fc-9f72-bf562f560dd1.png` · SHA-256 `12490256367e8c04a8da89222929cc37196e6dcfeb2ff3e38d8c61bc86c98c51` | Checklista-versionen Trygghet i nya miljöer. |
| `library-home-training.jpg` | `traning.png` · `exec-154c984f-3a0d-405e-9612-5ab1b7db462d.png` · SHA-256 `0961188ec496712b2ac89c53a51b15a87aa044e1c1f2dd315c4671eef6e8dec5` | Träningssteget i Kom igång. |
| `library-rest.jpg` | `vila.png` · `exec-975cc59a-29d9-4215-824e-b23c1a7b0d45.png` · SHA-256 `f0ae45cb2e82f4a22636cf27dee5ebd2af4f754f05e72bb16c4a210daf993e2b` | Valpens sömn-guide och Kunskapssteget i Kom igång. |
| `library-grooming.jpg` | `vardagsvard.png` · `exec-8b15139a-4f53-4043-a048-144fa7e9aacf.png` · SHA-256 `3ce648304227f8a59bdb9c021d3e0e3e3d816d2965a24c46adda4c8b9c9cc97a` | Artikelversionen Trygg hantering bygger på frivillighet. |

Bilderna är dekorativa, inte användarens hundar eller bevis på genomförd träning. Guidetext och versions-/publiceringsgränser ägs fortsatt av innehållslagret. De tas in lokalt med befintliga React Native/Expo-bildkomponenter; inget nytt paket eller fjärranrop krävs.

### Bildytor i Kunskap

I **Kunskap → Biblioteket** grupperas inlästa guider under **Vardag**, **Träning** och **Skötsel och hälsa**. En ny guide utan ämnesmappning visas under **Fler guider**. Lägg dess slug i `src/features/knowledge/guide-topics.ts` när ämnet är känt. Koppla godkänt motiv till guidens innehålls-ID och version i `src/features/knowledge/editorial-image-assignment.ts`. Kontrollera bildfokus både i listans miniatyr och i läsvyn. För dig och fritextsökning använder samma befintliga kort och bilder.

### Hemgenvägarnas ikoner

Ägarens ikonark från 2026-12-12, SHA-256 `1f46873ce1a50bc416727d3527a000bd1631ec9ca823d064e0e1d4c805a5e6bb`, är källa för `home-shortcut-log.png` (tass), `home-shortcut-training.png` (hatt) och `home-shortcut-knowledge.png` (bok). De tre bildrutorna från arkets översta rad är skalade till 144 × 144 px. `DestinationTile` visar dem dekorativt i Hemvarianten med riktiga textetiketter.

### Gemensamma ikoner för navigation och Logga

`src/components/ui/TasslaIcon.tsx` visar de oförändrade, lokala PNG-filerna med `react-native-svg` och klipper varje motiv längs sin kontur i `src/components/ui/tassla-icon-shapes.ts`. Använd `TasslaIcon` för Hem, navigation och loggmotiv. Bilderna är lokala och dekorativa, utan synlig bakgrundsruta. De 12 filerna i `icons/` är 120 × 120 px. De tre hemgenvägarna är 144 × 144 px och använder sitt eget matchande SVG-viewBox. `SettingsIcon` ger Mer-vyerna och konto-/påminnelsesidorna mjukt tonade SVG-motiv utan ikonplattor. Ingen installation behövs eftersom `react-native-svg` redan finns. Kör `node --test tests/ui-library-policy.test.mjs`. RN Web-flödeskontrollen verifierar avkodade bildmått och klippning. Native VoiceOver och bildrendering i iOS kräver separat native-QA.

`pee.png`, `water.png` och `saved.png` är beskurna ur ägarens befintliga ikonark. Nio kompletterande motiv kommer från originalet `exec-8d2384ad-0a7b-4e06-8552-fabf50c0d98f.png`, SHA-256 `31a5c3bd5d073cfc6d239c54e6360549a19efc071e26ad3cbc75dfd0dcafc049`. Originalet finns i Codex bildyta.

Bildprompt för det kompletterande arket, med ägarens ikonark som stilreferens. Nio separata ikoner i ett regelbundet 3 × 3-ark. Varje motiv har en ren, tydlig silhuett, matt skulpterad form, mjukt riktat ljus och avrundad pastellruta. Storleken matchar de befintliga motiven och ska vara läsbar runt 24 pt. Överst grönt hus med ljus dörr, fyra gröna rutor och brun staplad bajssymbol. Mitten grön matskål med krämfärgad kant, lila månskära och grönt öga. Nederst två terrakottafärgade tasspår, ljust frågetecken på skiffergrön cirkel och grönt plus på varmt gult. Inbyggt bildverktyg, sedan exakta utsnitt utan omritning eller bildtexter. Bilderna är dekorativa utom där olyckans kategori läses via den omslutande kontrollen.

Två dekorativa AI-genererade foton, skapade 2026-10-04 med inbyggda imagegen-verktyget. De är inte foton av användarens hund och ska användas på välkomst-/innehållskort, inte som ett påstått profilfoto. Originalen sparas i Codex generated_images; kopiorna här följer projektet. Inga fjärrbilder eller användaruppgifter används.

## Prompter
dog-welcome.jpg: photorealistic-natural, landscape 3:2 editorial photo of a calm healthy adult beagle beside a cream knitted blanket in a bright Scandinavian home, sage-green/warm beige background, natural window light, dog on right with left space for UI text. Correct anatomy; no people, text, logos or watermark. Decorative photo, not a real user pet or training instruction.

dog-resting.jpg: photorealistic-natural, landscape 3:2 editorial photo of a healthy beagle peacefully curled up asleep on an oatmeal cream blanket in a naturally lit Scandinavian home, centered for mobile crop, sage and cream palette, believable anatomy. No people, medicine, text, logos or watermark. Decorative photo, not medical advice or a real user pet.

Visuellt granskade i verktygsresultatet. React Native Image kan använda filerna lokalt. Profilen ska använda neutral hundikon tills användaren själv väljer ett foto i ett separat godkänt uppladdningsflöde.

## Tassla-markör

`tassla-logo.svg` är en repo-native, textfri Tassla-markör för små ytor. ImageGen var inte tillgängligt vid UX-02-körningen, därför skapades `tassla-icon.png` lokalt som en ogenomskinlig 1024×1024 rastermarkör med samma tass-/bladmotiv. Expo använder PNG-filen som appikon; den är inte en användares hundbild och innehåller ingen användardata.

## UI-06: dekorativa Hem-bilder

Originalgenererade med inbyggda imagegen-verktyget 2026-10-10; kopiorna här används lokalt. De är illustrationer i fotostil, inte användarens hund, verifierade händelser eller hälsoråd. Inga användarbilder eller BabyJourney-tillgångar användes.

- `puppy-training.jpg`: valp och ägare tränar lugnt sitt i solbelyst svensk äng, gräddvit/mörkgrön palett, liggande 3:2, ingen text eller logotyp. Dekor till Träning-kort.
- `puppy-resting-carousel.jpg`: sovande valp på beige filt i lugnt skandinaviskt hem, liggande 3:2, ingen text eller logotyp. Dekor till Kunskap-kort.
- `puppy-water.jpg`: valp dricker ur keramisk skål i solbelyst hem, liggande 3:2, ingen text eller logotyp. Allmän vardagsdekor till valfritt Hälsa-kort; kortets text anger faktisk plan, bilden visar inte sjukdom eller behandling.
- `dog-placeholder.png` (1,2 MB): enkel grön generisk hundsilhuett mot gräddvit bakgrund, kvadratisk och läsbar vid liten cirkulär beskärning. Platshållare för hundkort, inte varumärkeslogotyp eller hundfoto.

Originalen ligger under `/workspace/generated_images/` i Codex-arbetsmiljön. Bilderna har visuellt granskats i verktygsresultatet. Den lokala iOS-bundlingen och mobilskärmdumpar ska granskas för slutlig beskärning och paketstorlek.

## MOTION-04: valpfigur

`dog-mascot.png` skapades 2026-10-10 med Codex `image_gen` (transparent PNG). Den genererade originalfilen ligger i `/workspace/generated_images/exec-157ebdd9-b161-4238-8428-e7daef9d7320.png` och var 1254×1254. Den granskades visuellt och skalades lokalt med ImageMagick till kvadratisk RGBA 512×512 utan beskärning eller palettkvantisering. Slutfilen är 161,690 bytes; bildbudget 300,000 bytes. Originalet behålls i generated_images.

Exakt prompt:

> A clean, charming flat 2D editorial mascot illustration for a calm puppy-care app: a small generic puppy sitting, full body, three-quarter view, one paw raised slightly in a gentle acknowledgment. Distinctly hand-drawn cartoon illustration with simple curved shapes, solid muted honey-brown and warm cream fur patches, small dark brown eyes and nose, a few fine fur tufts, restrained palette, confident dark umber linework. Friendly and quiet, not excited, not anthropomorphic. Centered with generous padding on a genuinely transparent background. Precisely clean anti-aliased silhouette edges with neutral edge pixels: absolutely no red/green fringe, no glow, no colored outline halo, no shadow. No gradients, no 3D rendering, no photorealism, no text, no logo, no props. Square 512x512 PNG, transparent alpha.

ImageMagick-kommandot för den spårade nedskalningen var `magick <original> -resize 512x512 -strip -define png:compression-level=9 dog-mascot.png`. Den slutliga appfilen har PNG RGBA-kanaler och visas endast vid bekräftade loggningar/träningssteg; VoiceOver/TalkBack ignorerar den dekorativa figuren. Fysisk beskärnings- och renderings-QA görs i Eriks samlade mobil-QA.

## VISION-R02-2: generisk Home-platshållare

`home-dog-portrait-placeholder.jpg` är AI-genererad, fotoestetisk hundbildkonst skapad 2026-10-13. Den föreställer inte en identifierad verklig hund, är inte ett foto av Tassla-ägaren och får inte kopplas till hundens namn eller ras. Originalet är 1254×1254 px och ligger kvar i Codex generated_images på `/workspace/generated_images/exec-7d0e0642-b5b5-4a39-9f8b-6f3628fd50f9.png`. Bilden är en generisk dekorativ standardplatshållare i public och review Home; den samlar inte in, lagrar eller påstår personlig hundidentitet. Reviewramen märker den som AI-genererad standardbild. Den beskärs som `cover` i ett runt cirka 112×112 pt fönster; VoiceOver/TalkBack ignorerar den.

## VISION-R02 panel 2: Utvecklingens standardbild

`development-hero-puppy-black-tan-forest-wide.jpg` skapades med `image_gen` 2026-10-21 för panel 2. Den visar en svart-/tanvalp på en skogsstig med utrymme för åldersbågen. Originalet är 1536×1024 px, 2,414,106 byte och finns kvar i `/workspace/generated_images/exec-8fd4573d-0aa9-46cb-8404-3714b586bc90.png`. Spårad JPEG är 1536×1024 px och 274,640 byte (ImageMagick JPEG kvalitet 86, metadata borttagna). Den generiska standardbilden används endast i Utvecklings hero och märks synligt `Standardbild`; den är inte ägarens hund eller en milstolpskälla. Den tidigare vertikala beskärningen har tagits bort från produkten.

## VISION-R02 panel 3: Dagens framsteg

`daily-progress-hero-puppy-terrier.jpg` skapades med `image_gen` 2026-10-21 för panel 3. Den visar en creme-/rostfärgad strävhårig terriervalp på en varm linnematta i mjukt dagsljus; kvadratutsnittet används i ringporträtt, laddning och tomtillstånd. Originalet är 1254×1254 px, 2,172,067 byte och finns kvar i `/workspace/generated_images/exec-ce16bc56-3b88-44f4-8458-ff1aee635d89.png`. Spårad JPEG är 1254×1254 px och 219,438 byte (ImageMagick JPEG kvalitet 86, metadata borttagna). Den är en generisk dekorativ bild, inte ägarens hund eller ett bevis på utförd aktivitet. Den används bara i panel 3.

## VISION-R02 panel 6: Träning

`training-hero-shiba-park.jpg` skapades med `image_gen` 2026-10-21 för Träning. Den visar en rödvit Shiba Inu i en lugn sittövning i en svensk stadspark. Originalet är 1024×1536 px, 2,487,380 byte och finns kvar i `/workspace/generated_images/exec-4d10ad03-a255-4dfa-87bd-274dc2498514.png`. Spårad JPEG är 1024×1536 px och 266,336 byte (kvalitet 86, metadata borttagna). Generisk dekorativ standardbild, inte användarens hund eller bevis på genomförd träning; reserverad tills panelens bildyta är godkänd.

`training-recommendation-puppy-black-tan-park.jpg` (1448×1086 px, 270,862 byte) används också som dekorativ banner på cirka 112 pt hög i träningsresans programvy. Den är en generisk hundbild, inte ägarens hund eller ett träningsresultat. Den låga `cover`-ytan justerar den vertikala bildplaceringen så att valpens ansikte och öron syns; kontrollera den faktiska renderingen vid 375, 430 pt och kortare viewport innan ändringar av crop eller höjd.

## VISION-R02 panel 8: Insikter

`insights-hero-senior-schnauzer.jpg` skapades med `image_gen` 2026-10-21 för Insikter. Den visar en äldre grå schnauzer i ett varmt hemmaljus. Originalet är 1024×1536 px, 2,401,566 byte och finns kvar i `/workspace/generated_images/exec-639ebfb6-63b7-4f4d-850a-a327d746cb1f.png`. Spårad JPEG är 1024×1536 px och 266,278 byte (kvalitet 86, metadata borttagna). Generisk dekorativ standardbild, inte en användares hund, hälsodata eller bevis på ett mönster; reserverad tills panelens bildyta är godkänd.

Panel 2 och 3 aktiva bilder väger tillsammans 494,078 byte; de ursprungliga reserverade panel 6/8-bilderna väger 532,614 byte. Summan 1,026,692 byte avser de fyra första JPEG-filerna före Kunskaps-/Träningsbilderna nedan. PNG-originalen är endast arkiverade i `/workspace/generated_images/` och spåras inte i apppaketet.

## VISION-R02 panel 6/7: varierade redaktionella bilder

Fyra fotorealistiska, dekorativa bilder genererades 2026-10-21 med ChatGPT `image_gen`. De är nyskapade motiv utan uppladdade referensfoton eller tredjepartsbilder. Användning av genererat material följer [OpenAI Terms of Use](https://openai.com/policies/terms-of-use/). Motiven föreställer inte en verklig identifierad hund, ägarens hund eller ett verifierat träningsresultat.

| Appfil | Motiv-/promptspårning | Källa → appasset | Roll och crop | Tillgänglighet / avsedd återanvändning |
|---|---|---|---|---|
| `knowledge-featured-puppy-lagotto-forest.jpg` | Fotorealistisk lagotto på nordisk skogsstig, mjukt dagsljus, luftig grön/beige miljö | `exec-c0aaccd7-8d52-4944-a650-6160064fcd9f.png`, 1536×1024, 2,604,029 B → 1536×1024 JPEG, 311,460 B | Kunskaps hero i 16:9-yta med bildspecifik fokalpunkt och zoom via `KnowledgeImage`; används också i läsvyn | Dekorativ, VoiceOver/TalkBack ignorerar bilden. `HomeCarousel` behåller sin egen bildhantering. |
| `knowledge-card-puppy-sheltie-window.jpg` | Fotorealistisk sheltievalp vid solbelyst fönster, varm skandinavisk hemmiljö | `exec-5a2a21b3-d1a8-4997-af40-852b15cfeba8.png`, 1536×1024, 2,265,793 B → 1536×1024 JPEG, 235,973 B | Kunskapens mindre bildkort i 4:3-yta med bildspecifik fokalpunkt och zoom via `KnowledgeImage` | Dekorativ, VoiceOver/TalkBack ignorerar bilden. Stabil guide-ID-/versionsmappning. |
| `knowledge-card-puppy-cocker-coast.jpg` | Fotorealistisk brun cocker spaniel på nordisk kuststig, hav och ljung i bakgrunden | `exec-856c7906-2f8b-40a6-b411-5c2a9f3a2f58.png`, 1536×1024, 2,683,164 B → 1536×1024 JPEG, 316,271 B | Kunskapens mindre bildkort i 4:3-yta med bildspecifik fokalpunkt och zoom via `KnowledgeImage` | Dekorativ, VoiceOver/TalkBack ignorerar bilden. Stabil guide-ID-/versionsmappning. |
| `training-next-step-puppy-corgi-home.jpg` | Nära fotorealistiskt corgiporträtt på neutral träningsmatta i lugnt hem; tydliga ögon och öron i litet utsnitt | `exec-302611d4-5547-491a-983a-f7d8ac5bb58c.png`, 1254×1254, 2,318,108 B → 1254×1254 JPEG, 242,738 B | Träningens nästa-övning-miniatyr 88×88 pt (`tokens.size.trainingImage`) och HomeCarousel-bilden för samma nästa träningssteg; `cover` | Dekorativ, VoiceOver/TalkBack ignorerar bilden. Delas endast mellan samma träningssteg i Träning och dess HomeCarousel-genväg. |

Alla JPEG-filer konverterades från angivna original med `magick <source.png> -strip -quality 86 <asset.jpg>`. Samlad storlek är 1,106,442 B; varje fil understiger 350 KB och summan 1.4 MB. Metadata tas bort. Bildkällorna är AI-genererade och ska inte märkas som personliga hundfoton, utbildningsbevis eller hälsopåståenden. Aktuell Knowledge-beskärning använder `KnowledgeImage` med källspecifik fokuspunkt/zoom; lokala RN Web-bilder och 375/430-verifiering finns i `docs/design/evidence/ui-ux-open-points-2026-10-25/`. Native iOS/Android-rendering och fysisk efterbuild är fortsatt **NOT TESTABLE**.

## FLOW-KNOWLEDGE-01: tre nya dekorativa guidefoton

Skapade 2026-10-22 med ChatGPT `image_gen`. Inga uppladdade referensbilder eller tredjepartsbilder användes. Original-PNG ligger kvar i Codex generated images under `/workspace/generated_images/`; appkopiorna är metadatafria 1536×1024 JPEG, konverterade med `magick <source.png> -strip -quality 86 <asset.jpg>`. De är generiska dekorbilder, inte användarens hund eller verifierade händelser. De ger ingen tränings-, vikt- eller medicinsk bedömning.

### `knowledge-guide-handling.jpg`

- Källa: `/workspace/generated_images/exec-f11935e6-b74d-4db1-a7a9-54cf05ffdf33.png`, 1536×1024 px, 2,308,501 B.
- Appasset: 1536×1024 px, 240,918 B; Knowledge-kort och läsvy använder bildspecifik fokalpunkt/zoom i en 16:9- eller 4:3-yta via `KnowledgeImage`.
- Roll: guide om varsam hantering hemma.
- VoiceOver/TalkBack: bilden är dekorativ och döljs med `accessibilityElementsHidden`; kortets namn kommer från guideversionens titel.
- Exakt genereringsprompt:

> Photorealistic natural editorial photograph for a calm puppy-care app. A generic young puppy in a bright, quiet Scandinavian home, voluntarily relaxed during gentle handling by a caregiver: the caregiver softly offers one hand at the puppy’s chest while the puppy stays loose and comfortable, with no restraint, tools, or forced pose. Warm neutral cream and muted sage surroundings, soft natural window light, believable dog anatomy, calm positive body language. Landscape 3:2 composition, dog clearly visible with room around the body for a mobile card crop. Decorative image only; it is not a verified event, a training result, or a photograph of a user's dog. No medical equipment, no text, no logos, no watermark.

### `knowledge-guide-weight.jpg`

- Källa: `/workspace/generated_images/exec-13175f6d-a9b6-4e15-99aa-4544de00b772.png`, 1536×1024 px, 2,169,977 B.
- Appasset: 1536×1024 px, 217,433 B; Knowledge card and reader use a source-specific focal crop in 16:9 or 4:3 frames through `KnowledgeImage`.
- Roll: guide about a dog's weight history. No scale or body-condition result is shown.
- VoiceOver/TalkBack: the image is decorative and döljs with `accessibilityElementsHidden`; kortets namn kommer från guideversionens titel.
- Exakt genereringsprompt:

> Photorealistic natural editorial photograph for a calm puppy-care app. A generic young dog standing in a relaxed, balanced full-body pose on a warm neutral floor in a softly lit Scandinavian home. Show the whole dog from nose to tail and all four paws, with natural posture, even daylight, uncluttered cream and muted beige surroundings, believable anatomy, and no emphasis on thinness or heaviness. Landscape 3:2 composition with generous space around the dog so a mobile card crop keeps the complete silhouette. Decorative image only; it does not show a measured weight, health assessment, or a user's dog. No scale, no text, no logos, no watermark.

### `knowledge-guide-vet.jpg`

- Källa: `/workspace/generated_images/exec-4860066e-f395-4ba2-8808-d7cbe66d0ee1.png`, 1536×1024 px, 2,304,474 B.
- Appasset: 1536×1024 px, 230,041 B; Knowledge card and reader use a source-specific focal crop in 16:9 or 4:3 frames through `KnowledgeImage`.
- Roll: guide about health records and veterinary contact. No examination or treatment is depicted.
- VoiceOver/TalkBack: the image is decorative and döljs with `accessibilityElementsHidden`; kortets namn kommer från guideversionens titel.
- Exakt genereringsprompt:

> Photorealistic natural editorial photograph for a calm puppy-care app. A generic young dog having a calm, positive first contact with a veterinarian in a clean, warm-toned clinic room: the veterinarian is at the dog's eye level and offers a gentle hand near the shoulder while the dog stands relaxed beside its caregiver. Friendly, unhurried body language, soft daylight, muted cream and sage palette, believable anatomy, simple background. Landscape 3:2 composition with the dog's face and the gentle interaction clear for a mobile card crop. Decorative image only; it does not claim an examination, diagnosis, or medical result and is not a user's dog. No procedure, needles, medical treatment, text, logos, or watermark.

## Kunskapens faschecklistor

`PuppyChecklistScreen` återanvänder befintliga lokala redaktionsbilder som smala, dekorativa banners i fasdetaljen. Den fasvisa bild- och fokalmappningen finns i `src/features/knowledge/checklist-phase-visuals.ts`: `dog-welcome.jpg` före hemkomst, `knowledge-featured-puppy-lagotto-forest.jpg` för första dagarna, `knowledge-card-puppy-sheltie-window.jpg` för 8–12 veckor, `knowledge-guide-handling.jpg` för 3–6 månader, `puppy-training.jpg` för 6–12 månader och `knowledge-card-puppy-cocker-coast.jpg` för över ett år. Varje banner ska visa hela hundens ansikte tydligt utan att skära av det; fokuspunkter verifieras i render vid 375/430 pt. Banners är dekorativa och dolda för VoiceOver/TalkBack; fasrubrik och checklistinnehåll bär betydelsen. Inga nya bildfiler eller personliga hundfoton har lagts till.

## IMAGE-DELIVERY-01 — optimering 2026-10-31

Sex använda fotografier konverterade utan beskärning med Pillow LANCZOS, JPEG kvalitet86/optimize/progressive. Inga EXIF/GPS/ICC/XMP/kommentarer kopieras. Originalen finns i gitbas9a11649 och tidigare genereringsspårning ovan gäller fortsatt; nya filer är samma motiv, inga personliga hundfoton. Originalens PNG-versioner finns i gitbasen; filnamnen ovan avser aktuella appkopior.

| Fil | Original byte / mått | App byte / mått |
|---|---|---|
| dog-welcome.jpg | 2250922 / [1536, 1024] | 146514 / [1200, 800] |
| dog-resting.jpg | 2286015 / [1536, 1024] | 152043 / [1200, 800] |
| puppy-training.jpg | 2436213 / [1536, 1024] | 177038 / [1200, 800] |
| puppy-resting-carousel.jpg | 2141695 / [1536, 1024] | 137421 / [1200, 800] |
| puppy-water.jpg | 2080329 / [1536, 1024] | 147303 / [1200, 800] |
| home-dog-portrait-placeholder.jpg | 2356581 / [1254, 1254] | 52117 / [512, 512] |

Totalt13551755→812436byte (−94,0%). Fokusmetadata och källproportioner kvarstår, Hemporträttets befintliga skala1.08 kvarstår. Inget påstående om uppmätt native decodehastighet. Fulla originalhashar i docs/design/evidence/image-delivery-01/asset-measurements.json. Dog-placeholder-silhuett, transparent maskot och appikon är inte fotografier i denna optimering och är oförändrade.

## Träningsprogrammens bildval — TRAINING-PROGRAM-IMAGES-01

Befintliga dekorativa bilder väljs via exakt `content_id:version` i `src/features/training/training-program-image.ts`, med samma fokus i rekommendationskort, programbanner och övningsmodal. De föreställer inte användarens hund och är dolda för skärmläsare. Källor/genereringshistorik och filstorlekar finns ovan i detta manifest; inga nya bildfiler har tillkommit.

- Hantering v1: `puppy-training.jpg`, fokus (.65, .48), bildförhållande 3:2.
- Miljö v1: `training-hero-shiba-park.jpg`, fokus (.51, .46), bildförhållande 2:3.
- Ensamhet v1: `dog-resting.jpg`, fokus (.65, .53), bildförhållande 3:2.
- Inkallning v1 samt okänd identitet/version: `training-recommendation-puppy-black-tan-park.jpg`, fokus (.50, .35), bildförhållande 4:3.

Kända ansiktsgränser testas geometriskt i kort, programbanner och modal; skärmbilder och visuell granskning finns i `docs/design/evidence/training-program-images-01/`. Fixturens lokala innehåll är utkast, inte bevis för publicering. Native bildbeskärning och tillgänglighet är inte verifierade av RNWeb. Den tidigare reservtexten för shiba har upphört för dessa specifika träningsytor; övriga användningsbegränsningar står kvar.
