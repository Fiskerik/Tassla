import { MotionPressable } from '../../components/ui/Motion';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { MessageCard, QuietButton } from '../../components/AppPrimitives';
import { EditorialImage } from '../../components/ui/EditorialImage';
import { SettingsIcon, type SettingsIconName } from '../../components/ui/SettingsIcon';
import { automaticDogAge, localDate } from '../onboarding/dog';
import { tokens } from '../../theme/tokens';

type Destination = 'health' | 'passport' | 'profile' | 'reminders' | 'account';
type DestinationRowData = { id: Destination | 'start-guide'; icon: SettingsIconName; title: string; detail: string };

const dogDestinations: readonly (DestinationRowData & { id: Destination })[] = [
  { id: 'health', icon: 'health', title: 'Hälsa', detail: 'Vikt, hälsohistorik och planer' },
  { id: 'passport', icon: 'passport', title: 'Tassla-pass', detail: 'Hundens uppgifter som PDF' },
];

const appDestinations: readonly DestinationRowData[] = [
  { id: 'reminders', icon: 'reminders', title: 'Påminnelser', detail: 'Dina valda påminnelser' },
  { id: 'start-guide', icon: 'guide', title: 'Kom igång', detail: 'En snabb guide till Tassla' },
  { id: 'account', icon: 'account', title: 'Konto och support', detail: 'Betainfo, support och kontoval' },
];

export function MoreScreen({ dogName, birthDate, today = localDate(), onOpenDevelopment, onNavigate, onStartGuide, onFamily, signOutError, signingOut, onSignOut }: {
  dogName: string;
  birthDate?: string;
  today?: string;
  onOpenDevelopment?: () => void;
  onNavigate: (destination: Destination) => void;
  onStartGuide: () => void;
  onFamily?: () => void;
  signOutError: boolean;
  signingOut: boolean;
  onSignOut: () => void;
}) {
  const age = automaticDogAge(birthDate, today);
  return <View style={styles.screen}>
    <Text accessibilityRole="header" style={styles.pageTitle}>Mer</Text>
    <View style={styles.dogGroup}>
      <MotionPressable accessibilityRole="button" accessibilityLabel={`Hundprofil för ${dogName}`}
        accessibilityHint="Visa uppgifter, redigera eller byt hund" onPress={() => onNavigate('profile')}
        style={({ pressed }) => [styles.profile, pressed && styles.pressed]}>
        <EditorialImage source={require('../../../assets/images/library-profile.jpg')} style={styles.profileImage}
          accessible={false} accessibilityElementsHidden />
        <View style={styles.copy}>
          <Text style={styles.detail}>Hundprofil</Text>
          <Text style={styles.name}>{dogName}</Text>
        </View>
        <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.textSecondary} accessibilityElementsHidden />
      </MotionPressable>
      {onOpenDevelopment && <MotionPressable accessibilityRole="button"
        accessibilityLabel={`Visa utveckling för ${dogName}`} accessibilityHint={age?.label} onPress={onOpenDevelopment}
        style={({ pressed }) => [styles.development, pressed && styles.pressed]}>
        <Ionicons name="leaf-outline" size={tokens.size.iconSm} color={tokens.colors.home.greenStrong} accessibilityElementsHidden />
        <Text style={[styles.title, styles.copy]}>Utveckling</Text>
        {age && <Text style={styles.age}>{age.label}</Text>}
        <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.home.greenStrong} accessibilityElementsHidden />
      </MotionPressable>}
    </View>
    <View style={styles.group}>
      {onFamily && <MotionPressable accessibilityRole="button" accessibilityLabel="Familjeprofil" onPress={onFamily}
        style={({ pressed }) => [styles.row, styles.rowDivider, pressed && styles.pressed]}>
        <Ionicons name="people-outline" size={tokens.size.iconMd} color={tokens.colors.primary} />
        <View style={styles.copy}><Text style={styles.title}>Familjeprofil</Text>
          <Text style={styles.detail}>Dela dagen, bjud in eller gå med</Text></View>
        <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.textSecondary} />
      </MotionPressable>}
      {dogDestinations.map((row, index) => <DestinationRow key={row.id} {...row}
        last={index === dogDestinations.length - 1} onPress={() => onNavigate(row.id)} />)}
    </View>
    <Text accessibilityRole="header" style={styles.section}>App och konto</Text>
    <View style={styles.group}>
      {appDestinations.map((row, index) => <DestinationRow key={row.id} {...row}
        last={index === appDestinations.length - 1}
        onPress={() => row.id === 'start-guide' ? onStartGuide() : onNavigate(row.id)} />)}
    </View>
    <View style={styles.signOut}>
      {signOutError && <MessageCard tone="error">Det gick inte att logga ut just nu. Försök igen.</MessageCard>}
      <QuietButton title={signingOut ? 'Loggar ut…' : 'Logga ut'} disabled={signingOut} onPress={onSignOut} />
    </View>
  </View>;
}

function DestinationRow({ icon, title, detail, last, onPress }: {
  icon: SettingsIconName; title: string; detail: string; last: boolean; onPress: () => void;
}) {
  return <MotionPressable accessibilityRole="button" accessibilityLabel={`${title}. ${detail}`} onPress={onPress}
    style={({ pressed }) => [styles.row, !last && styles.rowDivider, pressed && styles.pressed]}>
    <SettingsIcon name={icon} size={tokens.size.chipMd} />
    <View style={styles.copy}>
      <Text style={styles.title}>{title}</Text>
      {icon === 'health' || icon === 'passport' ? <Text style={styles.detail}>{detail}</Text> : null}
    </View>
    <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.textSecondary} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
  </MotionPressable>;
}

const styles = StyleSheet.create({
  screen: { gap: tokens.spacing.md },
  pageTitle: { ...tokens.typography.screenTitle, color: tokens.colors.home.text },
  section: { ...tokens.typography.heading, color: tokens.colors.home.text, marginTop: tokens.spacing.sm },
  dogGroup: { borderRadius: tokens.radius.lg, backgroundColor: tokens.colors.home.card, overflow: 'hidden',
    borderWidth: tokens.size.stroke, borderColor: tokens.colors.border },
  profile: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.md, padding: tokens.spacing.md },
  development: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm, minHeight: tokens.size.buttonHeight,
    paddingHorizontal: tokens.spacing.md, paddingVertical: tokens.spacing.sm, backgroundColor: tokens.colors.selectedSurface },
  age: { ...tokens.typography.caption, color: tokens.colors.home.greenStrong, fontWeight: '700', flexShrink: 1 },
  profileImage: { width: tokens.size.homeDestinationTile, height: tokens.size.homeDestinationTile, borderRadius: tokens.radius.md },
  name: { ...tokens.typography.heading, color: tokens.colors.home.text },
  group: { overflow: 'hidden', borderRadius: tokens.radius.lg, borderWidth: tokens.size.stroke, borderColor: tokens.colors.border, backgroundColor: tokens.colors.surface },
  row: { minHeight: tokens.size.touchMin + tokens.spacing.md, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.md, paddingHorizontal: tokens.layout.cardPadding, paddingVertical: tokens.spacing.sm },
  rowDivider: { borderBottomWidth: tokens.size.stroke, borderBottomColor: tokens.colors.border },
  copy: { flex: 1, minWidth: 0 },
  title: { ...tokens.typography.label, color: tokens.colors.textPrimary },
  detail: { ...tokens.typography.caption, color: tokens.colors.textSecondary, marginTop: tokens.spacing.xs },
  signOut: { marginTop: tokens.spacing.md },
  pressed: { opacity: 0.72, backgroundColor: tokens.colors.selectedSurface },
});
