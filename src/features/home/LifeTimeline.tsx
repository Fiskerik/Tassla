import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { KnowledgeImage } from '../knowledge/KnowledgeImage';
import { MotionPressable, ScreenTransition } from '../../components/ui/Motion';
import { tokens } from '../../theme/tokens';
import { ageInWeeks } from '../onboarding/dog';
import { ageWeek } from './journey-week';
import { formatInsightsDate } from '../puppy-log/insights-model';
import { WeeklyTrainingSuggestion } from '../training/WeeklyTrainingSuggestion';
import type { WeeklyTrainingPlan } from '../training/weekly-training';
import { lifeTimeline, timelinePage } from './life-timeline';
import type { AlbumView } from './MemoryAlbum';

export type TimelineProps = Omit<Parameters<typeof lifeTimeline>[0], 'memories' | 'now'> & {
  dogName: string;
  album: AlbumView;
  plan?: WeeklyTrainingPlan | null;
  onOpen?: (programId: string, stepId?: string) => void;
};
type Moment = ReturnType<typeof lifeTimeline>['moments'][number];

const { colors: c, typography: t, radius: r, size } = tokens;
const markers = {
  memory: { icon: 'heart', label: 'Minne', tone: c.category.sleep },
  birthday: { icon: 'gift-outline', label: 'Märkedag', tone: c.category.walk },
  stage: { icon: 'paw', label: 'Ny fas', tone: c.category.water },
  goal: { icon: 'school-outline', label: 'Delmål', tone: c.category.training },
  arrival: { icon: 'home-outline', label: 'Hemkomst', tone: c.category.walk },
} as const;

function MomentCard({ item, album, last, name }: { name: string; item: Moment; album: AlbumView; last: boolean }) {
  const [options, setOptions] = useState(false);
  const description = formatInsightsDate(item.date, true) + ', ' + item.title.slice(0, 45);
  const { tone, icon, label } = markers[item.kind];
  return <View style={s.row}>
    <View style={s.track} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {!last && <View style={s.line} />}
      <View style={[s.dot, { backgroundColor: tone.bg }]}><Ionicons name={icon} color={tone.fg} size={19} /></View>
    </View>
    <View style={s.card}>
      <View style={s.meta}>
        <Text style={[s.tag, { color: tone.fg }]}>{label}</Text>
        <Text style={s.caption}>{formatInsightsDate(item.date, true)}</Text>
        {item.memory && <MotionPressable accessibilityRole="button"
          accessibilityLabel={'Alternativ för minne från ' + description}
          accessibilityState={{ expanded: options }} aria-expanded={options}
          onPress={() => setOptions(!options)} style={({ pressed }) => [s.options, pressed && s.pressed]}>
          <Ionicons name="ellipsis-horizontal" size={20} color={c.textSecondary} accessibilityElementsHidden />
        </MotionPressable>}
      </View>
      {item.memory?.photo && album.picture(item.memory.photo)}
      <Text style={item.memory ? s.body : s.title}>{item.key === 'age:0' ? name + ' föddes' : item.title}</Text>
      {item.detail && <Text style={s.caption}>{item.detail}</Text>}
      {item.memory && options && <MotionPressable accessibilityRole="button" disabled={album.busy}
        accessibilityState={{ disabled: album.busy }} accessibilityLabel={'Ta bort minne från ' + description}
        onPress={() => item.memory && album.remove(item.memory.id)}
        style={({ pressed }) => [s.remove, (pressed || album.busy) && s.pressed]}>
        <Ionicons name="trash-outline" size={16} color={c.textSecondary} accessibilityElementsHidden />
        <Text style={s.caption}>Ta bort</Text>
      </MotionPressable>}
    </View>
  </View>;
}

