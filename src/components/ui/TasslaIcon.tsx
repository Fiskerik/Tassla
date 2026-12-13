import { StyleSheet } from 'react-native';
import { tokens } from '../../theme/tokens';
import { EditorialImage } from './EditorialImage';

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
  return <EditorialImage source={iconSources[name]} resizeMode="contain" style={[styles.icon, { width: size, height: size, borderRadius: size * 0.2 }]} testID={testID} />;
}

const styles = StyleSheet.create({ icon: { flexShrink: 0, overflow: 'hidden' } });
