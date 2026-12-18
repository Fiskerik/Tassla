import { useMemo, useRef, useState } from 'react';
import { PanResponder, Platform, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { BottomSheet, Button } from '../../components/ui';
import { MotionPressable, ScreenTransition } from '../../components/ui/Motion';
import { tokens } from '../../theme/tokens';
import { formatInsightsDate, shiftLocalDateKey } from '../puppy-log/insights-model';
import { percentages, pollForDay, type PollRequest, type PollState } from './daily-poll';

export type PollConfig = { day: string; scope: string; request?: PollRequest; preview?: boolean };

export function DailyPoll({ day, request, preview }: PollConfig) {
  const [open, setOpen] = useState(false);
  const [previous, setPrevious] = useState(false);
  const [choice, setChoice] = useState<number | null>(null);
  const [state, setState] = useState<PollState | null>(null);
  const [status, setStatus] = useState<'idle' | 'reading' | 'sending' | 'uncertain' | 'error'>('idle');
  const pending = useRef(false);
  const current = state?.day ?? day;
  const today = pollForDay(current);
  const question = previous ? pollForDay(shiftLocalDateKey(current, -1)) : today;
  const heading = previous ? 'Gårdagens fråga' : 'Dagens fråga';
  const swipe = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
    onPanResponderRelease: (_, g) => {
      if (Math.abs(g.dx) >= 44 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5) setPrevious(g.dx > 0);
    },
  }), []);

  async function load(answer?: number) {
    if (!request || pending.current) return;
    pending.current = true;
    setStatus(answer === undefined ? 'reading' : 'sending');
    try {
      const next = await request(current, answer);
      if (next.day !== current || next.voted) setChoice(null);
      setState(next);
      setStatus('idle');
    } catch {
      setStatus(answer === undefined ? 'error' : 'uncertain');
    } finally {
      pending.current = false;
    }
  }

  return <>
    <MotionPressable testID="daily-poll" accessibilityRole="button"
      accessibilityLabel={'Dagens fråga. ' + today.title + '. Visa frågan och gårdagens resultat'}
      onPress={() => { setOpen(true); setPrevious(false); setChoice(null); void load(); }}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.row}>
        <Ionicons name="chatbubbles-outline" size={22} color={ink} />
        <Text style={styles.kicker}>Dagens fråga</Text>
        <Ionicons name="chevron-forward" size={20} color={ink} />
      </View>
      <Text style={styles.cardTitle}>{today.title}</Text>
    </MotionPressable>
    {open ? <BottomSheet visible title={heading} onRequestClose={() => setOpen(false)} scrollToTopKey={question.day}
      footer={request && !previous && state && !state.voted && (status === 'idle' || status === 'sending') ?
        <Button label="Rösta" accessibilityLabel="Rösta" disabled={choice === null}
          loading={status === 'sending'} onPress={() => { if (choice !== null) void load(choice); }} /> : null}>
      <View testID="poll-content" style={gestureStyle} {...swipe.panHandlers}>
        <View style={styles.tabs} accessibilityRole="tablist">
          {[true, false].map((yesterday) => {
            const selected = previous === yesterday;
            return <MotionPressable key={String(yesterday)} accessibilityRole="tab" accessibilityState={{ selected }}
              accessibilityLabel={yesterday ? 'Igår, visa resultat' : 'Idag, visa frågan'} onPress={() => setPrevious(yesterday)}
              style={({ pressed }) => [styles.tab, selected && styles.selected, pressed && styles.pressed]}>
              {yesterday ? <Ionicons name="chevron-back" size={16} color={selected ? tokens.colors.onPrimary : ink} /> : null}
              <Text style={[styles.tabLabel, selected && styles.activeText]}>{yesterday ? 'Igår' : 'Idag'}</Text>
              {!yesterday ? <Ionicons name="chevron-forward" size={16} color={selected ? tokens.colors.onPrimary : ink} /> : null}
            </MotionPressable>;
          })}
        </View>
        <ScreenTransition axis="x" transitionKey={question.day} direction={previous ? 'backward' : 'forward'}>
          <View style={styles.group}>
            <Text style={styles.meta}>{formatInsightsDate(question.day)}{preview ? ' · Testdata' : ''}</Text>
            <Text accessibilityRole="header" style={styles.title}>{question.title}</Text>
            {!request ? <Text style={styles.meta}>{previous ? 'Inga resultat har publicerats.' : 'Omröstningen är inte öppen.'}</Text>
              : status === 'reading' ? <Text style={styles.meta}>Hämtar frågan …</Text>
              : status === 'error' || status === 'uncertain' ? <View style={styles.group}>
                <Text accessibilityLiveRegion="polite" style={styles.meta}>{status === 'uncertain'
                  ? 'Vi vet inte om din röst kom fram. Kontrollera innan du röstar igen.' : 'Kunde inte hämta omröstningen.'}</Text>
                <Button variant="secondary" label="Kontrollera" accessibilityLabel="Kontrollera omröstningen" onPress={() => void load()} />
              </View> : previous ? <Results counts={state?.results ?? null} options={question.options} />
              : state?.voted ? <View style={styles.confirmation}>
                <Ionicons name="checkmark-circle" size={24} color={tokens.colors.primary} />
                <Text accessibilityLiveRegion="polite" style={styles.optionText}>Din röst är räknad. Vi rensar röstspärren efter svensk midnatt. Resultatet visas i morgon vid minst fem svar.</Text>
              </View> : <>
                <View accessibilityRole="radiogroup" style={styles.answers}>
                  {question.options.map((option, i) => <MotionPressable key={option} accessibilityRole="radio"
                    accessibilityState={{ checked: choice === i, disabled: status === 'sending' }} accessibilityLabel={option}
                    disabled={status === 'sending'} onPress={() => setChoice(i)}
                    style={({ pressed }) => [styles.option, choice === i && styles.chosen, pressed && styles.pressed]}>
                    <Ionicons name={choice === i ? 'radio-button-on' : 'radio-button-off'} size={21} color={ink} />
                    <Text style={styles.optionText}>{option}</Text>
                  </MotionPressable>)}
                </View>
                <Text style={styles.notice}>En frivillig röst per konto och dag. Vi räknar svaret separat. Din röst kan inte ändras.</Text>
              </>}
          </View>
        </ScreenTransition>
      </View>
    </BottomSheet> : null}
  </>;
}

