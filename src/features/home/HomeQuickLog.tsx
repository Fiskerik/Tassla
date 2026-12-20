import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button, QuickLogTile } from '../../components/ui';
import { TasslaIcon } from '../../components/ui/TasslaIcon';
import { tokens } from '../../theme/tokens';
import type { QuickLogMutationView } from '../puppy-log/LogScreen';
import { decideQuickLogPress, hasRecentCategoryLog, LOG_EVENT_LABELS, type LogEvent, type LogEventType } from '../puppy-log/log-model';

export type HomeLogActions = {
  onAdd: (type: LogEventType) => boolean;
  onUndo: (id: string) => void;
  onCancel: () => void;
  onRetry: () => void;
  busy: boolean;
  mutation?: QuickLogMutationView | null;
};

export function HomeQuickLog({ actions, events, ready, onMore }: {
  actions: HomeLogActions; events: readonly LogEvent[]; ready: boolean; onMore: () => void;
}) {
  const { busy, mutation } = actions;
  const [duplicate, setDuplicate] = useState<LogEventType | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [rejected, setRejected] = useState(false);
  const lastSubmitAt = useRef<number | null>(null);
  const blocked = !ready || busy || Boolean(mutation && mutation.status !== 'saved');
  function handleAdd(type: LogEventType, timestamp: number, force = false) {
    const decision = decideQuickLogPress({ blocked, force, timestamp, lastSubmitAt: lastSubmitAt.current,
      recentDuplicate: hasRecentCategoryLog(events, type, timestamp) });
    if (decision === 'blocked') return;
    if (decision === 'confirm-duplicate') {
      setDuplicate(type);
      return;
    }
    lastSubmitAt.current = timestamp;
    setDuplicate(null);
    const accepted = actions.onAdd(type);
    setRejected(!accepted);
    setSubmitted(accepted);
  }

  const retryLabel = mutation?.status === 'unsure' ? 'Kontrollera' : 'Försök igen';
  const unresolved = mutation?.status === 'failed' || mutation?.status === 'unsure';
  const saved = submitted && mutation?.status === 'saved';
  const message = duplicate ? LOG_EVENT_LABELS[duplicate] + ' loggades nyss. Logga en gång till?'
    : mutation?.status === 'pending' ? 'Sparar ändringen …'
    : mutation?.status === 'unsure' ? 'Det är oklart om ändringen sparades. Kontrollera innan du loggar igen.'
    : mutation?.status === 'failed' ? 'Ändringen kunde inte sparas.'
    : rejected ? 'Kunde inte börja spara. Öppna Logg och försök igen.'
    : saved ? mutation.kind === 'undo' ? 'Loggningen är ångrad.' : LOG_EVENT_LABELS[mutation.type] + ' har loggats.'
    : !ready ? 'Snabbvalen blir tillgängliga när loggen har hämtats.' : null;

  return <View style={styles.group} testID="home-quick-log">
    <Text accessibilityRole="header" style={styles.title}>Snabblogga</Text>
    <View style={styles.row}>
      {(['pee', 'poop', 'food'] as const).map((type) =>
        <QuickLogTile key={type} variant="rev02-log" compact iconAbove category={type}
          label={LOG_EVENT_LABELS[type]} accessibilityLabel={'Logga ' + LOG_EVENT_LABELS[type].toLowerCase()}
          disabled={blocked || Boolean(duplicate)} onPress={() => handleAdd(type, Date.now())} />)}
      <QuickLogTile variant="rev02-log" compact iconAbove label="Fler" accessibilityLabel="Öppna Logg för fler val"
        icon={<TasslaIcon name="more" size={tokens.size.iconMd} />} onPress={onMore} />
    </View>
    {message ? <View style={styles.feedback}>
      <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text>
      {duplicate ? <View style={styles.row}>
        <Button variant="tertiary" label="Avbryt" accessibilityLabel="Avbryt" onPress={() => setDuplicate(null)} />
        <Button variant="secondary" label="Logga igen" accessibilityLabel="Logga igen" disabled={blocked} onPress={() => handleAdd(duplicate, Date.now(), true)} />
      </View> : unresolved ? <View style={styles.row}>
        {mutation.status === 'failed' ? <Button variant="tertiary" label="Avbryt" accessibilityLabel="Avbryt" onPress={actions.onCancel} /> : null}
        <Button variant="secondary" label={retryLabel} accessibilityLabel={retryLabel} onPress={actions.onRetry} />
      </View> : saved && mutation.kind === 'add' ?
        <Button variant="tertiary" label="Ångra" accessibilityLabel="Ångra" onPress={() => actions.onUndo(mutation.id)} /> : null}
    </View> : null}
  </View>;
}

const styles = StyleSheet.create({
  group: { gap: tokens.spacing.md },
  title: { ...tokens.typography.heading, color: tokens.colors.textPrimary },
  row: { flexDirection: 'row', gap: tokens.spacing.sm, justifyContent: 'center', flexWrap: 'wrap' },
  feedback: { padding: tokens.spacing.sm, alignItems: 'center', borderRadius: tokens.radius.md, backgroundColor: tokens.colors.surface },
  message: { ...tokens.typography.body, textAlign: 'center', color: tokens.colors.textPrimary },
});
