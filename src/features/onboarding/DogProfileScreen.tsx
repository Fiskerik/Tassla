import { StyleSheet, Text, View } from 'react-native';
import { Button, DogCard } from '../../components/ui';
import type { OwnedDog } from '../../data/app-data';
import { tokens } from '../../theme/tokens';
import { DogProfileSwitcherSheet } from '../home/DogProfileSwitcherSheet';
import { formatDogAge, localDate } from './dog';
import { ProfileScreenHeader } from './ProfileScreenHeader';

export function DogProfileScreen({ dog, dogs, breed, backLabel, onBack, onEdit, onOpenDevelopment, onSelectDog, onAddDog, switcherVisible, onShowSwitcher, onHideSwitcher }: {
  dog: OwnedDog;
  dogs: readonly OwnedDog[];
  breed?: string;
  backLabel: string;
  onBack: () => void;
  onEdit: () => void;
  onOpenDevelopment: () => void;
  onSelectDog: (dogId: string) => void;
  onAddDog: () => void;
  switcherVisible: boolean;
  onShowSwitcher: () => void;
  onHideSwitcher: () => void;
}) {
  const hasBirthDate = isValidCalendarDate(dog.birth_date) && dog.birth_date <= localDate();
  const homecoming = dog.expected_homecoming_date;
  const sex = dog.sex === 'male' ? 'Hane' : dog.sex === 'female' ? 'Tik' : null;
  const age = hasBirthDate ? safeDogAge(dog.birth_date, dog.age_display_unit) : 'Ålder saknas';
  const birthDate = hasBirthDate ? `Född ${dog.birth_date}` : 'Födelsedatum saknas';

  return <View style={styles.screen}>
    <ProfileScreenHeader onBack={onBack} backLabel={backLabel} />
    <View style={styles.profileCard}>
      <DogCard name={dog.name} breed={breed ?? 'Rasnamn ej tillgängligt'}
        age={`${age}\n${birthDate}`} illustration={require('../../../assets/images/library-profile.jpg')} />
      {sex && <ProfileFact label="Kön" value={sex} />}
      {homecoming && isValidCalendarDate(homecoming) && <ProfileFact label="Förväntad hemkomst"
        value={new Date(`${homecoming}T12:00:00`).toLocaleDateString('sv-SE', { day: 'numeric', month: 'short', year: 'numeric' })} />}
    </View>
    <Button label="Visa utveckling" accessibilityLabel={`Visa utveckling för ${dog.name}`} onPress={onOpenDevelopment} />
    <View style={styles.actions}>
      <Button compact variant="secondary" label="Redigera" accessibilityLabel="Redigera hundens uppgifter" onPress={onEdit} />
      <Button compact variant="secondary" label="Byt hund" accessibilityLabel="Välj en annan hund" onPress={onShowSwitcher} />
    </View>
    <DogProfileSwitcherSheet visible={switcherVisible} dogs={dogs} activeDogId={dog.id}
      onRequestClose={onHideSwitcher} onSelectDog={onSelectDog} onAddDog={onAddDog} />
  </View>;
}

function ProfileFact({ label, value }: { label: string; value: string }) {
  return <View style={styles.fact} accessible accessibilityLabel={`${label}, ${value}`}>
    <Text style={styles.factLabel}>{label}</Text>
    <Text style={styles.factValue}>{value}</Text>
  </View>;
}

function safeDogAge(birthDate: string, unit: OwnedDog['age_display_unit']): string {
  try {
    return formatDogAge(birthDate, localDate(), unit);
  } catch {
    return 'Ålder saknas';
  }
}

function isValidCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const timestamp = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
}

const styles = StyleSheet.create({
  screen: { gap: tokens.spacing.md },
  profileCard: { paddingHorizontal: tokens.layout.cardPadding, borderRadius: tokens.radius.lg, backgroundColor: tokens.colors.surface, borderColor: tokens.colors.border, borderWidth: tokens.size.stroke },
  fact: { minHeight: tokens.size.touchMin, borderTopWidth: tokens.size.stroke, borderTopColor: tokens.colors.border,
    alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: tokens.spacing.xs, paddingVertical: tokens.spacing.sm },
  factLabel: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  factValue: { ...tokens.typography.label, color: tokens.colors.textPrimary },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm, justifyContent: 'center' },
});
