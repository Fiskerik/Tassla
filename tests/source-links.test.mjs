import { uniqueContentSources } from '../src/features/knowledge/source-links.ts';
import { test } from 'node:test';
import { deepStrictEqual } from 'node:assert';

test('collapse equivalent HTTPS links, keep different documents and non-link references', () => {
  deepStrictEqual(uniqueContentSources(['https://EXAMPLE.org', 'https://example.org/', 'https://example.org/a',
    'https://example.org/b', 'repo://one', 'repo://one', '']), [
    'https://example.org/', 'https://example.org/a', 'https://example.org/b', 'repo://one',
  ]);
});

test('internal code references are readable and do not become links', () => {
  deepStrictEqual(uniqueContentSources(['repo://src/features/puppy-log/README.md', 'repo://src/features/puppy-log/LogScreen.tsx']), ['Tassla · Vardagslogg']);
});
