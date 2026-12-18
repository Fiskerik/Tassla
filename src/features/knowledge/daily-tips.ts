import type { PublishedFaq } from '../../data/workspace-data';

export type Tip = {
  id: string;
  category: 'question' | 'food';
  title: string;
  answer: string;
  sources: readonly string[];
  urgent?: boolean;
  puppyOnly?: boolean;
  draft?: boolean;
};

export function tipsForDay(today: string, ageWeeks: number | null, beforeHome: boolean,
  published: readonly PublishedFaq[], drafts: readonly Tip[]): Tip[] {
  const day = Date.parse(today + 'T00:00:00Z') / 86400000;
  if (!Number.isInteger(day)) return [];
  const eligible = drafts.filter((item) => !item.puppyOnly || (ageWeeks !== null && ageWeeks >= 0 && ageWeeks < 52));
  const questions = eligible.filter((item) => item.category === 'question');
  const live = published.filter((faq) => faq.context === (beforeHome ? 'before_homecoming' : 'by_age'))
    .map((faq): Tip => ({ id: faq.id, title: faq.question, answer: faq.answer, sources: faq.sources, category: 'question' }))
    .sort((a, b) => a.id.localeCompare(b.id));
  const pool = questions.length ? questions : live;
  const food = eligible.filter((item) => item.category === 'food');
  return [pool, food].flatMap((items) => items.length ? [items[((day % items.length) + items.length) % items.length]] : []);
}
