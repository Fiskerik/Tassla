import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { MotionPressable } from '../../components/ui/Motion';
import { tokens } from '../../theme/tokens';
import type { WeeklyTrainingPlan } from './weekly-training';

type Props = {
  plan: WeeklyTrainingPlan;
  preview?: boolean;
  hideReason?: boolean;
  onOpen: (programId: string, stepId?: string) => void;
};

export function WeeklyTrainingSuggestion({ plan, preview, hideReason, onOpen }: Props) {
  if (preview && !plan.preview) return null;
  return <View style={styles.section} testID={preview ? 'training-week-preview' : 'training-week-plan'}>
    <View style={styles.heading}>
      <Ionicons name="school-outline" size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />
      <Text style={styles.label}>{preview ? 'Träning nästa vecka' : 'Nästa träningspass'}</Text>
    </View>
    <Text accessibilityRole="header" style={styles.title}>{plan.title}</Text>
    {(preview || !hideReason) && <Text style={styles.detail}>{preview ? plan.preview : plan.reason}</Text>}
    {!preview && plan.guidance && <View style={styles.guidance}>
      <Text style={styles.label}>{plan.guidance.label}</Text>
      <Text style={styles.advice}>{plan.guidance.text}</Text>
    </View>}
    {!preview && <MotionPressable accessibilityRole="button" accessibilityLabel={plan.action + ', ' + plan.title}
      onPress={() => onOpen(plan.programId, plan.stepId)} style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
      <Text style={styles.action}>{plan.action}</Text>
      <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />
    </MotionPressable>}
  </View>;
}

const styles = StyleSheet.create({
  section: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: tokens.colors.border, paddingTop: tokens.spacing.md, gap: tokens.spacing.xs },
  heading: { flexDirection: 'row', gap: tokens.spacing.xs, alignItems: 'center' },
  label: { ...tokens.typography.caption, color: tokens.colors.primary, flexShrink: 1, fontWeight: '700' },
  title: { ...tokens.typography.label, color: tokens.colors.textPrimary },
  detail: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  guidance: { marginTop: tokens.spacing.xs, gap: tokens.spacing.xs },
  advice: { ...tokens.typography.body, color: tokens.colors.textPrimary },
  link: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.xs },
  action: { ...tokens.typography.label, flexShrink: 1, color: tokens.colors.primary },
  pressed: { opacity: 0.65 },
});
