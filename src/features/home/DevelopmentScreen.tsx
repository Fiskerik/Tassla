import { MemoryAlbum } from './MemoryAlbum';
import type { SupabaseClient } from '@supabase/supabase-js';
import { WeeklyTrainingSuggestion } from '../training/WeeklyTrainingSuggestion';
import type { WeeklyTrainingPlan } from '../training/weekly-training';
import { EditorialImage as Image } from '../../components/ui/EditorialImage';
import { useId, useMemo, useState } from 'react';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppBar, Button, Skeleton } from '../../components/ui';
import { MessageCard } from '../../components/AppPrimitives';
import { MotionPressable, ScreenTransition } from '../../components/ui/Motion';
import { KnowledgeImage } from '../knowledge/KnowledgeImage';
import { knowledgeImageForGuide, knowledgeImageFocusForGuide, editorialImageForGuide } from '../knowledge/editorial-image-assignment';
import { ThemedIcon } from '../../components/ui/ThemedIcon';
import type { HomeContent } from '../../data/app-data';
import { tokens } from '../../theme/tokens';
import { editorial } from '../../theme/editorial';
import { automaticDogAge, type AutomaticDogAge } from '../onboarding/dog';
import { homeAgeInWeeks } from './home-today';
import { readingReason } from '../../content/reading-priority';
import { developmentPhase } from './development-content';
import { ContentSources } from '../knowledge/ContentSources';
import type { ChecklistContext, ChecklistTemplate } from '../knowledge/checklist-model';
import { formatInsightsDate } from '../puppy-log/insights-model';
import { ageWeek, weekHighlights, type JourneyHistory } from './journey-week';
import type { PublishedTrainingProgram } from '../../data/workspace-data';
import { automaticTrack, programGuide, tracks, trainingPath, type Track } from '../training/personal-programs';
import { weekSources, weekTheme } from './weekly-journey';
import { developmentTitle } from './development-title';

type GuideState = 'loading' | 'ready' | 'error';

type PersonalJourney = {
  breed: string;
  expectedArrival?: string | null;
  choice: Track | null;
  programs: readonly PublishedTrainingProgram[];
  unavailable: ReadonlySet<string>;
  onChoose: (choice: Track | null) => void;
  plan?: WeeklyTrainingPlan | null;
  onOpen: (programId: string, stepId?: string) => void;
};

