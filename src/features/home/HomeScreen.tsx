import { dayFocus } from './journey-week-detail';
import { HomeWeek } from './HomeWeek';
import { mondayOf, weekHighlights, type JourneyHistory } from './journey-week';
import { HomeQuickLog, type HomeLogActions } from './HomeQuickLog';
import { DailyTrivia } from '../knowledge/DailyTrivia';
import { DailyTips } from '../knowledge/DailyTips';
import { weekTheme } from './weekly-journey';
import { homeAgeInWeeks } from './home-today';
import { VerticalProgress } from '../../components/ui/VerticalProgress';
import { usePageStart } from '../../components/AppPrimitives';
import { EditorialImage as Image } from '../../components/ui/EditorialImage';
import { ActivityIndicator, Animated, Easing, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useCallback, useEffect, useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Button, Card, DailyActivityItem, DestinationTile, Skeleton } from '../../components/ui';
import { MotionPressable, useReducedMotion } from '../../components/ui/Motion';
import { compareReading, readingReason } from '../../content/reading-priority';
import type { HomeContent, OwnedDog } from '../../data/app-data';
import type { HealthHistoryRecord, PlannedHealthRecord, PublishedFaq } from '../../data/workspace-data';
import type { DailyRoutine, DailyRoutineChecklistItem, DailyRoutineCreateInput, DailyRoutineDay, DailyRoutineDaySkip, DailyRoutineRepeatValues, DailyRoutineWriteResult, DailyTrainingSelection } from './daily-activity-data';
import { selectDailyProgress, type DailyProgressCoverage, type HomeDailyActivity } from './daily-activity-model';
import { tokens } from '../../theme/tokens';
import { editorial } from '../../theme/editorial';
import { automaticDogAge, localDate } from '../onboarding/dog';
import type { LogEvent } from '../puppy-log/log-model';
import { knowledgeImageForGuide, knowledgeImageFocusForGuide, editorialImageForGuide } from '../knowledge/editorial-image-assignment';
import { KnowledgeImage } from '../knowledge/KnowledgeImage';
import { homeGreetingAt } from './home-greeting';
import { latestHomeReflection, type TrainingReflection } from './home-reflection';
import { DailyActivityManagerSheet } from './DailyActivityManagerSheet';
import { firstDayRoutineItemId } from './routine-first-day';
import type { RoutineDraft, RoutineDraftConflict, RoutineDraftRecovery } from './daily-activity-recovery';
import { homeTrainingJourneyDisplay, trainingFeedbackAction, type HomeTrainingProgressionSummary, type PendingTrainingProgression } from '../training/training-progression';

import type { HomeDailyTrainingOption } from './daily-training-options';

type Destination = 'log' | 'training' | 'knowledge' | 'health' | 'planned-health';
type LoadState = 'loading' | 'ready' | 'error';
const HOME_DAILY_PREVIEW_LIMIT = 3;
export type { HomeDailyTrainingOption } from './daily-training-options';
export type HomeDailyFixtureItem = {
  id: string;
  label: string;
  detail?: string;
  category: import('../../components/ui').IconCategory;
  completed: boolean;
  destination: 'log' | 'training' | 'knowledge';
  kind?: 'routine' | 'training';
  routineId?: string;
  routineLabel?: string;
};

