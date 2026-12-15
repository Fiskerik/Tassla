import { validCalendarDate, type DogSex } from '../content/article-targeting';
import type { ReadingMatch } from '../content/reading-priority';
import type { SupabaseClient } from '@supabase/supabase-js';
import { selectContent } from '../content/select-content';

export interface OwnedDog {
  expected_homecoming_date?: string | null;
  sex?: DogSex | null;
  id: string;
  name: string;
  breed_id: string;
  birth_date: string;
  age_display_unit: AgeDisplayUnit;
}

export type AgeDisplayUnit = 'weeks' | 'months' | 'years';

export interface OwnedDogProfileChanges {
  expected_homecoming_date?: string | null;
  sex?: DogSex | null;
  name: string;
  breed_id: string;
  birth_date: string;
  age_display_unit: AgeDisplayUnit;
}

export interface OwnedDogAttribution {
  code: string;
  name: string;
}

export type DogAttributionWriteOutcome =
  | { status: 'saved'; value: OwnedDogAttribution | null }
  | { status: 'failed' | 'unknown' };

export interface BreedOption {
  id: string;
  name: string;
}

export type DogProfileWriteOutcome = { status: 'saved'; value: OwnedDog } | { status: 'failed' | 'unknown' };

export type OwnedDogDeletionOutcome =
  | { status: 'deleted'; ownedDogs: OwnedDog[] | null }
  | { status: 'present'; ownedDogs: OwnedDog[] }
  | { status: 'unknown'; ownedDogs: OwnedDog[] | null };

export class RetiredDogCreationRequestError extends Error {
  readonly code = 'DOG_CREATION_REQUEST_RETIRED';

  constructor() {
    super('This dog creation request belongs to a deleted dog profile.');
    this.name = 'RetiredDogCreationRequestError';
  }
}

export interface HomeContent {
  slug?: string;
  recommended?: boolean;
  readingMatch?: ReadingMatch;
  /** Published content-version ID; stable for the selected version. */
  id: string;
  contentId: string;
  version: number;
  title: string;
  body: string;
  contentType: 'article' | 'guide' | 'checklist' | 'training_program';
  sources: readonly string[];
  isAiGenerated: boolean;
}

const DOG_REQUEST_DEADLINE_MS = 12_000;

interface ContentVersionRow {
  id: string;
  content_id: string;
  version: number;
  status: string;
  title: string;
  body: string;
  min_age_weeks: number;
  max_age_weeks: number | null;
  sources: string[];
  is_ai_generated: boolean;
  content_items: { slug: string; content_type: string };
  content_breed_targets: { breed_id: string }[];
}

export async function fetchOwnedDog(client: SupabaseClient): Promise<OwnedDog | null> {
  return withRequestDeadline(async (signal) => {
    const { data, error } = await client
      .from('dogs')
      .select('id,name,breed_id,birth_date,age_display_unit,expected_homecoming_date,sex')
      .abortSignal(signal)
      .maybeSingle();
    if (error) throw new Error('Could not load the dog profile');
    if (data === null) return null;
    if (!isOwnedDog(data)) throw new Error('Dog profile response did not match the database contract');
    return data;
  });
}

export async function fetchOwnedDogs(client: SupabaseClient): Promise<OwnedDog[]> {
  return withRequestDeadline(async (signal) => {
    const { data, error } = await client.from('dogs')
      .select('id,name,breed_id,birth_date,age_display_unit,expected_homecoming_date,sex')
      .order('created_at', { ascending: true })
      .order('id', { ascending: true })
      .abortSignal(signal);
    if (error || !data) throw new Error('Could not load dog profiles');
    if (!data.every(isOwnedDog)) throw new Error('Dog profile list did not match the database contract');
    return data;
  });
}

export async function fetchOwnedDogById(client: SupabaseClient, dogId: string): Promise<OwnedDog | null> {
  return withRequestDeadline(async (signal) => {
    const { data, error } = await client.from('dogs')
      .select('id,name,breed_id,birth_date,age_display_unit,expected_homecoming_date,sex')
      .eq('id', dogId)
      .abortSignal(signal)
      .maybeSingle();
    if (error) throw new Error('Could not check dog profile status');
    if (data === null) return null;
    if (!isOwnedDog(data) || data.id !== dogId) throw new Error('Dog profile status did not match the database contract');
    return data;
  });
}

