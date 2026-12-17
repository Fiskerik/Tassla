import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { tokens } from '../../theme/tokens';
import { getContentSourceLabel, getContentSourceMetadata, getSafeContentSourceUrl, uniqueContentSources } from './source-links';

export function ContentSources({ sources, onOpenSource, testID = 'content-sources' }: {
  sources: readonly string[];
  onOpenSource: (source: string) => void;
  testID?: string;
}) {
  const entries = uniqueContentSources(sources);
  const identity = JSON.stringify(entries);
  const [expandedList, setExpandedList] = useState<string | null>(null);
  const expanded = expandedList === identity;
  if (!entries.length) return null;
  return <View testID={testID} style={styles.list}>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded }} accessibilityLabel={`Källor (${entries.length})`}
      onPress={() => setExpandedList(expanded ? null : identity)} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <Ionicons name="book-outline" size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />
      <Text style={styles.label}>Källor ({entries.length})</Text>
      <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />
    </Pressable>
    {expanded ? entries.map((source) => {
      const url = getSafeContentSourceUrl(source);
      if (!url) return <Text key={source} style={styles.publisher}>{source}</Text>;
      const metadata = getContentSourceMetadata(source);
      const publisher = metadata ? metadata.publisher : getContentSourceLabel(source);
      const title = metadata ? metadata.title : url.replace(/^https:\/\//, '');
      return <Pressable key={source} accessibilityRole="link"
        accessibilityLabel={`Öppna källa: ${title} · ${publisher}`} accessibilityHint="Öppnar källan i webbläsaren."
        onPress={() => onOpenSource(url)} style={({ pressed }) => [styles.row, styles.link, pressed && styles.pressed]}>
        <View style={styles.copy}>
          <Text style={styles.publisher}>{publisher}</Text>
          <Text style={styles.title}>{metadata ? title : title.replace(/[/&?=_-]/gu, '$&\u200B')}</Text>
        </View>
        <Ionicons name="open-outline" size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
      </Pressable>;
    }) : null}
  </View>;
}

const styles = StyleSheet.create({
  list: { alignSelf: 'stretch', width: '100%', minWidth: 0 },
  row: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm },
  label: { ...tokens.typography.caption, color: tokens.colors.primary, fontWeight: '700' },
  link: { paddingVertical: tokens.spacing.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: tokens.colors.border },
  copy: { flex: 1, minWidth: 0, gap: tokens.spacing.xs },
  title: { ...tokens.typography.caption, color: tokens.colors.primary, textDecorationLine: 'underline' },
  publisher: { ...tokens.typography.smallCaption, color: tokens.colors.textSecondary },
  pressed: { opacity: 0.7 },
});
