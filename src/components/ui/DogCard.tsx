import { StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import { EditorialImage } from './EditorialImage';
import { tokens } from '../../theme/tokens';
import { PhotoPlaceholder } from './PhotoPlaceholder';

export function DogCard({ name, breed, age, compact = false, illustration }: {
  name: string; breed: string; age: string; compact?: boolean; illustration?: ImageSourcePropType;
}) {
  const portrait = !compact && illustration !== undefined;
  return <View accessibilityRole="summary" accessibilityLabel={`${name}, ${breed}, ${age}`} style={[styles.card, portrait && styles.portraitCard]}>
    {!compact && (portrait ? <EditorialImage source={illustration} accessible={false} accessibilityElementsHidden
      style={styles.illustration} /> : <PhotoPlaceholder />)}
    <View style={[styles.copy, portrait && styles.centeredCopy]}>
      <Text style={[styles.name, portrait && styles.centered]}>{name}</Text>
      <Text style={[styles.detail, portrait && styles.centered]}>{age}</Text>
      {breed ? <Text style={[styles.detail, portrait && styles.centered]}>{breed}</Text> : null}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  card: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.lg, paddingVertical: tokens.spacing.md },
  portraitCard: { flexDirection: 'column', gap: tokens.spacing.sm, paddingVertical: tokens.spacing.lg },
  illustration: { width: tokens.size.chipLg * 2.5, height: tokens.size.chipLg * 2.5, borderRadius: tokens.radius.full },
  centeredCopy: { flex: 0, alignSelf: 'stretch' },
  centered: { textAlign: 'center' },
  copy: { flex: 1, minWidth: 0, gap: tokens.spacing.xs },
  name: { ...tokens.typography.title, color: tokens.colors.textPrimary },
  detail: { ...tokens.typography.body, color: tokens.colors.textSecondary },
});