export async function deleteOwnedDogProfile(
  client: SupabaseClient,
  dogId: string,
  isCurrentScope: () => boolean = () => true,
): Promise<OwnedDogDeletionOutcome> {
  if (!isUuid(dogId) || !isCurrentScope()) return { status: 'unknown', ownedDogs: null };

  let data: unknown;
  let error: unknown;
  try {
    const result = await withRequestDeadline(async (signal) => await client.rpc('delete_owned_dog_profile', {
      requested_dog_id: dogId,
    }).abortSignal(signal));
    data = result.data;
    error = result.error;
  } catch (caught) {
    error = caught;
  }

  if (!error && data === true) {
    if (!isCurrentScope()) return { status: 'deleted', ownedDogs: null };
    let ownedDogs: OwnedDog[] | null = null;
    try {
      const readback = await fetchOwnedDogs(client);
      if (isCurrentScope()) ownedDogs = readback.filter((dog) => dog.id !== dogId);
    } catch { /* RPC success is authoritative. */ }
    return { status: 'deleted', ownedDogs };
  }

  if (!isCurrentScope()) return { status: 'unknown', ownedDogs: null };
  let ownedDogs: OwnedDog[] | null = null;
  try {
    const readback = await fetchOwnedDogs(client);
    if (isCurrentScope()) ownedDogs = readback;
  } catch { /* An unknown response must stay unknown without readback. */ }
  if (!isCurrentScope()) return { status: 'unknown', ownedDogs: null };
  if (!error && data === false) {
    if (ownedDogs?.some((dog) => dog.id === dogId)) return { status: 'present', ownedDogs };
    if (ownedDogs) return { status: 'deleted', ownedDogs };
    return { status: 'unknown', ownedDogs };
  }
  if (ownedDogs && !ownedDogs.some((dog) => dog.id === dogId)) return { status: 'deleted', ownedDogs };
  return { status: 'unknown', ownedDogs };
}

export async function checkOwnedDogDeletionStatus(
  client: SupabaseClient,
  dogId: string,
  isCurrentScope: () => boolean = () => true,
): Promise<OwnedDogDeletionOutcome> {
  if (!isUuid(dogId) || !isCurrentScope()) return { status: 'unknown', ownedDogs: null };
  const ownedDogs = await fetchOwnedDogs(client);
  if (!isCurrentScope()) return { status: 'unknown', ownedDogs: null };
  return ownedDogs.some((dog) => dog.id === dogId)
    ? { status: 'present', ownedDogs }
    : { status: 'deleted', ownedDogs };
}

export function normalizeDogProfileName(value: string): string | undefined {
  const normalized = value.trim();
  const length = Array.from(normalized).length;
  return length >= 1 && length <= 80 ? normalized : undefined;
}

export function isValidDogBirthDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== value) return false;
  const today = new Date();
  const todayText = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  return value <= todayText;
}

export async function updateOwnedDog(
  client: SupabaseClient,
  dogId: string,
  previous: OwnedDog,
  changes: OwnedDogProfileChanges,
  knownBreeds: readonly BreedOption[],
): Promise<DogProfileWriteOutcome> {
  const name = normalizeDogProfileName(changes.name);
  const selectedBreedExists = knownBreeds.some((breed) => breed.id === changes.breed_id);
  const mayKeepMissingSavedBreed = changes.breed_id === previous.breed_id
    && !knownBreeds.some((breed) => breed.id === previous.breed_id);
  if (previous.id !== dogId || !name || !isValidDogBirthDate(changes.birth_date)
    || (!selectedBreedExists && !mayKeepMissingSavedBreed)
    || !isAgeDisplayUnit(changes.age_display_unit)
    || (changes.expected_homecoming_date != null && !validCalendarDate(changes.expected_homecoming_date))
    || (changes.sex != null && changes.sex !== 'male' && changes.sex !== 'female')) {
    return { status: 'failed' };
  }
  const fields = { name, breed_id: changes.breed_id, birth_date: changes.birth_date, age_display_unit: changes.age_display_unit,
    expected_homecoming_date: changes.expected_homecoming_date ?? null, sex: changes.sex ?? null };
  const desired = { id: dogId, ...fields };
  let failure: unknown = null;
  try {
    const result = await withRequestDeadline(async (signal) => {
      let query = client.from('dogs')
      .update(fields)
      .eq('id', dogId)
      .eq('name', previous.name)
      .eq('breed_id', previous.breed_id)
      .eq('birth_date', previous.birth_date)
      .eq('age_display_unit', previous.age_display_unit);
      query = previous.expected_homecoming_date == null ? query.is('expected_homecoming_date', null) : query.eq('expected_homecoming_date', previous.expected_homecoming_date);
      query = previous.sex == null ? query.is('sex', null) : query.eq('sex', previous.sex);
      return await query.abortSignal(signal)
      .select('id,name,breed_id,birth_date,age_display_unit,expected_homecoming_date,sex')
      .maybeSingle();
    });
    if (!result.error && isOwnedDog(result.data) && matchesDogProfile(result.data, desired)) {
      return { status: 'saved', value: result.data };
    }
    failure = result.error ?? new Error('Dog profile update did not return the requested profile');
  } catch (error) {
    failure = error;
  }

  try {
    const current = await fetchOwnedDogById(client, dogId);
    if (current && matchesDogProfile(current, desired)) return { status: 'saved', value: current };
    if (current && matchesDogProfile(current, previous) && isDefiniteClientRejection(failure)) return { status: 'failed' };
    return { status: 'unknown' };
  } catch {
    return { status: 'unknown' };
  }
}

