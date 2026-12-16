import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { groupLibraryGuides } from '../src/features/knowledge/guide-topics.ts';

const screenPath = new URL('../src/features/knowledge/KnowledgeScreen.tsx', import.meta.url);
const phaseListPath = new URL('../src/features/knowledge/PuppyChecklistScreen.tsx', import.meta.url);
const workspacePath = new URL('../src/features/home/ProductWorkspace.tsx', import.meta.url);
const imageAssignmentPath = new URL('../src/features/knowledge/editorial-image-assignment.ts', import.meta.url);
const imageComponentPath = new URL('../src/features/knowledge/KnowledgeImage.tsx', import.meta.url);
const homeCarouselPath = new URL('../src/features/home/HomeCarousel.tsx', import.meta.url);

test('phase list errors stay separate from the daily task list', async () => {
  const phaseList = await readFile(phaseListPath, 'utf8');
  assert.match(phaseList, /Listan för valpens fas kunde inte hämtas\. Inga bockar visas som sparade\./);
  assert.doesNotMatch(phaseList, /dagens uppgifter/i);
});

test('Knowledge cards and search contain only already selected article and guide records', async () => {
  const screen = await readFile(screenPath, 'utf8');
  const workspace = await readFile(workspacePath, 'utf8');
  assert.match(screen, /items\s*\.filter\(\(item\) => item\.contentType === 'article' \|\| item\.contentType === 'guide' \|\| item\.contentType === 'checklist'\)/);
  assert.match(screen, /\.sort\(compareGuideTitle\)/);
  assert.match(screen, /const recommendedItems = visibleItems\.filter\(\(item\) => item\.recommended !== false\)\.sort\(compareReading\)/);
  assert.match(screen, /const reason = featured \? readingReason\(item\.readingMatch\) : undefined/);
  assert.match(screen, /const candidates = showAllGuides \|\| hasSearchQuery \? visibleItems : recommendedItems/);
  assert.match(workspace, /items=\{visibleGuideContent\}/);
  assert.match(workspace, /onSelectContent=\{\(contentId\) => setKnowledgeFocus/);
  assert.doesNotMatch(screen, /fetch\(/);
  assert.doesNotMatch(screen, /from\(['"]content/);
});

test('library search copy covers all articles and query state is scoped by session and dog', async () => {
  const screen = await readFile(screenPath, 'utf8');
  const workspace = await readFile(workspacePath, 'utf8');
  assert.match(screen, /guideSearchScopeKey\(sessionKey, dogId\)/);
  assert.match(screen, /guideSearchValueForScope\(guideViewState, searchScopeKey\)/);
  assert.match(screen, /accessibilityLabel=\{`Sök i biblioteket`\}/);
  assert.match(screen, /placeholder=\{`Sök i biblioteket`\}/);
  assert.doesNotMatch(screen, /searchHelp/);
  assert.match(workspace, /dogName=\{dog\.name\}/);
});

test('guide metadata comes from published fields and secondary destinations stay compact and labeled', async () => {
  const screen = await readFile(screenPath, 'utf8');
  const imageComponent = await readFile(imageComponentPath, 'utf8');
  assert.match(screen, /readingMinutes\(item\.body\)/);
  assert.match(screen, /item\.contentType === 'checklist' \? 'Checklista' : item\.contentType === 'guide' \? 'Guide' : 'Artikel'/);
  assert.match(screen, /featuredImageFrame: \{ width: '100%', aspectRatio: 16 \/ 9,[^}]*overflow: 'hidden'/);
  assert.match(screen, /smallImageFrame: \{ width: tokens\.size\.activityChoiceImage, height: tokens\.size\.activityChoiceImage/);
  assert.match(screen, /<KnowledgeImage source=\{image\} focus=\{imageFocus\} \/>/);
  assert.match(imageComponent, /knowledgeImageLayout\(frame\.width, frame\.height, focus\.aspectRatio, 1, focus\)/);
  assert.match(imageComponent, /resizeMode=\{crop \? 'stretch' : 'cover'\}/);
  assert.match(screen, /accessibilityLabel="Öppna listor för valpens fas"/);
  assert.match(screen, /accessibilityLabel="Öppna Vanliga frågor"/);
  assert.match(screen, /categoryLink: \{ flex: 1, minWidth: 0, minHeight: tokens\.size\.touchMin, flexDirection: 'row'/);
  assert.equal(screen.match(/style=\{\(\{ pressed \}\) => \[styles\.categoryLink, pressed && styles\.categoryLinkPressed\]\}/g)?.length, 2,
    'FAQ and Checklistor use equal neutral surfaces and touch targets');
});

test('scope changes clear the prior query and expanded guide view', async () => {
  const screen = await readFile(screenPath, 'utf8');
  assert.match(screen, /const searchQuery = guideSearchValueForScope\(guideViewState, searchScopeKey\)/);
  assert.match(screen, /if \(guideViewState\.scopeKey !== searchScopeKey\) \{\s*setGuideViewState\(\{ scopeKey: searchScopeKey, value: '', showAll: false \}\);\s*\}/);
});

test('recommendations are labeled, library view and search include unmatched content without recommendation claims', async () => {
  const screen = await readFile(screenPath, 'utf8');
  assert.match(screen, /function compareGuideTitle\(left: HomeContent, right: HomeContent\)/);
  assert.match(screen, /localeCompare\(right\.title, 'sv-SE'\)/);
  assert.match(screen, /const cardItems = hasSearchQuery \|\| showAllGuides \? displayedItems : displayedItems\.slice\(0, 3\)/);
  assert.match(screen, /cardItems\.slice\(1\)\.map\(\(item\) => renderGuideCard\(item, false\)\)/);
  assert.match(screen, /const hasMoreGuides = !hasSearchQuery && !showAllGuides && recommendedItems\.length > 3/);
  assert.match(screen, /title="Visa biblioteket"/);
  assert.match(screen, /displayedItems\.length === 1 \? '1 träff' : `\$\{displayedItems\.length\} träffar`/);
  assert.match(screen, /<Tabs[\s\S]*items=\{\['För dig', 'Biblioteket'\]\}[\s\S]*accessibilityLabel="Visa biblioteket"/);
  assert.match(screen, /!hasSearchQuery && !showAllGuides \? <Text accessibilityRole="header" style=\{styles\.recommendationHeading\}>För er just nu<\/Text>/);
  assert.match(screen, /recommendationHeading: \{ \.\.\.editorial\.typography\.compactCardTitle, color: editorial\.colors\.ink/);
  assert.match(screen, /\{hasSearchQuery\s*\? <View style=\{styles\.articleGrid\}>[\s\S]*?: showAllGuides \? listedTopics\.map/);
  assert.match(screen, /getGuidePreviewText\(item\.body, 120\)/);
  assert.doesNotMatch(screen, /getGuidePreviewText\(item\.body\)/);
});

test('library topics keep every available guide once and omit empty sections', () => {
  const sleep = { slug: 'valpens-somn', title: 'Sömn' };
  const walk = { slug: 'environment-checklist', title: 'Nya miljöer' };
  const handling = { slug: 'handling-guide', title: 'Hantering' };
  const other = { slug: undefined, title: 'Ny guide' };
  assert.deepEqual(groupLibraryGuides([walk, sleep, other, handling]), [
    { title: 'Vardag', guides: [sleep] },
    { title: 'Träning', guides: [walk] },
    { title: 'Skötsel och hälsa', guides: [handling] },
    { title: 'Fler guider', guides: [other] },
  ]);
  assert.deepEqual(groupLibraryGuides([sleep]), [{ title: 'Vardag', guides: [sleep] }]);
  assert.deepEqual(groupLibraryGuides([]), []);
});

test('knowledge shortcuts follow search, and the guide feed uses one featured card then compact full-title rows', async () => {
  const screen = await readFile(screenPath, 'utf8');
  const search = screen.indexOf('style={styles.searchSection}');
  const shortcuts = screen.indexOf('accessibilityLabel="Öppna listor för valpens fas"');
  const tabs = screen.indexOf("items={['För dig', 'Biblioteket']}");
  const featured = screen.indexOf('testID={featured ? \'knowledge-featured-guide\' : undefined}');
  assert.ok(search >= 0 && search < tabs && tabs < shortcuts,
    'the guide tabs stay in place when the FAQ and checklist shortcuts hide');
  assert.match(screen, /const stackCategoryLinks = viewportWidth < 350\b/);
  assert.match(screen, /stackCategoryLinks && styles\.categoryLinksStacked/,
    'shortcut labels get full width when the viewport is narrow');
  assert.ok(featured >= 0);
  assert.doesNotMatch(screen, /Fler i Kunskap/);
  assert.match(screen, /styles\.smallCard\s*\}\s*>[\s\S]*?smallImageFrame[\s\S]*?smallCardCopy[\s\S]*?chevron-forward/,
    'library/search rows retain their image and metadata, show an open affordance, and do not clamp the title');
  assert.doesNotMatch(screen, /smallGuideTitle[^\n]*numberOfLines|numberOfLines=\{featured \? undefined : 3\}/);
});

test('published guide versions retain explicit images and library cards use an editorial fallback', async () => {
  const assignment = await readFile(imageAssignmentPath, 'utf8');
  const screen = await readFile(screenPath, 'utf8');
  const carousel = await readFile(homeCarouselPath, 'utf8');
  const manifest = assignment.match(/const KNOWLEDGE_IMAGE_BY_GUIDE_VERSION = new Map<[\s\S]*?\n\]\);/);
  assert.ok(manifest, 'explicit Knowledge manifest exists');
  const entries = [...manifest[0].matchAll(/\['([^']+)', require\('\.\.\/\.\.\/\.\.\/assets\/images\/([^']+)'\)\]/g)];
  assert.deepEqual(Object.fromEntries(entries.map(([, identity, image]) => [identity, image])), {
    '61000000-0000-4000-8000-000000000002:1': 'knowledge-card-puppy-sheltie-window.jpg',
    '61000000-0000-4000-8000-000000000003:1': 'knowledge-card-puppy-cocker-coast.jpg',
    '61000000-0000-4000-8000-000000000004:1': 'library-grooming.jpg',
    '61000000-0000-4000-8000-000000000005:1': 'library-walk.jpg',
    '61000000-0000-4000-8000-000000000006:1': 'puppy-resting-carousel.jpg',
    '61000000-0000-4000-8000-000000000007:1': 'knowledge-guide-weight.jpg',
    '61000000-0000-4000-8000-000000000008:1': 'knowledge-guide-vet.jpg',
  });
  const nullableLookup = assignment.match(/export function knowledgeImageForGuide[\s\S]*?\n\}/);
  assert.ok(nullableLookup);
  assert.match(nullableLookup[0], /KNOWLEDGE_IMAGE_BY_GUIDE_VERSION\.get/);
  assert.match(nullableLookup[0], /return null/);
  assert.match(nullableLookup[0], /const reviewIndex = REVIEW_IMAGE_BY_GUIDE_VERSION\.get\(identity\)/);
  assert.match(nullableLookup[0], /reviewIndex === undefined \? KNOWLEDGE_IMAGE_BY_GUIDE_VERSION\.get\(identity\) \?\? null : EDITORIAL_IMAGES\[reviewIndex\]/);
  assert.doesNotMatch(nullableLookup[0], /hash/);
  for (const identity of [
    'review-v1:training:trygg-start:1',
    'review-v1:training:kontakt:1',
    'review-v1:training:vardagsro:1',
  ]) assert.ok(assignment.includes(`'${identity}'`), `legacy HomeCarousel mapping retains ${identity}`);
  assert.match(assignment, /export function editorialImageForGuide[\s\S]*ImageSourcePropType/);
  assert.match(assignment, /GUIDE_IMAGE_FOCUS_BY_VERSION/);
  assert.match(assignment, /export function knowledgeImageFocusForGuide/);
  assert.match(carousel, /editorialImageForGuide\(article\)/);
  assert.match(screen, /const image = knowledgeImageForGuide\(item\) \?\? editorialImageForGuide\(item\)/);
  assert.match(screen, /const imageFocus = knowledgeImageFocusForGuide\(item, image\)/);
  assert.match(screen, /<KnowledgeImage source=\{image\} focus=\{imageFocus\} \/>/);
  assert.match(screen, /<View testID="knowledge-article-hero" style=\{\[styles\.articleImageFrame, stackCategoryLinks && styles\.compactArticleImageFrame\]\}>[\s\S]*?<KnowledgeImage source=\{selectedImage\} focus=\{selectedImageFocus\}/);
});

test('article reader is unboxed and relates only other explicitly recommended article versions', async () => {
  const screen = await readFile(screenPath, 'utf8');
  assert.match(screen, /items\.filter\(\(item\) => item\.contentType === 'article' && item\.recommended === true\)/);
  assert.match(screen, /visibleRecommendedArticles\(items\)\.filter\(\(item\) => item\.id !== selectedItem\.id\)/);
  assert.match(screen, /<ScrollView[\s\S]*?horizontal[\s\S]*?nestedScrollEnabled[\s\S]*?testID="knowledge-related-carousel"/);
  assert.match(screen, /accessibilityLabel="Fler relevanta artiklar för din hund"/);
  assert.match(screen, /accessibilityLabel=\{`Läs \$\{item\.title\}`\}/);
  assert.match(screen, /articleImageFrame: \{ alignSelf: 'stretch', aspectRatio: 16 \/ 9, marginTop: -tokens\.spacing\.md, marginHorizontal: -tokens\.layout\.pageInset/);
  assert.match(screen, /articleIntro: \{ fontWeight: '700', marginTop: tokens\.spacing\.md, textAlign: 'left' \}/);
  assert.match(screen, /bodySubheading: \{[\s\S]*?color: tokens\.colors\.primary[\s\S]*?textAlign: 'left'/);
  assert.match(screen, /<View testID="knowledge-article-reader" style=\{styles\.article\}>/);
});

test('loading, errors, no published guides and zero matches stay distinct; guide detail keeps the loaded ID', async () => {
  const screen = await readFile(screenPath, 'utf8');
  assert.match(screen, /contentState === 'loading'/);
  assert.match(screen, /contentState === 'error'/);
  assert.match(screen, /onPress=\{onRetry\}/);
  assert.match(screen, /items\.find\(\(item\) => item\.id === openedId\)/);
  assert.match(screen, /function openArticle\(id: string\)/);
  assert.match(screen, /setOpenedId\(null\);\s*onSelectContent\(null\)/);
  assert.match(screen, /if \(returnToDevelopment \|\| returnToHome\) onBack\(\)/);
  assert.doesNotMatch(screen, /function openArticle\([^)]*\)\s*\{[^}]*setGuideViewState/s);
  assert.match(screen, /Inget rekommenderat innehåll för/);
  assert.match(screen, /Inget innehåll matchar/);
  assert.match(screen, /Rensa sökning/);
  assert.match(screen, /displayedItems\.length === 0/);
  assert.match(screen, /changeTab\('Checklistor'\)/);
  assert.match(screen, /changeTab\('FAQ'\)/);
});
