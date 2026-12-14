import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';

const read = (file) => readFileSync(file, 'utf8');

const AI_STAMP = /\b(?:AI[-\u2010-\u2015\u2212 ](?:genererat|genererad|genererade|skapat|skapad|skrivet|skriven|skrivna)(?:\s+(?:innehåll|text|bild|standardbild|material))?|(?:genererat|genererad|genererade|skapat|skapad|skrivet|skriven|skrivna)\s+(?:av|med)\s+AI|AI\s+har\s+(?:genererat|skapat|skrivit))\b/i;

function typescriptFiles(root) {
  return readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    const path = join(root, entry.name);
    if (entry.isDirectory()) return typescriptFiles(path);
    return /\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

function userFacingStrings(source, fileName = 'copy.tsx') {
  const scriptKind = /\.tsx$/i.test(fileName) ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const file = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, scriptKind);
  const strings = [];
  const visit = (node) => {
    if (ts.isStringLiteralLike(node) || ts.isJsxText(node) || ts.isTemplateLiteralToken(node)) strings.push(node.text);
    ts.forEachChild(node, visit);
  };
  visit(file);
  return strings;
}

function findAiStamps(source, fileName) {
  return userFacingStrings(source, fileName).filter((value) => AI_STAMP.test(value));
}

test('AI-stamp detector catches visible Swedish labels but permits metadata, sources, draft notices and ads', () => {
  for (const phrase of [
    'AI-genererat', 'AI-genererad standardbild', 'AI‑genererat innehåll', 'AI-genererad text',
    'Skapad av AI', 'Skapad med AI', 'Text genererad av AI',
  ]) {
    assert.ok(findAiStamps(`<Text>${phrase}</Text>`).length, `should catch ${phrase}`);
  }
  assert.ok(findAiStamps('<Button accessibilityLabel="AI-genererat innehåll" />').length);
  assert.ok(findAiStamps('<Button accessibilityLabel={`AI-genererat för ${name}`} />').length);
  assert.ok(findAiStamps('<Button accessibilityHint="Text skapad av AI" />').length);
  for (const source of [
    `const ai_origin = 'model-v2';`,
    `<Text>Källa: Jordbruksverket</Text>`,
    `<Text>Utkast – ej granskat eller publicerat</Text>`,
    `<Text>Annons: sponsrat erbjudande</Text>`,
    `<Text>Reklam från Tasslas partner</Text>`,
    `const isAiGenerated = true;`,
    `// AI-genererat innehåll förekommer bara i en intern kommentar`,
    `<Text>Valpens ägares bild</Text>{/* AI-genererat innehåll i inline-kommentar */}`,
  ]) assert.deepEqual(findAiStamps(source), [], source);
});

test('all app and src TypeScript screens, components and copy have no generic AI stamp', () => {
  for (const root of ['app', 'src']) {
    for (const file of typescriptFiles(root)) {
      const matches = findAiStamps(readFileSync(file, 'utf8'), file);
      assert.deepEqual(matches, [], `${file}: ${matches.join('; ')}`);
    }
  }
});
const screens = [
  'home/HomeScreen', 'home/DevelopmentScreen', 'home/DailyProgressScreen', 'home/DevelopmentPreview',
  'training/PublishedTrainingScreen', 'training/TrainingScreen', 'knowledge/KnowledgeScreen',
  'knowledge/FAQScreen', 'knowledge/PuppyChecklistScreen', 'account/AuthCallbackView',
];

test('user-facing screens contain no temporary test, review or standard-image labels or empty marker styles', () => {
  for (const screen of screens) {
    const source = read(`src/features/${screen}.tsx`);
    assert.doesNotMatch(source, /Granskningsdata|Granskningsinnehåll|Standardbild|testläget|Visuell grund|styles\.(?:previewTag|reviewNotice|reviewStatus|reviewInfoDetail|standardBadge)/, screen);
  }
});

test('removing labels does not remove FAQ content, publication gates or actual mutation status', () => {
  const faq = read('src/features/knowledge/FAQScreen.tsx');
  assert.match(faq, /reviewEnabled \? REVIEW_FAQ\.filter/);
  assert.match(faq, /Inga frågor publicerade ännu/);
  const checklist = read('src/features/knowledge/PuppyChecklistScreen.tsx');
  assert.match(checklist, /EXPO_PUBLIC_TASSLA_REVIEW_CONTENT === 'true'/);
  assert.match(checklist, /loadedCatalog = reviewEnabled\s*\?/);
  assert.doesNotMatch(checklist, /reviewInfoOpen|Visa information om checklistorna/);
  assert.match(checklist, /Det gick inte att kontrollera om ändringen sparades/);
  const training = read('src/features/training/PublishedTrainingScreen.tsx');
  assert.match(training, /completeTrainingStepForMode/);
  assert.match(training, /resetReviewTrainingProgram/);
  assert.match(read('src/features/knowledge/DraftContentPreview.tsx'), /Utkast – ej granskat eller publicerat/);
});

test('visual fixtures record provenance outside the app and add no banner height', () => {
  for (const file of ['app.tsx', 'ui-r02-04-app.tsx', 'vision-r02-home-panels-app.tsx']) {
    const source = read(`tools/visual-check/${file}`);
    assert.doesNotMatch(source, /Granskningsdata|testID="review-banner"|styles\.fixtureStatus|styles\.reviewBanner/, file);
  }
});
