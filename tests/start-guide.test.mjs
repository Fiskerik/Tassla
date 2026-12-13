import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [appFlow, guide, more, workspace, nav, fixture, readme] = await Promise.all([
  readFile(new URL('../src/features/home/AppFlow.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../src/features/onboarding/StartGuide.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../src/features/more/MoreScreen.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../src/features/home/ProductWorkspace.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../src/components/ui/BottomNav.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../tools/visual-check/app.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../src/features/onboarding/README.md', import.meta.url), 'utf8'),
]);

test('guide steps follow the five real main tabs and use the ordinary tab callback', () => {
  const order = ["tab: 'home'", "tab: 'log'", "tab: 'training'", "tab: 'knowledge'", "tab: 'more'"];
  let lastIndex = -1;
  for (const tab of order) {
    const index = guide.indexOf(tab);
    assert.ok(index > lastIndex, `${tab} follows the expected main-menu order`);
    lastIndex = index;
  }
  assert.match(guide, /steps\[stepIndex \+ 1\]/);
  assert.match(guide, /onNavigate\(nextStep.tab\)/);
  assert.match(guide, /onPress=\{onExpand\}/);
  assert.match(guide, /accessibilityLiveRegion="polite"/);
  assert.match(guide, /accessibilityLabel="Hoppa över guiden"/);
  assert.doesNotMatch(guide, /BottomSheet|\bModal\b/);
  assert.match(guide, /tokens\.size\.touchMin/);
});

test('only the first confirmed dog registration automatically offers the guide', () => {
  const callbackStart = appFlow.indexOf('function acceptCreatedDog(');
  const callbackEnd = appFlow.indexOf('\n  function startAddingDog(', callbackStart);
  const callback = appFlow.slice(callbackStart, callbackEnd);
  assert.ok(callbackStart >= 0 && callbackEnd > callbackStart);
  const accountGuard = callback.indexOf('if (!isCurrentAccount(ownerId, accountGeneration)) return;');
  const firstDogDecision = callback.indexOf('const isFirstDogCreatedDuringRegistration = !addingDog && !hasHadDogInWorkspace.current && dogsRef.current.length === 0;');
  const markProfileKnown = callback.indexOf('hasHadDogInWorkspace.current = true;');
  const dogsRefUpdate = callback.indexOf('dogsRef.current = latestDogs;');
  const trigger = callback.indexOf('if (isFirstDogCreatedDuringRegistration) setStartGuideVisible(true);');
  assert.ok(accountGuard >= 0 && firstDogDecision > accountGuard);
  assert.ok(markProfileKnown > firstDogDecision && markProfileKnown < dogsRefUpdate);
  assert.ok(firstDogDecision < dogsRefUpdate && trigger > dogsRefUpdate);
  assert.match(callback, /if \(addingDog\) setOpenDogProfileOnReturn\([^\n]+\);\s*else setOpenDogProfileOnReturn\(null\);/);
  assert.equal(appFlow.match(/setStartGuideVisible\(true\)/g)?.length, 1);
  assert.match(appFlow, /if \(loadedDogs\.length > 0\) hasHadDogInWorkspace\.current = true;/);
  assert.match(appFlow, /initialStartGuideVisible=\{startGuideVisible\}/);
  assert.match(workspace, /useState\(initialStartGuideVisible\)/);
  assert.match(workspace, /initialStartGuideConsumed\.current = true;\s*onInitialStartGuideOpened\?\.\(\);/);
  assert.doesNotMatch(workspace, /onInitialStartGuideOpened[\s\S]{0,80}setStartGuideVisible\(true\)/);
});

test('guide stays above the real menu, stays out of nested views, and can reopen from More', () => {
  assert.match(more, /title: 'Kom igång', detail: 'En snabb guide till Tassla'/);
  assert.ok(more.includes("row.id === 'start-guide' ? onStartGuide() : onNavigate(row.id)"));
  assert.match(workspace, /footer=\{accountDeleteBusy[\s\S]*?<StartGuide activeTab=\{activeGuideTab\}/);
  assert.match(workspace, /onNavigate=\{navigateMainTab\}/);
  assert.match(workspace, /activeGuideTab = activeMainTabDestination\(activeTabPage\)/);
  assert.match(workspace, /activeTabPage === 'log' && logView === 'overview'/);
  assert.match(workspace, /visiblePage === 'knowledge' && knowledgeDetailOpen/);
  assert.match(workspace, /onStartGuide=\{\(\) => \{\s*setStartGuideExpanded\(true\);\s*setStartGuideVisible\(true\);\s*navigateMainTab\('home'\);/);
  assert.match(nav, /guideHintActive = false/);
  assert.match(nav, /Animated\.timing\(pulse[\s\S]*?duration: 220/);
  assert.match(nav, /reducedMotion\) return/);
  assert.match(nav, /start-guide-tab-hint/);
  assert.match(fixture, /requestedScreen==='start-guide'\?'home':requestedScreen/);
  assert.match(fixture, /onStartGuide=\{\(\)=>\{setStartGuideExpanded\(true\);setStartGuideVisible\(true\);go\('home'\);\}\}/);
  assert.doesNotMatch(fixture, /<StartGuide onClose/);
  assert.match(readme, /Alla flikar går att trycka på medan guiden är öppen/);
  assert.match(readme, /390 × 844 samt 390 × 667/);
});
