import { WeeklyTrainingSuggestion } from '../training/WeeklyTrainingSuggestion';
import type { WeeklyTrainingPlan } from '../training/weekly-training';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { OwnedDog } from '../../data/app-data';
import type { PublishedTrainingProgram } from '../../data/workspace-data';
import { AppBar } from '../../components/ui/AppBar';
import { PrimaryButton, QuietButton } from '../../components/AppPrimitives';
import { tokens } from '../../theme/tokens';
import { dayFocus, journeyWeekDetail } from './journey-week-detail';
import { mondayOf, type JourneyHistory } from './journey-week';
import { homeAgeInWeeks } from './home-today';
import { weekTheme } from './weekly-journey';
import { smartInsight } from '../puppy-log/smart-insights';

const checkIns = [
  ['Härligt', 'Vilken stund vill du minnas? Spara ett minne längre ned om du vill.'],
  ['Intensivt', 'En sak i taget räcker. Vad kan vänta till i morgon?'],
  ['Tungt', 'Det kan vara mycket att få ihop. Finns det någon som kan dela en vardagssyssla med dig idag?'],
];

export function JourneyWeekScreen({ dog, today, history, programs, onBack, onOpenInsights, onOpenDevelopment,
  onOpenTraining, trainingPlan, memories }: {
  dog: OwnedDog; today: string; history: JourneyHistory; programs: readonly PublishedTrainingProgram[];
  onBack: () => void; onOpenInsights: () => void; onOpenDevelopment: () => void;
  trainingPlan?: WeeklyTrainingPlan | null;
  onOpenTraining: (programId?: string, stepId?: string) => void; memories?: ReactNode;
}) {
  const [mood, setMood] = useState<number | null>(null);
  const focus = dayFocus(dog, today);
  const theme = weekTheme(homeAgeInWeeks(dog.birth_date, today), Boolean(focus.arrival));
  const [openedAt] = useState(() => Date.now());
  const week = journeyWeekDetail(dog.id, today, history, programs, openedAt);
  const startDate = mondayOf(today);
  const input = {
    events: history.events ?? [], dogId: dog.id, startDate, asOf: new Date(openedAt).toISOString(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    periodLoaded: history.dogId === dog.id && week.logCount != null,
  };
  const insight = smartInsight({ ...input, chart: 'potty' }) ?? smartInsight({ ...input, chart: 'sleep' });
  return <>
    <AppBar mode="Back" title="Vår vecka" onAction={onBack} />
    <View style={[s.card, s.focus]}>
      <Text style={s.label}>{[dog.name, focus.stage, focus.age].filter(Boolean).join(' · ')}</Text>
      {focus.arrival && <Text style={s.body}>{focus.arrival}</Text>}
      <Text accessibilityRole="header" style={s.heading}>{focus.title}</Text>
      <Text style={s.body}>{focus.prompt}</Text>
      {theme && <>
        <Text style={s.label}>{theme.title}</Text>
        <Text style={s.body}>{theme.action}</Text>
      </>}
      <QuietButton title="Se utvecklingen" onPress={onOpenDevelopment} />
      {trainingPlan && <WeeklyTrainingSuggestion plan={trainingPlan} onOpen={onOpenTraining} />}
    </View>
    <View style={s.card}>
      <Text style={s.caption}>{week.period}</Text>
      <Text accessibilityRole="header" style={s.heading}>Veckan hittills</Text>
      <Text style={s.body}>{week.logCount == null ? 'Hela veckans logg är inte tillgänglig ännu.'
        : !week.logCount ? 'Inga loggningar ännu den här veckan.'
        : week.logCount + (week.logCount === 1 ? ' händelse' : ' händelser') + ' under ' + week.loggedDays + (week.loggedDays === 1 ? ' dag.' : ' dagar.')}</Text>
      {week.walkHighlight ? <Text style={s.body}>{week.walkHighlight}</Text> : null}
      {week.comparison && <Text style={s.caption}>{week.comparison.period} registrerade ni {week.comparison.current} promenader.
        Samma dagar förra veckan registrerade ni {week.comparison.previous}.</Text>}
      {week.trainingSummary ? <Text style={s.body}>{week.trainingSummary}</Text> : null}
      {week.training && <Text style={s.label}>{week.training.kind === 'milestone' ? 'Delmål' : 'Träningspass'} · {week.training.label} · {week.training.date}</Text>}
      {insight && <View style={[s.card, s.focus]}>
        <Text style={s.caption}>Smarta insikter</Text>
        <Text style={s.label}>{insight.title}</Text>
        <Text style={s.body}>{insight.summary}</Text>
      </View>}
      <PrimaryButton title="Öppna veckans insikter" onPress={onOpenInsights} />
      {!trainingPlan && <QuietButton title="Gå till träningen" onPress={() => onOpenTraining()} />}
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
    {memories}
  </>;
}

const s = StyleSheet.create({
  heading: { ...tokens.typography.heading, color: tokens.colors.textPrimary },
  body: { ...tokens.typography.body, color: tokens.colors.textPrimary },
  caption: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  label: { ...tokens.typography.label, color: tokens.colors.primary },
  card: { marginTop: tokens.spacing.md, padding: tokens.spacing.lg, borderRadius: tokens.radius.lg, backgroundColor: tokens.colors.surface, gap: tokens.spacing.sm },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingHorizontal: 10, borderWidth: 1, borderColor: tokens.colors.border, borderRadius: tokens.radius.full, justifyContent: 'center', minHeight: 44 },
  focus: { backgroundColor: tokens.colors.selectedSurface },
});
