import type { SupabaseClient } from '@supabase/supabase-js';
import { withRequestDeadline } from '../../data/workspace-data';

export type Role = 'family' | 'sitter';
export type Invitation = { code: string; expiresAt: string };
export type Preview = { dogName: string; role: Role; routines: boolean; expiresAt: string };
type Membership = { role: Role; routines: boolean; nickname: string; pending: boolean; expiresAt: string | null };
export type Access = Omit<Membership, 'nickname'> & { id: string; nickname: string | null };
export type SharedDog = Membership & { check: string; dogId: string; dogName: string };
export type OwnerDog = { dogId: string; dogName: string; role: 'owner' };
export type FamilyDog = SharedDog | OwnerDog;
export const activityNames = {
  food: 'Mat', walk: 'Promenad', pee: 'Kiss', poop: 'Bajs', water: 'Vatten', sleep: 'Somnat', awake: 'Vaknat',
};
export type Activity = keyof typeof activityNames;
export type Today = {
  dateKey: string;
  events: { id: string; type: Activity; occurredAt: string; actor: string; mine: boolean }[];
  routines: { id: string; label: string; revision: number; items: { id: string; label: string; done: boolean }[] }[];
};

export function inviteCode(input: string) {
  const clean = input.replace(/\s/g, '').toLowerCase();
  return /^[a-f0-9]{32}$/.test(clean) ? clean : null;
}

export function validAlias(value: string) {
  return value.trim().length > 0 && value.trim().length <= 24 && !/^(ägare|du|tidigare medlem)$/i.test(value.trim())
    && !/[\p{Cc}\p{Cf}]/u.test(value);
}

export function roleLabel(role: FamilyDog['role']) {
  return role === 'owner' ? 'Ägare' : role === 'family' ? 'Familj' : 'Hundvakt';
}

export function familyTime(value: string, date = false) {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Stockholm', hour: '2-digit', minute: '2-digit', ...(date ? { day: 'numeric', month: 'short' } : {}),
  }).format(new Date(value));
}

export function familyService(client: SupabaseClient) {
  async function rpc<T>(name: string, params: Record<string, unknown> = {}) {
    const { data, error } = await withRequestDeadline(async signal =>
      await client.rpc('family_' + name, params).retry(false).abortSignal(signal));
    if (error || data == null || data === false) throw new Error(error?.code ?? 'unconfirmed');
    return data as T;
  }
  return {
    dogs: () => rpc<SharedDog[]>('dogs'),
    access: (id: string) => rpc<Access[]>('access', { p_dog_id: id }),
    invite: (id: string, role: Role, routines: boolean) =>
      rpc<Invitation>('invite', { p_dog_id: id, p_role: role, p_routines: role === 'family' && routines }),
    preview: (code: string) => rpc<Preview>('preview', { p_code: code }),
    accept: (code: string, alias: string) => rpc<SharedDog>('accept', { p_code: code, p_nickname: alias.trim() }),
    approve: (id: string, member: string) => rpc<true>('approve', { p_dog_id: id, p_id: member }),
    revoke: (id: string, member: string) => rpc<true>('revoke', { p_dog_id: id, p_id: member }),
    leave: (id: string) => rpc<true>('leave', { p_dog_id: id }),
    today: (id: string) => rpc<Today>('today', { p_dog_id: id }),
    log: (id: string, event: string, type: Activity) => rpc<true>('log', { p_dog_id: id, p_event_id: event, p_type: type }),
    undo: (id: string, event: string) => rpc<true>('undo', { p_dog_id: id, p_event_id: event }),
    tick: (id: string, row: Today['routines'][number], item: Today['routines'][number]['items'][number]) =>
      rpc<true>('tick', { p_dog_id: id, p_day_id: row.id, p_item_id: item.id, p_revision: row.revision, p_done: !item.done }),
  };
}
