import { MotionPressable } from './Motion';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { tokens } from '../../theme/tokens';
import { editorial } from '../../theme/editorial';

export type BottomNavDestination = 'home' | 'log' | 'training' | 'knowledge' | 'more';
type Item = { key: BottomNavDestination; label: string; icon: React.ComponentProps<typeof Ionicons>['name']; activeIcon: React.ComponentProps<typeof Ionicons>['name']; labelFlex: number };
const items: Item[] = [
  { key: 'home', label: 'Hem', icon: 'home-outline', activeIcon: 'home', labelFlex: 0.8333 },
  { key: 'log', label: 'Logg', icon: 'create-outline', activeIcon: 'create', labelFlex: 0.8333 },
  { key: 'training', label: 'Träning', icon: 'school-outline', activeIcon: 'school', labelFlex: 1.2 },
  { key: 'knowledge', label: 'Kunskap', icon: 'book-outline', activeIcon: 'book', labelFlex: 1.3 },
  { key: 'more', label: 'Mer', icon: 'grid-outline', activeIcon: 'grid', labelFlex: 0.8333 },
];

export function BottomNav({ active = 'home', onChange }: { active?: BottomNavDestination; onChange: (destination: BottomNavDestination) => void }) {
  return <View accessibilityRole="tablist" accessibilityLabel="Huvudmeny" style={styles.nav}>
    {items.map((item) => {
      const selected = item.key === active;
      return <MotionPressable key={item.key} accessibilityRole="tab" accessibilityLabel={item.label} accessibilityState={{ selected }} aria-selected={selected} onPress={() => onChange(item.key)} style={({ pressed }) => [styles.item, { flex: item.labelFlex }, pressed && styles.pressed]}>
        <View style={[styles.iconFrame, selected && styles.iconSelected]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Ionicons name={selected ? item.activeIcon : item.icon} size={tokens.size.iconMd} color={selected ? editorial.colors.moss : tokens.colors.textSecondary} />
        </View>
        <Text testID={`main-nav-label-${item.key}`} numberOfLines={1} maxFontSizeMultiplier={1.4} style={[styles.label, selected && styles.selectedLabel]}>{item.label}</Text>
      </MotionPressable>;
    })}
  </View>;
}

const styles = StyleSheet.create({
  nav: { alignSelf: 'stretch', minHeight: tokens.size.navHeight, flexDirection: 'row', backgroundColor: tokens.colors.surface, borderTopWidth: tokens.size.stroke, borderTopColor: tokens.colors.border },
  item: { flex: 1, minWidth: tokens.size.touchMin, minHeight: tokens.size.navHeight, alignItems: 'center', justifyContent: 'center', gap: tokens.spacing.xs, paddingVertical: tokens.spacing.xs },
  iconFrame: { minWidth: tokens.size.touchMin, minHeight: tokens.size.iconMd, alignItems: 'center', justifyContent: 'center', borderRadius: tokens.radius.full },
  iconSelected: { backgroundColor: tokens.colors.selectedSurface },
  label: { ...tokens.typography.caption, color: tokens.colors.textSecondary, textAlign: 'center', width: '100%', flexShrink: 1 },
  selectedLabel: { color: editorial.colors.moss, fontWeight: '700' },
  pressed: { backgroundColor: tokens.colors.selectedSurface },
});
