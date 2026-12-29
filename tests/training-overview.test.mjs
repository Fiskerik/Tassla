import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const o = await import('../src/features/training/training-overview.ts');
const screen = readFileSync(path.join(process.cwd(), 'src/features/training/PublishedTrainingScreen.tsx'), 'utf8');
const prog = (id, steps, done = [], currentAgeBreedMatch = false) => ({ id, steps: steps.map((s) => ({ id: s })), completedStepIds: done, currentAgeBreedMatch });

test('program status follows only current-version completed steps and ignores unknown or duplicate ids', () => {
  assert.equal(o.programStatus(prog('p', ['a', 'b'])), 'not_started');
  assert.equal(o.programStatus(prog('p', ['a', 'b'], ['a'])), 'in_progress');
  assert.equal(o.programStatus(prog('p', ['a', 'b'], ['a', 'b'])), 'complete');
  assert.equal(o.programStatus(prog('p', ['a', 'b'], ['gammal-id'])), 'not_started', 'a stale id from another version is not progress');
  assert.equal(o.completedCount(prog('p', ['a', 'b'], ['a', 'gammal-id'])), 1);
  assert.equal(o.completedCount(prog('p', ['a', 'b'], ['a', 'a'])), 1, 'one current step is counted once');
  assert.equal(o.programStatus(prog('empty', [], ['stale-id'])), 'empty');
  assert.deepEqual(['in_progress', 'not_started', 'empty', 'complete'].map(o.programStatusWord), ['Pågående', 'Ej startad', 'Inga övningar', 'Färdig']);
});

test('programs sort in progress first, then not started, then complete, keeping order within a group', () => {
  const list = [prog('done', ['a'], ['a']), prog('new1', ['a']), prog('going1', ['a', 'b'], ['a']), prog('new2', ['a']), prog('going2', ['a', 'b'], ['b'])];
  assert.deepEqual(o.sortPrograms(list).map((p) => p.id), ['going1', 'going2', 'new1', 'new2', 'done']);
  assert.deepEqual(list.map((p) => p.id), ['done', 'new1', 'going1', 'new2', 'going2'], 'input is not mutated');
  assert.deepEqual(o.sortPrograms([prog('done', ['a'], ['a']), prog('empty', []), prog('new', ['a'])]).map((p) => p.id), ['new', 'empty', 'done']);
});

test('recommendations contain only exact age/breed-selected versions with a real next exercise', () => {
  const list = [prog('resumable-old-version', ['a', 'b'], ['a'], false), prog('current', ['a', 'b'], [], true), prog('complete', ['a'], ['a'], true), prog('empty', [], [], true)];
  assert.deepEqual(o.recommendedPrograms(list), [list[1]], 'completed, empty, and resumable-but-not-current versions are omitted');
});

test('Mina contains only versions with valid confirmed progress', () => {
  const list = [prog('new', ['a']), prog('mine', ['a', 'b'], ['a']), prog('stale', ['a'], ['old-version-id']), prog('complete', ['a'], ['a'])];
  assert.deepEqual(o.programsWithProgress(list).map((program) => program.id), ['mine', 'complete']);
});

test('all-complete requires at least one step and every listed program to have completed steps', () => {
  assert.equal(o.allProgramsComplete([]), false);
  assert.equal(o.allProgramsComplete([prog('empty', [])]), false);
  assert.equal(o.allProgramsComplete([prog('done', ['a'], ['a'])]), true);
  assert.equal(o.allProgramsComplete([prog('done', ['a'], ['a']), prog('empty', [])]), false);
  assert.equal(o.allProgramsComplete([prog('done', ['a'], ['a']), prog('stale', ['a'], ['old-version-id'])]), false);
});

test('the first incomplete step is current, later steps are upcoming, and completed steps after it stay done', () => {
  assert.deepEqual(o.stepStates(prog('p', ['a', 'b', 'c'], ['a'])), ['done', 'current', 'upcoming']);
  assert.deepEqual(o.stepStates(prog('p', ['a', 'b', 'c'], ['a', 'c'])), ['done', 'current', 'done'], 'unmarking an earlier step does not touch later ones');
  assert.deepEqual(o.stepStates(prog('p', ['a', 'b'], ['a', 'b'])), ['done', 'done']);
  assert.deepEqual(o.stepStates(prog('p', [])), []);
});

