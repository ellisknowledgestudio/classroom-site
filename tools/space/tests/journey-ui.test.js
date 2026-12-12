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