export function DevelopmentScreen({ albumClient, journey, history, dogName, birthDate, today, guides, guidesState, phaseTemplates = [], phaseState = 'loading', onRetryPhases, onBack, backLabel = 'Tillbaka till Hem', onOpenGuide, onRetryGuides }: {
  albumClient?: SupabaseClient;
  journey?: PersonalJourney;
  history?: JourneyHistory;
  dogName: string;
  birthDate: string | null;
  today: string;
  guides: readonly HomeContent[];
  guidesState: GuideState;
  phaseTemplates?: readonly ChecklistTemplate[];
  phaseState?: GuideState;
  onRetryPhases?: () => void;
  onBack: () => void;
  backLabel?: string;
  onOpenGuide: (contentId: string) => void;
  onRetryGuides: () => void;
}) {
  const age = useMemo(() => automaticDogAge(birthDate, today), [birthDate, today]);
  // Mount the private album on first visit, then keep the draft while switching tabs.
  const [view, setView] = useState<'week' | 'timeline' | 'return'>('week');
  const timeline = view === 'timeline' && !!history && !!albumClient;
  const [context, setContext] = useState<ChecklistContext>('by_age');
  const [phaseSuggestionsExpanded, setPhaseSuggestionsExpanded] = useState(false);
  const ageWeeks = homeAgeInWeeks(birthDate, today);
  const phase = developmentPhase(phaseTemplates, ageWeeks, context);

  return <View style={styles.page} testID="development-screen">
    <AppBar mode="Back" title={developmentTitle(dogName)} actionLabel={backLabel} onAction={onBack} variant="compact" titleVariant="screen" />
    {albumClient && history && <View accessibilityRole="tablist" accessibilityLabel="Utveckling" style={styles.tabs}>
      {(['Min vecka', 'Tidslinje'] as const).map((label, index) => {
        const active = timeline === (index === 1);
        return <MotionPressable key={label} accessibilityRole="tab" accessibilityLabel={label}
          accessibilityState={{ selected: active }} aria-selected={active}
          onPress={() => { if (!active) setView(index === 1 ? 'timeline' : 'return'); }}
          style={({ pressed }) => [styles.tab, active && styles.active, pressed && styles.guidePressed]}>
          <Text style={[styles.tabLabel, active && styles.selectedLabel]}>{label}</Text>
        </MotionPressable>;
      })}
    </View>}
    <ScreenTransition preserveChildren transitionKey={timeline ? 'timeline' : 'week'} axis="x"
      direction={timeline ? 'forward' : 'backward'} distance={12} testID="development-content">
      {view !== 'week' && albumClient && history && <View style={!timeline && styles.hidden}>
        <MemoryAlbum key={history.dogId} dogId={history.dogId} client={albumClient} timeline={{
          dogName, history, today, birthDate, expectedArrival: journey?.expectedArrival,
          programs: journey?.programs ?? [], plan: journey?.plan, onOpen: journey?.onOpen,
        }} />
      </View>}
      <View style={timeline ? styles.hidden : styles.week}>
        {age && birthDate && ageWeeks !== null ? <JourneyWeeks journey={journey} dogName={dogName} key={birthDate + today}
          birthDate={birthDate} today={today} currentAge={age} current={ageWeeks} templates={phaseState === 'ready' ? phaseTemplates : []} history={history} />
          : <Text style={styles.unknownAgeText}>Ålder visas när ett giltigt födelsedatum finns.</Text>}
        <View style={styles.guideSection} testID="development-guides">
          <Text style={styles.sectionTitle} accessibilityRole="header">Läs vidare</Text>
          {guidesState === 'loading' ? <View style={styles.loadingGuides}>
            <Skeleton shape="row" lines={2} />
            <Skeleton shape="row" lines={2} />
          </View> : null}
          {guidesState === 'error' ? <View style={styles.guideState}>
            <MessageCard tone="error">Rekommendationerna kunde inte hämtas just nu.</MessageCard>
            <Button variant="tertiary" label="Försök igen" accessibilityLabel="Hämta rekommenderad läsning igen" onPress={onRetryGuides} />
          </View> : null}
          {guidesState === 'ready' && guides.length === 0 ? <MessageCard>Ingen läsning rekommenderas just nu.</MessageCard> : null}
          {guidesState === 'ready' && guides.length > 0 ? <View style={styles.guideList}>
            {guides.map((guide, index) => <View key={guide.id}>
              {index > 0 ? <View style={styles.guideDivider} /> : null}
              <GuideRow guide={guide} reason={index === 0 ? readingReason(guide.readingMatch) : undefined}
                onPress={() => onOpenGuide(guide.id)} />
            </View>)}
          </View> : null}
        </View>

        <View style={styles.phaseCard} testID="development-phase-suggestions">
          <MotionPressable testID="development-phase-toggle" accessibilityRole="button" accessibilityLabel="Förslag för fasen"
            accessibilityState={{ expanded: phaseSuggestionsExpanded }} aria-expanded={phaseSuggestionsExpanded}
            accessibilityHint={!phaseSuggestionsExpanded && phaseState === 'ready' ? phase?.title : undefined}
            onPress={() => setPhaseSuggestionsExpanded((expanded) => !expanded)} style={({ pressed }) => [styles.phaseToggle, pressed && styles.guidePressed]}>
            <ThemedIcon name="sparkles-outline" tone="training" size="medium" />
            <View style={styles.phaseToggleCopy}>
              <Text style={styles.sectionTitle}>Förslag för fasen</Text>
              {!phaseSuggestionsExpanded && phaseState === 'ready' && phase && <Text style={styles.phaseSummary}>{phase.title}</Text>}
            </View>
            <Ionicons name={phaseSuggestionsExpanded ? 'chevron-up' : 'chevron-down'} size={tokens.size.iconSm} color={tokens.colors.home.textMuted} accessibilityElementsHidden />
          </MotionPressable>
          {phaseSuggestionsExpanded ? <View style={styles.phaseContent}>
            <View accessibilityRole="tablist" accessibilityLabel="Välj sammanhang" style={styles.contextChoices}>
              {([['by_age', 'Utifrån ålder'], ['before_homecoming', 'Före hemkomst'], ['first_days', 'Första dagarna']] as const).map(([value, label]) =>
                <MotionPressable key={value} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: context === value }}
                  aria-selected={context === value}
                  onPress={() => setContext(value)} style={[styles.contextChoice, context === value && styles.contextSelected]}>
                  <Text style={[styles.contextText, context === value && styles.contextTextSelected]}>{value === 'by_age' ? 'Ålder' : label}</Text>
                </MotionPressable>)}
            </View>
            <ScreenTransition transitionKey={context} testID="development-phase-transition">
              <View style={styles.phaseBody}>
                {phaseState === 'loading' ? <Skeleton shape="row" lines={2} /> : null}
                {phaseState === 'error' ? <View style={styles.guideState}>
                  <MessageCard tone="error">Förslagen kunde inte hämtas.</MessageCard>
                  <Button variant="tertiary" label="Försök igen" accessibilityLabel="Hämta fasförslag igen" onPress={onRetryPhases ?? (() => undefined)} />
                </View> : null}
                {phaseState === 'ready' && phase ? <>
                  <Text style={styles.phaseTitle}>{phase.title}</Text>
                  {phase.items.map((item, index) => <View key={item.key} testID={`development-phase-item-${item.key}`}>
                    {index > 0 ? <View style={styles.phaseDivider} /> : null}
                    <View style={styles.phaseRow}>
                      <View style={styles.step}><Text style={styles.stepNumber}>{index + 1}</Text></View>
                      <Text style={styles.phaseItem}>{item.title}</Text>
                    </View>
                  </View>)}
                  <ContentSources sources={phase.sources ?? []} onOpenSource={(url) => {
                    void Linking.openURL(url).catch(() => Alert.alert('Källan kunde inte öppnas', 'Försök igen när anslutningen fungerar.'));
                  }} />
                </> : null}
                {phaseState === 'ready' && !phase ? <Text style={styles.phaseEmpty}>
                  {context === 'by_age' && (ageWeeks === null || ageWeeks < 8)
                    ? 'Välj sammanhang för att se förslag.' : 'Det finns inga publicerade förslag för valet just nu.'}
                </Text> : null}
              </View>
            </ScreenTransition>
          </View> : null}
        </View>
      </View>
    </ScreenTransition>
  </View>;
}