function Results({ counts, options }: { counts: number[] | null; options: string[] }) {
  const shares = percentages(counts ?? []);
  if (!counts || !shares.length) return <Text style={styles.meta}>För få svar för att visa ett resultat. Minst fem behövs.</Text>;
  return <View style={styles.group} testID="poll-results">
    <Text style={styles.meta}>Så svarade deltagarna · {counts.reduce((sum, n) => sum + n, 0)} svar</Text>
    {options.map((option, i) => <View key={option} accessible accessibilityLabel={option + ', ' + shares[i] + ' procent'}>
      <View style={styles.row}>
        <Text style={styles.optionText}>{option}</Text>
        <Text style={styles.cardTitle}>{shares[i]} %</Text>
      </View>
      <View style={styles.track}><View style={[styles.fill, { width: `${shares[i]}%` }]} /></View>
    </View>)}
    <Text style={styles.meta}>Omröstningen är avslutad. Svaren speglar deltagarnas erfarenheter.</Text>
  </View>;
}

const ink = tokens.colors.category.sleep.fg;
const lavender = tokens.colors.destination.knowledge.surface;
const styles = StyleSheet.create({
  group: { gap: tokens.spacing.sm },
  answers: { gap: tokens.spacing.sm },
  card: { padding: tokens.layout.cardPadding, gap: tokens.spacing.sm, backgroundColor: lavender, borderRadius: tokens.radius.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm },
  kicker: { ...tokens.typography.caption, color: ink, textTransform: 'uppercase', fontWeight: '700', letterSpacing: 0.6, flex: 1 },
  cardTitle: { ...tokens.typography.label, color: ink },
  title: { ...tokens.typography.heading, color: tokens.colors.textPrimary },
  notice: { ...tokens.typography.smallCaption, color: tokens.colors.textSecondary },
  meta: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  tabs: { flexDirection: 'row', backgroundColor: lavender, borderRadius: tokens.radius.full, padding: 3 },
  tab: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: tokens.spacing.xs, minHeight: tokens.size.touchMin, borderRadius: tokens.radius.full },
  tabLabel: { ...tokens.typography.label, color: ink },
  selected: { backgroundColor: ink },
  activeText: { color: tokens.colors.onPrimary },
  pressed: { opacity: 0.68 },
  option: { flexDirection: 'row', alignItems: 'center', padding: tokens.spacing.md, gap: tokens.spacing.sm, minHeight: tokens.size.touchMin, borderWidth: 1, borderColor: tokens.colors.border, borderRadius: tokens.radius.md },
  optionText: { ...tokens.typography.label, color: tokens.colors.textPrimary, flex: 1 },
  chosen: { borderColor: ink, backgroundColor: lavender },
  confirmation: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm, padding: tokens.spacing.md, backgroundColor: tokens.colors.successSurface, borderRadius: tokens.radius.md },
  track: { height: 8, marginTop: tokens.spacing.xs, backgroundColor: lavender, borderRadius: tokens.radius.full },
  fill: { backgroundColor: ink, height: '100%', borderRadius: tokens.radius.full },
});

// Keep vertical browser scrolling while reserving horizontal drags for the question.
const gestureStyle = Platform.OS === 'web' ? { ...styles.group, touchAction: 'pan-y' } : styles.group;
