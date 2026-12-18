import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { automaticDogAge } from '../src/features/onboarding/dog.ts';
import { developmentTitle } from '../src/features/home/development-title.ts';

const developmentScreen = readFileSync(new URL('../src/features/home/DevelopmentScreen.tsx', import.meta.url), 'utf8');

test('development title does not duplicate a trailing s in the dog name', () => {
  assert.equal(developmentTitle('Doos'), 'Doos utveckling');
  assert.equal(developmentTitle('Luna'), 'Lunas utveckling');
});

test('development uses the chronological age and broad phase from the dog profile dates', () => {
  assert.deepEqual(automaticDogAge('2026-01-01', '2026-03-19'), {
    unit: 'weeks', unitLabel: 'veckor', value: 11, label: '11 veckor', stage: 'VALP',
  });
  assert.deepEqual(automaticDogAge('2026-01-01', '2026-07-01'), {
    unit: 'months', unitLabel: 'månader', value: 6, label: '6 månader', stage: 'UNGHUND',
  });
  assert.deepEqual(automaticDogAge('2026-01-01', '2028-01-01'), {
    unit: 'years', unitLabel: 'år', value: 2, label: '2 år', stage: 'VUXEN',
  });
  assert.deepEqual(automaticDogAge('2020-01-01', '2026-01-01'), {
    unit: 'years', unitLabel: 'år', value: 6, label: '6 år', stage: 'VUXEN',
  });
});

test('missing, invalid and future birth dates do not produce a development age', () => {
  assert.equal(automaticDogAge(null, '2026-03-19'), null);
  assert.equal(automaticDogAge('2026-02-30', '2026-03-19'), null);
  assert.equal(automaticDogAge('2026-03-20', '2026-03-19'), null);
});

test('development shows age once and keeps optional phase suggestions behind a closed disclosure', () => {
  assert.match(developmentScreen, /titleVariant="screen"/);
  assert.match(developmentScreen, /testID="development-age-label"/);
  assert.match(developmentScreen, /testID="development-age-timeline"/);
  assert.match(developmentScreen, /accessibilityState=\{\{ expanded: phaseSuggestionsExpanded \}\}/);
  assert.match(developmentScreen, /aria-expanded=\{phaseSuggestionsExpanded\}/);
  assert.match(developmentScreen, /useState\(false\)/);
  assert.doesNotMatch(developmentScreen, /AgeArc|development-age-arc|development-age-journey|DU ÄR HÄR/);
  assert.ok(developmentScreen.indexOf('testID="development-guides"') < developmentScreen.indexOf('testID="development-phase-suggestions"'));
  assert.match(developmentScreen, /testID="development-phase-suggestions"/);
  assert.match(developmentScreen, /Förslag för fasen/);
  assert.match(developmentScreen, /onOpenGuide\(guide\.id\)/);
  assert.match(developmentScreen, /<ContentSources sources=\{phase\.sources/);
  assert.doesNotMatch(developmentScreen, /Nästa milstolpar|generalDevelopmentMilestones/);
});

test('development reuses the article image and focal point and animates only context changes', () => {
  assert.match(developmentScreen, /knowledgeImageForGuide\(guide\) \?\? editorialImageForGuide\(guide\)/);
  assert.match(developmentScreen, /knowledgeImageFocusForGuide\(guide, image\)/);
  assert.match(developmentScreen, /<ScreenTransition transitionKey=\{context\}/);
});