test('the next exercise continues a started program before starting a new one', () => {
  const list = [prog('new', ['n1', 'n2']), prog('going', ['g1', 'g2', 'g3'], ['g1', 'g2'])];
  assert.deepEqual(o.pickNextExercise(list), { programId: 'going', stepId: 'g3', number: 3, total: 3, kind: 'continue' });
});

test('with nothing started the first program starts at its first exercise', () => {
  assert.deepEqual(o.pickNextExercise([prog('a', ['a1', 'a2']), prog('b', ['b1'])]), { programId: 'a', stepId: 'a1', number: 1, total: 2, kind: 'start' });
});

test('the next exercise is the same step the sheet allows marking (first incomplete)', () => {
  const p = prog('p', ['a', 'b', 'c'], ['a', 'c']);
  assert.equal(o.pickNextExercise([p]).stepId, p.steps.find((s) => !p.completedStepIds.includes(s.id)).id);
});

test('next exercise skips completed and zero-step programs; no next exercise for an empty list or all-complete list', () => {
  assert.equal(o.pickNextExercise([prog('a', ['a1'], ['a1'])]), null);
  assert.equal(o.pickNextExercise([]), null);
  assert.equal(o.pickNextExercise([prog('empty', [])]), null);
  assert.equal(o.pickNextExercise([prog('empty', []), prog('available', ['a1'])]).programId, 'available');
});

test('exercise counts and progress labels use correct Swedish singular, plural, and empty-state copy', () => {
  assert.equal(o.exerciseCountLabel(1), '1 övning');
  assert.equal(o.exerciseCountLabel(5), '5 övningar');
  assert.equal(o.exerciseProgressLabel(prog('one', ['a'], ['a'])), '1 av 1 övning klar');
  assert.equal(o.exerciseProgressLabel(prog('many', ['a', 'b'], ['a'])), '1 av 2 övningar klara');
  assert.equal(o.exerciseProgressLabel(prog('empty', [])), 'Inga övningar');
});

