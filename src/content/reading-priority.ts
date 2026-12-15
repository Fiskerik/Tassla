import type { HomeContent } from '../data/app-data';

export type ReadingMatch =
  | { kind: 'homecoming' }
  | { kind: 'range'; min: number; max: number }
  | { kind: 'from'; min: number }
  | { kind: 'general' };

export function ageMatch(min: number, max: number | null): ReadingMatch {
  if (max !== null) return { kind: 'range', min, max };
  return min > 0 ? { kind: 'from', min } : { kind: 'general' };
}

const priority = { homecoming: 0, range: 1, from: 2, general: 3 };

export function compareMatches(left: ReadingMatch, right: ReadingMatch) {
  if (left.kind === 'range' && right.kind === 'range') {
    return (left.max - left.min) - (right.max - right.min);
  }
  return priority[left.kind] - priority[right.kind];
}

function compareId(left: string, right: string) {
  return left < right ? -1 : left > right ? 1 : 0;
}

export function compareReading(left: HomeContent, right: HomeContent) {
  const a = left.readingMatch;
  const b = right.readingMatch;
  // Review fixtures without a real match stay behind published matches.
  const rank = a && b ? compareMatches(a, b) : Number(Boolean(b)) - Number(Boolean(a));
  return rank || compareId(left.contentId, right.contentId) || right.version - left.version || compareId(left.id, right.id);
}

export function readingReason(match?: ReadingMatch): string | undefined {
  if (match?.kind === 'homecoming') return 'Inför hemkomsten';
  if (match?.kind === 'from') return `Från ${match.min} ${match.min === 1 ? 'vecka' : 'veckor'}`;
  if (match?.kind === 'range') {
    if (match.min === match.max) return `${match.min} ${match.min === 1 ? 'vecka' : 'veckor'}`;
    return `${match.min}–${match.max} veckor`;
  }
  return undefined;
}
