import { EditorialImage as Image } from '../../components/ui/EditorialImage';
import { AccessibilityInfo, ActivityIndicator, Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AppBar, Button, DailyActivityItem, Skeleton } from '../../components/ui';
import { MessageCard } from '../../components/AppPrimitives';
import type { DailyRoutineDay } from './daily-activity-data';
import { dailyProgressRingFill, selectDailyProgress, type DailyProgressSourceState, type HomeDailyActivity } from './daily-activity-model';
import { checklistDateLabel } from './DailyChecklistScreen';
import { tokens } from '../../theme/tokens';
import { useReducedMotionPreference } from '../../components/ui/Motion';
import { createDailyRingMotionIntent } from './daily-ring-motion';

export function DailyProgressScreen({ dogName, dateKey, scopeKey = '', state, activities, refreshing = false, refreshError = false,
  mutationBusy = false, mutationKey = '', mutationMessage = '', mutationError = false,
  onBack, onRetry, onRetryMutation, onManage, onOpenChecklist, onOpenTrainingStep, onSetRoutineCompletion }: {
  dogName: string;
  dateKey: string;
  scopeKey?: string;
  state: DailyProgressSourceState;
  activities: readonly HomeDailyActivity[];
  refreshing?: boolean;
  refreshError?: boolean;
  mutationBusy?: boolean;
  mutationKey?: string;
  mutationMessage?: string;
  mutationError?: boolean;
  onBack: () => void;
  onRetry: () => void;
  onRetryMutation?: () => void;
  onManage: () => void;
  onOpenChecklist: () => void;
  onOpenTrainingStep: (programId: string, stepId: string) => void;
  onSetRoutineCompletion: (row: DailyRoutineDay, itemId: string, completed: boolean) => void;
}) {
  const progress = selectDailyProgress(activities, state);
  const readyWithActivities = progress.coverage === 'complete';
  const motionPreference = useReducedMotionPreference();
  const [motionIntent] = useState(createDailyRingMotionIntent);
  const [progressMotion, setProgressMotion] = useState<{ id: number; from: number; to: number } | null>(null);
  const [motionPreferenceRevision, setMotionPreferenceRevision] = useState(0);
  const motionSequence = useRef(0);
  const snapshot = useMemo(() => ({ scope: scopeKey, complete: state === 'ready' && readyWithActivities, activities,
    mutationKey, busy: mutationBusy, error: mutationError || refreshError, refreshing,
    reduced: !motionPreference.ready || motionPreference.reduced }), [scopeKey, state, readyWithActivities, activities,
    mutationKey, mutationBusy, mutationError, refreshError, refreshing, motionPreference.ready, motionPreference.reduced]);
  useLayoutEffect(() => {
    const next = motionIntent.observe(snapshot);
    if (next) setProgressMotion({ id: ++motionSequence.current, ...next });
  }, [motionIntent, snapshot]);
  useEffect(() => {
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', () => {
      motionIntent.reset();
      setMotionPreferenceRevision((revision) => revision + 1);
    });
    return () => subscription.remove();
  }, [motionIntent]);
  useEffect(() => () => motionIntent.reset(), [motionIntent]);

  function renderActivity(item: HomeDailyActivity) {
    const routineDay = item.routineDay;
    const itemMutationKey = routineDay && item.routineItemId ? `complete-routine:${routineDay.id}:${item.routineItemId}` : '';
    const itemMutation = Boolean(itemMutationKey && mutationKey === itemMutationKey);
    const readbackError = itemMutation && mutationMessage.startsWith('Ändringen sparades, men dagens lista');
    return <DailyActivityItem key={item.id} variant="home" kind={item.kind} trainingStatusShape={item.kind === 'training' ? 'square' : undefined}
      label={item.label} routineLabel={item.routineLabel} icon={item.icon} showRoutineIcon={item.kind === 'routine'}
      accessibilityLabel={item.kind === 'routine' ? `Rutin ${item.routineLabel ?? ''}, punkt ${item.label}` : `Träningsuppgift: ${item.label}`}
      feedbackKey={routineDay ? `${routineDay.dog_id}:${routineDay.date_key}:${routineDay.id}:${item.routineItemId}` : undefined}
      confirmed={state === 'ready' && !mutationBusy && !mutationError}
      completed={item.completed} pending={itemMutation && mutationBusy}
      statusMessage={itemMutation ? mutationMessage : ''} statusError={itemMutation && mutationError}
      onToggle={routineDay && item.routineItemId ? () => {
        motionIntent.request(snapshot, item.id, itemMutationKey, !item.completed);
        onSetRoutineCompletion(routineDay, item.routineItemId!, !item.completed);
      } : undefined}
      onOpen={item.kind === 'training' && item.programId && item.stepId
        ? () => onOpenTrainingStep(item.programId!, item.stepId!)
        : onOpenChecklist}
      onRetry={itemMutation ? (onRetryMutation ?? (readbackError ? onRetry : undefined)) : undefined} />;
  }

  const dateLabel = checklistDateLabel(dateKey);
  return <View style={styles.page} testID="daily-progress-screen">
    <AppBar mode="Back" title="Dagens framsteg" actionLabel="Tillbaka till Hem" onAction={onBack} variant="compact" />
    <Text style={styles.dateHeading}>{dateLabel.charAt(0).toUpperCase() + dateLabel.slice(1)}</Text>
    {refreshError && state === 'ready' ? <MessageCard>Uppdateringen kunde inte hämtas. Du ser senast hämtade aktiviteter.</MessageCard> : null}
    {refreshing ? <ActivityIndicator accessibilityRole="progressbar" accessibilityLabel="Dagens framsteg uppdateras" size="small" color={tokens.colors.home.greenStrong} /> : null}

    {readyWithActivities ? <>
      <View testID="daily-progress-summary" style={styles.summaryCard}>
        <ProgressBarSummary completed={progress.completedCount} total={progress.totalCount} dogName={dogName}
          motion={progressMotion} reduced={!motionPreference.ready || motionPreference.reduced} preferenceRevision={motionPreferenceRevision} />
        <View style={styles.activityList}>
          {progress.activities.map(renderActivity)}
        </View>
      </View>
      <Button variant="tertiary" label="Visa listan" accessibilityLabel="Visa dagens uppgifter" onPress={onOpenChecklist} />
    </> : null}

    {progress.coverage === 'loading' ? <View style={styles.loadingState}>
      <View style={styles.loadingImage}><Image source={require('../../../assets/images/daily-progress-hero-puppy-terrier.jpg')} style={styles.loadingImagePhoto} resizeMode="cover" accessibilityElementsHidden />
      </View>
      <Skeleton shape="card" lines={3} />
      <Skeleton shape="row" lines={3} />
    </View> : null}

    {progress.coverage === 'error' ? <View style={styles.stateCard}>
      <MessageCard tone="error">Dagens framsteg kunde inte hämtas.</MessageCard>
      <Button label="Försök igen" accessibilityLabel="Hämta dagens framsteg igen" onPress={onRetry} />
    </View> : null}

    {progress.coverage === 'unknown' || progress.coverage === 'partial' ? <View style={styles.stateCard}>
      <MessageCard>{progress.coverage === 'partial' ? 'Alla uppgifter har inte hämtats ännu.' : 'Dagens aktiviteter är inte tillgängliga ännu.'}</MessageCard>
      <Button variant="tertiary" label="Uppdatera" accessibilityLabel="Uppdatera dagens aktiviteter" onPress={onRetry} />
    </View> : null}

    {progress.coverage === 'empty' ? <View style={styles.emptyState}>
      <View style={styles.emptyPhoto}>
        <Image source={require('../../../assets/images/daily-progress-hero-puppy-terrier.jpg')} style={styles.emptyPhotoImage} resizeMode="cover"
          accessible accessibilityLabel="Illustration av en strävhårig hund i varm hemmiljö" />
      </View>
      <View style={styles.emptyCopy}>
        <Text style={styles.emptyTitle} accessibilityRole="header">Inga aktiviteter idag</Text>
        <Text style={styles.emptyBody}>Välj en rutin eller ett träningssteg för att börja följa dagens framsteg.</Text>
      </View>
      <Button label="Hantera dagens aktiviteter" accessibilityLabel="Hantera dagens aktiviteter" onPress={onManage} />
    </View> : null}
  </View>;
}

