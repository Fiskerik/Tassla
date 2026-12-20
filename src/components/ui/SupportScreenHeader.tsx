import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { MotionPressable } from './Motion';
import { tokens } from '../../theme/tokens';

export type SupportAccent = keyof typeof tokens.colors.support;

export function SupportScreenHeader({ title, onBack, backLabel, accent, disabled = false, trailing, flush = false }: {
  title: string;
  onBack: () => void;
  backLabel: string;
  accent?: SupportAccent;
  trailing?: ReactNode;
  flush?: boolean;
  disabled?: boolean;
}) {
  const backgroundColor = accent ? tokens.colors.support[accent].bg : tokens.colors.selectedSurface;
  return <View style={[styles.row, !flush && styles.spaced]}>
    <MotionPressable accessibilityRole="button" accessibilityLabel={backLabel} accessibilityState={{ disabled }} disabled={disabled} onPress={onBack}
      style={({ pressed }) => [styles.back, { backgroundColor }, disabled && styles.disabled, pressed && !disabled && styles.pressed]}>
      <Ionicons name="chevron-back" size={tokens.size.iconMd} color={tokens.colors.textPrimary} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
    </MotionPressable>
    <Text accessibilityRole="header" style={styles.title}>{title}</Text>
    {trailing}
  </View>;
}

const styles = StyleSheet.create({
  row: { minHeight: tokens.size.buttonHeight, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm },
  spaced: { marginBottom: tokens.spacing.md },
  back: { width: tokens.size.touchMin, minHeight: tokens.size.touchMin, alignItems: 'center', justifyContent: 'center', borderRadius: tokens.radius.full },
  title: { ...tokens.typography.screenTitle, color: tokens.colors.textPrimary, flex: 1, minWidth: 0 },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.75 },
});
