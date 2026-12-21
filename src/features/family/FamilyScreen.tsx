import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, AppState, Modal, Pressable, Share, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { randomUUID } from 'expo-crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AppScreen, MessageCard, PrimaryButton, QuietButton } from '../../components/AppPrimitives';
import { AppBar } from '../../components/ui/AppBar';
import { tokens } from '../../theme/tokens';
import { GuestAccount } from './GuestAccount';
import { useAuth } from '../account/AuthProvider';
import { activityNames, familyService, familyTime, inviteCode, roleLabel, validAlias,
  type Access, type Activity, type FamilyDog, type Invitation, type OwnerDog, type Preview,
  type Role, type SharedDog, type Today } from './family-service';

type Page = 'hub' | 'join' | 'invite' | 'today';
type Props = { client: SupabaseClient; ownerDog?: OwnerDog; onClose: () => void };
const icons = { food: 'restaurant-outline', water: 'water-outline', pee: 'leaf-outline', poop: 'paw-outline',
  walk: 'footsteps-outline', sleep: 'moon-outline', awake: 'sunny-outline' } as const;

function Row({ title, detail, onPress, disabled, icon = 'people-outline' }: {
  title: string; detail?: string; disabled: boolean; onPress: () => void; icon?: keyof typeof Ionicons.glyphMap;
}) {
  return <Pressable accessibilityRole="button" disabled={disabled} accessibilityState={{ disabled }}
    onPress={onPress} style={({ pressed }) => [s.row, pressed && s.pressed]}>
    <View style={s.icon}><Ionicons name={icon} color={tokens.colors.primary} size={22} /></View>
    <View style={s.fill}><Text style={s.label}>{title}</Text>{detail && <Text style={s.caption}>{detail}</Text>}</View>
    <Ionicons name="chevron-forward" color={tokens.colors.textSecondary} size={18} />
  </Pressable>;
}

function limits(role: Role, routines: boolean) {
  return (role === 'sitter' ? 'Hundvakten får tillgång i 24 timmar efter godkännande.' : 'Familjen har tillgång tills någon avslutar delningen.')
    + ' Dagens mat, promenader, vatten, kiss, bajs och sömn syns från att åtkomsten börjar. Alla kan logga.'
    + (routines ? ' Även dagens rutintexter och bockar delas och kan ändras.' : ' Rutiner delas inte.')
    + ' Hälsodata, anteckningar och bilder delas inte.';
}

