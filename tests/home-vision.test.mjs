import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = (file) => readFileSync(new URL(file, import.meta.url), 'utf8');
const home = source('../src/features/home/HomeScreen.tsx');
const workspace = source('../src/features/home/ProductWorkspace.tsx');
const harness = source('../tools/visual-check/app.tsx');
const panelsHarness = source('../tools/visual-check/vision-r02-home-panels-app.tsx');
const activityItem = source('../src/components/ui/DailyActivityItem.tsx');
const destinationTile = source('../src/components/ui/DestinationTile.tsx');
const gallery = source('../src/components/ui/ComponentGalleryScreen.tsx');
const tokens = source('../src/theme/tokens.ts');
const manager = source('../src/features/home/DailyActivityManagerSheet.tsx');
const development = source('../src/features/home/DevelopmentScreen.tsx');

test('Home follows the rev02 content order without duplicate Today groups', () => {
  assert.match(home, /homeGreetingAt\(now\)/);
  assert.match(home, /evening \? 'moon' : 'sunny'/);
  assert.match(home, /currentCardEyebrowText\}>\{tipReason \?\? `Just nu med \$\{dog\.name\}`\}/);
  assert.match(home, /const tipReason = readingReason\(relevantContent\?\.readingMatch\)/);
  assert.match(home, /item\.recommended !== false\)\.sort\(compareReading\)\[0\]/);
  assert.match(home, /tipTitle\}>\{relevantContent\.title\}/, 'The whole tip title can wrap as text scales');
  assert.match(home, /Dagens uppgifter/);
  assert.match(home, /dailyHeading:[\s\S]*flexDirection: 'row'/);
  assert.match(home.slice(home.indexOf('<View style={[styles.dailyHeading'), home.indexOf('{dailyRefreshError && dailyState')), /<ProgressControl pulse=\{progressPulse\} coverage=\{checklistCoverage\} completed=\{checklistCompleted\} total=\{checklistTotal\} onPress=\{onOpenProgress\} \/>/);
  assert.match(home, /selectDailyProgress\(dailyActivities, dailyState === 'hidden' \? 'unknown' : dailyState\)/);
  assert.match(home, /const HOME_DAILY_PREVIEW_LIMIT = 3/);
  assert.match(home, /dailyProgress\.activities\.slice\(0, HOME_DAILY_PREVIEW_LIMIT\)/);
  assert.match(home, /accessibilityLabel=\{`\$\{checklistCompleted\} av \$\{checklistTotal\} dagsuppgifter klara`\}/);
  assert.match(home, /accessibilityLabel="Visa listan med dagens uppgifter"/);
  const dailyHeading = home.slice(home.indexOf('<View style={[styles.dailyHeading'), home.indexOf('{dailyRefreshError && dailyState'));
  assert.doesNotMatch(dailyHeading, /Hantera|Checklista|Visa alla/);
  assert.match(home, /DestinationTile destination="log" compact variant="home"/);
  assert.match(home, /DestinationTile destination="training" compact variant="home"/);
  assert.match(home, /DestinationTile destination="knowledge" compact variant="home"/);
  const identityPosition = home.indexOf('<View style={styles.identity}>');
  const dailyPosition = home.indexOf('<Card variant="home" accessibilityLabel="Dagens uppgifter">');
  const shortcutPosition = home.indexOf('accessibilityLabel="Vad vill du göra nu?"');
  const justNowPosition = home.indexOf('testID="home-just-now"');
  const trainingJourneyPosition = home.indexOf('testID="home-training-journey"');
  const reflectionPosition = home.indexOf('testID="home-reflection"');
  const weekPosition = home.indexOf('<HomeWeek ');
  assert.ok(identityPosition < weekPosition && weekPosition < dailyPosition);
  assert.ok(dailyPosition < shortcutPosition && shortcutPosition < justNowPosition);
  assert.equal(home.match(/<HomeWeek /g)?.length, 1);
  assert.match(home, /history && history.dogId === dog.id \? weekHighlights\(history, mondayOf\(today\), today\) : null/);
  assert.match(home, /<HomeWeek [\s\S]*?onPress=\{onOpenWeek\}/);
  assert.ok(justNowPosition < trainingJourneyPosition && trainingJourneyPosition < reflectionPosition);
  assert.ok(home.indexOf('if (managerVisible) return <DailyActivityManagerSheet') < identityPosition);
  assert.match(home, /complete \? <Text style=\{styles.progressControlText\}>\{completed\}\/\{total\}<\/Text> : null/);
  assert.match(home, /home-open-progress[\s\S]*?Se dagens framsteg[\s\S]*?name="stats-chart"/);
  assert.doesNotMatch(home, / · Framsteg|>Framsteg</);
  assert.match(home, /knowledgeImageForGuide\(relevantContent\) \?\? editorialImageForGuide\(relevantContent\)/);
  assert.match(home, /accessibilityLabel="Visa listan med dagens uppgifter"[\s\S]*?Visa listan[\s\S]*?onPress=\{onPress\}/);
  assert.match(home, /const suggestedTraining = contentState === 'ready' && !relevantContent/);
  assert.match(home, /availableTrainingSuggestion && !suggestedTraining/);
  assert.match(home, /relevantContent \? \(\) => onOpenContent\(relevantContent\.id\)/);
  assert.match(home, /<Image source=\{tipImage\}[\s\S]*?accessible=\{false\}/);
  assert.doesNotMatch(home, /relevantContent\.body/, 'article details are available in the reader');
  assert.match(home, /const tipLabel = \[`Tips för \$\{dog\.name\}`, relevantContent\?\.title, tipReason\]/);
  assert.match(home, /accessibilityLabel=\{tipLabel\}/);
  assert.match(home, /trainingReflection\?\.kind === 'milestone' \? 'Senaste delmål' : 'Senast tränat'/);
  for (const removedHeading of ['Idag', 'Loggat idag', 'Nästa träningssteg', 'Planerat idag', 'Vad vill du göra nu?']) {
    assert.doesNotMatch(home, new RegExp(`>${removedHeading}<`));
  }
  assert.match(home, /accessibilityLabel="Vad vill du göra nu\?"/);
  assert.doesNotMatch(workspace, /dailyFixture|ReviewDailyFixture/);
  assert.match(gallery, /<DailyActivityItem/);
  assert.match(gallery, /<DestinationTile destination="knowledge"/);
});