function PersonalPath({ journey, dogName }: { journey: PersonalJourney; dogName: string }) {
  const { breed, choice, programs, unavailable, onChoose, onOpen } = journey;
  const [expanded, setExpanded] = useState(false);
  const automatic = automaticTrack(programs, breed, unavailable);
  const options = (Object.keys(tracks) as Track[]).filter(key => trainingPath(programs, key, unavailable).length);
  const selected = choice && options.includes(choice) ? choice : null;
  const track = selected ?? (automatic && options.includes(automatic) ? automatic : null);
  const focusLabel = selected ? tracks[selected].label : 'Automatiskt';
  const path = trainingPath(programs, track, unavailable)
    .filter((program) => program.id !== journey.plan?.programId);
  if (!path.length && !options.length) return null;
  return <View style={styles.path} testID="personal-path">
    <Text style={styles.sectionTitle} accessibilityRole="header">Träning för {dogName}</Text>
    {options.length > 0 && <View style={styles.focusMenu}>
      <MotionPressable testID="focus-toggle" accessibilityRole="button" accessibilityState={{ expanded }} aria-expanded={expanded}
        accessibilityLabel={`Välj fokus, ${focusLabel}`} onPress={() => setExpanded(!expanded)}
        style={({ pressed }) => [styles.focusRow, pressed && styles.guidePressed]}>
        <Text style={styles.phaseSummary}>Fokus</Text>
        <Text style={[styles.weekKicker, styles.focusValue]}>{focusLabel}</Text>
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />
      </MotionPressable>
      {expanded && [null, ...options].map(key => {
        const active = selected === key;
        const label = key ? tracks[key].label : 'Automatiskt';
        return <MotionPressable key={key ?? 'auto'} accessibilityRole="button" accessibilityLabel={label}
          accessibilityState={{ selected: active }} aria-selected={active} onPress={() => { onChoose(key); setExpanded(false); }}
          style={({ pressed }) => [styles.focusRow, styles.focusOption, active && styles.focusActive, pressed && styles.guidePressed]}>
          <Text style={active ? styles.weekKicker : styles.pathCopy}>{label}</Text>
          {active && <Ionicons name="checkmark" size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />}
        </MotionPressable>;
      })}
    </View>}
    {track && path.length > 0 && <>
      {!selected && <Text style={styles.weekKicker}>Rasförslag · {breed} · {tracks[track].label}</Text>}
      <Text style={styles.pathCopy}>{tracks[track].tip}</Text>
    </>}
    {!path.length && <Text style={styles.pathCopy}>Övningen för det här valet visas under Nästa träningspass.</Text>}
    {path.map((program, i) => {
      const guide = programGuide(program.id)!;
      return <MotionPressable key={program.id} accessibilityRole="button" onPress={() => onOpen(program.id)}
        accessibilityLabel={program.title + '. ' + guide.ages + '. Mål. ' + guide.goal}
        style={({ pressed }) => [styles.pathRow, pressed && styles.guidePressed]}>
        <View style={styles.step}><Text style={styles.stepNumber}>{i + 1}</Text></View>
        <View style={styles.phaseToggleCopy}>
          <Text style={styles.weekTitle}>{program.title}</Text>
          <Text style={styles.phaseSummary}>{guide.ages}</Text>
          {i === 0 && <Text style={styles.pathCopy}>{guide.goal}</Text>}
        </View>
        <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.primary} accessibilityElementsHidden />
      </MotionPressable>;
    })}
  </View>;
}

