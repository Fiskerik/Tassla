import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const workspace = await readFile(new URL('../src/features/home/ProductWorkspace.tsx', import.meta.url), 'utf8');
const dailyData = await readFile(new URL('../src/features/home/daily-activity-data.ts', import.meta.url), 'utf8');
const recovery = await readFile(new URL('../src/features/home/daily-activity-recovery.ts', import.meta.url), 'utf8');
const fixture = await readFile(new URL('../tools/visual-check/app.tsx', import.meta.url), 'utf8');

test('one-time routine creation uses the shared production create/scope/day orchestration in both UI entry points', () => {
  const start = workspace.indexOf('async function createRoutineForToday');
  const end = workspace.indexOf('function retryDailyMutation', start);
  assert.ok(start >= 0 && end > start, 'the shared create handler is present before retry handling');
  const handler = workspace.slice(start, end);
  assert.match(handler, /createRoutineAndSelectForToday\(/);
  assert.match(handler, /createRoutine: \(draft\) => runDailyMutation\(`create-routine:\$\{routine\.id\}`/);
  assert.match(handler, /selectRoutineDay: \(day, mutationId\) => runDailyMutation\(`select-routine:\$\{routine\.id\}`/);
  assert.match(handler, /dailyRoutineCreationScopeMatches\(capturedScope,[\s\S]*currentDailyOwnerScopeRef\.current,[\s\S]*currentSelectionKeyRef\.current,[\s\S]*dailyLifetime\.current/);
  assert.match(handler, /createdRoutineDaySelectionRecoveryCopy/);
  assert.match(dailyData, /template\?\.status !== 'saved' \|\| routine\.repeat_unit !== null \|\| !input\.dateKey/);
  assert.match(dailyData, /if \(!input\.isScopeCurrent\(\)\) return \{ template, daySelection: undefined, selection: 'scope-changed' \}/);
  assert.match(dailyData, /checklist_snapshot: template\.value\.checklist\.map/);
  assert.match(dailyData, /const mutationId = input\.createId\(\);[\s\S]*input\.selectRoutineDay\(day, mutationId\)/);
  assert.match(fixture, /createRoutineAndSelectForToday\(/, 'the browser journey runs the same tested create/scope/day sequence');
  assert.match(recovery, /recoveryCopy\?\.failedMessage[\s\S]*recoveryCopy\?\.unknownMessage/);
  assert.match(recovery, /pendingRetry: \{ ownerScope, \.\.\.origin, recoveryCopy/);
  assert.equal((workspace.match(/return createRoutineForToday\(input\);/g) ?? []).length, 2,
    'Home and Checklistor use the same create-and-start-today behavior');
});

const { firstDayRoutineItemId } = await import('../src/features/home/routine-first-day.ts');

const home = await readFile(new URL('../src/features/home/HomeScreen.tsx', import.meta.url), 'utf8');
const manager = await readFile(new URL('../src/features/home/DailyActivityManagerSheet.tsx', import.meta.url), 'utf8');
const activityItem = await readFile(new URL('../src/components/ui/DailyActivityItem.tsx', import.meta.url), 'utf8');

function routineActivity({ dogId = 'dog-a', dateKey = '2026-12-14', routineId = 'routine-a', itemId = 'item-a' } = {}) {
  return { id: itemId, label: 'Gå ut och rasta', routineItemId: itemId, kind: 'routine', completed: false,
    routineDay: { id: 'day-a', dog_id: dogId, date_key: dateKey, routine_id: routineId } };
}

test('first-day confirmation resolves only an activity read back for the captured scope and routine', () => {
  const intent = { dailyScopeKey: 'owner:dog-a:2026-12-14', dogId: 'dog-a', dateKey: '2026-12-14', submissionId: 'routine-a' };
  const current = { dailyScopeKey: intent.dailyScopeKey, dogId: intent.dogId, dateKey: intent.dateKey, activities: [routineActivity()] };
  assert.equal(firstDayRoutineItemId(intent, current), 'item-a');
  assert.equal(firstDayRoutineItemId(intent, { ...current, dailyScopeKey: 'owner:dog-a:2026-12-15' }), null);
  assert.equal(firstDayRoutineItemId(intent, { ...current, dogId: 'dog-b' }), null);
  assert.equal(firstDayRoutineItemId(intent, { ...current, dateKey: '2026-12-15' }), null);
  assert.equal(firstDayRoutineItemId(intent, { ...current, activities: [routineActivity({ routineId: 'other-routine' })] }), null);
  assert.equal(firstDayRoutineItemId(intent, { ...current, activities: [routineActivity({ dogId: 'dog-b' })] }), null);
  assert.equal(firstDayRoutineItemId(intent, { ...current, activities: [routineActivity({ dateKey: '2026-12-15' })] }), null);
});

test('Home starts the shortcut only from its loaded empty-day action and focuses its first checkbox after confirmation', () => {
  assert.match(home, /const emptyDay = !dailyFixture && dailyState === 'ready' && checklistCoverage === 'empty'/);
  assert.match(home, /onPress=\{\(\) => openManager\(null, true\)\}/);
  assert.match(home, /firstDayRoutineItemId\(intent, \{ dailyScopeKey, dogId: dog\.id, dateKey: dailyDateKey, activities: dailyActivities \}\)/);
  assert.match(home, /focusCheckbox=\{item\.routineItemId === firstDayFocusItemId/);
});

test('the shortcut intent is limited to one-day creates and never closes while a read is stale or editing is active', () => {
  assert.match(manager, /firstDayFlow && submittedDraft\.repeat\.repeat_unit === null/);
  assert.match(manager, /result\?\.status === 'saved'\) setConfirmedFirstDayIntent/);
  assert.match(manager, /dailyState === 'ready' && !dailyRefreshing && !dailyRefreshError && !activeDraft && !savingDraft && !unresolvedMutation/);
  assert.match(manager, /visible && confirmedFirstDayIntent/);
  assert.match(manager, /consumedFirstDaySubmission\.current === confirmedFirstDayIntent\.submissionId/);
  assert.match(manager, /consumedFirstDaySubmission\.current = confirmedFirstDayIntent\.submissionId/);
  assert.match(manager, /const quickAddToday = Boolean\(firstDaySubmissionId && activeDraft\?\.mode === 'create' && activeDraft\.repeat\.repeat_unit === null\)/);
  assert.match(manager, /label=\{quickAddToday \? 'Lägg till idag' : 'Spara rutin'\}/);
  assert.match(manager, /Bara idag/);
  assert.match(manager, /setConfirmedFirstDayIntent\(null\)/);
  assert.match(activityItem, /AccessibilityInfo\.setAccessibilityFocus\(handle\)/);
  assert.match(activityItem, /focusCheckbox/);
});
