import { useMemo, useState } from 'react';
import { Alert, Linking, PanResponder, Platform, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { HorizontalGestureRegion } from '../../components/ui/MainSwipeNavigation';
import { ContentSources } from './ContentSources';
import { MotionPressable, ScreenTransition } from '../../components/ui/Motion';
import { tokens } from '../../theme/tokens';
import { formatInsightsDate, shiftLocalDateKey } from '../puppy-log/insights-model';
import { triviaForDay } from './daily-trivia';

export function DailyTrivia({ day }: { day: string }) {
  const [open, setOpen] = useState(false);
  const [previous, setPrevious] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const date = previous ? shiftLocalDateKey(day, -1) : day;
  const question = triviaForDay(date);
  const choice = answers[date];
  const answered = choice !== undefined;
  const heading = previous ? 'Gårdagens fråga' : 'Dagens fråga';
  const swipe = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
    onPanResponderRelease: (_, g) => {
      if (Math.abs(g.dx) >= 44 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5) setPrevious(g.dx > 0);
    },
  }), []);

  return <View style={styles.card} testID="trivia-card">
    <MotionPressable testID="daily-trivia" accessibilityRole="button" accessibilityState={{ expanded: open }} aria-expanded={open}
      accessibilityLabel={heading + '. ' + question.title}
      accessibilityHint={open ? 'Fäll ihop frågan' : 'Visa tre svarsalternativ'}
      onPress={() => { setOpen(!open); setPrevious(false); }} style={({ pressed }) => [styles.header, pressed && styles.pressed]}>
      <View style={styles.row}>
        <Ionicons name="chatbubbles-outline" size={22} color={ink} />
        <Text style={styles.kicker}>{heading}</Text>
        {open ? <Text style={styles.meta}>{formatInsightsDate(date)}</Text> : null}
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={20} color={ink} />
      </View>
      <Text style={styles.cardTitle}>{question.title}</Text>
    </MotionPressable>
    {open ? <HorizontalGestureRegion>
      <View testID="trivia-content" style={gestureStyle} {...swipe.panHandlers}>
        <View style={styles.tabs} accessibilityRole="tablist">
          {[true, false].map((yesterday) => {
            const selected = previous === yesterday;
            return <MotionPressable key={String(yesterday)} accessibilityRole="tab" accessibilityState={{ selected }}
              accessibilityLabel={yesterday ? 'Igår, visa frågan' : 'Idag, visa frågan'} onPress={() => setPrevious(yesterday)}
              style={({ pressed }) => [styles.tab, selected && styles.selected, pressed && styles.pressed]}>
              {yesterday ? <Ionicons name="chevron-back" size={16} color={selected ? tokens.colors.onPrimary : ink} /> : null}
              <Text style={[styles.tabLabel, selected && styles.activeText]}>{yesterday ? 'Igår' : 'Idag'}</Text>
              {!yesterday ? <Ionicons name="chevron-forward" size={16} color={selected ? tokens.colors.onPrimary : ink} /> : null}
            </MotionPressable>;
          })}
        </View>
        <ScreenTransition axis="x" transitionKey={date} direction={previous ? 'backward' : 'forward'}>
          <View style={styles.group}>
            <View accessibilityRole="radiogroup" accessibilityLabel={question.title} style={styles.group}>
              {question.options.map((option, i) => {
                const chosen = choice === i;
                const correct = answered && question.correct === i;
                const status = correct ? 'Rätt svar' : chosen ? 'Fel svar' : '';
                return <MotionPressable key={option} accessibilityRole="radio" disabled={answered}
                  accessibilityState={{ checked: chosen, disabled: answered }}
                  accessibilityLabel={[option, chosen && 'Ditt svar', status].filter(Boolean).join('. ')}
                  accessibilityHint={answered ? undefined : 'Välj och visa rätt svar'}
                  onPress={() => setAnswers(current => ({ ...current, [date]: current[date] ?? i }))}
                  style={({ pressed }) => [styles.option, chosen && styles.chosen, correct && styles.correct, pressed && styles.pressed]}>
                  <Ionicons name={correct ? 'checkmark-circle' : chosen ? 'close-circle' : 'ellipse-outline'}
                    size={21} color={correct ? tokens.colors.primary : ink} accessibilityElementsHidden />
                  <Text style={styles.optionText}>{option}</Text>
                </MotionPressable>;
              })}
            </View>
            {answered && <View testID="trivia-result">
              <View accessible accessibilityLiveRegion="polite" style={styles.explanation}>
                <Text style={styles.cardTitle}>{choice === question.correct ? 'Rätt!' : question.options[question.correct] + ' är rätt svar.'}</Text>
                <Text style={styles.reason}>{question.explanation}</Text>
              </View>
              <ContentSources key={date} sources={[question.source]} onOpenSource={url => {
                void Linking.openURL(url).catch(() => Alert.alert('Källan kunde inte öppnas', 'Försök igen senare.'));
              }} />
            </View>}
          </View>
        </ScreenTransition>
      </View>
    </HorizontalGestureRegion> : null}
  </View>;
}

const ink = tokens.colors.category.sleep.fg;
const lavender = tokens.colors.destination.knowledge.surface;
const styles = StyleSheet.create({
  group: { gap: tokens.spacing.sm },
  card: { borderRadius: tokens.radius.lg, overflow: 'hidden', backgroundColor: tokens.colors.surface },
  header: { padding: tokens.layout.cardPadding, gap: tokens.spacing.sm, backgroundColor: lavender },
  body: { padding: tokens.layout.cardPadding, gap: tokens.spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm },
  kicker: { ...tokens.typography.caption, color: ink, textTransform: 'uppercase', fontWeight: '700', letterSpacing: 0.6, flex: 1 },
  cardTitle: { ...tokens.typography.label, color: ink },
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
  correct: { borderColor: tokens.colors.primary, backgroundColor: tokens.colors.successSurface },
  explanation: { gap: tokens.spacing.xs, paddingTop: tokens.spacing.sm },
  reason: { ...tokens.typography.body, color: tokens.colors.textPrimary },
});

// Keep vertical browser scrolling while reserving horizontal drags for the question.
const gestureStyle = Platform.OS === 'web' ? { ...styles.body, touchAction: 'pan-y' } : styles.body;
