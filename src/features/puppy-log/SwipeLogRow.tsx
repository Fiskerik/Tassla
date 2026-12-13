import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, PanResponder, StyleSheet, Text, View, type GestureResponderEvent } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { HorizontalGestureRegion } from '../../components/ui/MainSwipeNavigation';
import { MotionPressable } from '../../components/ui/Motion';
import { tokens } from '../../theme/tokens';
import { editorial } from '../../theme/editorial';

const revealWidth = 88;

function touchX(event: GestureResponderEvent) {
  return event.nativeEvent.touches[0]?.pageX ?? event.nativeEvent.pageX;
}

export function SwipeLogRow({ children, label, eventId, open, onReveal, onDelete, reduced }: {
  children: ReactNode;
  label: string;
  eventId: string;
  open: boolean;
  onReveal: (id: string | null) => void;
  onDelete: () => void;
  reduced: boolean;
}) {
  const [offset] = useState(() => new Animated.Value(open ? -revealWidth : 0));
  const previousOpen = useRef(open);
  const settle = useCallback((reveal: boolean) => {
    const toValue = reveal ? -revealWidth : 0;
    offset.stopAnimation();
    if (reduced) {
      offset.setValue(toValue);
      return;
    }
    Animated.timing(offset, {
      toValue, duration: tokens.motion.release, easing: Easing.out(Easing.cubic), useNativeDriver: true,
    }).start();
  }, [offset, reduced]);

  useEffect(() => {
    if (previousOpen.current !== open || reduced) settle(open);
    previousOpen.current = open;
    return () => offset.stopAnimation();
  }, [offset, open, reduced, settle]);

  const handlers = useMemo(() => createSwipeHandlers(eventId, open, offset, onReveal, settle),
    [eventId, offset, onReveal, open, settle]);

  return <HorizontalGestureRegion>
    <View style={styles.clip} {...handlers}>
      <View style={styles.action} pointerEvents={open ? 'auto' : 'none'} aria-hidden={!open}
        accessibilityElementsHidden={!open} importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}>
        <MotionPressable accessibilityRole="button" accessibilityLabel={`Radera ${label}`}
          disabled={!open} onPress={onDelete} style={({ pressed }) => [styles.delete, pressed && styles.pressed]}>
          <Ionicons name="trash-outline" size={tokens.size.iconSm} color={tokens.colors.onPrimary} />
          <Text style={styles.label}>Radera</Text>
        </MotionPressable>
      </View>
      <Animated.View style={[styles.content, { transform: [{ translateX: offset }] }]}>
        {children}
      </Animated.View>
    </View>
  </HorizontalGestureRegion>;
}

function createSwipeHandlers(eventId: string, open: boolean, offset: Animated.Value,
  onReveal: (id: string | null) => void, settle: (reveal: boolean) => void) {
  let touchStart = 0;
  let distance = 0;
  function move(event: GestureResponderEvent) {
    // Measure from this touch in screen coordinates as the row moves under the finger.
    distance = touchX(event) - touchStart;
    const start = open ? -revealWidth : 0;
    offset.setValue(Math.min(0, Math.max(-revealWidth, start + distance)));
  }
  const responder = PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, { dx, dy }) =>
      Math.abs(dx) > 10 && Math.abs(dx) > 2 * Math.abs(dy) && (open || dx < 0),
    onPanResponderGrant: (event) => {
      offset.stopAnimation();
      move(event);
    },
    onPanResponderMove: move,
    onPanResponderRelease: (_, { vx }) => {
      const reveal = open ? distance < 32 && vx < 0.6 : distance < -36 || (distance < -14 && vx < -0.6);
      if (reveal === open) settle(open);
      else onReveal(reveal ? eventId : null);
    },
    onPanResponderTerminate: () => settle(open),
  });
  return {
    ...responder.panHandlers,
    onTouchStart: (event: GestureResponderEvent) => { touchStart = touchX(event); },
  };
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
  content: { backgroundColor: editorial.colors.paper },
  action: { position: 'absolute', right: 0, top: 0, bottom: 0, width: revealWidth },
  delete: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.colors.danger, borderRadius: tokens.radius.sm },
  label: { ...tokens.typography.caption, color: tokens.colors.onPrimary, fontWeight: '700' },
  pressed: { opacity: 0.8 },
});
