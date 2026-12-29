import { startTransition, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ComponentProps } from 'react';
import { ActivityIndicator, Animated, Easing, Image, Linking, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { usePageStart } from '../../components/AppPrimitives';
import { AppBar, Button, Card, Dialog, Progress, SectionHeader, Toast } from '../../components/ui';
import type { HistoricalTrainingStepDetail, PausedTrainingProgress, PublishedTrainingProgram } from '../../data/workspace-data';
import {
  emptyTrainingProgression,
  progressionForProgram,
  trainingProgressionPresentation,
  trainingFeedbackAction,
  trainingFollowUp,
  type PendingTrainingProgression,
  type TrainingProgressionAction,
  type TrainingProgressionWorkspace,
  type TrainingSessionFeedback,
} from './training-progression';
import { completeReviewTrainingStep, completeTrainingStepForMode, isReviewTrainingProgram, resetReviewTrainingProgram, unmarkReviewTrainingStep, unmarkTrainingStepForMode } from './review-training-state';
import { tokens } from '../../theme/tokens';
import { MotionPressable, useReducedMotion } from '../../components/ui/Motion';
import { programGuide } from './personal-programs';
import { allProgramsComplete, completedCount, exerciseCountLabel, pickNextExercise, programStatus, programStatusWord, programsWithProgress, recommendedPrograms, sortPrograms, stepStates } from './training-overview';
import { buildTrainingTimeline } from './training-timeline-model';
import { trainingInstructionPreview } from './training-instruction';
import { ContentSources } from '../knowledge/ContentSources';
import { KnowledgeImage } from '../knowledge/KnowledgeImage';
import { hasVisibleExerciseInstruction, useExerciseKeepAwake } from './exercise-keep-awake';
import { presentTrainingInstruction, splitTrainingGuidance } from './training-step-presentation';
import { trainingProgramImage } from './training-program-image';
import { trainingImageSources } from './training-image-sources';
import { editorial } from '../../theme/editorial';

function ProgramImage({ program }: { program: PublishedTrainingProgram }) {
  const image = trainingProgramImage(program);
  return <KnowledgeImage source={trainingImageSources[image.key]} focus={image.focus} />;
}

function OverviewImage({ source, icon, style, testID }: {
  source: number;
  icon: ComponentProps<typeof Ionicons>['name'];
  style: ComponentProps<typeof View>['style'];
  testID: string;
}) {
  const [failedSource, setFailedSource] = useState<number | null>(null);
  return <View testID={testID} style={[style, styles.overviewImageFrame]}>
    <View testID={`${testID}-fallback`} style={styles.overviewImageFallback} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Ionicons name={icon} size={tokens.size.iconLg} color={editorial.colors.moss} />
    </View>
    {failedSource !== source ? <Image key={source} testID={`${testID}-image`} source={source} style={[StyleSheet.absoluteFill, styles.overviewImage]} resizeMode="cover"
      onError={() => setFailedSource(source)} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" /> : null}
  </View>;
}

function exerciseProgressLabel(program: PublishedTrainingProgram): string {
  if (program.steps.length === 0) return '';
  return `Aktivitetsmarkeringar: ${completedCount(program)} av ${program.steps.length}`;
}

function journeyStepProgressLabel(confirmed: number, total: number): string {
  return total > 0 ? `${confirmed} av ${total} delmål bekräftade` : 'Inga delmål';
}

function journeySessionCountLabel(count: number): string {
  return `${count} ${count === 1 ? 'pass loggat' : 'pass loggade'}`;
}

function MilestoneButton({ accessibilityLabel, disabled, loading, onPress }: {
  accessibilityLabel: string; disabled: boolean; loading: boolean; onPress: () => void;
}) {
  return <MotionPressable accessibilityRole="button" accessibilityLabel={accessibilityLabel}
    accessibilityState={{ disabled: disabled || loading, busy: loading }} disabled={disabled || loading} onPress={onPress}
    style={({ pressed }) => [styles.milestoneButton, pressed && styles.pressed, disabled && styles.disabledAction]}>
    {loading ? <ActivityIndicator color={tokens.colors.onPrimary} /> :
      <Ionicons name="checkmark" size={tokens.size.iconSm} color={tokens.colors.onPrimary} accessibilityElementsHidden />}
    <Text style={styles.milestoneButtonText}>Bekräfta delmål</Text>
  </MotionPressable>;
}

const { category } = tokens.colors;
const programBadges = {
  in_progress: { label: programStatusWord('in_progress'), icon: 'play-circle', tone: category.water, rank: 0 },
  not_started: { label: programStatusWord('not_started'), icon: 'ellipse-outline', tone: category.sleep, rank: 2 },
  complete: { label: programStatusWord('complete'), icon: 'ribbon', tone: category.training, rank: 4 },
  marked: { label: 'Markerad', icon: 'bookmark-outline', tone: category.sleep, rank: 3 },
  paused: { label: 'Pausad', icon: 'pause-circle-outline', tone: category.walk, rank: 1 },
  empty: { label: programStatusWord('empty'), icon: 'information-circle-outline', tone: category.sleep, rank: 3 },
  saving: { label: 'Sparar…', icon: 'cloud-upload-outline', tone: category.water, rank: 0 },
  checking: { label: 'Kontrolleras', icon: 'time-outline', tone: category.walk, rank: 0 },
  unavailable: { label: 'Otillgänglig', icon: 'alert-circle-outline', tone: category.walk, rank: 3 },
} as const;

function progressionRetrySuccessMessage(action: TrainingProgressionAction | undefined): string {
  switch (action?.kind) {
    case 'record_session': return 'Träningspasset är loggat.';
    case 'confirm_step': return 'Delmålet är bekräftat av dig.';
    case 'undo_step': return 'Bekräftelsen är ångrad.';
    case 'next': return '';
    case 'back': return 'Ni är tillbaka på föregående steg.';
    default: return 'Träningsresan är uppdaterad.';
  }
}

export function PublishedTrainingScreen({ ageWeeks, programs, paused, busyStepKey, error, onCompleteStep, onUnmarkStep, onContinue, onResetProgram, onRetry, onAddBirthDate, onOpenKnowledge, reviewMode = false, focusStep, historicalDetail, onCloseStep,
  progression = emptyTrainingProgression(), progressionState = 'error', pendingProgressions = {}, onApplyProgression, onRetryProgression, initialProgramId, initialStepId, onInitialProgramFocusApplied }: {
  ageWeeks: number | null; programs: readonly PublishedTrainingProgram[]; paused: readonly PausedTrainingProgress[]; busyStepKey: string | null; error: string;
  progression?: TrainingProgressionWorkspace;
  progressionState?: 'ready' | 'error';
  pendingProgressions?: Readonly<Record<string, PendingTrainingProgression>>;
  onApplyProgression?: (action: TrainingProgressionAction) => Promise<'saved' | 'failed' | 'unknown'>;
  onRetryProgression?: (programVersionId: string) => Promise<'saved' | 'failed' | 'unknown'>;
  initialProgramId?: string | null;
  initialStepId?: string;
  onInitialProgramFocusApplied?: () => void;
  reviewMode?: boolean;
  focusStep?: { programId: string; stepId: string; returnPage: 'home' | 'checklist' | 'progress'; readOnly?: boolean; dateKey?: string; completed?: boolean };
  historicalDetail?: { status: 'loading' | 'ready' | 'partial' | 'unavailable'; detail: HistoricalTrainingStepDetail | null };
  onCloseStep?: () => void;
  onCompleteStep: (program: PublishedTrainingProgram, stepId: string) => Promise<{ programId: string; stepId: string } | false>;
  onUnmarkStep?: (program: PublishedTrainingProgram, stepId: string) => Promise<{ programId: string; stepId: string } | false>; onContinue: () => void;
  onResetProgram: (program: PublishedTrainingProgram) => void; onRetry: () => void;
  onAddBirthDate?: () => void; onOpenKnowledge?: () => void;
}) {
  const [openProgramId, setOpenProgramId] = useState<string | null>(() => initialProgramId ?? null);
  const [initialStepUnavailable, setInitialStepUnavailable] = useState(() => Boolean(initialStepId
    && !programs.some((program) => program.id === initialProgramId && program.steps.some((step) => step.id === initialStepId))));
  const [selection, setSelection] = useState<{ programId: string; stepId: string } | null>(() => {
    const program = programs.find((entry) => entry.id === initialProgramId);
    return program && initialStepId && program.steps.some((step) => step.id === initialStepId)
      ? { programId: program.id, stepId: initialStepId } : null;
  });
  const [selectedView, setSelectedView] = useState<'recommended' | 'all' | 'mine'>('recommended');
  const { width: viewportWidth, height: viewportHeight, fontScale } = useWindowDimensions();
  const compactOverview = viewportWidth <= 360 || viewportHeight <= 710 || fontScale >= 1.25;
  const heroTextBeforeImage = fontScale >= 1.5;
  const [legacyActivityOpen, setLegacyActivityOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [savedSession, setSavedSession] = useState<{ programId: string; stepId: string; feedback: TrainingSessionFeedback } | null>(null);
  const [sourceMessage, setSourceMessage] = useState('');
  const [progressionMessage, setProgressionMessage] = useState<{ programId: string; message: string } | null>(null);
  const [awaitingProgressionRefresh, setAwaitingProgressionRefresh] = useState<{ programId: string; fingerprint: string; operationId?: string; navigation?: 'next' | 'back'; sourceStepId?: string } | null>(null);
  const [stepMotion, setStepMotion] = useState<{ programId: string; stepId: string; key: string; direction: 'forward' | 'backward' } | null>(null);
  const selectionKey = `${openProgramId ?? ''}:${selection?.programId ?? ''}:${selection?.stepId ?? ''}`;
  const [feedbackDraftState, setFeedbackDraftState] = useState<{ key: string; value: TrainingSessionFeedback | null }>({ key: '', value: null });
  const [feedbackPickerState, setFeedbackPickerState] = useState<{ key: string; value: boolean }>({ key: '', value: false });
  const feedbackDraft = feedbackDraftState.key === selectionKey ? feedbackDraftState.value : null;
  const feedbackPickerOpen = feedbackPickerState.key === selectionKey && feedbackPickerState.value;
  const setFeedbackDraft = useCallback((value: TrainingSessionFeedback | null) => setFeedbackDraftState({ key: selectionKey, value }), [selectionKey]);
  const setFeedbackPickerOpen = useCallback((value: boolean) => {
    if (value) {
      setSuccessMessage('');
      setProgressionMessage(null);
    }
    setFeedbackPickerState({ key: selectionKey, value });
  }, [selectionKey]);
  const [reviewCompleted, setReviewCompleted] = useState<Record<string, string[]>>({});
  const [resetTarget, setResetTarget] = useState<{ program: PublishedTrainingProgram; fingerprint: string } | null>(null);
  const [animateCompleteTarget, setAnimateCompleteTarget] = useState<{ key: string; programId: string; stepId: string } | null>(null);
  const animationSequence = useRef(0);
  const resetFlight = useRef<{ programId: string; sawBusy: boolean } | null>(null);
  const pending = useRef(false);
  const mounted = useRef(true);
  const advancing = useRef(false);
  const progressionRef = useRef(progression);
  const pendingProgressionsRef = useRef(pendingProgressions);
  const visiblePrograms = reviewMode ? programs.map((program) => ({ ...program, currentAgeBreedMatch: true, completedStepIds: reviewCompleted[program.id] ?? program.completedStepIds })) : programs;
  const openProgram = visiblePrograms.find((program) => program.id === openProgramId) ?? null;
  const programSaving = Boolean(openProgram && (busyStepKey === `journey:${openProgram.id}`
    || pendingProgressions[openProgram.id]?.status === 'pending'));
  const currentResetProgram = resetTarget ? visiblePrograms.find((program) => program.id === resetTarget.program.id) : null;
  const resetTargetIsCurrent = Boolean(resetTarget && !focusStep && currentResetProgram && openProgramId === resetTarget.program.id
    && programResetFingerprint(currentResetProgram) === resetTarget.fingerprint);
  if (resetTarget && !resetTargetIsCurrent) setResetTarget(null);
  const selectedProgram = visiblePrograms.find((program) => program.id === (focusStep?.programId ?? selection?.programId));
  const selectedStep = selectedProgram?.steps.find((step) => step.id === (focusStep?.stepId ?? selection?.stepId));
  const selectedJourneyView = selectedProgram && progressionState === 'ready'
    ? trainingProgressionPresentation(progression, selectedProgram.id, selectedProgram.steps) : null;
  const selectedJourneyData = selectedProgram && selectedJourneyView?.journey
    ? progressionForProgram(progression, selectedProgram.id) : null;
  const selectedConfirmedAt = Object.fromEntries((selectedJourneyData?.milestones ?? []).map((milestone) => [milestone.step_id, milestone.confirmed_at]));
  const selectedTimelineEntry = selectedProgram && selectedStep ? buildTrainingTimeline(
    selectedProgram.steps,
    selectedJourneyView?.activeStepId ?? selectedProgram.steps[stepStates(selectedProgram).indexOf('current')]?.id ?? null,
    selectedConfirmedAt,
    selectedProgram.completedAtByStepId,
    new Set(selectedProgram.completedStepIds),
    undefined,
    undefined,
    selectedJourneyView?.journey ? 'Aktivt steg' : 'Nästa övning',
  ).find((entry) => entry.step.id === selectedStep.id) : null;
  const selectedTimelineReadOnly = Boolean(selectedTimelineEntry && (
    selectedTimelineEntry.state === 'upcoming'
    || (selectedJourneyView?.journey && selectedTimelineEntry.state !== 'active')
  ));
  const waitingForSelectedRefresh = Boolean(selectedProgram && awaitingProgressionRefresh?.programId === selectedProgram.id
    && awaitingProgressionRefresh.fingerprint === progressionFingerprint(progression, selectedProgram.id));
  const selectedActiveExercise = Boolean(selectedProgram && selectedStep && selectedJourneyView?.journey
    && selectedJourneyView.activeStepId === selectedStep.id && selectedJourneyView.canLogSession
    && !selectedTimelineReadOnly && !waitingForSelectedRefresh
    && !(reviewMode && selectedProgram && isReviewTrainingProgram(selectedProgram.id)));
  const selectedSessionLogEligible = Boolean(selectedActiveExercise && selectedProgram && selectedJourneyView
    && selectedJourneyView.currentStepSessions === 0 && !selectedJourneyView.currentStepConfirmed
    && !pendingProgressions[selectedProgram.id] && !busyStepKey);
  const selectedOperation = selectedProgram ? pendingProgressions[selectedProgram.id] : undefined;
  const selectedSessionRecoveryOpen = Boolean(selectedActiveExercise && selectedOperation?.status === 'unknown'
    && selectedOperation.action.kind === 'record_session' && selectedOperation.action.stepId === selectedStep?.id);
  const feedbackStageOpen = Boolean(feedbackPickerOpen && selectedActiveExercise && selectedProgram
    && pendingProgressions[selectedProgram.id]?.status !== 'unknown');
  const selectedSessionCancelAvailable = Boolean(feedbackStageOpen && selectedProgram
    && !pendingProgressions[selectedProgram.id] && !busyStepKey);
  const compactExerciseStage = feedbackStageOpen || selectedSessionRecoveryOpen;
  const selectedExerciseMotionKey = `${stepMotion?.key ?? 'stationary'}:${compactExerciseStage ? 'feedback' : 'reading'}`;
  const instructionVisible = hasVisibleExerciseInstruction({
    historical: Boolean(focusStep?.readOnly), historicalReady: historicalDetail?.status === 'ready' && Boolean(historicalDetail.detail),
    program: Boolean(selectedProgram), step: Boolean(selectedStep), focused: Boolean(focusStep), selected: Boolean(selection) && !compactExerciseStage, waiting: waitingForSelectedRefresh,
  });
  useExerciseKeepAwake(instructionVisible);
  const nextStep = selectedProgram?.steps.find((step) => !selectedProgram.completedStepIds.includes(step.id));
  const journeyProgramIds = new Set(progression.journeys.map((journey) => journey.program_version_id));
  const sortedPrograms = sortPrograms(visiblePrograms);
  const available = (program: PublishedTrainingProgram) => !journeyProgramIds.has(program.id)
    && !paused.some((row) => row.versionId === program.id) && !pendingProgressions[program.id];
  const ageMatchedPrograms = recommendedPrograms(visiblePrograms).filter(available);
  const minePrograms = sortPrograms([...new Map([...programsWithProgress(visiblePrograms), ...visiblePrograms.filter((program) => journeyProgramIds.has(program.id))]
    .map((program) => [program.id, program])).values()]);
  const nextExercise = pickNextExercise(sortedPrograms.filter((program) =>
    program.currentAgeBreedMatch !== false && available(program)));
  const allComplete = allProgramsComplete(visiblePrograms);
  const heroProgram = nextExercise ? visiblePrograms.find((program) => program.id === nextExercise.programId) : undefined;
  const latestJourney = progressionState === 'ready' ? [...progression.journeys].sort((left, right) =>
    right.updated_at.localeCompare(left.updated_at) || left.program_version_id.localeCompare(right.program_version_id) || left.id.localeCompare(right.id))[0] : null;
  const journeyContinuationProgram = latestJourney ? visiblePrograms.find((program) => program.id === latestJourney.program_version_id) : undefined;
  const journeyContinuationStep = journeyContinuationProgram?.steps.find((step) => step.id === latestJourney?.active_step_id);
  const continuationProgram = journeyContinuationStep ? journeyContinuationProgram : progressionState === 'ready' && nextExercise?.kind === 'continue' ? heroProgram : undefined;
  const continuationStep = journeyContinuationStep ?? continuationProgram?.steps.find((step) => step.id === nextExercise?.stepId);
  const continuationJourney = latestJourney && journeyContinuationStep ? latestJourney : null;
  const continuationUnresolved = Boolean(continuationProgram && (pendingProgressions[continuationProgram.id]
    || busyStepKey === `journey:${continuationProgram.id}`));
  const continuationView = continuationProgram && continuationJourney && !continuationUnresolved
    ? trainingProgressionPresentation(progression, continuationProgram.id, continuationProgram.steps) : null;
  const continuationStepsValid = Boolean(continuationProgram && continuationProgram.steps.length > 0
    && continuationProgram.steps.every((step) => Boolean(step.id.trim()))
    && new Set(continuationProgram.steps.map((step) => step.id)).size === continuationProgram.steps.length);
  const continuationProgressUnavailable = Boolean(continuationJourney && !continuationUnresolved
    && (!continuationStepsValid || continuationView?.journey?.id !== continuationJourney.id));
  const overviewNextExercise = nextExercise?.kind === 'continue' ? nextExercise
    : ageWeeks === null ? null : pickNextExercise(ageMatchedPrograms);
  const overviewHeroProgram = overviewNextExercise ? visiblePrograms.find((program) => program.id === overviewNextExercise.programId) : undefined;
  function followUpFor(program: PublishedTrainingProgram, view: ReturnType<typeof trainingProgressionPresentation>) {
    if (progressionState !== 'ready' || reviewMode) return null;
    const unavailable = new Set([...Object.keys(pendingProgressions), ...paused.map((entry) => entry.versionId)]);
    return trainingFollowUp(progression, program, view, ageWeeks === null ? [] : programs, unavailable);
  }
  const followUp = continuationProgram && continuationView && !continuationProgressUnavailable
    ? followUpFor(continuationProgram, continuationView) : null;
  const exerciseFollowUp = selectedActiveExercise && selectedProgram && selectedJourneyView
    ? followUpFor(selectedProgram, selectedJourneyView) : null;
  const discovery = followUp?.kind === 'discover' ? visiblePrograms.find((entry) => entry.id === followUp.programId) : null;
  const advance = followUp?.kind === 'advance';
  const overviewProgram = discovery ?? continuationProgram ?? overviewHeroProgram;
  const trainingHeroImageSource = overviewProgram ? trainingImageSources[trainingProgramImage(overviewProgram).key] : trainingImageSources.generic;
  const overviewStep = followUp ? overviewProgram?.steps.find((step) => step.id === followUp.stepId) : continuationStep ?? overviewProgram?.steps.find((step) => step.id === overviewNextExercise?.stepId);
  const overviewJourney = continuationJourney && continuationProgram?.id === overviewProgram?.id ? continuationJourney : null;
  const overviewPending = Boolean(overviewProgram && (pendingProgressions[overviewProgram.id] || busyStepKey === `journey:${overviewProgram.id}`));
  const overviewSaving = Boolean(overviewProgram && (pendingProgressions[overviewProgram.id]?.status === 'pending' || busyStepKey === `journey:${overviewProgram.id}`));
  const overviewReadOnly = Boolean(reviewMode && overviewProgram && isReviewTrainingProgram(overviewProgram.id));
  const overviewProgressUnavailable = Boolean(overviewProgram && (continuationProgressUnavailable
    || (!overviewReadOnly && progressionState !== 'ready')));
  const overviewPaused = overviewJourney?.state === 'paused';
  const overviewMustOpen = overviewPending || overviewProgressUnavailable || overviewPaused;
  const overviewJourneyView = overviewProgram && overviewJourney && !overviewPending && !overviewProgressUnavailable
    ? trainingProgressionPresentation(progression, overviewProgram.id, overviewProgram.steps) : null;
  const overviewProgressSegmentCount = overviewProgram ? Math.min(6, overviewProgram.steps.length) : 0;
  const overviewConfirmedRatio = overviewJourneyView && overviewProgram?.steps.length
    ? Math.max(0, Math.min(1, overviewJourneyView.confirmedMilestones / overviewProgram.steps.length)) : 0;
  const overviewCountLabel = overviewJourneyView && overviewProgram
    ? journeyStepProgressLabel(overviewJourneyView.confirmedMilestones, overviewProgram.steps.length)
    : discovery ? '' : overviewProgram ? exerciseProgressLabel(overviewProgram) : '';
  const overviewVisibleCount = overviewCountLabel.replace(' bekräftade', '');
  const overviewStatus = overviewPending ? overviewSaving ? 'Sparar ändringen…' : 'Ändringen behöver kontrolleras'
    : overviewProgressUnavailable ? 'Framstegen kunde inte visas'
      : overviewPaused ? `Pausad · ${overviewVisibleCount}`
        : overviewVisibleCount;
  const overviewAccessibleStatus = overviewPending ? overviewSaving ? 'Sparar ändringen…' : 'Ändringen behöver kontrolleras'
    : overviewProgressUnavailable ? 'Framstegen kunde inte visas'
      : overviewPaused ? `Pausad · ${overviewCountLabel}` : overviewCountLabel;
  const canContinueJourney = overviewJourneyView?.journey && overviewJourneyView.activeStepId === overviewStep?.id;
  const opensExerciseOnly = overviewReadOnly || (!canContinueJourney && overviewNextExercise?.kind !== 'start');
  const overviewHeading = overviewPending || overviewProgressUnavailable ? 'TRÄNINGSRESA'
    : overviewPaused ? 'PAUSAD TRÄNING'
      : followUp?.kind === 'adapt' ? 'EFTER SENASTE PASSET'
      : discovery ? 'PROVA ETT NYTT PROGRAM'
        : followUp?.kind === 'repeat' || (!advance && overviewJourneyView?.currentStepSessions) ? 'ÖVA VIDARE' : 'NÄSTA ÖVNING';
  const overviewActionLabel = overviewMustOpen ? 'Öppna träningen'
    : advance ? 'Fortsätt'
    : discovery ? 'Visa övning'
    : followUp?.kind === 'adapt' ? trainingFeedbackAction[followUp.feedback]
    : followUp?.kind === 'repeat' || overviewJourneyView?.currentStepSessions ? 'Öva igen'
      : opensExerciseOnly ? 'Öppna övning'
        : canContinueJourney ? 'Fortsätt träna' : 'Börja träna';
  const alternativePrograms = ageMatchedPrograms.filter((program) => program.id !== overviewProgram?.id);
  const overviewAccessibilityLabel = overviewProgram && overviewStep
    ? `${overviewActionLabel}: ${overviewStep.title}, ${overviewProgram.title}. ${overviewAccessibleStatus}${overviewJourneyView ? `, ${journeySessionCountLabel(overviewJourneyView.loggedSessions)}` : ''}`
    : 'Öppna träningen. Inga övningar tillgängliga ännu.';
  const consumeCompletionAnimation = useCallback((key: string) => {
    setAnimateCompleteTarget((current) => current?.key === key ? null : current);
  }, []);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useLayoutEffect(() => {
    progressionRef.current = progression;
    pendingProgressionsRef.current = pendingProgressions;
  }, [pendingProgressions, progression]);

  useEffect(() => {
    const waiting = awaitingProgressionRefresh;
    if (!waiting || progressionState !== 'ready') return;
    const journey = progressionForProgram(progression, waiting.programId).journey;
    if (progressionFingerprint(progression, waiting.programId) === waiting.fingerprint
      && (!waiting.operationId || journey?.last_operation_id !== waiting.operationId)) return;
    const program = visiblePrograms.find((item) => item.id === waiting.programId);
    if (!journey || !program?.steps.some((step) => step.id === journey.active_step_id)) return;
    const fromIndex = program.steps.findIndex((step) => step.id === selection?.stepId && selection.programId === program.id);
    const toIndex = program.steps.findIndex((step) => step.id === journey.active_step_id);
    const sameOrigin = Boolean(selection && selection.stepId === waiting.sourceStepId && selection.programId === program.id);
    const direction = sameOrigin && waiting.navigation === 'next' && toIndex > fromIndex && fromIndex >= 0 ? 'forward'
      : sameOrigin && waiting.navigation === 'back' && toIndex < fromIndex && toIndex >= 0 ? 'backward' : null;
    startTransition(() => {
      if (direction && !focusStep) setStepMotion({ programId: program.id, stepId: journey.active_step_id, key: `${program.id}:${journey.active_step_id}:${++animationSequence.current}`, direction });
      setOpenProgramId(waiting.programId);
      setSelection({ programId: waiting.programId, stepId: journey.active_step_id });
      setAwaitingProgressionRefresh(null);
    });
  }, [awaitingProgressionRefresh, focusStep, progression, progressionState, selection, visiblePrograms]);

  useEffect(() => {
    if (!initialProgramId) return;
    const timeout = setTimeout(() => onInitialProgramFocusApplied?.(), 0);
    return () => clearTimeout(timeout);
  }, [initialProgramId, onInitialProgramFocusApplied, visiblePrograms]);

  useEffect(() => {
    const flight = resetFlight.current;
    if (!flight) return;
    if (busyStepKey === `${flight.programId}:reset`) { flight.sawBusy = true; return; }
    const current = visiblePrograms.find((program) => program.id === flight.programId);
    if (!busyStepKey && (flight.sawBusy || (current && completedCount(current) === 0) || Boolean(error))) resetFlight.current = null;
  }, [busyStepKey, error, visiblePrograms]);

  async function complete() {
    if (pending.current || busyStepKey || !selectedProgram || !selectedStep) return;
    pending.current = true;
    try {
      const completion = await completeTrainingStepForMode(
        selectedProgram.id,
        reviewMode,
        () => {
          setReviewCompleted((current) => completeReviewTrainingStep(current, selectedProgram.id, selectedStep.id));
          setSuccessMessage('Övningen är genomförd.'); setSelection(null); onContinue();
        },
        () => onCompleteStep(selectedProgram, selectedStep.id),
      );
      if (!mounted.current) return;
      if (completion.kind === 'review') return;
      const confirmed = completion.value;
      if (confirmed && confirmed.programId === selectedProgram.id && confirmed.stepId === selectedStep.id) {
        const key = `${confirmed.programId}:${confirmed.stepId}:${++animationSequence.current}`;
        setAnimateCompleteTarget({ key, programId: confirmed.programId, stepId: confirmed.stepId });
        setSuccessMessage('Övningen är genomförd.'); setSelection(null); onContinue();
      }
    } finally { if (mounted.current) pending.current = false; }
  }

  async function unmark() {
    if (pending.current || busyStepKey || !selectedProgram || !selectedStep || !selectedProgram.completedStepIds.includes(selectedStep.id)) return;
    pending.current = true;
    try {
      const result = await unmarkTrainingStepForMode<{ programId: string; stepId: string } | false>(
        selectedProgram.id,
        reviewMode,
        () => setReviewCompleted((current) => unmarkReviewTrainingStep(current, selectedProgram.id, selectedStep.id)),
        () => onUnmarkStep ? onUnmarkStep(selectedProgram, selectedStep.id) : Promise.resolve(false),
      );
      if (!mounted.current || result.kind === 'review') return;
      const confirmed = result.value;
      if (confirmed && confirmed.programId === selectedProgram.id && confirmed.stepId === selectedStep.id) {
        setSuccessMessage('Övningen är avmarkerad.');
        onContinue();
      }
    } finally { if (mounted.current) pending.current = false; }
  }

  // Navigation follows the saved journey, never a speculative local step.
  const submitProgressionAction = useCallback(async (programId: string, action: TrainingProgressionAction, confirmation: string) => {
    if (!onApplyProgression) return;
    const awaitRefresh = action.kind === 'start_or_resume' || action.kind === 'next' || action.kind === 'back';
    const previousFingerprint = awaitRefresh ? progressionFingerprint(progressionRef.current, programId) : '';
    setAwaitingProgressionRefresh(null);
    const outcome = await onApplyProgression(action);
    if (!mounted.current) return;
    if (outcome === 'saved') {
      setProgressionMessage(null);
      if (awaitRefresh) {
        setAwaitingProgressionRefresh({ programId, fingerprint: previousFingerprint, navigation: action.kind === 'next' || action.kind === 'back' ? action.kind : undefined, sourceStepId: action.kind === 'next' || action.kind === 'back' ? action.stepId : undefined });
      }
      setSuccessMessage(action.kind === 'confirm_step' || action.kind === 'record_session' ? '' : confirmation);
      if (action.kind === 'confirm_step' || awaitRefresh) setSavedSession(null);
      if (action.kind === 'record_session') {
        setSavedSession({ programId, stepId: action.stepId, feedback: action.feedback });
        setOpenProgramId(programId);
        setSelection(null);
        setFeedbackDraft(null);
        setFeedbackPickerOpen(false);
      }
    } else {
      setProgressionMessage({
        programId,
        message: outcome === 'unknown'
          ? 'Vi kunde inte bekräfta om ändringen sparades. Kontrollera samma ändring igen.'
          : 'Ändringen kunde inte sparas. Försök igen.',
      });
    }
  }, [onApplyProgression, progressionRef, setFeedbackDraft, setFeedbackPickerOpen, setSuccessMessage, setProgressionMessage]);

  const retryProgression = useCallback(async (programId: string) => {
    if (!onRetryProgression) return;
    const pendingOperation = pendingProgressionsRef.current[programId];
    const action = pendingOperation?.action;
    const awaitRefresh = action?.kind === 'start_or_resume' || action?.kind === 'next' || action?.kind === 'back';
    const previousFingerprint = awaitRefresh ? progressionFingerprint(progressionRef.current, programId) : '';
    const outcome = await onRetryProgression(programId);
    if (!mounted.current) return;
    if (outcome === 'saved') {
      setProgressionMessage(null);
      if (awaitRefresh) {
        setAwaitingProgressionRefresh({ programId, fingerprint: previousFingerprint, operationId: pendingOperation?.operationId, navigation: action?.kind === 'next' || action?.kind === 'back' ? action.kind : undefined, sourceStepId: action?.kind === 'next' || action?.kind === 'back' ? action.stepId : undefined });
      }
      setSuccessMessage(action?.kind === 'confirm_step' || action?.kind === 'record_session' ? '' : progressionRetrySuccessMessage(action));
      if (action?.kind === 'confirm_step' || awaitRefresh) setSavedSession(null);
      if (action?.kind === 'record_session') {
        setSavedSession({ programId, stepId: action.stepId, feedback: action.feedback });
        setOpenProgramId(programId);
        setSelection(null);
      }
      setFeedbackDraft(null);
      setFeedbackPickerOpen(false);
    } else {
      setProgressionMessage({
        programId,
        message: outcome === 'unknown'
          ? 'Vi kunde fortfarande inte kontrollera ändringen. Försök igen när anslutningen fungerar.'
          : 'Ändringen kunde inte verifieras. Läs in Träning igen.',
      });
    }
  }, [onRetryProgression, pendingProgressionsRef, progressionRef, setFeedbackDraft, setFeedbackPickerOpen, setSuccessMessage, setProgressionMessage]);

  function renderSavedSession(program: PublishedTrainingProgram) {
    if (!savedSession || savedSession.programId !== program.id) return null;
    const step = program.steps.find((row) => row.id === savedSession.stepId);
    const view = trainingProgressionPresentation(progression, program.id, program.steps);
    const canConfirm = progressionState === 'ready' && savedSession.feedback === 'worked_as_planned'
      && view.activeStepId === savedSession.stepId && view.canConfirmStep && !pendingProgressions[program.id];
    return <View style={styles.savedSessionCard} testID="training-saved-session" accessibilityLiveRegion="polite">
      <View style={styles.savedSessionHeading}>
        <Ionicons name="checkmark-circle" size={tokens.size.iconMd} color={tokens.colors.training.accent} accessibilityElementsHidden />
        <View style={styles.savedSessionCopy}><Text style={styles.milestoneTitle}>Passet sparat</Text>
          {step ? <Text style={styles.noteCompact}>{step.title}</Text> : null}</View>
        <Button variant="icon" iconName="close-outline" label="Stäng" accessibilityLabel="Stäng passbekräftelsen" onPress={() => setSavedSession(null)} />
      </View>
      {canConfirm ? <>
        <Text style={styles.milestoneQuestion}>Är övningens mål uppnått?</Text>
        {progressionMessage?.programId === program.id ? <Text style={styles.progressionMessage}>{progressionMessage.message}</Text> : null}
        <MilestoneButton accessibilityLabel={`Bekräfta delmålet för ${step?.title ?? savedSession.stepId}`}
          loading={busyStepKey === `journey:${program.id}`} disabled={Boolean(busyStepKey) || !onApplyProgression}
          onPress={() => {
            const current = trainingProgressionPresentation(progressionRef.current, program.id, program.steps);
            if (progressionState !== 'ready' || busyStepKey || pendingProgressionsRef.current[program.id]
              || current.activeStepId !== savedSession.stepId || !current.canConfirmStep) return;
            void submitProgressionAction(program.id, { kind: 'confirm_step', programVersionId: program.id, stepId: savedSession.stepId }, 'Delmålet är bekräftat av dig.');
          }} />
      </> : null}
    </View>;
  }

  function renderDiscovery(suggestion: NonNullable<ReturnType<typeof trainingFollowUp>>) {
    return <MotionPressable accessibilityRole="button" testID="training-discovery"
      accessibilityLabel={`Prova ${suggestion.stepTitle} i ${suggestion.programTitle}`}
      accessibilityState={{ disabled: Boolean(busyStepKey) }} disabled={Boolean(busyStepKey)}
      style={({ pressed }) => [styles.discovery, pressed && styles.pressed, busyStepKey && styles.disabledAction]}
      onPress={() => {
        setOpenProgramId(suggestion.programId);
        setSelection({ programId: suggestion.programId, stepId: suggestion.stepId });
      }}>
      <View style={styles.discoveryCopy}>
        <Text style={styles.timelineStatus}>Prova något nytt</Text>
        <Text style={styles.timelineTitle}>{suggestion.programTitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />
    </MotionPressable>;
  }

  const advanceJourney = useCallback((program: PublishedTrainingProgram, stepId: string) => {
    if (advancing.current || busyStepKey || !onApplyProgression || pendingProgressionsRef.current[program.id]
      || awaitingProgressionRefresh?.programId === program.id || progressionState !== 'ready') return;
    const current = trainingProgressionPresentation(progressionRef.current, program.id, program.steps);
    if (!current.canGoNext || current.activeStepId !== stepId) return;
    advancing.current = true;
    setOpenProgramId(program.id);
    void submitProgressionAction(program.id, { kind: 'next', programVersionId: program.id, stepId }, '')
      .finally(() => { advancing.current = false; });
  }, [advancing, awaitingProgressionRefresh, busyStepKey, onApplyProgression, pendingProgressionsRef, progressionRef, progressionState, submitProgressionAction]);

  function renderGoal(program: PublishedTrainingProgram) {
    const guide = programGuide(program.id);
    return guide ? <View>
      <Text style={styles.stepMeta}>{guide.ages}</Text>
      <Text style={styles.body}><Text style={styles.goalLabel}>Mål  </Text>{guide.goal}</Text>
    </View> : null;
  }

  function renderProgramList(items: readonly PublishedTrainingProgram[], showGoals: boolean) {
    const cards = items.map(program => {
      const journey = progressionState === 'ready' ? progression.journeys.find(row => row.program_version_id === program.id) : null;
      const pendingAction = pendingProgressions[program.id];
      const saving = pendingAction?.status === 'pending' || busyStepKey === `journey:${program.id}`;
      const unavailable = !reviewMode && progressionState !== 'ready';
      const unresolved = Boolean(pendingAction || saving);
      const journeyProgress = journey && !unresolved ? trainingProgressionPresentation(progression, program.id, program.steps) : null;
      const activity = programStatus(program);
      const status = unresolved ? saving ? 'saving' : 'checking' : unavailable ? 'unavailable'
        : journey?.state === 'paused' ? 'paused' : journeyProgress ? journeyProgress.allMilestonesConfirmed ? 'complete' : 'in_progress'
        : activity === 'complete' ? 'marked' : activity;
      const badge = programBadges[status];
      const word = badge.label;
      const count = exerciseCountLabel(program.steps.length);
      const sessionLabel = journeyProgress ? journeySessionCountLabel(journeyProgress.loggedSessions) : '';
      const progressLabel = unresolved ? saving ? 'Sparar träningsändringen…' : 'Träningsresan behöver kontrolleras'
        : unavailable ? 'Träningsresan kunde inte hämtas'
        : journeyProgress ? journeyStepProgressLabel(journeyProgress.confirmedMilestones, program.steps.length)
        : completedCount(program) ? exerciseProgressLabel(program) : '';
      const label = [program.title, word, count, progressLabel, sessionLabel].filter(Boolean).join(', ');
      return { rank: badge.rank, card: <Card key={program.id} onPress={() => { setResetTarget(null); setOpenProgramId(program.id); }}
        accessibilityLabel={label + '. Öppna programmet'}>
        <View style={styles.programInner}>
          <View style={styles.programHeader}>
            <View style={[styles.programBadge, { backgroundColor: badge.tone.bg }]}
              testID={status === 'complete' && journeyProgress ? 'training-program-complete' : 'training-status-' + status}>
              <Ionicons name={badge.icon} size={16} color={badge.tone.fg} accessibilityElementsHidden />
              <Text style={[styles.programStatus, { color: badge.tone.fg }]}>{word}</Text>
            </View>
            <Text style={styles.stepMeta}>{journeyProgress ? sessionLabel : count}</Text>
          </View>
          <View style={styles.catalogHeading}>
            <Text style={styles.catalogTitle}>{program.title}</Text>
            <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.textSecondary} accessibilityElementsHidden />
          </View>
          {showGoals && renderGoal(program)}
          {journeyProgress && status === 'in_progress' && journeyProgress.confirmedMilestones > 0 ?
            <Progress value={program.steps.length > 0 ? journeyProgress.confirmedMilestones / program.steps.length * 100 : 0}
              label={progressLabel} /> : progressLabel ? <Text style={styles.stepMeta}>{progressLabel}</Text> : null}
        </View>
      </Card> };
    });
    return <View style={styles.programList}>{cards.sort((a, b) => a.rank - b.rank).map(item => item.card)}</View>;
  }

  function renderJourneyOverview(program: PublishedTrainingProgram, showBanner = true) {
    if (reviewMode && isReviewTrainingProgram(program.id)) return null;
    const view = trainingProgressionPresentation(progression, program.id, program.steps);
    const pendingOperation = pendingProgressions[program.id];
    const busy = busyStepKey === `journey:${program.id}`;
    const waitingForRefresh = awaitingProgressionRefresh?.programId === program.id
      && awaitingProgressionRefresh.fingerprint === progressionFingerprint(progression, program.id);
    return <View style={styles.journeySection} testID={`training-journey-${program.id}`}>
      {showBanner ? <View style={styles.journeyBanner} testID="training-journey-banner">
        <ProgramImage program={program} />
      </View> : null}
      {showBanner && renderGoal(program)}
      {progressionState === 'error' ? <View style={styles.emptyCard}>
        <Text style={styles.body}>Träningsresan kunde inte hämtas just nu. Aktivitetsmarkeringarna finns kvar.</Text>
        <Button variant="tertiary" label="Försök igen" accessibilityLabel="Hämta träningsresan igen" onPress={onRetry} />
      </View> : waitingForRefresh ? <View style={styles.emptyCard}><Text style={styles.body}>Ändringen är sparad. Läs in träningsresan igen.</Text><Button variant="tertiary" label="Hämta igen" accessibilityLabel="Hämta träningsresan igen" onPress={() => { setAwaitingProgressionRefresh(null); onRetry(); }} /></View> : pendingOperation?.status === 'unknown' ? <View style={styles.emptyCard}>
        <Text style={styles.body}>{progressionMessage?.programId === program.id ? progressionMessage.message : 'Den senaste ändringen behöver kontrolleras innan ni fortsätter.'}</Text>
        <Button variant="secondary" label="Kontrollera igen" accessibilityLabel="Kontrollera samma träningsändring igen" loading={busy}
          disabled={Boolean(busyStepKey)} onPress={() => { void retryProgression(program.id); }} />
      </View> : pendingOperation?.status === 'pending' ? <View style={styles.emptyCard}>
        <Text style={styles.body} accessibilityLiveRegion="polite">Sparar träningsändringen…</Text>
      </View> : !view.journey ? <View style={styles.journeyCard}>
        <View style={styles.journeySummaryLine}>
          <Ionicons name="navigate-circle-outline" size={tokens.size.iconMd} color={tokens.colors.training.accent} />
          <Text style={styles.journeySummaryText}>{completedCount(program) > 0
            ? 'Träningsresan börjar på steg 1. Dina tidigare markeringar finns kvar.'
            : 'Börja med en övning i taget'}</Text>
        </View>
        <Button label="Starta träningsresa" accessibilityLabel={`Starta träningsresa för ${program.title}`} loading={busy}
          disabled={Boolean(busyStepKey) || !view.canStartOrResume || !onApplyProgression}
          onPress={() => { void submitProgressionAction(program.id, { kind: 'start_or_resume', programVersionId: program.id }, 'Träningsresan är startad.'); }} />
      </View> : !view.activeStepId || !view.activeStepTitle ? <View style={styles.emptyCard}>
        <Text style={styles.emptyTitle}>Övningen är inte tillgänglig</Text>
        <Text style={styles.body}>Den sparade träningsresan finns kvar, men det publicerade programmet kan inte öppnas just nu.</Text>
      </View> : <View style={styles.journeySection}>
        {view.allMilestonesConfirmed && view.journey.state !== 'paused' && !busy ?
          <View style={styles.completeStatus} accessibilityLiveRegion="polite">
            <Ionicons name="checkmark-circle" size={tokens.size.iconMd} color={tokens.colors.success} accessibilityElementsHidden />
            <Text style={styles.completeText}>Programmet är klart</Text>
          </View> : null}
        <Text style={styles.journeySummaryText}>{view.journey.state === 'paused' ? 'Pausad · ' : ''}
          {journeySessionCountLabel(view.loggedSessions)} · {view.confirmedMilestones}/{program.steps.length} delmål</Text>
        {view.canStartOrResume ? <>
          <Text style={styles.noteCompact}>Återupptas vid: {view.activeStepTitle}.</Text>
          <Button label="Fortsätt med nästa övning" accessibilityLabel={`Fortsätt med nästa övning i ${program.title}`} loading={busy}
            disabled={Boolean(busyStepKey) || !onApplyProgression}
            onPress={() => { void submitProgressionAction(program.id, { kind: 'start_or_resume', programVersionId: program.id }, 'Träningsresan är återupptagen.'); }} />
        </> : null}
      </View>}
      {progressionMessage?.programId === program.id && pendingOperation?.status !== 'unknown' ? <Text style={styles.progressionMessage} accessibilityLiveRegion="polite">{progressionMessage.message}</Text> : null}
    </View>;
  }

  function legacyActivityButtonVariant(programVersionId: string): 'primary' | 'secondary' {
    return progressionState === 'ready' && progression.journeys.some((journey) => journey.program_version_id === programVersionId)
      ? 'secondary' : 'primary';
  }

  function renderJourneyExercise(program: PublishedTrainingProgram, stepId: string, view: ReturnType<typeof trainingProgressionPresentation> | null) {
    if (reviewMode && isReviewTrainingProgram(program.id)) return null;
    if (progressionState !== 'ready' || !view || !view.journey || view.activeStepId !== stepId || !view.canLogSession) return null;
    const pendingOperation = pendingProgressions[program.id];
    const busy = busyStepKey === `journey:${program.id}`;
    const waitingForRefresh = awaitingProgressionRefresh?.programId === program.id
      && awaitingProgressionRefresh.fingerprint === progressionFingerprint(progression, program.id);
    const currentProgression = progressionForProgram(progression, program.id);
    const currentMilestone = currentProgression.milestones.find((item) => item.step_id === stepId);
    const milestone = Boolean(currentMilestone);
    const suggestion = followUpFor(program, view);
    return <View style={styles.journeySection} testID={`training-journey-step-${program.id}-${stepId}`}>
      {progressionMessage?.programId === program.id && pendingOperation?.status !== 'unknown' && !feedbackPickerOpen
        ? <Text accessibilityLiveRegion="polite" style={styles.progressionMessage}>{progressionMessage.message}</Text> : null}
      {waitingForRefresh ? <View style={styles.emptyCard}><Text style={styles.body}>Ändringen är sparad. Läs in träningsresan igen.</Text><Button variant="tertiary" label="Hämta igen" accessibilityLabel="Hämta träningsresan igen" onPress={() => { setAwaitingProgressionRefresh(null); onRetry(); }} /></View> : pendingOperation?.status === 'unknown' ? <View style={styles.emptyCard}>
        <Text style={styles.body}>{progressionMessage?.programId === program.id ? progressionMessage.message : 'Den senaste ändringen behöver kontrolleras innan ni fortsätter.'}</Text>
        <Button variant="secondary" label="Kontrollera igen" accessibilityLabel="Kontrollera samma träningsändring igen" loading={busy}
          disabled={Boolean(busyStepKey)} onPress={() => { void retryProgression(program.id); }} />
      </View> : view.canLogSession ? <>
        {feedbackPickerOpen ? <View style={styles.feedbackChoices} testID="training-session-feedback">
          <Text style={styles.feedbackHeading}>Hur gick passet?</Text>
          {([
            ['worked_as_planned', 'Gick som planerat', 'checkmark-circle-outline'],
            ['practice_more', 'Vi fortsätter öva', 'refresh-outline'],
            ['paused_early', 'Vi avslutade tidigare', 'stop-circle-outline'],
          ] as const).map(([feedback, label, icon]) => <MotionPressable key={feedback} accessibilityRole="radio"
            accessibilityState={{ checked: feedbackDraft === feedback, disabled: Boolean(busyStepKey) || pendingOperation?.status === 'pending' || !onApplyProgression }}
            accessibilityLabel={label} disabled={Boolean(busyStepKey) || pendingOperation?.status === 'pending' || !onApplyProgression}
            style={({ pressed }) => [styles.feedbackOption, feedbackDraft === feedback && styles.feedbackOptionSelected, pressed && styles.pressed]}
            onPress={() => setFeedbackDraft(feedback)}>
            <Ionicons name={icon} size={tokens.size.iconMd} color={feedbackDraft === feedback ? tokens.colors.training.accent : tokens.colors.textSecondary} />
            <Text style={styles.feedbackOptionText}>{label}</Text>
            {feedbackDraft === feedback ? <Ionicons name="checkmark" size={tokens.size.iconSm} color={tokens.colors.training.accent} /> : null}
          </MotionPressable>)}
          {progressionMessage?.programId === program.id ? <Text accessibilityLiveRegion="polite" style={styles.progressionMessage}>{progressionMessage.message}</Text> : null}
        </View> : selectedSessionLogEligible && selectedStep ? <Button label="Logga träningspass" accessibilityLabel={`Logga ett träningspass för ${selectedStep.title}`}
          disabled={!onApplyProgression} onPress={() => setFeedbackPickerOpen(true)} />
          : view.canConfirmStep && !pendingOperation ? <View style={styles.milestonePrompt} testID="training-milestone-ready">
          <Text style={styles.milestoneQuestion}>Är övningens mål uppnått?</Text>
          <MilestoneButton accessibilityLabel={`Bekräfta delmålet för ${selectedStep?.title ?? stepId}`} loading={busy}
            disabled={Boolean(busyStepKey) || !onApplyProgression}
            onPress={() => { void submitProgressionAction(program.id, { kind: 'confirm_step', programVersionId: program.id, stepId }, 'Delmålet är bekräftat av dig.'); }} />
          <Button variant="tertiary" compact label="Logga ett pass till" accessibilityLabel="Logga ett träningspass till för det här steget" disabled={Boolean(busyStepKey) || !onApplyProgression}
            onPress={() => { setFeedbackDraft(null); setFeedbackPickerOpen(true); }} />
        </View> : !milestone && view.currentStepSessions > 0 ? <Button label="Logga ett pass till"
          accessibilityLabel={`Logga ett träningspass till för ${selectedStep?.title ?? stepId}`} disabled={Boolean(busyStepKey) || !onApplyProgression}
          onPress={() => { setFeedbackDraft(null); setFeedbackPickerOpen(true); }} /> : null}
        {!feedbackPickerOpen && currentMilestone && pendingOperation?.action.kind === 'undo_step' ? <Text accessibilityLiveRegion="polite" style={styles.noteCompact}>Sparar ändringen…</Text> : null}
        {!feedbackPickerOpen && currentMilestone && pendingOperation?.action.kind !== 'undo_step' ? <View style={styles.milestonePrompt}>
          <View style={styles.confirmedMilestoneRow}>
            <Text accessibilityLiveRegion="polite" style={styles.confirmedMilestone}>
              {view.allMilestonesConfirmed ? 'Programmet är klart' : 'Delmål bekräftat'}
            </Text>
            <MotionPressable accessibilityRole="button" accessibilityLabel={`Ångra färdigmarkering för ${selectedStep?.title ?? stepId}`}
              accessibilityHint="Ångrar bekräftelsen av delmålet." accessibilityState={{ disabled: Boolean(busyStepKey) || !onApplyProgression, busy }}
              disabled={Boolean(busyStepKey) || !onApplyProgression}
              style={({ pressed }) => [styles.undoAction, pressed && !busyStepKey && styles.pressed, busyStepKey && styles.disabledAction]}
              onPress={() => { void submitProgressionAction(program.id, { kind: 'undo_step', programVersionId: program.id, stepId, expectedMilestoneId: currentMilestone.id }, 'Bekräftelsen är ångrad.'); }}>
              <Ionicons name="arrow-undo-outline" size={tokens.size.iconSm} color={tokens.colors.training.accent} accessibilityElementsHidden />
              <Text style={styles.undoLabel}>Ångra delmål</Text>
            </MotionPressable>
          </View>
        </View> : null}
        {!feedbackPickerOpen && milestone ? <Button variant="tertiary" compact label="Logga ett pass till" accessibilityLabel="Logga ett träningspass till för det här steget" disabled={Boolean(busyStepKey) || !onApplyProgression}
          onPress={() => { setFeedbackDraft(null); setFeedbackPickerOpen(true); }} /> : null}
        {!feedbackPickerOpen && (view.canGoBack || view.canGoNext) ? <View style={styles.journeyActions}>
          {view.canGoBack ? <MotionPressable accessibilityRole="button" accessibilityLabel="Backa till föregående träningssteg"
            accessibilityHint="Visar föregående övning i träningsresan." accessibilityState={{ disabled: Boolean(busyStepKey) || !onApplyProgression, busy }}
            disabled={Boolean(busyStepKey) || !onApplyProgression}
            style={({ pressed }) => [styles.journeyNavAction, pressed && !busyStepKey && styles.pressed, busyStepKey && styles.disabledAction]}
            onPress={() => { void submitProgressionAction(program.id, { kind: 'back', programVersionId: program.id, stepId }, 'Ni är tillbaka på föregående steg.'); }}>
            {busy && pendingOperation?.action.kind === 'back' ? <ActivityIndicator color={tokens.colors.primary} /> : <>
              <Ionicons name="chevron-back" size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />
              <Text numberOfLines={1} adjustsFontSizeToFit style={styles.journeyNavText}>Föregående</Text>
            </>}
          </MotionPressable> : null}
          {view.canGoNext ? <MotionPressable accessibilityRole="button" accessibilityLabel="Fortsätt till nästa träningssteg"
            accessibilityState={{ disabled: Boolean(busyStepKey) || !onApplyProgression, busy }}
            disabled={Boolean(busyStepKey) || !onApplyProgression}
            style={({ pressed }) => [styles.journeyNavAction, styles.journeyNext, pressed && !busyStepKey && styles.pressed, busyStepKey && styles.disabledAction]}
            onPress={() => { void submitProgressionAction(program.id, { kind: 'next', programVersionId: program.id, stepId }, ''); }}>
            {busy && pendingOperation?.action.kind === 'next' ? <ActivityIndicator color={tokens.colors.primary} /> : <>
              <Text numberOfLines={1} adjustsFontSizeToFit style={styles.journeyNavText}>Nästa</Text>
              <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />
            </>}
          </MotionPressable> : null}
        </View> : null}
        {!feedbackPickerOpen && !pendingOperation && suggestion?.kind === 'discover' ? renderDiscovery(suggestion) : null}
      </> : <View style={styles.emptyCard}>
        <Text style={styles.body}>Träningsresan är pausad. Återuppta den i programöversikten innan nästa pass.</Text>
      </View>}
    </View>;
  }

  function stepRows(program: PublishedTrainingProgram) {
    if (awaitingProgressionRefresh?.programId === program.id) return null;
    const states = stepStates(program);
    const journeyView = progressionState === 'ready' ? trainingProgressionPresentation(progression, program.id, program.steps) : null;
    const journeyData = journeyView?.journey ? progressionForProgram(progression, program.id) : null;
    const activeStepId = journeyView?.activeStepId ?? program.steps[states.indexOf('current')]?.id ?? null;
    const confirmedAtByStepId = Object.fromEntries((journeyData?.milestones ?? []).map((milestone) => [milestone.step_id, milestone.confirmed_at]));
    const entries = buildTrainingTimeline(
      program.steps,
      activeStepId,
      confirmedAtByStepId,
      program.completedAtByStepId,
      new Set(program.completedStepIds),
      undefined,
      undefined,
      journeyView?.journey ? 'Aktivt steg' : 'Nästa övning',
    );
    const activeIndex = entries.findIndex((entry) => entry.state === 'active');
    const completed = journeyView?.allMilestonesConfirmed && journeyView.canLogSession;
    const suggestion = journeyView ? followUpFor(program, journeyView) : null;
    const readyStepId = suggestion?.kind === 'advance' ? suggestion.stepId : null;
    return <><View style={styles.timeline} testID="training-journey-timeline">{entries.map((entry) => {
      const step = entry.step;
      const active = entry.state === 'active';
      const future = entry.state === 'upcoming';
      const confirmed = Boolean(entry.milestoneLabel);
      const repeat = active && Boolean(journeyView?.canLogSession && (confirmed || journeyView.currentStepSessions));
      const receiptVisible = savedSession?.programId === program.id && savedSession.stepId === step.id;
      const repeatLabel = suggestion?.kind !== 'adapt' ? 'Öva igen'
        : receiptVisible && journeyView?.canConfirmStep ? 'Visa övning' : trainingFeedbackAction[suggestion.feedback];
      const stepLabel = entry.milestoneLabel ?? (repeat ? 'Pass sparat' : entry.statusLabel);
      const tint = confirmed ? tokens.colors.success : active ? tokens.colors.training.accent : tokens.colors.borderStrong;
      const legacyActivityMarked = Boolean(entry.legacyActivityLabel);
      const stateIcon = confirmed ? 'checkmark-circle' : active ? 'radio-button-on' : entry.state === 'previous' && legacyActivityMarked ? 'checkmark-circle-outline' : 'ellipse-outline';
      const legacyLabel = entry.legacyActivityLabel;
      const timelineAccessibilityLabel = active
        ? journeyView?.journey ? `Aktivt steg i träningsresan: ${step.title}` : `Nästa övning: ${step.title}, övning ${entry.index + 1} av ${entries.length}`
        : future ? `Kommande övning: ${step.title}, kommer efter övning ${Math.max(1, activeIndex + 1)}${legacyLabel ? `, ${legacyLabel}` : ''}`
          : confirmed ? `Delmål bekräftat: ${step.title}` : `Tidigare steg: ${step.title}${legacyLabel ? `, ${legacyLabel}` : ''}`;
      const completeAnimationKey = animateCompleteTarget?.programId === program.id && animateCompleteTarget.stepId === step.id ? animateCompleteTarget.key : undefined;
      if (future && readyStepId === step.id && activeStepId) {
        const disabled = Boolean(busyStepKey || !onApplyProgression);
        return <MotionPressable key={step.id} testID={`training-timeline-step-${step.id}`} accessibilityRole="button"
          accessibilityLabel={`Fortsätt med ${step.title}`} accessibilityHint={`Startar steg ${entry.index + 1} och öppnar övningen.`}
          disabled={disabled} accessibilityState={{ disabled }}
          onPress={() => advanceJourney(program, activeStepId)}
          style={({ pressed }) => [styles.timelineRow, styles.readyRow, pressed && styles.pressed, disabled && styles.disabledAction]}>
          <View style={styles.readyIcon}>
            <Ionicons name="play" size={tokens.size.iconSm} color={tokens.colors.onPrimary} accessibilityElementsHidden />
          </View>
          <View style={styles.timelineCopy}>
            <Text style={styles.readyLabel}>Nästa steg · {entry.index + 1}/{entries.length}</Text>
            <Text style={styles.timelineTitle}>{step.title}</Text>
            <Text style={styles.readyAction}>Starta övningen</Text>
          </View>
          <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.category.water.fg} accessibilityElementsHidden />
        </MotionPressable>;
      }
      const repeatConfirmed = active && confirmed && repeat;
      if (active && !repeatConfirmed) return <View key={step.id} testID={`training-timeline-step-${step.id}`} style={[styles.timelineRow, !confirmed && styles.timelineActiveRow]}>
        <View style={styles.timelineRail}>
          {entry.index < entries.length - 1 ? <View style={[styles.timelineConnector, { backgroundColor: confirmed ? tokens.colors.success : tokens.colors.border }]} /> : null}
          <TrainingTimelineStatusIcon name={stateIcon} size={tokens.size.iconSm} color={tint}
            animateCompleteKey={animateCompleteTarget?.programId === program.id && animateCompleteTarget.stepId === step.id ? animateCompleteTarget.key : undefined}
            onCompleteAnimationStart={consumeCompletionAnimation} />
        </View>
        <View style={styles.timelineCopy}>
          <Text style={styles.timelineStatus}>{receiptVisible && !confirmed ? 'Steg ' : stepLabel + ' · '}{entry.index + 1}/{entries.length}</Text>
          <Text style={styles.timelineTitle}>{step.title}</Text>
          {!confirmed ? <Text style={styles.timelineInstruction} numberOfLines={2}>{trainingInstructionPreview(step.instruction)}</Text> : null}
          <Button variant="secondary" compact label={journeyView?.journey && !journeyView.canLogSession ? 'Visa övning' : repeat ? repeatLabel : 'Öva nu'}
            accessibilityLabel={repeat ? `${repeatLabel}: ${step.title}` : `Öppna ${journeyView?.journey && !journeyView.canLogSession ? 'pausad' : journeyView?.journey ? 'aktivt' : 'nästa'} steg: ${step.title}`}
            onPress={() => setSelection({ programId: program.id, stepId: step.id })} />
        </View>
        <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tint} />
      </View>;
      return <MotionPressable key={step.id} testID={`training-timeline-step-${step.id}`} accessibilityRole="button"
        accessibilityLabel={repeatConfirmed ? `Öva igen: ${step.title}` : timelineAccessibilityLabel}
        accessibilityHint={repeatConfirmed ? stepLabel : future ? 'Öppnar en förhandsvisning av övningen.' : 'Öppnar övningsinstruktionen.'}
        onPress={() => setSelection({ programId: program.id, stepId: step.id })}
        style={({ pressed }) => [styles.timelineRow, future && styles.timelineUpcomingRow, pressed && styles.pressed]}>
        <View style={styles.timelineRail}>
          {entry.index < entries.length - 1 ? <View style={[styles.timelineConnector, { backgroundColor: confirmed ? tokens.colors.success : tokens.colors.border }]} /> : null}
          <TrainingTimelineStatusIcon name={stateIcon} size={tokens.size.iconSm} color={tint}
            animateCompleteKey={completeAnimationKey} onCompleteAnimationStart={consumeCompletionAnimation} />
        </View>
        <View style={styles.timelineCopy}>
          <Text style={[styles.timelineStatus, future && styles.timelineUpcomingText]}>{repeatConfirmed ? stepLabel : entry.statusLabel} · {entry.index + 1}/{entries.length}</Text>
          <Text style={[styles.timelineTitle, future && styles.timelineUpcomingText]}>{step.title}</Text>
          {repeatConfirmed && <View style={styles.repeatLabel}>
            <Ionicons name="refresh-outline" size={16} color={tokens.colors.primary} accessibilityElementsHidden />
            <Text style={styles.repeatText}>Öva igen</Text>
          </View>}
          {legacyLabel && !repeatConfirmed ? <Text style={[styles.timelineStatus, future && styles.timelineUpcomingText]}>{legacyLabel}</Text> : null}
        </View>
        <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tint} />
      </MotionPressable>;
    })}</View>
      {completed ? <View style={styles.journeySection}>
        {suggestion?.kind === 'discover' ? renderDiscovery(suggestion) : null}
        <Button variant="tertiary" compact label="Visa alla program" accessibilityLabel="Visa alla träningsprogram"
          onPress={() => { setOpenProgramId(null); setSelectedView('all'); }} />
      </View> : null}
    </>;
  }

  function openResetConfirmation(program: PublishedTrainingProgram) {
    if (completedCount(program) === 0 || busyStepKey || resetFlight.current) return;
    setResetTarget({ program, fingerprint: programResetFingerprint(program) });
  }

  function confirmReset() {
    const target = resetTarget;
    if (!target || resetFlight.current || busyStepKey) return;
    const current = visiblePrograms.find((program) => program.id === target.program.id);
    if (openProgramId !== target.program.id || !current || programResetFingerprint(current) !== target.fingerprint || completedCount(current) === 0) {
      setResetTarget(null);
      return;
    }
    resetFlight.current = { programId: target.program.id, sawBusy: false };
    setResetTarget(null);
    if (reviewMode && isReviewTrainingProgram(target.program.id)) {
      setReviewCompleted((value) => resetReviewTrainingProgram(value, target.program.id));
      resetFlight.current = null;
      return;
    }
    onResetProgram(target.program);
  }

  usePageStart(selectedProgram
    ? `${selectedProgram.id}:${selectedStep?.id ?? 'about'}:${selectedExerciseMotionKey}`
    : openProgram?.id ?? selectedView);

  if (focusStep?.readOnly) return <View testID="historical-training-step-detail" style={styles.focusedPage}>
    <AppBar mode="Back" title="Träningssteg" actionLabel="Tillbaka till uppgifter" onAction={onCloseStep ?? onContinue} variant="compact" />
    {historicalDetail?.status === 'loading' || !historicalDetail ? <View style={styles.focusedCard}>
      <Text style={styles.stepMeta}>Sparad aktivitet · {formatHistoricalDate(focusStep.dateKey)}</Text>
      <Text style={styles.body}>Hämtar det publicerade träningssteget…</Text>
    </View> : historicalDetail.status === 'partial' ? <View style={styles.focusedCard}>
      <Text style={styles.emptyTitle}>Steget kunde inte hämtas</Text>
      <Text style={styles.body}>Försök igen när anslutningen fungerar.</Text>
      <Button variant="tertiary" label="Försök igen" accessibilityLabel="Hämta träningssteget igen" onPress={onRetry} />
    </View> : historicalDetail.status === 'unavailable' || !historicalDetail.detail ? <View style={styles.focusedCard}>
      <Text style={styles.emptyTitle}>Steget är inte längre tillgängligt</Text>
      <Text style={styles.body}>Det publicerade träningssteget kunde inte hittas. Uppgifterna uppdateras när du går tillbaka.</Text>
    </View> : <View style={styles.focusedCard}>
      <Text style={styles.stepMeta}>{historicalDetail.detail.programTitle} · {formatHistoricalDate(focusStep.dateKey)}</Text>
      <Text accessibilityRole="header" style={styles.exerciseTitle}>{historicalDetail.detail.stepTitle}</Text>
      <TrainingInstruction title={historicalDetail.detail.stepTitle} instruction={historicalDetail.detail.instruction} />
      <Text style={styles.note}>{focusStep.completed ? 'Markerad som genomförd' : 'Inte markerad för den dagen'} · Endast läsning</Text>
    </View>}
  </View>;

  if (focusStep) return <View testID="home-training-step-detail" style={styles.focusedPage}>
    <AppBar mode="Back" title="Träningssteg"
      actionLabel={focusStep.returnPage === 'checklist' ? 'Tillbaka till uppgifter' : focusStep.returnPage === 'progress' ? 'Tillbaka till Dagens framsteg' : 'Tillbaka till Hem'}
      onAction={onCloseStep ?? onContinue} variant="compact" />
    {!selectedProgram || !selectedStep ? <View style={styles.emptyCard}>
      <Text style={styles.emptyTitle}>Steget är inte tillgängligt</Text>
      <Text style={styles.body}>Det valda träningssteget kunde inte hämtas från dagens publicerade program.</Text>
      <Button variant="tertiary" label="Försök igen" accessibilityLabel="Hämta träningssteget igen" onPress={onRetry} />
    </View> : <View style={styles.focusedCard}>
      <Text style={styles.stepMeta}>{selectedProgram.title}</Text>
      <Text accessibilityRole="header" style={styles.exerciseTitle}>{selectedStep.title}</Text>
      <TrainingInstruction key={selectedStep.id} title={selectedStep.title} instruction={selectedStep.instruction} />
      <Text style={styles.note}>Anpassa efter din hund och pausa när det behövs.</Text>
      {selectedProgram.completedStepIds.includes(selectedStep.id) ? <>
        <Text style={styles.note}>Aktiviteten är markerad. Färdighet bedömer du separat i träningsresan.</Text>
        {onUnmarkStep || (reviewMode && isReviewTrainingProgram(selectedProgram.id)) ? <Button variant="tertiary" label="Avmarkera" accessibilityLabel={`Avmarkera ${selectedStep.title}`} loading={busyStepKey === `${selectedProgram.id}:${selectedStep.id}:unmark`} disabled={Boolean(busyStepKey)} onPress={() => { void unmark(); }} /> : null}
      </> : <>
        {nextStep?.id !== selectedStep.id ? <Text style={styles.note}>Börja med {nextStep?.title} innan du markerar den här övningen.</Text> : null}
      <Button variant={legacyActivityButtonVariant(selectedProgram.id)} label="Logga utförd aktivitet" accessibilityLabel={`Logga utförd träningsaktivitet: ${selectedStep.title}`} loading={busyStepKey === `${selectedProgram.id}:${selectedStep.id}`} disabled={Boolean(busyStepKey) || nextStep?.id !== selectedStep.id} onPress={() => { void complete(); }} />
      </>}
      <Toast visible={Boolean(successMessage)} tone="success" confirmed message={successMessage || undefined} autoDismissMs={2500} onAutoDismiss={() => setSuccessMessage('')} />
      <Toast visible={Boolean(error)} tone="error" message={error || undefined} onRetry={onRetry} />
    </View>}
  </View>;

  if (selectedProgram) return <View testID="training-exercise-page" style={styles.focusedPage}
    accessibilityLabel={selectedStep?.title ?? 'Om programmet'}>
    <AppBar mode="Back" title={selectedStep ? 'Träning' : 'Om programmet'} variant="compact" titleVariant="screen"
      disabled={Boolean(busyStepKey) || selectedOperation?.status === 'pending'}
      onAction={() => {
        if (busyStepKey || selectedOperation?.status === 'pending') return;
        setFeedbackDraft(null);
        setFeedbackPickerOpen(false);
        if (feedbackStageOpen) setProgressionMessage(null);
        setSelection(null);
        setAwaitingProgressionRefresh(null);
      }} />
    {!waitingForSelectedRefresh && selectedStep ? <>
      {!compactExerciseStage ? <View style={styles.exerciseBanner} testID="training-exercise-banner">
        <ProgramImage program={selectedProgram} />
      </View> : null}
      <Text accessibilityRole="header" style={styles.exerciseTitle}>{selectedStep.title}</Text>
    </> : null}
    <TrainingStepTransition motionKey={selectedExerciseMotionKey} scope={`${selectedProgram.id}:${selectedStep?.id ?? ''}`}>
      <View style={styles.exerciseContent}>
        {waitingForSelectedRefresh && progressionState !== 'ready' ? <View style={styles.emptyCard}><Text style={styles.body}>Träningsresan kunde inte hämtas.</Text><Button variant="tertiary" label="Försök igen" accessibilityLabel="Hämta träningsresan igen" onPress={() => { setAwaitingProgressionRefresh(null); onRetry(); }} /></View> : waitingForSelectedRefresh ? <View style={styles.emptyCard}><Text style={styles.body}>Ändringen är sparad. Läs in träningsresan igen.</Text><Button variant="tertiary" label="Hämta igen" accessibilityLabel="Hämta träningsresan igen" onPress={() => { setAwaitingProgressionRefresh(null); onRetry(); }} /></View> : <>
          {!selectedStep ? <>
            <Text style={styles.exerciseTitle}>{selectedProgram?.title}</Text>
            {renderGoal(selectedProgram)}
          </> : null}
          {selectedStep && selectedTimelineEntry ? <View style={styles.exerciseProgress}>
            <View style={styles.exerciseSummary}>
              <Text testID="training-exercise-step-position" style={styles.timelineStatus}>Steg {selectedTimelineEntry.index + 1}/{selectedProgram?.steps.length ?? 0}</Text>
              {selectedActiveExercise && !selectedOperation && !compactExerciseStage && selectedJourneyView && selectedJourneyView.currentStepSessions > 0
                ? <Text testID="training-step-sessions" style={styles.timelineStatus}>{journeySessionCountLabel(selectedJourneyView.currentStepSessions)}</Text> : null}
            </View>
            {selectedJourneyData && selectedProgram && selectedJourneyView && !pendingProgressions[selectedProgram.id] ? <Progress showLabel={false} value={selectedProgram.steps.length > 0 ? selectedJourneyView.confirmedMilestones / selectedProgram.steps.length * 100 : 0}
              label={journeyStepProgressLabel(selectedJourneyView.confirmedMilestones, selectedProgram.steps.length)} /> : null}
          </View> : null}
          <Toast visible={Boolean(successMessage) && Boolean(selectedProgram)} tone="success" confirmed message={successMessage || undefined} autoDismissMs={2500} onAutoDismiss={() => setSuccessMessage('')} />
          {selectedStep && !compactExerciseStage ? <TrainingInstruction key={selectedStep.id} title={selectedStep.title} instruction={selectedStep.instruction}
            feedback={exerciseFollowUp?.kind === 'adapt' ? exerciseFollowUp.feedback : null} />
            : compactExerciseStage ? null : <Text style={styles.body}>{selectedProgram?.body}</Text>}
          {!selectedStep ? <Text style={styles.note}>Anpassa efter din hund och pausa när det behövs.</Text> : null}
          {!selectedStep && selectedProgram ? <>
            <ContentSources sources={selectedProgram.sources} onOpenSource={(source) => {
              void Linking.openURL(source).then(() => setSourceMessage('')).catch(() => setSourceMessage('Källan kunde inte öppnas. Försök igen.'));
            }} />
            {sourceMessage ? <Text accessibilityLiveRegion="polite" style={styles.note}>{sourceMessage}</Text> : null}
          </> : null}
          {selectedProgram && selectedStep && !selectedTimelineReadOnly && (progressionState !== 'ready' || !progression.journeys.some((journey) => journey.program_version_id === selectedProgram.id) || progression.journeys.find((journey) => journey.program_version_id === selectedProgram.id)?.state === 'paused') ? renderJourneyOverview(selectedProgram, false) : null}
          {selectedProgram && selectedStep ? renderJourneyExercise(selectedProgram, selectedStep.id, selectedJourneyView) : null}
          {selectedStep && selectedTimelineReadOnly ? <View style={styles.readOnlyNotice} testID="training-step-read-only">
            <Ionicons name="eye-outline" size={tokens.size.iconSm} color={tokens.colors.textSecondary} />
            <Text style={styles.noteCompact}>{selectedTimelineEntry?.milestoneLabel ?? (selectedTimelineEntry?.state === 'upcoming'
              ? 'Kommande steg · endast förhandsvisning' : 'Tidigare steg · endast läsning')}</Text>
          </View> : selectedStep && !feedbackPickerOpen && !selectedJourneyView?.journey ? <View style={styles.legacySection}>
            {selectedProgram?.completedStepIds.includes(selectedStep.id) ? <Text style={styles.stepMeta}>Aktiviteten är markerad.</Text> : nextStep?.id !== selectedStep.id ? <Text style={styles.note}>Börja med {nextStep?.title} innan du markerar den här övningen.</Text> : null}
            <MotionPressable accessibilityRole="button" accessibilityState={{ expanded: legacyActivityOpen }} onPress={() => setLegacyActivityOpen((open) => !open)} style={styles.legacyDisclosure}>
              <Text style={styles.stepMeta}>Aktivitetsmarkeringar i programmet</Text><Ionicons name={legacyActivityOpen ? 'chevron-up' : 'chevron-down'} size={tokens.size.iconSm} color={tokens.colors.textSecondary} />
            </MotionPressable>
            {legacyActivityOpen ? selectedProgram?.completedStepIds.includes(selectedStep.id)
              ? onUnmarkStep || (reviewMode && isReviewTrainingProgram(selectedProgram.id)) ? <Button variant="tertiary" label="Avmarkera" accessibilityLabel={`Avmarkera ${selectedStep.title}`} loading={busyStepKey === `${selectedProgram.id}:${selectedStep.id}:unmark`} disabled={Boolean(busyStepKey)} onPress={() => { void unmark(); }} /> : null
              : <Button variant="tertiary" label="Logga utförd aktivitet" accessibilityLabel={`Logga utförd träningsaktivitet: ${selectedStep.title}`} loading={Boolean(busyStepKey)} disabled={Boolean(busyStepKey) || nextStep?.id !== selectedStep.id} onPress={() => { void complete(); }} /> : null}
          </View> : null}

          <Toast visible={Boolean(error) && Boolean(selectedProgram)} tone="error" message={error || undefined} onRetry={onRetry} />
        </>}
      </View>
    </TrainingStepTransition>
    {feedbackStageOpen && selectedProgram && selectedStep ? <View style={styles.feedbackFooter}>
      <Button label="Spara pass" accessibilityLabel="Spara träningspass" loading={busyStepKey === `journey:${selectedProgram.id}`}
        disabled={Boolean(busyStepKey) || pendingProgressions[selectedProgram.id]?.status === 'pending' || !feedbackDraft || !onApplyProgression}
        onPress={() => { if (feedbackDraft) void submitProgressionAction(selectedProgram.id, { kind: 'record_session', programVersionId: selectedProgram.id, stepId: selectedStep.id, feedback: feedbackDraft }, 'Träningspasset är loggat.'); }} />
      {selectedSessionCancelAvailable ? <Button variant="tertiary" compact label="Avbryt" accessibilityLabel="Avbryt passloggning"
        onPress={() => { setFeedbackDraft(null); setProgressionMessage(null); setFeedbackPickerOpen(false); }} /> : null}
    </View> : null}
  </View>;

  return <View style={[styles.page, compactOverview && styles.compactPage]}>
    {initialStepUnavailable ? <View style={styles.emptyCard} accessibilityLiveRegion="polite">
      <Text style={styles.body}>Övningen är inte längre tillgänglig.</Text>
      <Button variant="tertiary" label="Stäng" accessibilityLabel="Stäng meddelandet om övningen" onPress={() => setInitialStepUnavailable(false)} />
    </View> : null}
    {openProgram
      ? <AppBar mode="Back" title={openProgram.title} disabled={programSaving} onAction={() => {
          if (programSaving) return;
          setAwaitingProgressionRefresh(null);
          setResetTarget(null);
          setOpenProgramId(null);
        }} variant="compact" />
      : selectedView === 'recommended'
        ? <Text accessibilityRole="header" style={[styles.screenTitle, compactOverview && styles.compactScreenTitle]}>Träning</Text>
        : <AppBar mode="Back" title="Träning" actionLabel="Tillbaka till Träning" onAction={() => setSelectedView('recommended')} variant="compact" />}
    <Toast visible={Boolean(error) && !selectedProgram} tone="error" message={error || undefined} onRetry={onRetry} />
    <Toast visible={Boolean(successMessage) && !selectedProgram} tone="success" confirmed message={successMessage} autoDismissMs={2500} onAutoDismiss={() => setSuccessMessage('')} />

    {openProgram ? <>
      {renderSavedSession(openProgram)}
      {renderJourneyOverview(openProgram)}
      {!reviewMode && (progressionState !== 'ready' || pendingProgressions[openProgram.id] || busyStepKey === `journey:${openProgram.id}`) ? null : openProgram.steps.length === 0
        ? <View style={styles.emptyCard}><Text style={styles.emptyTitle}>Inga övningar tillgängliga ännu</Text><Text style={styles.body}>Övningarna visas här när de är färdiga.</Text></View>
        : stepRows(openProgram)}
      <View style={styles.programActions}>
        <MotionPressable accessibilityRole="button" accessibilityLabel={`Läs om ${openProgram.title} och dess källor`} disabled={programSaving} accessibilityState={{ disabled: programSaving }}
          onPress={() => { setAwaitingProgressionRefresh(null); setSourceMessage(''); setSelection({ programId: openProgram.id, stepId: '' }); }} style={({ pressed }) => [styles.programInfoAction, pressed && styles.pressed]}>
          <Ionicons name="information-circle-outline" size={tokens.size.iconSm} color={tokens.colors.training.accent} />
          <Text style={styles.programInfoLabel}>Om programmet</Text>
        </MotionPressable>
        {completedCount(openProgram) > 0 ? <MotionPressable accessibilityRole="button" accessibilityLabel={`Börja om med ${openProgram.title}`}
          accessibilityHint="Öppnar en bekräftelse innan markeringarna tas bort."
          accessibilityState={{ disabled: Boolean(busyStepKey) }}
          disabled={Boolean(busyStepKey)} onPress={() => openResetConfirmation(openProgram)}
          style={({ pressed }) => [styles.resetIconAction, busyStepKey && styles.disabledAction, pressed && !busyStepKey && styles.pressed]}>
          <Ionicons name="refresh-outline" size={tokens.size.iconMd} color={tokens.colors.danger} />
        </MotionPressable> : null}
      </View>
    </> : <>
      {selectedView === 'recommended' ? <View style={[styles.editorialOverview, compactOverview && styles.compactEditorialOverview]} testID="training-recommended-view">
        {overviewProgram && overviewStep ? <MotionPressable testID="training-continue-card" accessibilityRole="button" accessibilityLabel={overviewAccessibilityLabel}
          accessibilityHint={advance ? 'Byter aktivt steg och öppnar övningen.' : overviewProgram && overviewStep && !overviewMustOpen ? `Öppnar ${overviewStep.title} i ${overviewProgram.title}.` : 'Öppnar träningsöversikten.'}
          onPress={() => overviewProgram && overviewStep
            ? advance && overviewJourneyView?.activeStepId && !overviewMustOpen ? advanceJourney(overviewProgram, overviewJourneyView.activeStepId)
              : overviewMustOpen ? setOpenProgramId(overviewProgram.id) : setSelection({ programId: overviewProgram.id, stepId: overviewStep.id })
            : setSelectedView('all')}
          style={({ pressed }) => [styles.heroCard, pressed && styles.pressed]}>
          {!heroTextBeforeImage ? <OverviewImage source={trainingHeroImageSource} icon="school-outline" style={[styles.heroPhotoFrame, compactOverview && styles.compactHeroPhotoFrame]} testID="training-hero-image" /> : null}
          <View style={[styles.heroContent, compactOverview && styles.compactHeroContent]}>
            <Text style={styles.heroEyebrow}>{overviewHeading}</Text>
            <Text style={[styles.heroTitle, compactOverview && styles.compactHeroTitle]}>{overviewStep?.title ?? 'Inga övningar tillgängliga ännu'}</Text>
            <Text style={[styles.heroDescription, compactOverview && styles.compactHeroDescription]}>
              {overviewStep ? overviewProgram?.title : null}
              {overviewJourneyView && overviewJourneyView.loggedSessions > 0
                ? ` · ${journeySessionCountLabel(overviewJourneyView.loggedSessions)}` : null}
            </Text>
            <View style={[styles.heroFooter, compactOverview && styles.compactHeroFooter]}>
              <View testID="training-hero-action" style={styles.heroActionPill}>
                <Ionicons name={overviewMustOpen || opensExerciseOnly ? 'arrow-forward' : 'play'} size={tokens.size.iconSm} color={editorial.colors.moss} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
                <Text style={styles.heroActionText}>{overviewActionLabel}</Text>
              </View>
              {overviewStatus ? <View style={styles.heroProgressWrap}>
                {overviewJourneyView ? <View testID="training-hero-progress-track" style={styles.heroProgressTrack} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                  {Array.from({ length: overviewProgressSegmentCount }, (_, index) => {
                    const segmentProgress = overviewProgram && overviewProgram.steps.length <= 6
                      ? index < overviewJourneyView.confirmedMilestones ? 1 : 0
                      : Math.max(0, Math.min(1, overviewConfirmedRatio * overviewProgressSegmentCount - index));
                    return <View key={index} style={styles.heroProgressSegment}>
                      <View style={[styles.heroProgressSegmentFill, { width: `${segmentProgress * 100}%` as `${number}%` }]} />
                    </View>;
                  })}
                </View> : null}
                <Text style={styles.heroProgress}>{overviewStatus}</Text>
              </View> : null}
            </View>
          </View>
          {heroTextBeforeImage ? <OverviewImage source={trainingHeroImageSource} icon="school-outline" style={[styles.heroPhotoFrame, styles.compactHeroPhotoFrame]} testID="training-hero-image" /> : null}
        </MotionPressable> : null}

        <View testID="training-program-links" style={[styles.editorialProgramLinks, compactOverview && styles.compactProgramLinks]}>
          <MotionPressable testID="training-open-all" accessibilityRole="button" accessibilityLabel="Alla övningar" onPress={() => setSelectedView('all')}
            style={({ pressed }) => [styles.editorialProgramLink, pressed && styles.pressed]}>
            <Ionicons name="albums-outline" size={tokens.size.iconSm} color={editorial.colors.ink} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
            <Text style={styles.editorialProgramLinkText}>Alla övningar</Text>
          </MotionPressable>
          <MotionPressable testID="training-open-mine" accessibilityRole="button" accessibilityLabel="Min träning" onPress={() => setSelectedView('mine')}
            style={({ pressed }) => [styles.editorialProgramLink, pressed && styles.pressed]}>
            <Ionicons name="time-outline" size={tokens.size.iconSm} color={editorial.colors.ink} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
            <Text style={styles.editorialProgramLinkText}>Min träning</Text>
          </MotionPressable>
        </View>

        {alternativePrograms.length > 0 && ageWeeks !== null ? <Text accessibilityRole="header"
          style={[styles.editorialSectionTitle, compactOverview && styles.compactEditorialSectionTitle]}>Prova något nytt</Text> : null}
        {ageWeeks === null ? <View style={styles.editorialEmpty}>
          <Text style={styles.emptyTitle}>Lägg till hundens födelsedatum</Text>
          <Text style={styles.body}>Då kan vi visa vilka publicerade program som passar åldern.</Text>
          {onAddBirthDate ? <Button variant="secondary" label="Lägg till födelsedatum" accessibilityLabel="Lägg till födelsedatum" onPress={onAddBirthDate} /> : null}
        </View> : alternativePrograms.length > 0 ? <View testID="training-recommendation-list" style={styles.editorialRecommendationList}>
          {alternativePrograms.slice(0, 2).map((program, index) => {
            const next = pickNextExercise([program]);
            const step = next && program.steps.find((candidate) => candidate.id === next.stepId);
            if (!next || !step) return null;
            const image = trainingProgramImage(program);
            return <MotionPressable key={program.id} testID={`training-recommendation-${program.id}`} accessibilityRole="button"
              accessibilityLabel={`Öppna nästa övning ${step.title} i ${program.title}`}
              accessibilityHint={`Öppnar ${step.title} i ${program.title}.`}
              onPress={() => setSelection({ programId: program.id, stepId: step.id })}
              style={({ pressed }) => [styles.editorialRecommendationRow, index > 0 && styles.editorialRecommendationDivider, pressed && styles.pressed]}>
              <OverviewImage source={trainingImageSources[image.key]} icon="paw-outline"
                style={styles.editorialRecommendationImage} testID={`training-recommendation-image-${program.id}`} />
              <View style={styles.editorialRecommendationCopy}>
                <Text style={styles.editorialRecommendationTitle} testID="training-recommendation-step-title">{step.title}</Text>
                <Text style={styles.editorialRecommendationDescription}>{program.title}</Text>
              </View>
              <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={editorial.colors.moss} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
            </MotionPressable>;
          })}
        </View> : <View testID="training-overview-empty" style={styles.editorialEmpty}>
          {progressionState === 'error' ? <>
            <Text style={styles.emptyTitle}>Träningen kunde inte hämtas</Text>
            <Button variant="tertiary" label="Försök igen" accessibilityLabel="Hämta träningsresan igen" onPress={onRetry} />
          </> : <>
            <Text style={styles.emptyTitle}>{overviewStep ? 'Inga fler rekommendationer' : allComplete ? 'Ni har gått igenom allt just nu' : 'Inga övningar tillgängliga ännu'}</Text>
            <Text style={styles.body}>{allComplete && !overviewStep
              ? 'Sparade övningar finns under Min träning.'
              : 'Nya program visas när de finns för hundens ålder.'}</Text>
            {onOpenKnowledge ? <Button variant="tertiary" label="Öppna Kunskap" accessibilityLabel="Öppna Kunskap" onPress={onOpenKnowledge} /> : null}
          </>}
        </View>}

      </View> : null}

      {selectedView === 'all' ? <View style={styles.viewBody} testID="training-all-view">
        <SectionHeader title="Alla övningar" />
        {!reviewMode && progressionState !== 'ready' ? <View style={styles.emptyCard}><Text style={styles.body}>Träningsresorna kunde inte hämtas.</Text><Button variant="tertiary" label="Försök igen" accessibilityLabel="Hämta träningsresan igen" onPress={onRetry} /></View> : null}
        {visiblePrograms.length === 0 ? <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Inga övningar tillgängliga ännu</Text>
          <Text style={styles.body}>Program visas här när de finns publicerade för hunden.</Text>
        </View> : renderProgramList(sortedPrograms, true)}
      </View> : null}

      {selectedView === 'mine' ? <View style={styles.viewBody} testID="training-mine-view">
        <SectionHeader title="Mina program" />
        <Text style={styles.body}>Här samlas program som ni har markerat eller startat en träningsresa i.</Text>
        {paused.filter((item) => item.title !== null).map((item) => <View key={item.versionId} style={styles.pausedCard}>
          <Text style={styles.programTitle}>{item.title}{item.versionNumber === null ? '' : ` · version ${item.versionNumber}`} · pausad</Text>
          <Text style={styles.note}>{item.completedCount === 1 ? '1 genomförd övning finns kvar.' : `${item.completedCount} genomförda övningar finns kvar.`}</Text>
        </View>)}
        {paused.some((item) => item.title === null) ? <View style={styles.pausedCard} testID="training-unavailable-progress">
          <Text style={styles.programTitle}>Tidigare program</Text>
          <Text style={styles.note}>{paused.filter((item) => item.title === null).length === 1
            ? 'Ett tidigare program är inte längre tillgängligt. Sparade markeringar finns kvar.'
            : `${paused.filter((item) => item.title === null).length} tidigare program är inte längre tillgängliga. Sparade markeringar finns kvar.`}</Text>
        </View> : null}
        {!reviewMode && progressionState !== 'ready' ? <View style={styles.emptyCard}><Text style={styles.body}>Träningsresorna kunde inte hämtas.</Text><Button variant="tertiary" label="Försök igen" accessibilityLabel="Hämta träningsresan igen" onPress={onRetry} /></View> : null}
        {minePrograms.length === 0 && paused.length === 0 && (reviewMode || progressionState === 'ready') ? <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Inga sparade träningsresor eller aktivitetsmarkeringar ännu</Text>
          <Text style={styles.body}>Starta en resa eller markera en aktivitet så hittar du programmet här.</Text>
          <Button variant="tertiary" label="Utforska övningar" accessibilityLabel="Utforska övningar" onPress={() => setSelectedView('all')} />
        </View> : minePrograms.length > 0 ? renderProgramList(minePrograms, false) : null}
      </View> : null}
    </>}

    <Dialog visible={Boolean(resetTarget && resetTargetIsCurrent)} title={resetTarget ? `Börja om med ${resetTarget.program.title}?` : 'Börja om?'}
      onRequestClose={() => setResetTarget(null)} onConfirm={confirmReset} confirmLabel="Börja om" confirmVariant="destructive" cancelLabel="Avbryt" compactActions>
      <Text style={styles.resetDialogBody}>Markeringarna i det här programmet tas bort. Du får ett meddelande om allt inte går att rensa.</Text>
    </Dialog>
  </View>;
}

