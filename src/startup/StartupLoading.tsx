import { useEffect, useState } from 'react';
import { Animated, Easing, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useReducedMotionPreference } from '../components/ui/Motion';
import { editorial } from '../theme/editorial';
import { tokens } from '../theme/tokens';

const messages = {
  launch: 'Öppnar appen…',
  dogs: 'Hämtar hunduppgifter…',
  finishing: 'Förbereder vyn…',
  welcome: 'Välkommen!',
};

function FetchBall() {
  return <Svg width={32} height={32} viewBox="0 0 32 32">
    <Circle cx={16} cy={16} r={16} fill={editorial.colors.gold} />
    <Path d="M1 22 Q20 31 30 9 A16 16 0 0 1 1 22" fill="#F6B64F" />
    <Path d="M3 7 C14 10 14 22 3 25 M29 7 C18 10 18 22 29 25" stroke={editorial.colors.paper} strokeWidth={2.5} fill="none" />
  </Svg>;
}

function FetchScene({ reduced }: { reduced: boolean }) {
  const [phase] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) {
      phase.setValue(0);
      return;
    }
    const indicator = Animated.loop(Animated.timing(phase, {
      toValue: 1, duration: 2600, easing: Easing.linear, isInteraction: false, useNativeDriver: true,
    }));
    indicator.start();
    return () => indicator.stop();
  }, [phase, reduced]);

  // One high throw and a short bounce on each side, with a pause between throws.
  const inputRange = [0, .08, .16, .24, .32, .38, .44, .5, .58, .66, .74, .82, .88, .94, 1];
  const x = phase.interpolate({ inputRange, outputRange: [-100, -58, -16, 26, 68, 84, 100, 100, 58, 16, -26, -68, -84, -100, -100] });
  const y = phase.interpolate({ inputRange, outputRange: [0, -96, -128, -96, 0, -26, 0, 0, -96, -128, -96, 0, -26, 0, 0] });
  const tilt = phase.interpolate({ inputRange: [0, .13, .33, .5, .63, .83, 1], outputRange: ['-6deg', '-9deg', '6deg', '6deg', '8deg', '-6deg', '-6deg'] });
  const rotation = phase.interpolate({ inputRange: [0, .44, .5, .94, 1], outputRange: ['0deg', '360deg', '360deg', '0deg', '0deg'] });
  return <View style={styles.scene} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    <Animated.Image testID="startup-puppy" source={require('../../assets/images/tassla-icon.png')}
      style={[styles.puppy, { transform: [{ rotate: tilt }] }]} />
    <Svg width={256} height={168} viewBox="0 0 256 168" style={styles.sparkles}>
      <Path fill={editorial.colors.gold} d="M35 41 Q36 52 45 53 Q36 54 35 65 Q34 54 25 53 Q34 52 35 41 M204 12 Q205 28 217 29 Q205 30 204 46 Q203 30 191 29 Q203 28 204 12" />
      <Circle cx={52} cy={29} r={3} fill={editorial.colors.paper} />
      <Circle cx={227} cy={50} r={2.5} fill={editorial.colors.paper} />
    </Svg>
    <Animated.View testID="startup-ball" style={[styles.ball, { transform: [{ translateX: x }, { translateY: y }, { rotate: rotation }] }]}>
      <FetchBall />
    </Animated.View>
  </View>;
}

export function StartupLoading({ stage, onIntroEnd }: {
  stage: keyof typeof messages;
  onIntroEnd?: () => void;
}) {
  const { ready, reduced } = useReducedMotionPreference();
  useEffect(() => {
    if (!onIntroEnd) return;
    if (ready && reduced) {
      onIntroEnd();
      return;
    }
    // Bound a missing preference response, then count from the first animated frame.
    const timer = setTimeout(onIntroEnd, 4000);
    return () => clearTimeout(timer);
  }, [onIntroEnd, ready, reduced]);

  const label = messages[stage];
  return <ScrollView style={styles.screen} contentContainerStyle={styles.center} bounces={false}>
    <StatusBar barStyle="light-content" />
    <FetchScene reduced={reduced} />
    <Text style={styles.title} accessibilityRole="header">Tassla</Text>
    {stage === 'welcome'
      ? <Text style={styles.message} accessibilityLiveRegion="polite">{label}</Text>
      : <Text style={styles.message} accessibilityRole="progressbar" accessibilityLabel={label}
        accessibilityLiveRegion="polite" accessibilityState={{ busy: true }}>{label}</Text>}
  </ScrollView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#194C35' },
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: tokens.layout.pageInset },
  scene: { width: 256, height: 204, alignItems: 'center', justifyContent: 'flex-end' },
  puppy: { width: 148, height: 148, borderRadius: 48 },
  sparkles: { position: 'absolute', top: 32 },
  ball: { position: 'absolute', bottom: 28 },
  title: { ...editorial.typography.display, color: editorial.colors.paper, textAlign: 'center' },
  message: { ...tokens.typography.body, color: editorial.colors.paper, textAlign: 'center', marginTop: 8 },
});
