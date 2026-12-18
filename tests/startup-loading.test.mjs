import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const screen = read('src/startup/StartupLoading.tsx');
const flow = read('src/features/home/AppFlow.tsx');

test('startup continues the native splash palette without delaying readiness', () => {
  const [, splash] = JSON.parse(read('app.json')).expo.plugins.find(([name]) => name === 'expo-splash-screen');
  assert.ok(screen.includes(splash.backgroundColor));
  assert.ok(screen.includes(splash.image.slice(2)));
  assert.doesNotMatch(screen, /setTimeout|setInterval|fetch\(|SplashScreen/);
  assert.match(screen, /accessibilityRole="progressbar"/);
  assert.match(screen, /useReducedMotion\(\)/);
  assert.match(screen, /return \(\) => indicator.stop\(\)/);
});

test('startup stages follow actual readiness and leave retry available on error', () => {
  assert.match(flow, /!referralReady \|\| status === 'loading'.*stage="launch"/);
  assert.match(flow, /state === 'loading'.*stage="dogs"/);
  assert.match(flow, /state === 'error'[\s\S]*?Försök igen[\s\S]*?setState\('loading'\)/);
  assert.doesNotMatch(flow, /hunds plats|hundens plats/);
  assert.match(read('src/features/home/ProductWorkspace.tsx'), /!fontsLoaded && !fontError.*stage="finishing"/);
});
