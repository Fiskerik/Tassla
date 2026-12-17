import { MotionPressable, ScreenTransition, useReducedMotion } from '../../components/ui/Motion';
import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as ExpoCrypto from 'expo-crypto';
import { ActivityIndicator, Animated, Easing, LayoutAnimation, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { BottomSheet, Button, Card, CheckboxCard, Dialog, FirstUseTip, HorizontalGestureRegion, IconChip, ListRow, QuickLogTile, SectionHeader, Skeleton, Toast, useFirstUseTip } from '../../components/ui';
import { DatePickerField, MessageCard, TimePickerField } from '../../components/AppPrimitives';
import { tokens } from '../../theme/tokens';
import { editorial } from '../../theme/editorial';
import { TasslaIcon } from '../../components/ui/TasslaIcon';
import { localDate } from '../onboarding/dog';
import { canonicalAccidentKinds, decideQuickLogPress, hasRecentCategoryLog, isCanonicalAccidentKinds, localDateTimeParts, LOG_ENTRY_TYPES, LOG_EVENT_LABELS, parseLocalDateTime, summarizePottyPatterns, type AccidentKind, type AccidentLogIntent, type LogEvent, type LogEventAddIntent, type LogEventChanges, type LogEventType } from './log-model';
import { loadQuickLogLayout, saveQuickLogLayout } from './quick-log-layout-storage';
import { DEFAULT_QUICK_LOG_LAYOUT, moveQuickLogType, type QuickLogLayout, type QuickLogLayoutType } from './quick-log-layout';
import { LogDateCalendar } from './LogDateCalendar';
import { SwipeLogRow } from './SwipeLogRow';
import { localMonthKey } from './log-calendar-model';
import { InsightsScreen, type InsightsLoadState } from './InsightsScreen';
import type { InsightsPeriod } from './insights-model';
import type { DogEventCursor } from '../../data/workspace-data';
import { resolveLogEventFocus, type LogEventFocus } from './log-event-focus';

export type QuickLogMutationView = { kind: 'add' | 'update' | 'delete' | 'undo'; mutationId: string; id: string; type: LogEventType; occurredAt: string; accidentKinds?: readonly AccidentKind[] | null; status: 'pending' | 'failed' | 'unsure' | 'saved' };
export type LogEventEditorDraft = { type: LogEventType; accidentKinds: AccidentKind[]; preserveLegacyUnknownAccident: boolean; date: string; time: string; note: string };
export type LogEditorRecovery = { eventId: string; draft: LogEventEditorDraft };
type EditorActionState = { canSave: boolean; saving: boolean; dirty: boolean };

export function LogScreen({ events, onAdd, onUpdate, onDelete, mode = 'preview', layoutOwnerId, scopeKey = layoutOwnerId, persistLayout = true, busy = false, loading = false, refreshing = false, loadError = false, refreshError = false, onReload, mutation, editorRecovery, onEditorRecoveryChange, onActiveEditorChange, initialEventFocus, onEventFocusConsumed, loadMoreError = false, onRetry, onCancel, onUndo, hasMore = false, loadingMore = false, loadedThrough = null, onLoadMore, calendarMarkerMonth = '', calendarMarkers = [], calendarStatus = 'ready', onLoadCalendarMonth, onCancelCalendarRead, view = 'today', onViewChange, profileOrigin = false, onReturnToProfile, insightsPeriod = 'week', onInsightsPeriodChange, insightsState, onRefreshInsights, dogName = 'hunden' }: {
  events: readonly LogEvent[];
  onAdd: (type: LogEventType, intent?: LogEventAddIntent) => boolean | void;
  onUpdate?: (id: string, changes: LogEventChanges) => boolean | Promise<boolean>;
  onDelete?: (id: string) => boolean | void | Promise<boolean | void>;
  mode?: 'preview' | 'cloud';
  layoutOwnerId?: string;
  scopeKey?: string;
  persistLayout?: boolean;
  busy?: boolean;
  loading?: boolean;
  refreshing?: boolean;
  loadError?: boolean;
  refreshError?: boolean;
  onReload?: () => void;
  mutation?: QuickLogMutationView | null;
  editorRecovery?: LogEditorRecovery | null;
  onEditorRecoveryChange?: (recovery: LogEditorRecovery | null) => void;
  onActiveEditorChange?: (id: string | null) => void;
  initialEventFocus?: LogEventFocus | null;
  onEventFocusConsumed?: (requestId: number) => void;
  loadMoreError?: boolean;
  onRetry?: () => boolean | void | Promise<boolean | void>;
  onCancel?: () => void;
  onUndo?: (id: string) => void;
  hasMore?: boolean;
  loadingMore?: boolean;
  loadedThrough?: DogEventCursor | null;
  onLoadMore?: () => void;
  calendarMarkerMonth?: string;
  calendarMarkers?: readonly string[];
  calendarStatus?: 'loading' | 'ready' | 'error';
  onLoadCalendarMonth?: (month: string) => void;
  onCancelCalendarRead?: () => void;
  view?: 'today' | 'overview';
  onViewChange?: (view: 'today' | 'overview', options?: { preserveEventId?: string }) => void;
  profileOrigin?: boolean;
  onReturnToProfile?: () => void;
  insightsPeriod?: InsightsPeriod;
  onInsightsPeriodChange?: (period: InsightsPeriod) => void;
  insightsState?: InsightsLoadState;
  onRefreshInsights?: () => void;
  dogName?: string;
}) {
  const { width: windowWidth, fontScale } = useWindowDimensions();
  const stackActions = windowWidth < 360 || fontScale >= 1.25;
  const [moreVisible, setMoreVisible] = useState(false);
  const [addEventVisible, setAddEventVisible] = useState(false);
  const [manualDraft, setManualDraft] = useState<{ type: LogEventType; date: string; time: string; accidentKinds: AccidentKind[]; error: string } | null>(null);
  const manualSubmitLocked = useRef(false);
  const reduceMotion = useReducedMotion();
  const [duplicate, setDuplicate] = useState<{ type: LogEventType; timestamp: number; accidentIntent?: AccidentLogIntent } | null>(null);
  const [accidentDraft, setAccidentDraft] = useState<{ kinds: AccidentKind[]; error: string; submitting: boolean } | null>(null);
  const accidentSubmitLocked = useRef(false);
  const lastSubmitAt = useRef<number | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editorMinimized, setEditorMinimized] = useState(false);
  const [discardEditorVisible, setDiscardEditorVisible] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<LogEvent | null>(null);
  const [revealedId, setRevealedId] = useState<string | null>(null);
  const [editorActionState, setEditorActionState] = useState<EditorActionState>({ canSave: false, saving: false, dirty: false });
  const editorSubmitRef = useRef<(() => Promise<void>) | null>(null);
  const updateEditorActionState = useCallback((state: EditorActionState) => {
    setEditorActionState((current) => current.canSave === state.canSave && current.saving === state.saving && current.dirty === state.dirty ? current : state);
  }, []);
  const [dismissedMutationKey, setDismissedMutationKey] = useState<string | null>(null);
  const [layout, setLayout] = useState<QuickLogLayout>(DEFAULT_QUICK_LOG_LAYOUT);
  const [layoutEditing, setLayoutEditing] = useState(false);
  const [newestFirst, setNewestFirst] = useState(false);
  const [layoutError, setLayoutError] = useState(false);
  const [selectedDate, setSelectedDate] = useState(() => localDate());
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => localDate().slice(0, 7));
  const refreshedCalendarMutation = useRef('');
  const [deleteSnapshot, setDeleteSnapshot] = useState<{ token: number; event: LogEvent; phase: 'pending' | 'exiting' } | null>(null);
  const deleteToken = useRef(0);
  const [entryAnimationTarget, setEntryAnimationTarget] = useState<{ eventId: string; key: string } | null>(null);
  const [consumedEntryAnimationKey, setConsumedEntryAnimationKey] = useState<string | null>(null);
  const firstUseTip = useFirstUseTip(layoutOwnerId, 'log', mode === 'cloud' && !loading && !loadError);
  const handledEntryMutationKey = useRef(mutation?.kind === 'add' && mutation.status === 'saved' ? `${mutation.kind}:${mutation.mutationId}` : '');
  const displayedEvents = useMemo(() => {
    if (!deleteSnapshot) return events;
    return [...events.filter((event) => event.id !== deleteSnapshot.event.id), deleteSnapshot.event];
  }, [deleteSnapshot, events]);
  const todayDate = localDate();
  const selectedDateEvents = useMemo(() => displayedEvents
    .filter((event) => localDateTimeParts(event.occurredAt).date === selectedDate)
    .sort((a, b) => Date.parse(a.occurredAt) - Date.parse(b.occurredAt) || a.id.localeCompare(b.id)), [displayedEvents, selectedDate]);
  const oldestLoadedDate = loadedThrough && Number.isFinite(Date.parse(loadedThrough.occurredAt)) ? localDateTimeParts(loadedThrough.occurredAt).date : null;
  const hasOlderDateBoundary = oldestLoadedDate !== null && oldestLoadedDate < selectedDate;
  const dayReadComplete = !hasMore || hasOlderDateBoundary;
  const pendingAdd = mutation?.kind === 'add' && mutation.status === 'pending'
    && localDateTimeParts(mutation.occurredAt).date === selectedDate
    && !displayedEvents.some((event) => event.id === mutation.id)
    ? mutation : null;
  const timelineItems = useMemo(() => [
    ...selectedDateEvents.map((event) => ({ kind: 'event' as const, event, occurredAt: event.occurredAt })),
    ...(pendingAdd ? [{ kind: 'pending' as const, event: pendingAdd, occurredAt: pendingAdd.occurredAt }] : []),
  ].sort((a, b) => Date.parse(a.occurredAt) - Date.parse(b.occurredAt) || a.event.id.localeCompare(b.event.id)), [pendingAdd, selectedDateEvents]);
  const timelineTransitionKey = `${selectedDate}:${newestFirst}`;
  const orderedItems = useMemo(() => newestFirst ? [...timelineItems].reverse() : timelineItems, [newestFirst, timelineItems]);
  const autoLoadAnchor = useRef('');
  const needsDatePage = hasMore && !hasOlderDateBoundary && !loadMoreError && !loadError && !loading;
  const patterns = useMemo(() => summarizePottyPatterns(events).filter((item) => item.count >= 2), [events]);
  const editingEvent = events.find((event) => event.id === editingId) ?? null;
  const handledFocus = useRef<number | null>(null);
  const [focusMessage, setFocusMessage] = useState('');
  const previousScopeKey = useRef(scopeKey);
  if (revealedId && (busy || editingId || view !== 'today' || !selectedDateEvents.some((event) => event.id === revealedId))) {
    setRevealedId(null);
  }
  useEffect(() => {
    if (previousScopeKey.current === scopeKey) return;
    previousScopeKey.current = scopeKey;
    setSelectedDate(localDate());
    setNewestFirst(false);
    setCalendarMonth(localDate().slice(0, 7));
    setCalendarOpen(false);
    setAddEventVisible(false);
    setManualDraft(null);
    setMoreVisible(false);
    setDuplicate(null);
    setAccidentDraft(null);
    setRevealedId(null);
    setDeleteTarget(null);
    setDeleteSnapshot(null);
    deleteToken.current += 1;
  }, [scopeKey]);
  useEffect(() => {
    const decision = resolveLogEventFocus(initialEventFocus, handledFocus.current, events,
      Boolean(busy || editingId || editorRecovery || (mutation && mutation.status !== 'saved')));
    if (!initialEventFocus || decision.kind === 'ignored') return;
    handledFocus.current = initialEventFocus.requestId;
    if (decision.kind === 'blocked') {
      setFocusMessage(editorRecovery || mutation?.status === 'failed' || mutation?.status === 'unsure'
        ? '' : 'Avsluta eller kontrollera din pågående ändring först.');
    } else if (decision.kind === 'missing') {
      setFocusMessage('Händelsen kunde inte öppnas just nu.');
    } else {
      setFocusMessage('');
      editorSubmitRef.current = null;
      setEditorActionState({ canSave: false, saving: false, dirty: false });
      setSelectedDate(localDateTimeParts(decision.event.occurredAt).date);
      setEditingId(decision.event.id);
      setEditorMinimized(false);
    }
    onEventFocusConsumed?.(initialEventFocus.requestId);
  }, [initialEventFocus, events, busy, editingId, editorRecovery, mutation, onEventFocusConsumed]);
  useEffect(() => {
    onActiveEditorChange?.(editingId);
    return () => onActiveEditorChange?.(null);
  }, [editingId, onActiveEditorChange]);
  const editLocked = busy || Boolean(editingEvent && mutation?.id === editingEvent.id && mutation.status !== 'saved');
  const recoveryForEditor = editorRecovery?.eventId === editingId ? editorRecovery : null;
  const unresolvedEditorMutation = Boolean(recoveryForEditor && mutation?.id === recoveryForEditor.eventId && (mutation.status === 'pending' || mutation.status === 'unsure'));
  const closeEditor = useCallback(() => {
    if (!editingEvent || editorActionState.saving) return;
    if (unresolvedEditorMutation) { setEditorMinimized(true); return; }
    if (busy) return;
    if (editorActionState.dirty) { setDiscardEditorVisible(true); return; }
    setEditingId(null);
    setEditorMinimized(false);
    onEditorRecoveryChange?.(null);
  }, [busy, editingEvent, editorActionState.dirty, editorActionState.saving, onEditorRecoveryChange, unresolvedEditorMutation]);
  const discardEditor = useCallback(() => {
    setDiscardEditorVisible(false);
    setEditingId(null);
    setEditorMinimized(false);
    onEditorRecoveryChange?.(null);
  }, [onEditorRecoveryChange]);
  const saveEditorDraft = useCallback((draft: LogEventEditorDraft) => {
    if (editingEvent) onEditorRecoveryChange?.({ eventId: editingEvent.id, draft });
  }, [editingEvent, onEditorRecoveryChange]);
  const onDeleteAnimationEnd = useCallback((token: number) => {
    setDeleteSnapshot((current) => current?.token === token ? null : current);
  }, []);
  const consumeEntryAnimation = useCallback((key: string) => {
    setConsumedEntryAnimationKey(key);
  }, []);

  const closeCalendar = useCallback(() => {
    setCalendarOpen(false);
    onCancelCalendarRead?.();
  }, [onCancelCalendarRead]);

  useEffect(() => {
    const mutationKey = mutation?.status === 'saved' ? `${mutation.kind}:${mutation.mutationId}` : '';
    if (!calendarOpen || !mutationKey || refreshedCalendarMutation.current === mutationKey) return;
    refreshedCalendarMutation.current = mutationKey;
    onLoadCalendarMonth?.(calendarMonth);
  }, [calendarMonth, calendarOpen, mutation?.kind, mutation?.mutationId, mutation?.status, onLoadCalendarMonth]);

  useEffect(() => () => onCancelCalendarRead?.(), [onCancelCalendarRead]);

  useEffect(() => {
    const isConfirmedAdd = mutation?.kind === 'add' && mutation.status === 'saved' && events.some((event) => event.id === mutation.id);
    if (!isConfirmedAdd) return;
    const key = `${mutation.kind}:${mutation.mutationId}`;
    if (handledEntryMutationKey.current === key) return;
    handledEntryMutationKey.current = key;
    setEntryAnimationTarget({ eventId: mutation.id, key });
    setConsumedEntryAnimationKey(null);
  }, [events, mutation]);

  useEffect(() => {
    if (!persistLayout) return;
    let active = true;
    void loadQuickLogLayout(layoutOwnerId).then((saved) => {
      if (active) setLayout(saved);
    }).catch(() => undefined);
    return () => { active = false; };
  }, [layoutOwnerId, persistLayout]);

  useEffect(() => {
    if (view !== 'today' || !needsDatePage || loadingMore || !onLoadMore) {
      if (!loadingMore) autoLoadAnchor.current = '';
      return;
    }
    const anchor = `${selectedDate}:${loadedThrough?.occurredAt ?? 'empty'}:${loadedThrough?.id ?? 'empty'}`;
    if (autoLoadAnchor.current === anchor) return;
    autoLoadAnchor.current = anchor;
    onLoadMore();
  }, [loadingMore, loadError, loadMoreError, needsDatePage, onLoadMore, loadedThrough, selectedDate, view]);

  function selectType(type: LogEventType, timestamp: number, force = false) {
    if (disabled) return;
    if (isHistoricalDate) {
      setMoreVisible(false);
      openManualEntry(type);
      return;
    }
    setAddEventVisible(false);
    if (type === 'accident') {
      accidentSubmitLocked.current = false;
      setAccidentDraft({ kinds: ['pee'], error: '', submitting: false });
      setMoreVisible(false);
      return;
    }
    const recentDuplicate = hasRecentCategoryLog(events, type);
    const decision = decideQuickLogPress({
      blocked: busy || Boolean(mutation && mutation.status !== 'saved'),
      force,
      lastSubmitAt: lastSubmitAt.current,
      timestamp,
      recentDuplicate,
    });
    if (decision === 'blocked') return;
    if (decision === 'confirm-duplicate') {
      setDuplicate({ type, timestamp });
      setMoreVisible(false);
      return;
    }
    lastSubmitAt.current = timestamp;
    setDuplicate(null);
    setMoreVisible(false);
    firstUseTip.dismiss();
    onAdd(type);
  }

  function openManualEntry(type: LogEventType) {
    setAddEventVisible(false);
    manualSubmitLocked.current = false;
    const now = new Date();
    setManualDraft({ type, date: selectedDate, time: localDateTimeParts(now.toISOString()).time, accidentKinds: ['pee'], error: '' });
  }

  function saveManualEntry() {
    if (!manualDraft || disabled || manualSubmitLocked.current) return;
    const occurredAt = parseLocalDateTime(manualDraft.date, manualDraft.time);
    if (!occurredAt) {
      setManualDraft((current) => current ? { ...current, error: 'Välj ett giltigt datum och en tid som inte ligger framåt.' } : null);
      return;
    }
    if (manualDraft.type === 'accident' && !isCanonicalAccidentKinds(canonicalAccidentKinds(manualDraft.accidentKinds))) {
      setManualDraft((current) => current ? { ...current, error: 'Välj Kiss, Bajs eller båda.' } : null);
      return;
    }
    manualSubmitLocked.current = true;
    const accidentKinds = manualDraft.type === 'accident' ? canonicalAccidentKinds(manualDraft.accidentKinds) : undefined;
    const intent: LogEventAddIntent = { id: ExpoCrypto.randomUUID(), occurredAt, ...(accidentKinds ? { accidentKinds } : {}) };
    const accepted = onAdd(manualDraft.type, intent);
    if (accepted === false) {
      manualSubmitLocked.current = false;
      setManualDraft((current) => current ? { ...current, error: 'Händelsen kunde inte startas. Försök igen.' } : null);
      return;
    }
    setSelectedDate(manualDraft.date);
    setCalendarMonth(manualDraft.date.slice(0, 7));
    onLoadCalendarMonth?.(manualDraft.date.slice(0, 7));
    setManualDraft(null);
    firstUseTip.dismiss();
  }

  function toggleManualAccidentKind(kind: AccidentKind, checked: boolean) {
    setManualDraft((current) => {
      if (!current || current.type !== 'accident') return current;
      const kinds = checked
        ? [...current.accidentKinds, kind]
        : current.accidentKinds.filter((item) => item !== kind);
      return { ...current, accidentKinds: canonicalAccidentKinds(kinds), error: '' };
    });
  }

  function closeAccidentSelector() {
    if (accidentDraft?.submitting && duplicate?.accidentIntent) {
      accidentSubmitLocked.current = false;
      setAccidentDraft((current) => current ? { ...current, submitting: false } : null);
      setDuplicate(null);
      return;
    }
    if (accidentDraft?.submitting) return;
    accidentSubmitLocked.current = false;
    setAccidentDraft(null);
  }

  function submitAccidentIntent(intent: AccidentLogIntent, timestamp: number) {
    lastSubmitAt.current = timestamp;
    setDuplicate(null);
    setAccidentDraft(null);
    if (selectedDate !== todayDate) setSelectedDate(todayDate);
    firstUseTip.dismiss();
    onAdd('accident', intent);
  }

  function submitAccidentDraft() {
    if (!accidentDraft || disabled || accidentSubmitLocked.current) return;
    const accidentKinds = canonicalAccidentKinds(accidentDraft.kinds);
    if (!isCanonicalAccidentKinds(accidentKinds)) {
      setAccidentDraft((current) => current ? { ...current, error: 'Välj minst Kiss eller Bajs för att spara olyckan.' } : null);
      return;
    }
    accidentSubmitLocked.current = true;
    const occurredAt = new Date().toISOString();
    const intent: AccidentLogIntent = { id: ExpoCrypto.randomUUID(), occurredAt, accidentKinds };
    const timestamp = Date.parse(occurredAt);
    const decision = decideQuickLogPress({
      blocked: Boolean(mutation && mutation.status !== 'saved'),
      force: false,
      lastSubmitAt: lastSubmitAt.current,
      timestamp,
      recentDuplicate: hasRecentCategoryLog(events, 'accident', timestamp),
    });
    if (decision === 'blocked') {
      accidentSubmitLocked.current = false;
      return;
    }
    if (decision === 'confirm-duplicate') {
      setAccidentDraft((current) => current ? { ...current, submitting: true } : null);
      setDuplicate({ type: 'accident', timestamp, accidentIntent: intent });
      return;
    }
    submitAccidentIntent(intent, timestamp);
  }

  function toggleAccidentKind(kind: AccidentKind, checked: boolean) {
    setAccidentDraft((current) => {
      if (!current || current.submitting) return current;
      const kinds = canonicalAccidentKinds(checked
        ? [...current.kinds, kind]
        : current.kinds.filter((value) => value !== kind));
      return { ...current, kinds, error: kinds.length > 0 ? '' : 'Välj minst Kiss eller Bajs för att spara olyckan.' };
    });
  }

  function toggleMore() {
    if (!reduceMotion) LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setMoreVisible((visible) => !visible);
  }

  function startLayoutEdit() {
    if (busy || Boolean(mutation && mutation.status !== 'saved')) return;
    setLayoutEditing(true);
    setMoreVisible(false);
  }

  function moveLayoutType(type: QuickLogLayoutType, destination: 'primary' | 'more') {
    const next = moveQuickLogType(layout, type, destination);
    setLayout(next);
    setLayoutError(false);
    if (!persistLayout) return;
    void saveQuickLogLayout(next, layoutOwnerId).catch(() => setLayoutError(true));
  }

  const disabled = busy || Boolean(mutation && mutation.status !== 'saved');
  const isHistoricalDate = selectedDate !== todayDate;
  const canEditHistoricalEvents = isHistoricalDate && dayReadComplete && selectedDateEvents.length > 0 && Boolean(onUpdate) && !disabled;
  const quickColumns = windowWidth >= 375 && fontScale <= 1.1 ? 4 : 2;
  const quickLogTitle = isHistoricalDate ? 'Logga i efterhand' : 'Snabblogga idag';
  const dateNavigator = <View style={styles.dateNavigator}>
    <MotionPressable accessibilityRole="button" accessibilityLabel="Visa föregående dag" onPress={() => setSelectedDate((date) => shiftLocalDate(date, -1))} style={({ pressed }) => [styles.dateButton, pressed && styles.datePressed]}>
      <Ionicons name="chevron-back" size={tokens.size.iconMd} color={editorial.colors.ink} />
    </MotionPressable>
    <MotionPressable accessibilityRole="button" accessibilityLabel={`Valt datum ${formatSelectedDate(selectedDate, todayDate)}. Öppna kalender`} accessibilityHint="Välj en dag och se vilka dagar som har loggar" onPress={() => {
      const month = localMonthKey(new Date(`${selectedDate}T12:00:00`));
      setCalendarMonth(month);
      setCalendarOpen(true);
      onLoadCalendarMonth?.(month);
    }} style={styles.dateLabelButton}>
      <Text testID="log-selected-date" accessibilityLiveRegion="polite" style={styles.selectedDate}>{formatSelectedDate(selectedDate, todayDate)}</Text>
      <View testID="log-calendar-date-icon" pointerEvents="none" style={styles.dateCalendarIconWrap}>
        <Ionicons testID="log-calendar-date-glyph" name="calendar-outline" size={tokens.size.iconSm} color={tokens.colors.textSecondary} />
      </View>
    </MotionPressable>
    <MotionPressable accessibilityRole="button" accessibilityLabel="Visa nästa dag" accessibilityState={{ disabled: selectedDate >= todayDate }} disabled={selectedDate >= todayDate} onPress={() => setSelectedDate((date) => shiftLocalDate(date, 1))} style={({ pressed }) => [styles.dateButton, pressed && styles.datePressed]}>
      <Ionicons name="chevron-forward" size={tokens.size.iconMd} color={editorial.colors.ink} style={selectedDate >= todayDate && styles.dateUnavailable} />
    </MotionPressable>
  </View>;
  const renderQuickTile = (type: QuickLogLayoutType) => <QuickLogTile
    key={type}
    variant="rev02-log"
    label={LOG_EVENT_LABELS[type]}
    accessibilityLabel={`Logga ${LOG_EVENT_LABELS[type].toLocaleLowerCase('sv-SE')}${isHistoricalDate ? ' i efterhand' : ''}`}
    accessibilityHint="Håll inne för att ändra vilka snabbval som visas först"
    category={type}
    iconAbove={quickColumns === 4}
    compact
    disabled={disabled}
    onLongPress={() => { firstUseTip.dismiss(); startLayoutEdit(); }}
    onPress={(event) => { firstUseTip.dismiss(); selectType(type, event.nativeEvent.timestamp); }}
  />;
  function renderRows(types: readonly QuickLogLayoutType[]) {
    const rows = [];
    for (let offset = 0; offset < types.length; offset += quickColumns) {
      const row = types.slice(offset, offset + quickColumns);
      rows.push(<View key={row[0]} style={styles.gridRow}>
        {row.map(renderQuickTile)}
        {Array.from({ length: quickColumns - row.length }, (_, slot) => <View key={slot} style={styles.emptySlot} />)}
      </View>);
    }
    return rows;
  }

  function saveEdit(event: LogEvent, changes: LogEventChanges): boolean | Promise<boolean> {
    return onUpdate?.(event.id, changes) ?? false;
  }

  async function retryMutation() {
    const saved = await onRetry?.();
    if (saved && mutation && mutation.kind !== 'add' && mutation.kind !== 'undo') {
      setEditingId(null);
      setEditorMinimized(false);
      onEditorRecoveryChange?.(null);
    }
  }

  function askToDelete(event: LogEvent) {
    setRevealedId(null);
    setDeleteTarget(event);
  }

  function confirmDelete() {
    const event = deleteTarget;
    setDeleteTarget(null);
    if (!event || !onDelete || disabled || !events.some((item) => item.id === event.id && item.dogId === event.dogId)) return;
    const token = ++deleteToken.current;
    setDeleteSnapshot({ token, event, phase: 'pending' });
    void Promise.resolve(onDelete(event.id)).then((saved) => {
      if (deleteToken.current !== token) return;
      if (saved === true) {
        setDeleteSnapshot((current) => current?.token === token ? { ...current, phase: 'exiting' } : current);
        if (editingId === event.id) {
          setEditingId(null);
          setEditorMinimized(false);
          onEditorRecoveryChange?.(null);
        }
      } else {
        setDeleteSnapshot((current) => current?.token === token ? null : current);
        if (saved !== false && editingId === event.id) setEditingId(null);
      }
    }).catch(() => {
      if (deleteToken.current === token) setDeleteSnapshot((current) => current?.token === token ? null : current);
    });
  }

  if (view === 'overview' && insightsState) {
    return <View style={styles.screen}>
      <InsightsScreen period={insightsPeriod} onPeriodChange={(period) => onInsightsPeriodChange?.(period)}
        state={insightsState} onRefresh={() => onRefreshInsights?.()}
        onOpenLog={() => { setSelectedDate(localDate()); onViewChange?.('today'); }}
        events={events} eventsAvailable={!loading && !refreshing && !loadError && !refreshError && !busy && mutation?.status !== 'unsure'}
        hasMore={hasMore} loadingMore={loadingMore} loadMoreError={loadMoreError} onLoadMore={onLoadMore}
        loadedThrough={loadedThrough?.occurredAt ?? null}
        onOpenEvent={(event) => { setSelectedDate(localDateTimeParts(event.occurredAt).date); setEditingId(event.id); setEditorMinimized(false); onViewChange?.('today', { preserveEventId: event.id }); }}
        onBack={profileOrigin ? () => onReturnToProfile?.() : () => onViewChange?.('today')}
        backLabel={profileOrigin ? 'Tillbaka till Hundprofil' : 'Tillbaka till Logga'} dogName={dogName} />
    </View>;
  }

  const successMutationKey = mutation?.status === 'saved' ? `${mutation.kind}:${mutation.mutationId}` : '';
  const deleteDialog = deleteTarget ? <Dialog visible title="Radera loggpost?" compactActions onRequestClose={() => setDeleteTarget(null)} onConfirm={confirmDelete}>
    <Text style={styles.deleteSummary}>{LOG_EVENT_LABELS[deleteTarget.type]} · {localDateTimeParts(deleteTarget.occurredAt).date} kl. {localDateTimeParts(deleteTarget.occurredAt).time}</Text>
  </Dialog> : null;
  const successToast = <Toast visible={mutation?.status === 'saved' && dismissedMutationKey !== successMutationKey} tone="success" confirmed successIcon="tassla" message={mutation?.status === 'saved' ? mutation.kind === 'add' ? `${LOG_EVENT_LABELS[mutation.type]} loggat` : mutation.kind === 'update' ? 'Ändring sparad' : 'Händelsen är raderad' : ''}
    onUndo={mutation?.status === 'saved' && mutation.kind === 'add' ? () => { firstUseTip.dismiss(); onUndo?.(mutation.id); } : undefined} autoDismissMs={2500}
    onAutoDismiss={() => setDismissedMutationKey(successMutationKey)} />;
  return <View style={styles.screen}>
    <View style={styles.navigationRow}>
      <Text accessibilityRole="header" style={styles.pageTitle}>Logga</Text>
      {insightsState && onViewChange ? <MotionPressable accessibilityRole="button" accessibilityLabel="Öppna insikter"
        onPress={() => onViewChange('overview')} style={({ pressed }) => [styles.inlineAction, styles.insightsAction, pressed && styles.datePressed]}>
        <Ionicons name="stats-chart" size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />
        <Text style={styles.inlineLabel}>Insikter</Text>
      </MotionPressable> : null}
    </View>
    {!loading && !loadError ? <>
      {dateNavigator}
    </> : null}
    {focusMessage ? <View accessibilityLiveRegion="polite"><MessageCard>{focusMessage}</MessageCard></View> : null}
    {editorRecovery && !editingEvent && (!mutation || mutation.status === 'saved') ? <View style={styles.recoveryCard}>
      <MessageCard>Du kan fortsätta din tidigare loggändring.</MessageCard>
      <Button variant="tertiary" label="Öppna utkast" accessibilityLabel="Öppna din tidigare loggändring"
        disabled={!events.some((event) => event.id === editorRecovery.eventId)}
        onPress={() => { setEditingId(editorRecovery.eventId); setEditorMinimized(false); }} />
    </View> : null}
    {profileOrigin ? <Button variant="tertiary" label="Tillbaka till Hundprofil" accessibilityLabel="Tillbaka till Hundprofil" onPress={() => onReturnToProfile?.()} /> : null}
    {firstUseTip.visible ? <FirstUseTip text="Håll inne för att välja dina snabbval." onDismiss={firstUseTip.dismiss} /> : null}
    <Toast visible={loadMoreError} tone="error" message="Äldre poster kunde inte hämtas" onRetry={onLoadMore ? () => { firstUseTip.dismiss(); return onLoadMore(); } : undefined} />
    <Toast visible={!editingEvent && mutation?.status === 'failed'} tone="error" message="Kunde inte spara" onRetry={() => { firstUseTip.dismiss(); return retryMutation(); }} onCancel={() => { firstUseTip.dismiss(); onCancel?.(); if (mutation && mutation.kind !== 'add') setEditingId(null); }} />
    <Toast visible={!editingEvent && mutation?.status === 'unsure'} tone="uncertain" onRetry={() => { firstUseTip.dismiss(); return retryMutation(); }} />
    {loading ? <>
      <SectionHeader title={quickLogTitle} />
      <Skeleton shape="card" lines={3} />
      <Skeleton shape="row" lines={2} />
    </> : loadError ? <View style={styles.errorState}>
      <Text style={styles.errorText}>Loggen kunde inte hämtas.</Text>
      <Button label="Försök igen" accessibilityLabel="Försök igen" onPress={() => { firstUseTip.dismiss(); onReload?.(); }} />
    </View> : <>
      {refreshError ? <View style={styles.refreshErrorState} accessibilityLiveRegion="polite">
        <MessageCard tone="error">Loggen kunde inte uppdateras. Dina visade händelser är kvar.</MessageCard>
        <Button variant="tertiary" label="Försök igen" accessibilityLabel="Försök uppdatera loggen igen" onPress={() => { firstUseTip.dismiss(); onReload?.(); }} />
      </View> : null}
      {!layoutEditing ? <View style={styles.quickHeader}>
        <Text accessibilityRole="header" style={styles.historyTitle}>{quickLogTitle}</Text>
        {isHistoricalDate ? <MotionPressable accessibilityRole="button" accessibilityLabel="Tillbaka till idag"
          onPress={() => setSelectedDate(todayDate)} style={({ pressed }) => [styles.todayAction, pressed && styles.datePressed]}>
          <Text style={styles.todayLabel}>Idag</Text>
        </MotionPressable> : <MotionPressable accessibilityRole="button" accessibilityLabel="Anpassa snabbval"
          disabled={disabled} onPress={() => { firstUseTip.dismiss(); startLayoutEdit(); }}
          style={({ pressed }) => [styles.inlineAction, pressed && styles.datePressed, disabled && styles.addEventDisabled]}>
          <Ionicons name="options-outline" size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />
          <Text style={styles.inlineLabel}>Anpassa</Text>
        </MotionPressable>}
      </View> : null}
      <View style={styles.grid}>
        {layoutEditing ? <LayoutEditor layout={layout} onMove={moveLayoutType} onDone={() => setLayoutEditing(false)} error={layoutError} /> : renderRows(layout.primary)}
      </View>
      {successToast}
      {!layoutEditing ? <View style={[styles.actionsRow, stackActions && styles.actionsStacked]}>
        <View style={stackActions ? undefined : styles.actionsItem}><QuickLogTile subtle label="Fler typer" accessibilityLabel={moreVisible ? 'Dölj fler loggtyper' : 'Visa fler loggtyper'} accessibilityHint="Håll inne för att ändra snabbvalens layout" icon={<TasslaIcon name="more" size={tokens.size.iconMd} />} disabled={disabled} onLongPress={() => { firstUseTip.dismiss(); startLayoutEdit(); }} onPress={() => { firstUseTip.dismiss(); toggleMore(); }} /></View>
        <View style={stackActions ? undefined : styles.actionsItem}>
          <MotionPressable accessibilityRole="button" accessibilityLabel={isHistoricalDate ? `Lägg till händelse ${formatSelectedDate(selectedDate, todayDate)}` : 'Lägg till händelse'} accessibilityHint={isHistoricalDate ? 'Välj typ, tid och kontrollera datumet innan du sparar' : 'Välj typ, datum och tid'} accessibilityState={{ disabled }} disabled={disabled} onPress={() => { firstUseTip.dismiss(); setAddEventVisible(true); }} style={({ pressed }) => [styles.addEventButton, pressed && !disabled && styles.addEventPressed, disabled && styles.addEventDisabled]}>
            <TasslaIcon name="add" size={tokens.size.iconMd} />
            <Text style={styles.addEventLabel}>Lägg till</Text>
          </MotionPressable>
        </View>
      </View> : null}
      {!layoutEditing && moreVisible ? <View style={styles.grid} accessibilityLabel="Fler loggtyper">{renderRows(layout.more)}</View> : null}

      {accidentDraft ? <BottomSheet visible={!duplicate?.accidentIntent} title="Logga olycka" onRequestClose={closeAccidentSelector}>
        <View style={styles.accidentTypeGroup}>
          <Text accessibilityRole="header" accessibilityLabel="Vad hände?" style={styles.fieldTitle}>Vad hände?</Text>
          <Text style={styles.accidentHelp}>Välj Kiss, Bajs eller båda så räknas olyckan i dina mönster.</Text>
          <CheckboxCard label="Kiss" checked={accidentDraft.kinds.includes('pee')} disabled={accidentDraft.submitting} onChange={(checked) => toggleAccidentKind('pee', checked)} />
          <CheckboxCard label="Bajs" checked={accidentDraft.kinds.includes('poop')} disabled={accidentDraft.submitting} onChange={(checked) => toggleAccidentKind('poop', checked)} />
        </View>
        {accidentDraft.error ? <MessageCard tone="error">{accidentDraft.error}</MessageCard> : null}
        <View style={styles.accidentActions}>
          <View style={styles.accidentAction}><Button variant="secondary" label="Avbryt" accessibilityLabel="Avbryt olycksloggning" disabled={accidentDraft.submitting} onPress={closeAccidentSelector} /></View>
          <View style={styles.accidentAction}><Button label="Spara olycka" accessibilityLabel={accidentDraft.submitting ? 'Sparar olycka' : 'Spara olycka'} disabled={accidentDraft.kinds.length === 0 || accidentDraft.submitting || disabled} loading={accidentDraft.submitting && !duplicate} onPress={submitAccidentDraft} /></View>
        </View>
      </BottomSheet> : null}
      {editingEvent && !editorMinimized ? <BottomSheet visible title="Ändra händelse" keyboardAware footer={<Button label={editorActionState.saving ? 'Sparar…' : 'Spara ändring'} accessibilityLabel={editorActionState.saving ? 'Sparar ändring' : 'Spara ändring'} loading={editorActionState.saving} disabled={!editorActionState.canSave || editLocked} onPress={() => { firstUseTip.dismiss(); void editorSubmitRef.current?.(); }} />} onRequestClose={closeEditor}>
        <Toast visible={mutation?.status === 'failed'} tone="error" message="Kunde inte spara" onRetry={() => { firstUseTip.dismiss(); return retryMutation(); }} onCancel={() => { firstUseTip.dismiss(); onCancel?.(); if (mutation && mutation.kind !== 'add') setEditingId(null); }} />
        <Toast visible={mutation?.status === 'unsure'} tone="uncertain" onRetry={() => { firstUseTip.dismiss(); return retryMutation(); }} />
        <LogEventEditor key={editingEvent.id} event={editingEvent} initialDraft={recoveryForEditor?.draft} disabled={editLocked} onDraftChange={saveEditorDraft} onSave={(changes) => { firstUseTip.dismiss(); return saveEdit(editingEvent, changes); }} onSaved={() => { setEditingId(null); setEditorMinimized(false); onEditorRecoveryChange?.(null); }} onDelete={() => { firstUseTip.dismiss(); askToDelete(editingEvent); }} submitRef={editorSubmitRef} onActionStateChange={updateEditorActionState} />
        {deleteDialog}
        {discardEditorVisible ? <Dialog visible title="Lämna utan att spara?" confirmLabel="Lämna utan att spara" compactActions onRequestClose={() => setDiscardEditorVisible(false)} onConfirm={discardEditor}>
          <MessageCard>Ändringen är inte sparad. Dina tidigare loggposter påverkas inte.</MessageCard>
        </Dialog> : null}
      </BottomSheet> : deleteDialog}
      {editorRecovery && mutation?.id === editorRecovery.eventId && mutation.status !== 'saved' ? <View style={styles.recoveryCard}>
        <MessageCard tone={mutation.status === 'failed' ? 'error' : 'neutral'}>{mutation.status === 'failed' ? 'Ändringen kunde inte sparas. Utkastet finns kvar.' : 'Ändringen väntar på kontroll. Samma utkast finns kvar.'}</MessageCard>
        <View style={styles.recoveryActions}>
          {mutation.status === 'pending' || mutation.status === 'unsure' ? <Button variant="icon" label="Kontrollera sparstatus" accessibilityLabel="Kontrollera samma loggändring" iconName="refresh-outline" disabled={busy} onPress={() => { void retryMutation(); }} /> : null}
          <Button variant="icon" label="Öppna ändringen" accessibilityLabel="Öppna samma loggändring" iconName="create-outline" onPress={() => { setEditingId(editorRecovery.eventId); setEditorMinimized(false); }} />
        </View>
      </View> : null}

      <View style={styles.historyHeader}>
        <Text accessibilityRole="header" style={styles.historyTitle}>Händelser</Text>
        {selectedDateEvents.length > 1 ? <MotionPressable accessibilityRole="button"
          accessibilityLabel={newestFirst ? 'Nyast först' : 'Äldst först'} accessibilityHint="Byter tidsordning på dagens händelser"
          disabled={disabled || Boolean(deleteSnapshot)}
          onPress={() => { setRevealedId(null); setNewestFirst((current) => !current); }}
          style={({ pressed }) => [styles.inlineAction, pressed && styles.datePressed, (disabled || deleteSnapshot) && styles.addEventDisabled]}>
          <Ionicons name={newestFirst ? 'arrow-down' : 'arrow-up'} size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />
          <Text style={styles.inlineLabel}>{newestFirst ? 'Nyast först' : 'Äldst först'}</Text>
        </MotionPressable> : null}
      </View>
      <BottomSheet visible={calendarOpen} title="Välj datum" onRequestClose={closeCalendar}>
        <LogDateCalendar month={calendarMonth} selectedDate={selectedDate} today={todayDate}
          markers={mode === 'preview' ? displayedEvents.map((event) => localDateTimeParts(event.occurredAt).date).filter((date) => date.startsWith(`${calendarMonth}-`)) : calendarMarkerMonth === calendarMonth ? calendarMarkers : []}
          status={mode === 'preview' ? 'ready' : calendarMarkerMonth === calendarMonth ? calendarStatus : 'loading'}
          onMonthChange={(month) => { setCalendarMonth(month); onLoadCalendarMonth?.(month); }}
          onSelectDate={(date) => { setSelectedDate(date); closeCalendar(); }}
          onRetry={() => onLoadCalendarMonth?.(calendarMonth)} />
      </BottomSheet>
      <ScreenTransition testID="log-day-transition" transitionKey={timelineTransitionKey} distance={6} duration={170} opacityFrom={0.88}>
        {canEditHistoricalEvents ? <Text style={styles.historicalEditHelp}>Öppna en händelse för att ändra datum.</Text> : null}
        {timelineItems.length > 0 ? <View style={styles.historyRows}>{orderedItems.map((item, index) => {
          if (item.kind === 'pending') {
            const parts = localDateTimeParts(item.event.occurredAt);
            return <ListRow key={`pending-${item.event.mutationId}`} variant="log-timeline" showDivider={index < timelineItems.length - 1} title={LOG_EVENT_LABELS[item.event.type]} meta="Sparar…" time={parts.time} category={item.event.type} accidentKinds={item.event.accidentKinds ?? null} accessibilityLabel={`${LOG_EVENT_LABELS[item.event.type]} ${parts.time}, sparar`} chevron={false} />;
          }
          const event = item.event;
          const rowPending = mutation?.id === event.id && mutation.status === 'pending';
          const deleting = deleteSnapshot?.event.id === event.id;
          const detail = [event.note, rowPending ? 'Sparar…' : null].filter(Boolean).join(' · ');
          const parts = localDateTimeParts(event.occurredAt);
          if (deleting && deleteSnapshot.phase === 'exiting') return <DeleteExitRow key={event.id} token={deleteSnapshot.token} event={event} reduceMotion={reduceMotion} onFinished={onDeleteAnimationEnd} />;
          const row = <ListRow variant="log-timeline" showDivider={index < timelineItems.length - 1} title={LOG_EVENT_LABELS[event.type]} accessibilityLabel={`${LOG_EVENT_LABELS[event.type]} ${parts.time}${event.note ? `, ${event.note}` : ''}${deleting ? ', raderar' : rowPending ? ', sparar' : ''}${deleting ? '' : ', tryck för att ändra'}`} accessibilityState={deleting && deleteSnapshot.phase === 'pending' ? { busy: true, disabled: true } : undefined} category={event.type} accidentKinds={event.accidentKinds} time={parts.time} detail={deleting ? 'Raderar…' : detail || undefined} onPress={deleting ? undefined : () => { firstUseTip.dismiss(); editorSubmitRef.current = null; setEditorActionState({ canSave: false, saving: false, dirty: false }); setEditingId(event.id); setEditorMinimized(false); }} disabled={deleting || busy || Boolean(mutation && mutation.status !== 'saved')} />;
          const entry = onDelete && !disabled && !deleting && !editorRecovery
            ? <SwipeLogRow label={`${LOG_EVENT_LABELS[event.type]} ${parts.time}`} reduced={reduceMotion}
                eventId={event.id} open={revealedId === event.id} onReveal={setRevealedId}
                onDelete={() => askToDelete(event)}>{row}</SwipeLogRow>
            : row;
          const entryTarget = entryAnimationTarget?.eventId === event.id ? entryAnimationTarget : null;
          if (entryTarget) return <LogEntryTransition key={event.id} transitionKey={consumedEntryAnimationKey === entryTarget.key ? undefined : entryTarget.key} reduceMotion={reduceMotion} onAnimationStart={consumeEntryAnimation}>{entry}</LogEntryTransition>;
          return <View key={event.id}>{entry}</View>;
        })}</View> : null}
        {!dayReadComplete && !loadMoreError ? <View style={styles.loadingOlder} accessibilityLiveRegion="polite"><ActivityIndicator color={tokens.colors.primary} size="small" /><Text style={styles.loadingOlderText}>{loadingMore ? 'Hämtar fler händelser…' : 'Söker efter fler händelser…'}</Text></View> : null}
        {dayReadComplete && timelineItems.length === 0 ? <View style={styles.empty}><Text style={styles.emptyTitle}>Inga händelser den här dagen</Text><Text style={styles.emptyBody}>{isHistoricalDate ? 'Välj en händelse och ange tiden.' : 'Välj ett snabbval eller lägg till en händelse.'}</Text></View> : null}
      </ScreenTransition>
      <BottomSheet visible={addEventVisible} title="Lägg till händelse" onRequestClose={() => setAddEventVisible(false)}>
        <View style={styles.grid} accessibilityLabel="Välj händelsetyp">
          {Array.from({ length: Math.ceil(LOG_ENTRY_TYPES.length / 2) }, (_, index) => <View key={`manual-${index}`} style={styles.gridRow}>
            {LOG_ENTRY_TYPES.slice(index * 2, index * 2 + 2).map((type) => <QuickLogTile key={type} variant="rev02-log" compact category={type} label={LOG_EVENT_LABELS[type]} accessibilityLabel={`Välj ${LOG_EVENT_LABELS[type].toLocaleLowerCase('sv-SE')}`} onPress={() => openManualEntry(type)} />)}
          </View>)}
        </View>
      </BottomSheet>
      {manualDraft ? <BottomSheet visible title={`Lägg till ${LOG_EVENT_LABELS[manualDraft.type].toLocaleLowerCase('sv-SE')}`} keyboardAware
        footer={<Button label="Spara händelse" accessibilityLabel="Spara händelse" disabled={disabled} onPress={saveManualEntry} />}
        onRequestClose={() => setManualDraft(null)}>
        <View style={styles.editor}>
          <DatePickerField label="Datum" value={manualDraft.date} disabled={disabled} onChangeText={(date) => setManualDraft((current) => current ? { ...current, date, error: '' } : null)} />
          <TimePickerField label="Tid" value={manualDraft.time} disabled={disabled} onChangeText={(time) => setManualDraft((current) => current ? { ...current, time, error: '' } : null)} />
          {manualDraft.type === 'accident' ? <View style={styles.accidentTypeGroup}>
            <Text accessibilityRole="header" style={styles.fieldTitle}>Vad hände?</Text>
            <CheckboxCard label="Kiss" checked={manualDraft.accidentKinds.includes('pee')} disabled={disabled} onChange={(checked) => toggleManualAccidentKind('pee', checked)} />
            <CheckboxCard label="Bajs" checked={manualDraft.accidentKinds.includes('poop')} disabled={disabled} onChange={(checked) => toggleManualAccidentKind('poop', checked)} />
          </View> : null}
          {manualDraft.error ? <MessageCard tone="error">{manualDraft.error}</MessageCard> : null}
        </View>
      </BottomSheet> : null}
      {patterns.length > 0 ? <>
        <SectionHeader title="Dina senaste mönster" />
        <Card accessibilityLabel={`Dina senaste mönster: ${patterns.map((item) => `${LOG_EVENT_LABELS[item.type]}, ${item.count} gånger${item.medianIntervalMinutes === null ? '' : `, ungefär ${formatInterval(item.medianIntervalMinutes)}`}`).join('. ')}`}>
          <View style={styles.patternList}>
            {patterns.map((item, index) => <View key={item.type} style={styles.patternRow}>
              <View style={styles.patternMain}>
                <IconChip category={item.type} variant="rev02-log" />
                <Text style={styles.patternCategory}>{LOG_EVENT_LABELS[item.type]}</Text>
                <Text style={styles.patternCount}>{item.count} gånger</Text>
              </View>
              {item.medianIntervalMinutes === null ? null : <Text style={styles.patternInterval}>Ungefär {formatInterval(item.medianIntervalMinutes)}</Text>}
              {index < patterns.length - 1 ? <View style={styles.patternDivider} /> : null}
            </View>)}
          </View>
        </Card>
      </> : null}

      {!loadMoreError && dayReadComplete && hasMore ? <Button label={loadingMore ? 'Hämtar…' : 'Visa äldre poster'} accessibilityLabel={loadingMore ? 'Hämtar äldre poster' : 'Visa äldre poster'} disabled={loadingMore} loading={loadingMore} onPress={() => { firstUseTip.dismiss(); onLoadMore?.(); }} /> : null}
    </>}

    <Dialog visible={duplicate !== null} title="Du har redan loggat det här. Lägga till ändå?" onRequestClose={() => {
      setDuplicate(null);
      if (duplicate?.accidentIntent) {
        accidentSubmitLocked.current = false;
        setAccidentDraft((current) => current ? { ...current, submitting: false } : null);
      }
    }} onConfirm={() => {
      if (!duplicate) return;
      if (duplicate.accidentIntent) submitAccidentIntent(duplicate.accidentIntent, duplicate.timestamp);
      else selectType(duplicate.type, duplicate.timestamp, true);
    }} confirmLabel="Lägg till ändå" confirmVariant="primary"><View /></Dialog>
  </View>;
}

