import { SupportScreenHeader } from '../../components/ui';

export function ProfileScreenHeader({ onBack, backLabel = 'Tillbaka till Mer', disabled = false }: { onBack: () => void; backLabel?: string; disabled?: boolean }) {
  return <SupportScreenHeader title="Hundprofil" backLabel={backLabel} onBack={onBack} accent="profile" disabled={disabled} />;
}
