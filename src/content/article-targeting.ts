import { ageMatch, compareMatches, type ReadingMatch } from './reading-priority.ts';

export type ArticleRule = {
  rule_key: string;
  min_age_weeks: number;
  max_age_weeks: number | null;
  event_kind: 'none' | 'expected_homecoming';
  start_days: number | null;
  end_days: number | null;
};

export function validCalendarDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}

export function articleMatch(rules: unknown, ageWeeks: number | null, expectedDate: string | null, today: string): ReadingMatch | undefined {
  if (!Array.isArray(rules) || !validCalendarDate(today)) return undefined;
  if (ageWeeks !== null && (!Number.isInteger(ageWeeks) || ageWeeks < 0)) return undefined;
  let best: ReadingMatch | undefined;
  for (const rule of rules) {
    if (!rule || typeof rule !== 'object') continue;
    const { min_age_weeks: min, max_age_weeks: max, event_kind: event, start_days: start, end_days: end } = rule;
    if (!Number.isInteger(min) || min < 0 || (max !== null && (!Number.isInteger(max) || max < min))) continue;
    if (ageWeeks === null ? min !== 0 || max !== null : ageWeeks < min || (max !== null && ageWeeks > max)) continue;
    if (event === 'none') {
      if (start !== null || end !== null) continue;
      const match = ageMatch(min, max);
      const order = best ? compareMatches(match, best) : -1;
      if (order < 0 || (order === 0 && best && 'min' in best && min > best.min)) best = match;
      continue;
    }
    if (event !== 'expected_homecoming' || !validCalendarDate(expectedDate)
      || !Number.isInteger(start) || !Number.isInteger(end) || start < -365 || end < start || end > 0) continue;
    // UTC midnights compare date labels, avoiding local DST-length days.
    const days = (Date.parse(`${today}T00:00:00Z`) - Date.parse(`${expectedDate}T00:00:00Z`)) / 86_400_000;
    if (days >= start && days <= end) return { kind: 'homecoming' };
  }
  return best;
}

export function matchesArticleRules(rules: unknown, ageWeeks: number | null, expectedDate: string | null, today: string): boolean {
  return articleMatch(rules, ageWeeks, expectedDate, today) !== undefined;
}

export type DogSex = 'male' | 'female';