function LogEntryTransition({ children, transitionKey, reduceMotion, onAnimationStart }: { children: ReactNode; transitionKey?: string; reduceMotion: boolean; onAnimationStart: (key: string) => void }) {
  const [progress] = useState(() => new Animated.Value(1));
  const playedKey = useRef<string | null>(null);
  useEffect(() => {
    if (!transitionKey) return;
    if (playedKey.current === transitionKey) {
      if (reduceMotion) { progress.stopAnimation(); progress.setValue(1); }
      return;
    }
    playedKey.current = transitionKey;
    onAnimationStart(transitionKey);
    progress.stopAnimation();
    if (reduceMotion) { progress.setValue(1); return; }
    progress.setValue(0);
    Animated.timing(progress, { toValue: 1, duration: tokens.motion.enter, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [onAnimationStart, progress, reduceMotion, transitionKey]);
  useEffect(() => {
    if (!reduceMotion) return;
    progress.stopAnimation();
    progress.setValue(1);
  }, [progress, reduceMotion]);
  useEffect(() => () => progress.stopAnimation(), [progress]);
  const translation = progress.interpolate({ inputRange: [0, 1], outputRange: [tokens.motion.distance, 0] });
  return <Animated.View style={{ opacity: progress, transform: [{ translateY: translation }] }}>{children}</Animated.View>;
}

function DeleteExitRow({ token, event, reduceMotion, onFinished }: { token: number; event: LogEvent; reduceMotion: boolean; onFinished: (token: number) => void }) {
  const [progress] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduceMotion) { onFinished(token); return; }
    const animation = Animated.timing(progress, { toValue: 1, duration: tokens.motion.release, easing: Easing.out(Easing.cubic), useNativeDriver: true });
    animation.start(({ finished }) => { if (finished) onFinished(token); });
    return () => animation.stop();
  }, [onFinished, progress, reduceMotion, token]);
  const parts = localDateTimeParts(event.occurredAt);
  return <Animated.View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none" style={{ opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }), transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [0, -tokens.motion.distance] }) }] }}>
    <ListRow variant="log-timeline" title={LOG_EVENT_LABELS[event.type]} accessibilityLabel={`${LOG_EVENT_LABELS[event.type]} ${parts.time}, raderad`} category={event.type} accidentKinds={event.accidentKinds} time={parts.time} detail={event.note || undefined} disabled />
  </Animated.View>;
}

