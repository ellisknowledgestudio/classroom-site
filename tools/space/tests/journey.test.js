/* What a journey between two worlds passes, and how long the trip on screen lasts. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../../..');
const E = require('../../../space/assets/space-engine.js');
const dir = path.join(root, 'space/assets/bodies');

function loadAll() {
  E.reset();
  fs.readdirSync(dir).filter(f => f.endsWith('.js')).forEach(f => {
    const p = path.join(dir, f);
    delete require.cache[require.resolve(p)];
    require(p);
  });
}

/* The first day from the start of 2026 when the two planets are more than 150 degrees apart round the Sun. */
function oppositeDay(a, b) {
  for (let jd = 2461385.5; jd < 2461385.5 + 9000; jd += 10) {
    const p = E.positionKm(a, jd), q = E.positionKm(b, jd);
    let d = Math.abs(Math.atan2(p.y, p.x) - Math.atan2(q.y, q.x)) * 180 / Math.PI;
    if (d > 180) { d = 360 - d; }
    if (d > 150) { return jd; }
  }
  throw new Error('no such day found');
}

test('trip length runs from 4 seconds to 9', () => {
  assert.equal(E.journeySeconds(1e5), 4);
  assert.equal(E.journeySeconds(1), 4);
  assert.equal(E.journeySeconds(1e9), 9);
  assert.equal(E.journeySeconds(1e12), 9);
  assert.ok(E.journeySeconds(384400) > 4 && E.journeySeconds(384400) < 5.5);
  assert.equal(E.journeySeconds(NaN), 4);
});

test('a hop along the route (no date) lists the orbits strictly between', () => {
  loadAll();
  const ev = E.journeyEvents('mercury', 'jupiter', NaN);
  assert.deepEqual(ev.map(e => e.kind + ':' + e.id), ['orbit:venus', 'orbit:earth', 'orbit:mars', 'belt:ceres']);
  assert.ok(ev.every((e, i) => e.at > 0 && e.at < 1 && (i === 0 || e.at >= ev[i - 1].at)));
  assert.deepEqual(E.journeyEvents('earth', 'mars', NaN), []);
});

test('moons: no events to the parent or a sister moon; a moon counts as its planet otherwise', () => {
  loadAll();
  assert.deepEqual(E.journeyEvents('moon', 'earth', NaN), []);
  assert.deepEqual(E.journeyEvents('io', 'europa', NaN), []);
  assert.deepEqual(E.journeyEvents('moon', 'io', NaN).map(e => e.id), ['mars', 'ceres']);
});

test('a dated flight across the Sun crosses inner orbits twice, in order', () => {
  loadAll();
  const jd = oppositeDay('mars', 'jupiter');
  const ev = E.journeyEvents('mars', 'jupiter', jd);
  assert.equal(ev.filter(e => e.id === 'earth').length, 2);
  assert.ok(ev.every((e, i) => i === 0 || e.at >= ev[i - 1].at));
});

test('the Sun and missing positions are handled', () => {
  loadAll();
  assert.equal(E.journeySunKm('earth', 'sun', NaN, 1), 0);
  assert.equal(E.journeySunKm('earth', 'mars', NaN, 0), E.get('earth').sunDistanceKm);
  assert.deepEqual(E.journeyEvents('earth', 'sun', NaN).map(e => e.id), ['venus', 'mercury']);
  const b = JSON.parse(JSON.stringify(E.get('mars')));
  b.id = 'nowhere-test'; b.sunDistanceKm = 1432000000; delete b.orbit;
  assert.equal(E.register(b), true);
  assert.doesNotThrow(() => E.journeyEvents('earth', 'nowhere-test', 2461385.5));
  assert.deepEqual(E.journeyEvents('earth', 'nowhere-test', 2461385.5).map(e => e.id), ['mars', 'ceres', 'jupiter']);
  assert.deepEqual(E.journeyEvents('earth', 'no-such-world', NaN), []);
});
