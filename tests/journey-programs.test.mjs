import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parseTrainingInstruction, trainingInstructionPreview } from '../src/features/training/training-instruction.ts';

const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8');
const catalog = JSON.parse(read('../src/features/training/journey-programs.json'));

test('journey programs have sourced, readable instructions and clear age suggestions', () => {
  assert.equal(new Set(catalog.map((p) => p.slug)).size, catalog.length);
  assert.equal(new Set(catalog.map((p) => p.versionId)).size, catalog.length);
  assert.deepEqual(new Set(catalog.map((p) => p.interest)),
    new Set(['puppy', 'everyday', 'focus', 'nose', 'calm', 'retrieve', 'social', 'senior']));
  for (const program of catalog) {
    for (const field of ['title', 'body', 'goal', 'ages']) assert.ok(program[field].trim(), program.slug);
    assert.ok(Number.isInteger(program.minAgeWeeks) && program.minAgeWeeks >= 8);
    assert.ok(program.maxAgeWeeks === null || program.maxAgeWeeks >= program.minAgeWeeks);
    assert.ok(program.sources.length >= 2 && program.sources.every((link) => new URL(link).protocol === 'https:'));
    assert.ok(program.steps.length >= 3);
    assert.equal(new Set(program.steps.map((s) => s.title)).size, program.steps.length);
    for (const step of program.steps) {
      const blocks = parseTrainingInstruction(step.instruction);
      const headings = blocks.filter((b) => b.type === 'heading').map((b) => b.text);
      assert.deepEqual(headings, ['Du behöver', 'Så gör ni', 'Gör det lättare', 'Tecken på framsteg', 'Trygg träning']);
      const actions = blocks.find((b) => b.type === 'ordered').items;
      assert.deepEqual(actions.map((a) => a.number), ['1', '2', '3']);
      assert.equal(trainingInstructionPreview(step.instruction), actions[0].text);
      assert.equal(blocks.at(-1).type, 'paragraph');
    }
  }
});

test('generated SQL matches the catalog and keeps draft import separate from reviewed publication', () => {
  execFileSync(process.execPath, [fileURLToPath(new URL('../tools/generate-journey-programs.mjs', import.meta.url)), '--check']);
  const draft = read('../supabase/content/journey-programs-v1.sql');
  const publish = read('../supabase/content/publish-journey-programs-v1.sql');
  const payload = draft.split('$payload$')[1];
  assert.equal(publish.split('$payload$')[1], payload);
  const digest = createHash('sha256').update(payload).digest('hex');
  assert.ok(publish.includes(`sha256=${digest}`));
  assert.doesNotMatch(draft, /update public\.content_versions|status='published'|ai-assisted-dog-expert:/i);
  assert.match(publish, /where id=v.id and status='draft'/);
  const ids = new Set();
  for (const [index, program] of JSON.parse(payload).entries()) {
    const { contentId, steps, ...fields } = program;
    const exercises = steps.map(({ id, position, step_key: key, ...step }, i) => {
      assert.equal(position, i + 1);
      assert.equal(key, `${program.slug}-${position}`);
      ids.add(id);
      return step;
    });
    ids.add(contentId);
    ids.add(program.versionId);
    assert.deepEqual({ ...fields, steps: exercises }, catalog[index]);
  }
  assert.equal(ids.size, catalog.reduce((count, p) => count + p.steps.length + 2, 0));
});
