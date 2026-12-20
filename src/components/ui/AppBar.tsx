import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { tokens } from '../../theme/tokens';
import { editorial } from '../../theme/editorial';
import { MotionPressable } from './Motion';
import { SupportScreenHeader } from './SupportScreenHeader';

type Mode = 'Home' | 'Back' | 'Close' | 'Title';
type AppBarVariant = 'default' | 'compact';
type AppBarTitleVariant = 'default' | 'screen';
export function AppBar({ mode, title, onAction, actionLabel, disabled = false, variant = 'default', titleVariant = 'default' }: { mode: Mode; title: string; onAction?: () => void; actionLabel?: string; disabled?: boolean; variant?: AppBarVariant; titleVariant?: AppBarTitleVariant }) {
  const { width, fontScale } = useWindowDimensions();
  const expandedTitle = width <= 360 || fontScale >= 1.25;
  if (mode === 'Back' && onAction) {
    return <SupportScreenHeader title={title} onBack={onAction} backLabel={actionLabel ?? 'Tillbaka'}
      disabled={disabled} flush={titleVariant === 'screen' || variant === 'compact'} />;
  }
  const control = (icon: 'close' | 'notifications-outline', label: string) => (
    <MotionPressable accessibilityRole="button" accessibilityLabel={actionLabel ?? label} accessibilityState={{ disabled }} disabled={disabled} onPress={onAction} style={({ pressed }) => [styles.action, pressed && !disabled && styles.pressed]}>
      <Ionicons name={icon} size={tokens.size.iconMd} color={tokens.colors.textPrimary} />
    </MotionPressable>
  );

  if (mode === 'Home') return <View style={[styles.bar, styles.homeBar]}>
    <View style={styles.side} />
    <Text accessibilityRole="header" style={styles.homeBrand}>Tassla</Text>
    <View style={styles.side}>{onAction ? control('notifications-outline', actionLabel ?? 'Påminnelser') : null}</View>
  </View>;

  return <View style={[styles.bar, styles.titleBar, titleVariant === 'screen' && styles.screenTitleBar]}>
    {variant === 'default' ? <Text style={styles.brand} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">Tassla</Text> : null}
    <View style={styles.titleRow}>
      {!expandedTitle ? <View style={styles.side} /> : null}
      <Text accessibilityRole="header" style={[styles.title, titleVariant === 'screen' && styles.screenTitle, expandedTitle && styles.expandedTitle]}>{title}</Text>
      {mode === 'Close' || !expandedTitle ? <View style={styles.side}>{mode === 'Close' ? control('close', 'Stäng') : null}</View> : null}
    </View>
  </View>;
}
const styles = StyleSheet.create({
  bar: { marginBottom: tokens.spacing.md },
  homeBar: { minHeight: tokens.size.navHeight, flexDirection: 'row', alignItems: 'center' },
  titleBar: { gap: tokens.spacing.xs },
  screenTitleBar: { marginBottom: 0 },
  brand: { ...tokens.typography.caption, color: tokens.colors.textSecondary, textAlign: 'center' },
  homeBrand: { ...tokens.typography.caption, color: tokens.colors.textSecondary, textAlign: 'center', flex: 1 },
  titleRow: { minHeight: tokens.size.buttonHeight, flexDirection: 'row', alignItems: 'center' },
  side: { width: tokens.size.touchMin, minHeight: tokens.size.touchMin, alignItems: 'center', justifyContent: 'center' },
  action: { minWidth: tokens.size.touchMin, minHeight: tokens.size.touchMin, borderRadius: tokens.radius.full, alignItems: 'center', justifyContent: 'center' },
  title: { ...editorial.typography.cardTitle, color: editorial.colors.ink, textAlign: 'center', flex: 1 },
  screenTitle: { ...tokens.typography.screenTitle },
  expandedTitle: { minWidth: 0, textAlign: 'left' },
  pressed: { backgroundColor: tokens.colors.selectedSurface },
});