export function FamilyScreen({ client, ownerDog, onClose }: Props) {
  const api = useMemo(() => familyService(client), [client]);
  const { signOut } = useAuth();
  const [page, setPage] = useState<Page>('hub');
  const [dog, setDog] = useState<FamilyDog | undefined>(ownerDog);
  const [dogs, setDogs] = useState<SharedDog[]>();
  const [access, setAccess] = useState<Access[]>([]);
  const [today, setToday] = useState<Today>();
  const [role, setRole] = useState<Role>('family');
  const [routines, setRoutines] = useState(false);
  const [invite, setInvite] = useState<Invitation>();
  const [code, setCode] = useState('');
  const [alias, setAlias] = useState('');
  const [preview, setPreview] = useState<Preview>();
  const [working, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const busy = working || deleting;
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [active, setActive] = useState(true);
  const flight = useRef(false);
  const polling = useRef(false);
  const mounted = useRef(true);
  const generation = useRef(0);
  const ownerId = ownerDog?.dogId;
  const clearPrivate = useCallback(() => {
    setToday(undefined); setDogs(undefined); setAccess([]); setPreview(undefined);
  }, []);

  const run = useCallback(async (action: () => Promise<() => void>, write = false, auto = false) => {
    if (!mounted.current || (flight.current && (auto || !polling.current))) return;
    polling.current = auto;
    const token = ++generation.current;
    flight.current = true;
    if (!auto) { setBusy(true); setError(''); setNotice(''); }
    try {
      const commit = await action();
      if (mounted.current && token === generation.current) {
        setError('');
        commit();
      }
    } catch (e) {
      if (!mounted.current || token !== generation.current) return;
      clearPrivate();
      const reason = e instanceof Error ? e.message : '';
      setError(reason === '42501' ? 'Kontrollera koden eller åtkomsten. Inbjudan kan ha gått ut eller dragits tillbaka.'
        : reason === '40001' ? 'Någon hann ändra rutinen. Hämta dagens uppgifter igen.'
        : reason === '22023' ? 'Kontrollera uppgifterna och försök igen.'
        : reason === 'PGRST202' ? 'Familjeprofilen är ännu inte aktiverad på servern.'
        : write ? 'Vi kunde inte bekräfta ändringen. Uppdatera innan du försöker igen.'
        : 'Kunde inte hämta familjeprofilen. Kontrollera anslutningen och försök igen.');
    } finally {
      if (mounted.current && token === generation.current) { flight.current = false; setBusy(false); }
    }
  }, [clearPrivate]);

  const loadHub = useCallback(async () => {
    const [shared, members] = await Promise.all([api.dogs(), ownerId ? api.access(ownerId) : Promise.resolve([])]);
    return () => { setDogs(shared); setAccess(members); };
  }, [api, ownerId]);
  const refresh = useCallback((auto = false) => {
    if (page === 'hub') void run(loadHub, false, auto);
    if (page === 'today' && dog) void run(async () => {
      const day = await api.today(dog.dogId);
      return () => setToday(day);
    }, false, auto);
  }, [api, dog, loadHub, page, run]);

  useEffect(() => {
    mounted.current = true;
    const invalidate = () => { generation.current++; flight.current = false; };
    const listener = AppState.addEventListener('change', state => {
      // The system share sheet can temporarily make iOS inactive.
      if (state === 'inactive') return;
      if (state === 'background') {
        generation.current++; flight.current = false;
        setBusy(false); clearPrivate(); setActive(false);
      } else if (state === 'active') setActive(true);
    });
    return () => { listener.remove(); mounted.current = false; invalidate(); };
  }, [clearPrivate]);
  useEffect(() => {
    if (!active || deleting || (page !== 'today' && page !== 'hub')) return;
    const start = setTimeout(() => refresh(), 0);
    const poll = setInterval(() => refresh(true), 20000);
    const expiry = page === 'today' && dog && dog.role === 'sitter' && dog.expiresAt
      ? setTimeout(() => {
        generation.current++; flight.current = false; setBusy(false); clearPrivate();
        setError('Tiden som hundvakt har gått ut.'); setDog(undefined); setPage('hub');
      }, Math.max(0, Date.parse(dog.expiresAt) - Date.now())) : undefined;
    return () => { clearTimeout(start); clearInterval(poll); clearTimeout(expiry); };
  }, [refresh, active, page, deleting, dog, clearPrivate]);

  function back() {
    if (busy) return;
    if (page === 'hub') { onClose(); return; }
    generation.current++; flight.current = false;
    clearPrivate(); setPage('hub'); setCode(''); setAlias(''); setInvite(undefined);
    setRole('family'); setRoutines(false); setError(''); setNotice(''); setDog(ownerDog);
  }
  function changeAccess(action: () => Promise<true>, message: string) {
    void run(async () => {
      await action();
      const update = await loadHub();
      return () => { update(); setNotice(message); };
    }, true);
  }
  function confirm(title: string, text: string, label: string, action: () => Promise<true>) {
    Alert.alert(title, text, [{ text: 'Avbryt', style: 'cancel' },
      { text: label, style: 'destructive', onPress: () => changeAccess(action, 'Delningen är avslutad.') }]);
  }
  function changeDay(action: () => Promise<true>, message: string) {
    if (!dog) return;
    void run(async () => {
      await action();
      const updated = await api.today(dog.dogId);
      return () => { setToday(updated); setNotice(message); };
    }, true);
  }
  function openDay(target: FamilyDog) {
    generation.current++; flight.current = false; setBusy(false);
    setDog(target); setToday(undefined); setPage('today'); setError(''); setNotice('');
  }
  function accept() {
    if (!preview || !inviteCode(code) || !validAlias(alias)) return;
    void run(async () => {
      await api.accept(inviteCode(code)!, alias);
      return () => {
        setPreview(undefined); setAlias(''); setCode(''); setDogs(undefined); setPage('hub');
      };
    }, true);
  }
  const header = { hub: 'Familjeprofil', join: 'Gå med', invite: 'Bjud in', today: 'Dagen tillsammans' }[page];
  const waiting = page === 'hub' && dogs === undefined && !error;
  return <Modal visible presentationStyle="fullScreen" onRequestClose={back}>
    <AppScreen scrollKey={page} refreshing={busy} onRefresh={page === 'hub' || page === 'today' ? () => refresh() : undefined}>
      <AppBar mode="Back" title={header} onAction={back} disabled={busy} />
      {error && <MessageCard tone="error">{error}</MessageCard>}
      {waiting && <Text style={s.caption}>Hämtar delade hundar…</Text>}
      {notice && <Text accessibilityLiveRegion="polite" style={s.notice}>{notice}</Text>}
      {(active || deleting) && page === 'hub' && <>
        {ownerDog && <>
          <View style={s.card}>
            <Text style={s.heading}>{ownerDog.dogName}</Text>
            <Text style={s.caption}>Du är ägare. Välj vem som får hjälpa till i vardagen.</Text>
            <Row title="Dagen tillsammans" detail="Se vem som gjort vad och logga nästa händelse"
              icon="sunny-outline" disabled={busy} onPress={() => openDay(ownerDog)} />
            <PrimaryButton title="Bjud in familj eller hundvakt" disabled={busy || waiting} onPress={() => { setPage('invite'); setError(''); setNotice(''); }} />
          </View>
          {access.length > 0 && <Text accessibilityRole="header" style={s.heading}>Åtkomst till {ownerDog.dogName}</Text>}
          {access.map(m => <View key={m.id} style={s.card}>
            <Text style={s.label}>{m.nickname ?? 'Inbjudan'} · {roleLabel(m.role)}</Text>
            <Text style={s.caption}>{m.pending ? m.nickname ? 'Väntar på ditt godkännande' : 'Oanvänd kod' : 'Aktiv'}
              {m.expiresAt ? ' till ' + familyTime(m.expiresAt, true) : ''}{m.routines ? ' · Med rutiner' : ''}</Text>
            {m.pending && m.nickname && <>
              <Text style={s.caption}>Be personen läsa upp kontrollnumret. Godkänn bara om det stämmer med {m.id.slice(0, 8).toUpperCase()}.</Text>
              <PrimaryButton title={'Godkänn ' + m.nickname} disabled={busy} onPress={() =>
                changeAccess(() => api.approve(ownerDog.dogId, m.id), 'Åtkomsten är godkänd.')} />
            </>}
            <QuietButton title={m.pending ? 'Dra tillbaka inbjudan' : 'Ta bort åtkomst'} disabled={busy}
              onPress={() => confirm('Avsluta delning?', 'Åtkomsten upphör direkt. Sparade loggar finns kvar.', 'Avsluta',
                () => api.revoke(ownerDog.dogId, m.id))} />
          </View>)}
        </>}
        {dogs?.length ? <Text style={s.heading} accessibilityRole="header">Delat med mig</Text> : null}
        {dogs?.map(d => <View style={s.card} key={d.dogId}>
          {d.pending ? <><Text style={s.label}>{d.dogName}</Text><Text style={s.body}>Väntar på ägarens godkännande. Läs upp kontrollnummer {d.check} för ägaren.</Text></>
            : <Row title={d.dogName} detail={roleLabel(d.role) + (d.expiresAt ? ' till ' + familyTime(d.expiresAt, true) : ' · Dagen tillsammans')}
              disabled={busy} onPress={() => openDay(d)} />}
          <QuietButton title={d.pending ? 'Avbryt förfrågan' : 'Lämna familjen'} disabled={busy}
            onPress={() => confirm('Lämna ' + d.dogName + '?', 'Din tillgång upphör. Loggarna finns kvar tills du raderar kontot.', 'Lämna',
              () => api.leave(d.dogId))} />
        </View>)}
        {error && <PrimaryButton title="Hämta igen" onPress={() => refresh()} disabled={busy} />}
        <View style={s.card}>
          <Row title="Jag har en inbjudan" icon="key-outline" detail="Klistra in din engångskod" disabled={busy}
            onPress={() => { setPage('join'); setError(''); setNotice(''); }} />
        </View>
        {!ownerDog && <QuietButton title={accountOpen ? 'Stäng kontoval' : 'Kontoval'} disabled={busy} onPress={() => setAccountOpen(!accountOpen)} />}
        {!ownerDog && accountOpen && <GuestAccount client={client} disabled={busy} onBusy={setDeleting} />}
        {!ownerDog && <QuietButton title="Logga ut" disabled={busy} onPress={() => void run(async () => {
          if (!(await signOut()).localSessionCleared) throw new Error();
          return onClose;
        })} />}
      </>}
      {active && page === 'invite' && ownerDog && <View style={s.card}>
        <Text style={s.heading}>Dela vardagen med {ownerDog.dogName}</Text>
        {!invite && <>
          <View style={s.wrap}>{(['family', 'sitter'] as const).map(r =>
            <Pressable key={r} accessibilityRole="radio" accessibilityState={{ checked: role === r }}
              disabled={busy} onPress={() => { setRole(r); setRoutines(false); }} style={[s.choice, role === r && s.chosen]}>
              <Text style={s.label}>{roleLabel(r)}</Text>
            </Pressable>)}</View>
          {role === 'family' && <View style={s.row}>
            <Text style={[s.label, s.fill]}>Dela alla dagens rutiner, även egna texter</Text>
            <Switch value={routines} onValueChange={setRoutines} disabled={busy} accessibilityLabel="Dela dagens rutiner" />
          </View>}
        </>}
        <Text style={s.body}>{limits(role, routines)}</Text>
        {invite ? <>
          <Text style={s.label}>Engångskod till {familyTime(invite.expiresAt, true)}</Text>
          <Text selectable style={s.code}>{invite.code.slice(0, 16)}{'\n'}{invite.code.slice(16)}</Text>
          <Text style={s.caption}>Skicka privat. Personen klistrar in koden i Familjeprofil. Jämför kontrollnumret och godkänn personen på föregående sida innan koden går ut.</Text>
          <PrimaryButton title="Dela koden" onPress={() => { void Share.share({ message: invite.code })
            .catch(() => setError('Kunde inte öppna delningen. Markera koden för att kopiera.')); }} />
          <QuietButton title="Visa inbjudningar" onPress={back} />
        </> : <>
          <Text style={s.caption}>Koden gäller i 24 timmar. Du godkänner personen separat. Inbjudna kan se varandras visningsnamn i loggen.</Text>
          <PrimaryButton title="Skapa engångskod" disabled={busy} onPress={() => void run(async () => {
            const created = await api.invite(ownerDog.dogId, role, routines);
            return () => setInvite(created);
          }, true)} />
        </>}
      </View>}
      {active && page === 'join' && <View style={s.card}>
        <Text style={s.heading}>Gå med i en familjeprofil</Text>
        <Text style={s.body}>Klistra in engångskoden du fick av hundens ägare.</Text>
        <TextInput value={code} editable={!busy} accessibilityLabel="Engångskod" autoCapitalize="none" autoCorrect={false}
          placeholder="Engångskod" style={s.input} onChangeText={value => { setCode(value); setPreview(undefined); }} />
        {!preview ? <PrimaryButton title="Kontrollera kod" disabled={busy || !inviteCode(code)}
          onPress={() => void run(async () => {
            const match = await api.preview(inviteCode(code)!);
            return () => setPreview(match);
          })} /> : <>
          <Text style={s.heading}>{preview.dogName} · {roleLabel(preview.role)}</Text>
          <Text style={s.body}>{limits(preview.role, preview.routines)}</Text>
          <Text style={s.caption}>Ditt visningsnamn och dina loggar syns för andra i profilen. Ägaren kan även läsa ditt konto-ID. Dina loggar finns kvar när du lämnar men raderas med ditt konto.</Text>
          <Text style={s.label}>Välj ett visningsnamn</Text>
          <TextInput value={alias} editable={!busy} maxLength={24} accessibilityLabel="Visningsnamn" placeholder="Till exempel Kim" style={s.input} onChangeText={setAlias} />
          {alias.length > 0 && !validAlias(alias) && <Text style={s.caption}>Välj ett annat namn utan specialtecken.</Text>}
          <PrimaryButton title="Be ägaren om åtkomst" disabled={busy || !validAlias(alias)} onPress={accept} />
        </>}
      </View>}
      {active && page === 'today' && dog && <>
        {today ? <>
          <View style={s.card}>
            <Text style={s.heading}>{dog.dogName}</Text>
            <Text style={s.caption}>{roleLabel(dog.role)} · {today.dateKey} · Svensk tid</Text>
            <View style={s.wrap}>{(Object.keys(activityNames) as Activity[]).map(type =>
              <Pressable key={type} accessibilityRole="button" accessibilityLabel={'Logga ' + activityNames[type]} disabled={busy}
                style={({ pressed }) => [s.choice, pressed && s.pressed]} onPress={() =>
                  changeDay(() => api.log(dog.dogId, randomUUID(), type), 'Sparat i loggen · ' + activityNames[type])}>
                <Ionicons name={icons[type]} size={20} color={tokens.colors.primary} />
                <Text style={s.label}>{activityNames[type]}</Text>
              </Pressable>)}</View>
          </View>
          {today.routines.map(row => <View style={s.card} key={row.id}>
            <Text style={s.heading}>{row.label}</Text>
            {row.items.map(item => <Pressable key={item.id} accessibilityRole="checkbox" accessibilityState={{ checked: item.done, disabled: busy }}
              disabled={busy} style={s.row} onPress={() =>
                changeDay(() => api.tick(dog.dogId, row, item), item.done ? 'Bocken är borttagen.' : 'Uppgiften är klar.')}>
              <Ionicons name={item.done ? 'checkmark-circle' : 'ellipse-outline'} color={tokens.colors.primary} size={24} />
              <Text style={[s.fill, s.label]}>{item.label}</Text>
            </Pressable>)}
          </View>)}
          <View style={s.card}>
            <Text style={s.heading}>Senast idag</Text>
            {!today.events.length && <Text style={s.body}>Här syns dagens delade händelser när någon loggar.</Text>}
            {today.events.map(e => <View style={s.row} key={e.id}>
              <Text style={s.caption}>{familyTime(e.occurredAt)}</Text>
              <View style={s.fill}><Text style={s.label}>{activityNames[e.type]}</Text><Text style={s.caption}>{e.actor}</Text></View>
              {e.mine && <Pressable accessibilityRole="button" disabled={busy} style={s.action}
                accessibilityLabel={'Ångra ' + activityNames[e.type] + ' ' + familyTime(e.occurredAt)}
                onPress={() => changeDay(() => api.undo(dog.dogId, e.id), 'Händelsen är borttagen.')}>
                <Text style={s.link}>Ångra</Text>
              </Pressable>}
            </View>)}
          </View>
        </> : !error && <Text style={s.body}>Hämtar dagens händelser…</Text>}
        <QuietButton title="Uppdatera" disabled={busy} onPress={() => refresh()} />
      </>}
    </AppScreen>
  </Modal>;
}

const s = StyleSheet.create({
  heading: { ...tokens.typography.heading, color: tokens.colors.textPrimary },
  body: { ...tokens.typography.body, color: tokens.colors.textPrimary },
  label: { ...tokens.typography.label, color: tokens.colors.textPrimary },
  caption: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  link: { ...tokens.typography.label, color: tokens.colors.primary },
  code: { ...tokens.typography.label, letterSpacing: 1.5, textAlign: 'center', color: tokens.colors.primary, padding: 12, backgroundColor: tokens.colors.selectedSurface, borderRadius: tokens.radius.md },
  notice: { ...tokens.typography.label, color: tokens.colors.primary, padding: 12, backgroundColor: tokens.colors.successSurface, borderRadius: tokens.radius.md },
  card: { marginTop: tokens.spacing.md, padding: tokens.spacing.lg, borderRadius: tokens.radius.lg, backgroundColor: tokens.colors.surface, gap: tokens.spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48 },
  icon: { backgroundColor: tokens.colors.selectedSurface, borderRadius: 22, height: 44, width: 44, alignItems: 'center', justifyContent: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  fill: { flex: 1, minWidth: 0 },
  action: { justifyContent: 'center', minHeight: 44, paddingHorizontal: 6 },
  choice: { flexGrow: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 48, paddingHorizontal: 10, borderWidth: 1, borderColor: tokens.colors.border, borderRadius: tokens.radius.md },
  chosen: { backgroundColor: tokens.colors.selectedSurface, borderColor: tokens.colors.primary },
  pressed: { opacity: 0.65 },
  input: { ...tokens.typography.body, color: tokens.colors.textPrimary, backgroundColor: tokens.colors.background, padding: 12, minHeight: 48, borderRadius: tokens.radius.md },
});
