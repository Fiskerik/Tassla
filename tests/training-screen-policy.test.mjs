import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { trainingProgressionPresentation } from '../src/features/training/training-progression.ts';

const screen = await readFile(new URL('../src/features/training/PublishedTrainingScreen.tsx', import.meta.url), 'utf8');
const workspace = await readFile(new URL('../src/data/workspace-data.ts', import.meta.url), 'utf8');
const model = await readFile(new URL('../src/features/training/training-overview.ts', import.meta.url), 'utf8');

test('Training overview exposes compact secondary destinations and local return actions', () => {
  assert.match(screen, /testID="training-program-links"/);
  assert.match(screen, /testID="training-open-all"[^\n]+accessibilityLabel="Alla övningar"[^\n]+setSelectedView\('all'\)/);
  assert.match(screen, /testID="training-open-mine"[^\n]+accessibilityLabel="Min träning"[^\n]+setSelectedView\('mine'\)/);
  assert.match(screen, /actionLabel="Tillbaka till Träning" onAction=\{\(\) => setSelectedView\('recommended'\)\}/);
  assert.ok(screen.indexOf('testID="training-program-links"') > screen.indexOf('testID="training-continue-card"'),
    'the two shortcuts follow the primary exercise');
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
  assert.match(screen, /opensExerciseOnly = overviewReadOnly \|\| \(!canContinueJourney && overviewNextExercise\?\.kind !== 'start'\)/);
  assert.match(screen, /completedCount\(program\) > 0\s*\? 'Träningsresan börjar på steg 1\. Dina tidigare markeringar finns kvar\.'/);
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

test('recommendation photos follow the actual program without temporary badges and unsupported metadata is absent', () => {
  assert.doesNotMatch(screen, /Standardbild|standardBadge/);
  assert.match(screen, /trainingProgramImage\(program\)/);
  assert.match(screen, /trainingImageSources\[trainingProgramImage\(overviewProgram\)\.key\]/);
  assert.match(screen, /OverviewImage source=\{trainingHeroImageSource\}/);
  assert.match(screen, /training-recommendation-image-\$\{program\.id\}/);
  assert.match(screen, /style=\{\[StyleSheet\.absoluteFill, styles\.overviewImage\]\} resizeMode="cover"/);
  assert.match(screen, /overviewImage: \{ width: '100%', height: '100%' \}/,
    'explicit image dimensions override the bundled source dimensions on iOS');
  assert.match(screen, /testID=\{`\$\{testID\}-fallback`\}/,
    'the existing image decode fallback remains independently verifiable');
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


test('program and active step counts ignore sessions for another dog, version or journey', () => {
  const active = { dog_id: 'luna', program_version_id: 'v2', journey_id: 'current', step_id: 'two' };
  const state = {
    journeys: [{ id: 'current', dog_id: 'luna', program_version_id: 'v2', active_step_id: 'two', state: 'active' }],
    sessions: [
      active,
      { ...active, step_id: 'one' },
      { ...active, dog_id: 'max' },
      { ...active, program_version_id: 'v1' },
      { ...active, journey_id: 'old' },
    ],
    milestones: [],
  };
  const steps = [{ id: 'one', title: 'First' }, { id: 'two', title: 'Second' }];
  const summary = trainingProgressionPresentation(state, 'v2', steps);
  assert.equal(summary.loggedSessions, 2);
  assert.equal(summary.currentStepSessions, 1);
  assert.equal(summary.confirmedMilestones, 0);
  assert.equal(trainingProgressionPresentation(state, 'v1', steps).loggedSessions, 0);
});

test('returning owners can see saved sessions separately from milestone confirmation', () => {
  assert.match(screen, /overviewJourneyView && overviewJourneyView\.loggedSessions > 0\s*\? .+journeySessionCountLabel\(overviewJourneyView\.loggedSessions\)/);
  assert.match(screen, /selectedActiveExercise && !selectedOperation && !compactExerciseStage[\s\S]*?training-step-sessions[\s\S]*?journeySessionCountLabel\(selectedJourneyView\.currentStepSessions\)/);
  assert.equal(screen.match(/<MilestoneButton accessibilityLabel=/g)?.length, 2);
  assert.match(screen, /milestoneButton: \{ alignSelf: 'center', justifyContent: 'center', minHeight: tokens\.size\.touchMin/);
  assert.match(screen, /styles\.milestoneButtonText\}>Bekräfta delmål/);
});

test('session feedback is concise and only the latest positive pass offers an explicit milestone confirmation', () => {
  assert.match(screen, /\['worked_as_planned', 'Gick som planerat'/);
  assert.match(screen, /\['practice_more', 'Vi fortsätter öva'/);
  assert.match(screen, /\['paused_early', 'Vi avslutade tidigare'/);
  assert.match(screen, /accessibilityRole="radio"/);
  assert.match(screen, /Spara pass/);
  assert.match(screen, /progressionMessage\?\.programId === program\.id \? <Text accessibilityLiveRegion="polite" style=\{styles\.progressionMessage\}/);
  assert.match(screen, /case 'record_session': return 'Träningspasset är loggat\.'/);
  assert.match(screen, /view\.canConfirmStep && !pendingOperation \? <View style=\{styles\.milestonePrompt\}/);
  assert.match(screen, /view\.activeStepId === savedSession\.stepId && view\.canConfirmStep/);
  assert.match(screen, /current\.activeStepId !== savedSession\.stepId \|\| !current\.canConfirmStep/);
  assert.match(screen, /testID="training-milestone-ready"/);
  assert.equal(screen.match(/Är övningens mål uppnått\?/g)?.length, 2);
  assert.match(screen, /if \(value\) \{\s*setSuccessMessage\(''\);\s*setProgressionMessage\(null\);/);
  assert.match(screen, /selectedStep && !feedbackPickerOpen && !selectedJourneyView\?\.journey \? <View style=\{styles\.legacySection\}/);
  assert.doesNotMatch(screen, /Spara återkopplingen för träningspasset/);
  assert.match(screen, /const selectedActiveExercise = Boolean\(selectedProgram && selectedStep && selectedJourneyView\?\.journey/);
  assert.match(screen, /const selectedSessionLogEligible = Boolean\(selectedActiveExercise && selectedProgram && selectedJourneyView/);
  assert.match(screen, /selectedJourneyView\.currentStepSessions === 0 && !selectedJourneyView\.currentStepConfirmed/,
    'the initial logging action does not compete with a confirmed milestone or next action');
  assert.match(screen, /feedbackStageOpen = Boolean\(feedbackPickerOpen[\s\S]*?pendingProgressions\[selectedProgram\.id\]\?\.status !== 'unknown'/,
    'pending save keeps its compact stage while an unknown save exits to the exact-operation check');
  assert.match(screen, /selectedSessionRecoveryOpen = Boolean\(selectedActiveExercise && selectedOperation\?\.status === 'unknown'[\s\S]*?selectedOperation\.action\.kind === 'record_session' && selectedOperation\.action\.stepId === selectedStep\?\.id/);
  assert.match(screen, /compactExerciseStage = feedbackStageOpen \|\| selectedSessionRecoveryOpen/);
  assert.match(screen, /usePageStart\(selectedProgram[\s\S]*?selectedExerciseMotionKey/);
  assert.match(screen, /TrainingStepTransition motionKey=\{selectedExerciseMotionKey\}/,
    'feedback and exact-operation recovery use the existing reduced-motion-aware step transition');
  assert.match(screen, /selectedStep && !compactExerciseStage \? <TrainingInstruction/,
    'unknown record recovery stays compact so its same-operation check remains reachable');
  assert.match(screen, /\{feedbackStageOpen && selectedProgram && selectedStep \? <View style=\{styles\.feedbackFooter\}>/);
  assert.match(screen, /testID="training-exercise-page"[\s\S]*?<AppBar mode="Back"[\s\S]*?<TrainingStepTransition[\s\S]*?styles\.feedbackFooter/,
    'the page shows navigation, exercise and actions within one scroll region');
  assert.match(screen, /<Button label="Logga träningspass" accessibilityLabel=\{`Logga ett träningspass för \$\{selectedStep\.title\}`\}/);
  assert.match(screen, /feedbackStageOpen && selectedProgram && selectedStep[\s\S]*?Spara pass[\s\S]*?Avbryt/);
  assert.match(screen, /selectedSessionLogEligible && selectedStep \? <Button label="Logga träningspass"[\s\S]*?styles\.journeyActions/);
  assert.match(screen, /styles\.exerciseProgress[\s\S]*?<Toast visible=\{Boolean\(successMessage\)[\s\S]*?selectedStep && !compactExerciseStage \? <TrainingInstruction[\s\S]*?renderJourneyExercise\(selectedProgram/);
  assert.match(screen, /accessibilityLabel="Avbryt passloggning"/);
  assert.match(screen, /selectedStep && !compactExerciseStage \? <TrainingInstruction/);
  assert.match(screen, /!pendingProgressions\[selectedProgram\.id\] && !busyStepKey/,
    'the initial action is hidden while an operation is in flight');
  assert.match(screen, /pendingProgressions\[selectedProgram\.id\]\?\.status === 'pending' \|\| !feedbackDraft/,
    'save is disabled while the same operation is pending');
  assert.match(screen, /pendingOperation\?\.status === 'pending' \|\| !onApplyProgression/,
    'feedback choices are disabled while the same operation is pending');
  assert.match(screen, /selectedSessionCancelAvailable = Boolean\(feedbackStageOpen && selectedProgram[\s\S]*?!pendingProgressions\[selectedProgram\.id\] && !busyStepKey/,
    'cancel is available before a write for both first and later sessions');
  assert.match(screen, /selectedSessionCancelAvailable \? <Button variant="tertiary" compact label="Avbryt"/,
    'cancel disappears once a record write is pending or unresolved');
  assert.match(screen, /onPress=\{\(\) => \{ setFeedbackDraft\(null\); setProgressionMessage\(null\); setFeedbackPickerOpen\(false\); \}\}/,
    'cancel returns to the reader and clears only the unsaved selection');
  assert.match(screen, /if \(value\) \{[\s\S]*?setProgressionMessage\(null\);/,
    'starting an unsaved pass clears stale success and error feedback');
  assert.match(screen, /selected: Boolean\(selection\) && !compactExerciseStage/,
    'keep-awake follows the selected exercise instruction without suppressing a separate focused history read');
  assert.match(screen, /!compactExerciseStage \? <View style=\{styles\.exerciseBanner\}[\s\S]*?exerciseBanner: \{ aspectRatio: 3/,
    'the decorative detail banner stays short on the standard viewport too');
  assert.match(screen, /function renderJourneyExercise\(program: PublishedTrainingProgram, stepId: string, view: ReturnType<typeof trainingProgressionPresentation> \| null\)/,
    'body and inline actions share the same derived active-exercise presentation');
});

test('a journey has no pause or maintenance controls and only paused journeys offer resume', () => {
  assert.match(screen, /view\.canStartOrResume \? <>[\s\S]*?Återupptas vid: \{view\.activeStepTitle\}\.[\s\S]*?<Button label="Fortsätt med nästa övning"/);
  assert.match(screen, /journeyView\?\.journey && !journeyView\.canLogSession \? 'Visa övning' : repeat \? repeatLabel : 'Öva nu'/);
  assert.doesNotMatch(screen, /label="Pausa träningsresan"/);
  assert.doesNotMatch(screen, /label="Sätt träningsresan i underhåll"/);
  assert.doesNotMatch(screen, /label="Pausa"/);
  assert.doesNotMatch(screen, /label="Underhåll"/);
});

test('open feedback has no competing milestone or step navigation action', () => {
  assert.match(screen, /!feedbackPickerOpen && \(view\.canGoBack \|\| view\.canGoNext\) \? <View style=\{styles\.journeyActions\}>/);
});

test('confirmed exercise status is concise, confirmation does not duplicate a success toast, and both directions share navigation styling', () => {
  assert.match(screen, /view\.allMilestonesConfirmed \? 'Programmet är klart' : 'Delmål bekräftat'/);
  assert.match(screen, /const readyStepId = suggestion\?\.kind === 'advance' \? suggestion\.stepId : null/);
  assert.match(screen, /future && readyStepId === step\.id && activeStepId[\s\S]*?onPress=\{\(\) => advanceJourney\(program, activeStepId\)\}/);
  assert.doesNotMatch(screen, /<Button label=\{.Nästa ·/);
  assert.match(screen, /if \(awaitingProgressionRefresh\?\.programId === program\.id\) return null;/);
  assert.match(screen, /testID="training-journey-timeline"[\s\S]*?completed \? <View[\s\S]*?suggestion\?\.kind === 'discover' \? renderDiscovery\(suggestion\)[\s\S]*?Visa alla program/);
  assert.match(screen, /renderProgramList\(sortedPrograms, true\)/);
  assert.match(screen, /renderProgramList\(minePrograms, false\)/);
  assert.match(screen, /journey\?\.state === 'paused' \? 'paused' : journeyProgress \? journeyProgress\.allMilestonesConfirmed \? 'complete' : 'in_progress'/);
  assert.doesNotMatch(screen, /styles\.confirmedMilestone\}>Klart<\/Text>/);
  assert.match(screen, /accessibilityLabel=\{`Ångra färdigmarkering för \$\{selectedStep\?\.title \?\? stepId\}`\}/);
  assert.match(screen, /styles\.undoLabel\}>Ångra delmål<\/Text>/);
  assert.match(screen, /setSuccessMessage\(action\.kind === 'confirm_step' \|\| action\.kind === 'record_session' \? '' : confirmation\)/);
  assert.match(screen, /setSuccessMessage\(action\?\.kind === 'confirm_step' \|\| action\?\.kind === 'record_session' \? '' : progressionRetrySuccessMessage\(action\)\)/);
  assert.match(screen, /journeyActions: \{ flexDirection: 'row', flexWrap: 'wrap'/);
  assert.equal(screen.match(/styles\.journeyNavAction,/g)?.length, 2);
  assert.match(screen, /journeyNavAction: \{ minHeight: tokens\.size\.touchMin, minWidth: tokens\.size\.touchMin/);
  assert.match(screen, /accessibilityLabel="Backa till föregående träningssteg"[\s\S]*?styles\.journeyNavText\}>Föregående<\/Text>/);
  assert.match(screen, /accessibilityLabel="Fortsätt till nästa träningssteg"[\s\S]*?styles\.journeyNavText\}>Nästa<\/Text>/);
  assert.match(screen, /testID="training-exercise-banner"/);
  assert.match(screen, /testID="training-exercise-step-position" style=\{styles\.timelineStatus\}>Steg/);
  assert.match(screen, /label=\{journeyStepProgressLabel\(selectedJourneyView\.confirmedMilestones, selectedProgram\.steps\.length\)\}/);
  assert.doesNotMatch(screen, /training-ai-origin|AI-genererat innehåll/);
  assert.match(screen, /!selectedStep \? <Text style=\{styles\.note\}>Anpassa efter din hund och pausa när det behövs\.<\/Text>/);
  assert.match(screen, /progressionMessage\?\.programId === program\.id \? <Text accessibilityLiveRegion="polite" style=\{styles\.progressionMessage\}/);
});