function LogEventEditor({ event, initialDraft, disabled, onSave, onSaved, onDelete, onDraftChange, submitRef, onActionStateChange }: {
  event: LogEvent;
  initialDraft?: LogEventEditorDraft;
  disabled: boolean;
  onSave: (changes: LogEventChanges) => boolean | Promise<boolean>;
  onSaved: () => void;
  onDelete: () => void;
  onDraftChange: (draft: LogEventEditorDraft) => void;
  submitRef: MutableRefObject<(() => Promise<void>) | null>;
  onActionStateChange: (state: EditorActionState) => void;
}) {
  const initial = localDateTimeParts(event.occurredAt);
  const [baseline] = useState<LogEventEditorDraft>(() => ({
    type: event.type,
    accidentKinds: [...(event.accidentKinds ?? [])],
    preserveLegacyUnknownAccident: event.type === 'accident' && event.accidentKinds === null,
    date: initial.date,
    time: initial.time,
    note: event.note ?? '',
  }));
  const [type, setType] = useState(initialDraft?.type ?? baseline.type);
  const [typePickerOpen, setTypePickerOpen] = useState(false);
  const [accidentKinds, setAccidentKinds] = useState<AccidentKind[]>(() => [...(initialDraft?.accidentKinds ?? baseline.accidentKinds)]);
  const [preserveLegacyUnknownAccident, setPreserveLegacyUnknownAccident] = useState(
    initialDraft?.preserveLegacyUnknownAccident ?? baseline.preserveLegacyUnknownAccident,
  );
  const [date, setDate] = useState(initialDraft?.date ?? baseline.date);
  const [time, setTime] = useState(initialDraft?.time ?? baseline.time);
  const [note, setNote] = useState(initialDraft?.note ?? baseline.note);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const timestamp = parseLocalDateTime(date, time, new Date());
  const noteLength = Array.from(note).length;
  const legacyUnknownAccident = type === 'accident'
    && preserveLegacyUnknownAccident && accidentKinds.length === 0;
  const accidentKindsValid = type !== 'accident' || isCanonicalAccidentKinds(accidentKinds) || legacyUnknownAccident;
  const valid = Boolean(timestamp) && noteLength <= 500 && accidentKindsValid;
  const draft = useMemo<LogEventEditorDraft>(() => ({
    type,
    accidentKinds: [...accidentKinds],
    preserveLegacyUnknownAccident,
    date,
    time,
    note,
  }), [accidentKinds, date, note, preserveLegacyUnknownAccident, time, type]);
  const dirty = JSON.stringify(draft) !== JSON.stringify(baseline);

  function changeType(nextType: LogEventType) {
    if (nextType === type) return;
    setType(nextType);
    if (nextType === 'accident' && !preserveLegacyUnknownAccident && accidentKinds.length === 0) {
      setAccidentKinds(['pee']);
    }
  }

  const save = useCallback(async () => {
    if (saving || disabled) return;
    const occurredAt = parseLocalDateTime(date, time, new Date());
    if (!occurredAt) { setError('Ange ett giltigt datum och en tid som inte ligger i framtiden.'); return; }
    if (noteLength > 500) { setError('Anteckningen får innehålla högst 500 tecken.'); return; }
    if (!accidentKindsValid) { setError('Välj minst Kiss eller Bajs för att spara olyckan.'); return; }
    setError('');
    setSaving(true);
    try { if (await onSave({ type, occurredAt, note, accidentKinds: type === 'accident' ? legacyUnknownAccident ? null : accidentKinds : null })) onSaved(); }
    finally { setSaving(false); }
  }, [accidentKinds, accidentKindsValid, date, disabled, legacyUnknownAccident, note, noteLength, onSave, onSaved, saving, time, type]);
  useEffect(() => {
    submitRef.current = save;
    return () => { if (submitRef.current === save) submitRef.current = null; };
  }, [save, submitRef]);
  useEffect(() => {
    onActionStateChange({ canSave: valid && !disabled && !saving, saving, dirty });
  }, [disabled, onActionStateChange, saving, valid, dirty]);
  useEffect(() => {
    onDraftChange(draft);
  }, [draft, onDraftChange]);

  return <View style={styles.editor}>

    <Text style={styles.fieldTitle}>Typ</Text>
    <View style={styles.typePicker}>
      <MotionPressable accessibilityRole="button" accessibilityLabel={`Händelsetyp: ${LOG_EVENT_LABELS[type]}`}
        accessibilityHint={typePickerOpen ? 'Dölj händelsetyper' : 'Visa händelsetyper'}
        accessibilityState={{ disabled, expanded: typePickerOpen }} aria-expanded={typePickerOpen}
        disabled={disabled} onPress={() => setTypePickerOpen((open) => !open)}
        style={({ pressed }) => [styles.typePickerTrigger, pressed && !disabled && styles.pressed, disabled && styles.disabled]}>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <IconChip category={type} size="medium" variant="rev02-log" />
        </View>
        <Ionicons name="chevron-down" size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />
      </MotionPressable>
      {typePickerOpen ? <View style={styles.typePickerOptions}>
        {LOG_ENTRY_TYPES.map((option) => {
          const selected = type === option;
          return <MotionPressable key={option} accessibilityRole="radio" accessibilityLabel={LOG_EVENT_LABELS[option]} aria-checked={selected}
            accessibilityState={{ selected, disabled }} disabled={disabled}
            onPress={() => { changeType(option); setTypePickerOpen(false); }}
            style={({ pressed }) => [styles.typePickerOption, selected && styles.selectedTypeOption, pressed && !disabled && styles.pressed, disabled && styles.disabled]}>
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <IconChip category={option} size="medium" variant="rev02-log" />
            </View>
            <Text style={[styles.typeOptionText, selected && styles.selectedTypeText]}>{LOG_EVENT_LABELS[option]}</Text>
            {selected ? <Ionicons name="checkmark" size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden /> : null}
          </MotionPressable>;
        })}
      </View> : null}
    </View>
    {type === 'accident' ? <View style={styles.accidentTypeGroup}>
      <Text accessibilityRole="header" accessibilityLabel="Vad hände?" style={styles.fieldTitle}>Vad hände?</Text>
      <Text style={styles.accidentHelp}>{legacyUnknownAccident
        ? 'Typen saknas på den äldre posten. Lämna den okänd eller välj bara det du vet.'
        : 'Välj Kiss, Bajs eller båda så räknas olyckan i dina mönster.'}</Text>
      <CheckboxCard label="Kiss" checked={accidentKinds.includes('pee')} disabled={disabled} onChange={(checked) => { setPreserveLegacyUnknownAccident(false); setAccidentKinds((current) => canonicalAccidentKinds(checked ? [...current, 'pee'] : current.filter((kind) => kind !== 'pee'))); }} />
      <CheckboxCard label="Bajs" checked={accidentKinds.includes('poop')} disabled={disabled} onChange={(checked) => { setPreserveLegacyUnknownAccident(false); setAccidentKinds((current) => canonicalAccidentKinds(checked ? [...current, 'poop'] : current.filter((kind) => kind !== 'poop'))); }} />
      {accidentKinds.length === 0 && !legacyUnknownAccident ? <Text accessibilityLiveRegion="polite" style={styles.accidentValidation}>Välj minst Kiss eller Bajs för att spara olyckan.</Text> : null}
    </View> : null}
    <View style={styles.dateTimeRow}>
      <View style={styles.dateField}><DatePickerField label="Datum" disabled={disabled} onChangeText={setDate} value={date} /></View>
      <View style={styles.timeField}><TimePickerField label="Tid" disabled={disabled} onChangeText={setTime} value={time} /></View>
    </View>
    <View style={styles.noteGroup}>
      <Text style={styles.fieldTitle}>Anteckning (valfri)</Text>
      <HorizontalGestureRegion><TextInput accessibilityLabel="Anteckning, högst 500 tecken" maxLength={1000} multiline editable={!disabled} onChangeText={setNote} placeholder="Lägg till en kort anteckning" placeholderTextColor={tokens.colors.textSecondary} style={styles.noteInput} value={note} /></HorizontalGestureRegion>
      <Text style={[styles.characterCount, noteLength > 500 && styles.tooManyCharacters]}>{noteLength}/500</Text>
    </View>
    {error ? <MessageCard tone="error">{error}</MessageCard> : null}
    {!valid && !error ? <MessageCard tone="error">Kontrollera datum, tid och anteckning.</MessageCard> : null}
    <View style={styles.editorDeleteAction}>
      <Button variant="icon" label="Radera" iconName="trash-outline" accessibilityLabel={`Radera ${LOG_EVENT_LABELS[event.type].toLocaleLowerCase('sv-SE')} från loggen`} disabled={disabled || saving} onPress={onDelete} />
    </View>
  </View>;
}