function JourneyPhoto({ adult }: { adult: boolean }) {
  const id = 'journey' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const surface = tokens.colors.destination.training.surface;
  return <View style={styles.journeyPhoto} pointerEvents="none" testID="development-hero"
    accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    <Image source={adult ? require('../../../assets/images/dog-welcome.jpg')
      : require('../../../assets/images/development-hero-puppy-black-tan-forest-wide.jpg')} style={[styles.heroImage, !adult && styles.puppyPhoto]} />
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" accessible={false}>
      <Defs>
        <LinearGradient id={id} x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0" stopColor={surface} stopOpacity={0} />
          <Stop offset="0.35" stopColor={surface} stopOpacity={0.18} />
          <Stop offset="1" stopColor={surface} />
        </LinearGradient>
      </Defs>
      <Rect width="100" height="100" fill={`url(#${id})`} />
    </Svg>
  </View>;
}

function JourneyWeeks({ journey, dogName, birthDate, today, currentAge, current, templates, history }: {
  currentAge: AutomaticDogAge;
  journey?: PersonalJourney; dogName: string;
  birthDate: string; today: string; current: number; templates: readonly ChecklistTemplate[]; history?: JourneyHistory;
}) {
  const [selected, setSelected] = useState(current);
  const { start, end, prompt } = ageWeek(birthDate, selected);
  const [ageLabelVisible, setAgeLabelVisible] = useState(true);
  const adult = currentAge.stage === 'VUXEN';
  const ageProgress = adult ? null : progressToAdultStage(birthDate, today);
  const selectedAge = selected === current ? null : automaticDogAge(birthDate, start);
  const ageLabel = (selectedAge ? 'Nu ' : '') + currentAge.label + ' · ' + formatStage(currentAge.stage);
  const waiting = Boolean(journey?.expectedArrival && journey.expectedArrival >= (selected === current ? today : start));
  const theme = weekTheme(selected, waiting);
  const past = selected < current;
  const future = selected > current;
  const phase = developmentPhase(templates, selected, 'by_age');
  const focus = phase?.items.length ? phase.items[selected % phase.items.length] : undefined;
  const recap = history && !future ? weekHighlights(history, start, past ? end : today) : null;
  const max = current + 4;

  return <><View style={styles.journey} testID="journey-weeks">
    <JourneyPhoto adult={adult} />
    <View style={styles.journeyHeading}>
      <Ionicons name="paw-outline" size={20} color={tokens.colors.primary} accessibilityElementsHidden />
      <Text style={styles.sectionTitle} accessibilityRole="header">Min hundresa</Text>
    </View>
    {adult ? <View testID="development-age-label" style={styles.ageOverlay}>
      <Text style={styles.ageBubbleText}>{ageLabel}</Text>
    </View> : ageLabelVisible && <MotionPressable testID="development-age-pill" accessibilityRole="button"
      accessibilityLabel={`Dölj åldersmarkeringen ${ageLabel}`}
      accessibilityHint="Tryck på markören för att visa åldern igen."
      onPress={() => setAgeLabelVisible(false)} style={styles.ageBubbleTouch}>
      <View style={styles.ageOverlay}><Text style={styles.ageBubbleText}>{ageLabel}</Text></View>
    </MotionPressable>}
    {ageProgress !== null && currentAge.stage !== 'VUXEN' && <AgeTimeline progress={ageProgress} currentAge={currentAge.label}
      stage={currentAge.stage} ageLabelVisible={ageLabelVisible} onShowAge={() => setAgeLabelVisible(true)} />}
    <View style={styles.weekNav}>
      <MotionPressable accessibilityRole="button" accessibilityLabel="Föregående vecka" disabled={!selected}
        accessibilityState={{ disabled: !selected }} onPress={() => setSelected(selected - 1)}
        style={({ pressed }) => [styles.arrow, (!selected || pressed) && styles.guidePressed]}>
        <Ionicons name="chevron-back" size={20} color={tokens.colors.primary} />
      </MotionPressable>
      <View style={styles.weekCenter} accessibilityLiveRegion="polite">
        {selectedAge && <Text style={styles.weekTitle}>{selectedAge.label}</Text>}
        <Text style={styles.weekDate}>{formatInsightsDate(start)} – {formatInsightsDate(end, true)}</Text>
      </View>
      <MotionPressable accessibilityRole="button" accessibilityLabel="Nästa vecka" disabled={selected >= max}
        accessibilityState={{ disabled: selected >= max }} onPress={() => setSelected(selected + 1)}
        style={({ pressed }) => [styles.arrow, (selected >= max || pressed) && styles.guidePressed]}>
        <Ionicons name="chevron-forward" size={20} color={tokens.colors.primary} />
      </MotionPressable>
    </View>
    <ScreenTransition transitionKey={String(selected)} testID="journey-week-detail">
      <View style={styles.weekDetail}>
        <Text style={styles.weekKicker}>{past ? 'Tillbakablick' : future ? 'En titt framåt' : 'Just nu'}</Text>
        {theme && <Text style={styles.sectionTitle}>{theme.title}</Text>}
        {theme && !past && <Text style={styles.pathCopy}>{theme.why}</Text>}
        <Text style={styles.weekFocus}>{past ? recap?.memory || prompt : theme?.action || focus?.title || prompt}</Text>
        {recap?.summary ? <Text style={styles.weekDate}>{recap.summary}</Text> : null}
        {(theme || focus) && !past ? <ContentSources sources={theme ? weekSources : phase?.sources ?? []} onOpenSource={(url) => {
          void Linking.openURL(url).catch(() => Alert.alert('Källan kunde inte öppnas', 'Försök igen senare.'));
        }} /> : null}
      </View>
    </ScreenTransition>
    {!waiting && !past && selected <= current + 1 && journey?.plan &&
      <WeeklyTrainingSuggestion plan={journey.plan} preview={future} onOpen={journey.onOpen} />}
    {selected !== current ? <Button variant="tertiary" label="Till den här veckan" accessibilityLabel="Till den här veckan"
      onPress={() => setSelected(current)} /> : null}
  </View>
    {!past && !future && journey && !waiting && <PersonalPath journey={journey} dogName={dogName} />}
  </>;
}