export function HomeScreen({ dog, history, onOpenWeek, onJourney, quickLog, trivia, publishedFaqs = [], content, contentState, events, logState = 'loading', logPendingOrUnknown = false, trainingState = 'loading', nextStep, reviewTrainingStep = false, today: todayValue,
  onOpenDogProfile, onOpenDevelopment,
  dailyFixture, dailyState = 'hidden', dailyDateKey = '', dailyScopeKey, dailyActivities = [], routineTemplates = [], routineDaySkips = [], dailyTrainingOptions = [], dailyTrainingOptionsState = 'ready',
  dailyRefreshing = false, dailyRefreshError = false,
  dailyMutationBusy = false, dailyMutationKey = '', dailyMutationMessage = '', dailyMutationError = false, onRetryDaily,
  routineRecovery = null, onRoutineRecoveryChange,
  onOpenChecklist, onOpenProgress, onOpenTrainingStep,
  onCreateRoutine, onUpdateRoutine, onDeleteRoutine, onAddRoutineToDay, onRemoveRoutineFromDay,
  onSetRoutineCompletion, onAddTrainingToDay, onRemoveTrainingFromDay, onRetryDailyMutation, onGo, onOpenContent, onRetryContent,
  trainingProgression, trainingProgressionState = 'ready', pendingProgression, trainingReflection = null, nextTrainingSuggestion, onOpenTrainingJourney, onOpenLogEvent, onRetryProgression, onRetryTrainingProgressionRead }: {
  dog: OwnedDog;
  ownedDogs?: readonly OwnedDog[];
  onSelectDog?: (dogId: string) => void;
  onAddDog?: () => void;
  openDogSwitcherInitially?: boolean;
  onDogSwitcherInitiallyOpened?: () => void;
  breed?: string;
  today?: string;
  history?: JourneyHistory;
  onOpenWeek?: () => void;
  onJourney?: () => void;
  quickLog?: HomeLogActions;
  trivia?: { day: string; scope: string };
  publishedFaqs?: readonly PublishedFaq[];
  events: readonly LogEvent[];
  healthHistory?: readonly HealthHistoryRecord[];
  healthHistoryState?: LoadState;
  plans?: readonly PlannedHealthRecord[];
  content: readonly HomeContent[];
  contentState: LoadState;
  logState?: LoadState;
  logPendingOrUnknown?: boolean;
  planState?: LoadState;
  trainingState?: LoadState;
  nextStep?: string;
  reviewTrainingStep?: boolean;
  trainingProgression?: HomeTrainingProgressionSummary | null;
  trainingProgressionState?: 'ready' | 'error';
  pendingProgression?: PendingTrainingProgression | null;
  trainingReflection?: TrainingReflection | null;
  nextTrainingSuggestion?: { programId: string; programTitle: string; stepId: string; stepTitle: string } | null;
  dailyFixture?: readonly HomeDailyFixtureItem[];
  dailyState?: 'hidden' | 'loading' | 'ready' | 'partial' | 'error';
  dailyRefreshing?: boolean;
  dailyRefreshError?: boolean;
  dailyDateKey?: string;
  dailyScopeKey?: string;
  dailyActivities?: readonly HomeDailyActivity[];
  routineTemplates?: readonly DailyRoutine[];
  routineDaySkips?: readonly DailyRoutineDaySkip[];
  dailyTrainingOptions?: readonly HomeDailyTrainingOption[];
  dailyTrainingOptionsState?: 'ready' | 'error';
  dailyMutationBusy?: boolean;
  dailyMutationKey?: string;
  dailyMutationMessage?: string;
  dailyMutationError?: boolean;
  onOpenChecklist?: () => void;
  onOpenProgress?: () => void;
  onOpenDevelopment?: () => void;
  onOpenDogProfile?: () => void;
  onOpenTrainingStep?: (programId: string, stepId: string, returnPage: 'home' | 'checklist') => void;
  onOpenTrainingJourney?: (programVersionId: string, stepId?: string) => void;
  onOpenLogEvent?: (eventId: string) => void;
  onRetryProgression?: (programVersionId: string) => void;
  onRetryTrainingProgressionRead?: () => void;
  onRetryDaily?: () => void;
  onCreateRoutine?: (routine: DailyRoutineCreateInput) => Promise<{ status: 'saved' | 'failed' | 'unknown' } | void>;
  onUpdateRoutine?: (routine: DailyRoutine, label: string, checklist: DailyRoutineChecklistItem[], repeat: DailyRoutineRepeatValues) => Promise<DailyRoutineWriteResult | void>;
  onDeleteRoutine?: (routine: DailyRoutine) => Promise<{ status: 'saved' | 'failed' | 'unknown' } | void>;
  onAddRoutineToDay?: (routine: DailyRoutine) => void;
  onRemoveRoutineFromDay?: (row: DailyRoutineDay, routine: DailyRoutine) => void;
  onSetRoutineCompletion?: (row: DailyRoutineDay, itemId: string, completed: boolean) => void;
  onAddTrainingToDay?: (option: HomeDailyTrainingOption) => void;
  onRemoveTrainingFromDay?: (row: DailyTrainingSelection) => void;
  onRetryDailyMutation?: () => void;
  routineRecovery?: RoutineDraftRecovery | null;
  onRoutineRecoveryChange?: (draft: RoutineDraft | null, conflict: RoutineDraftConflict | null) => void;
  onGo: (page: Destination) => void;
  onOpenContent: (id: string) => void;
  onRetryContent: () => void;
}) {
  const [openDay, setOpenDay] = useState<string | null>(null);
  const [managerVisible, setManagerVisible] = useState(() => Boolean(routineRecovery?.draft));
  const [focusRoutineId, setFocusRoutineId] = useState<string | null>(() => routineRecovery?.draft.routineId ?? null);
  const [firstDayFlowScope, setFirstDayFlowScope] = useState('');
  const [firstDayFocusItemId, setFirstDayFocusItemId] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();
  const [progressPulse] = useState(() => new Animated.Value(1));
  useEffect(() => {
    progressPulse.stopAnimation();
    progressPulse.setValue(1);
    return () => progressPulse.stopAnimation();
  }, [dailyDateKey, dailyScopeKey, dog.id, managerVisible, progressPulse, reducedMotion]);
  const animateProgress = useCallback(() => {
    if (reducedMotion) return;
    progressPulse.stopAnimation();
    progressPulse.setValue(0);
    Animated.timing(progressPulse, {
      toValue: 1, duration: tokens.motion.check + tokens.motion.release,
      easing: Easing.linear, useNativeDriver: true,
    }).start();
  }, [progressPulse, reducedMotion]);
  const [reviewCompletion, setReviewCompletion] = useState<Record<string, boolean>>(() => Object.fromEntries((dailyFixture ?? []).map((item) => [item.id, item.completed])));
  const { width: viewportWidth, fontScale } = useWindowDimensions();
  const compactDailyHeading = viewportWidth <= 360 || fontScale >= 1.25;
  const now = new Date();
  const evening = now.getHours() < 5 || now.getHours() >= 18;
  const today = todayValue ?? localDate();
  const focus = dayFocus(dog, today);
  const theme = focus.arrival || focus.special ? null : weekTheme(homeAgeInWeeks(dog.birth_date, today));
  const age = automaticDogAge(dog.birth_date, today);
  const week = history && history.dogId === dog.id ? weekHighlights(history, mondayOf(today), today) : null;
  const relevantContent = contentState === 'ready'
    ? content.filter((item) => item.contentType !== 'training_program' && item.recommended !== false).sort(compareReading)[0]
    : undefined;
  const tipReason = readingReason(relevantContent?.readingMatch);
  const tipLabel = [`Tips för ${dog.name}`, relevantContent?.title, tipReason].filter(Boolean).join(', ');
  const pageLabel = 'Hem';
  const dailyProgress = selectDailyProgress(dailyActivities, dailyState === 'hidden' ? 'unknown' : dailyState);
  const fixtureProgress = dailyFixture
    ? selectDailyProgress(dailyFixture.map((item) => ({ ...item, completed: reviewCompletion[item.id] ?? item.completed })), 'ready')
    : undefined;
  const checklistCoverage = fixtureProgress?.coverage ?? dailyProgress.coverage;
  const checklistTotal = fixtureProgress?.totalCount ?? dailyProgress.totalCount;
  const checklistCompleted = fixtureProgress?.completedCount ?? dailyProgress.completedCount;
  const trainingJourneyDisplay = homeTrainingJourneyDisplay(trainingProgression ?? null, trainingProgressionState, pendingProgression ?? null);
  const availableTrainingSuggestion = trainingState === 'ready' && trainingProgressionState === 'ready'
    && !trainingJourneyDisplay.summary && !trainingJourneyDisplay.pending && onOpenTrainingJourney
    ? nextTrainingSuggestion : null;
  const suggestedTraining = contentState === 'ready' && !relevantContent ? availableTrainingSuggestion : null;
  const compactJourney = trainingJourneyDisplay.summary && !trainingJourneyDisplay.pending
    && trainingJourneyDisplay.summary.journey.state !== 'paused'
    && trainingJourneyDisplay.summary.programTitle && trainingJourneyDisplay.summary.activeStepTitle && onOpenTrainingJourney
    ? trainingJourneyDisplay.summary : null;
  const followUp = compactJourney?.followUp;
  const trainingAction = followUp?.kind === 'advance' ? 'Nästa övning' : followUp?.kind === 'discover' ? 'Prova ett nytt program'
    : followUp?.kind === 'adapt' ? trainingFeedbackAction[followUp.feedback]
    : followUp?.kind === 'repeat' ? 'Öva igen' : 'Fortsätt träna';
  const pausedJourney = trainingJourneyDisplay.summary?.journey.state === 'paused'
    && !trainingJourneyDisplay.pending && trainingJourneyDisplay.summary.programTitle && onOpenTrainingJourney
    ? trainingJourneyDisplay.summary : null;
  const showJustNowTraining = Boolean(contentState === 'ready' && nextStep && trainingState === 'ready' && !suggestedTraining);
  const hasJustNowAction = contentState === 'ready' && Boolean(relevantContent || suggestedTraining || showJustNowTraining);
  const reflection = logState === 'ready' && !logPendingOrUnknown ? latestHomeReflection(events, dog.id) : null;
  const showTrainingReflection = Boolean(trainingReflection && onOpenTrainingJourney
    && trainingReflection.programVersionId !== compactJourney?.journey.program_version_id);
  const reflectionMessage = showTrainingReflection && trainingReflection ? `${trainingReflection.label} · ${trainingReflection.date}` : logState === 'loading' ? 'Historiken hämtas.' : logState === 'error'
    ? 'Historiken kunde inte hämtas just nu.' : logPendingOrUnknown ? 'En ändring i loggen behöver kontrolleras.' : reflection
      ? `${reflection.label} · ${reflection.date}` : 'Ingen sparad aktivitet att visa.';

  const emptyDay = !dailyFixture && dailyState === 'ready' && checklistCoverage === 'empty';
  const dayId = JSON.stringify([dailyScopeKey, dog.id, dailyDateKey || today]);
  const canFold = checklistCoverage === 'complete' && !dailyMutationBusy && !dailyMutationError && !dailyRefreshError;
  const showTasks = !canFold || openDay === dayId;
  const showHistory = showTrainingReflection || Boolean(reflection) || logState !== 'ready' || logPendingOrUnknown;
  const tipImage = relevantContent
    ? knowledgeImageForGuide(relevantContent) ?? editorialImageForGuide(relevantContent)
    : suggestedTraining || showJustNowTraining ? require('../../../assets/images/library-home-training.jpg')
      : require('../../../assets/images/library-window.jpg');

  function openManager(routineId: string | null = null, firstDay = false) {
    setFocusRoutineId(routineId);
    setFirstDayFlowScope(firstDay ? `${dailyScopeKey ?? ''}:${dog.id}:${dailyDateKey}` : '');
    setManagerVisible(true);
  }

  usePageStart(managerVisible ? 'routines' : null);
  if (managerVisible) return <DailyActivityManagerSheet key={`${dailyScopeKey ?? ''}:${dailyDateKey}:${focusRoutineId ?? 'all'}:${managerVisible}`}
      visible={managerVisible} dailyScopeKey={dailyScopeKey} onClose={() => { setManagerVisible(false); setFirstDayFlowScope(''); }} focusRoutineId={focusRoutineId}
      firstDayFlow={Boolean(firstDayFlowScope && firstDayFlowScope === `${dailyScopeKey ?? ''}:${dog.id}:${dailyDateKey}`)} dogId={dog.id} dateKey={dailyDateKey} dailyState={dailyState}
      dailyRefreshing={dailyRefreshing} dailyRefreshError={dailyRefreshError} onConfirmedFirstDay={(intent) => {
        const itemId = firstDayRoutineItemId(intent, { dailyScopeKey, dogId: dog.id, dateKey: dailyDateKey, activities: dailyActivities });
        if (itemId) {
          setOpenDay(dayId);
          setFirstDayFocusItemId(itemId);
          setManagerVisible(false);
          setFirstDayFlowScope('');
        }
      }}
      routineRecovery={routineRecovery} onRoutineRecoveryChange={onRoutineRecoveryChange}
      activities={dailyActivities} routines={routineTemplates} routineDaySkips={routineDaySkips} trainingOptions={dailyTrainingOptions} trainingOptionsState={dailyTrainingOptionsState}
      busy={dailyMutationBusy} mutationMessage={dailyMutationMessage} mutationError={dailyMutationError}
      onRetryMutation={onRetryDailyMutation} onCreateRoutine={onCreateRoutine} onUpdateRoutine={onUpdateRoutine}
      onDeleteRoutine={onDeleteRoutine} onAddRoutineToDay={onAddRoutineToDay} onRemoveRoutineFromDay={onRemoveRoutineFromDay}
      onAddTrainingToDay={onAddTrainingToDay} onRemoveTrainingFromDay={onRemoveTrainingFromDay} onGoTraining={() => onGo('training')} />;

  return <View style={styles.page} accessibilityLabel={pageLabel}>
    <View style={styles.identity}>
      <View style={styles.greeting}>
        <View style={styles.greetingCopy}>
          <View style={styles.greetingTitleRow}>
            <Text style={styles.greetingTitle} accessibilityRole="header">{homeGreetingAt(now)}</Text>
            {viewportWidth > 360 ? <Ionicons name={evening ? 'moon' : 'sunny'} size={tokens.size.iconSm}
              color={evening ? tokens.colors.destination.knowledge.icon : tokens.colors.home.sun} accessibilityElementsHidden /> : null}
          </View>
          <View style={styles.dogDetails}>
            <View style={styles.dogNameRow}>
              <Text style={[styles.dogName, dog.name.length >= 11 && styles.longDogName]}>{dog.name}</Text>
              <Text style={styles.dogMeta}>{age?.label ?? 'Ålder saknas'}</Text>
            </View>
            {onOpenDevelopment ? <MotionPressable accessibilityRole="button"
              accessibilityLabel={`Visa utveckling för ${dog.name}`} onPress={onOpenDevelopment}
              style={({ pressed }) => [styles.developmentLink, pressed && styles.portraitPressed]}>
              <Text style={styles.developmentLabel}>Utveckling</Text>
              <Ionicons name="arrow-forward" size={tokens.size.iconSm} color={tokens.colors.home.greenStrong}
                accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
            </MotionPressable> : null}
          </View>
        </View>
      </View>
      <MotionPressable style={({ pressed }) => [styles.dogPortrait, pressed && styles.portraitPressed]}
        accessibilityRole="button" accessibilityLabel={`Öppna hundprofil för ${dog.name}`}
        accessibilityHint="Visa hundens uppgifter och redigeringsval"
        onPress={onOpenDogProfile} testID="home-dog-portrait"
        >
        <View style={styles.portraitHalo} />
        <View style={styles.portraitPhotoClip}>
          <Image source={require('../../../assets/images/home-dog-portrait-placeholder.jpg')}
            style={styles.dogImage} resizeMode="cover" accessible={false} accessibilityElementsHidden importantForAccessibility="no" />
        </View>
        <View style={styles.profileBadge} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Ionicons name="paw" size={tokens.size.iconSm} color={tokens.colors.onPrimary} />
        </View>
      </MotionPressable>
    </View>

    {week && onOpenWeek ? <HomeWeek evening={evening} pending={quickLog?.mutation?.status === 'pending'} week={week} name={dog.name} onPress={onOpenWeek}
      showWalk={showTrainingReflection || reflection?.label !== 'Promenad'} /> : null}

    <Card variant="home" accessibilityLabel="Dagens uppgifter">
      {showTasks && checklistCoverage === 'complete' ? <VerticalProgress testID="home-vertical-progress" done={checklistCompleted} total={checklistTotal}
        accessibilityLabel={`${checklistCompleted} av ${checklistTotal} dagsuppgifter klara`} /> : null}
      <View style={styles.dailyCardContent}>
        <View style={[styles.dailyHeading, compactDailyHeading && styles.dailyHeadingStacked]}>
          {canFold ? <MotionPressable testID="home-toggle-tasks" accessibilityRole="button"
            accessibilityLabel={showTasks ? 'Dölj dagens uppgifter' : 'Visa dagens uppgifter'}
            accessibilityState={{ expanded: showTasks }} aria-expanded={showTasks}
            onPress={() => setOpenDay(showTasks ? null : dayId)}
            style={({ pressed }) => [styles.dailyToggle, compactDailyHeading && styles.dailyToggleStacked, pressed && styles.headingPressed]}>
            <Text style={styles.dailyTitle}>Dagens uppgifter</Text>
            {dailyRefreshing && !showTasks ? <ActivityIndicator accessibilityRole="progressbar"
              accessibilityLabel="Dagens uppgifter uppdateras" size="small" color={tokens.colors.home.textMuted} /> : null}
            <Ionicons name={showTasks ? 'chevron-up' : 'chevron-down'} size={tokens.size.iconSm}
              color={tokens.colors.home.greenStrong} accessibilityElementsHidden />
          </MotionPressable> : <Text style={[styles.dailyTitle, compactDailyHeading && styles.dailyTitleFull]} accessibilityRole="header">Dagens uppgifter</Text>}
          <View style={styles.dailyHeadingActions}>
            <ProgressControl pulse={progressPulse} coverage={checklistCoverage} completed={checklistCompleted} total={checklistTotal} onPress={onOpenProgress} />
          </View>
        </View>
        {dailyRefreshError && dailyState === 'ready' ? <View style={styles.dailyRefreshError} accessibilityLiveRegion="polite">
          <Text style={styles.emptyText}>Uppdateringen kunde inte hämtas. Du ser senast hämtade uppgifter.</Text>
          {onRetryDaily ? <Button variant="tertiary" label="Försök igen" accessibilityLabel="Försök uppdatera dagens uppgifter igen" onPress={onRetryDaily} /> : null}
        </View> : null}
        {showTasks ? <View testID="home-task-preview" style={styles.taskPreview}>
          {dailyFixture ? <>
            <ReviewDailyFixture items={dailyFixture} completion={reviewCompletion} refreshing={dailyRefreshing} onCompletionChange={setReviewCompletion} onGo={onGo} onOpenRoutine={(routineId) => openManager(routineId)} />
          </> : dailyState === 'loading' ? <>
            <Skeleton shape="row" lines={2} />
          </> : dailyState === 'error' ? <>
            <View style={styles.dailyState}>
              <Text style={styles.emptyText}>Dagens uppgifter kunde inte hämtas. Ingen status räknas just nu.</Text>
              {onRetryDaily ? <Button variant="tertiary" label="Hämta dagens uppgifter igen" accessibilityLabel="Hämta dagens uppgifter igen" onPress={onRetryDaily} /> : null}
            </View>
          </> : dailyProgress.coverage === 'unknown' || dailyProgress.coverage === 'partial' ? <>
            <View style={styles.dailyState}>
                <Text style={styles.emptyText}>Dagens uppgifter är inte tillgängliga ännu.</Text>
                {onRetryDaily ? <Button variant="tertiary" label="Hämta dagens uppgifter" accessibilityLabel="Hämta dagens uppgifter" onPress={onRetryDaily} /> : null}
            </View>
          </> : dailyProgress.coverage === 'empty' ? <>
            <View style={styles.dailyState}>
                {dailyRefreshing ? <ActivityIndicator accessibilityRole="progressbar" accessibilityLabel="Dagens uppgifter uppdateras" size="small" color={tokens.colors.home.textMuted} /> : null}
                <Text style={styles.emptyText}>Inget planerat idag.</Text>
            </View>
          </> : dailyProgress.coverage === 'complete' ? <>
            {dailyRefreshing ? <ActivityIndicator accessibilityRole="progressbar" accessibilityLabel="Dagens uppgifter uppdateras" size="small" color={tokens.colors.home.textMuted} /> : null}
            <View style={styles.dailyList}>
              {dailyProgress.activities.slice(0, HOME_DAILY_PREVIEW_LIMIT).map((item) => {
                const routineDay = item.routineDay;
                const itemMutationKey = routineDay && item.routineItemId ? `complete-routine:${routineDay.id}:${item.routineItemId}` : '';
                const itemMutation = Boolean(itemMutationKey && dailyMutationKey === itemMutationKey);
                const isReadbackError = itemMutation && dailyMutationMessage.startsWith('Ändringen sparades, men dagens lista');
                return <DailyActivityItem key={item.id} variant="home" kind={item.kind} label={item.label} routineLabel={item.routineLabel} icon={item.icon} showRoutineIcon={item.kind === 'routine'}
                  focusCheckbox={item.routineItemId === firstDayFocusItemId && Boolean(firstDayFocusItemId)}
                  onCheckboxFocused={() => setFirstDayFocusItemId(null)}
                  accessibilityLabel={item.kind === 'routine' ? `Rutin ${item.routineLabel ?? ''}, punkt ${item.label}` : `Träningsuppgift: ${item.label}`}
                  feedbackKey={routineDay ? `${routineDay.dog_id}:${routineDay.date_key}:${routineDay.id}:${item.routineItemId}` : undefined}
                  confirmed={dailyState === 'ready' && !dailyMutationBusy && !dailyMutationError}
                  onConfirmedCheck={onOpenProgress && !dailyRefreshError ? animateProgress : undefined}
                  completed={item.completed} pending={itemMutation && dailyMutationBusy}
                  statusMessage={itemMutation ? dailyMutationMessage : ''} statusError={itemMutation && dailyMutationError}
                  onToggle={routineDay ? () => item.routineItemId && onSetRoutineCompletion?.(routineDay, item.routineItemId, !item.completed) : undefined}
                  onOpen={item.kind === 'training'
                    ? () => item.programId && item.stepId && onOpenTrainingStep
                      ? onOpenTrainingStep(item.programId, item.stepId, 'home')
                      : onGo('training')
                    : () => openManager(routineDay?.routine_id ?? null)}
                  onRetry={itemMutation ? (onRetryDailyMutation ?? (isReadbackError ? onRetryDaily : undefined)) : undefined} />;
              })}
            </View>
          </> : null}
        </View> : null}
      </View>
      {showTasks ? <View style={styles.dayActions}>
        {emptyDay && onCreateRoutine ? <MotionPressable accessibilityRole="button"
          accessibilityLabel="Planera dagen" accessibilityHint="Öppnar rutiner och aktiviteter" onPress={() => openManager(null, true)}
          style={({ pressed }) => [styles.planDay, pressed && styles.portraitPressed]}>
          <Ionicons name="add" size={tokens.size.iconSm} color={editorial.colors.ink} accessibilityElementsHidden />
          <Text style={styles.planDayLabel}>Planera dagen</Text>
        </MotionPressable> : null}
        <ChecklistControl onPress={onOpenChecklist} />
        {!dailyFixture && checklistCoverage === 'complete' && dailyState === 'ready' && onCreateRoutine ? (
          <MotionPressable accessibilityRole="button" accessibilityLabel="Planera dagen" testID="home-plan-routines"
            accessibilityHint="Öppnar rutiner och aktiviteter" onPress={() => openManager()}
            style={({ pressed }) => [styles.planDay, styles.planMore, pressed && styles.portraitPressed]}>
            <Ionicons name="add" size={tokens.size.iconSm} color={tokens.colors.home.greenStrong} accessibilityElementsHidden />
            <Text style={styles.showChecklistText}>Planera</Text>
          </MotionPressable>
        ) : null}
      </View> : null}
    </Card>

    {quickLog ? <HomeQuickLog key={dog.id + today} actions={quickLog} ready={logState === 'ready'}
      events={events.filter((event) => event.dogId === dog.id)} onMore={() => onGo('log')} />
      : <View style={styles.actionsSection} accessibilityLabel="Vad vill du göra nu?">
      <View style={[styles.actions, compactDailyHeading && styles.actionsWrapped]}>
        <DestinationTile destination="log" compact variant="home" onPress={() => onGo('log')} />
        <DestinationTile destination="training" compact variant="home" onPress={() => onGo('training')} />
        <DestinationTile destination="knowledge" compact variant="home" onPress={() => onGo('knowledge')} />
      </View>
    </View>}

    {onJourney && <MotionPressable accessibilityRole="button" accessibilityLabel={(theme?.title ?? focus.title) + '. ' + (theme?.action ?? focus.prompt) + '. Öppna veckorapport och minnen'}
      onPress={onJourney} style={styles.dayFocus}>
      <View style={styles.greeting}>
        <Text style={styles.focusTitle}>{theme?.title ?? focus.title} · {focus.stage}</Text>
        <Text style={styles.body}>{theme?.action ?? focus.prompt}</Text>
        <Text style={styles.focusLink}>Veckorapport och minnen</Text>
      </View>
      <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.primary} />
    </MotionPressable>}

    <Card variant="home" accessibilityLabel={tipLabel} onPress={contentState !== 'ready' ? undefined : relevantContent ? () => onOpenContent(relevantContent.id)
      : suggestedTraining ? () => onOpenTrainingJourney?.(suggestedTraining.programId, suggestedTraining.stepId)
        : showJustNowTraining ? () => onGo('training') : undefined}>
      <View style={[styles.currentTip, relevantContent && styles.featuredTip]} testID="home-just-now">
        {relevantContent ? <View style={styles.featuredTipImage}>
          <KnowledgeImage source={tipImage} focus={knowledgeImageFocusForGuide(relevantContent, tipImage)} />
        </View> : <Image source={tipImage} style={styles.tipImage} resizeMode="cover"
          accessible={false} accessibilityElementsHidden importantForAccessibility="no" />}
        <View style={[styles.tipDetailRow, relevantContent && styles.featuredTipDetails]}>
          <View style={styles.tipCopy}>
            <View style={styles.currentCardEyebrow}>
              <Ionicons name="bulb" size={tokens.size.iconSm} color={tokens.colors.home.bulb} accessibilityElementsHidden />
              <Text style={styles.currentCardEyebrowText}>{tipReason ?? `Just nu med ${dog.name}`}</Text>
            </View>
            {relevantContent ? <Text style={styles.tipTitle}>{relevantContent.title}</Text>
              : suggestedTraining ? <Text style={styles.tipTitle} numberOfLines={2}>{suggestedTraining.stepTitle}</Text>
                : showJustNowTraining ? <Text style={styles.tipTitle}>Utforska träning</Text> : null}
            {contentState === 'loading' ? <Skeleton shape="line" lines={1} /> : null}
            {contentState === 'error' ? <Text style={styles.body}>Artiklarna kunde inte hämtas just nu.</Text> : null}
            {!relevantContent && contentState === 'ready' && trainingState === 'loading' && !suggestedTraining ? <Skeleton shape="line" lines={1} /> : null}
            {!relevantContent && contentState === 'ready' && trainingState === 'error' && !suggestedTraining ? <Text style={styles.body}>Träningen kunde inte hämtas just nu. Öppna Träna för att försöka igen.</Text> : null}
            {!relevantContent && !suggestedTraining && contentState === 'ready' && trainingState === 'ready' && !showJustNowTraining ? <Text style={styles.body}>Inget nytt innehåll att visa just nu.</Text> : null}
            {contentState === 'error' ? <Button variant="tertiary" label="Hämta guider igen" accessibilityLabel="Hämta guider igen" onPress={onRetryContent} /> : null}
          </View>
          {hasJustNowAction ? <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.home.textMuted} accessibilityElementsHidden /> : null}
        </View>
      </View>
    </Card>

    {availableTrainingSuggestion && !suggestedTraining ? <Card variant="home"
      onPress={() => onOpenTrainingJourney?.(availableTrainingSuggestion.programId, availableTrainingSuggestion.stepId)}
      accessibilityLabel={`Öppna nästa övning: ${availableTrainingSuggestion.stepTitle} i ${availableTrainingSuggestion.programTitle}`}>
      <View style={styles.compactJourneyRow} testID="home-training-suggestion">
        <Ionicons name="school-outline" size={tokens.size.iconSm} color={tokens.colors.home.greenStrong} accessibilityElementsHidden />
        <View style={styles.compactJourneyCopy}>
          <Text style={styles.compactJourneyTitle} numberOfLines={2}>{availableTrainingSuggestion.stepTitle}</Text>
          <Text style={styles.compactJourneyMeta} numberOfLines={2}>Nästa övning · {availableTrainingSuggestion.programTitle}</Text>
        </View>
        <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.home.textMuted} accessibilityElementsHidden />
      </View>
    </Card> : null}

    {compactJourney ? <Card variant="home"
      onPress={() => onOpenTrainingJourney?.(followUp?.programId ?? compactJourney.journey.program_version_id,
        followUp?.kind === 'advance' ? undefined : followUp?.stepId ?? compactJourney.journey.active_step_id)}
      accessibilityLabel={`${trainingAction}: ${followUp?.stepTitle ?? compactJourney.activeStepTitle}, ${followUp?.programTitle ?? compactJourney.programTitle}`}>
      <View style={styles.compactJourneyRow} testID="home-training-journey">
        <Ionicons name="paw" size={tokens.size.iconSm} color={tokens.colors.home.greenStrong} accessibilityElementsHidden />
        <View style={styles.compactJourneyCopy}>
          <Text style={styles.compactJourneyTitle}>{followUp?.stepTitle ?? compactJourney.activeStepTitle}</Text>
          <Text style={styles.compactJourneyMeta}>{trainingAction} · {followUp?.programTitle ?? compactJourney.programTitle}</Text>
        </View>
        <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.home.textMuted} accessibilityElementsHidden />
      </View>
    </Card> : null}

    {!compactJourney && !pausedJourney
      && (trainingJourneyDisplay.summary || trainingJourneyDisplay.pending || trainingJourneyDisplay.readError && trainingState === 'ready') ? <Card variant="home">
      <View style={styles.trainingJourneyCard} testID="home-training-journey">
      {trainingJourneyDisplay.summary ? <>
        {trainingJourneyDisplay.summary.programTitle ? <Text style={styles.trainingJourneyProgram}>{trainingJourneyDisplay.summary.programTitle}</Text> : null}
        {trainingJourneyDisplay.summary.activeStepTitle && trainingJourneyDisplay.summary.journey.state !== 'paused'
          ? <Text style={styles.body}>Aktivt steg: {trainingJourneyDisplay.summary.activeStepTitle}</Text>
          : trainingJourneyDisplay.summary.journey.state === 'paused'
            ? <Text style={styles.body}>Träningsresan är pausad.</Text>
            : <Text style={styles.emptyText}>Det sparade programmet eller steget är inte tillgängligt. Instruktioner visas inte.</Text>}
        <View style={styles.trainingJourneyCountsInline}>
          <Text style={styles.trainingJourneyCount}>{loggedSessionsLabel(trainingJourneyDisplay.summary.loggedSessions)}</Text>
          <Text style={styles.trainingJourneyCount}>{milestonesLabel(trainingJourneyDisplay.summary.confirmedMilestones)}</Text>
        </View>
        {trainingJourneyDisplay.summary.programTitle && trainingJourneyDisplay.summary.activeStepTitle ? <Button variant="tertiary"
          label={trainingJourneyDisplay.summary.journey.state === 'paused' ? 'Öppna träningen' : 'Fortsätt träningsresan'}
          accessibilityLabel={`${trainingJourneyDisplay.summary.journey.state === 'paused' ? 'Öppna träningen' : 'Fortsätt träningsresan'}: ${trainingJourneyDisplay.summary.programTitle}, ${trainingJourneyDisplay.summary.activeStepTitle}`}
          onPress={() => onOpenTrainingJourney?.(trainingJourneyDisplay.summary!.journey.program_version_id,
            trainingJourneyDisplay.summary!.journey.state === 'paused' ? undefined : trainingJourneyDisplay.summary!.journey.active_step_id)} /> : null}
      </> : trainingJourneyDisplay.readError && trainingState === 'ready' ? <>
        <Text style={styles.emptyText}>Träningsresan kunde inte hämtas. Inga framsteg visas som sparade.</Text>
        {onRetryTrainingProgressionRead ? <Button variant="tertiary" label="Kontrollera träningsresan igen"
          accessibilityLabel="Kontrollera träningsresan igen" onPress={onRetryTrainingProgressionRead} /> : null}
      </> : null}
      {trainingJourneyDisplay.pending?.status === 'pending' ? <Text style={styles.emptyText} accessibilityLiveRegion="polite">Ändringen av träningsresan sparas.</Text> : null}
      {trainingJourneyDisplay.pending?.status === 'unknown' ? <View style={styles.trainingJourneyPending}>
        <Text style={styles.emptyText}>Den senaste ändringen behöver kontrolleras. Den räknas inte som sparad ännu.</Text>
        {onRetryProgression ? <Button variant="tertiary" label="Kontrollera samma ändring igen"
          accessibilityLabel="Kontrollera samma träningsändring igen"
          onPress={() => onRetryProgression(trainingJourneyDisplay.pending!.action.programVersionId)} /> : null}
      </View> : null}
      </View>
    </Card> : null}

    {pausedJourney
      ? <MotionPressable accessibilityRole="button" accessibilityLabel={`Öppna pausad träningsresa: ${pausedJourney.programTitle}`}
        onPress={() => onOpenTrainingJourney?.(pausedJourney.journey.program_version_id)}
        style={({ pressed }) => [styles.compactJourneyRow, styles.pausedJourneyRow, pressed && styles.headingPressed]}>
        <Ionicons name="pause-circle-outline" size={tokens.size.iconSm} color={tokens.colors.home.textMuted} accessibilityElementsHidden />
        <View style={styles.compactJourneyCopy}>
          <Text style={styles.compactJourneyTitle} numberOfLines={2}>{pausedJourney.programTitle}</Text>
          <Text style={styles.compactJourneyMeta} numberOfLines={2}>Pausad träningsresa · {loggedSessionsLabel(pausedJourney.loggedSessions)}</Text>
        </View>
        <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.home.textMuted} accessibilityElementsHidden />
      </MotionPressable> : null}

    {trivia ? <DailyTrivia key={trivia.scope + trivia.day} day={trivia.day} /> : null}
    <DailyTips key={dog.id + today} today={today} published={publishedFaqs} ageWeeks={homeAgeInWeeks(dog.birth_date, today)}
      beforeHome={Boolean(dog.expected_homecoming_date && dog.expected_homecoming_date > today)} />
    {showHistory ? <MotionPressable onPress={() => {
      if (showTrainingReflection && trainingReflection) onOpenTrainingJourney?.(trainingReflection.programVersionId, trainingReflection.stepId);
      else if (reflection && onOpenLogEvent) onOpenLogEvent(reflection.eventId);
      else onGo('log');
    }} accessibilityRole="button"
      accessibilityLabel={`${showTrainingReflection ? trainingReflection?.kind === 'milestone' ? 'Senaste delmål' : 'Senast tränat' : 'Senast loggat'}: ${reflectionMessage}. Öppna ${showTrainingReflection ? 'Träning' : 'Logga'}.`}
      style={({ pressed }) => [styles.historyRow, pressed && styles.headingPressed]}>
      <Ionicons name={showTrainingReflection ? 'school-outline' : 'time-outline'} size={tokens.size.iconSm} color={tokens.colors.home.textMuted} accessibilityElementsHidden />
      <View style={styles.historyCopy} testID="home-reflection">
        <Text style={styles.historyHeading}>{showTrainingReflection ? trainingReflection?.kind === 'milestone' ? 'Senaste delmål' : 'Senast tränat' : 'Senast loggat'}</Text>
        {logState === 'loading' && !showTrainingReflection
          ? <Skeleton shape="line" lines={1} />
          : <Text style={styles.historyText}>{reflectionMessage}</Text>}
      </View>
      <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.home.textMuted} accessibilityElementsHidden />
    </MotionPressable> : null}
  </View>;
}

