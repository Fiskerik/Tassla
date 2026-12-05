import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { InfoModal, MessageCard, TimePickerField } from '../../components/AppPrimitives';
import { SupportScreenHeader } from '../../components/ui';
import { Button } from '../../components/ui/Button';
import { Toast } from '../../components/ui/Toast';
import { MotionPressable } from '../../components/ui/Motion';
import { tokens } from '../../theme/tokens';
import type { NotificationPreferences } from '../../notifications/notification-model';
import { nextPhaseFireTime } from '../../notifications/notification-model';

export function NotificationSettingsScreen({
  onBack, preferences, saved, busy, statusMessage, statusError, permissionState, onSave, onRequestPermission, birthDate,
}: {
  onBack: () => void;
  preferences: NotificationPreferences;
  saved: boolean;
  busy: boolean;
  statusMessage: string;
  statusError: boolean;
  permissionState: 'unknown' | 'granted' | 'denied';
  onSave: (preferences: NotificationPreferences) => Promise<boolean>;
  onRequestPermission: () => Promise<'granted' | 'denied' | 'unknown'>;
  birthDate?: string | null;
}) {
  const [enabled, setEnabled] = useState(preferences.enabled);
  const [trainingEnabled, setTrainingEnabled] = useState(preferences.trainingEnabled);
  const [trainingTime, setTrainingTime] = useState(formatTime(preferences.trainingMinutes));
  const [routineEnabled, setRoutineEnabled] = useState(preferences.routineEnabled ?? false);
  const [routineTime, setRoutineTime] = useState(formatTime(preferences.routineMinutes ?? 540));
  const [phaseEnabled, setPhaseEnabled] = useState(preferences.phaseEnabled ?? false);
  const [showSavedToast, setShowSavedToast] = useState(saved);
  const [toastMessage, setToastMessage] = useState<string | null>(saved ? 'Valen är sparade för ditt konto på den här enheten.' : null);
  const [toastVisible, setToastVisible] = useState(saved);
  const [formError, setFormError] = useState('');
  const [permissionBusy, setPermissionBusy] = useState(false);
  const [permissionMessage, setPermissionMessage] = useState('');
  const [infoVisible, setInfoVisible] = useState(false);
  const isDirty = enabled !== preferences.enabled
    || trainingEnabled !== preferences.trainingEnabled
    || trainingTime !== formatTime(preferences.trainingMinutes)
    || routineEnabled !== (preferences.routineEnabled ?? false)
    || routineTime !== formatTime(preferences.routineMinutes ?? 540)
    || phaseEnabled !== (preferences.phaseEnabled ?? false);

  useEffect(() => {
    // Reset the transient toast when the persisted save status changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!showSavedToast || !saved || statusError) { setToastVisible(false); return; }
    setToastMessage('Valen är sparade för ditt konto på den här enheten.');
  }, [showSavedToast, saved, statusError, preferences]);

  async function save() {
    setFormError('');
    setShowSavedToast(false);
    setToastVisible(false);
    const minutes = parseTime(trainingTime);
    const routineMinutes = parseTime(routineTime);
    if ((trainingEnabled && minutes === null) || (routineEnabled && routineMinutes === null)) {
      setFormError('Ange en tid mellan 00:00 och 23:59.');
      return;
    }
    if (await onSave({ version: 1, enabled, trainingEnabled, trainingMinutes: minutes ?? preferences.trainingMinutes, routineEnabled, routineMinutes: routineMinutes ?? preferences.routineMinutes ?? 540, phaseEnabled })) {
      setShowSavedToast(true);
      setToastMessage('Valen är sparade för ditt konto på den här enheten.');
      setToastVisible(true);
    }
  }

  async function requestPermission() {
    setPermissionBusy(true);
    setPermissionMessage('');
    try {
      const result = await onRequestPermission();
      setPermissionMessage(result === 'granted'
        ? 'Enhetens tillstånd tillåter Tassla att schemalägga lokala påminnelser.'
        : result === 'denied' ? 'Enhetens tillstånd nekar notiser. Du kan ändra detta i enhetsinställningarna.'
          : 'Tillståndet kunde inte kontrolleras för den här sessionen.');
    } catch {
      setPermissionMessage('Tillståndet kunde inte kontrolleras. Försök igen.');
    } finally {
      setPermissionBusy(false);
    }
  }

  return <View>
    <SupportScreenHeader title="Påminnelser" backLabel="Tillbaka till Mer" accent="reminders" disabled={busy} onBack={onBack} />
    <View style={styles.permissionGroup}>
    <View style={styles.hero}>
      <View style={styles.icon} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Ionicons name="notifications-outline" size={tokens.size.iconMd} color={tokens.colors.support.reminders.fg} />
      </View>
      <View style={styles.heroCopy}>
        <Text style={styles.sectionTitle}>Telefonens notiser</Text>
        <Text style={styles.intro} accessibilityLiveRegion="polite">{permissionState === 'granted' ? 'Tillåtna' : permissionState === 'denied' ? 'Avstängda i telefonen' : 'Tillstånd ej kontrollerat'}</Text>
      </View>
      <MotionPressable accessibilityRole="button" accessibilityLabel="Visa information om lokala påminnelser" onPress={() => setInfoVisible(true)} style={({ pressed }) => [styles.infoButton, pressed && styles.pressed]}>
        <Ionicons name="information-circle-outline" size={tokens.size.iconMd} color={tokens.colors.support.reminders.fg} />
      </MotionPressable>
    </View>
    <View style={styles.permissionCard}>
      {permissionMessage ? <MessageCard tone={permissionState === 'denied' ? 'error' : 'neutral'}>{permissionMessage}</MessageCard> : null}
      <Button variant="secondary" label={permissionBusy ? 'Kontrollerar…' : permissionState === 'granted' ? 'Kontrollera notistillstånd' : 'Tillåt påminnelser på telefonen'}
        accessibilityLabel={permissionBusy ? 'Kontrollerar tillåtelse för notiser' : permissionState === 'granted' ? 'Kontrollera notistillstånd' : 'Tillåt påminnelser på telefonen'}
        loading={permissionBusy} disabled={busy || permissionBusy} onPress={() => { void requestPermission(); }} />
    </View>
    </View>
    <InfoModal visible={infoVisible} title="Om lokala påminnelser" onClose={() => setInfoVisible(false)}>
      <Text style={styles.infoBody}>Tasslas påminnelser är av från början. Dina val här styr vilka lokala påminnelser appen schemalägger.</Text>
      <Text style={styles.infoBody}>Träningspåminnelsen använder tiden du väljer och uppdateras när Tassla öppnas.</Text>
      <Text style={styles.infoBody}>Rutinpåminnelsen använder din valda tid. Faspåminnelsen använder ungefärlig kalenderålder och planeras kl. 09. Påminnelserna uppdateras när appen öppnas.</Text>
      <Text style={styles.infoBody}>Telefonens tillåtelse styr separat om notiser får visas. Låsskärmen visar bara en generell text.</Text>
    </InfoModal>

    <View style={styles.settingsCard}>
    <Text style={styles.sectionTitle} accessibilityRole="header">Dina val i Tassla</Text>
    <Choice selected={enabled} disabled={busy} label="Tillåt Tasslas påminnelser på den här enheten"
      accessibilityHint={enabled ? 'Stänger av Tasslas lokala påminnelser på den här enheten. Dina planval sparas.' : 'Slår på Tasslas lokala påminnelser på den här enheten.'}
      onPress={() => setEnabled((value) => !value)} />
    <View style={styles.choiceDivider} />
    <Choice selected={trainingEnabled} disabled={busy} label="Påminn om träning"
      accessibilityHint={!enabled && !trainingEnabled ? 'Slår på Tasslas påminnelser på den här enheten och väljer träningspåminnelse.' : trainingEnabled ? 'Tar bort träningspåminnelsen från dina val.' : 'Väljer en lokal träningspåminnelse.'}
      onPress={() => {
        if (!enabled && !trainingEnabled) setEnabled(true);
        setTrainingEnabled((value) => !value);
      }} />

    {trainingEnabled ? <TimePickerField label="Träningspåminnelse, lokal tid" disabled={busy}
      onChangeText={setTrainingTime} value={trainingTime} />
      : null}
    <View style={styles.choiceDivider} />
    <Choice selected={routineEnabled} disabled={busy} label="Påminn om checklistan"
      accessibilityHint="En samlad påminnelse öppnar checklistan, även när den är tom."
      onPress={() => { if (!enabled && !routineEnabled) setEnabled(true); setRoutineEnabled((value) => !value); }} />
    {routineEnabled ? <><TimePickerField label="Rutinpåminnelse, lokal tid" disabled={busy} onChangeText={setRoutineTime} value={routineTime} />
      <Text style={styles.infoBody}>Nästa påminnelse uppdateras när appen öppnas.</Text></> : null}
    <View style={styles.choiceDivider} />
    <Choice selected={phaseEnabled} disabled={busy} label="Påminn vid ny åldersfas"
      accessibilityHint="En påminnelse öppnar hundens utveckling vid nästa ungefärliga åldersfas."
      onPress={() => { if (!enabled && !phaseEnabled) setEnabled(true); setPhaseEnabled((value) => !value); }} />
    {phaseEnabled && nextPhaseFireTime(birthDate, new Date()).status !== 'scheduled' ? <Text style={styles.infoBody}>Ingen kommande åldersfas kan planeras med födelsedatumet just nu.</Text> : null}

    {formError ? <MessageCard tone="error">{formError}</MessageCard> : null}
    {statusMessage && statusError ? <MessageCard tone="error">{statusMessage}</MessageCard> : null}
    <Button label={busy ? 'Sparar…' : 'Spara val'} accessibilityLabel={busy ? 'Sparar val' : 'Spara val'}
      loading={busy} disabled={busy} onPress={() => { void save(); }} />
    </View>

    <Toast visible={toastVisible && showSavedToast && saved && !statusError && !isDirty} tone="success" confirmed message={toastMessage ?? undefined}
      autoDismissMs={2500} onAutoDismiss={() => { setToastVisible(false); setShowSavedToast(false); }} onExitComplete={() => setToastMessage(null)} />
  </View>;
}