function AgeTimeline({ progress, currentAge, stage, ageLabelVisible, onShowAge }: { progress: number; currentAge: string; stage: 'VALP' | 'UNGHUND'; ageLabelVisible: boolean; onShowAge: () => void }) {
  const [width, setWidth] = useState(0);
  const hitSize = tokens.size.touchMin;
  const markerSize = tokens.size.developmentAgeMarkerDiameter;
  const markerX = hitSize / 2 + Math.max(0, width - hitSize) * progress;
  const phaseName = formatStage(stage);
  return <View style={styles.timelineBlock} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
    <View testID="development-age-timeline" style={styles.timelineTrackArea}>
      <View testID="development-age-timeline-track" style={styles.timelineTrack}>
        <View testID="development-age-progress" style={[styles.timelineProgress, { width: `${progress * 100}%` }]} />
      </View>
      {ageLabelVisible ? <View testID="development-age-marker" accessible={false} style={[styles.timelineMarker, { left: markerX - markerSize / 2 }]} />
        : <MotionPressable testID="development-age-marker-toggle" accessibilityRole="button"
          accessibilityLabel={`Visa åldersmarkeringen ${currentAge}. Fas ${phaseName}.`} onPress={onShowAge}
          style={[styles.markerToggle, { left: markerX - hitSize / 2, width: hitSize, height: hitSize }]}>
          <View style={[styles.markerToggleDot, { width: markerSize, height: markerSize, borderRadius: markerSize / 2 }]} />
        </MotionPressable>}
    </View>
    <View style={styles.phaseLegend}>
      <View style={styles.phaseLegendGroup}><View style={[styles.phaseLegendDot, styles.puppyLegendDot]} /><Text style={styles.phaseLegendText}>Valp</Text><Text style={styles.phaseRange}>0–6 mån</Text></View>
      <View style={styles.phaseLegendGroup}><View style={[styles.phaseLegendDot, styles.adolescentLegendDot]} /><Text style={styles.phaseLegendText}>Unghund</Text><Text style={styles.phaseRange}>6–24 mån</Text></View>
    </View>
  </View>;
}