function ReviewDailyFixture({ items, completion, refreshing, onCompletionChange, onGo, onOpenRoutine }: { items: readonly HomeDailyFixtureItem[]; completion: Readonly<Record<string, boolean>>; refreshing: boolean; onCompletionChange: (update: (current: Record<string, boolean>) => Record<string, boolean>) => void; onGo: (page: Destination) => void; onOpenRoutine: (routineId?: string | null) => void }) {
  const fixtureActivities = items.map((item) => ({ ...item, completed: completion[item.id] ?? item.completed }));
  const progress = selectDailyProgress(fixtureActivities, 'ready');
  if (progress.coverage === 'empty') return <View style={styles.dailyState}><Text style={styles.emptyText}>Inget planerat idag.</Text></View>;
  return <View style={styles.dailyList}>
    {refreshing ? <ActivityIndicator accessibilityRole="progressbar" accessibilityLabel="Dagens uppgifter uppdateras" size="small" color={tokens.colors.home.textMuted} /> : null}

    <View style={styles.activityRows}>{items.slice(0, HOME_DAILY_PREVIEW_LIMIT).map((item) => <DailyActivityItem key={item.id} variant="home"
      kind={item.kind ?? 'routine'} label={item.label} accessibilityLabel={item.label}
      completed={completion[item.id] ?? item.completed}
      onToggle={item.kind === 'training' ? undefined : () => onCompletionChange((current) => ({ ...current, [item.id]: !(current[item.id] ?? item.completed) }))}
      routineLabel={item.routineLabel}
      onOpen={() => item.kind === 'training' ? onGo('training') : onOpenRoutine(item.routineId)} />)}</View>
  </View>;
}