test('the editorial overview presents the next exercise, alternatives, and clear destinations', () => {
  assert.match(screen, /Nästa övning/);
  assert.match(screen, /Alla övningar/);
  assert.match(screen, /Min träning/);
  assert.match(screen, /currentAgeBreedMatch/);
  assert.match(screen, /Fortsätt träna/);
  assert.match(screen, /Prova något nytt/);
  assert.match(screen, /trainingHeroImageSource/);
  assert.match(screen, /trainingProgramImage\(program\)/);
  assert.match(screen, /trainingImageSources\[image\.key\]/);
  assert.match(screen, /overviewNextExercise = nextExercise\?\.kind === 'continue' \? nextExercise\s*: ageWeeks === null \? null : pickNextExercise\(ageMatchedPrograms\)/,
    'a new exercise requires a known age while an existing exercise stays reachable');
  assert.match(screen, /alternativePrograms = ageMatchedPrograms\.filter\(\(program\) => program\.id !== overviewProgram\?\.id\)/);
  assert.match(screen, /overviewStep\s*\? overviewProgram\?\.title/,
    'the short program name stays below the hero step title without a long instruction preview');
  assert.match(screen, /<Text style=\{styles\.editorialRecommendationDescription\}>\{program\.title\}<\/Text>/,
    'alternative rows show the program name and avoid a second paragraph of instruction copy');
  assert.match(screen, /training-hero-image/);
  assert.match(screen, /overviewProgram && overviewStep \? <MotionPressable testID="training-continue-card"/,
    'the photographic hero only appears when an exact exercise is available');
  assert.match(screen, /testID="training-overview-empty"/,
    'missing exercise uses a compact honest empty or retry state instead of a false continuation card');
  assert.match(screen, /overviewStep \? 'Inga fler rekommendationer'/,
    'an only available exercise stays in the hero without a contradictory empty claim');
  assert.match(screen, /training-recommendation-list/);
  assert.match(screen, /training-program-links/);
  assert.match(screen, /training-open-all/);
  assert.match(screen, /training-open-mine/);
  const heroIndex = screen.indexOf('testID="training-continue-card"');
  const shortcutsIndex = screen.indexOf('testID="training-program-links"');
  const pageTitleIndex = screen.indexOf('style={[styles.screenTitle, compactOverview');
  const continuationIndex = screen.indexOf('testID="training-recommended-view"');
  const recommendationIndex = screen.indexOf('Prova något nytt', continuationIndex);
  assert.ok(pageTitleIndex >= 0 && shortcutsIndex >= 0 && continuationIndex >= 0 && pageTitleIndex < continuationIndex && continuationIndex < heroIndex && heroIndex < shortcutsIndex && shortcutsIndex < recommendationIndex,
    'the next exercise comes first, with secondary destinations before recommendations');
  assert.match(screen, /accessibilityLabel=\{overviewAccessibilityLabel\}/,
    'hero action exposes the truthful status and confirmed progress');
  assert.match(screen, /overviewMustOpen \? setOpenProgramId\(overviewProgram\.id\) : setSelection\(\{ programId: overviewProgram\.id, stepId: overviewStep\.id \}\)/,
    'normal hero opens the exact step while paused or unresolved progress opens the training overview');
  assert.match(screen, /onPress=\{\(\) => setSelection\(\{ programId: program\.id, stepId: step\.id \}\)\}/,
    'alternative rows open their exact program version and next step');
  assert.match(screen, /selectedView === 'all' \? <View style=\{styles\.viewBody\} testID="training-all-view">/);
  assert.match(screen, /selectedView === 'mine' \? <View style=\{styles\.viewBody\} testID="training-mine-view">/);
  assert.match(screen, /Tillbaka till Träning/);
  assert.doesNotMatch(screen, /Standardbild|standardBadge/);
  assert.doesNotMatch(screen, /5 min|10 min|Grundträning|Socialisering/,
    'the workspace has no reviewed duration or topic metadata');
  assert.doesNotMatch(screen, /steg klara|steg markerade/, 'steps are called exercises in the interface');
  assert.match(screen, /Alla övningar/);
  assert.match(screen, /Mina program/);
  assert.match(screen, /label=\{journeyView\?\.journey && !journeyView\.canLogSession \? 'Visa övning' : repeat \? repeatLabel : 'Öva nu'\}/);
  assert.match(screen, /Nästa övning: \$\{step\.title\}/, 'the current action has an explicit accessible status');
  assert.match(screen, /Kommande övning: \$\{step\.title\}/, 'upcoming rows have an explicit accessible status');
  assert.match(screen, /Ni har gått igenom allt just nu/);
  assert.match(screen, /Inga övningar tillgängliga ännu/);
});

