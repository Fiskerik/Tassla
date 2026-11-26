import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const screen = await readFile(new URL('../src/features/training/PublishedTrainingScreen.tsx', import.meta.url), 'utf8');
const workspace = await readFile(new URL('../src/data/workspace-data.ts', import.meta.url), 'utf8');
const model = await readFile(new URL('../src/features/training/training-overview.ts', import.meta.url), 'utf8');

test('Training overview exposes compact secondary destinations and local return actions', () => {
  assert.match(screen, /testID="training-program-links"/);
  assert.match(screen, /testID="training-open-all"[^\n]+accessibilityLabel="Alla övningar"[^\n]+setSelectedView\('all'\)/);
  assert.match(screen, /testID="training-open-mine"[^\n]+accessibilityLabel="Min träning"[^\n]+setSelectedView\('mine'\)/);
  assert.match(screen, /actionLabel="Tillbaka till Träning" onAction=\{\(\) => setSelectedView\('recommended'\)\}/);
  assert.ok(screen.indexOf('testID="training-program-links"') < screen.indexOf('testID="training-continue-card"'),
    'the two shortcuts appear before the hero for immediate access');
  assert.match(screen, /testID="training-recommended-view"/);
  assert.match(screen, /testID="training-all-view"/);
  assert.match(screen, /testID="training-mine-view"/);
});

test('a recommendation is tied to the exact published age-and-breed-selected version', () => {
  assert.match(workspace, /currentAgeBreedMatch: currentAgeAndBreedIds\.has\(row\.id\)/);
  assert.match(model, /program\.currentAgeBreedMatch === true/);
  assert.match(model, /programStatus\(program\) === 'not_started'/);
  assert.match(screen, /const ageMatchedPrograms = recommendedPrograms\(visiblePrograms\)/);
  assert.match(screen, /alternativePrograms = ageMatchedPrograms\.filter\(\(program\) => program\.id !== overviewProgram\?\.id\)/);
});

test('editorial hero opens the exact available exercise and speaks truthfully about progress', () => {
  assert.match(screen, /nextExercise\?\.kind === 'continue'/);
  assert.match(screen, /testID="training-continue-card"/);
  assert.match(screen, /setSelection\(\{ programId: overviewProgram\.id, stepId: overviewStep\.id \}\)/);
  assert.match(screen, /overviewMustOpen \? 'Öppna träningen'/);
  assert.match(screen, /overviewNextExercise\?\.kind === 'start' \? 'Börja träna' : 'Fortsätt träna'/);
  assert.match(screen, /journeyStepProgressLabel\(overviewJourneyView\.confirmedMilestones, overviewProgram\.steps\.length\)/);
  assert.match(screen, /overviewAccessibleStatus/);
  assert.match(screen, /training-hero-progress-track/);
  assert.match(screen, /overviewProgressSegmentCount = overviewProgram \? Math\.min\(6, overviewProgram\.steps\.length\) : 0/);
  assert.match(screen, /overviewJourneyView \? <View testID="training-hero-progress-track"/,
    'the segmented indicator is hidden if progress is pending or unavailable');
  assert.ok(screen.indexOf('training-hero-progress-track') < screen.indexOf('style={styles.heroProgress}'),
    'the visible progress segments appear above their concise count label');
  assert.match(screen, /overviewConfirmedRatio \* overviewProgressSegmentCount - index/,
    'long journeys use proportional partial fill rather than rounding ahead to fully complete');
});

test('paused older versions do not also show an empty-state claim', () => {
  assert.match(screen, /paused\.filter\(\(item\) => item\.title !== null\)\.map\(\(item\)/);
  assert.match(screen, /item\.title\}\{item\.versionNumber === null \? '' : ` · version \$\{item\.versionNumber\}`\} · pausad/);
  assert.match(screen, /training-unavailable-progress/);
  assert.match(screen, /minePrograms\.length === 0 && paused\.length === 0/);
});

