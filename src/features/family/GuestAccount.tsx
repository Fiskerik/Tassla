import { useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import type { SupabaseClient } from '@supabase/supabase-js';
import { MessageCard, QuietButton } from '../../components/AppPrimitives';
import { deleteFirstUseTipStatus, deleteNotificationPreferences } from '../../notifications/notification-storage';
import { reminderService } from '../../notifications/notification-service';
import { useAuth } from '../account/AuthProvider';
import { requestAccountDeletion, resetAccountDeletionMarker } from '../account/account-delete';
import { clearDogCreationRequest } from '../onboarding/dog-creation-storage';

// Accounts that only have shared dogs never enter the owner's settings.
export function GuestAccount({ client, disabled, onBusy }: {
  client: SupabaseClient; disabled: boolean; onBusy: (busy: boolean) => void;
}) {
  const { session, accountGeneration, isCurrentAccount, signOutCurrentAccountLocally, reportDeletedAccountCleanupFailure } = useAuth();
  const [problem, setProblem] = useState('');
  const [unknown, setUnknown] = useState(false);
  const mounted = useRef(true);
  const working = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  if (!session) return null;
  const ownerId = session.user.id;
  const captured = { ownerId, accessToken: session.access_token };
  const current = () => mounted.current && isCurrentAccount(ownerId, accountGeneration);
  async function submit(reset: boolean) {
    if (!current() || disabled || working.current) return;
    working.current = true; onBusy(true); setProblem('');
    try {
      if (reset) {
        const status = await resetAccountDeletionMarker(client, captured, current);
        if (status !== 'ready') throw new Error();
        setUnknown(false); setProblem('Kontot är aktivt. Ingen ny radering har skickats.');
        return;
      }
      const result = await requestAccountDeletion(client, captured, current);
      if (!current()) return;
      if (result.status === 'unknown') {
        setUnknown(true); setProblem('Raderingen kunde inte bekräftas. Kontrollera kontot innan du gör ett nytt försök.');
        return;
      }
      if (result.status !== 'confirmed') throw new Error();
      const cleanup = await Promise.allSettled([clearDogCreationRequest(ownerId), deleteFirstUseTipStatus(ownerId),
        deleteNotificationPreferences(ownerId), reminderService.cleanupOwner(ownerId)]);
      if (!current()) return;
      if (cleanup.some(item => item.status === 'rejected' || item.value === false)) reportDeletedAccountCleanupFailure(ownerId);
      if (!await signOutCurrentAccountLocally(ownerId, accountGeneration) && current()) {
        setProblem('Ditt konto har raderats. Logga ut för att avsluta.');
      }
    } catch { if (current()) setProblem('Kunde inte bekräfta kontots status. Kontrollera anslutningen.'); }
    finally { working.current = false; if (current()) onBusy(false); }
  }
  return <>
    {problem && <MessageCard>{problem}</MessageCard>}
    {unknown ? <QuietButton title="Kontrollera kontot" disabled={disabled} onPress={() => void submit(true)} /> :
      <QuietButton title="Radera mitt konto" disabled={disabled} onPress={() =>
        Alert.alert('Radera hela ditt konto?', 'Alla dina egna hundar, minnen och loggar raderas, även dina loggar för delade hundar. Andras hundprofiler finns kvar. Du kan i stället välja Lämna familjen.', [
          { text: 'Avbryt', style: 'cancel' }, { text: 'Fortsätt', onPress: () =>
            Alert.alert('Bekräfta radering', 'Det går inte att ångra.', [
              { text: 'Avbryt', style: 'cancel' }, { text: 'Radera konto', style: 'destructive', onPress: () => void submit(false) },
            ]) },
        ])} />}
  </>;
}
