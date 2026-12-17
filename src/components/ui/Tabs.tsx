import { MotionPressable } from './Motion';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import type { LayoutChangeEvent } from 'react-native';
import { HorizontalGestureRegion } from './MainSwipeNavigation';
import { tokens } from '../../theme/tokens';
export type TabsVariant = 'underline' | 'rev02-segmented';
export type TabsActiveTone = 'default' | 'home';
export function Tabs({ items, active, onChange, variant = 'underline', activeTone = 'default', accessibilityLabel = 'Avsnitt', layout = 'responsive', scrollable = false, stackOnCompact = false }: { items: readonly string[]; active: string; onChange: (item: string) => void; variant?: TabsVariant; activeTone?: TabsActiveTone; accessibilityLabel?: string; layout?: 'responsive' | 'horizontal-scroll'; scrollable?: boolean; stackOnCompact?: boolean }) {
  const segmented = variant === 'rev02-segmented';
  const homeSegmented = segmented && activeTone === 'home';
  const { width, fontScale } = useWindowDimensions();
  const compactGrid = (width <= 360 || fontScale >= 1.25) && (
    (stackOnCompact && items.length >= 3) || (layout === 'responsive' && !scrollable && segmented && items.length >= 4)
  );
  const horizontalScroll = !compactGrid && (layout === 'horizontal-scroll' || scrollable);
  const scrollRef = useRef<ScrollView>(null);
  const tabLayouts = useRef(new Map<string, { x: number; width: number }>());
  const scrollOffset = useRef(0);
  const [scrollViewportWidth, setScrollViewportWidth] = useState(0);
  const [scrollLayoutRevision, setScrollLayoutRevision] = useState(0);

  useEffect(() => {
    if (!horizontalScroll || scrollViewportWidth <= 0) return;
    const tabLayout = tabLayouts.current.get(active);
    if (!tabLayout) return;
    const visibleLeft = scrollOffset.current;
    const visibleRight = visibleLeft + scrollViewportWidth;
    if (tabLayout.x < visibleLeft) {
      const x = Math.max(0, tabLayout.x);
      scrollRef.current?.scrollTo({ x, animated: false });
    } else if (tabLayout.x + tabLayout.width > visibleRight) {
      scrollRef.current?.scrollTo({ x: tabLayout.x + tabLayout.width - scrollViewportWidth, animated: false });
    }
  }, [active, horizontalScroll, scrollLayoutRevision, scrollViewportWidth]);

  function recordTabLayout(item: string, event: LayoutChangeEvent) {
    if (!horizontalScroll) return;
    const { x, width: tabWidth } = event.nativeEvent.layout;
    tabLayouts.current.set(item, { x, width: tabWidth });
    setScrollLayoutRevision((revision) => revision + 1);
  }

  return <HorizontalGestureRegion><ScrollView style={[styles.scroll, segmented && styles.segmentedScroll, homeSegmented && styles.homeSegmentedScroll, (compactGrid || horizontalScroll) && styles.fullWidthScroll]}
    ref={horizontalScroll ? scrollRef : undefined}
    onLayout={horizontalScroll ? (event) => setScrollViewportWidth(event.nativeEvent.layout.width) : undefined}
    onScroll={horizontalScroll ? (event) => { scrollOffset.current = event.nativeEvent.contentOffset.x; } : undefined}
    onContentSizeChange={horizontalScroll ? () => setScrollLayoutRevision((revision) => revision + 1) : undefined}
    scrollEventThrottle={horizontalScroll ? 16 : undefined}
    horizontal={!compactGrid} showsHorizontalScrollIndicator={false} accessibilityRole="tablist" accessibilityLabel={accessibilityLabel}
    contentContainerStyle={[styles.tabs, segmented && styles.segmentedTabs, homeSegmented && !horizontalScroll && styles.homeSegmentedTabs, horizontalScroll && styles.scrollableTabs, compactGrid && styles.gridTabs]}>
    {items.map((item) => {
      const selected = item === active;
      return <MotionPressable key={item} accessibilityRole="tab" accessibilityLabel={item} accessibilityState={{ selected }} aria-selected={selected} onPress={() => onChange(item)}
        onLayout={horizontalScroll ? (event) => recordTabLayout(item, event) : undefined}
        style={({ pressed }) => [styles.tab, segmented && styles.segmentedTab, homeSegmented && !horizontalScroll && styles.homeSegmentedTab, homeSegmented && items.length > 2 && !horizontalScroll && !compactGrid && styles.fittedTab, horizontalScroll && styles.scrollableTab, compactGrid && styles.gridTab,
          selected && segmented && styles.segmentedSelected, selected && homeSegmented && styles.homeSegmentedSelected, pressed && styles.pressed]}>
        <Text adjustsFontSizeToFit={!horizontalScroll && fontScale <= 1} minimumFontScale={0.9} numberOfLines={horizontalScroll ? 1 : undefined} style={[styles.label, horizontalScroll && styles.scrollableLabel, selected && styles.active, selected && segmented && styles.segmentedActive, selected && homeSegmented && styles.homeSegmentedActive]}>{item}</Text>
        {!segmented ? <View style={[styles.underline, selected && styles.selectedUnderline]} /> : null}
      </MotionPressable>;
    })}
  </ScrollView></HorizontalGestureRegion>;
}
const styles = StyleSheet.create({
  scroll: { flexGrow: 0, marginBottom: tokens.spacing.lg },
  tabs: { flexGrow: 1, justifyContent: 'center', alignItems: 'stretch', gap: tokens.spacing.xs },
  tab: { minWidth: tokens.size.touchMin, minHeight: tokens.size.touchMin, justifyContent: 'flex-end', paddingTop: tokens.spacing.sm, paddingHorizontal: tokens.spacing.sm },
  label: { ...tokens.typography.caption, color: tokens.colors.textSecondary, textAlign: 'center' },
  active: { color: tokens.colors.primary, fontWeight: '700' },
  underline: { height: tokens.size.stroke, marginTop: tokens.spacing.sm },
  selectedUnderline: { backgroundColor: tokens.colors.primary },
  pressed: { opacity: 0.75 },
  segmentedScroll: { marginBottom: tokens.spacing.md },
  segmentedTabs: { alignItems: 'center', gap: tokens.spacing.xs, padding: tokens.spacing.xs, backgroundColor: tokens.colors.training.segmentedSurface, borderRadius: tokens.radius.full },
  segmentedTab: { flexGrow: 1, minWidth: tokens.size.touchMin, minHeight: tokens.size.touchMin, justifyContent: 'center', alignItems: 'center', paddingTop: 0, borderRadius: tokens.radius.full },
  segmentedSelected: { backgroundColor: tokens.colors.training.selectedSurface },
  segmentedActive: { color: tokens.colors.training.accent },
  homeSegmentedScroll: { width: '100%' },
  homeSegmentedTabs: { width: '100%', flexGrow: 1 },
  homeSegmentedTab: { flex: 1, minWidth: 0 },
  fittedTab: { flexBasis: 'auto', flexShrink: 1, paddingHorizontal: tokens.spacing.xs, minWidth: tokens.size.touchMin },
  scrollableTabs: { flexGrow: 1, justifyContent: 'center', flexDirection: 'row', flexWrap: 'nowrap' },
  scrollableTab: { flexGrow: 0, flexShrink: 0, flexBasis: 'auto', minWidth: tokens.size.touchMin, minHeight: tokens.size.touchMin, paddingHorizontal: tokens.spacing.md },
  scrollableLabel: { ...tokens.typography.smallCaption },
  fullWidthScroll: { width: '100%' },
  gridTabs: { width: '100%', flexGrow: 1, flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.xs, padding: tokens.spacing.xs, borderRadius: tokens.radius.md, alignItems: 'stretch' },
  gridTab: { flexBasis: '48%', flexGrow: 1, flexShrink: 0, minWidth: 0, minHeight: tokens.size.touchMin, paddingHorizontal: tokens.spacing.xs, paddingVertical: tokens.spacing.xs },
  homeSegmentedSelected: { backgroundColor: tokens.colors.home.greenStrong },
  homeSegmentedActive: { color: tokens.colors.onPrimary },
});