export function LifeTimeline({ album, dogName, plan, onOpen, ...input }: TimelineProps) {
  const { age, ahead, moments, waiting } = lifeTimeline({ ...input, memories: album.rows });
  const [expanded, setExpanded] = useState(false);
  const [limit, setLimit] = useState(8);
  const stage = waiting ? 'Inför hemkomsten' : age?.stage === 'VALP' ? 'Valptiden'
    : age?.stage === 'UNGHUND' ? 'Unghundstiden' : age ? 'Vuxenlivet' : 'Er resa';
  const image = !waiting && !age ? require('../../../assets/images/library-journal.jpg')
    : waiting ? require('../../../assets/images/library-window.jpg')
    : age?.stage === 'VALP' ? require('../../../assets/images/knowledge-card-puppy-cocker-coast.jpg')
    : age?.stage === 'UNGHUND' ? require('../../../assets/images/training-hero-shiba-park.jpg')
    : require('../../../assets/images/dog-welcome.jpg');
  const anniversary = moments.find(item => item.date === input.today && item.kind === 'birthday');
  const question = waiting ? 'Vad ser du mest fram emot när ' + dogName + ' kommer hem?'
    : anniversary ? 'Hur firar ni ' + dogName + ' idag?' : (age && input.birthDate
      ? ageWeek(input.birthDate, ageInWeeks(input.birthDate, input.today)).prompt
      : 'Vilken stund med ' + dogName + ' vill du minnas?');
  const next = ahead[0];
  const { visible, fetchOlder, hasNext } = timelinePage(moments, limit, album.more);
  return <View style={s.page} testID="life-timeline">
    <View style={s.hero}>
      <View style={s.cover}>
        <KnowledgeImage source={image} focus={{ x: 0.5, y: waiting ? 0.4 : age?.stage === 'VALP' ? 0.28
          : age?.stage === 'UNGHUND' ? 0.445 : 0.36, zoom: 1, aspectRatio: !waiting && age?.stage === 'UNGHUND' ? 2 / 3 : 1.5 }} />
        <View style={s.badge}>
          <Ionicons name="paw" size={16} color={c.primary} accessibilityElementsHidden />
          <Text style={s.badgeText}>{anniversary ? anniversary.title + ' idag!' : age?.label ?? 'Just nu'}</Text>
        </View>
      </View>
      <View style={s.summary}>
        <Text accessibilityRole="header" style={s.head}>{stage}</Text>
        {next && <MotionPressable accessibilityRole="button" testID="life-ahead"
          accessibilityLabel={'Kommande datum, ' + next.title + ', ' + formatInsightsDate(next.date, true)}
          accessibilityState={{ expanded }} aria-expanded={expanded} onPress={() => setExpanded(!expanded)}
          style={({ pressed }) => [s.toggle, pressed && s.pressed]}>
          <Text style={s.action}>{expanded ? 'Kommande datum' : next.title + ' · ' + formatInsightsDate(next.date, true)}</Text>
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={c.primary} accessibilityElementsHidden />
        </MotionPressable>}
        <ScreenTransition transitionKey={String(expanded)} distance={6} testID="life-ahead-content">
          {expanded && ahead.map(event => <View style={s.upcoming} key={event.key}>
            <Ionicons name={markers[event.kind].icon} size={20} color={c.warning} accessibilityElementsHidden />
            <View style={s.flex}>
              <Text style={s.caption}>{formatInsightsDate(event.date, true)}</Text>
              <Text style={s.title}>{event.title}</Text>
              {event.detail && <Text style={s.caption}>{event.detail}</Text>}
            </View>
          </View>)}
        </ScreenTransition>
      </View>
    </View>
    {plan && onOpen && !waiting && <View style={s.training}>
      <WeeklyTrainingSuggestion plan={plan} onOpen={onOpen} hideReason />
    </View>}
    <View style={s.meta}>
      <Text accessibilityRole="header" style={s.heading}>Era stunder</Text>
      <View style={s.private}><Ionicons name="lock-closed-outline" size={16} color={c.textSecondary} accessibilityElementsHidden />
        <Text style={s.caption}>Privata minnen</Text></View>
    </View>
    <View style={s.form}>
      {album.editing && <Text style={s.title}>{question}</Text>}
      {album.composer}
    </View>
    {!album.error && !album.editing && !album.rows.length && <Text style={s.caption}>{album.busy ? 'Hämtar minnen…'
      : 'Spara några ord från dagen. Du kan också lägga till ett foto.'}</Text>}
    {!input.history.training && <Text style={s.caption}>Delmål visas när träningshistoriken är tillgänglig.</Text>}
    <View testID="life-history">
      {visible.map((item, index) => <MomentCard name={dogName} key={item.key} item={item} album={album} last={index === visible.length - 1} />)}
      {album.pagingError && <Text accessibilityLiveRegion="polite" style={s.caption}>{album.error}</Text>}
      {hasNext && <MotionPressable accessibilityRole="button" disabled={album.busy}
        accessibilityLabel={album.pagingError ? 'Försök igen' : 'Visa äldre händelser'}
        accessibilityState={{ disabled: album.busy }} onPress={() => {
          if (fetchOlder) album.loadMore();
          setLimit(visible.length + 8);
        }} style={({ pressed }) => [s.toggle, (pressed || album.busy) && s.pressed]}>
        <Text style={s.action}>{album.busy ? 'Hämtar…' : album.pagingError ? 'Försök igen' : 'Visa äldre händelser'}</Text>
        <Ionicons name="chevron-down" size={18} color={c.primary} accessibilityElementsHidden />
      </MotionPressable>}
    </View>
  </View>;
}

const s = StyleSheet.create({
  page: { gap: 12 },
  form: { gap: 8 },
  hero: { borderRadius: r.lg, overflow: 'hidden', backgroundColor: c.surface },
  cover: { overflow: 'hidden', aspectRatio: 2.2, justifyContent: 'flex-end', alignItems: 'flex-start', padding: 12 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: c.surface, paddingVertical: 6, paddingHorizontal: 12, borderRadius: r.full },
  badgeText: { ...t.label, color: c.primary, flexShrink: 1 },
  summary: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6 },
  head: { ...t.title, color: c.textPrimary },
  heading: { ...t.heading, color: c.textPrimary, flexShrink: 1 },
  toggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, minHeight: size.touchMin },
  action: { ...t.label, color: c.primary, flexShrink: 1 },
  pressed: { opacity: 0.65 },
  upcoming: { flexDirection: 'row', borderTopWidth: 1, borderColor: c.border, gap: 12, paddingVertical: 12, alignItems: 'center' },
  flex: { flex: 1 },
  training: { backgroundColor: c.selectedSurface, paddingHorizontal: 16, borderRadius: r.lg },
  private: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6, alignItems: 'center' },
  row: { flexDirection: 'row', gap: 10 },
  track: { width: 36, alignItems: 'center' },
  line: { position: 'absolute', top: 34, bottom: 0, width: 2, backgroundColor: c.border },
  dot: { width: 36, height: 36, borderRadius: r.full, justifyContent: 'center', alignItems: 'center' },
  card: { flex: 1, backgroundColor: c.surface, padding: 14, gap: 6, marginBottom: 12, borderRadius: r.lg },
  caption: { ...t.caption, color: c.textSecondary },
  tag: { ...t.caption, fontWeight: '700' },
  title: { ...t.label, color: c.textPrimary },
  body: { ...t.body, color: c.textPrimary },
  options: { width: size.touchMin, height: size.touchMin, marginVertical: -10, marginRight: -10, alignItems: 'center', justifyContent: 'center' },
  remove: { alignSelf: 'flex-end', flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: size.touchMin, marginBottom: -8 },
});
