/* The words shown during a journey and the light on the ship's hull. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../../..');
const E = require('../../../space/assets/space-engine.js');
const UI = require('../../../space/assets/space-ui.js');
const dir = path.join(root, 'space/assets/bodies');

function loadAll() {
  E.reset();
  fs.readdirSync(dir).filter(f => f.endsWith('.js')).forEach(f => {
    const p = path.join(dir, f);
    delete require.cache[require.resolve(p)];
    require(p);
  });
}

test('one caption at a time, held long enough to read, latest wins', () => {
  loadAll();
  const ev = [{ at: 0.2, kind: 'orbit', id: 'mars' }, { at: 0.25, kind: 'belt', id: 'ceres' }, { at: 0.7, kind: 'orbit', id: 'earth' }];
  assert.equal(UI.journeyCaption(ev, 0.1), null);
  assert.equal(UI.journeyCaption(ev, 0.22), 'Crossing the orbit of Mars');
  assert.equal(UI.journeyCaption(ev, 0.3), 'The asteroid belt. It is almost entirely empty space.');
  assert.equal(UI.journeyCaption(ev, 0.5), null);
  assert.equal(UI.journeyCaption(ev, 0.75), 'Crossing the orbit of Earth');
  assert.equal(UI.journeyCaption([], 0.5), null);
});

test('light falls with the square of distance and is safe at the Sun', () => {
  loadAll();
  const earth = E.get('earth').sunDistanceKm;
  assert.equal(UI.journeyLight(earth), 1);
  assert.equal(UI.journeyLight(0), 1);
  assert.equal(UI.journeyLight(NaN), 1);
  assert.ok(Math.abs(UI.journeyLight(earth * 2) - 0.25) < 1e-9);
  assert.equal(UI.journeyLight(earth / 3), 1);
});

test('the spoken summary names each thing the trip crosses once, in the order met', () => {
  loadAll();
  assert.equal(UI.journeySummary([]), '');
  assert.equal(UI.journeySummary([{ at: 0.4, kind: 'orbit', id: 'mars' }]), ' On the way you cross the orbit of Mars.');
  assert.equal(UI.journeySummary(E.journeyEvents('mercury', 'jupiter', NaN)),
    ' On the way you cross the orbit of Venus, the orbit of Earth, the orbit of Mars and the asteroid belt.');
  const twice = [{ at: 0.2, kind: 'orbit', id: 'earth' }, { at: 0.5, kind: 'orbit', id: 'venus' }, { at: 0.8, kind: 'orbit', id: 'earth' }];
  assert.equal(UI.journeySummary(twice), ' On the way you cross the orbit of Earth and the orbit of Venus.');
});

test('the page no longer talks about zipping or streaks', () => {
  const ui = fs.readFileSync(path.join(root, 'space/assets/space-ui.js'), 'utf8');
  assert.ok(!/streak/i.test(ui));
  assert.ok(!/Zipping to/.test(ui));
  assert.ok(!/Draw\.zip/.test(ui));
  assert.ok(/The stars stay still because they are so far away\./.test(ui));
});

/* Runs of the same caption (or of no caption) along a journey, as [text or null, length]. */
function runs(ev) {
  const out = [];
  for (let i = 0; i <= 2000; i++) {
    const c = UI.journeyCaption(ev, i / 2000);
    if (out.length && out[out.length - 1][0] === c) { out[out.length - 1][1] += 1 / 2000; } else { out.push([c, 1 / 2000]); }
  }
  return out;
}

test('a crowded route past the Sun: no flash at arrival, no blink between captions, no repeat', () => {
  loadAll();
  const ev = [{ at: 0.424, kind: 'belt', id: 'ceres' }, { at: 0.621, kind: 'orbit', id: 'mars' }, { at: 0.755, kind: 'orbit', id: 'venus' },
    { at: 0.835, kind: 'orbit', id: 'mercury' }, { at: 0.870, kind: 'orbit', id: 'mercury' }, { at: 0.950, kind: 'orbit', id: 'venus' }];
  assert.equal(UI.journeyCaption(ev, 0.61), 'The asteroid belt. It is almost entirely empty space.', 'held until Mars, not blinked off');
  assert.equal(UI.journeyCaption(ev, 0.999), 'Crossing the orbit of Mercury', 'a caption too late to read is left out');
  const r = runs(ev);
  assert.deepEqual(r.map(x => x[0]).filter(Boolean), ['The asteroid belt. It is almost entirely empty space.',
    'Crossing the orbit of Mars', 'Crossing the orbit of Venus', 'Crossing the orbit of Mercury']);
});

test('on every dated route between planets, each caption and each gap between captions lasts long enough to read', () => {
  loadAll();
  const ids = E.all().filter(b => b.parent === null).map(b => b.id);
  let checked = 0;
  for (let d = 0; d <= 800; d += 40) {
    ids.forEach(a => ids.forEach(b => {
      if (a === b) { return; }
      const r = runs(E.journeyEvents(a, b, 2461385.5 + d));
      r.forEach((x, i) => {
        const inner = i > 0 && i < r.length - 1;
        if (x[0] !== null || inner) { assert.ok(x[1] >= 0.079, a + ' to ' + b + ' day ' + d + ': "' + x[0] + '" lasts ' + x[1].toFixed(3)); checked++; }
      });
    }));
  }
  assert.ok(checked > 500);
});