function formatInterval(minutes: number): string {
  if (minutes < 120) return `var ${Math.round(minutes)} minut`;
  if (minutes < 36 * 60) return `var ${Math.round(minutes / 60)} timme`;
  const halfDays = Math.max(1, Math.round(minutes / (12 * 60)));
  return `var ${(halfDays / 2).toLocaleString('sv-SE')} dygn`;
}

function shiftLocalDate(dateKey: string, amount: number): string {
  const [year, month, day] = dateKey.split('-').map(Number);
  const shifted = new Date(year, month - 1, day + amount, 12);
  return localDateTimeParts(shifted.toISOString()).date;
}

function formatSelectedDate(dateKey: string, today: string): string {
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(year, month - 1, day, 12);
  const readableDate = date.toLocaleDateString('sv-SE', { day: 'numeric', month: 'long' });
  if (dateKey === today) return `Idag · ${readableDate}`;
  if (dateKey === shiftLocalDate(today, -1)) return `Igår · ${readableDate}`;
  const label = date.toLocaleDateString('sv-SE', { weekday: 'long', day: 'numeric', month: 'long' });
  return `${label.charAt(0).toLocaleUpperCase('sv-SE')}${label.slice(1)}`;
}

const styles = StyleSheet.create({
  screen: { gap: tokens.spacing.sm },
  navigationRow: { minHeight: tokens.size.buttonHeight, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pageTitle: { ...tokens.typography.screenTitle, color: editorial.colors.ink },
  historyHeader: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: tokens.spacing.xs },
  inlineAction: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: tokens.spacing.xs, paddingHorizontal: tokens.spacing.xs },
  inlineLabel: { ...tokens.typography.caption, color: tokens.colors.primary, fontWeight: '700' },
  insightsAction: { paddingHorizontal: tokens.spacing.md, backgroundColor: tokens.colors.selectedSurface, borderRadius: tokens.radius.full },
  historyTitle: { ...editorial.typography.cardTitle, color: editorial.colors.ink },
  historyRows: { borderRadius: tokens.radius.md, paddingHorizontal: tokens.spacing.sm, borderWidth: tokens.size.stroke, borderColor: editorial.colors.line, backgroundColor: editorial.colors.paper, overflow: 'hidden' },
  accidentTypeGroup: { gap: tokens.spacing.sm },
  accidentHelp: { ...tokens.typography.body, color: tokens.colors.textSecondary },
  accidentValidation: { ...tokens.typography.caption, color: tokens.colors.danger },
  accidentActions: { flexDirection: 'row', gap: tokens.spacing.sm }, accidentAction: { flex: 1 },
  dateNavigator: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.xs, paddingHorizontal: tokens.spacing.xs, borderRadius: tokens.radius.md, backgroundColor: tokens.colors.selectedSurface },
  quickHeader: { minHeight: tokens.size.touchMin, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' },
  todayAction: { paddingHorizontal: tokens.spacing.md, minHeight: tokens.size.touchMin, justifyContent: 'center', borderRadius: tokens.radius.full },
  todayLabel: { ...tokens.typography.label, color: tokens.colors.primary },
  deleteSummary: { ...tokens.typography.body, color: tokens.colors.textPrimary },
  dateButton: { width: tokens.size.touchMin, minHeight: tokens.size.touchMin, flexShrink: 0, alignItems: 'center', justifyContent: 'center', borderRadius: tokens.radius.full },
  datePressed: { backgroundColor: tokens.colors.primaryPressed },
  dateUnavailable: { opacity: 0.45 },
  dateLabelButton: { flex: 1, minWidth: tokens.size.touchMin, minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: tokens.spacing.md },
  dateCalendarIconWrap: { width: tokens.size.iconMd, height: tokens.size.touchMin, flexShrink: 0, alignItems: 'center', justifyContent: 'center' },
  selectedDate: { ...tokens.typography.label, minWidth: 0, flexShrink: 1, color: editorial.colors.ink, textAlign: 'center' },
  grid: { gap: tokens.spacing.sm }, gridRow: { flexDirection: 'row', gap: tokens.spacing.sm }, actionsRow: { flexDirection: 'row', alignItems: 'stretch', gap: tokens.spacing.sm }, actionsStacked: { flexDirection: 'column' }, actionsItem: { flexGrow: 1, flexBasis: 0, minWidth: 0 },
  emptySlot: { flex: 1 },
  addEventButton: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: tokens.spacing.sm, paddingHorizontal: tokens.spacing.lg, borderWidth: tokens.size.stroke, borderColor: tokens.colors.warning, borderRadius: tokens.radius.full, backgroundColor: editorial.colors.gold }, addEventPressed: { opacity: 0.85, borderColor: editorial.colors.ink }, addEventDisabled: { opacity: 0.55 }, addEventLabel: { ...tokens.typography.label, color: editorial.colors.ink, flexShrink: 1 },
  loadingOlder: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: tokens.spacing.sm }, loadingOlderText: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  patternList: { gap: tokens.spacing.xs },
  patternRow: { gap: tokens.spacing.xs, paddingVertical: tokens.spacing.xs },
  patternMain: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: tokens.spacing.sm },
  patternCategory: { ...tokens.typography.label, color: tokens.colors.textPrimary },
  patternCount: { ...tokens.typography.caption, color: tokens.colors.textPrimary, marginLeft: 'auto' },
  patternInterval: { ...tokens.typography.caption, color: tokens.colors.textSecondary, paddingLeft: tokens.size.chipMd + tokens.spacing.sm },
  patternDivider: { height: tokens.size.stroke, backgroundColor: tokens.colors.border, marginTop: tokens.spacing.xs },
  historicalEditHelp: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  empty: { padding: tokens.spacing.lg, borderRadius: tokens.radius.lg, backgroundColor: tokens.colors.surface, gap: tokens.spacing.xs },
  emptyTitle: { ...tokens.typography.heading, color: tokens.colors.textPrimary }, emptyBody: { ...tokens.typography.body, color: tokens.colors.textSecondary },
  refreshErrorState: { gap: tokens.spacing.xs },
  errorState: { minHeight: tokens.size.buttonHeight, justifyContent: 'center', gap: tokens.spacing.md }, errorText: { ...tokens.typography.body, color: tokens.colors.danger },
  editor: { gap: tokens.spacing.md },
  editorTitle: { ...tokens.typography.heading, color: tokens.colors.textPrimary },
  fieldTitle: { ...tokens.typography.label, color: tokens.colors.textPrimary, marginBottom: tokens.spacing.xs },
  typePicker: { gap: tokens.spacing.xs, alignItems: 'flex-start' },
  typePickerTrigger: { minWidth: tokens.size.touchMin, minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: tokens.spacing.xs, paddingHorizontal: tokens.spacing.xs, borderRadius: tokens.radius.full, borderWidth: tokens.size.stroke, borderColor: tokens.colors.border, backgroundColor: tokens.colors.surface },
  typePickerOptions: { alignSelf: 'stretch', gap: tokens.spacing.xs },
  typePickerOption: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm, paddingHorizontal: tokens.spacing.sm, borderRadius: tokens.radius.md, borderWidth: tokens.size.stroke, borderColor: tokens.colors.border, backgroundColor: tokens.colors.surface },
  selectedTypeOption: { borderColor: tokens.colors.primary, backgroundColor: tokens.colors.selectedSurface },
  typeOptionText: { ...tokens.typography.label, color: tokens.colors.textPrimary, flex: 1 }, selectedTypeText: { color: tokens.colors.primary }, pressed: { opacity: 0.85 }, disabled: { opacity: 0.55 },
  dateTimeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm }, dateField: { flex: 1, minWidth: 180 }, timeField: { flex: 1, minWidth: 112 },
  noteGroup: { gap: tokens.spacing.xs },
  noteInput: { minHeight: tokens.size.touchMin + tokens.spacing.xl + tokens.spacing.sm, borderRadius: tokens.radius.md, borderWidth: tokens.size.stroke, borderColor: tokens.colors.border, backgroundColor: tokens.colors.surface, color: tokens.colors.textPrimary, ...tokens.typography.body, padding: tokens.spacing.md, textAlignVertical: 'top' },
  characterCount: { ...tokens.typography.caption, color: tokens.colors.textSecondary, textAlign: 'right' }, tooManyCharacters: { color: tokens.colors.danger },
  recoveryCard: { gap: tokens.spacing.xs, marginTop: tokens.spacing.xs },
  recoveryActions: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm },
  editorDeleteAction: { alignItems: 'flex-end' },
  layoutEditor: { gap: tokens.spacing.sm, width: '100%' },
  layoutTitle: { ...tokens.typography.heading, color: tokens.colors.textPrimary },
  layoutBody: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  layoutGroupTitle: { ...tokens.typography.label, color: tokens.colors.textPrimary, marginTop: tokens.spacing.sm },
});