function ChecklistControl({ onPress }: { onPress?: () => void }) {
  return <MotionPressable testID="home-open-checklist" accessibilityRole="button" accessibilityLabel="Visa listan med dagens uppgifter"
    accessibilityHint="Visar alla uppgifter och val för att planera dagen."
    onPress={onPress} style={({ pressed }) => [styles.showChecklist, pressed && styles.headingPressed]}>
    <Text style={styles.showChecklistText}>Visa listan</Text>
    <Ionicons testID="home-open-checklist-chevron" name="chevron-forward" size={tokens.size.iconSm - tokens.spacing.xs}
      color={tokens.colors.home.greenStrong} accessibilityElementsHidden />
  </MotionPressable>;
}

function ProgressControl({ coverage, completed, total, onPress, pulse }: {
  pulse: Animated.Value;
  coverage: DailyProgressCoverage;
  completed: number;
  total: number;
  onPress?: () => void;
}) {
  const complete = coverage === 'complete';
  if (!onPress) return complete ? <Text accessibilityLabel={`${completed} av ${total} klara`} style={styles.dailyCount}>{completed}/{total}</Text> : null;
  return <MotionPressable testID="home-open-progress" accessibilityRole="button"
    accessibilityLabel={complete ? `${completed} av ${total} dagsuppgifter klara. Se dagens framsteg` : 'Se dagens framsteg'}
    accessibilityHint="Visar dagens sammanställning och hela aktivitetslistan."
    onPress={onPress} style={({ pressed }) => [styles.progressControl, pressed && styles.headingPressed]}>
    {complete ? <Text style={styles.progressControlText}>{completed}/{total}</Text> : null}
    <Animated.View testID="home-progress-pulse" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={{ transform: [
        { translateY: pulse.interpolate({ inputRange: [0, 0.32, 0.7, 1], outputRange: [0, -4, 1, 0] }) },
        { scale: pulse.interpolate({ inputRange: [0, 0.32, 0.7, 1], outputRange: [1, 1.24, 0.95, 1] }) },
        { rotate: pulse.interpolate({ inputRange: [0, 0.32, 0.7, 1], outputRange: ['0deg', '8deg', '-4deg', '0deg'] }) },
      ] }}>
      <Ionicons name="stats-chart" size={tokens.size.iconSm} color={tokens.colors.home.greenStrong} />
    </Animated.View>
  </MotionPressable>;
}

