import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const source = path => readFileSync(new URL('../src/' + path, import.meta.url), 'utf8');

test('only the exercise hides the caption and keeps the milestone value independent of position', () => {
  const progress = source('components/ui/Progress.tsx');
  const training = source('features/training/PublishedTrainingScreen.tsx');
  assert.match(progress, /showLabel = true/);
  assert.match(progress, /accessibilityRole="progressbar" accessibilityLabel=\{label\}/);
  assert.match(progress, /showLabel \? <Text/);
  assert.equal(training.match(/showLabel=\{false\}/g)?.length, 1);
  assert.match(training, /<Progress showLabel=\{false\} value=\{selectedProgram\.steps\.length > 0 \? selectedJourneyView\.confirmedMilestones \/ selectedProgram\.steps\.length/);
  assert.match(training, /label=\{journeyStepProgressLabel\(selectedJourneyView\.confirmedMilestones, selectedProgram\.steps\.length\)\}/);
});

test('one provider owns the browser handoff and each login method reports only its own pending action', () => {
  const login = source('features/account/SignInScreenView.tsx');
  assert.equal(login.match(/Fortsätt i webbläsaren/g)?.length, 1);
  assert.match(login, /googlePending && <MessageCard>Fortsätt i webbläsaren/);
  assert.match(login, /pending === 'google' && !googlePending \? 'Öppnar Google…'/);
  assert.match(login, /pending === 'email' \? 'Skickar länk…'/);
  assert.match(login, /if \(!validEmail \|\| googlePending/);
  assert.doesNotMatch(login, /google-opened/);
});
