/** Return a normalized public HTTPS URL, or null so repository references stay plain text. */
export function getSafeContentSourceUrl(source: string): string | null {
  if (typeof source !== 'string' || source.length === 0 || source !== source.trim()) return null;
  try {
    const url = new URL(source);
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) return null;
    return url.href;
  } catch {
    return null;
  }
}

const REVIEWED_SOURCE_TITLES: Readonly<Record<string, string>> = {
  "https://www.rspca.org.uk/adviceandwelfare/pets/dogs/behaviour/understanding": "Understanding Your Dog's Body Language",
  "https://www.bluecross.org.uk/advice/dog/behaviour-and-training/preventing-separation-anxiety-in-puppies": "Preventing separation anxiety in puppies",
  "https://avsab.org/resources/position-statements/": "Position Statements and Handouts for the public",
  'https://www.rspca.org.uk/adviceandwelfare/pets/dogs/health/puppycare': 'Caring For Your Puppy - 6 weeks to 12 months',
  'https://www.rspca.org.uk/adviceandwelfare/pets/dogs/environment': 'Creating a Good Home For Your Dog',
  'https://www.rspca.org.uk/adviceandwelfare/pets/dogs/training/leftalone': 'How to Train Your Dog to Stay Home Alone',
  'https://www.rspca.org.uk/adviceandwelfare/pets/dogs/training/come': 'Train Your Dog To Come When Called',
  'https://www.dogstrust.org.uk/dog-advice/training/home/create-routine': 'How to get your dog into a routine',
  'https://www.dogstrust.org.uk/dog-advice/getting-dog/dog-ready/when-you-have-children': 'Getting a dog when you have children',
  'https://avsab.org/wp-content/uploads/2021/08/AVSAB-Humane-Dog-Training-Position-Statement-2021.pdf': 'Position Statement on Humane Dog Training',
  'https://avsab.org/wp-content/uploads/2024/12/Puppy-Socialization-Position-Statement-FINAL.pdf': 'AVSAB Puppy Socialization Position Statement',
};

const SOURCE_PUBLISHERS: Readonly<Record<string, string>> = {
  'rspca.org.uk': 'RSPCA',
  'dogstrust.org.uk': 'Dogs Trust',
  'avsab.org': 'Avsab',
  'bluecross.org.uk': 'Blue Cross',
};

/** Known publishers use a short label; unknown safe sources keep their host. */
export function getContentSourceLabel(source: string): string | null {
  const url = getSafeContentSourceUrl(source);
  if (!url) return null;
  const hostname = new URL(url).hostname.replace(/^www\./, '');
  return SOURCE_PUBLISHERS[hostname] ?? hostname;
}

export interface ContentSourceMetadata { url: string; title: string; publisher: string; }

/** Resolve only URLs with reviewed title metadata and a recognized exact publisher host. */
export function getContentSourceMetadata(source: string): ContentSourceMetadata | null {
  const url = getSafeContentSourceUrl(source);
  if (!url) return null;
  const title = REVIEWED_SOURCE_TITLES[url];
  if (!title) return null;
  const hostname = new URL(url).hostname.replace(/^www\./, '');
  const publisher = SOURCE_PUBLISHERS[hostname];
  return publisher ? { url, title, publisher } : null;
}

const APP_REFERENCES: ReadonlyMap<string, string> = new Map([
  ['repo://src/features/puppy-log/README.md', 'Tassla · Vardagslogg'],
  ['repo://src/features/puppy-log/LogScreen.tsx', 'Tassla · Vardagslogg'],
  ['repo://src/features/health/README.md', 'Tassla · Hälsa'],
  ['repo://src/features/health/HealthScreen.tsx', 'Tassla · Hälsa'],
  ['repo://src/features/health/HealthHistoryScreen.tsx', 'Tassla · Hälsohistorik'],
]);

/** Keep public documents distinct and group internal implementation references by feature. */
export function uniqueContentSources(sources: readonly string[]): string[] {
  return [...new Set(sources.filter((source) => source.trim()).map((source) => getSafeContentSourceUrl(source) ?? APP_REFERENCES.get(source) ?? source))];
}
