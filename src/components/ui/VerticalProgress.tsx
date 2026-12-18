import { StyleSheet, View } from 'react-native';
import { tokens } from '../../theme/tokens';

export function VerticalProgress({ done, total, accessibilityLabel, testID, belowHeader = false }: {
  done: number; total: number; accessibilityLabel?: string; testID?: string; belowHeader?: boolean;
}) {
  if (!(total > 0 && done >= 0 && done <= total)) return null;
  return <View style={[styles.track, belowHeader && styles.belowHeader]} testID={testID} pointerEvents="none"
    accessible={Boolean(accessibilityLabel)} accessibilityRole={accessibilityLabel ? 'progressbar' : undefined}
    accessibilityLabel={accessibilityLabel} accessibilityValue={accessibilityLabel ? { min: 0, max: total, now: done } : undefined}>
    <View style={[styles.fill, { height: `${100 * done / total}%` }]} />
  </View>;
}

const styles = StyleSheet.create({
  track: {
    position: 'absolute', top: tokens.spacing.lg, bottom: tokens.spacing.lg, left: 5, width: 4,
    borderRadius: tokens.radius.full, overflow: 'hidden', justifyContent: 'flex-end',
    backgroundColor: tokens.colors.border,
  },
  belowHeader: { top: tokens.size.touchMin + tokens.spacing.md + tokens.spacing.sm },
  fill: { width: '100%', borderRadius: tokens.radius.full, backgroundColor: tokens.colors.home.greenFill },
});