export async function fetchBreeds(client: SupabaseClient): Promise<BreedOption[]> {
  return withRequestDeadline(async (signal) => {
    const { data, error } = await client.from('breeds')
      .select('id,name')
      .order('name')
      .abortSignal(signal);
    if (error || !data) throw new Error('Could not load breeds');
    return data;
  });
}

export async function createDog(
  client: SupabaseClient,
  input: { name: string; breedId: string; birthDate: string; kennelCode?: string | null; expectedHomecomingDate?: string | null; sex?: DogSex | null },
  requestId: string,
): Promise<string> {
  if (!isUuid(requestId)) throw new Error('Dog profile request could not be confirmed');
  return withRequestDeadline(async (signal) => {
    const { data, error } = await client.rpc('create_dog_with_homecoming', {
      dog_name: input.name.trim(),
      dog_breed_id: input.breedId,
      dog_birth_date: input.birthDate,
      kennel_code: input.kennelCode?.trim().toUpperCase() || null,
      request_id: requestId,
      expected_homecoming_date: input.expectedHomecomingDate ?? null,
      dog_sex: input.sex ?? null,
    }).abortSignal(signal);
    if (error) {
      if (/invalid kennel code/i.test(error.message)) throw new Error('Invalid kennel code');
      if (error.code === 'PT001' && error.message === 'Dog creation request has been retired') {
        throw new RetiredDogCreationRequestError();
      }
      throw new Error('Could not create the dog profile');
    }
    if (typeof data !== 'string' || !data) throw new Error('Dog profile creation could not be confirmed');
    return data;
  });
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export async function ownedDogAttributionMatches(
  client: SupabaseClient,
  dogId: string,
  kennelCode: string | null,
): Promise<boolean> {
  return withRequestDeadline(async (signal) => {
    const { data, error } = await client.rpc('owned_dog_attribution_matches', {
      requested_dog_id: dogId,
      requested_kennel_code: kennelCode,
    }).abortSignal(signal);
    if (error || typeof data !== 'boolean') throw new Error('Could not check the dog source');
    return data;
  });
}

export async function fetchOwnedDogAttribution(
  client: SupabaseClient,
  dogId: string,
): Promise<OwnedDogAttribution | null> {
  return withRequestDeadline(async (signal) => {
    const { data, error } = await client.rpc('owned_dog_attribution_details', {
      requested_dog_id: dogId,
    }).abortSignal(signal);
    if (error) throw new Error('Could not load the dog source');
    if (!Array.isArray(data)) throw new Error('Dog source response did not match the database contract');
    if (data.length === 0) return null;
    const row = data[0] as Record<string, unknown>;
    if (typeof row.code !== 'string' || typeof row.name !== 'string') {
      throw new Error('Dog source response did not match the database contract');
    }
    return { code: row.code, name: row.name };
  });
}

export async function updateOwnedDogAttribution(
  client: SupabaseClient,
  dogId: string,
  kennelCode: string | null,
): Promise<DogAttributionWriteOutcome> {
  let result: { data: unknown; error: unknown };
  try {
    result = await withRequestDeadline(async (signal) => await client.rpc('set_owned_dog_attribution', {
      requested_dog_id: dogId,
      requested_kennel_code: kennelCode?.trim().toUpperCase() || null,
    }).abortSignal(signal));
  } catch {
    return { status: 'unknown' };
  }
  if (result.error || result.data !== true) return { status: 'failed' };
  try {
    const value = await fetchOwnedDogAttribution(client, dogId);
    if (kennelCode !== null && value === null) return { status: 'unknown' };
    return { status: 'saved', value };
  } catch {
    return { status: 'unknown' };
  }
}

async function withRequestDeadline<T>(request: (signal: AbortSignal) => Promise<T>): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), DOG_REQUEST_DEADLINE_MS);
  try {
    return await request(controller.signal);
  } finally {
    clearTimeout(timeout);
  }
}