function Choice({ selected, disabled, label, accessibilityHint, onPress }: {
  selected: boolean; disabled: boolean; label: string; accessibilityHint?: string; onPress: () => void;
}) {
  return <MotionPressable accessibilityRole="checkbox" accessibilityLabel={label} accessibilityHint={accessibilityHint}
    accessibilityState={{ checked: selected, disabled }} aria-checked={selected} disabled={disabled}
    onPress={onPress} style={({ pressed }) => [styles.choice, selected && styles.choiceSelected, pressed && !disabled && styles.pressed]}>
    <View style={[styles.checkbox, selected && styles.checkboxSelected]}>
      {selected && <Ionicons name="checkmark" size={tokens.size.iconSm} color={tokens.colors.onPrimary} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />}
    </View>
    <View style={styles.choiceCopy}><Text style={styles.choiceTitle}>{label}</Text></View>
  </MotionPressable>;
}
function formatTime(minutes: number): string {
  return Math.floor(minutes / 60).toString().padStart(2, '0') + ':' + (minutes % 60).toString().padStart(2, '0');
}
function parseTime(value: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]), minutes = Number(match[2]);
  return hours < 24 && minutes < 60 ? hours * 60 + minutes : null;
}
const styles = StyleSheet.create({
  intro: { ...tokens.typography.body, color: tokens.colors.textSecondary },
  infoButton: { width: tokens.size.touchMin, minHeight: tokens.size.touchMin, alignItems: 'center', justifyContent: 'center', borderRadius: tokens.radius.full, backgroundColor: tokens.colors.surface, borderWidth: tokens.size.stroke, borderColor: tokens.colors.border },
  pressed: { opacity: 0.75 },
  infoBody: { ...tokens.typography.body, color: tokens.colors.textPrimary, marginBottom: tokens.spacing.md },
  permissionGroup: { borderRadius: tokens.radius.lg, backgroundColor: tokens.colors.home.card, overflow: 'hidden', marginBottom: tokens.spacing.md },
  hero: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.md, marginTop: tokens.spacing.sm, padding: tokens.spacing.lg, borderRadius: tokens.radius.lg, backgroundColor: tokens.colors.support.reminders.bg, borderWidth: tokens.size.stroke, borderColor: tokens.colors.border },
  icon: { width: tokens.size.chipLg, height: tokens.size.chipLg, borderRadius: tokens.radius.full, backgroundColor: tokens.colors.surface, alignItems: 'center', justifyContent: 'center' },
  heroCopy: { flex: 1 },
  settingsCard: { marginTop: tokens.spacing.md, padding: tokens.layout.cardPadding, borderRadius: tokens.radius.lg, borderWidth: tokens.size.stroke, borderColor: tokens.colors.border, backgroundColor: tokens.colors.surface, gap: tokens.spacing.xs },
  permissionCard: { marginTop: tokens.spacing.sm, gap: tokens.spacing.sm },
  sectionTitle: { ...tokens.typography.heading, color: tokens.colors.textPrimary, marginBottom: tokens.spacing.xs },
  choice: { minHeight: tokens.size.touchMin, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm, paddingHorizontal: 0, paddingVertical: tokens.spacing.xs },
  choiceSelected: { backgroundColor: tokens.colors.transparent },
  choiceDivider: { height: tokens.size.stroke, backgroundColor: tokens.colors.border, marginLeft: tokens.size.iconMd + tokens.spacing.sm },
  checkbox: { width: tokens.size.iconMd, height: tokens.size.iconMd, borderRadius: tokens.radius.sm, borderWidth: tokens.size.stroke, borderColor: tokens.colors.borderStrong, backgroundColor: tokens.colors.surface, alignItems: 'center', justifyContent: 'center' },
  checkboxSelected: { backgroundColor: tokens.colors.support.reminders.fg, borderColor: tokens.colors.support.reminders.fg },
  choiceCopy: { flex: 1, justifyContent: 'center', minHeight: tokens.size.touchMin },
  choiceTitle: { ...tokens.typography.label, color: tokens.colors.textPrimary },
});
