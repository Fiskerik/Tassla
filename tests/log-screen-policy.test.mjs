import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const screen = readFileSync('src/features/puppy-log/LogScreen.tsx', 'utf8');
const workspace = readFileSync('src/features/home/ProductWorkspace.tsx', 'utf8');
const quickTile = readFileSync('src/components/ui/QuickLogTile.tsx', 'utf8');
const listRow = readFileSync('src/components/ui/ListRow.tsx', 'utf8');
const toast = readFileSync('src/components/ui/Toast.tsx', 'utf8');

test('quick log uses the approved page heading, date navigator, adaptive grid and more tile', () => {
  assert.match(screen, /<Text accessibilityRole="header" style=\{styles\.pageTitle\}>Logga<\/Text>/);
  assert.match(screen, /<View style=\{styles\.dateNavigator\}>/);
  assert.match(screen, /<View style=\{styles\.navigationRow\}>[\s\S]*?<\/View>\s*\{!loading && !loadError \? <>\s*\{dateNavigator\}/);
  assert.ok(screen.indexOf('{dateNavigator}') < screen.indexOf('<SectionHeader title={quickLogTitle} />'));
  assert.match(screen, /dateCalendarIconWrap: \{ width: tokens\.size\.iconMd, height: tokens\.size\.touchMin/);
  assert.match(screen, /dateLabelButton: \{[^}]*justifyContent: 'center', gap: tokens\.spacing\.md/);
  assert.match(screen, /accessibilityLabel="Visa föregående dag"/);
  assert.match(screen, /DEFAULT_QUICK_LOG_LAYOUT/);
  assert.match(screen, /windowWidth >= 375 && fontScale <= 1\.1 \? 4 : 2/);
  assert.match(screen, /if \(isHistoricalDate\) \{\s*setMoreVisible\(false\);\s*openManualEntry\(type\);\s*return;/);
  assert.match(screen, /setManualDraft\(\{ type, date: selectedDate/);
  assert.match(screen, /accessibilityLabel="Tillbaka till idag"[\s\S]*?setSelectedDate\(todayDate\)/);
  assert.match(screen, /layout\.primary/);
  assert.match(screen, /layout\.more/);
  assert.match(screen, /label="Olycka"|LOG_EVENT_LABELS/);
  assert.match(screen, /onLongPress=\{\(\) => \{ firstUseTip\.dismiss\(\); startLayoutEdit\(\); \}\}/);
  assert.match(screen, /accessibilityLabel="Fler loggtyper"/);
  assert.match(screen, /LayoutAnimation\.configureNext/);
  assert.doesNotMatch(screen, /<BottomSheet[^>]*title="Fler loggtyper"/);
  assert.match(screen, /title="Lägg till händelse"[\s\S]*?accessibilityLabel="Välj händelsetyp"/);
  assert.match(screen, /accessibilityLabel=\{isHistoricalDate \? `Lägg till händelse \$\{formatSelectedDate\(selectedDate, todayDate\)\}` : 'Lägg till händelse'\} accessibilityHint=\{isHistoricalDate \? 'Välj typ, tid och kontrollera datumet innan du sparar' : 'Välj typ, datum och tid'\}/);
  assert.match(screen, /parseLocalDateTime\(manualDraft\.date, manualDraft\.time\)/);
  assert.match(screen, /label="Fler typer"[\s\S]*?icon=\{/);
  assert.match(screen, /const stackActions = windowWidth < 360\b/);
  assert.match(screen, /styles\.actionsRow, stackActions && styles\.actionsStacked/);
  assert.match(quickTile, /icon\?: ReactNode/);
  assert.match(screen, /<QuickLogTile/);
  assert.match(screen, /<ListRow/);
});

test('quick log has truthful loading, empty, failure, mutation and confirmed undo states', () => {
  for (const copy of ['Loggen kunde inte hämtas.', 'Försök igen', 'Inga händelser den här dagen', 'Välj en händelse och ange tiden.', 'Välj ett snabbval eller lägg till en händelse.', 'Sparar…', 'Kunde inte spara']) {
    assert.ok(screen.includes(copy), `missing state copy: ${copy}`);
  }
  assert.match(screen, /mutation\?\.status === 'unsure'/);
  assert.match(screen, /mutation\?\.status === 'saved'/);
  assert.match(screen, /onUndo=\{mutation\?\.status === 'saved' && mutation\.kind === 'add'[\s\S]*?onUndo\?\.\(mutation\.id\)/);
  assert.match(workspace, /setQuickLogMutation\(toQuickLogMutationView\(mutation, 'saved'\)\)/);
  assert.match(workspace, /pendingLogMutation\.current = mutation/);
  assert.match(workspace, /const retryCheck = await checkInsertRetryOperation\(mutation\.operation, async \(id\) =>/);
});

test('delete snapshot replaces its source row and exits only after a token-matched saved result', () => {
  assert.match(screen, /events\.filter\(\(event\) => event\.id !== deleteSnapshot\.event\.id\), deleteSnapshot\.event/);
  assert.match(screen, /setDeleteSnapshot\(\{ token, event, phase: 'pending' \}\)/);
  assert.match(screen, /if \(saved === true\)[\s\S]*?phase: 'exiting'/);
  assert.match(screen, /if \(saved !== false && editingId === event\.id\) setEditingId\(null\)/);
  assert.match(screen, /current\?\.token === token \? null : current/);
  assert.match(screen, /accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none"/);
  assert.match(screen, /if \(reduceMotion\) \{ onFinished\(token\); return; \}/);
  assert.match(screen, /handledEntryMutationKey\.current === key/);
  assert.match(screen, /handledEntryMutationKey\.current = key/);
});

test('quick log hides sparse patterns and offers confirmation from both the editor and swipe action', () => {
  assert.match(screen, /summarizePottyPatterns\(events\)\.filter\(\(item\) => item\.count >= 2\)/);
  assert.match(screen, /onPress=\{deleting \? undefined : \(\) => \{ firstUseTip\.dismiss\(\); editorSubmitRef\.current = null; setEditorActionState\(\{ canSave: false, saving: false, dirty: false \}\); setEditingId\(event\.id\); setEditorMinimized\(false\); \}\}/);
  assert.match(screen, /<Button variant="icon" label="Radera" iconName="trash-outline"/);
  assert.match(screen, /const deleteDialog = deleteTarget \? <Dialog visible title="Radera loggpost\?"/);
  assert.match(screen, /<SwipeLogRow[\s\S]*?onDelete=\{\(\) => askToDelete\(event\)\}/);
  assert.match(screen, /onDelete && !disabled && !deleting && !editorRecovery/);
  assert.doesNotMatch(screen, /SPARAD|ActionFeedbackModal/);
});

test('Logg uses the same opt-in kiss icon in the editor and a two-level pattern summary', () => {
  assert.match(screen, /<ListRow key=\{`primary-\$\{type\}`\} category=\{type\} iconVariant="rev02-log"/);
  assert.match(screen, /<ListRow key=\{`more-\$\{type\}`\} category=\{type\} iconVariant="rev02-log"/);
  assert.match(screen, /<IconChip category=\{item\.type\} variant="rev02-log"\s*\/>/);
  assert.match(screen, /<IconChip category=\{type\} size="medium" variant="rev02-log"\s*\/>/);
  assert.match(screen, /<IconChip category=\{option\} size="medium" variant="rev02-log"\s*\/>/);
  assert.match(screen, /accessibilityLabel=\{`Logga \$\{LOG_EVENT_LABELS\[type\]\.toLocaleLowerCase\('sv-SE'\)\}\$\{isHistoricalDate \? ' i efterhand' : ''\}`\}/);
  assert.match(screen, /patternCategory: \{[^}]*textPrimary/);
  assert.match(screen, /patternCount: \{[^}]*typography\.caption/);
  assert.match(screen, /patternInterval: \{[^}]*textSecondary/);
  assert.match(screen, /item\.medianIntervalMinutes === null \? null : <Text style=\{styles\.patternInterval\}>Ungefär \{formatInterval/);
  assert.match(screen, /patternDivider: \{/);
  assert.match(screen, /accessibilityLabel=\{`Dina senaste mönster:/);
  assert.match(screen, /canEditHistoricalEvents = isHistoricalDate && dayReadComplete && selectedDateEvents\.length > 0 && Boolean\(onUpdate\) && !disabled/);
  assert.match(screen, /<Text accessibilityRole="header" style=\{styles\.historyTitle\}>Händelser<\/Text>[\s\S]*?canEditHistoricalEvents \? <Text style=\{styles\.historicalEditHelp\}>Öppna en händelse för att ändra datum\./);
});

test('legacy row editing and deletion remain reachable from workspace and preview', () => {
  assert.match(screen, /onPress=\{deleting \? undefined : \(\) => \{ firstUseTip\.dismiss\(\); editorSubmitRef\.current = null; setEditorActionState\(\{ canSave: false, saving: false, dirty: false \}\); setEditingId\(event\.id\); setEditorMinimized\(false\); \}\}/);
  assert.match(screen, /function LogEventEditor/);
  assert.match(screen, /onUpdate\?:/);
  assert.match(screen, /onDelete\?:/);
  assert.match(workspace, /onUpdate=\{updateEvent\} onDelete=\{\(id\) => deleteEvent\(id\)\}/);
  assert.match(screen, /LOG_ENTRY_TYPES\.map/);
  assert.match(screen, /<BottomSheet visible title="Ändra händelse" keyboardAware footer=\{/);
  assert.match(screen, /const closeEditor = useCallback\(\(\) => \{[\s\S]*?if \(editorActionState\.dirty\) \{ setDiscardEditorVisible\(true\); return; \}/);
  assert.match(screen, /\{discardEditorVisible \? <Dialog visible title="Lämna utan att spara\?"/);
  assert.match(screen, /DatePickerField/);
  assert.match(screen, /TimePickerField/);
  assert.match(screen, /Anteckning \(valfri\)/);
  assert.match(listRow, /const rowIconVariant = isLogTimeline \? 'rev02-log' : iconVariant/);
  assert.match(listRow, /<IconChip category=\{category\} variant=\{rowIconVariant\} accidentKinds=\{accidentKinds\} \/>/);
  assert.match(screen, /tryck för att ändra/);
});

test('pending mutations show once on their row, success toast expires, and partial paging offers retry', () => {
  assert.match(screen, /kind: 'add' \| 'update' \| 'delete' \| 'undo'/);
  assert.match(screen, /mutation\?\.kind === 'add' && mutation\.status === 'pending'/);
  assert.match(screen, /rowPending = mutation\?\.id === event\.id && mutation\.status === 'pending'/);
  assert.match(screen, /rowPending \? ', sparar' : ''/);
  assert.doesNotMatch(screen, /status === 'pending' && <Toast/);
  assert.match(screen, /onAutoDismiss=\{\(\) => setDismissedMutationKey\(successMutationKey\)\}/);
  assert.match(screen, /mutation\.mutationId/);
  assert.match(workspace, /current\.kind !== 'add' \|\| current\.id !== id/);
  assert.match(screen, /<Toast visible=\{loadMoreError\} tone="error" message="Äldre poster kunde inte hämtas" onRetry=\{onLoadMore \? \(\) => \{ firstUseTip\.dismiss\(\); return onLoadMore\(\); \} : undefined\}/);
  assert.match(workspace, /logLifetime\.current !== lifetime/);
  assert.match(toast, /withCancel: \{ flexDirection: 'column'/);
  assert.match(toast, /tone: 'uncertain'; onRetry: \(\) => void/);
});

test('duplicate dialog uses the approved full copy', () => {
  assert.match(screen, /title="Du har redan loggat det här\. Lägga till ändå\?"/);
});

test('quick add labels, rapid-tap guard, retry propagation and Swedish decimal format stay explicit', () => {
  assert.equal((screen.match(/accessibilityLabel=\{`Logga \$\{LOG_EVENT_LABELS\[type\]\.toLocaleLowerCase\('sv-SE'\)\}\$\{isHistoricalDate \? ' i efterhand' : ''\}`\}/g) ?? []).length, 1);
  assert.match(screen, /const lastSubmitAt = useRef<number \| null>\(null\)/);
  assert.match(screen, /lastSubmitAt\.current = timestamp/);
  assert.match(workspace, /onRetry=\{retryLogMutation\}/);
  assert.match(workspace, /const logLifetime = useRef\(''\)/);
  assert.match(workspace, /const isCurrent = \(\) => isLogMutationLifetimeCurrent\(lifetime, logLifetime\.current, mounted\.current\)/);
  assert.match(screen, /label="Avbryt"[\s\S]*?disabled=\{accidentDraft\.submitting\}/);
  assert.match(screen, /DatePickerField label="Datum" disabled=\{disabled\}/);
  assert.match(screen, /TimePickerField label="Tid" disabled=\{disabled\}/);
  assert.match(workspace, /setQuickLogMutation\(toQuickLogMutationView\(mutation, 'pending'\)\);[\s\S]*?checkInsertRetryOperation/);
  assert.match(workspace, /finishLogMutationFlight\(logMutationFlight\.current, flightToken\)/);
  assert.match(screen, /toLocaleString\('sv-SE'\)/);
});


test('the editor owns its dialogs and the timeline reuses the same confirmation outside the editor', () => {
  const editor = screen.slice(screen.indexOf('{editingEvent && !editorMinimized'), screen.indexOf('{editorRecovery && mutation'));
  assert.match(editor, /\{deleteDialog\}[\s\S]*?<\/BottomSheet> : deleteDialog\}/);
  assert.match(editor, /\{discardEditorVisible \? <Dialog visible title="Lämna utan att spara\?"/);
  assert.match(screen, /onRequestClose=\{\(\) => setDeleteTarget\(null\)\} onConfirm=\{confirmDelete\}/);
  assert.match(editor, /onRequestClose=\{\(\) => setDiscardEditorVisible\(false\)\} onConfirm=\{discardEditor\}/);
  assert.match(editor, /<LogEventEditor key=\{editingEvent.id\}/);
});

test('quick layout and history sort are accessible without changing log data', () => {
  assert.match(screen, /accessibilityLabel="Anpassa snabbval"[\s\S]*?startLayoutEdit\(\)/);
  assert.match(screen, /newestFirst \? \[\.\.\.timelineItems\]\.reverse\(\) : timelineItems/);
  assert.match(screen, /setRevealedId\(null\); setNewestFirst/);
  assert.match(screen, /<ScreenTransition testID="log-day-transition" transitionKey=\{timelineTransitionKey\}/);
  const insights = readFileSync('src/features/puppy-log/InsightsScreen.tsx', 'utf8');
  assert.match(insights, /!eventFilter && totals && data.days.length > 0/);
  assert.match(insights, /if \(next && next !== 'all'\) setChart\(next\)/);
  assert.match(insights, /selectEventFilter\('all'\)/);
  assert.match(insights, /<IconChip category=\{event.type\} .*accidentKinds=\{event.accidentKinds\}/);
});
