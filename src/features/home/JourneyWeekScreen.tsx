import { useMemo, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { OwnedDog } from '../../data/app-data';
import type { PublishedTrainingProgram } from '../../data/workspace-data';
import { SupportScreenHeader } from '../../components/ui/SupportScreenHeader';
import { MotionPressable } from '../../components/ui/Motion';
import { QuietButton } from '../../components/AppPrimitives';
import { tokens } from '../../theme/tokens';
import { editorial } from '../../theme/editorial';
import { weekLandscape } from '../../theme/week-landscape';
import { WeeklyTrainingSuggestion } from '../training/WeeklyTrainingSuggestion';
import type { WeeklyTrainingPlan } from '../training/weekly-training';
import { smartInsight } from '../puppy-log/smart-insights';
import { shiftLocalDateKey } from '../puppy-log/insights-model';
import { localDateTimeParts } from '../puppy-log/log-model';
import { dayFocus, journeyWeekDetail } from './journey-week-detail';
import type { JourneyHistory } from './journey-week';
import { homeAgeInWeeks } from './home-today';
import { weekTheme } from './weekly-journey';
import { WeekLandscape } from './WeekLandscape';
import { ReportShare } from './ReportShare';
import { reportSections } from './weekly-report';

const checkIns = [
  ['Härligt', 'Vilken stund vill du minnas? Spara ett minne längre ned om du vill.'],
  ['Intensivt', 'En sak i taget räcker. Vad kan vänta till i morgon?'],
  ['Tungt', 'Det kan vara mycket att få ihop. Finns det någon som kan dela en vardagssyssla med dig idag?'],
];

export function JourneyWeekScreen({ dog, today, history, programs, onBack, onOpenInsights, onOpenDevelopment,
  onOpenTraining, trainingPlan, memories, onOpenLog, onLoadMore, loadingMore, loadMoreError, share }: {
  dog: OwnedDog; today: string; history: JourneyHistory; programs: readonly PublishedTrainingProgram[];
  onBack: () => void; onOpenInsights: () => void; onOpenDevelopment: () => void;
  trainingPlan?: WeeklyTrainingPlan | null;
  onOpenTraining: (programId?: string, stepId?: string) => void; memories?: ReactNode;
  onOpenLog: () => void; onLoadMore?: () => void; loadingMore?: boolean; loadMoreError?: boolean;
  share?: (message: string) => Promise<{ action: string }>;
}) {
  const [mood, setMood] = useState<number | null>(null);
  const [previous, setPrevious] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [openedAt] = useState(() => Date.now());
  const focus = dayFocus(dog, today);
  const theme = weekTheme(homeAgeInWeeks(dog.birth_date, today), Boolean(focus.arrival));
  const week = useMemo(() => journeyWeekDetail(dog.id, today, history, programs, openedAt, previous),
    [dog.id, today, history, programs, openedAt, previous]);
  const plan = !previous && history.dogId === dog.id && history.training ? trainingPlan : null;
  const sections = reportSections(week, plan);
  const canShare = sections.length > 0;
  const editorOpen = sharing && canShare;
  const boundary = history.loadedThrough && Number.isFinite(Date.parse(history.loadedThrough))
    ? localDateTimeParts(history.loadedThrough).date : null;
  const compareFrom = previous || today >= shiftLocalDateKey(week.start, 2) ? shiftLocalDateKey(week.start, -7) : week.start;
  const needsHistory = history.events && history.hasMore && (!boundary || boundary >= compareFrom);
  const insight = useMemo(() => {
    if (previous || !week.logCount) return null;
    const input = {
      events: history.events ?? [], dogId: dog.id, startDate: week.start, asOf: new Date(openedAt).toISOString(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, periodLoaded: true,
    };
    return smartInsight({ ...input, chart: 'potty' }) ?? smartInsight({ ...input, chart: 'sleep' });
  }, [dog.id, history.events, openedAt, previous, week.start, week.logCount]);
  const closeEditor = () => setSharing(false);

  return <View style={s.page}>
    <SupportScreenHeader title="Veckorapport" flush onBack={editorOpen ? closeEditor : onBack}
      backLabel={editorOpen ? 'Tillbaka till rapporten' : 'Tillbaka till Hem'}
      trailing={canShare ? <MotionPressable accessibilityRole="button" testID="report-toggle-share"
        accessibilityLabel={editorOpen ? 'Avbryt delning' : 'Dela valda delar av rapporten'}
        onPress={() => setSharing(!editorOpen)} style={({ pressed }) => [s.share, pressed && s.pressed]}>
        {!editorOpen && <Ionicons name="share-outline" size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />}
        <Text style={s.link}>{editorOpen ? 'Avbryt' : 'Dela'}</Text>
      </MotionPressable> : undefined} />
    <View style={s.switcher} accessibilityRole="tablist" accessibilityLabel="Rapportperiod">
      {[true, false].map(past => <MotionPressable key={String(past)} accessibilityRole="tab"
        accessibilityLabel={past ? 'Förra veckan' : 'Den här veckan'} accessibilityState={{ selected: previous === past }}
        aria-selected={previous === past} onPress={() => { if (previous !== past) { closeEditor(); setPrevious(past); } }}
        style={[s.tab, previous === past && s.activeTab]}>
        <Text style={[s.tabText, previous === past && s.activeText]}>{past ? 'Förra veckan' : 'Den här veckan'}</Text>
      </MotionPressable>)}
    </View>
    {editorOpen ? <ReportShare key={JSON.stringify([dog.id, dog.name, week.period, sections])}
      name={dog.name} period={week.period} sections={sections} share={share} onClose={closeEditor} /> : <>
      <View testID="report-overview" style={s.overview}>
        <View style={s.hero}>
          <View pointerEvents="none" style={s.landscape}><WeekLandscape evening={false} /></View>
          <View style={s.heroCopy} accessibilityLiveRegion="polite">
            <Text style={s.name}>{dog.name}</Text>
            <Text style={s.date}>{week.period}</Text>
          </View>
        </View>
        <View style={s.metrics}>
          <Metric value={week.logCount} title={week.logCount === 1 ? 'loggning' : 'loggningar'} />
          <Metric value={week.sessions} title="träningspass" />
          <Metric value={week.milestones} title="delmål" />
        </View>
      </View>
      <View style={s.card} testID="report-routines">
        <Text accessibilityRole="header" style={s.heading}>Vardagen</Text>
        {week.changes.length ? <>
          <Text style={s.caption}>Loggat {week.changes[0].period.toLowerCase()} jämfört med samma dagar veckan före.</Text>
          {week.changes.map(row => {
            const delta = row.current - row.previous;
            return <View key={row.type} style={s.routine} accessible accessibilityRole="text"
              accessibilityLabel={row.label + '. ' + row.current + ' nu, ' + row.previous + ' veckan före.'}>
              <Ionicons name={row.type === 'walk' ? 'walk-outline' : row.type === 'food' ? 'restaurant-outline' : 'moon-outline'}
                size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />
              <Text style={s.routineName}>{row.label}</Text>
              <Text style={s.value}>{row.current}</Text>
              <Text style={s.change}>{delta ? Math.abs(delta) + (delta > 0 ? ' fler' : ' färre') : 'Lika många'}</Text>
            </View>;
          })}
        </> : <Text style={s.body}>{week.logCount === null ? 'Vi saknar en del av veckans logg.'
          : !week.logCount ? (previous ? 'Inga loggningar förra veckan.' : 'Här ser du era rutiner när du börjar logga.')
          : week.walkHighlight || 'Ni loggade under ' + week.loggedDays + (week.loggedDays === 1 ? ' dag.' : ' dagar.')}</Text>}
        {needsHistory && onLoadMore && <>
          {loadMoreError && <Text style={s.caption} accessibilityRole="alert">Det gick inte att hämta fler dagar.</Text>}
          <QuietButton title={loadingMore ? 'Hämtar …' : loadMoreError ? 'Försök igen' : week.logCount == null ? 'Hämta fler dagar' : 'Hämta tidigare dagar för jämförelsen'}
            disabled={loadingMore} onPress={onLoadMore} />
        </>}
        {insight && <View style={s.insight}>
          <Text style={s.label}>{insight.title}</Text>
          <Text style={s.caption}>{insight.summary}</Text>
        </View>}
        {!previous && (week.logCount === 0 ? <Link label="Öppna loggen" onPress={onOpenLog} />
          : <Link label="Se veckans insikter" onPress={onOpenInsights} />)}
      </View>
      <View style={s.card} testID="report-training">
        <Text accessibilityRole="header" style={s.heading}>Träning</Text>
        {week.training && week.training.label !== plan?.title ? <View style={s.highlight}>
          <Text style={s.label}>{week.training.kind === 'milestone' ? 'Bekräftat delmål' : 'Senaste passet'} · {week.training.date}</Text>
          <Text style={s.body}>{week.training.label}</Text>
        </View> : !week.trainingSummary && <Text style={s.caption}>{week.sessions == null ? 'Träningshistoriken är inte tillgänglig just nu.'
          : previous ? 'Inga träningspass loggades förra veckan.' : 'Inga träningspass loggade än.'}</Text>}
        {plan ? <WeeklyTrainingSuggestion plan={plan} onOpen={onOpenTraining}
          hideReason={week.training?.kind === 'milestone' && plan.reason.includes(week.training.label)} />
          : !previous && <Link label="Gå till träningen" onPress={() => onOpenTraining()} />}
      </View>
      {!previous && <>
        <View style={[s.card, s.focus]}>
          <Text style={s.label}>{[focus.stage, focus.age].filter(Boolean).join(' · ')}</Text>
          {focus.arrival && <Text style={s.body}>{focus.arrival}</Text>}
          <Text accessibilityRole="header" style={s.heading}>{focus.special || !theme ? focus.title : theme.title}</Text>
          <Text style={s.body}>{focus.special || !theme ? focus.prompt : theme.action}</Text>
          <Link label="Se utvecklingen" onPress={onOpenDevelopment} />
        </View>
        <View style={s.card}>
          <Text accessibilityRole="header" style={s.heading}>Hur känns vardagen idag?</Text>
          <Text style={s.caption}>Frivilligt. Svaret försvinner när du stänger vyn.</Text>
          <View style={s.wrap}>{checkIns.map(([label], index) =>
            <Pressable key={label} accessibilityRole="button" accessibilityState={{ selected: mood === index }}
              style={[s.chip, mood === index && s.focus]} onPress={() => setMood(mood === index ? null : index)}>
              <Text style={s.label}>{label}</Text>
            </Pressable>)}</View>
          {mood !== null && <Text accessibilityLiveRegion="polite" style={s.body}>{checkIns[mood][1]}</Text>}
        </View>
      </>}
    </>}
    <View style={(editorOpen || previous) && s.hidden}>{memories}</View>
  </View>;
}

function Link({ label, onPress }: { label: string; onPress: () => void }) {
  return <MotionPressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
    style={({ pressed }) => [s.linkRow, pressed && s.pressed]}>
    <Text style={s.link}>{label}</Text>
    <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />
  </MotionPressable>;
}

function Metric({ value, title }: { value: number | null; title: string }) {
  return <View style={s.metric} accessible accessibilityLabel={value === null ? title + ' saknas' : value + ' ' + title}>
    <Text style={s.name}>{value ?? '–'}</Text><Text style={s.metricTitle}>{title}</Text>
  </View>;
}

const s = StyleSheet.create({
  page: { gap: tokens.spacing.md, paddingBottom: tokens.spacing.xl },
  hidden: { display: 'none' },
  heading: { ...editorial.typography.compactCardTitle, color: tokens.colors.textPrimary },
  body: { ...tokens.typography.body, color: tokens.colors.textPrimary },
  caption: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  label: { ...tokens.typography.label, color: tokens.colors.primary },
  link: { ...tokens.typography.label, color: tokens.colors.primary, flexShrink: 1 },
  card: { padding: tokens.layout.cardPadding, borderRadius: tokens.radius.lg, backgroundColor: tokens.colors.surface, gap: tokens.spacing.sm },
  share: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.xs, minHeight: tokens.size.touchMin, paddingHorizontal: tokens.spacing.sm },
  switcher: { flexDirection: 'row', padding: tokens.spacing.xs, borderRadius: tokens.radius.full, backgroundColor: tokens.colors.surface },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: tokens.size.touchMin, borderRadius: tokens.radius.full },
  tabText: { ...tokens.typography.caption, color: tokens.colors.textSecondary, textAlign: 'center', fontWeight: '700' },
  activeTab: { backgroundColor: tokens.colors.primary },
  activeText: { color: tokens.colors.surface },
  overview: { backgroundColor: tokens.colors.surface, borderRadius: tokens.radius.lg, overflow: 'hidden' },
  hero: { justifyContent: 'center', backgroundColor: weekLandscape.day.sky, minHeight: 100 },
  landscape: { position: 'absolute', width: '100%', aspectRatio: 360 / 112, maxHeight: '100%', bottom: 0, right: 0 },
  heroCopy: { width: '58%', gap: tokens.spacing.xs, paddingVertical: tokens.spacing.md, paddingLeft: tokens.spacing.lg },
  name: { ...editorial.typography.compactSection, color: editorial.colors.moss },
  date: { ...tokens.typography.caption, color: editorial.colors.moss, fontWeight: '600' },
  metrics: { flexDirection: 'row', paddingVertical: tokens.spacing.md },
  metric: { alignItems: 'center', flex: 1, gap: tokens.spacing.xs },
  metricTitle: { ...tokens.typography.caption, textAlign: 'center', color: tokens.colors.textSecondary },
  routine: { flexDirection: 'row', alignItems: 'center', minHeight: 32, gap: tokens.spacing.sm },
  routineName: { ...tokens.typography.body, color: tokens.colors.textPrimary, flex: 1 },
  value: { ...tokens.typography.label, color: tokens.colors.textPrimary },
  change: { ...tokens.typography.caption, color: tokens.colors.textSecondary, textAlign: 'right', minWidth: 74, flexShrink: 1 },
  pressed: { opacity: 0.7 },
  linkRow: { minHeight: tokens.size.touchMin, flexDirection: 'row', gap: tokens.spacing.xs, alignItems: 'center' },
  insight: { backgroundColor: tokens.colors.selectedSurface, padding: tokens.spacing.md, borderRadius: tokens.radius.md, gap: tokens.spacing.xs },
  highlight: { gap: tokens.spacing.xs },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingHorizontal: 10, borderWidth: 1, borderColor: tokens.colors.border, borderRadius: tokens.radius.full, justifyContent: 'center', minHeight: 44 },
  focus: { backgroundColor: tokens.colors.selectedSurface },
});