function TrainingStepTransition({ children, motionKey, scope }: { children: React.ReactNode; motionKey: string; scope: string }) {
  const reduced = useReducedMotion();
  const [opacity] = useState(() => new Animated.Value(1));
  const previous = useRef({ motionKey, scope });
  useLayoutEffect(() => {
    const before = previous.current;
    previous.current = { motionKey, scope };
    opacity.stopAnimation();
    if (before.motionKey === motionKey || reduced) { opacity.setValue(1); return; }
    opacity.setValue(0.85);
    const animation = Animated.timing(opacity, { toValue: 1, duration: tokens.motion.enter, easing: Easing.out(Easing.cubic), useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [motionKey, opacity, reduced, scope]);
  return <Animated.View testID="training-step-transition" style={{ opacity }}>{children}</Animated.View>;
}

function TrainingInstruction({ title, instruction, feedback = null }: {
  title: string;
  instruction: string;
  feedback?: TrainingSessionFeedback | null;
}) {
  const presentation = presentTrainingInstruction(title, instruction);
  const [expanded, setExpanded] = useState(false);
  const summary = presentation.summary;
  const safety = expanded && summary?.originalIncludesStopRule ? null : summary?.safety;
  const help = expanded && summary?.originalIncludesHelp ? null : summary?.help;
  const safetyFirst = feedback === 'paused_early' && Boolean(safety);
  const { guidance, remaining } = splitTrainingGuidance(presentation.blocks, safetyFirst ? null : feedback);
  const safetyGuidance = summary && (safety || summary.pace || help) ? <View style={styles.safety} testID="training-exercise-guidance">
    {safety ? <>
      <Text accessibilityRole="header" style={styles.instructionHeading}>Trygg träning</Text>
      <Text style={styles.body}>{safety}</Text>
    </> : null}
    {summary.pace ? <Text style={styles.body}>{summary.pace}</Text> : null}
    {help ? <Text style={styles.noteCompact}>{help}</Text> : null}
  </View> : null;
  const renderBlocks = (blocks: typeof presentation.blocks) => blocks.map((block, index) => {
    if (block.type === 'heading') return <Text key={`heading-${index}`} accessibilityRole="header" style={styles.instructionHeading}>{block.text}</Text>;
    if (block.type === 'ordered') return <View key={`list-${index}`} style={styles.instructionList}>{block.items.map((item, itemIndex) =>
      <View key={`${item.number}-${itemIndex}`} style={styles.instructionStep}>
        <Text style={styles.instructionNumber}>{item.number}.</Text><Text style={[styles.body, styles.instructionStepText]}>{item.text}</Text>
      </View>)}</View>;
    return <Text key={`paragraph-${index}`} style={styles.body}>{block.text}</Text>;
  });
  return <View style={styles.instructionBlocks}>
    {presentation.goal ? <View style={styles.instructionGoal} testID="training-exercise-goal">
      <Ionicons name="flag-outline" size={tokens.size.iconMd} color={tokens.colors.training.accent} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
      <View style={styles.instructionGoalCopy}><Text accessibilityRole="header" style={styles.instructionHeading}>Mål med övningen</Text>
        <Text style={styles.body}>{presentation.goal}</Text></View>
    </View> : null}
    {safetyFirst ? safetyGuidance : null}
    {guidance.length > 0 ? <View style={styles.safety} testID="training-priority-guidance">{renderBlocks(guidance)}</View> : null}
    {summary && !expanded ? <>
      {summary.preparation ? <Text style={styles.body}>{summary.preparation}</Text> : null}
      <Text accessibilityRole="header" style={styles.instructionHeading}>Gör så här</Text>
      <View style={styles.instructionList}>{summary.steps.map((text, index) => <View key={text} style={styles.instructionStep}>
        <Text style={styles.instructionNumber}>{index + 1}.</Text>
        <Text style={[styles.body, styles.instructionStepText]}>{text}</Text>
      </View>)}</View>
    </> : null}
    {summary ? <>
      <MotionPressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => setExpanded(!expanded)}
        style={({ pressed }) => [styles.instructionDisclosure, pressed && styles.pressed]}>
        <Text style={styles.instructionLink}>{expanded ? 'Visa korta steg' : 'Varför och mer om övningen'}</Text>
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />
      </MotionPressable>
      {expanded ? <>
        <Text accessibilityRole="header" style={styles.instructionHeading}>Varför?</Text>
        <Text style={styles.body}>{summary.why}</Text>
        {summary.equipmentReminder ? <Text style={styles.body}>{summary.equipmentReminder}</Text> : null}
      </> : null}
    </> : null}
    {!summary || expanded ? <>
      {renderBlocks(remaining)}
      {presentation.clarification ? <Text style={styles.stepMeta}>{presentation.clarification}</Text> : null}
    </> : null}
    {!safetyFirst ? safetyGuidance : null}
  </View>;
}

function TrainingTimelineStatusIcon({ name, size, color, animateCompleteKey, onCompleteAnimationStart }: {
  name: ComponentProps<typeof Ionicons>['name'];
  size: number;
  color: string;
  animateCompleteKey?: string;
  onCompleteAnimationStart?: (key: string) => void;
}) {
  const reducedMotion = useReducedMotion();
  const [scale] = useState(() => new Animated.Value(1));
  const playedKey = useRef<string | null>(null);
  useEffect(() => {
    if (!animateCompleteKey || playedKey.current === animateCompleteKey) return;
    playedKey.current = animateCompleteKey;
    onCompleteAnimationStart?.(animateCompleteKey);
    scale.stopAnimation();
    if (reducedMotion) { scale.setValue(1); return; }
    scale.setValue(0.72);
    Animated.spring(scale, { toValue: 1, speed: 24, bounciness: 4, useNativeDriver: true }).start();
  }, [animateCompleteKey, onCompleteAnimationStart, reducedMotion, scale]);
  return <Animated.View style={{ transform: [{ scale }] }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    <Ionicons name={name} size={size} color={color} />
  </Animated.View>;
}

function progressionFingerprint(workspace: TrainingProgressionWorkspace, programId: string) {
  const selected = progressionForProgram(workspace, programId);
  return JSON.stringify({ journey: selected.journey, sessions: selected.sessions.map((row) => row.id), milestones: selected.milestones.map((row) => row.step_id).sort() });
}

function programResetFingerprint(program: PublishedTrainingProgram) {
  return JSON.stringify({ id: program.id, content_id: program.content_id, version: program.version, title: program.title,
    body: program.body, sources: program.sources, completedStepIds: program.completedStepIds,
    completedAtByStepId: program.completedAtByStepId,
    steps: program.steps.map(({ id, position, title, instruction }) => ({ id, position, title, instruction })),
    currentAgeBreedMatch: program.currentAgeBreedMatch, is_ai_generated: program.is_ai_generated });
}
function formatHistoricalDate(dateKey?: string): string {
  if (!dateKey || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return 'Sparad dag';
  const date = new Date(`${dateKey}T12:00:00.000Z`);
  return new Intl.DateTimeFormat('sv-SE', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(date);
}

const styles = StyleSheet.create({
  page: { gap: tokens.spacing.md, paddingBottom: tokens.spacing.xl, backgroundColor: editorial.colors.canvas },
  compactPage: { gap: tokens.spacing.xs, paddingBottom: tokens.spacing.md },
  focusedPage: { gap: tokens.spacing.md, paddingBottom: tokens.spacing.xl },
  focusedCard: { padding: tokens.spacing.lg, gap: tokens.spacing.sm, borderRadius: tokens.radius.md, backgroundColor: tokens.colors.training.continueSurface, borderWidth: tokens.size.stroke, borderColor: tokens.colors.border },
  screenTitle: { ...tokens.typography.screenTitle, color: editorial.colors.ink, marginBottom: tokens.spacing.xs },
  compactScreenTitle: { marginBottom: 0 },
  editorialOverview: { gap: tokens.spacing.md },
  compactEditorialOverview: { gap: tokens.spacing.sm },
  heroCard: { overflow: 'hidden', borderRadius: tokens.radius.lg, backgroundColor: editorial.colors.moss },
  heroPhotoFrame: { width: '100%', aspectRatio: 16 / 9 },
  compactHeroPhotoFrame: { width: '100%', height: 110, aspectRatio: undefined },
  overviewImageFrame: { position: 'relative', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: editorial.colors.paper },
  overviewImage: { width: '100%', height: '100%' },
  overviewImageFallback: { position: 'absolute', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', backgroundColor: editorial.colors.gold },
  heroContent: { gap: tokens.spacing.xs, padding: tokens.spacing.md, backgroundColor: editorial.colors.moss },
  compactHeroContent: { gap: tokens.spacing.xs, padding: tokens.spacing.sm },
  heroEyebrow: { ...editorial.typography.label, color: editorial.colors.gold },
  heroTitle: { ...editorial.typography.heroTitle, color: editorial.colors.paper },
  compactHeroTitle: { ...editorial.typography.compactHeroTitle },
  heroDescription: { ...editorial.typography.compactBody, lineHeight: 18, color: editorial.colors.paper },
  compactHeroDescription: { ...editorial.typography.compactBody },
  heroFooter: { minHeight: tokens.size.touchMin, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: tokens.spacing.sm, marginTop: tokens.spacing.xs },
  compactHeroFooter: { flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start', gap: tokens.spacing.xs, marginTop: 0 },
  heroActionPill: { minHeight: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: tokens.spacing.sm, paddingHorizontal: tokens.spacing.md, borderRadius: tokens.radius.full, backgroundColor: editorial.colors.gold },
  heroActionText: { ...editorial.typography.button, color: editorial.colors.moss },
  heroProgressWrap: { flexShrink: 1, gap: tokens.spacing.xs / 2, minWidth: 74 },
  heroProgress: { ...tokens.typography.caption, flexShrink: 1, color: editorial.colors.paper },
  heroProgressTrack: { flexDirection: 'row', gap: 3, width: '100%', height: 5 },
  heroProgressSegment: { flex: 1, overflow: 'hidden', borderRadius: tokens.radius.full, backgroundColor: 'rgba(255, 252, 246, 0.35)' },
  heroProgressSegmentFill: { height: '100%', borderRadius: tokens.radius.full, backgroundColor: editorial.colors.gold },
  editorialSectionTitle: { ...editorial.typography.cardTitle, color: editorial.colors.ink },
  compactEditorialSectionTitle: { ...editorial.typography.compactSection },
  editorialRecommendationList: { overflow: 'hidden', borderWidth: tokens.size.stroke, borderColor: editorial.colors.line, borderRadius: tokens.radius.md, backgroundColor: editorial.colors.paper },
  editorialRecommendationRow: { minHeight: 65, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.xs, padding: tokens.spacing.xs, backgroundColor: editorial.colors.paper },
  editorialRecommendationDivider: { borderTopWidth: tokens.size.stroke, borderTopColor: editorial.colors.line },
  editorialRecommendationImage: { width: 56, height: 52, flexShrink: 0, borderRadius: tokens.radius.sm },
  editorialRecommendationCopy: { flex: 1, minWidth: 0, gap: tokens.spacing.xs / 2 },
  editorialRecommendationTitle: { ...tokens.typography.caption, color: editorial.colors.ink, fontWeight: '700' },
  editorialRecommendationDescription: { ...editorial.typography.compactBody, color: editorial.colors.muted },
  editorialEmpty: { gap: tokens.spacing.xs, padding: tokens.spacing.md, borderWidth: tokens.size.stroke, borderColor: editorial.colors.line, borderRadius: tokens.radius.md, backgroundColor: editorial.colors.paper },
  editorialProgramLinks: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm, marginTop: tokens.spacing.xs },
  compactProgramLinks: { gap: tokens.spacing.xs, marginTop: 0 },
  editorialProgramLink: { flex: 1, minWidth: tokens.size.touchMin * 2, minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: tokens.spacing.sm, paddingHorizontal: tokens.spacing.sm, borderRadius: tokens.radius.md },
  editorialProgramLinkText: { ...editorial.typography.button, color: editorial.colors.ink },
  programActions: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.xs, marginTop: tokens.spacing.xs },
  programInfoAction: { flex: 1, minWidth: 0, minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.xs, paddingHorizontal: tokens.spacing.xs, borderRadius: tokens.radius.md },
  programInfoLabel: { ...tokens.typography.caption, color: tokens.colors.training.accent, fontWeight: '700', flexShrink: 1 },
  resetIconAction: { width: tokens.size.touchMin, minHeight: tokens.size.touchMin, alignItems: 'center', justifyContent: 'center', borderRadius: tokens.radius.md, borderWidth: tokens.size.stroke, borderColor: tokens.colors.border },
  disabledAction: { opacity: 0.5 },
  resetDialogBody: { ...tokens.typography.body, color: tokens.colors.textSecondary },
  pressed: { opacity: 0.75 },
  viewBody: { gap: tokens.spacing.md },
  sectionTitle: { ...tokens.typography.label, color: tokens.colors.textPrimary, flexShrink: 1 },
  timeline: { gap: 0, marginTop: tokens.spacing.sm },
  timelineRow: { minHeight: tokens.size.touchMin + tokens.spacing.md, flexDirection: 'row', alignItems: 'stretch', gap: tokens.spacing.sm, paddingVertical: tokens.spacing.sm, paddingHorizontal: tokens.spacing.xs, borderRadius: tokens.radius.md },
  timelineActiveRow: { backgroundColor: tokens.colors.training.continueSurface, borderWidth: tokens.size.stroke * 2, borderColor: tokens.colors.primary, paddingHorizontal: tokens.spacing.sm },
  readyRow: { marginTop: tokens.spacing.xs, paddingHorizontal: 12, paddingVertical: 14, gap: 12, alignItems: 'center', backgroundColor: tokens.colors.category.water.bg, borderRadius: tokens.radius.lg },
  readyIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.colors.category.water.fg, borderRadius: tokens.radius.full },
  readyLabel: { ...tokens.typography.caption, color: tokens.colors.category.water.fg, fontWeight: '700' },
  readyAction: { ...tokens.typography.label, color: tokens.colors.category.water.fg },
  repeatLabel: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  repeatText: { ...tokens.typography.caption, color: tokens.colors.primary, fontWeight: '700' },
  timelineUpcomingRow: { backgroundColor: 'transparent' },
  timelineRail: { width: tokens.size.touchMin / 2, alignItems: 'center', position: 'relative', paddingTop: tokens.spacing.xs },
  timelineConnector: { position: 'absolute', width: tokens.size.stroke * 2, top: tokens.spacing.xl, bottom: -tokens.spacing.md, left: tokens.size.touchMin / 4 - tokens.size.stroke, zIndex: -1 },
  timelineCopy: { flex: 1, minWidth: 0, gap: tokens.spacing.xs },
  timelineStatus: { ...tokens.typography.smallCaption, color: tokens.colors.training.accent, fontWeight: '700' },
  timelineUpcomingText: { color: tokens.colors.textSecondary },
  timelineTitle: { ...tokens.typography.label, color: tokens.colors.textPrimary, flexShrink: 1 },
  timelineInstruction: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  safety: { gap: tokens.spacing.xs, padding: tokens.spacing.md, borderRadius: tokens.radius.md, backgroundColor: tokens.colors.training.continueSurface },
  instructionLink: { ...tokens.typography.caption, color: tokens.colors.primary, textAlign: 'center', fontWeight: '700', flexShrink: 1 },
  instructionDisclosure: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: tokens.spacing.xs, minHeight: tokens.size.touchMin },
  instructionGoal: { flexDirection: 'row', alignItems: 'flex-start', gap: tokens.spacing.sm, paddingVertical: tokens.spacing.xs },
  instructionGoalCopy: { flex: 1, gap: tokens.spacing.xs },
  instructionStep: { flexDirection: 'row', alignItems: 'flex-start', gap: tokens.spacing.sm },
  instructionNumber: { ...tokens.typography.body, color: tokens.colors.training.accent, fontWeight: '700', minWidth: tokens.size.iconMd },
  instructionStepText: { flex: 1 },
  exerciseContent: { gap: tokens.spacing.md },
  instructionBlocks: { gap: tokens.spacing.sm, alignItems: 'stretch' },
  instructionHeading: { ...tokens.typography.label, color: tokens.colors.training.accent, textAlign: 'left' },
  instructionList: { gap: tokens.spacing.sm },
  journeyBanner: { height: tokens.size.trainingBannerHeight, width: '100%', borderRadius: tokens.radius.md, overflow: 'hidden', backgroundColor: tokens.colors.training.card, position: 'relative' },
  journeySummaryLine: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm },
  journeySummaryText: { ...tokens.typography.caption, color: tokens.colors.textPrimary, fontWeight: '700', flexShrink: 1 },
  readOnlyNotice: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.xs, paddingVertical: tokens.spacing.xs },
  noteCompact: { ...tokens.typography.caption, color: tokens.colors.textSecondary, marginVertical: 0 },
  stepMeta: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  programList: { gap: tokens.spacing.md },
  programInner: { gap: tokens.spacing.sm },
  programBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 5, paddingHorizontal: 10, borderRadius: tokens.radius.full, maxWidth: '100%' },
  catalogHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  catalogTitle: { ...editorial.typography.dateTitle, color: tokens.colors.textPrimary, flexShrink: 1 },
  programHeader: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: tokens.spacing.sm },
  programStatus: { ...tokens.typography.caption, flexShrink: 1, color: tokens.colors.textSecondary, fontWeight: '700' },
  pausedCard: { backgroundColor: tokens.colors.training.card, borderRadius: tokens.radius.md, paddingHorizontal: tokens.spacing.md, borderWidth: tokens.size.stroke, borderColor: tokens.colors.border },
  emptyCard: { marginTop: tokens.spacing.md, padding: tokens.spacing.lg, backgroundColor: tokens.colors.training.card, borderRadius: tokens.radius.md, borderWidth: tokens.size.stroke, borderColor: tokens.colors.border, gap: tokens.spacing.xs },
  emptyTitle: { ...tokens.typography.label, color: tokens.colors.textPrimary },
  goalLabel: { fontWeight: '700', color: tokens.colors.primary },
  programTitle: { ...tokens.typography.label, color: tokens.colors.textPrimary, flex: 1, flexShrink: 1 },
  exerciseTitle: { ...tokens.typography.heading, color: tokens.colors.textPrimary },
  body: { ...tokens.typography.body, color: tokens.colors.textPrimary },
  note: { ...tokens.typography.caption, color: tokens.colors.textSecondary, marginVertical: tokens.spacing.md },
  journeySection: { gap: tokens.spacing.sm },
  journeyCard: { padding: tokens.spacing.md, gap: tokens.spacing.sm, borderRadius: tokens.radius.md, backgroundColor: tokens.colors.training.card, borderWidth: tokens.size.stroke, borderColor: tokens.colors.border },
  legacySection: { gap: tokens.spacing.xs },
  legacyDisclosure: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  journeyActions: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm, justifyContent: 'space-between' },
  journeyNavAction: { minHeight: tokens.size.touchMin, minWidth: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.xs, paddingHorizontal: tokens.spacing.xs },
  journeyNext: { marginLeft: 'auto' },
  journeyNavText: { ...tokens.typography.caption, color: tokens.colors.primary, fontWeight: '700' },
  feedbackChoices: { gap: tokens.spacing.xs, padding: tokens.spacing.md, borderRadius: tokens.radius.md, backgroundColor: tokens.colors.training.card, borderWidth: tokens.size.stroke, borderColor: tokens.colors.border },
  feedbackFooter: { gap: tokens.spacing.xs },
  feedbackHeading: { ...tokens.typography.label, color: tokens.colors.textPrimary, marginBottom: tokens.spacing.xs },
  feedbackOption: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm, paddingHorizontal: tokens.spacing.sm, borderRadius: tokens.radius.sm, borderWidth: tokens.size.stroke, borderColor: tokens.colors.border, backgroundColor: tokens.colors.surface },
  feedbackOptionSelected: { borderColor: tokens.colors.training.accent, backgroundColor: tokens.colors.training.continueSurface },
  feedbackOptionText: { ...tokens.typography.body, color: tokens.colors.textPrimary, flex: 1 },
  milestonePrompt: { alignSelf: 'stretch', gap: tokens.spacing.xs },
  milestoneQuestion: { ...tokens.typography.caption, textAlign: 'center', color: tokens.colors.textSecondary },
  milestoneButton: { alignSelf: 'center', justifyContent: 'center', minHeight: tokens.size.touchMin, maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.xs, paddingHorizontal: tokens.spacing.md, borderRadius: tokens.radius.full, backgroundColor: tokens.colors.primary },
  milestoneButtonText: { ...tokens.typography.label, textAlign: 'center', color: tokens.colors.onPrimary, flexShrink: 1 },
  completeStatus: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.xs },
  completeText: { ...tokens.typography.label, color: tokens.colors.success, fontWeight: '700' },
  discovery: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm, borderTopWidth: tokens.size.stroke, borderTopColor: tokens.colors.border, paddingVertical: tokens.spacing.sm },
  discoveryCopy: { flex: 1, gap: tokens.spacing.xs },
  milestoneTitle: { ...tokens.typography.label, color: tokens.colors.textPrimary },
  confirmedMilestoneRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: tokens.spacing.sm },
  confirmedMilestone: { flex: 1, ...tokens.typography.caption, color: tokens.colors.training.accent, fontWeight: '700' },
  undoAction: { minHeight: tokens.size.touchMin, minWidth: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: tokens.spacing.xs, paddingHorizontal: tokens.spacing.sm, borderRadius: tokens.radius.full, backgroundColor: tokens.colors.training.continueSurface },
  undoLabel: { ...tokens.typography.label, color: tokens.colors.training.accent },
  savedSessionCard: { gap: tokens.spacing.sm, padding: tokens.spacing.md, borderRadius: tokens.radius.md, backgroundColor: tokens.colors.training.continueSurface },
  savedSessionHeading: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm },
  savedSessionCopy: { flex: 1, minWidth: 0, gap: tokens.spacing.xs },
  exerciseBanner: { aspectRatio: 3, width: '100%', borderRadius: tokens.radius.md, overflow: 'hidden', backgroundColor: tokens.colors.training.card },
  exerciseProgress: { gap: tokens.spacing.xs },
  exerciseSummary: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: tokens.spacing.xs },
  progressionMessage: { ...tokens.typography.caption, color: tokens.colors.danger },
});