function loggedSessionsLabel(count: number): string {
  return `${count} ${count === 1 ? 'loggat' : 'loggade'} pass`;
}

function milestonesLabel(count: number): string {
  return `${count} delmål ${count === 1 ? 'bekräftat' : 'bekräftade'} av dig`;
}

const portraitSize = 118;
const styles = StyleSheet.create({
  dayFocus: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: tokens.spacing.lg, borderRadius: tokens.radius.lg, backgroundColor: tokens.colors.selectedSurface },
  focusTitle: { ...tokens.typography.label, color: tokens.colors.textPrimary, marginBottom: 4 },
  focusLink: { ...tokens.typography.caption, color: tokens.colors.primary, fontWeight: '700', marginTop: 6 },
  page: { gap: tokens.spacing.lg, paddingTop: tokens.spacing.xs, paddingBottom: tokens.layout.sectionGap, marginHorizontal: -tokens.layout.pageInset, paddingHorizontal: tokens.layout.pageInset, backgroundColor: tokens.colors.home.canvas },
  identity: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.md },
  greeting: { flex: 1, minWidth: 0, minHeight: tokens.size.quickLogCompactHeight, justifyContent: 'center' },
  greetingCopy: { minWidth: 0 },
  greetingTitleRow: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.xs },
  greetingTitle: { ...editorial.typography.dateTitle, color: editorial.colors.muted, flexShrink: 1 },
  dogDetails: { alignItems: 'flex-start', gap: tokens.spacing.sm },
  dogNameRow: { width: '100%', flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: tokens.spacing.sm },
  dogName: { ...editorial.typography.compactScreenTitle, color: editorial.colors.ink, maxWidth: '100%' },
  longDogName: { ...editorial.typography.compactSection },
  dogMeta: { ...tokens.typography.body, color: tokens.colors.home.textMuted, maxWidth: '100%' },
  developmentLink: { flexDirection: 'row', alignItems: 'center', minHeight: tokens.size.touchMin, maxWidth: '100%',
    gap: tokens.spacing.sm, borderRadius: tokens.radius.full, paddingHorizontal: tokens.spacing.lg, backgroundColor: tokens.colors.selectedSurface },
  developmentLabel: { ...editorial.typography.button, color: tokens.colors.primary, flexShrink: 1 },
  dogPortrait: { width: portraitSize, height: portraitSize, flexShrink: 0, borderRadius: tokens.radius.full, marginRight: tokens.spacing.sm },
  portraitPressed: { opacity: 0.84 },
  portraitHalo: { position: 'absolute', top: -5, bottom: -5, left: -5, right: -5, borderRadius: tokens.radius.full, backgroundColor: editorial.colors.paper },
  portraitPhotoClip: { width: portraitSize, height: portraitSize, overflow: 'hidden', borderRadius: tokens.radius.full, backgroundColor: tokens.colors.home.canvas },
  dogImage: { width: portraitSize, height: portraitSize },
  profileBadge: { position: 'absolute', right: 0, bottom: 0, width: 36, height: 36, borderRadius: tokens.radius.full,
    borderWidth: 3, borderColor: editorial.colors.paper, backgroundColor: tokens.colors.primary, alignItems: 'center', justifyContent: 'center' },
  currentCard: { minWidth: 0 },
  currentTip: { minHeight: tokens.size.touchMin + tokens.spacing.md, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm },
  featuredTip: { flexDirection: 'column', alignItems: 'stretch', gap: tokens.spacing.md },
  featuredTipImage: { width: '100%', aspectRatio: 2, maxHeight: 190, borderRadius: tokens.radius.md, overflow: 'hidden', backgroundColor: tokens.colors.home.canvas },
  tipDetailRow: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm },
  featuredTipDetails: { flex: 0, flexBasis: 'auto', paddingHorizontal: tokens.spacing.xs, paddingBottom: tokens.spacing.xs },
  tipImage: { overflow: 'hidden', width: 92, height: 82, borderRadius: tokens.radius.sm, backgroundColor: tokens.colors.home.canvas },
  tipCopy: { flex: 1, minWidth: 0, gap: tokens.spacing.xs },
  tipTitle: { ...editorial.typography.compactCardTitle, color: tokens.colors.home.text },
  currentCardEyebrow: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm },
  currentCardEyebrowText: { ...tokens.typography.smallCaption, color: tokens.colors.home.textMuted, flex: 1 },
  trainingJourneyCard: { gap: tokens.spacing.xs },
  trainingJourneyProgram: { ...tokens.typography.label, color: tokens.colors.home.text },
  trainingJourneyCountsInline: { flexDirection: 'row', flexWrap: 'wrap', columnGap: tokens.spacing.sm, rowGap: tokens.spacing.xs },
  trainingJourneyCount: { ...tokens.typography.caption, color: tokens.colors.home.greenStrong, fontWeight: '700' },
  trainingJourneyPending: { gap: tokens.spacing.xs, paddingTop: tokens.spacing.xs },
  compactJourneyRow: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm },
  compactJourneyCopy: { flex: 1, minWidth: 0, gap: tokens.spacing.xs / 2 },
  compactJourneyTitle: { ...tokens.typography.label, color: tokens.colors.home.text, fontWeight: '700' },
  compactJourneyMeta: { ...tokens.typography.smallCaption, color: tokens.colors.home.textMuted },
  pausedJourneyRow: { minHeight: tokens.size.touchMin, paddingHorizontal: tokens.spacing.md, borderRadius: tokens.radius.md, backgroundColor: tokens.colors.home.card },
  historyRow: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm, paddingHorizontal: tokens.spacing.md, paddingVertical: tokens.spacing.sm, borderRadius: tokens.radius.md, backgroundColor: tokens.colors.home.card },
  historyCopy: { flex: 1, minWidth: 0, gap: tokens.spacing.xs / 2 },
  historyHeading: { ...tokens.typography.smallCaption, color: tokens.colors.home.textMuted },
  historyText: { ...tokens.typography.caption, color: tokens.colors.home.text },
  cardHeading: { ...tokens.typography.label, color: tokens.colors.home.text, flex: 1 },
  body: { ...tokens.typography.caption, color: tokens.colors.home.text, flexShrink: 1 },
  dailyCardContent: { gap: tokens.spacing.xs, paddingLeft: tokens.spacing.xs },
  dailyHeading: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.xs / 2 },
  dailyToggle: { flex: 1, flexDirection: 'row', alignItems: 'center', minHeight: tokens.size.touchMin,
    gap: tokens.spacing.sm, borderRadius: tokens.radius.md, paddingRight: tokens.spacing.sm },
  dailyToggleStacked: { flex: 0, alignSelf: 'stretch' },
  taskPreview: { gap: tokens.spacing.sm, paddingTop: tokens.spacing.xs },
  dailyHeadingStacked: { alignItems: 'stretch', flexDirection: 'column', gap: tokens.spacing.xs / 2 },
  dailyTitleFull: { flex: 0, alignSelf: 'stretch' },
  dailyHeadingActions: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', gap: tokens.spacing.xs / 2 },
  dailyTitle: { ...editorial.typography.dateTitle, color: editorial.colors.ink, flexShrink: 1 },
  dailyCount: { ...tokens.typography.caption, color: tokens.colors.home.textMuted, flexShrink: 0 },
  dayActions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: tokens.spacing.md },
  planMore: { backgroundColor: tokens.colors.selectedSurface },
  planDay: { minHeight: tokens.size.touchMin, flexDirection: 'row', gap: tokens.spacing.xs, alignItems: 'center', paddingHorizontal: tokens.spacing.md, borderRadius: tokens.radius.full, backgroundColor: editorial.colors.gold },
  planDayLabel: { ...tokens.typography.caption, color: editorial.colors.ink, fontWeight: '700' },
  progressControl: { minWidth: tokens.size.touchMin, minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: tokens.spacing.sm, paddingHorizontal: tokens.spacing.sm, borderRadius: tokens.radius.full, backgroundColor: tokens.colors.selectedSurface, flexShrink: 0 },
  progressControlText: { ...tokens.typography.caption, color: tokens.colors.home.greenStrong, fontWeight: '700' },
  showChecklist: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: tokens.spacing.xs, paddingHorizontal: tokens.spacing.xs, borderRadius: tokens.radius.sm },
  showChecklistText: { ...tokens.typography.caption, color: tokens.colors.home.greenStrong, fontWeight: '700' },
  headingPressed: { backgroundColor: tokens.colors.selectedSurface },
  dailyList: { gap: tokens.spacing.xs },
  activityRows: { gap: 0 },
  dailyState: { gap: tokens.spacing.xs },
  dailyRefreshError: { gap: tokens.spacing.xs },
  emptyText: { ...tokens.typography.caption, color: tokens.colors.home.textMuted, paddingVertical: tokens.spacing.xs },
  actionsSection: { gap: tokens.spacing.xs },
  actions: { flexDirection: 'row', gap: tokens.spacing.sm },
  actionsWrapped: { flexWrap: 'wrap', justifyContent: 'flex-start' },
});