test('public and review Home share a generic portrait that opens the read-only dog profile', () => {
  assert.match(home, /source=\{require\('\.\.\/\.\.\/\.\.\/assets\/images\/home-dog-portrait-placeholder\.jpg'\)\}/);
  assert.doesNotMatch(home, /review-puppy-portrait|dog-mascot\.png/);
  assert.match(home, /accessibilityRole="button" accessibilityLabel=\{`Öppna hundprofil för \$\{dog\.name\}`\}/);
  assert.match(home, /accessibilityHint="Visa hundens uppgifter och redigeringsval"/);
  assert.match(home, /onPress=\{onOpenDogProfile\}/);
  assert.doesNotMatch(home, />\s*(?:Valp|Unghund|Vuxen)\s*</);
  assert.match(home, /<Image source=\{require\('\.\.\/\.\.\/\.\.\/assets\/images\/home-dog-portrait-placeholder\.jpg'\)\}[\s\S]*?accessible=\{false\}/);
  assert.doesNotMatch(home, /home-portrait-standard-label|Standardbild|Granskningsdata/);
  assert.doesNotMatch(home, /HomeAgeStrip|home-week-strip|homeAgeStrip/);
  assert.match(development, /<AgeTimeline progress=\{ageProgress\}/, 'the age journey stays on Development');
  assert.match(home, /identity: \{ flexDirection: 'row', alignItems: 'center'/);
  assert.match(home, /dogPortrait: \{ width: portraitSize, height: portraitSize, flexShrink: 0/);
  assert.match(home, /dailyFixture\s*\?\s*<>\s*<ReviewDailyFixture/);
  assert.match(harness, /reviewFixtureEnabled&&homeScenario==='ready'&&state==='ready'\?homeReviewFixture:undefined/);
  assert.doesNotMatch(harness, /testID="review-banner"/);
  assert.match(harness, /testID="review-app-viewport"/);
  assert.doesNotMatch(harness, /Granskningsdata/);
  assert.doesNotMatch(harness, /Syntetiskt granskningsläge\. AI-genererad standardbild\./);
  assert.match(harness, /appViewport:\{flex:1,minHeight:0\}/);
  assert.doesNotMatch(harness, /reviewBannerText|reviewLogBanner/);
  assert.match(panelsHarness, /<DailyChecklistScreen/);
  assert.match(panelsHarness, /setNavigation\('checklist'\)/);
  assert.match(panelsHarness, /__routineToggleCalls/);
});

test('Home routines use a checkbox, training rows open training, and the manager preserves actions on its own page', () => {
  assert.match(activityItem, /accessibilityRole="checkbox"/);
  assert.match(activityItem, /accessibilityRole="button" accessibilityLabel=\{rowLabel\}/);
  const homeVariant = activityItem.slice(activityItem.indexOf('function HomeDailyActivityItem'), activityItem.indexOf('const styles'));
  assert.doesNotMatch(homeVariant, /Ta bort|>Visa</);
  assert.doesNotMatch(homeVariant, /<IconChip|list-outline/);
  assert.match(homeVariant, /trainingStatusShape = 'circle'/, 'Home retains its round training status by default');
  assert.match(homeVariant, /trainingStatusShape === 'square' \? styles\.homeCheckbox : styles\.homeTrainingStatus/);
  assert.match(homeVariant, /homeTrainingStatusCell/);
  assert.match(homeVariant, /homeTrainingStatusChecked/);
  assert.doesNotMatch(homeVariant, /numberOfLines=\{2\}/, 'Home activity titles must grow with larger text instead of being clamped');
  assert.equal((homeVariant.match(/accessibilityLiveRegion="polite"/g) ?? []).length, 2, 'routine and training mutation feedback is announced when it changes');
  assert.match(homeVariant, /label=\{`Kontrollera ändringen för \$\{label\} igen`\} accessibilityLabel=\{`Kontrollera ändringen för \$\{label\} igen`\}/, 'training retry identifies the activity being checked');
  assert.match(home, /onToggle=\{routineDay \? \(\) => item\.routineItemId && onSetRoutineCompletion/);
  assert.match(home, /item\.kind === 'training'[\s\S]*?onOpenTrainingStep\(item\.programId, item\.stepId, 'home'\)/);
  for (const action of ['onCreateRoutine', 'onUpdateRoutine', 'onDeleteRoutine', 'onAddRoutineToDay', 'onRemoveRoutineFromDay', 'onAddTrainingToDay', 'onRemoveTrainingFromDay']) {
    assert.match(manager, new RegExp(action));
  }
  assert.doesNotMatch(manager, /<BottomSheet/);
  assert.match(manager, /testID="daily-activity-manager"/);
  assert.match(home, /if \(managerVisible\) return <DailyActivityManagerSheet/);
  assert.match(home, /icon=\{item\.icon\} showRoutineIcon=\{item\.kind === 'routine'\}/);
  assert.match(home, /dailyMutationKey/);
});

test('rev02 uses tokenized warm and blue green purple Home surfaces with opt-in component variants', () => {
  for (const color of ['#35875A', '#217448', '#E9F0FB', '#E8F2E7', '#F1EAF7']) assert.ok(tokens.includes(color));
  assert.match(tokens, /canvas: editorial\.colors\.canvas,\s+card: editorial\.colors\.paper/);
  assert.match(activityItem, /variant === 'home'/);
  assert.match(destinationTile, /variant === 'home'/);
  assert.match(home, /variant="home"/);
});

test('destination tiles route to existing Home destinations and gallery keeps defaults available', () => {
  assert.match(destinationTile, /justifyContent: 'center'/);
  assert.match(destinationTile, /textAlign: 'center'/);
  assert.match(destinationTile, /<Text style=\{styles\.label\}>\{item\.label\}<\/Text>/);
  assert.match(home, /onPress=\{\(\) => onGo\('log'\)\}/);
  assert.match(home, /onPress=\{\(\) => onGo\('training'\)\}/);
  assert.match(home, /onPress=\{\(\) => onGo\('knowledge'\)\}/);
});

test('development is reachable beside the dog age and from the profile, with separate return routes', () => {
  const profile = source('../src/features/onboarding/DogProfileScreen.tsx');
  assert.match(home, /onOpenDevelopment \? <MotionPressable[\s\S]*?onPress=\{onOpenDevelopment\}[\s\S]*?>Utveckling<\/Text>/);
  assert.match(home, /developmentLink: \{[^}]+minHeight: tokens.size.touchMin/);
  assert.match(profile, /<Button label="Visa utveckling"[^>]+onPress=\{onOpenDevelopment\}/);
  assert.ok(profile.indexOf('label="Visa utveckling"') < profile.indexOf('label="Redigera"'));
  for (const origin of ['home', 'profile']) {
    assert.ok(workspace.includes(`setDevelopmentFocus({ selectionKey: currentSelectionKey, returnPage: '${origin}' });`));
  }
  assert.match(workspace, /developmentFocus\?\.selectionKey === currentSelectionKey \? developmentFocus.returnPage \?\? 'home' : 'home'/);
});

test('Home portrait opens read-only profile with an explicit edit action and preserves its entry route', () => {
  const profile = source('../src/features/onboarding/DogProfileScreen.tsx');
  const appFlow = source('../src/features/home/AppFlow.tsx');
  assert.match(workspace, /onOpenDogProfile=\{\(\) => \{\s*setProfileReturnPage\('home'\);\s*setPage\('profile'\);/);
  assert.match(workspace, /if \(page === 'profile-edit' && onDogUpdated\) return <EditDogProfileScreen/);
  assert.match(workspace, /if \(page === 'profile'\) return <DogProfileScreen/);
  assert.match(workspace, /else setPage\('profile'\)/);
  assert.match(profile, /<DogCard name=\{dog\.name\}/);
  assert.match(profile, /label="Redigera" accessibilityLabel="Redigera hundens uppgifter"/);
  assert.match(profile, /Födelsedatum saknas/);
  assert.match(workspace, /initialProfileReturnPage/);
  assert.match(appFlow, /setOpenDogProfileOnReturn\(openProfile\)/);
});

test('progress motion follows a consumed confirmation and does not repeat on hydration', () => {
  const feedback = source('../src/feedback/use-confirmed-check-feedback.ts');
  assert.match(feedback, /if \(!intent\.current\.consume\(key, checked, confirmed\)\) return;\s*if \(!reduced\) onConfirmedCheck\?\.\(\)/);
  assert.match(activityItem, /confirmed && !pending && !statusError, reduced, onConfirmedCheck/);
  assert.match(home, /onConfirmedCheck=\{onOpenProgress && !dailyRefreshError \? animateProgress : undefined\}/);
  assert.match(home, /if \(reducedMotion\) return;\s*progressPulse\.stopAnimation\(\)/);
  assert.match(home, /testID="home-progress-pulse"/);
});

test('Home keeps the overview and quick logging above the featured guide', () => {
  const quickLog = source('../src/features/home/HomeQuickLog.tsx');
  assert.match(quickLog, /accessibilityRole="header"[^>]*>Snabblogga</);
  assert.match(home, /styles\.dogName, dog\.name\.length >= 11 && styles\.longDogName\]\}>\{dog\.name\}<\/Text>/);
  assert.match(home, /testID="home-toggle-tasks"[\s\S]*?accessibilityState=\{\{ expanded: showTasks \}\}[\s\S]*?setOpenDay\(showTasks \? null : dayId\)/);
  assert.match(home, /showTasks \? 'chevron-up' : 'chevron-down'/);
  assert.match(home, /<\/MotionPressable> : <Text[^>]*>Dagens uppgifter<\/Text>\}[\s\S]*?<ProgressControl/);
  assert.match(home, /<HomeQuickLog[\s\S]*?testID="home-just-now"[\s\S]*?relevantContent \? <View style=\{styles.featuredTipImage\}>/);
});

test('the weekly illustration follows the greeting and keeps one action and a readable daily breakdown', () => {
  const card = source('../src/features/home/HomeWeek.tsx');
  assert.match(home, /<HomeWeek evening=\{evening\}/);
  assert.match(card, /'Din vecka med ' \+ name/);
  assert.equal(card.match(/<MotionPressable /g)?.length, 1);
  assert.match(card, /<WeekLandscape evening=\{evening\}/);
  assert.match(card, /accessibilityLabel=\{\[title, summary, detail, chartLabel, 'Öppna veckans insikter'\]/);
  assert.match(card, /const counts = pending \? null : week.dailyLogs/);
  assert.match(card, /counts !== null && peak > 0/);
  assert.doesNotMatch(card, /Vår vecka|numberOfLines|allowFontScaling=\{false\}/);
});
