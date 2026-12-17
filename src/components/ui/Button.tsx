import { MotionPressable } from './Motion';
import { ActivityIndicator, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { tokens } from '../../theme/tokens';
import { editorial } from '../../theme/editorial';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'icon' | 'destructive';
export type ButtonVisualState = 'default' | 'pressed' | 'disabled' | 'loading';
type Props = { label: string; onPress: () => void; accessibilityLabel: string; variant?: ButtonVariant; state?: ButtonVisualState; disabled?: boolean; loading?: boolean; iconName?: React.ComponentProps<typeof Ionicons>['name']; compact?: boolean };

export function Button({ label, onPress, accessibilityLabel, variant = 'primary', state = 'default', disabled = false, loading = false, iconName = 'ellipsis-horizontal', compact = false }: Props) {
  const { fontScale } = useWindowDimensions();
  const unavailable = disabled || loading || state === 'disabled' || state === 'loading';
  const busy = loading || state === 'loading';
  const forcedPressed = state === 'pressed' && !unavailable;
  const destructiveIcon = variant === 'icon' && (iconName === 'trash-outline' || iconName === 'trash');
  const iconColor = destructiveIcon ? tokens.colors.danger : tokens.colors.primary;
  return (
    <MotionPressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} accessibilityState={{ disabled: unavailable, busy: busy }} disabled={unavailable} onPress={onPress} style={({ pressed }) => [styles.button, styles[variant], compact && styles.compact, (pressed || forcedPressed) && !unavailable && styles.pressed, (pressed || forcedPressed) && !unavailable && variant === 'primary' && styles.primaryPressed, (pressed || forcedPressed) && !unavailable && variant === 'secondary' && styles.secondaryPressed, unavailable && styles.disabled, variant === 'icon' && styles.icon, destructiveIcon && styles.destructiveIcon]}>
      {busy ? <ActivityIndicator color={variant === 'primary' ? editorial.colors.ink : variant === 'destructive' ? tokens.colors.danger : iconColor} /> : variant === 'icon' ? <Ionicons name={iconName} size={tokens.size.iconMd} color={iconColor} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" /> : <Text numberOfLines={fontScale <= 1 ? 1 : undefined} adjustsFontSizeToFit={fontScale <= 1} minimumFontScale={0.88} style={[styles.label, variant === 'primary' && styles.primaryLabel, variant === 'destructive' && styles.destructiveLabel]}>{label}</Text>}
      {variant === 'icon' ? <View accessible={false} /> : null}
    </MotionPressable>
  );
}

const styles = StyleSheet.create({
  button: { alignSelf: 'stretch', minHeight: tokens.size.buttonHeight, paddingHorizontal: tokens.spacing.lg, borderWidth: tokens.size.stroke, borderRadius: tokens.radius.md, alignItems: 'center', justifyContent: 'center' },
  compact: { alignSelf: 'auto', flexGrow: 1, flexShrink: 1, flexBasis: 'auto', minWidth: tokens.size.touchMin * 2, minHeight: tokens.size.touchMin, paddingHorizontal: tokens.spacing.sm },
  primary: { backgroundColor: editorial.colors.gold, borderColor: tokens.colors.warning, borderRadius: tokens.radius.full },
  secondary: { backgroundColor: tokens.colors.surface, borderColor: tokens.colors.borderStrong }, tertiary: { backgroundColor: tokens.colors.transparent, borderColor: tokens.colors.transparent },
  destructive: { backgroundColor: tokens.colors.surface, borderColor: tokens.colors.danger }, icon: { width: tokens.size.touchMin, height: tokens.size.touchMin, minHeight: tokens.size.touchMin, paddingHorizontal: tokens.spacing.sm, alignSelf: 'flex-start', borderColor: tokens.colors.borderStrong },
  destructiveIcon: { backgroundColor: tokens.colors.surface, borderColor: tokens.colors.danger },
  pressed: { opacity: 0.9 }, primaryPressed: { borderColor: editorial.colors.ink }, secondaryPressed: { backgroundColor: tokens.colors.selectedSurface }, disabled: { opacity: 0.55 }, label: { ...tokens.typography.label, color: tokens.colors.primary, textAlign: 'center' },
  primaryLabel: { color: editorial.colors.ink }, destructiveLabel: { color: tokens.colors.danger },
});
