import { ScrollView, StyleSheet, Text, View, ActivityIndicator, useWindowDimensions } from 'react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Button, Card, IconChip, SupportScreenHeader, Tabs } from '../../components/ui';
import { MotionPressable, ScreenTransition } from '../../components/ui/Motion';
import { PrimaryButton } from '../../components/AppPrimitives';
import { tokens } from '../../theme/tokens';
import { editorial } from '../../theme/editorial';
import { LOG_EVENT_LABELS, type LogEvent } from './log-model';
import { smartInsight, type SmartInsight } from './smart-insights';
import { insightEventMatches, insightPeriodLoaded, loadedInsightEvents } from './insights-events';
import {
  formatInsightsMonth,
  formatInsightsMonthTick,
  historyMonthEntries,
  insightObservation,
  insightVisibleTotals,
  insightsDateRange,
  type DogEventInsightDay,
  type DogEventInsights,
  type InsightsPeriod,
} from './insights-model';

export type InsightsLoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; data: DogEventInsights };

const PERIOD_OPTIONS: readonly { key: InsightsPeriod; label: string }[] = [
  { key: 'today', label: 'Idag' },
  { key: 'week', label: 'Vecka' },
  { key: 'month', label: 'Månad' },
  { key: 'since_first_log', label: 'Sedan första loggen' },
];

type Series = { key: 'peeCount' | 'poopCount' | 'sleepCount' | 'awakeCount'; label: string; color: string };
const CHART_OPTIONS = [
  { key: 'potty', label: 'Kiss & bajs' },
  { key: 'sleep', label: 'Sömn' },
] as const;

