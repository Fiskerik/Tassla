import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Image, StyleSheet, Text, TextInput, View } from 'react-native';
import type { SupabaseClient } from '@supabase/supabase-js';
import { File, Paths } from 'expo-file-system';
import { randomUUID } from 'expo-crypto';
import { launchImageLibraryAsync } from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { MessageCard, PrimaryButton, QuietButton } from '../../components/AppPrimitives';
import { withRequestDeadline } from '../../data/workspace-data';
import { tokens } from '../../theme/tokens';
import { LifeTimeline, type TimelineProps } from './LifeTimeline';
import type { Memory } from './life-timeline';

export type AlbumView = {
  rows: readonly Memory[]; more: boolean; busy: boolean; error: string; editing: boolean; pagingError: boolean;
  composer: React.ReactNode; loadMore: () => void;
  remove: (id: string) => void; picture: typeof picture;
};
const columns = 'id,created_at,note,photo';
const pageSize = 4;
const picture = (photo: string) => <Image accessible accessibilityLabel="Privat minnesbild" resizeMode="contain"
  source={{ uri: 'data:image/jpeg;base64,' + photo }} style={s.photo} />;

export function MemoryAlbum({ client, dogId, timeline }: {
  client: SupabaseClient; dogId: string; timeline?: Omit<TimelineProps, 'album'>;
}) {
  const [rows, setRows] = useState<Memory[]>([]);
  const [note, setNote] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [more, setMore] = useState(false);
  const [editing, setEditing] = useState(false);
  const pendingId = useRef<string | null>(null);
  const mounted = useRef(true);
  const locked = useRef(false);

  async function run(task: () => Promise<void>, problem: string) {
    if (locked.current || !mounted.current) return;
    locked.current = true;
    setError(''); setStatus(''); setBusy(true);
    try { await task(); }
    catch { if (mounted.current) setError(problem); }
    finally { locked.current = false; if (mounted.current) setBusy(false); }
  }
  const load = useCallback(async (offset: number) => {
    const { data, error: failure } = await withRequestDeadline(async signal =>
      await client.from('dog_memories').select(columns).eq('dog_id', dogId)
        .order('created_at', { ascending: false }).order('id', { ascending: false })
        .range(offset, offset + pageSize).abortSignal(signal));
    if (failure || !data) throw new Error();
    const page = data.slice(0, pageSize);
    setRows(old => offset ? [...old, ...page.filter(x => !old.some(item => item.id === x.id))] : page);
    setMore(data.length > pageSize);
  }, [client, dogId]);
  useEffect(() => {
    mounted.current = true;
    const start = setTimeout(() => { void run(() => load(0), 'Kunde inte hämta minnen.'); }, 0);
    return () => { mounted.current = false; clearTimeout(start); };
  }, [load]);

  function choose() {
    void run(async () => {
      const result = await launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: false, exif: false });
      if (result.canceled) return;
      const image = result.assets[0];
      const context = ImageManipulator.manipulate(image.uri);
      if (Math.max(image.width, image.height) > 720) {
        context.resize(image.width >= image.height ? { width: 720 } : { height: 720 });
      }
      const resized = await context.renderAsync();
      const saved = await resized.saveAsync({ format: SaveFormat.JPEG, compress: 0.65, base64: true });
      // The manipulator creates a separate disposable JPEG in the app cache.
      if (saved.uri !== image.uri && saved.uri.startsWith(Paths.cache.uri + (Paths.cache.uri.endsWith('/') ? '' : '/'))) {
        try { new File(saved.uri).delete(); } catch { /* OS-managed cache. */ }
      }
      if (!saved.base64 || saved.base64.length > 360000) throw new Error();
      setPhoto(saved.base64); pendingId.current = null;
    }, 'Bilden kunde inte läggas till. Prova en mindre bild eller spara bara texten.');
  }
  function save() {
    void run(async () => {
      const id = pendingId.current ?? randomUUID();
      const draft = { id, dog_id: dogId, note: note.trim(), photo };
      pendingId.current = id;
      const result = await withRequestDeadline(async signal =>
        await client.from('dog_memories').insert(draft).select(columns).retry(false).abortSignal(signal).single());
      const confirmed = result.error?.code === '23505'
        ? await withRequestDeadline(async signal => await client.from('dog_memories').select(columns)
          .eq('dog_id', dogId).eq('id', id).abortSignal(signal).single()) : result;
      const value = confirmed.data;
      if (confirmed.error || value?.id !== id || value.note !== draft.note || value.photo !== photo) throw new Error();
      setRows(old => [value, ...old.filter(x => x.id !== id)]);
      pendingId.current = null;
      setPhoto(null); setNote(''); setEditing(false); setStatus('Minnet är sparat.');
    }, 'Kunde inte bekräfta sparandet. Försök igen med samma minne.');
  }
  function remove(id: string) {
    Alert.alert('Ta bort minnet?', 'Texten och eventuell bild tas bort från Tassla.', [
      { text: 'Avbryt', style: 'cancel' },
      { text: 'Ta bort', style: 'destructive', onPress: () => void run(async () => {
        const { data, error: failure } = await withRequestDeadline(async signal =>
          await client.from('dog_memories').delete().eq('dog_id', dogId).eq('id', id)
            .select('id').retry(false).abortSignal(signal).single());
        if (failure || data?.id !== id) throw new Error();
        setRows(old => old.filter(x => x.id !== id)); setStatus('Minnet är borttaget.');
      }, 'Kunde inte bekräfta raderingen. Hämta minnen igen.') },
    ]);
  }
  const olderError = 'Kunde inte hämta äldre minnen.';
  const pagingError = error === olderError;
  const composer = <>
    {(!timeline || editing) && <Text style={s.caption}>Text och eventuell bild sparas på ditt konto. Bara du ser dem, även när du delar vardagen.</Text>}
    {editing ? <>
      <TextInput accessibilityLabel="Skriv ett minne" multiline maxLength={280} value={note} editable={!busy}
        style={s.field} placeholder="Vad vill du komma ihåg?" onChangeText={value => { setNote(value); pendingId.current = null; }} />
      {photo && picture(photo)}
      <QuietButton title={photo ? 'Ta bort bilden' : 'Välj en bild'} disabled={busy}
        onPress={photo ? () => { setPhoto(null); pendingId.current = null; } : choose} />
      <PrimaryButton title="Spara minne" disabled={!note.trim() || busy} onPress={save} />
      <QuietButton title="Avbryt" disabled={busy} onPress={() => {
        setEditing(false); setPhoto(null); setNote(''); pendingId.current = null;
      }} />
    </> : <PrimaryButton title="Nytt minne" disabled={busy} onPress={() => setEditing(true)} />}
    {status && <Text accessibilityLiveRegion="polite" style={s.caption}>{status}</Text>}
    {error && !(timeline && pagingError) && <><MessageCard tone="error">{error}</MessageCard>
      <QuietButton disabled={busy} title="Hämta minnen igen" onPress={() => void run(() => load(0), 'Kunde inte hämta minnen.')} /></>}
  </>;
  const loadMore = () => void run(() => load(rows.length), olderError);
  if (timeline) return <LifeTimeline {...timeline}
    album={{ rows, more, busy, error, editing, pagingError, composer, loadMore, picture, remove }} />;
  return <View style={s.card}>
    <Text accessibilityRole="header" style={s.heading}>Mina minnen</Text>
    {composer}
    {rows.map(row => <View key={row.id} style={s.item}>
      <Text style={s.caption}>{new Date(row.created_at).toLocaleDateString('sv-SE', { dateStyle: 'long' })}</Text>
      {row.photo && picture(row.photo)}
      <Text style={s.body}>{row.note}</Text>
      <QuietButton title="Ta bort minne" disabled={busy} onPress={() => remove(row.id)} />
    </View>)}
    {more && <QuietButton title="Visa äldre minnen" disabled={busy} onPress={loadMore} />}
  </View>;
}

const s = StyleSheet.create({
  heading: { ...tokens.typography.heading, color: tokens.colors.textPrimary },
  body: { ...tokens.typography.body, color: tokens.colors.textPrimary },
  caption: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  card: { marginTop: tokens.spacing.md, padding: tokens.spacing.lg, borderRadius: tokens.radius.lg, backgroundColor: tokens.colors.surface, gap: tokens.spacing.sm },
  field: { ...tokens.typography.body, minHeight: 92, borderRadius: tokens.radius.md, padding: 12, color: tokens.colors.textPrimary, backgroundColor: tokens.colors.background },
  item: { borderTopWidth: 1, borderColor: tokens.colors.border, paddingTop: 12, gap: 8 },
  photo: { width: '100%', height: 208, borderRadius: tokens.radius.md },
});
