import { useState } from 'react';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { MotionPressable } from '../../components/ui/Motion';
import type { PublishedFaq } from '../../data/workspace-data';
import { tokens } from '../../theme/tokens';
import { ContentSources } from './ContentSources';
import { tipsForDay, type Tip } from './daily-tips';

const drafts: Tip[] = process.env.EXPO_PUBLIC_TASSLA_REVIEW_CONTENT === 'true'
  ? (require('../../../docs/content/daily-tips-v1.json') as { items: (Tip & { source: string })[] }).items
    .map((item) => ({ ...item, draft: true, sources: [item.source] })) : [];

export function DailyTips({ today, ageWeeks, beforeHome, published }: {
  today: string; ageWeeks: number | null; beforeHome: boolean; published: readonly PublishedFaq[];
}) {
  const items = tipsForDay(today, ageWeeks, beforeHome, published, drafts);
  return items.length ? <TipList items={items} daily /> : null;
}

export function TipLibrary() {
  const [category, setCategory] = useState<Tip['category'] | null>(null);
  if (!drafts.length) return null;
  return <View style={styles.library}>
    {(['question', 'food'] as const).map((kind) => {
      const entries = drafts.filter((item) => item.category === kind);
      if (!entries.length) return null;
      const expanded = category === kind;
      const title = kind === 'food' ? 'Kostråd' : 'Vardagsfrågor';
      return <View key={kind} style={styles.group}>
        <MotionPressable accessibilityRole="button" accessibilityState={{ expanded }} accessibilityLabel={title}
          style={({ pressed }) => [styles.row, styles.section, pressed && styles.pressed]}
          onPress={() => setCategory(expanded ? null : kind)}>
          <Ionicons name={kind === 'food' ? 'nutrition-outline' : 'chatbubbles-outline'} color={palette[kind].ink} size={22} />
          <Text style={styles.sectionTitle}>{title} ({entries.length})</Text>
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={tokens.colors.textPrimary} />
        </MotionPressable>
        {expanded ? <TipList items={entries} /> : null}
      </View>;
    })}
  </View>;
}

const palette = {
  question: { background: tokens.colors.destination.knowledge.surface, ink: tokens.colors.category.sleep.fg },
  food: { background: tokens.colors.warningSurface, ink: tokens.colors.warning },
};
const warning = 'Misstänkt intag? Kontakta veterinär omedelbart.';

function TipList({ items, daily = false }: { items: readonly Tip[]; daily?: boolean }) {
  const [opened, setOpened] = useState<string | null>(null);
  return <View style={styles.group}>{items.map((item) => {
    const { background, ink } = daily && item.category === 'question'
      ? { background: tokens.colors.category.water.bg, ink: tokens.colors.category.water.fg }
      : palette[item.category];
    const isFood = item.category === 'food';
    const expanded = opened === item.id;
    const label = daily ? isFood ? 'Dagens kostråd' : 'Fråga och svar' : isFood ? 'Kostråd' : 'Fråga';
    const heading = item.draft ? label + ' · Utkast' : label;
    return <View key={item.id} testID={daily ? 'daily-' + item.category : 'library-' + item.id}
      style={[styles.card, { backgroundColor: background }]}>
      <MotionPressable accessibilityRole="button" accessibilityState={{ expanded }} aria-expanded={expanded}
        accessibilityLabel={[heading, item.title, item.urgent ? warning : ''].join(' ').trim()}
        style={({ pressed }) => [styles.header, pressed && styles.pressed]}
        onPress={() => setOpened(expanded ? null : item.id)}>
        <View style={styles.row}>
          <Ionicons name={isFood ? 'nutrition-outline' : 'help-circle-outline'} color={ink} size={22} />
          <Text style={[styles.eyebrow, { color: ink }]}>{heading}</Text>
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} color={ink} size={20} />
        </View>
        <Text style={[styles.title, { color: ink }]}>{item.title}</Text>
        {item.urgent ? <Text style={styles.warning}>{warning}</Text> : null}
      </MotionPressable>
      {expanded ? <View style={styles.body}>
        <Text style={styles.answer}>{item.answer}</Text>
        <ContentSources sources={item.sources} onOpenSource={(url) => {
          void Linking.openURL(url).catch(() => Alert.alert('Källan kunde inte öppnas', 'Försök igen senare.'));
        }} />
      </View> : null}
    </View>;
  })}</View>;
}

const styles = StyleSheet.create({
  library: { marginTop: tokens.spacing.sm },
  group: { gap: tokens.spacing.sm },
  card: { borderRadius: tokens.radius.lg, overflow: 'hidden' },
  header: { gap: tokens.spacing.sm, padding: tokens.layout.cardPadding },
  row: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm },
  section: { minHeight: tokens.size.touchMin, paddingHorizontal: tokens.spacing.sm },
  sectionTitle: { ...tokens.typography.label, flex: 1, color: tokens.colors.textPrimary },
  eyebrow: { ...tokens.typography.caption, fontWeight: '700', textTransform: 'uppercase', flex: 1, letterSpacing: 0.6 },
  title: { ...tokens.typography.label },
  body: { paddingHorizontal: tokens.layout.cardPadding, paddingBottom: tokens.spacing.sm },
  answer: { ...tokens.typography.body, color: tokens.colors.textPrimary },
  warning: { ...tokens.typography.label, color: tokens.colors.danger },
  pressed: { opacity: 0.65 },
});