export function InsightsScreen({
  period,
  onPeriodChange,
  state,
  onRefresh,
  onOpenLog,
  onBack,
  backLabel,
  dogName,
  events,
  eventsAvailable,
  onOpenEvent,
  hasMore,
  loadingMore,
  loadMoreError,
  onLoadMore,
  loadedThrough,
}: {
  period: InsightsPeriod;
  onPeriodChange: (period: InsightsPeriod) => void;
  state: InsightsLoadState;
  onRefresh: () => void;
  onOpenLog: () => void;
  onBack: () => void;
  backLabel: string;
  dogName: string;
  events: readonly LogEvent[];
  eventsAvailable: boolean;
  onOpenEvent: (event: LogEvent) => void;
  hasMore: boolean;
  loadingMore: boolean;
  loadMoreError: boolean;
  onLoadMore?: () => void;
  loadedThrough: string | null;
}) {
  const { width } = useWindowDimensions();
  const compactChart = width <= 390;
  const [chart, setChart] = useState<'potty' | 'sleep'>('potty');
  const [eventFilter, setEventFilter] = useState<'potty' | 'sleep' | 'all' | null>(null);
  const [visibility, setVisibility] = useState({ period, count: 8 });
  function selectEventFilter(next: typeof eventFilter) {
    setEventFilter(next);
    if (next && next !== 'all') setChart(next);
  }
  const visibleCount = visibility.period === period ? visibility.count : 8;
  const data = state.status === 'ready' ? state.data : null;
  const range = data ? insightsDateRange(data) : '';
  const periodStatus = !data ? '' : data.period === 'today' ? 'dagen pågår' : data.period === 'week' ? 'veckan pågår'
    : formatInsightsMonth(data.observedThroughLocal.slice(0, 7)) + ' pågår';
  const totals = data ? insightVisibleTotals(data.days) : null;
  const historyEntries = data?.period === 'since_first_log' ? historyMonthEntries(data) : null;
  const periodEvents = useMemo(() => data && eventsAvailable ? loadedInsightEvents(events, data) : [], [data, events, eventsAvailable]);
  const filteredEvents = eventFilter && eventFilter !== 'all' ? periodEvents.filter((event) => insightEventMatches(event, eventFilter)) : periodEvents;
  const recentEvents = filteredEvents.slice(0, visibleCount);
  const activeChartDays = data?.days.filter((day) => chart === 'sleep'
    ? day.sleepCount + day.awakeCount > 0 : day.peeCount + day.poopCount > 0).length ?? 0;
  const showChart = data && (data.period === 'since_first_log' || !data.days.length || activeChartDays > 0
    || (chart === 'potty' && totals && totals.accident > 0));
  const sparsePeriod = data !== null && data.period !== 'since_first_log'
    && (data.period === 'week' || data.period === 'month' ? activeChartDays < 3 : activeChartDays === 0);
  const periodLoaded = Boolean(data && eventsAvailable && insightPeriodLoaded(loadedThrough, data, hasMore));

  const canCompareDays = (data?.period === 'week' || data?.period === 'month') && activeChartDays >= 3;
  const pattern = useMemo(() => {
    // The workspace supplies the current dog's confirmed log. Reject mixed scopes.
    const dogId = periodEvents[0]?.dogId;
    if (!canCompareDays || !data?.periodStartLocal || !dogId || periodEvents.some((event) => event.dogId !== dogId)) return null;
    return smartInsight({
      events: periodEvents, dogId, timezone: data.timezone, startDate: data.periodStartLocal,
      asOf: data.asOf, periodLoaded, chart,
    });
  }, [canCompareDays, chart, data, periodEvents, periodLoaded]);

  return <View style={styles.screen}>
    <SupportScreenHeader title="Insikter" onBack={onBack} backLabel={backLabel} flush trailing={
      <MotionPressable accessibilityRole="button" accessibilityLabel="Uppdatera insikter" onPress={onRefresh}
        disabled={state.status === 'loading'} style={({ pressed }) => [styles.refreshButton, pressed && styles.pressed, state.status === 'loading' && styles.disabled]}>
        {state.status === 'loading' ? <ActivityIndicator size="small" color={tokens.colors.primary} />
          : <Ionicons name="refresh-outline" size={tokens.size.iconMd} color={tokens.colors.primary} />}
      </MotionPressable>
    } />

    <Tabs items={PERIOD_OPTIONS.map((option) => option.label)} active={PERIOD_OPTIONS.find((option) => option.key === period)?.label ?? PERIOD_OPTIONS[0].label}
      accessibilityLabel="Period för insikter" variant="rev02-segmented" activeTone="home" layout="horizontal-scroll" stackOnCompact
      onChange={(label) => {
        const selected = PERIOD_OPTIONS.find((option) => option.label === label);
        if (!selected || period === selected.key) return;
        setVisibility({ period: selected.key, count: 8 });
        onPeriodChange(selected.key);
      }} />

    {state.status === 'loading' ? <Card accessibilityLabel="Hämtar insikter">
      <View style={styles.loadingState}><ActivityIndicator color={tokens.colors.primary} /><Text style={styles.body}>Hämtar registreringar…</Text></View>
    </Card> : null}

    {state.status === 'error' ? <Card>
      <Text accessibilityRole="header" style={styles.cardTitle}>Insikterna kunde inte hämtas</Text>
      <Text style={styles.body}>Försök igen när anslutningen fungerar.</Text>
      <View style={styles.actionGap}><PrimaryButton title="Försök igen" onPress={onRefresh} /></View>
    </Card> : null}

    {data ? <>
      {range ? <View style={styles.periodSummary} accessible accessibilityRole="text"
        accessibilityLabel={`${range} för ${dogName}. ${periodStatus}`}>
        <Text style={styles.rangeLabel}>{range}</Text>
        <Text style={styles.coverageLabel}>{periodStatus}</Text>
      </View> : null}
      {!eventFilter && totals && data.days.length > 0 ? pattern
        ? <SmartObservation key={`${period}:${chart}:${data.asOf}`} pattern={pattern} dogName={dogName}
          events={periodEvents} timezone={data.timezone} onOpenEvent={onOpenEvent} />
        : <View style={styles.observation}>
          <Ionicons name="sparkles-outline" size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />
          <View style={styles.observationCopy}>
            <Text style={styles.observationText}>{insightObservation(data, chart)}</Text>
            {canCompareDays && eventsAvailable && !periodLoaded && onLoadMore ? <>
              <Text style={styles.insightBody}>{loadMoreError ? 'Fler tider kunde inte hämtas.'
                : 'Hämta hela perioden för att jämföra tider.'}</Text>
              <Button variant="tertiary" label={loadingMore ? 'Hämtar…' : loadMoreError ? 'Försök igen' : 'Hämta fler tider'}
                accessibilityLabel="Hämta fler tider för smarta insikter" disabled={loadingMore} loading={loadingMore} onPress={onLoadMore} />
            </> : sparsePeriod && data.period !== 'today' ? <Text style={styles.insightBody}>
              {chart === 'sleep' ? 'Logga sömn eller uppvaknanden under minst tre dagar för att jämföra tider.'
                : 'Logga kiss eller bajs under minst tre dagar för att jämföra tider.'}
            </Text> : null}
          </View>
        </View> : null}

      {data.period === 'since_first_log' && data.days.length === 0 ? <Card>
        <View style={styles.emptyIcon}><Ionicons name="bar-chart-outline" size={tokens.size.iconMd} color={tokens.colors.primary} /></View>
        <Text accessibilityRole="header" style={styles.cardTitle}>Du har inga registreringar ännu</Text>
        <Text style={styles.body}>När du loggar händelser visas en översikt här.</Text>
        <View style={styles.actionGap}><PrimaryButton title="Logga idag" onPress={onOpenLog} /></View>
      </Card> : <>
        <ScreenTransition testID="insights-view" transitionKey={eventFilter ? 'events' : 'chart'}
          axis="x" direction={eventFilter ? 'forward' : 'backward'} distance={tokens.motion.pageDistance} opacityFrom={0.75}>
          {eventFilter ? <Card>
            <MotionPressable accessibilityRole="button" accessibilityLabel="Tillbaka till diagrammet"
              onPress={() => selectEventFilter(null)} style={({ pressed }) => [styles.diagramLink, pressed && styles.pressed]}>
              <Ionicons name="chevron-back" size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />
              <Text style={styles.linkText}>Till diagrammet</Text>
            </MotionPressable>
            <Text accessibilityRole="header" style={styles.eventHeading}>Händelser i perioden</Text>
            <Tabs items={['Alla', 'Kiss & bajs', 'Sömn']} active={eventFilter === 'all' ? 'Alla' : eventFilter === 'potty' ? 'Kiss & bajs' : 'Sömn'}
              accessibilityLabel="Filtrera händelser" variant="rev02-segmented" activeTone="home" stackOnCompact
              onChange={(label) => selectEventFilter(label === 'Alla' ? 'all' : label === 'Kiss & bajs' ? 'potty' : 'sleep')} />
            <Text style={styles.cardSubtitle}>{!eventsAvailable ? 'Händelserna visas när loggen är tillgänglig igen.'
              : loadMoreError ? 'Fler händelser kunde inte hämtas. Försök igen.'
              : !periodLoaded ? 'Fler händelser kan finnas i perioden.'
              : filteredEvents.length === 0 ? eventFilter === 'all' ? 'Inga hämtade händelser i perioden.' : 'Inga hämtade händelser av den här typen.'
              : `Visar ${recentEvents.length} av ${filteredEvents.length} hämtade händelser.`}</Text>
            <ScreenTransition testID="insights-rows" transitionKey={eventFilter} opacityFrom={0.75}>
              <EventRows events={recentEvents} timezone={data.timezone} onOpenEvent={onOpenEvent} />
            </ScreenTransition>
            {eventsAvailable && filteredEvents.length > visibleCount ? <Button variant="tertiary" label="Visa fler händelser" accessibilityLabel="Visa fler händelser" onPress={() => setVisibility({ period, count: visibleCount + 8 })} /> : null}
            {eventsAvailable && filteredEvents.length <= visibleCount && !periodLoaded && onLoadMore ? <Button variant="tertiary"
              label={loadingMore ? 'Hämtar händelser…' : loadMoreError ? 'Försök hämta igen' : 'Hämta fler händelser'}
              accessibilityLabel={loadingMore ? 'Hämtar händelser' : loadMoreError ? 'Försök hämta händelser igen' : 'Hämta fler händelser'}
              disabled={loadingMore} loading={loadingMore} onPress={onLoadMore} /> : null}
          </Card> : <View style={styles.chartSection}>
            <Tabs items={CHART_OPTIONS.map((option) => option.label)} active={CHART_OPTIONS.find((option) => option.key === chart)?.label ?? CHART_OPTIONS[0].label}
              accessibilityLabel="Diagramtyp" variant="rev02-segmented" activeTone="home"
              onChange={(label) => { const selected = CHART_OPTIONS.find((option) => option.label === label); if (selected) setChart(selected.key); }} />
            <ScreenTransition testID="insights-chart" transitionKey={chart} axis="x"
              direction={chart === 'sleep' ? 'forward' : 'backward'} opacityFrom={0.72}>
              {showChart ? <ChartCard
                title={chart === 'potty' ? 'Kiss & bajs' : 'Sömn'}
                subtitle={chart === 'potty' ? `Registreringar per ${data.period === 'since_first_log' ? 'månad' : 'dag'}`
                  : `Markeringar, inte sovtid · per ${data.period === 'since_first_log' ? 'månad' : 'dag'}`}
                note={chart === 'potty' && totals && totals.accident > 0
                  ? `${totals.accident} ${totals.accident === 1 ? 'olycka utan typ visas' : 'olyckor utan typ visas'} separat.` : undefined}
                entries={data.period === 'since_first_log' ? (historyEntries ?? []) : data.days.map((item) => ({ kind: 'month' as const, item }))}
                period={data.period}
                compact={compactChart}
                series={chart === 'potty' ? [
                  { key: 'peeCount', label: 'Kiss', color: tokens.colors.home.greenStrong },
                  { key: 'poopCount', label: 'Bajs', color: tokens.colors.log.category.poop.fg },
                ] : [
                  { key: 'sleepCount', label: 'Sömn', color: tokens.colors.category.sleep.fg },
                  { key: 'awakeCount', label: 'Vaken', color: tokens.colors.log.category.pee.fg },
                ]}
                emptyText={chart === 'potty' ? 'Inga kiss- eller bajsmarkeringar i perioden.' : 'Inga sömn- eller vakenmarkeringar i perioden.'}
                showOtherTypesNote={chart === 'potty' && data.period === 'since_first_log'}
                observedThrough={data.observedThroughLocal}
              /> : null}
            </ScreenTransition>
            {sparsePeriod ? <Button label="Logga idag" accessibilityLabel="Gå till Logga för idag" onPress={onOpenLog} /> : null}
            <View style={styles.eventActions}>
              <MotionPressable accessibilityRole="button"
                accessibilityLabel={chart === 'potty' ? 'Visa kiss- och bajsregistreringar i perioden' : 'Visa sömn- och vakenmarkeringar i perioden'}
                onPress={() => selectEventFilter(chart)} style={({ pressed }) => [styles.eventAction, styles.selectedAction, pressed && styles.pressed]}>
                <Text style={styles.linkText}>Visa detaljer</Text>
                <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />
              </MotionPressable>
              <MotionPressable accessibilityRole="button" accessibilityLabel="Visa alla händelser i perioden"
                onPress={() => selectEventFilter('all')} style={({ pressed }) => [styles.eventAction, pressed && styles.pressed]}>
                <Text style={styles.linkText}>Alla händelser</Text>
                <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />
              </MotionPressable>
            </View>
          </View>}
        </ScreenTransition>
      </>}
    </> : null}
  </View>;
}

