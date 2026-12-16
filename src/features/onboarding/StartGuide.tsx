import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { MotionPressable } from '../../components/ui/Motion';
import type { BottomNavDestination } from '../../components/ui/BottomNav';
import { tokens } from '../../theme/tokens';
import { editorial } from '../../theme/editorial';
import { EditorialImage } from '../../components/ui/EditorialImage';

const steps: readonly { tab: BottomNavDestination; title: string; description: string }[] = [
  { tab: 'home', title: 'Börja på Hem', description: 'Dagens vy samlar det som är relevant nu.' },
  { tab: 'log', title: 'Logga vardagen', description: 'Lägg till en händelse direkt från Logg.' },
  { tab: 'training', title: 'Träna i små steg', description: 'Öppna en övning och spara passet när ni är klara.' },
  { tab: 'knowledge', title: 'Hitta svar', description: 'Sök bland guider och checklistor.' },
  { tab: 'more', title: 'Fler verktyg', description: 'Hundprofil och appval finns samlade här.' },
];

const illustrations: Partial<Record<BottomNavDestination, number>> = {
  home: require('../../../assets/images/library-home.jpg'),
  log: require('../../../assets/images/library-journal.jpg'),
  training: require('../../../assets/images/library-home-training.jpg'),
  knowledge: require('../../../assets/images/library-rest.jpg'),
};

export function StartGuide({ activeTab, expanded, onExpand, onNavigate, onClose }: {
  activeTab: BottomNavDestination;
  expanded: boolean;
  onExpand: () => void;
  onNavigate: (destination: BottomNavDestination) => void;
  onClose: () => void;
}) {
  const stepIndex = Math.max(0, steps.findIndex(({ tab }) => tab === activeTab));
  const currentStep = steps[stepIndex];
  const nextStep = steps[stepIndex + 1];
  const illustrationSource = illustrations[activeTab];

  function continueGuide() {
    if (nextStep) onNavigate(nextStep.tab);
    else onClose();
  }

  return <View testID="start-guide" style={styles.bubble} accessibilityLabel={`Startguide, steg ${stepIndex + 1} av ${steps.length}`}>
    {expanded ? <>
      {illustrationSource ? <>
        <View style={styles.stepLabel}>
          <Text style={styles.kicker}>KOM IGÅNG · {stepIndex + 1} AV {steps.length}</Text>
        </View>
        <View style={styles.stepContent}>
          <View style={styles.stepCopy}>
            <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.title}>{currentStep.title}</Text>
            <Text style={styles.description}>{currentStep.description}</Text>
          </View>
          <EditorialImage testID="start-guide-still" source={illustrationSource} resizeMode="cover" style={styles.illustration} />
        </View>
      </> : <View style={styles.copy}>
        <Text style={styles.kicker}>KOM IGÅNG · {stepIndex + 1} AV {steps.length}</Text>
        <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.title}>{currentStep.title}</Text>
        <Text style={styles.description}>{currentStep.description}</Text>
      </View>}
      <View style={styles.actions}>
        <MotionPressable accessibilityRole="button" accessibilityLabel="Hoppa över guiden" onPress={onClose} style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
          <Text style={styles.secondaryLabel}>Hoppa över</Text>
        </MotionPressable>
        <MotionPressable accessibilityRole="button" accessibilityLabel={nextStep ? `Nästa steg: ${nextStep.title}` : 'Avsluta startguiden'} onPress={continueGuide} style={({ pressed }) => [styles.action, styles.nextAction, pressed && styles.pressed]}>
          <Text style={styles.nextLabel}>{nextStep ? 'Nästa' : 'Klar'}</Text>
        </MotionPressable>
      </View>
    </> : <View style={styles.teaser}>
      <View style={styles.teaserCopy}>
        <Text style={styles.teaserTitle}>Kom igång</Text>
        <Text style={styles.description}>En snabb rundtur</Text>
      </View>
      <MotionPressable accessibilityRole="button" accessibilityLabel={`Visa startguiden, steg ${stepIndex + 1} av ${steps.length}`} onPress={onExpand} style={({ pressed }) => [styles.action, styles.nextAction, pressed && styles.pressed]}>
        <Text style={styles.nextLabel}>Visa tips</Text>
      </MotionPressable>
      <MotionPressable accessibilityRole="button" accessibilityLabel="Hoppa över guiden" onPress={onClose} style={({ pressed }) => [styles.teaserDismiss, pressed && styles.pressed]}>
        <Ionicons name="close" size={tokens.size.iconSm} color={editorial.colors.moss} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
      </MotionPressable>
    </View>}
  </View>;
}

const styles = StyleSheet.create({
  bubble: { marginHorizontal: tokens.layout.pageInset, marginBottom: tokens.spacing.sm, padding: tokens.spacing.md, borderRadius: tokens.radius.lg, borderWidth: tokens.size.stroke, borderColor: editorial.colors.gold, backgroundColor: tokens.colors.surface, gap: tokens.spacing.sm },
  teaser: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: tokens.spacing.xs, flexWrap: 'wrap' },
  teaserCopy: { flex: 1, gap: tokens.spacing.xs },
  teaserDismiss: { minWidth: tokens.size.touchMin, minHeight: tokens.size.touchMin, alignItems: 'center', justifyContent: 'center' },
  teaserTitle: { ...tokens.typography.label, color: editorial.colors.moss },
  copy: { gap: tokens.spacing.xs },
  stepLabel: { alignSelf: 'stretch' },
  stepContent: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.md },
  illustration: { width: 96, height: 64, flexShrink: 0, borderRadius: tokens.radius.md },
  stepCopy: { flex: 1, minWidth: 0, gap: tokens.spacing.xs },
  kicker: { ...tokens.typography.caption, color: editorial.colors.moss, fontWeight: '700', letterSpacing: 0.6 },
  title: { ...editorial.typography.cardTitle, color: editorial.colors.ink },
  description: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  actions: { minHeight: tokens.size.touchMin, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: tokens.spacing.sm },
  action: { minHeight: tokens.size.touchMin, minWidth: tokens.size.touchMin, justifyContent: 'center', paddingHorizontal: tokens.spacing.md, borderRadius: tokens.radius.full },
  nextAction: { backgroundColor: editorial.colors.gold },
  secondaryLabel: { ...tokens.typography.label, color: editorial.colors.moss },
  nextLabel: { ...tokens.typography.label, color: editorial.colors.ink },
  pressed: { opacity: 0.75 },
});