test('recommendation photos retain generic assets without temporary badges and unsupported metadata is absent', () => {
  assert.doesNotMatch(screen, /Standardbild|standardBadge/);
  assert.match(screen, /trainingProgramImage\(program\)/);
  assert.match(screen, /OverviewImage source=\{trainingHeroImageSource\}/);
  assert.match(screen, /training-recommendation-image-\$\{program\.id\}/);
  assert.match(screen, /editorialRecommendationImage: \{ width: 56, height: 52/);
  assert.match(screen, /<ProgramImage program=\{program\} \/>/);
  assert.match(screen, /<ProgramImage program=\{selectedProgram\} \/>/);
  assert.doesNotMatch(screen, /5 min|10 min|Grundträning|Socialisering/);
});


test('journey is the primary progression path and legacy activity marking is disclosed', () => {
  assert.match(screen, /renderJourneyOverview\(openProgram\)/);
  assert.match(screen, /Aktivitetsmarkeringar i programmet/);
  assert.match(screen, /legacyActivityOpen \? selectedProgram\?\.completedStepIds\.includes\(selectedStep\.id\)/);
  assert.match(screen, /progression\.journeys\.find\(\(journey\) => journey\.program_version_id === selectedProgram\.id\)\?\.state === 'paused'/);
  assert.match(screen, /<Progress value=\{program\.steps\.length > 0 \? journeyProgress\.confirmedMilestones \/ program\.steps\.length \* 100 : 0\}/);
  assert.match(screen, /journeyStepProgressLabel\(journeyProgress\.confirmedMilestones, program\.steps\.length\)/);
  assert.match(screen, /journeySessionCountLabel\(journeyProgress\.loggedSessions\)/);
});

test('saved start, next, and back wait for fresh progression props before opening the active step', () => {
  assert.match(screen, /const awaitRefresh = action\.kind === 'start_or_resume' \|\| action\.kind === 'next' \|\| action\.kind === 'back'/);
  assert.match(screen, /Ändringen är sparad\. Läs in träningsresan igen\./);
  assert.match(screen, /setSelection\(\{ programId: waiting\.programId, stepId: journey\.active_step_id \}\)/);
  assert.match(screen, /accessibilityLabel="Hämta träningsresan igen"/);
  assert.match(screen, /onRetryProgression/);
});


test('session feedback is concise and only the latest positive pass offers an explicit milestone confirmation', () => {
  assert.match(screen, /\['worked_as_planned', 'Gick som planerat'/);
  assert.match(screen, /\['practice_more', 'Vi fortsätter öva'/);
  assert.match(screen, /\['paused_early', 'Vi avslutade tidigare'/);
  assert.match(screen, /accessibilityRole="radio"/);
  assert.match(screen, /Spara pass/);
  assert.match(screen, /progressionMessage\?\.programId === program\.id \? <Text accessibilityLiveRegion="polite" style=\{styles\.progressionMessage\}/);
  assert.match(screen, /case 'record_session': return 'Träningspasset är loggat\.'/);
  assert.match(screen, /lastPassWentWell && view\.canConfirmStep/);
  assert.match(screen, /testID="training-milestone-ready"/);
  assert.match(screen, /Bekräfta delmålet om övningens mål känns uppnått/);
  assert.match(screen, /if \(value\) setSuccessMessage\(''\)/);
  assert.match(screen, /selectedStep && !feedbackPickerOpen && !selectedJourneyView\?\.journey \? <View style=\{styles\.legacySection\}/);
  assert.doesNotMatch(screen, /Spara återkopplingen för träningspasset/);
  assert.doesNotMatch(screen, /label="Avbryt"/);
});

test('a journey has no pause or maintenance controls and only paused journeys offer resume', () => {
  assert.match(screen, /view\.canStartOrResume \? <>[\s\S]*?Återupptas vid: \{view\.activeStepTitle\}\.[\s\S]*?<Button label="Fortsätt med nästa övning"/);
  assert.match(screen, /journeyView\?\.journey && !journeyView\.canLogSession \? 'Visa övning' : 'Öva nu'/);
  assert.doesNotMatch(screen, /label="Pausa träningsresan"/);
  assert.doesNotMatch(screen, /label="Sätt träningsresan i underhåll"/);
  assert.doesNotMatch(screen, /label="Pausa"/);
  assert.doesNotMatch(screen, /label="Underhåll"/);
});

test('open feedback has no competing milestone or step navigation action', () => {
  assert.match(screen, /!feedbackPickerOpen \? <View style=\{styles\.journeyActions\}>/);
});

test('confirmed exercise status is concise, confirmation does not duplicate a success toast, and next is primary', () => {
  assert.match(screen, /accessibilityLabel="Delmål markerat som klart"/);
  assert.match(screen, /styles\.confirmedMilestone\}>Klart<\/Text>/);
  assert.match(screen, /accessibilityLabel=\{`Ångra färdigmarkering för \$\{selectedStep\?\.title \?\? stepId\}`\}/);
  assert.match(screen, /styles\.undoLabel\}>Ångra<\/Text>/);
  assert.match(screen, /setSuccessMessage\(action\.kind === 'confirm_step' \|\| action\.kind === 'record_session' \? '' : confirmation\)/);
  assert.match(screen, /setSuccessMessage\(action\?\.kind === 'confirm_step' \|\| action\?\.kind === 'record_session' \? '' : progressionRetrySuccessMessage\(action\)\)/);
  assert.match(screen, /journeyActions: \{ flexDirection: 'column', alignItems: 'stretch'/);
  assert.match(screen, /accessibilityLabel="Fortsätt till nästa träningssteg"[\s\S]*?styles\.journeyNextText\}>Nästa<\/Text>/);
  assert.match(screen, /journeyPreviousAction: \{ minHeight: tokens\.size\.touchMin/);
  assert.match(screen, /accessibilityLabel="Backa till föregående träningssteg"[\s\S]*?styles\.journeyPreviousText\}>Föregående<\/Text>/);
  assert.match(screen, /testID="training-exercise-banner"/);
  assert.match(screen, /testID="training-exercise-step-position" style=\{styles\.timelineStatus\}>Steg/);
  assert.match(screen, /label=\{journeyStepProgressLabel\(selectedJourneyView\.confirmedMilestones, selectedProgram\.steps\.length\)\}/);
  assert.match(screen, /testID="training-ai-origin"/);
  assert.match(screen, /!selectedStep \? <Text style=\{styles\.note\}>Anpassa efter din hund och pausa när det behövs\.<\/Text>/);
  assert.match(screen, /progressionMessage\?\.programId === program\.id \? <Text accessibilityLiveRegion="polite" style=\{styles\.progressionMessage\}/);
});