test('safety-critical behavior remains guarded: exercise page, ordered completion, reset and review text', () => {
  assert.doesNotMatch(screen, /<BottomSheet/);
  assert.match(screen, /if \(selectedProgram\) return <View testID="training-exercise-page"/);
  assert.match(screen, /disabled=\{Boolean\(busyStepKey\) \|\| nextStep\?\.id !== selectedStep\.id\}/, 'only the next step can be marked');
  assert.match(screen, /Börja med \{nextStep\?\.title\} innan du markerar den här övningen/);
  assert.match(screen, /<Dialog visible=\{Boolean\(resetTarget && resetTargetIsCurrent\)\}/, 'reset confirmation is only visible for the current program version');
  assert.match(screen, /onRequestClose=\{\(\) => setResetTarget\(null\)\} onConfirm=\{confirmReset\}/, 'close and confirm remain separate actions');
  assert.doesNotMatch(screen, /Granskningsdata|reviewStatus/);
  assert.match(screen, /if \(pending\.current \|\| busyStepKey/);
});

test('every program and exercise is reachable: overview opens a program, a program opens each exercise, sources stay available', () => {
  assert.match(screen, /onPress=\{\(\) => \{ setResetTarget\(null\); setOpenProgramId\(program\.id\); \}\}/);
  assert.match(screen, /<AppBar mode="Back" title=\{openProgram\.title\} disabled=\{programSaving\} onAction=\{\(\) => \{\s*if \(programSaving\) return;\s*setAwaitingProgressionRefresh\(null\);\s*setResetTarget\(null\);\s*setOpenProgramId\(null\);/);
  assert.match(screen, /accessibilityLabel=\{`Läs om \$\{openProgram\.title\} och dess källor`\}/);
  assert.equal(screen.match(/setSelection\(\{ programId: program\.id, stepId: step\.id \}\)/g)?.length, 3,
    'recommendation rows and upcoming rows open their exact exercise');
});

test('hero opens its exact next exercise and full list remains separately reachable', () => {
  assert.match(screen, /setSelection\(\{ programId: program\.id, stepId: step\.id \}\)/);
  assert.match(screen, /setSelectedView\('all'\)/);
  assert.match(screen, /overviewMustOpen \? setOpenProgramId\(overviewProgram\.id\) : setSelection\(\{ programId: overviewProgram\.id, stepId: overviewStep\.id \}\)/);
  assert.match(screen, /canContinueJourney = overviewJourneyView\?\.journey && overviewJourneyView\.activeStepId === overviewStep\?\.id/);
  assert.match(screen, /overviewActionLabel = overviewMustOpen \? 'Öppna träningen'[\s\S]*?opensExerciseOnly \? 'Öppna övning'[\s\S]*?canContinueJourney \? 'Fortsätt träna' : 'Börja träna'/);
});

test('progress is only reset from inside a program, behind the existing confirmation', () => {
  assert.equal(screen.match(/confirmLabel="Börja om"/g)?.length, 1);
  assert.match(screen, /completedCount\(openProgram\) > 0 \? <MotionPressable accessibilityRole="button" accessibilityLabel=\{`Börja om med \$\{openProgram\.title\}`\}/);
  assert.match(screen, /onPress=\{\(\) => openResetConfirmation\(openProgram\)\}/);
  assert.match(screen, /<Dialog visible=\{Boolean\(resetTarget && resetTargetIsCurrent\)\} title=\{resetTarget \? `Börja om med \$\{resetTarget\.program\.title\}\?` : 'Börja om\?'\}/);
  assert.match(screen, /confirmLabel="Börja om" confirmVariant="destructive" cancelLabel="Avbryt" compactActions/);
  assert.match(screen, /programResetFingerprint\(current\) !== target\.fingerprint/,
    'confirmation becomes stale if the selected program or its progress changes');
  assert.match(screen, /completedAtByStepId: program\.completedAtByStepId/,
    'unmarking and re-marking the same step invalidates a stale reset confirmation');
  assert.match(screen, /content_id: program\.content_id, version: program\.version/,
    'a replaced published version invalidates a stale reset confirmation');
  assert.match(screen, /onResetProgram\(target\.program\)/, 'public mode uses the existing program-scoped handler');
  assert.match(screen, /resetReviewTrainingProgram\(value, target\.program\.id\)/, 'review mode only changes local review progress');
  assert.match(screen, /if \(completedCount\(program\) === 0 \|\| busyStepKey \|\| resetFlight\.current\) return;/, 'empty/stale progress and an active reset cannot open another confirmation');
  assert.match(screen, /completedCount\(program\) \? exerciseProgressLabel\(program\) : ''/);
  assert.match(screen, /activity === 'complete' \? 'marked' : activity/, 'legacy activity marks never earn a milestone ribbon');
  assert.match(screen, /if \(program\.steps\.length === 0\) return ''/, 'a zero-step program does not show a misleading 0 of 0 progress label');
  const openProgramDetail = screen.slice(screen.indexOf('{openProgram ? <>'), screen.indexOf('</> : <>', screen.indexOf('{openProgram ? <>')));
  assert.doesNotMatch(openProgramDetail, /<Progress value=/, 'the detail view does not show a zero-step progress bar');
  assert.match(screen, /Övningarna visas här när de är färdiga/);
});