function ProgressBarSummary({ completed, total, dogName, motion, reduced, preferenceRevision }: { completed: number; total: number; dogName: string; motion: { id: number; from: number; to: number } | null; reduced: boolean; preferenceRevision: number }) {
  const fill = dailyProgressRingFill(completed, total);
  const [fraction] = useState(() => new Animated.Value(fill.fraction));
  const handledMotion = useRef(0);
  useLayoutEffect(() => {
    fraction.stopAnimation();
    if (!reduced && motion && motion.id > handledMotion.current && motion.to === fill.fraction) {
      handledMotion.current = motion.id;
      fraction.setValue(motion.from);
      const animation = Animated.timing(fraction, { toValue: motion.to, duration: tokens.motion.progress,
        easing: Easing.out(Easing.cubic), useNativeDriver: false });
      animation.start();
      return () => animation.stop();
    }
    if (motion) handledMotion.current = Math.max(handledMotion.current, motion.id);
    fraction.setValue(fill.fraction);
    return undefined;
  }, [fill.fraction, fraction, motion, reduced, preferenceRevision]);
  return <View accessible accessibilityRole="progressbar" accessibilityLabel={`${completed} av ${total} dagsuppgifter klara`} accessibilityHint={`Dagens aktiviteter med ${dogName}`}
    accessibilityValue={{ min: 0, max: total, now: completed }} style={styles.summaryProgress} testID="daily-progress-summary-progress">
    <View style={styles.summaryCopy} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Text testID="daily-progress-count" style={styles.summaryCount}>{completed} av {total}</Text>
      <Text testID="daily-progress-summary-label" style={styles.summaryLabel}>{dogName}</Text>
    </View>
    <View testID="daily-progress-bar-track" style={styles.progressTrack}>
      <Animated.View testID="daily-progress-bar-fill" accessible={false} style={[styles.progressFill, { width: fraction.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
    </View>
  </View>;
}

const styles = StyleSheet.create({
  page: { gap: tokens.spacing.md, paddingBottom: tokens.spacing.xl, marginHorizontal: -tokens.layout.pageInset, paddingHorizontal: tokens.layout.pageInset, backgroundColor: tokens.colors.home.canvas },
  dateHeading: { ...tokens.typography.caption, color: tokens.colors.home.textMuted, textAlign: 'left' },
  summaryCard: { padding: tokens.spacing.md, gap: tokens.spacing.md, borderRadius: tokens.radius.lg, backgroundColor: tokens.colors.home.card },
  summaryProgress: { gap: tokens.spacing.sm },
  summaryCopy: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: tokens.spacing.sm },
  summaryCount: { ...tokens.typography.label, color: tokens.colors.home.text },
  summaryLabel: { ...tokens.typography.caption, color: tokens.colors.home.textMuted, textAlign: 'right', flexShrink: 1 },
  progressTrack: { height: tokens.size.progress, borderRadius: tokens.radius.full, overflow: 'hidden', backgroundColor: tokens.colors.home.progressTrack },
  progressFill: { height: '100%', borderRadius: tokens.radius.full, backgroundColor: tokens.colors.home.greenStrong },
  activityList: { gap: tokens.spacing.xs },
  loadingState: { gap: tokens.spacing.md },
  loadingImage: { height: tokens.size.developmentHeroHeight * 0.62, borderRadius: tokens.radius.lg, overflow: 'hidden' },
  loadingImagePhoto: { width: '100%', height: '100%' },
  stateCard: { gap: tokens.spacing.sm },
  emptyState: { gap: tokens.spacing.md, padding: tokens.spacing.md, borderRadius: tokens.radius.lg, backgroundColor: tokens.colors.home.card },
  emptyPhoto: { position: 'relative', height: tokens.size.developmentHeroHeight * 0.72, borderRadius: tokens.radius.md, overflow: 'hidden' },
  emptyPhotoImage: { width: '100%', height: '100%' },
  emptyCopy: { gap: tokens.spacing.xs },
  emptyTitle: { ...tokens.typography.heading, color: tokens.colors.home.text },
  emptyBody: { ...tokens.typography.caption, color: tokens.colors.home.textMuted },
});
