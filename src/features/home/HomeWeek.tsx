import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { MotionPressable } from '../../components/ui/Motion';
import { editorial } from '../../theme/editorial';
import { tokens } from '../../theme/tokens';
import type { weekHighlights } from './journey-week';
import { weekLandscape } from '../../theme/week-landscape';
import { WeekLandscape } from './WeekLandscape';

const days = ['Måndag', 'Tisdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lördag', 'Söndag'];
const barHeight = 32;
type Week = ReturnType<typeof weekHighlights>;

export function HomeWeek({ week, name, evening, showWalk, pending, onPress }: {
  week: Week; name: string; evening: boolean; showWalk: boolean; pending: boolean; onPress: () => void;
}) {
  const { fontScale, width } = useWindowDimensions();
  const compact = width < 360 || fontScale > 1.15;
  const longName = name.length >= 9;
  const title = 'Din vecka med ' + name;
  const linkColor = evening ? editorial.colors.gold : tokens.colors.primary;
  const summary = pending ? 'Uppdaterar veckan …' : week.summary || (week.logComplete && week.trainingComplete
    ? 'Här syns era loggningar och träningspass' : '');
  const detail = pending || !week.summary ? '' : !week.logComplete ? 'Loggen är inte komplett'
    : !week.trainingComplete ? 'Träningshistorik saknas' : showWalk ? week.walkHighlight : '';
  const counts = pending ? null : week.dailyLogs;
  const peak = counts ? Math.max(...counts) : 0;
  const hasChart = counts !== null && peak > 0;
  const chartLabel = hasChart ? 'Loggningar per dag. ' + counts.map((count, i) => days[i] + ' ' + count).join(', ') : '';
  const caption = hasChart && week.trainingSummary ? week.trainingSummary : detail;
  return <MotionPressable testID="home-week" accessibilityRole="button"
    accessibilityLabel={[title, summary, detail, chartLabel, 'Öppna veckans insikter'].filter(Boolean).join('. ')}
    onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
    <View style={[styles.hero, { backgroundColor: evening ? weekLandscape.evening.sky : weekLandscape.day.sky }]}>
      <View style={styles.landscape} pointerEvents="none" testID={evening ? 'home-week-evening' : 'home-week-day'}>
        <WeekLandscape evening={evening} />
      </View>
      <View style={styles.heading}>
        <Text style={[styles.title, longName && styles.longTitle, evening && styles.eveningTitle]}>
          {longName ? 'Din vecka med\n' : 'Din vecka\nmed '}{name}
        </Text>
        <View style={styles.link}>
          <Text style={[styles.linkText, { color: linkColor }]}>Se insikter</Text>
          <Ionicons name="arrow-forward" size={tokens.size.iconSm} color={linkColor} accessibilityElementsHidden />
        </View>
      </View>
    </View>
    {hasChart || summary ? <View style={[styles.recap, compact && styles.stacked]}>
      <View style={[styles.copy, compact && styles.wide]}>
        {hasChart ? <Text style={styles.metric}>
          <Text style={styles.number}>{week.logCount}</Text> {week.logCount === 1 ? 'loggning' : 'loggningar'}
        </Text> : <Text style={styles.summary}>{summary}</Text>}
        {caption ? <Text style={styles.detail}>{caption}</Text> : null}
      </View>
      {hasChart ? <View testID="home-week-chart" style={[styles.chart, compact && styles.wide]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {days.map((day, i) => {
          const count = counts[i];
          const today = i === counts.length - 1;
          return <View key={day} style={styles.day}>
            <View style={[styles.track, count === undefined && styles.future]}>
              {count > 0 ? <View style={[styles.bar, today && styles.currentBar, { height: Math.max(3, barHeight * count / peak) }]} />
                : <View style={[styles.dash, count === 0 && styles.zero]} />}
            </View>
            <Text style={[styles.label, today && styles.today]}>{day[0]}</Text>
          </View>;
        })}
      </View> : null}
    </View> : null}
  </MotionPressable>;
}

const styles = StyleSheet.create({
  card: { backgroundColor: editorial.colors.paper, borderRadius: tokens.radius.lg, overflow: 'hidden',
    borderColor: editorial.colors.line, borderWidth: tokens.size.stroke },
  pressed: { opacity: 0.84 },
  hero: { justifyContent: 'center', overflow: 'hidden' },
  landscape: { position: 'absolute', width: '100%', aspectRatio: 360 / 112, maxHeight: '100%', bottom: 0, right: 0 },
  heading: { width: '52%', paddingLeft: tokens.spacing.lg, paddingVertical: tokens.spacing.md, gap: tokens.spacing.sm },
  eveningTitle: { color: editorial.colors.paper },
  title: { ...editorial.typography.compactSection, color: editorial.colors.moss },
  longTitle: { ...editorial.typography.dateTitle },
  link: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.xs },
  linkText: { ...tokens.typography.caption, fontWeight: '700', flexShrink: 1 },
  recap: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.md, minHeight: 76,
    paddingHorizontal: tokens.spacing.lg, paddingVertical: tokens.spacing.md },
  stacked: { flexDirection: 'column', alignItems: 'stretch' },
  copy: { flex: 1, gap: tokens.spacing.xs / 2 },
  number: { ...editorial.typography.compactHeroTitle, color: editorial.colors.moss },
  metric: { ...tokens.typography.caption, lineHeight: editorial.typography.compactHeroTitle.lineHeight, fontWeight: '700', color: editorial.colors.ink },
  summary: { ...tokens.typography.body, color: editorial.colors.ink },
  detail: { ...tokens.typography.smallCaption, color: editorial.colors.muted },
  chart: { flexDirection: 'row', width: '50%' },
  wide: { width: '100%', flex: 0 },
  day: { flex: 1, alignItems: 'center', gap: tokens.spacing.xs },
  track: { height: barHeight, justifyContent: 'flex-end', backgroundColor: tokens.colors.selectedSurface, borderRadius: tokens.radius.full },
  future: { backgroundColor: tokens.colors.transparent },
  bar: { width: 10, backgroundColor: tokens.colors.home.greenFill, borderRadius: tokens.radius.full },
  currentBar: { backgroundColor: editorial.colors.moss },
  dash: { width: 10, height: 2, backgroundColor: editorial.colors.line, borderRadius: tokens.radius.full },
  zero: { backgroundColor: editorial.colors.muted },
  label: { ...tokens.typography.smallCaption, color: editorial.colors.muted },
  today: { color: tokens.colors.primary, fontWeight: '700' },
});
