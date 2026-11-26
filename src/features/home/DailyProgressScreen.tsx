import { EditorialImage as Image } from '../../components/ui/EditorialImage';
import { AccessibilityInfo, ActivityIndicator, Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { AppBar, Button, Card, DailyActivityItem, Skeleton } from '../../components/ui';
import { MessageCard } from '../../components/AppPrimitives';
import type { DailyRoutineDay } from './daily-activity-data';
import { dailyProgressRingFill, selectDailyProgress, type DailyProgressSourceState, type HomeDailyActivity } from './daily-activity-model';
import { checklistDateLabel } from './DailyChecklistScreen';
import { tokens } from '../../theme/tokens';
import { editorial } from '../../theme/editorial';
import { useReducedMotionPreference } from '../../components/ui/Motion';
import { createDailyRingMotionIntent } from './daily-ring-motion';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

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
  const completedActivities = progress.activities.filter((item) => item.completed);
  const remainingActivities = progress.activities.filter((item) => !item.completed);
  const motionPreference = useReducedMotionPreference();
  const [motionIntent] = useState(createDailyRingMotionIntent);
  const [ringMotion, setRingMotion] = useState<{ id: number; from: number; to: number } | null>(null);
  const [motionPreferenceRevision, setMotionPreferenceRevision] = useState(0);
  const motionSequence = useRef(0);
  const snapshot = useMemo(() => ({ scope: scopeKey, complete: state === 'ready' && readyWithActivities, activities,
    mutationKey, busy: mutationBusy, error: mutationError || refreshError, refreshing,
    reduced: !motionPreference.ready || motionPreference.reduced }), [scopeKey, state, readyWithActivities, activities,
    mutationKey, mutationBusy, mutationError, refreshError, refreshing, motionPreference.ready, motionPreference.reduced]);
  useLayoutEffect(() => {
    const next = motionIntent.observe(snapshot);
    if (next) setRingMotion({ id: ++motionSequence.current, ...next });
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
    return <DailyActivityItem key={item.id} variant="home" kind={item.kind} label={item.label} routineLabel={item.routineLabel}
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

  const activityRows = [
    <Text key="completed-heading" testID="daily-progress-group-complete" style={styles.completedSectionTitle} accessibilityRole="header">Klart idag</Text>,
    ...(completedActivities.length > 0
      ? completedActivities.map(renderActivity)
      : [<Text key="completed-empty" style={styles.emptyCompleted}>Inget klart ännu.</Text>]),
    ...(remainingActivities.length > 0
      ? [<Text key="remaining-heading" testID="daily-progress-group-remaining" style={styles.sectionTitle} accessibilityRole="header">Kvar idag</Text>, ...remainingActivities.map(renderActivity)]
      : []),
  ];

  return <View style={styles.page} testID="daily-progress-screen">
    <AppBar mode="Back" title="Dagens framsteg" actionLabel="Tillbaka till Hem" onAction={onBack} variant="compact" />
    <Text style={styles.dateHeading}>{checklistDateLabel(dateKey)}</Text>
    {refreshError && state === 'ready' ? <MessageCard>Uppdateringen kunde inte hämtas. Du ser senast hämtade aktiviteter.</MessageCard> : null}
    {refreshing ? <ActivityIndicator accessibilityRole="progressbar" accessibilityLabel="Dagens framsteg uppdateras" size="small" color={tokens.colors.home.greenStrong} /> : null}

    {readyWithActivities ? <>
      <View testID="daily-progress-summary" style={styles.summaryCard}>
        <ProgressRing completed={progress.completedCount} total={progress.totalCount} dogName={dogName}
          motion={ringMotion} reduced={!motionPreference.ready || motionPreference.reduced} preferenceRevision={motionPreferenceRevision} />
        <View style={styles.summaryCopy} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Text testID="daily-progress-count" style={styles.summaryCount}>{progress.completedCount} av {progress.totalCount}</Text>
          <Text testID="daily-progress-summary-label" style={styles.summaryLabel}>klara idag med {dogName}</Text>
        </View>
      </View>
      <Card variant="home">
        <View style={styles.activityList}>
          {activityRows}
        </View>
      </Card>
      {progress.completedCount === progress.totalCount ? <View testID="daily-progress-complete-note" style={styles.completeNote}>
        <View style={styles.completeNoteIcon}><Ionicons name="sparkles-outline" size={tokens.size.iconMd} color={tokens.colors.warning} accessibilityElementsHidden /></View>
        <View style={styles.completeNoteCopy}>
          <Text style={styles.completeNoteTitle} accessibilityRole="header">Dagens lista är klar</Text>
          <Text style={styles.completeNoteText}>{progress.totalCount} {progress.totalCount === 1 ? 'aktivitet markerad' : 'aktiviteter markerade'} som klara idag.</Text>
        </View>
      </View> : null}
      <Button variant="tertiary" label="Öppna Checklistor" accessibilityLabel="Öppna hela dagens checklista" onPress={onOpenChecklist} />
    </> : null}

    {progress.coverage === 'loading' ? <View style={styles.loadingState}>
      <View style={styles.loadingImage}><Image source={require('../../../assets/images/daily-progress-hero-puppy-terrier.jpg')} style={styles.loadingImagePhoto} resizeMode="cover" accessibilityElementsHidden />
      </View>
      <Skeleton shape="card" lines={3} />
      <Skeleton shape="row" lines={3} />
    </View> : null}

    {progress.coverage === 'error' ? <View style={styles.stateCard}>
      <MessageCard tone="error">Dagens framsteg kunde inte hämtas. Inget antal visas förrän aktiviteterna har lästs in.</MessageCard>
      <Button label="Försök igen" accessibilityLabel="Hämta dagens framsteg igen" onPress={onRetry} />
    </View> : null}

    {progress.coverage === 'unknown' || progress.coverage === 'partial' ? <View style={styles.stateCard}>
      <MessageCard>{progress.coverage === 'partial' ? 'Dagens sammanställning är inte komplett ännu. Inget antal visas.' : 'Dagens aktiviteter är inte tillgängliga ännu. Inget antal visas.'}</MessageCard>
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

function ProgressRing({ completed, total, dogName, motion, reduced, preferenceRevision }: { completed: number; total: number; dogName: string; motion: { id: number; from: number; to: number } | null; reduced: boolean; preferenceRevision: number }) {
  const diameter = tokens.size.homeProgressRingDiameter;
  const stroke = tokens.size.homeProgressRingStroke;
  const radius = (diameter - stroke) / 2;
  const center = diameter / 2;
  const circumference = Math.PI * 2 * radius;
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
    accessibilityValue={{ min: 0, max: total, now: completed }} style={[styles.ring, { width: diameter, height: diameter }]}>
    <Svg accessible={false} importantForAccessibility="no-hide-descendants" pointerEvents="none" width={diameter} height={diameter} viewBox={`0 0 ${diameter} ${diameter}`} style={styles.ringSvg}>
      <Defs>
        <LinearGradient id="daily-progress-ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={tokens.colors.warningSurface} />
          <Stop offset="100%" stopColor={editorial.colors.gold} />
        </LinearGradient>
      </Defs>
      <Circle cx={center} cy={center} r={radius} fill="none" stroke={editorial.colors.muted} strokeWidth={stroke} />
      {fill.fraction > 0 ? <AnimatedCircle testID="daily-progress-ring-progress" accessible={false} cx={center} cy={center} r={radius}
        fill="none" stroke="url(#daily-progress-ring-gradient)" strokeWidth={stroke}
        strokeDasharray={`${circumference} ${circumference}`} strokeDashoffset={fraction.interpolate({ inputRange: [0, 1], outputRange: [circumference, 0] })}
        strokeLinecap={fill.fraction === 1 ? 'butt' : 'round'} transform={`rotate(-90 ${center} ${center})`} /> : null}
    </Svg>
    <View accessible={false} style={[styles.ringContent, { width: diameter, height: diameter }]}>
      <View style={styles.ringPortrait}>
        <Image source={require('../../../assets/images/daily-progress-hero-puppy-terrier.jpg')} style={styles.ringPhoto} resizeMode="cover" accessible={false} accessibilityElementsHidden importantForAccessibility="no" />
      </View>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  page: { gap: tokens.spacing.md, paddingBottom: tokens.spacing.xl, marginHorizontal: -tokens.layout.pageInset, paddingHorizontal: tokens.layout.pageInset, backgroundColor: tokens.colors.home.canvas },
  dateHeading: { ...tokens.typography.caption, color: tokens.colors.home.textMuted, textAlign: 'center', textTransform: 'capitalize' },
  ring: { position: 'relative', alignItems: 'center', justifyContent: 'center' },
  ringSvg: { position: 'absolute' },
  ringContent: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  ringPortrait: { position: 'relative', width: tokens.size.homeProgressRingDiameter * 0.74, height: tokens.size.homeProgressRingDiameter * 0.74 },
  ringPhoto: { width: '100%', height: '100%', borderRadius: tokens.radius.full },
  summaryCard: { minHeight: tokens.size.homeProgressRingDiameter, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.md, padding: tokens.spacing.md, borderRadius: tokens.radius.lg, backgroundColor: editorial.colors.moss },
  summaryCopy: { flex: 1, minWidth: 0, gap: tokens.spacing.xs },
  summaryCount: { ...editorial.typography.section, color: editorial.colors.paper },
  summaryLabel: { ...tokens.typography.caption, color: editorial.colors.paper },
  sectionTitle: { ...editorial.typography.cardTitle, color: editorial.colors.ink, flex: 1 },
  completedSectionTitle: { ...editorial.typography.cardTitle, color: tokens.colors.home.greenStrong, flex: 1 },
  emptyCompleted: { ...tokens.typography.caption, color: tokens.colors.home.textMuted, paddingVertical: tokens.spacing.sm },
  activityList: { gap: tokens.spacing.xs },
  completeNote: { minHeight: tokens.size.touchMin + tokens.spacing.md, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.md, padding: tokens.spacing.md, borderRadius: tokens.radius.lg, backgroundColor: tokens.colors.warningSurface },
  completeNoteIcon: { width: tokens.size.chipLg, height: tokens.size.chipLg, alignItems: 'center', justifyContent: 'center', borderRadius: tokens.radius.md, backgroundColor: tokens.colors.home.card },
  completeNoteCopy: { flex: 1, gap: tokens.spacing.xs / 2 },
  completeNoteTitle: { ...tokens.typography.label, color: tokens.colors.home.text },
  completeNoteText: { ...tokens.typography.caption, color: tokens.colors.warning },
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
