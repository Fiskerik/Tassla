import type { HomeContent } from '../../data/app-data';

const topicTitles = ['Vardag', 'Träning', 'Skötsel och hälsa', 'Fler guider'] as const;
type GuideTopic = (typeof topicTitles)[number];

const topicBySlug = new Map<string, GuideTopic>([
  ['daily-log-routines', 'Vardag'],
  ['first-week', 'Vardag'],
  ['forsta-dygnet-hemma', 'Vardag'],
  ['valpens-somn', 'Vardag'],
  ['being-alone-guide', 'Träning'],
  ['environment-checklist', 'Träning'],
  ['rumsrenhet', 'Träning'],
  ['handling-guide', 'Skötsel och hälsa'],
  ['health-records-guide', 'Skötsel och hälsa'],
  ['weight-history-guide', 'Skötsel och hälsa'],
]);

export function groupLibraryGuides<T extends Pick<HomeContent, 'slug'>>(guides: readonly T[]) {
  const sections = topicTitles.map((title) => ({ title, guides: [] as T[] }));
  const sectionByTopic = new Map(sections.map((section) => [section.title, section.guides]));

  for (const guide of guides) {
    const topic = topicBySlug.get(guide.slug ?? '') ?? 'Fler guider';
    sectionByTopic.get(topic)?.push(guide);
  }

  return sections.filter((section) => section.guides.length > 0);
}
