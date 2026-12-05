import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFile } from 'node:fs/promises';

const resolution = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('.') && !/\.[a-z0-9]+$/i.test(specifier)) return nextResolve(`${specifier}.ts`, context);
    return nextResolve(specifier);
  },
});
const { dailyProgressRingFill } = await import('../src/features/home/daily-activity-model.ts');
resolution.deregister();

const screen = await readFile(new URL('../src/features/home/DailyProgressScreen.tsx', import.meta.url), 'utf8');

test('progress fill uses a monotonic, exact fraction through completion', () => {
  const cases = [[0, 5, 0], [1, 100, 0.01], [49, 100, 0.49], [50, 100, 0.5], [51, 100, 0.51], [99, 100, 0.99], [100, 100, 1]];
  let previous = 0;
  for (const [completed, total, fraction] of cases) {
    const fill = dailyProgressRingFill(completed, total);
    assert.equal(fill.fraction, fraction, `${completed}/${total} fraction`);
    assert.ok(fill.fraction >= previous, `${completed}/${total} cannot move backwards`);
    previous = fill.fraction;
  }
});

test('invalid progress inputs remain empty rather than producing NaN layout values', () => {
  for (const fill of [dailyProgressRingFill(0, 0), dailyProgressRingFill(2, -1), dailyProgressRingFill(Number.NaN, 5), dailyProgressRingFill(Number.POSITIVE_INFINITY, 5)]) {
    assert.deepEqual(fill, { fraction: 0 });
  }
});

test('compact bar and full list render from the same complete daily selector', () => {
  assert.match(screen, /const progress = selectDailyProgress\(activities, state\)/);
  assert.match(screen, /const readyWithActivities = progress\.coverage === 'complete'/);
  assert.match(screen, /complete: state === 'ready' && readyWithActivities/);
  assert.match(screen, /<ProgressBarSummary completed=\{progress\.completedCount\} total=\{progress\.totalCount\}/);
  assert.match(screen, /const activityRows = \[/);
  assert.match(screen, /completedActivities\.map\(renderActivity\)/);
  assert.match(screen, /remainingActivities\.map\(renderActivity\)/);
  assert.match(screen, /<View style=\{styles\.activityList\}>\s*\{activityRows\}/);
  assert.match(screen, /<Text key="completed-heading" testID="daily-progress-group-complete"[\s\S]*?Klart idag/);
  assert.match(screen, /key="remaining-heading" testID="daily-progress-group-remaining"[\s\S]*?Kvar idag/);
  assert.match(screen, /completedActivities\.length > 0[\s\S]*?Inget klart ännu\./);
  assert.doesNotMatch(screen, /sectionCount|Dagens aktiviteter<\/Text>/);
  assert.match(screen, /accessibilityLabel=\{`\$\{completed\} av \$\{total\} dagsuppgifter klara`\} accessibilityHint=\{`Dagens aktiviteter med \$\{dogName\}`\}/);
  assert.match(screen, /styles\.summaryCopy\} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants"/);
  assert.match(screen, /testID="daily-progress-summary-progress"/);
  assert.match(screen, /testID="daily-progress-bar-track"/);
  assert.match(screen, /testID="daily-progress-bar-fill"/);
  assert.match(screen, /width: fraction\.interpolate\(\{ inputRange: \[0, 1\], outputRange: \['0%', '100%'\] \}\)/);
  assert.match(screen, /trainingStatusShape=\{item\.kind === 'training' \? 'square' : undefined\}/);
  assert.doesNotMatch(screen, /daily-progress-ring-progress|<ProgressRing|ringPortrait/);
});

test('loading, unknown, partial, error and empty states never present a 0/0 bar', () => {
  assert.match(screen, /progress\.coverage === 'loading'/);
  assert.match(screen, /progress\.coverage === 'error'/);
  assert.match(screen, /progress\.coverage === 'unknown' \|\| progress\.coverage === 'partial'/);
  assert.match(screen, /progress\.coverage === 'empty'/);
  assert.match(screen, /progress\.coverage === 'complete'/);
  assert.match(screen, /Hantera dagens aktiviteter/);
  assert.doesNotMatch(screen, /0 av 0|0\/0/);
});

test('completion note is factual and appears only when every selected activity is complete', () => {
  assert.match(screen, /progress\.completedCount === progress\.totalCount \? <View testID="daily-progress-complete-note"/);
  assert.match(screen, /\{progress\.totalCount\} \{progress\.totalCount === 1 \? 'aktivitet markerad' : 'aktiviteter markerade'\} som klara idag\./);
  assert.doesNotMatch(screen, /tryggare|bättre|duktig|weeklyGoal|veckans mål/i);
});

test('activities retain their real action source and no completion time is made up', () => {
  assert.match(screen, /onToggle=\{routineDay && item\.routineItemId \? \(\) => \{[\s\S]*?onSetRoutineCompletion\(routineDay, item\.routineItemId!/);
  assert.match(screen, /onOpen=\{item\.kind === 'training' && item\.programId && item\.stepId/);
  assert.match(screen, /onOpenTrainingStep\(item\.programId!, item\.stepId!\)/);
  assert.doesNotMatch(screen, /completedAt|completed_at|Veckans mål|format\(.*time/i);
});

test('training returns to Progress after opening the exact selected step', async () => {
  const workspace = await readFile(new URL('../src/features/home/ProductWorkspace.tsx', import.meta.url), 'utf8');
  assert.match(workspace, /onOpenTrainingStep=\{\(programId, stepId\) => openHomeTrainingStep\(programId, stepId, 'progress'\)\}/);
  assert.match(workspace, /focus\.returnPage === 'progress' \? 'Tillbaka till Dagens framsteg'/);
});

test('ready progress summary uses a compact bar without a decorative portrait', () => {
  assert.match(screen, /summaryCard: \{ padding: tokens\.spacing\.md/);
  assert.match(screen, /progressTrack: \{ height: tokens\.size\.progress/);
  const readySummary = screen.slice(screen.indexOf('{readyWithActivities ?'), screen.indexOf("{progress.coverage === 'loading'"));
  assert.doesNotMatch(readySummary, /daily-progress-hero-puppy-terrier\.jpg/);
});
