import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const screen = read('src/startup/StartupLoading.tsx');
const flow = read('src/features/home/AppFlow.tsx');

test('the app intro keeps the native splash palette and leaves native release alone', () => {
  const [, splash] = JSON.parse(read('app.json')).expo.plugins.find(([name]) => name === 'expo-splash-screen');
  assert.ok(screen.includes(splash.backgroundColor));
  assert.ok(screen.includes(splash.image.slice(2)));
  assert.doesNotMatch(screen, /setInterval|fetch\(|SplashScreen/);
  assert.match(screen, /accessibilityRole="progressbar"/);
  assert.match(screen, /useReducedMotionPreference\(\)/);
  assert.match(screen, /return \(\) => indicator.stop\(\)/);
});

test('startup stages follow actual readiness and leave retry available on error', () => {
  assert.match(flow, /!referralReady \|\| status === 'loading'/);
  assert.match(flow, /launching \? 'launch'[\s\S]*?intro.load === 'finishing'[\s\S]*?intro.pending \? 'welcome' : null/);
  assert.match(flow, /pending: current.pending && load !== 'error'/);
  assert.match(flow, /state === 'loading'.*stage="dogs"/);
  assert.match(flow, /state === 'error'[\s\S]*?Försök igen[\s\S]*?setState\('loading'\)/);
  assert.doesNotMatch(flow, /hunds plats|hundens plats/);
  assert.match(flow, /useFonts\(Ionicons.font\)[\s\S]*?fetchOwnedDogs\(client\)/);
  assert.match(flow, /needsIcons && !fontsLoaded \? 'finishing'/);
  assert.doesNotMatch(read('src/features/home/ProductWorkspace.tsx'), /StartupLoading/);
});

// Run the screen's own effect and inspect its text props without mounting native views.
const compiled = ts.transpileModule(screen, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
}).outputText;
function mountStartup(onIntroEnd, motion = { ready: true, reduced: false }) {
  const component = {};
  const element = (_, props) => props;
  let previous, cleanup;
  const modules = {
    'react/jsx-runtime': { jsx: element, jsxs: element },
    react: {
      useEffect(effect, deps) {
        if (previous && deps.every((value, index) => previous[index] === value)) return;
        cleanup?.();
        previous = deps;
        cleanup = effect();
      },
    },
    'react-native': { StyleSheet: { create: (styles) => styles } },
    'react-native-svg': {},
    '../components/ui/Motion': { useReducedMotionPreference: () => motion },
    '../theme/editorial': { editorial: { colors: {}, typography: {} } },
    '../theme/tokens': { tokens: { layout: {}, typography: {} } },
  };
  new Function('exports', 'require', compiled)(component, (id) => modules[id]);
  return {
    render: (stage) => component.StartupLoading({ stage, onIntroEnd }).children.at(-1),
    unmount: () => cleanup?.(),
  };
}

test('one four-second intro spans launch, dog fetch and a plain welcome', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const end = t.mock.fn();
  const view = mountStartup(end);
  assert.equal(view.render('launch').accessibilityRole, 'progressbar');
  t.mock.timers.tick(1000);
  assert.equal(view.render('dogs').accessibilityState.busy, true);
  t.mock.timers.tick(1000);
  const welcome = view.render('welcome');
  assert.equal(welcome.children, 'Välkommen!');
  assert.equal(welcome.accessibilityRole, undefined);
  assert.equal(welcome.accessibilityState, undefined);
  t.mock.timers.tick(1999);
  assert.equal(end.mock.callCount(), 0);
  t.mock.timers.tick(1);
  assert.equal(end.mock.callCount(), 1);
});

test('motion starts only after preference resolution and switching to reduced motion ends the wait', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const end = t.mock.fn();
  const motion = { ready: false, reduced: true };
  const view = mountStartup(end, motion);
  view.render('launch');
  t.mock.timers.tick(500);
  motion.ready = true;
  motion.reduced = false;
  view.render('dogs');
  t.mock.timers.tick(3999);
  assert.equal(end.mock.callCount(), 0);
  motion.reduced = true;
  view.render('welcome');
  assert.equal(end.mock.callCount(), 1);
  t.mock.timers.tick(5000);
  assert.equal(end.mock.callCount(), 1);
});

test('a missing motion preference cannot trap the user and leaving the intro clears the timer', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const end = t.mock.fn();
  const view = mountStartup(end);
  view.render('dogs');
  view.unmount();
  t.mock.timers.tick(4000);
  assert.equal(end.mock.callCount(), 0);
  mountStartup(end, { ready: false, reduced: true }).render('welcome');
  t.mock.timers.tick(4000);
  assert.equal(end.mock.callCount(), 1);
});
