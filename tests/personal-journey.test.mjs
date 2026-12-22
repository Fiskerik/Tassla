import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { weekTheme } from '../src/features/home/weekly-journey.ts';
import { automaticTrack, breedTrack, eligible, personalPrograms, programGuide, trainingPath } from '../src/features/training/personal-programs.ts';
import { trainingImageForVersion, trainingProgramImage } from '../src/features/training/training-program-image.ts';

const catalog = JSON.parse(readFileSync(new URL('../src/features/training/journey-programs.json', import.meta.url), 'utf8'));
const programs = catalog.map(({ versionId: id }) => ({
  id, currentAgeBreedMatch: true, steps: [{ id: 'a' }, { id: 'b' }], completedStepIds: [],
}));
const ranked = (weeks, choice = null, waiting = false) => personalPrograms(programs, weeks, 'Labrador retriever', choice, waiting);

test('all 45 puppy weeks have individual activities and later stages change with age', () => {
  for (const field of ['title','action','why']) {
    const values = Array.from({ length: 45 }, (_, i) => weekTheme(i + 8)[field]);
    assert.ok(values.every(value => value.trim()));
    assert.equal(new Set(values).size, 45);
  }
  for (const age of [null, -1, 0.5, NaN]) assert.equal(weekTheme(age), null);
  assert.equal(weekTheme(16, true).title, weekTheme(0).title);
  for (const age of [8, 53, 104, 364, 800]) assert.notEqual(weekTheme(age).title, weekTheme(age - 1).title);
});

test('each version has matching goals, ages and imagery, including all pre-existing programs', () => {
  catalog.forEach((p, i) => {
    const guide = programGuide(p.versionId);
    assert.deepEqual([guide.goal, guide.ages, guide.min, guide.max ?? null], [p.goal, p.ages, p.minAgeWeeks, p.maxAgeWeeks]);
    assert.equal(eligible(programs[i], guide.min - 1), false);
    assert.equal(eligible(programs[i], guide.min), true);
    if (guide.max) assert.equal(eligible(programs[i], guide.max + 1), false);
    const image = trainingImageForVersion(p.versionId);
    assert.notEqual(image.key, 'generic');
    assert.deepEqual(image, trainingProgramImage({ content_id:p.versionId.replace(/^72/, '71'), version:1 }));
  });
  for (const id of ['62000000-0000-4000-8000-000000000009','62000000-0000-4000-8000-000000000010',
    '62000000-0000-4000-8000-000000000011','e3176338-849e-54ee-bd9c-ed0a8aa75f64']) assert.ok(programGuide(id)?.goal);
});

test('no guesses for unknown or mixed breeds, manual choice wins without altering the next dog', () => {
  assert.equal(breedTrack('  GOLDEN  RETRIEVER '), 'retrieve');
  assert.equal(breedTrack('Border collie'), 'focus');
  assert.equal(breedTrack('Lagotto romagnolo'), 'nose');
  assert.equal(breedTrack('Pudel'), 'handling');
  for (const name of ['', 'Blandras', 'Golden retriever mix', 'constructor']) assert.equal(breedTrack(name), null);
  assert.equal(programGuide(ranked(20, 'nose')[0].id).interest, 'nose');
  assert.equal(programGuide(ranked(20)[0].id).interest, 'retrieve');
  assert.equal(programGuide(ranked(8)[0].id).interest, 'puppy');
  assert.equal(programGuide(ranked(400)[0].id).interest, 'senior');
  assert.equal(automaticTrack(ranked(400), 'Labrador', new Set()), null);
  assert.equal(automaticTrack(ranked(400), 'Labrador', new Set([programs[8].id])), 'retrieve');
  assert.equal(automaticTrack(ranked(20), 'Labrador', new Set()), 'retrieve');
  assert.equal(automaticTrack(ranked(8), 'Pudel', new Set()), null);
  assert.deepEqual(programs.map(p => p.id),catalog.map(p => p.versionId));
  assert.ok(programs.every(p => p.currentAgeBreedMatch));
});

test('no premature suggestions and no paused, finished, unmatched or unavailable steps', () => {
  for (const list of [ranked(7), ranked(null), ranked(22, null, true)]) {
    assert.deepEqual(trainingPath(list, null, new Set()), []);
  }
  assert.deepEqual(trainingPath(ranked(15), 'retrieve', new Set()), []);
  const active = ranked(16);
  assert.equal(trainingPath(active, 'retrieve', new Set())[0].id, programs[6].id);
  assert.deepEqual(trainingPath(active, 'retrieve', new Set([programs[6].id])), []);
  const items = [{...programs[0], completedStepIds:['a','b']}, {...programs[1],currentAgeBreedMatch:false},
    {...programs[2], steps:[]}, {...programs[3],completedStepIds:['a']}];
  assert.deepEqual(trainingPath(personalPrograms(items,20,'',null,false), null, new Set()), [items[3]]);
});
