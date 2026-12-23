import test from 'node:test';
import assert from 'node:assert/strict';
import { triviaForDay } from '../src/features/knowledge/daily-trivia.ts';

test('thirty days of distinct dog trivia have three choices, a key, an explanation and a source', () => {
  const questions = Array.from({ length: 30 }, (_, i) =>
    triviaForDay(new Date(Date.UTC(2026, 11, 23 + i)).toISOString().slice(0, 10)));
  assert.equal(new Set(questions.map(q => q.title)).size, questions.length);
  for (const q of questions) {
    assert.equal(q.options.length, 3);
    assert.equal(new Set(q.options).size, 3);
    assert.ok(q.options.every(option => option.trim()));
    assert.ok(q.options[q.correct]);
    assert.ok(q.explanation.trim());
    assert.equal(new URL(q.source).protocol, 'https:');
  }
  const statistics = questions.filter(q => q.title.includes('2025'));
  assert.equal(statistics.length, 9);
  assert.ok(statistics.every(q => ['jordbruksverket.se', 'www.skk.se'].includes(new URL(q.source).hostname)));
  assert.equal(questions[1].options[questions[1].correct], 'Molly');
  assert.equal(questions[0].options[questions[0].correct], 'Blått och gult');
  assert.equal(triviaForDay('2026-12-22'), questions.at(-1));
  assert.equal(triviaForDay('2027-01-22'), questions[0]);
});

test('trivia follows calendar days before and after the anchor, including leap day', () => {
  assert.equal(triviaForDay('2024-02-29'), triviaForDay('2024-02-29'));
  assert.notEqual(triviaForDay('2024-02-29'), triviaForDay('2024-03-01'));
  assert.notEqual(triviaForDay('2027-03-28'), triviaForDay('2027-03-29'));
  assert.throws(() => triviaForDay('2026-02-29'));
  assert.throws(() => triviaForDay(''));
});