function LayoutEditor({ layout, onMove, onDone, error }: { layout: QuickLogLayout; onMove: (type: QuickLogLayoutType, destination: 'primary' | 'more') => void; onDone: () => void; error: boolean }) {
  return <View style={styles.layoutEditor} accessibilityLabel="Ändra snabbvalens layout">
    <View style={styles.quickHeader}>
      <Text style={styles.layoutTitle} accessibilityRole="header">Ändra snabbval</Text>
      <MotionPressable accessibilityRole="button" accessibilityLabel="Klar med snabbval" onPress={onDone}
        style={({ pressed }) => [styles.inlineAction, styles.insightsAction, pressed && styles.datePressed]}>
        <Ionicons name="checkmark" size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />
        <Text style={styles.inlineLabel}>Klar</Text>
      </MotionPressable>
    </View>
    <Text style={styles.layoutBody}>Välj upp till fyra snabbval. {layout.primary.length === 4 ? 'Ett nytt val ersätter det sista.' : 'Tryck på en rad för att flytta den.'}</Text>
    <Text style={styles.layoutGroupTitle}>Visas först</Text>
    {layout.primary.map((type) => <ListRow key={`primary-${type}`} category={type} iconVariant="rev02-log" title={LOG_EVENT_LABELS[type]} meta={layout.primary.length === 1 ? 'Minst ett snabbval behövs' : 'Till Fler typer'} disabled={layout.primary.length === 1} onPress={() => onMove(type, 'more')} />)}
    <Text style={styles.layoutGroupTitle}>Fler typer</Text>
    {layout.more.map((type) => <ListRow key={`more-${type}`} category={type} iconVariant="rev02-log" title={LOG_EVENT_LABELS[type]} meta="Visa bland snabbval" onPress={() => onMove(type, 'primary')} />)}
    {error ? <MessageCard tone="error">Snabbvalen kunde inte sparas på enheten.</MessageCard> : null}
  </View>;
}
