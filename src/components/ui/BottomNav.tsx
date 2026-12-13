import { MotionPressable, useReducedMotion } from './Motion';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { tokens } from '../../theme/tokens';
import { editorial } from '../../theme/editorial';
import { TasslaIcon } from './TasslaIcon';

export type BottomNavDestination = 'home' | 'log' | 'training' | 'knowledge' | 'more';
type Item = { key: BottomNavDestination; label: string };
const items: Item[] = [
  { key: 'home', label: 'Hem' },
  { key: 'log', label: 'Logg' },
  { key: 'training', label: 'Träning' },
  { key: 'knowledge', label: 'Kunskap' },
  { key: 'more', label: 'Mer' },
];

export function BottomNav({ active = 'home', onChange, guideHintActive = false }: { active?: BottomNavDestination; onChange: (destination: BottomNavDestination) => void; guideHintActive?: boolean }) {
  const reducedMotion = useReducedMotion();
  const index = items.findIndex((item) => item.key === active);
  const [position] = useState(() => new Animated.Value(index));
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    if (reducedMotion) {
      position.setValue(index);
      return;
    }
    const slide = Animated.timing(position, {
      toValue: index, duration: tokens.motion.mainTabEnter,
      easing: Easing.out(Easing.cubic), useNativeDriver: true,
    });
    slide.start();
    return () => slide.stop();
  }, [index, position, reducedMotion]);
  const [pulse] = useState(() => new Animated.Value(1));
  useEffect(() => {
    pulse.stopAnimation();
    pulse.setValue(1);
    if (!guideHintActive || reducedMotion) return;
    const animation = Animated.sequence([
      Animated.timing(pulse, { toValue: 0.35, duration: 220, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 1, duration: 220, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0.35, duration: 220, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 1, duration: 220, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [active, guideHintActive, pulse, reducedMotion]);
  const tabWidth = width / items.length;
  const indicatorOffset = useMemo(() => Animated.multiply(position, tabWidth), [position, tabWidth]);
  return <View accessibilityRole="tablist" accessibilityLabel="Huvudmeny" style={styles.nav}
    onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
    {width > 0 ? <Animated.View testID="main-nav-indicator" pointerEvents="none"
      accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={[styles.indicator, { left: (tabWidth - 24) / 2, transform: [{ translateX: indicatorOffset }] }]} /> : null}
    {items.map((item) => {
      const selected = item.key === active;
      return <MotionPressable key={item.key} accessibilityRole="tab" accessibilityLabel={item.label} accessibilityState={{ selected }} aria-selected={selected} onPress={() => onChange(item.key)} style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
        <View style={[styles.iconFrame, selected && styles.iconSelected]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <TasslaIcon name={item.key} size={30} />
          {guideHintActive && selected ? <Animated.View testID="start-guide-tab-hint" style={[styles.guideHint, !reducedMotion && { opacity: pulse }]} /> : null}
        </View>
        <Text testID={`main-nav-label-${item.key}`} numberOfLines={1} maxFontSizeMultiplier={1.4} style={[styles.label, selected && styles.selectedLabel]}>{item.label}</Text>
      </MotionPressable>;
    })}
  </View>;
}

const styles = StyleSheet.create({
  nav: { alignSelf: 'stretch', minHeight: tokens.size.navHeight, flexDirection: 'row', backgroundColor: tokens.colors.surface, borderTopWidth: tokens.size.stroke, borderTopColor: tokens.colors.border },
  indicator: { position: 'absolute', top: 0, height: 3, width: 24, borderRadius: tokens.radius.full, backgroundColor: editorial.colors.moss },
  item: { flex: 1, minWidth: tokens.size.touchMin, minHeight: tokens.size.navHeight, alignItems: 'center', justifyContent: 'center', gap: tokens.spacing.xs, paddingVertical: tokens.spacing.xs },
  iconFrame: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: tokens.radius.md, borderWidth: 1, borderColor: 'transparent' },
  iconSelected: { backgroundColor: tokens.colors.selectedSurface, borderColor: tokens.colors.primary },
  guideHint: { position: 'absolute', top: 4, right: 5, width: 8, height: 8, borderRadius: tokens.radius.full, backgroundColor: editorial.colors.gold, borderWidth: 1, borderColor: tokens.colors.surface },
  label: { ...tokens.typography.caption, color: tokens.colors.textSecondary, textAlign: 'center', width: '100%', flexShrink: 1 },
  selectedLabel: { color: editorial.colors.moss, fontWeight: '700' },
  pressed: { backgroundColor: tokens.colors.selectedSurface },
});
