import { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { ClipPath, Defs, Image as SvgImage, Path } from 'react-native-svg';
import { tokens } from '../../theme/tokens';
import { tasslaIconShapes } from './tassla-icon-shapes';

export type TasslaIconName = 'home' | 'more' | 'pee' | 'poop' | 'food' | 'sleep' | 'awake' | 'walk' | 'water' | 'accident' | 'add' | 'saved' | 'log' | 'training' | 'knowledge';

const iconSources: Record<TasslaIconName, number> = {
  home: require('../../../assets/images/icons/home.png'),
  more: require('../../../assets/images/icons/more.png'),
  pee: require('../../../assets/images/icons/pee.png'),
  poop: require('../../../assets/images/icons/poop.png'),
  food: require('../../../assets/images/icons/food.png'),
  sleep: require('../../../assets/images/icons/sleep.png'),
  awake: require('../../../assets/images/icons/awake.png'),
  walk: require('../../../assets/images/icons/walk.png'),
  water: require('../../../assets/images/icons/water.png'),
  accident: require('../../../assets/images/icons/accident.png'),
  add: require('../../../assets/images/icons/add.png'),
  saved: require('../../../assets/images/icons/saved.png'),
  log: require('../../../assets/images/home-shortcut-log.png'),
  training: require('../../../assets/images/home-shortcut-training.png'),
  knowledge: require('../../../assets/images/home-shortcut-knowledge.png'),
};

export function TasslaIcon({ name, size = tokens.size.iconMd, testID }: { name: TasslaIconName; size?: number; testID?: string }) {
  const clipId = `tassla-icon-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const { path, size: sourceSize } = tasslaIconShapes[name];
  return <Svg width={size} height={size} viewBox={`0 0 ${sourceSize} ${sourceSize}`} style={styles.icon} testID={testID ?? `tassla-icon-${name}`}
    accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden={true}>
    <Defs><ClipPath id={clipId}><Path d={path} /></ClipPath></Defs>
    <SvgImage href={iconSources[name]} x="0" y="0" width={sourceSize} height={sourceSize} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${clipId})`} />
  </Svg>;
}

const styles = StyleSheet.create({ icon: { flexShrink: 0, overflow: 'hidden' } });
