import { useRef, useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { MotionPressable } from '../../components/ui/Motion';
import { PrimaryButton } from '../../components/AppPrimitives';
import { tokens } from '../../theme/tokens';
import { shareText, type ShareKey, type ShareSection } from './weekly-report';

type Props = {
  name: string;
  period: string;
  sections: readonly ShareSection[];
  onClose: () => void;
  share?: (message: string) => Promise<{ action: string }>;
};

function nativeShare(message: string) {
  return Share.share({ message });
}

export function ReportShare({ name, period, sections, share = nativeShare, onClose }: Props) {
  const [selected, setSelected] = useState<ShareKey[]>([]);
  const [includeName, setIncludeName] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const lock = useRef(false);
  const message = shareText(period, sections, selected, includeName ? name : undefined);

  async function send() {
    if (!message || lock.current) return;
    lock.current = true;
    setBusy(true);
    setError(false);
    try {
      const result = await share(message);
      if (result.action === Share.sharedAction) onClose();
    } catch {
      setError(true);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function option(label: string, id: string, checked: boolean, toggle: () => void) {
    return <MotionPressable key={id} testID={'share-option-' + id} accessibilityRole="checkbox" accessibilityLabel={label}
      accessibilityState={{ checked, disabled: busy }} disabled={busy} onPress={() => { setError(false); toggle(); }}
      style={({ pressed }) => [s.option, pressed && s.pressed]}>
      <Text style={s.optionText}>{label}</Text>
      <Ionicons name={checked ? 'checkmark-circle' : 'ellipse-outline'} size={tokens.size.iconMd}
        color={checked ? tokens.colors.primary : tokens.colors.textSecondary} accessibilityElementsHidden />
    </MotionPressable>;
  }

  return <View style={s.card} testID="report-share">
    <Text style={s.heading} accessibilityRole="header">Vad vill du dela?</Text>
    <Text style={s.body}>Välj delar av rapporten. Du väljer mottagare, till exempel familjen eller uppfödaren, i nästa steg.</Text>
    <View>{sections.map(({ key, label }) => option(label, key, selected.includes(key), () =>
      setSelected(keys => keys.includes(key) ? keys.filter(value => value !== key) : [...keys, key])))}
      {option('Visa hundens namn', 'name', includeName, () => setIncludeName(value => !value))}
    </View>
    <Text style={s.label}>Förhandsvisning</Text>
    <View style={s.preview}>
      <Text style={s.body} testID="report-share-preview" accessibilityLiveRegion="polite">
        {message || 'Välj minst en del för att se texten här.'}
      </Text>
    </View>
    <Text style={s.hint}>Bara texten ovan delas. Anteckningar, bilder och personliga svar stannar i appen.</Text>
    {error && <Text style={s.body} accessibilityRole="alert">Det gick inte att öppna delningen. Försök igen.</Text>}
    <PrimaryButton title={busy ? 'Öppnar …' : 'Välj mottagare'} disabled={!message || busy} onPress={() => { void send(); }} />
  </View>;
}

const s = StyleSheet.create({
  card: { backgroundColor: tokens.colors.surface, borderRadius: tokens.radius.lg, padding: tokens.layout.cardPadding, gap: tokens.spacing.sm },
  heading: { ...tokens.typography.heading, color: tokens.colors.textPrimary },
  body: { ...tokens.typography.body, color: tokens.colors.textPrimary },
  label: { ...tokens.typography.label, color: tokens.colors.primary },
  option: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm,
    paddingVertical: tokens.spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: tokens.colors.border },
  optionText: { ...tokens.typography.body, color: tokens.colors.textPrimary, flex: 1 },
  preview: { padding: tokens.spacing.md, borderRadius: tokens.radius.md, backgroundColor: tokens.colors.selectedSurface },
  hint: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  pressed: { opacity: 0.7 },
});