interface EventRowsProps {
  events: readonly LogEvent[];
  timezone: string;
  onOpenEvent: (event: LogEvent) => void;
}

function EventRows({ events, timezone, onOpenEvent }: EventRowsProps) {
  const format = new Intl.DateTimeFormat('sv-SE', { timeZone: timezone, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  return <>{events.map((event) => {
    const time = format.format(new Date(event.occurredAt));
    const label = event.type === 'accident' && event.accidentKinds?.length
      ? `Olycka · ${event.accidentKinds.map((kind) => LOG_EVENT_LABELS[kind].toLowerCase()).join(' och ')}` : LOG_EVENT_LABELS[event.type];
    return <MotionPressable key={event.id} accessibilityRole="button" accessibilityLabel={`Öppna ${LOG_EVENT_LABELS[event.type]}, ${time}${event.type === 'accident' ? ', ' + label : ''}`}
      onPress={() => onOpenEvent(event)} style={({ pressed }) => [styles.eventRow, pressed && styles.pressed]}>
      <IconChip category={event.type} variant="rev02-log" size="medium" accidentKinds={event.accidentKinds} />
      <Text style={styles.eventLabel}>{label}</Text>
      <Text style={styles.eventTime}>{time}</Text>
      <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.textSecondary} accessibilityElementsHidden />
    </MotionPressable>;
  })}</>;
}

function SmartObservation({ pattern, dogName, events, timezone, onOpenEvent }: EventRowsProps & {
  pattern: SmartInsight;
  dogName: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const action = expanded ? 'Dölj tider' : 'Visa tider';
  const matches = events.filter((event) => pattern.eventIds.includes(event.id));
  return <View style={styles.smartObservation}>
    <MotionPressable accessibilityRole="button" accessibilityState={{ expanded }}
      accessibilityLabel={`Smarta insikter för ${dogName}. ${pattern.title}. ${pattern.summary} ${action}`}
      onPress={() => setExpanded(!expanded)} style={({ pressed }) => [styles.patternHeader, pressed && styles.pressed]}>
      <View style={styles.patternLabel}>
        <Ionicons name="sparkles" size={tokens.size.iconSm} color={tokens.colors.warning} accessibilityElementsHidden />
        <Text style={styles.patternName}>Smarta insikter · {dogName}</Text>
      </View>
      <Text style={styles.observationText}>{pattern.title}</Text>
      <Text style={styles.insightBody}>{pattern.summary}</Text>
      <View style={styles.patternLabel}>
        <Text style={styles.patternLink}>{action}</Text>
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={tokens.size.iconSm} color={tokens.colors.warning} accessibilityElementsHidden />
      </View>
    </MotionPressable>
    {expanded ? <View style={styles.patternDetails}>
      <Text style={styles.insightBody}>{pattern.basis}</Text>
      <EventRows events={matches} timezone={timezone} onOpenEvent={onOpenEvent} />
    </View> : null}
  </View>;
}

type ChartEntry = { kind: 'month'; item: DogEventInsightDay } | { kind: 'gap'; startMonth: string; endMonth: string; count: number };

function ChartCard({ title, subtitle, note, entries, period, compact, series, emptyText, showOtherTypesNote, observedThrough }: {
  title: string;
  subtitle: string;
  note?: string;
  entries: readonly ChartEntry[];
  period: InsightsPeriod;
  compact: boolean;
  series: readonly Series[];
  emptyText: string;
  showOtherTypesNote: boolean;
  observedThrough: string;
}) {
  const points = entries.filter((entry): entry is Extract<ChartEntry, { kind: 'month' }> => entry.kind === 'month').map((entry) => entry.item);
  const total = insightVisibleTotals(points);
  const countBySeries = (key: Series['key']) => points.reduce((sum, point) => sum + point[key], 0);
  const hasVisibleCount = series.some((item) => countBySeries(item.key) > 0)
    || (series[0]?.key === 'peeCount' && total.accident > 0);
  const maximum = Math.max(1, ...points.flatMap((point) => series.map((item) => point[item.key])));
  const wideTimeline = period === 'since_first_log' || points.length > 12;
  const itemWidth = period === 'since_first_log' ? 52 : points.length > 12 ? 40 : undefined;
  const hasOtherTypes = showOtherTypesNote && points.length > 0 && points.every((point) => point.peeCount === 0
    && point.poopCount === 0 && point.unclassifiedAccidentCount === 0 && point.sleepCount === 0 && point.awakeCount === 0);
  const shouldRenderTimeline = hasVisibleCount || period === 'since_first_log';
  const timelineKey = entries.map((entry) => entry.kind === 'gap' ? `${entry.startMonth}:${entry.endMonth}` : entry.item.date).join('|');
  const timelineRef = useRef<ScrollView>(null);
  const scrollToLatest = useCallback(() => {
    if (!wideTimeline) return;
    requestAnimationFrame(() => timelineRef.current?.scrollToEnd({ animated: false }));
  }, [wideTimeline]);
  useEffect(() => { scrollToLatest(); }, [period, scrollToLatest, timelineKey]);

  return <Card accessibilityLabel={`${title}. ${series.map((item) => `${item.label} ${countBySeries(item.key)}`).join(', ')}`}>
    <Text accessibilityRole="header" accessibilityLabel={title + '. ' + subtitle} style={styles.cardTitle}>{subtitle}</Text>
    {note ? <Text style={styles.chartNote}>{note}</Text> : null}
    <View style={styles.legend}>
      {series.map((item) => <View key={item.key} style={styles.legendItem}>
        <View style={[styles.legendSwatch, { backgroundColor: item.color }]} />
        <Text style={styles.legendLabel}>{item.label} · {countBySeries(item.key)}</Text>
      </View>)}
    </View>
    {entries.length === 0 || !shouldRenderTimeline ? <View style={styles.chartEmpty}>
      <Text style={styles.body}>{hasOtherTypes ? 'Andra typer registrerades under den här perioden.' : emptyText}</Text>
    </View> : <ScrollView ref={timelineRef} horizontal={wideTimeline} showsHorizontalScrollIndicator={wideTimeline}
      onContentSizeChange={scrollToLatest} contentContainerStyle={[styles.chartScroll, wideTimeline && styles.chartScrollWide]}>
      <View style={[styles.chart, compact && styles.chartCompact]} accessibilityLabel={`${title}, ${series.map((item) => `${item.label} ${countBySeries(item.key)}`).join(', ')}`}>
        <View style={styles.axis}>
          <Text style={styles.axisLabel}>{maximum}</Text>
          <Text style={styles.axisLabel}>0</Text>
        </View>
        {entries.map((entry) => entry.kind === 'gap'
          ? <View key={`gap:${entry.startMonth}`} style={[styles.gapColumn, itemWidth ? { width: itemWidth } : null]}
            accessible accessibilityRole="text" accessibilityLabel={`${entry.count} ${entry.count === 1 ? 'månad' : 'månader'} utan registreringar, ${formatInsightsMonth(entry.startMonth, true)} till ${formatInsightsMonth(entry.endMonth, true)}`}>
            <View style={styles.gapMarker}><Text style={styles.gapCount}>{entry.count}</Text></View>
            <Text style={styles.gapLabel}>{entry.count} mån.</Text>
          </View>
          : <ChartColumn key={entry.item.date} item={entry.item} period={period} series={series} maximum={maximum} itemWidth={itemWidth} observedThrough={observedThrough} showOtherTypesNote={showOtherTypesNote} />)}
      </View>
    </ScrollView>}
  </Card>;
}

function ChartColumn({ item, period, series, maximum, itemWidth, observedThrough, showOtherTypesNote }: {
  item: DogEventInsightDay;
  period: InsightsPeriod;
  series: readonly Series[];
  maximum: number;
  itemWidth?: number;
  observedThrough: string;
  showOtherTypesNote: boolean;
}) {
  const label = period === 'since_first_log'
    ? `${formatInsightsMonth(item.date)} ${item.date.slice(0, 4)}`
    : `${new Intl.DateTimeFormat('sv-SE', { weekday: 'short', timeZone: 'UTC' }).format(new Date(`${item.date}T12:00:00Z`)).replace('.', '')} ${Number(item.date.slice(8))}`;
  const visibleLabel = period === 'since_first_log'
    ? `${formatInsightsMonthTick(item.date)}\n${item.date.slice(2, 4)}` : label.replace(' ', '\n');
  const valueSummary = series.map((entry) => `${entry.label} ${item[entry.key]}`).join(', ');
  const otherTypesThisMonth = showOtherTypesNote && item.peeCount === 0 && item.poopCount === 0
    && item.unclassifiedAccidentCount === 0 && item.sleepCount === 0 && item.awakeCount === 0;
  const isOngoing = period === 'since_first_log'
    ? item.date === observedThrough.slice(0, 7)
    : item.date === observedThrough;
  return <View style={[styles.chartColumn, itemWidth ? { width: itemWidth } : null]}
    accessible accessibilityRole="text" accessibilityLabel={`${label}${isOngoing ? ', pågående' : ''}: ${valueSummary}${otherTypesThisMonth ? ', andra typer registrerades den här månaden' : ''}`}>
    <View style={styles.barArea}>
      <View style={styles.gridLineTop} />
      <View style={styles.gridLineMiddle} />
      <View style={styles.barGroup}>
        {series.map((entry) => {
          const count = item[entry.key];
          return <View key={entry.key} style={[styles.bar, { backgroundColor: entry.color, height: count === 0 ? 0 : Math.max(3, (count / maximum) * 78) }]} />;
        })}
      </View>
      <View style={styles.gridLineBase} />
    </View>
    <Text numberOfLines={2} style={styles.xLabel}>{visibleLabel}</Text>
    {isOngoing ? <Text style={styles.ongoingLabel}>Pågår</Text> : null}
    {otherTypesThisMonth ? <Text style={styles.otherTypes}>Andra</Text> : null}
  </View>;
}

const styles = StyleSheet.create({
  screen: { gap: tokens.spacing.md },
  refreshButton: { minWidth: tokens.size.touchMin, minHeight: tokens.size.touchMin, alignItems: 'center', justifyContent: 'center', borderRadius: tokens.radius.full, backgroundColor: tokens.colors.selectedSurface },
  pressed: { opacity: 0.72 },
  disabled: { opacity: 0.6 },
  periodSummary: { gap: tokens.spacing.xs, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between' },
  rangeLabel: { ...tokens.typography.label, color: editorial.colors.ink },
  coverageLabel: { ...tokens.typography.smallCaption, color: tokens.colors.textSecondary, flexShrink: 1 },
  observation: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm, paddingHorizontal: tokens.spacing.md, paddingVertical: tokens.spacing.sm, borderRadius: tokens.radius.lg, backgroundColor: tokens.colors.selectedSurface },
  observationCopy: { flex: 1, gap: tokens.spacing.xs },
  observationText: { ...tokens.typography.label, color: editorial.colors.ink },
  insightBody: { ...tokens.typography.caption, color: editorial.colors.ink },
  smartObservation: { borderRadius: tokens.radius.lg, backgroundColor: tokens.colors.warningSurface },
  patternHeader: { gap: tokens.spacing.xs, paddingHorizontal: tokens.spacing.md, paddingVertical: tokens.spacing.sm, minHeight: tokens.size.touchMin },
  patternLabel: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.xs },
  patternName: { ...tokens.typography.caption, fontWeight: '700', color: tokens.colors.warning, flex: 1 },
  patternLink: { ...tokens.typography.caption, fontWeight: '700', color: tokens.colors.warning },
  patternDetails: { padding: tokens.spacing.md, backgroundColor: tokens.colors.surface, borderRadius: tokens.radius.lg },
  loadingState: { minHeight: tokens.size.touchMin + tokens.spacing.md, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.md },
  body: { ...tokens.typography.body, color: tokens.colors.textSecondary },
  cardTitle: { ...editorial.typography.cardTitle, color: editorial.colors.ink },
  cardSubtitle: { ...tokens.typography.caption, color: tokens.colors.textSecondary, marginTop: tokens.spacing.xs },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: tokens.spacing.md, rowGap: tokens.spacing.xs, marginTop: tokens.spacing.md },
  legendItem: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.xs },
  legendSwatch: { width: tokens.spacing.sm, height: tokens.spacing.sm, borderRadius: tokens.radius.full },
  legendLabel: { ...tokens.typography.caption, color: tokens.colors.textPrimary },
  chartScroll: { flexGrow: 1, paddingTop: tokens.spacing.sm },
  chartScrollWide: { minWidth: '100%' },
  chart: { minHeight: 138, flexDirection: 'row', alignItems: 'stretch', gap: tokens.spacing.xs, paddingRight: tokens.spacing.xs },
  chartCompact: { minHeight: 104 },
  axis: { width: tokens.spacing.lg, justifyContent: 'space-between', alignItems: 'flex-end', paddingBottom: 24 },
  axisLabel: { ...tokens.typography.smallCaption, color: tokens.colors.textSecondary },
  chartColumn: { minWidth: 28, flex: 1, alignItems: 'center' },
  barArea: { width: '100%', height: 76, justifyContent: 'flex-end', alignItems: 'center', position: 'relative' },
  gridLineTop: { position: 'absolute', top: 0, left: 0, right: 0, borderTopWidth: tokens.size.stroke, borderColor: tokens.colors.border },
  gridLineMiddle: { position: 'absolute', top: 38, left: 0, right: 0, borderTopWidth: tokens.size.stroke, borderColor: tokens.colors.border },
  gridLineBase: { position: 'absolute', bottom: 0, left: 0, right: 0, borderTopWidth: tokens.size.stroke, borderColor: tokens.colors.borderStrong },
  barGroup: { minHeight: 1, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 3, zIndex: 1 },
  bar: { width: 8, maxHeight: 78, borderTopLeftRadius: tokens.radius.sm, borderTopRightRadius: tokens.radius.sm },
  xLabel: { ...tokens.typography.smallCaption, minHeight: 30, color: tokens.colors.textSecondary, textAlign: 'center', marginTop: tokens.spacing.xs },
  ongoingLabel: { ...tokens.typography.smallCaption, color: tokens.colors.primary, fontWeight: '700', textAlign: 'center' },
  gapColumn: { minWidth: 48, flex: 1, alignItems: 'center', justifyContent: 'center' },
  gapMarker: { minWidth: tokens.size.touchMin, minHeight: tokens.size.touchMin, borderRadius: tokens.radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.colors.warningSurface, borderWidth: tokens.size.stroke, borderColor: tokens.colors.warning },
  gapCount: { ...tokens.typography.label, color: tokens.colors.warning },
  gapLabel: { ...tokens.typography.smallCaption, color: tokens.colors.textSecondary, textAlign: 'center', marginTop: tokens.spacing.xs },
  chartEmpty: { paddingVertical: tokens.spacing.md },
  otherTypes: { ...tokens.typography.caption, color: tokens.colors.textSecondary, marginTop: tokens.spacing.sm },
  chartNote: { ...tokens.typography.smallCaption, color: tokens.colors.textSecondary, marginTop: tokens.spacing.xs },
  emptyIcon: { width: tokens.size.chipLg, height: tokens.size.chipLg, alignItems: 'center', justifyContent: 'center', borderRadius: tokens.radius.full, backgroundColor: tokens.colors.selectedSurface, marginBottom: tokens.spacing.sm },
  actionGap: { marginTop: tokens.spacing.md },
  eventFilterRow: { minHeight: tokens.size.touchMin, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: tokens.spacing.xs },
  chartSection: { gap: tokens.spacing.md },
  eventHeading: { ...editorial.typography.cardTitle, color: editorial.colors.ink, marginBottom: tokens.spacing.sm },
  diagramLink: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: tokens.spacing.xs },
  eventActions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: tokens.spacing.sm },
  eventAction: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: tokens.spacing.xs, paddingHorizontal: tokens.spacing.md },
  selectedAction: { backgroundColor: tokens.colors.selectedSurface, borderRadius: tokens.radius.full },
  linkText: { ...tokens.typography.caption, color: tokens.colors.primary, fontWeight: '700' },
  eventRow: { minHeight: tokens.size.buttonHeight, borderBottomWidth: tokens.size.stroke, borderBottomColor: tokens.colors.border, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm },
  eventLabel: { ...tokens.typography.body, color: tokens.colors.textPrimary, flex: 1 },
  eventTime: { ...tokens.typography.caption, color: tokens.colors.textSecondary, flexShrink: 1 },
});
