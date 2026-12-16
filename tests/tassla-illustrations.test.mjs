import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const file = (path) => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('Tassla motion library has six self-contained, animated vector scenes', async () => {
  for (const id of ['daily-journal', 'walk-ball', 'new-milestone', 'water-bowl', 'read-guide', 'reminder-bell']) {
    const scene = JSON.parse(await file('assets/lottie/' + id + '.json'));
    assert.deepEqual([scene.w, scene.h, scene.fr, scene.ip, scene.op], [256, 256, 30, 0, 36]);
    assert.deepEqual(scene.assets, []);
    assert.ok(scene.layers.every(layer => layer.ty === 4 && layer.shapes.length > 0));
    const animated = scene.layers.flatMap(layer => Object.values(layer.ks).filter(prop => prop.a === 1));
    assert.ok(animated.length > 0, id);
    for (const track of animated) {
      assert.equal(track.k[0].t, 0);
      assert.ok(track.k.every(({ t }, index) => t < scene.op && (!index || t > track.k[index - 1].t)));
      assert.deepEqual(track.k[0].s, track.k.at(-1).s, id);
    }
  }
});

test('getting started, profile and the empty reading slot use distinct local illustrations', async () => {
  const guide = await file('src/features/onboarding/StartGuide.tsx');
  assert.match(guide, /home: require\('.*library-home\.jpg'/);
  assert.match(guide, /log: require\('.*library-journal\.jpg'/);
  assert.match(await file('src/features/more/MoreScreen.tsx'), /library-profile\.jpg/);
  const home = await file('src/features/home/HomeScreen.tsx');
  assert.match(home, /suggestedTraining \|\| showJustNowTraining \? require\('.*library-home-training\.jpg'\)\s*: require\('.*library-window\.jpg'/);
  for (const id of ['home', 'profile', 'journal', 'window']) {
    const data = await readFile(new URL('../assets/images/library-' + id + '.jpg', import.meta.url));
    assert.equal(data.readUInt16BE(), 0xffd8);
    assert.equal(data.readUInt16BE(data.length - 2), 0xffd9);
  }
});
