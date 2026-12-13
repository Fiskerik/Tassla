import { MotionPressable } from '../../components/ui/Motion';
import { type ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { MessageCard, QuietButton } from '../../components/AppPrimitives';
import { EditorialImage } from '../../components/ui/EditorialImage';
import { tokens } from '../../theme/tokens';

type IconName = ComponentProps<typeof Ionicons>['name'];
type Destination = 'health' | 'passport' | 'profile' | 'reminders' | 'account';
type Accent = (typeof tokens.colors.support)[Destination];
type DestinationRowData = { id: Destination | 'start-guide'; icon: IconName; title: string; detail: string; color: Accent };

const dogDestinations: readonly (DestinationRowData & { id: Destination })[] = [
  { id: 'health', icon: 'heart-outline', title: 'Hälsa', detail: 'Vikt, hälsohistorik och planer', color: tokens.colors.support.health },
  { id: 'passport', icon: 'id-card-outline', title: 'Tassla-pass', detail: 'Hundens uppgifter som PDF', color: tokens.colors.support.passport },
];

const appDestinations: readonly DestinationRowData[] = [
  { id: 'reminders', icon: 'notifications-outline', title: 'Påminnelser', detail: 'Dina valda påminnelser', color: tokens.colors.support.reminders },
  { id: 'start-guide', icon: 'compass-outline', title: 'Kom igång', detail: 'En snabb guide till Tassla', color: tokens.colors.support.account },
  { id: 'account', icon: 'person-circle-outline', title: 'Konto och support', detail: 'Betainfo, support och kontoval', color: tokens.colors.support.account },
];

export function MoreScreen({ dogName, onNavigate, onStartGuide, signOutError, signingOut, onSignOut }: {
  dogName: string;
  onNavigate: (destination: Destination) => void;
  onStartGuide: () => void;
  signOutError: boolean;
  signingOut: boolean;
  onSignOut: () => void;
}) {
  return <View style={styles.screen}>
    <Text accessibilityRole="header" style={styles.pageTitle}>Mer</Text>
    <MotionPressable accessibilityRole="button" accessibilityLabel={`Hundprofil för ${dogName}`}
      accessibilityHint="Visa uppgifter, redigera eller byt hund" onPress={() => onNavigate('profile')}
      style={({ pressed }) => [styles.profile, pressed && styles.pressed]}>
      <EditorialImage source={require('../../../assets/images/library-first-meeting.jpg')} style={styles.profileImage} />
      <View style={styles.copy}>
        <Text style={styles.detail}>Hundprofil</Text>
        <Text style={styles.name}>{dogName}</Text>
      </View>
      <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.textSecondary} accessibilityElementsHidden />
    </MotionPressable>
    <View style={styles.group}>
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

function DestinationRow({ icon, title, detail, color, last, onPress }: {
  icon: IconName; title: string; detail: string; color: Accent; last: boolean; onPress: () => void;
}) {
  return <MotionPressable accessibilityRole="button" accessibilityLabel={`${title}. ${detail}`} onPress={onPress}
    style={({ pressed }) => [styles.row, !last && styles.rowDivider, pressed && styles.pressed]}>
    <View style={[styles.iconBadge, { backgroundColor: color.bg }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Ionicons name={icon} size={tokens.size.iconMd} color={color.fg} />
    </View>
    <View style={styles.copy}>
      <Text style={styles.title}>{title}</Text>
    </View>
    <Ionicons name="chevron-forward" size={tokens.size.iconSm} color={tokens.colors.textSecondary} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
  </MotionPressable>;
}

const styles = StyleSheet.create({
  screen: { gap: tokens.spacing.md },
  pageTitle: { ...tokens.typography.screenTitle, color: tokens.colors.home.text },
  section: { ...tokens.typography.heading, color: tokens.colors.home.text, marginTop: tokens.spacing.sm },
  profile: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.md, backgroundColor: tokens.colors.selectedSurface,
    borderRadius: tokens.radius.lg, padding: tokens.spacing.md },
  profileImage: { width: 96, height: 74, borderRadius: tokens.radius.md },
  name: { ...tokens.typography.heading, color: tokens.colors.home.text },
  group: { overflow: 'hidden', borderRadius: tokens.radius.lg, borderWidth: tokens.size.stroke, borderColor: tokens.colors.border, backgroundColor: tokens.colors.surface },
  row: { minHeight: tokens.size.touchMin + tokens.spacing.md, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.md, paddingHorizontal: tokens.layout.cardPadding, paddingVertical: tokens.spacing.sm },
  rowDivider: { borderBottomWidth: tokens.size.stroke, borderBottomColor: tokens.colors.border },
  iconBadge: { width: tokens.size.chipMd, height: tokens.size.chipMd, alignItems: 'center', justifyContent: 'center', borderRadius: tokens.radius.full },
  copy: { flex: 1, minWidth: 0 },
  title: { ...tokens.typography.label, color: tokens.colors.textPrimary },
  detail: { ...tokens.typography.caption, color: tokens.colors.textSecondary, marginTop: tokens.spacing.xs },
  signOut: { marginTop: tokens.spacing.md },
  pressed: { backgroundColor: tokens.colors.selectedSurface },
});