function GuideRow({ guide, reason, onPress }: { guide: HomeContent; reason?: string; onPress: () => void }) {
  const label = `Öppna: ${guide.title}`;
  const image = knowledgeImageForGuide(guide) ?? editorialImageForGuide(guide);
  return <MotionPressable accessibilityRole="button" accessibilityLabel={reason ? `${label}, ${reason}` : label}
    onPress={onPress} style={({ pressed }) => [styles.guideRow, pressed && styles.guidePressed]}>
    <View style={styles.guideImage}>
      <KnowledgeImage source={image} focus={knowledgeImageFocusForGuide(guide, image)} />
    </View>
    <View style={styles.guideCopy}>
      <Text style={styles.guideTitle}>{guide.title}</Text>
      {reason ? <Text style={styles.guideReason}>{reason}</Text> : null}
    </View>
    <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.home.textMuted} accessibilityElementsHidden />
  </MotionPressable>;
}

function progressToAdultStage(birthDate: string | null, today: string): number | null {
  const birth = parseCalendarDate(birthDate);
  const current = parseCalendarDate(today);
  if (!birth || !current || current < birth) return null;
  const endpoint = addCalendarMonths(birth, 24);
  if (current >= endpoint) return null;
  const fraction = (current.getTime() - birth.getTime()) / (endpoint.getTime() - birth.getTime());
  return Math.max(0, Math.min(1, fraction));
}

function parseCalendarDate(value: string | null): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day ? parsed : null;
}

function addCalendarMonths(date: Date, months: number): Date {
  const targetMonth = date.getUTCMonth() + months;
  const year = date.getUTCFullYear() + Math.floor(targetMonth / 12);
  const month = targetMonth % 12;
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(date.getUTCDate(), lastDay)));
}