function isOwnedDog(value: unknown): value is OwnedDog {
  if (!value || typeof value !== 'object') return false;
  const row = value as Record<string, unknown>;
  return typeof row.id === 'string' && row.id.length > 0
    && typeof row.name === 'string' && normalizeDogProfileName(row.name) === row.name
    && typeof row.breed_id === 'string' && row.breed_id.length > 0
    && typeof row.birth_date === 'string' && isValidDogBirthDate(row.birth_date)
    && isAgeDisplayUnit(row.age_display_unit)
    && (row.expected_homecoming_date == null || validCalendarDate(row.expected_homecoming_date))
    && (row.sex == null || row.sex === 'male' || row.sex === 'female');
}

function isAgeDisplayUnit(value: unknown): value is AgeDisplayUnit {
  return value === 'weeks' || value === 'months' || value === 'years';
}

function matchesDogProfile(current: OwnedDog, expected: OwnedDogProfileChanges & Pick<OwnedDog, 'id'>): boolean {
  return current.id === expected.id && current.name === expected.name
    && current.breed_id === expected.breed_id && current.birth_date === expected.birth_date
    && current.age_display_unit === expected.age_display_unit
    && (current.expected_homecoming_date ?? null) === (expected.expected_homecoming_date ?? null)
    && (current.sex ?? null) === (expected.sex ?? null);
}

function isDefiniteClientRejection(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const record = error as Record<string, unknown>;
  if (typeof record.status === 'number' && record.status >= 400 && record.status < 500) return true;
  return typeof record.code === 'string' && (/^[0-9A-Z]{5}$/.test(record.code) || /^PGRST\d{3}$/.test(record.code));
}

export async function fetchHomeContent(client: SupabaseClient, dog: OwnedDog, ageWeeks: number): Promise<HomeContent[]> {
  const { data, error } = await client
    .from('content_versions')
    .select('id,content_id,version,status,title,body,min_age_weeks,max_age_weeks,sources,is_ai_generated,content_items!inner(slug,content_type),content_breed_targets(breed_id)')
    .eq('status', 'published')
    .lte('min_age_weeks', ageWeeks)
    .or(`max_age_weeks.is.null,max_age_weeks.gte.${ageWeeks}`);
  if (error || !data) throw new Error('Could not load published content');

  const rows: unknown = data;
  if (!Array.isArray(rows) || !rows.every(isContentVersionRow)) {
    throw new Error('Published content response did not match the database contract');
  }

  const selectableRows = rows.filter((item) => item.content_items.slug !== 'before-homecoming');
  const versions = selectableRows.map((item) => ({
    id: item.id,
    contentId: item.content_id,
    version: item.version,
    status: 'published' as const,
    minAgeWeeks: item.min_age_weeks,
    maxAgeWeeks: item.max_age_weeks,
    breedIds: item.content_breed_targets.map((target) => target.breed_id),
  }));
  const selected = selectContent(versions, ageWeeks, dog.breed_id);
  const byId = new Map(selectableRows.map((item) => [item.id, item]));

  return selected.flatMap((version) => {
    const item = byId.get(version.id);
    const contentType = item?.content_items.content_type;
    if (!item || !contentType || !isContentType(contentType)) return [];
    return [{ id: item.id, contentId: item.content_id, version: item.version, title: item.title, body: item.body, contentType, sources: item.sources, isAiGenerated: item.is_ai_generated }];
  });
}

function isContentVersionRow(value: unknown): value is ContentVersionRow {
  if (!value || typeof value !== 'object') return false;
  const row = value as Record<string, unknown>;
  const parent = row.content_items;
  const targets = row.content_breed_targets;
  return typeof row.id === 'string'
    && typeof row.content_id === 'string'
    && typeof row.version === 'number'
    && row.status === 'published'
    && typeof row.title === 'string'
    && typeof row.body === 'string'
    && typeof row.min_age_weeks === 'number'
    && (typeof row.max_age_weeks === 'number' || row.max_age_weeks === null)
    && typeof row.is_ai_generated === 'boolean'
    && Array.isArray(row.sources) && row.sources.every((source) => typeof source === 'string')
    && !!parent && typeof parent === 'object' && !Array.isArray(parent)
    && typeof (parent as Record<string, unknown>).slug === 'string'
    && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test((parent as Record<string, unknown>).slug as string)
    && typeof (parent as Record<string, unknown>).content_type === 'string'
    && Array.isArray(targets)
    && targets.every((target) => !!target && typeof target === 'object'
      && typeof (target as Record<string, unknown>).breed_id === 'string');
}

function isContentType(value: string): value is HomeContent['contentType'] {
  return value === 'article' || value === 'guide' || value === 'checklist' || value === 'training_program';
}
