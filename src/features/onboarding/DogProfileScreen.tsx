import { StyleSheet, View } from 'react-native';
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
  const hasBirthDate = isValidCalendarDate(dog.birth_date);
  const age = hasBirthDate ? safeDogAge(dog.birth_date, dog.age_display_unit) : 'Ålder saknas';
  const birthDate = hasBirthDate ? `Född ${dog.birth_date}` : 'Födelsedatum saknas';

  return <View style={styles.screen}>
    <ProfileScreenHeader onBack={onBack} backLabel={backLabel} />
    <View style={styles.profileCard}>
      <DogCard name={dog.name} breed={breed ?? 'Rasnamn ej tillgängligt'}
        age={`${age}\n${birthDate}`} />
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
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm },
});