function formatStage(stage: 'VALP' | 'UNGHUND' | 'VUXEN'): string {
  return stage === 'VALP' ? 'Valp' : stage === 'UNGHUND' ? 'Unghund' : 'Vuxen';
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', backgroundColor: tokens.colors.surface, borderRadius: tokens.radius.full, padding: tokens.spacing.xs },
  tab: { flex: 1, minHeight: tokens.size.touchMin, alignItems: 'center', justifyContent: 'center', borderRadius: tokens.radius.full },
  active: { backgroundColor: tokens.colors.primary },
  tabLabel: { ...tokens.typography.label, color: tokens.colors.textSecondary },
  selectedLabel: { color: tokens.colors.onPrimary },
  hidden: { display: 'none' },
  week: { gap: tokens.spacing.sm },
  path: { backgroundColor: tokens.colors.home.card, borderRadius: tokens.radius.lg, padding: tokens.layout.cardPadding, gap: tokens.spacing.sm },
  pathRow: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm, borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: tokens.colors.selectedSurface, paddingTop: tokens.spacing.md, paddingBottom: tokens.spacing.xs },
  pathCopy: { ...tokens.typography.caption, color: tokens.colors.textPrimary },
  focusMenu: { borderWidth: tokens.size.stroke, borderColor: tokens.colors.border, borderRadius: tokens.radius.md, overflow: 'hidden' },
  focusRow: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    gap: tokens.spacing.sm, paddingHorizontal: tokens.spacing.md, paddingVertical: tokens.spacing.xs },
  focusValue: { flex: 1, textAlign: 'right' },
  focusOption: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: tokens.colors.border },
  focusActive: { backgroundColor: tokens.colors.selectedSurface },
  journey: { overflow: 'hidden', backgroundColor: tokens.colors.destination.training.surface, borderRadius: tokens.radius.lg, padding: tokens.layout.cardPadding, gap: tokens.spacing.sm },
  journeyHeading: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm },
  weekNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { width: tokens.size.touchMin, height: tokens.size.touchMin, borderRadius: tokens.radius.full, backgroundColor: tokens.colors.surface, alignItems: 'center', justifyContent: 'center' },
  weekCenter: { flex: 1, alignItems: 'center' },
  weekTitle: { ...tokens.typography.label, color: tokens.colors.textPrimary },
  weekDate: { ...tokens.typography.caption, color: tokens.colors.textPrimary, textAlign: 'center' },
  weekFocus: { ...tokens.typography.body, color: tokens.colors.textPrimary },
  weekDetail: { gap: tokens.spacing.xs },
  weekKicker: { ...tokens.typography.caption, color: tokens.colors.primary, fontWeight: '700' },
  page: { gap: tokens.spacing.sm, paddingBottom: tokens.spacing.xl, marginHorizontal: -tokens.layout.pageInset, paddingHorizontal: tokens.layout.pageInset, backgroundColor: tokens.colors.home.canvas },
  journeyPhoto: { position: 'absolute', top: 0, right: 0, width: '100%', aspectRatio: tokens.size.developmentHeroAspectRatio },
  heroImage: { ...StyleSheet.absoluteFill, opacity: 0.18 },
  puppyPhoto: { transform: [{ scaleX: -1 }] },
  ageBubbleTouch: { alignSelf: 'flex-start', minHeight: tokens.size.touchMin, minWidth: tokens.size.touchMin, justifyContent: 'center' },
  ageOverlay: { alignSelf: 'flex-start', minHeight: tokens.size.chipMd, paddingHorizontal: tokens.spacing.md, paddingVertical: tokens.spacing.xs, borderRadius: tokens.radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.colors.home.developmentAgeOverlay },
  markerToggle: { position: 'absolute', top: 0, alignItems: 'center', justifyContent: 'center' },
  markerToggleDot: { borderWidth: 2, borderColor: tokens.colors.home.card, backgroundColor: tokens.colors.home.greenStrong },
  ageBubbleText: { ...tokens.typography.smallCaption, fontWeight: '700', color: tokens.colors.onPrimary },
  timelineBlock: { alignSelf: 'stretch', gap: tokens.spacing.xs / 2 },
  timelineTrackArea: { height: tokens.size.touchMin, justifyContent: 'center' },
  timelineTrack: { height: tokens.size.developmentAgeTrackThickness, marginHorizontal: tokens.size.touchMin / 2, borderRadius: tokens.radius.full, backgroundColor: tokens.colors.home.progressTrack, overflow: 'hidden' },
  timelineProgress: { height: '100%', borderRadius: tokens.radius.full, backgroundColor: tokens.colors.home.greenStrong },
  timelineMarker: { position: 'absolute', top: (tokens.size.touchMin - tokens.size.developmentAgeMarkerDiameter) / 2, width: tokens.size.developmentAgeMarkerDiameter, height: tokens.size.developmentAgeMarkerDiameter, borderRadius: tokens.radius.full, borderWidth: 2, borderColor: tokens.colors.home.card, backgroundColor: tokens.colors.home.greenStrong },
  phaseLegend: { alignSelf: 'stretch', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: tokens.spacing.md, rowGap: tokens.spacing.xs },
  phaseLegendGroup: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', flexShrink: 1, gap: tokens.spacing.xs },
  phaseLegendDot: { width: 8, height: 8, borderRadius: tokens.radius.full },
  puppyLegendDot: { backgroundColor: tokens.colors.category.walk.fg },
  adolescentLegendDot: { backgroundColor: tokens.colors.home.greenStrong },
  phaseLegendText: { ...tokens.typography.caption, color: tokens.colors.home.text, fontWeight: '700', flexShrink: 1 },
  phaseRange: { ...tokens.typography.smallCaption, color: tokens.colors.home.textMuted, flexShrink: 1 },
  unknownAgeText: { ...tokens.typography.caption, color: tokens.colors.home.textMuted },
  sectionTitle: { ...editorial.typography.compactCardTitle, color: editorial.colors.ink },
  phaseCard: { borderRadius: tokens.radius.lg, backgroundColor: tokens.colors.home.card },
  phaseToggle: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.md, paddingHorizontal: tokens.spacing.md, paddingVertical: tokens.spacing.sm },
  phaseToggleCopy: { flex: 1, gap: tokens.spacing.xs },
  phaseSummary: { ...tokens.typography.caption, color: tokens.colors.home.textMuted },
  phaseBody: { gap: tokens.spacing.sm },
  step: { minWidth: tokens.size.chipMd, minHeight: tokens.size.chipMd, borderRadius: tokens.radius.full, backgroundColor: tokens.colors.selectedSurface,
    alignItems: 'center', justifyContent: 'center' },
  stepNumber: { ...tokens.typography.label, color: tokens.colors.home.greenStrong },
  guideImage: { width: tokens.size.activityChoiceImage, height: tokens.size.activityChoiceImage, flexShrink: 0, overflow: 'hidden',
    borderRadius: tokens.radius.sm, backgroundColor: tokens.colors.destination.knowledge.surface },
  phaseContent: { gap: tokens.spacing.sm, paddingHorizontal: tokens.spacing.md, paddingBottom: tokens.spacing.md },
  contextChoices: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: tokens.spacing.xs },
  contextChoice: { minWidth: tokens.size.touchMin, minHeight: tokens.size.touchMin, alignItems: 'center', justifyContent: 'center', paddingHorizontal: tokens.spacing.sm, borderRadius: tokens.radius.full, borderWidth: tokens.size.stroke, borderColor: tokens.colors.border },
  contextSelected: { backgroundColor: tokens.colors.home.greenStrong, borderColor: tokens.colors.home.greenStrong },
  contextText: { ...tokens.typography.smallCaption, color: tokens.colors.home.text, fontWeight: '700', textAlign: 'center' },
  contextTextSelected: { color: tokens.colors.onPrimary },
  phaseTitle: { ...tokens.typography.label, color: tokens.colors.home.text },
  phaseRow: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm, paddingVertical: tokens.spacing.xs },
  phaseDivider: { height: tokens.size.stroke, marginLeft: tokens.size.chipMd + tokens.spacing.sm, backgroundColor: tokens.colors.border },
  phaseItem: { ...tokens.typography.caption, color: tokens.colors.home.text, flex: 1 },
  phaseEmpty: { ...tokens.typography.caption, color: tokens.colors.home.textMuted },
  guideSection: { gap: tokens.spacing.sm },
  guideList: { paddingHorizontal: tokens.spacing.md, borderRadius: tokens.radius.lg, backgroundColor: tokens.colors.home.card },
  guideDivider: { height: tokens.size.stroke, backgroundColor: tokens.colors.border },
  loadingGuides: { gap: tokens.spacing.sm },
  guideState: { gap: tokens.spacing.sm },
  guideRow: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm, paddingVertical: tokens.spacing.sm },
  guidePressed: { opacity: 0.72 },
  guideCopy: { flex: 1, gap: tokens.spacing.xs },
  guideReason: { ...tokens.typography.caption, color: tokens.colors.home.textMuted },
  guideTitle: { ...tokens.typography.label, color: tokens.colors.home.text },
});
