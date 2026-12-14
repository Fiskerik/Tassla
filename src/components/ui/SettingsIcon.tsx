import { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { tokens } from '../../theme/tokens';

export type SettingsIconName = 'health' | 'passport' | 'reminders' | 'guide' | 'account' | 'information' | 'support';

export function SettingsIcon({ name, size = 32 }: { name: SettingsIconName; size?: number }) {
  const identity = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const accountColors = name === 'account' || name === 'information' || name === 'support';
  const foreground = accountColors ? tokens.colors.support.account.fg : name === 'health' ? tokens.colors.support.health.fg
    : name === 'passport' ? tokens.colors.support.passport.fg : tokens.colors.support.reminders.fg;
  const background = accountColors ? tokens.colors.support.account.bg : name === 'health' ? tokens.colors.support.health.bg
    : name === 'passport' ? tokens.colors.support.passport.bg : tokens.colors.support.reminders.bg;
  const gradient = `settings-${identity}`;
  return <Svg width={size} height={size} viewBox="0 0 64 64" style={styles.icon}
    accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden={true}>
    <Defs><LinearGradient id={gradient} x1="0%" y1="0%" x2="100%" y2="100%">
      <Stop offset="0" stopColor={background} /><Stop offset="1" stopColor={foreground} />
    </LinearGradient></Defs>
    {name === 'health' ? <>
      <Ellipse cx="32" cy="57" rx="17" ry="3" fill={foreground} opacity={0.14} />
      <Path d="M32 54 C26 47 9 36 9 23 C9 10 25 7 32 19 C39 7 55 10 55 23 C55 36 38 47 32 54 Z" fill={`url(#${gradient})`} />
    </> : null}
    {name === 'passport' ? <>
      <Ellipse cx="32" cy="57" rx="18" ry="3" fill={foreground} opacity={0.14} />
      <Path d="M15 10 H44 Q49 10 49 15 V51 H19 Q15 51 15 47 Z" fill={`url(#${gradient})`} />
      <Path d="M49 15 Q49 10 54 10 V48 Q54 52 49 52 Z" fill={foreground} opacity={0.48} />
      <Path d="M32 21 C29 17 23 19 23 24 C23 29 32 35 32 35 C32 35 41 29 41 24 C41 19 35 17 32 21 Z" fill={background} />
    </> : null}
    {name === 'reminders' ? <>
      <Ellipse cx="32" cy="57" rx="17" ry="3" fill={foreground} opacity={0.14} />
      <Path d="M17 44 H47 L43 39 V27 C43 18 39 12 32 11 C25 12 21 18 21 27 V39 Z" fill={`url(#${gradient})`} />
      <Path d="M27 48 C28 56 36 56 37 48 Z" fill={foreground} />
      <Path d="M14 44 Q32 51 50 44" fill="none" stroke={foreground} strokeWidth="2.5" strokeLinecap="round" opacity={0.65} />
    </> : null}
    {name === 'guide' ? <>
      <Ellipse cx="32" cy="57" rx="16" ry="3" fill={foreground} opacity={0.14} />
      <Circle cx="31" cy="30" r="21" fill={`url(#${gradient})`} />
      <Circle cx="31" cy="30" r="14" fill="none" stroke={background} strokeWidth="2" opacity={0.9} />
      <Path d="M39 19 L34 34 L23 41 L28 26 Z" fill={background} />
      <Circle cx="31" cy="30" r="2.5" fill={foreground} />
    </> : null}
    {name === 'account' ? <>
      <Ellipse cx="32" cy="57" rx="17" ry="3" fill={foreground} opacity={0.14} />
      <Path d="M32 7 C24 7 19 13 19 21 C19 29 24 34 32 34 C40 34 45 29 45 21 C45 13 40 7 32 7 Z" fill={`url(#${gradient})`} />
      <Path d="M10 55 C11 42 19 36 32 36 C45 36 53 42 54 55 Q54 58 51 58 H13 Q10 58 10 55 Z" fill={`url(#${gradient})`} />
    </> : null}
    {name === 'information' ? <>
      <Circle cx="32" cy="32" r="24" fill={`url(#${gradient})`} />
      <Circle cx="32" cy="21" r="2.5" fill={background} />
      <Rect x="29" y="29" width="5" height="15" rx="2" fill={background} />
    </> : null}
    {name === 'support' ? <>
      <Ellipse cx="32" cy="56" rx="18" ry="3" fill={foreground} opacity={0.14} />
      <Path d="M10 17 Q10 14 14 14 H50 Q54 14 54 18 V45 Q54 49 50 49 H14 Q10 49 10 45 Z" fill={`url(#${gradient})`} />
      <Path d="M12 18 L32 34 L52 18" fill="none" stroke={background} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </> : null}
  </Svg>;
}

const styles = StyleSheet.create({ icon: { flexShrink: 0, overflow: 'visible' } });
