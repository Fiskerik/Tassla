import { StyleSheet, Text, View } from 'react-native';
import { tokens } from '../../theme/tokens';
import { PhotoPlaceholder } from './PhotoPlaceholder';

export function DogCard({ name, breed, age, compact = false }: { name: string; breed: string; age: string; compact?: boolean }) {
  return <View accessibilityRole="summary" accessibilityLabel={`${name}, ${breed}, ${age}`} style={styles.card}>
    {!compact ? <PhotoPlaceholder /> : null}
    <View style={styles.copy}>
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.detail}>{age}</Text>
      {breed ? <Text style={styles.detail}>{breed}</Text> : null}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  card: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.lg, paddingVertical: tokens.spacing.md },
  copy: { flex: 1, minWidth: 0, gap: tokens.spacing.xs },
  name: { ...tokens.typography.title, color: tokens.colors.textPrimary },
  detail: { ...tokens.typography.body, color: tokens.colors.textSecondary },
});
