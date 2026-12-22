/* Deep-space stops: everything beyond the Oort Cloud (stars, planets round other stars, nebulae, supernova
   remains, black holes, galaxies and the edge of what we can see). A stop is looked at, not dived into;
   its distance is in light-years; and the map reaches it by a ladder of tenfold steps. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../../..');
const E = require('../../../space/assets/space-engine.js');
const Draw = require('../../../space/assets/space-draw.js');
const UI = require('../../../space/assets/space-ui.js');
const dirs = ['bodies', 'regions', 'deep'].map(d => path.join(root, 'space/assets', d));

function loadAll(skipDeep) {
  E.reset();
  dirs.forEach(dir => {
    if (!fs.existsSync(dir) || (skipDeep && dir.endsWith('deep'))) { return; }
    fs.readdirSync(dir).filter(f => f.endsWith('.js')).forEach(f => {
      const p = path.join(dir, f);
      delete require.cache[require.resolve(p)];
      require(p);
    });
  });
}

function fakeCtx() {
  const grad = { addColorStop() {} };
  const calls = [];
  return new Proxy({ calls }, { get(t, k) {
    if (k === 'measureText') { return s => ({ width: String(s).length * 7 }); }
    if (k === 'createRadialGradient' || k === 'createLinearGradient') { return () => grad; }
    if (k in t) { return t[k]; }
    return (...a) => { calls.push([k].concat(a)); };
  }, set(t, k, v) { t[k] = v; return true; } });
}

const GOOD = {
  id: 'test-star', name: 'Test Star', type: 'deep-space', kind: 'star', distanceLy: 10,
  sky: { raDeg: 10, decDeg: 20 }, parent: null,
  facts: [{ label: 'A', text: 'a' }, { label: 'B', text: 'b' }, { label: 'C', text: 'c' }],
  look: { picture: 'impression', colour: '#FFCC99', size: 0.3 }, sources: ['https://science.nasa.gov/x/']
};
function variant(change) { const s = JSON.parse(JSON.stringify(GOOD)); change(s); return s; }

test('validate checks a deep-space stop by its own schema', () => {
  assert.deepEqual(E.validate(GOOD), []);
  assert.deepEqual(E.validate(variant(s => { s.distanceLy = null; s.lightTravelYears = 13e9; })), []);
  assert.deepEqual(E.validate(variant(s => { s.kind = 'edge'; s.sky = null; s.distanceLy = null; s.lightTravelYears = 13e9; })), []);
  [s => { s.kind = 'comet'; }, s => { s.distanceLy = -1; }, s => { delete s.distanceLy; },
   s => { s.sky = null; }, s => { s.sky.raDeg = 400; }, s => { s.sky.decDeg = -91; },
   s => { s.parent = 'x'; },                              /* only a planet may have a parent */
   s => { s.kind = 'planet'; s.parent = 'x'; },           /* a parent needs orbitKm */
   s => { s.look.picture = 'photo'; }, s => { s.look.picture = 'from-image'; },   /* from-image needs pictureCredit */
   s => { s.facts = s.facts.slice(0, 2); }, s => { s.sources = ['https://example.com/']; },
   s => { s.id = 'Bad Id'; }, s => { s.name = ''; }
  ].forEach((change, i) => assert.ok(E.validate(variant(change)).length, 'case ' + i));
});

test('deep-space stops are kept apart from worlds and regions and follow the Oort Cloud on the route', () => {
  loadAll(true);
  const worlds = E.all().length, regs = E.regions().length, before = E.route().slice();
  E.register(variant(s => { s.id = 'far'; s.distanceLy = 500; }));
  E.register(GOOD);
  E.register(variant(s => { s.id = 'edge-x'; s.kind = 'edge'; s.sky = null; s.distanceLy = null; s.lightTravelYears = 13e9; }));
  E.register(variant(s => { s.id = 'test-planet'; s.kind = 'planet'; s.parent = 'test-star'; s.orbitKm = 7e6; }));
  E.register(variant(s => { s.id = 'orphan'; s.kind = 'planet'; s.parent = 'no-such-star'; s.orbitKm = 7e6; }));
  assert.equal(E.all().length, worlds); assert.equal(E.regions().length, regs);
  assert.deepEqual(E.route(), before.concat(['test-star', 'far', 'edge-x']));
  assert.deepEqual(E.neighbours('test-star'), { sunward: 'oort-cloud', outward: 'far', moons: ['test-planet'], parent: null });
  assert.deepEqual(E.neighbours('test-planet'), { sunward: null, outward: null, moons: [], parent: 'test-star' });
  assert.equal(E.neighbours('orphan').parent, null);
  assert.equal(E.neighbours('oort-cloud').outward, 'test-star');
  const d = E.destinations('earth');
  assert.deepEqual(d.slice(d.indexOf('oort-cloud') + 1), ['test-star', 'test-planet', 'far', 'edge-x', 'orphan']);
  assert.equal(E.register(GOOD), false, 'an id cannot be used twice');
  assert.equal(E.register(variant(s => { s.id = 'mars'; })), false);
  assert.equal(E.lightYears(E.get('edge-x')), 13e9);
  assert.equal(E.positionKm('test-star', 2461385.5), null);
  assert.ok(E.isDeep(E.get('far')) && !E.isDeep(E.get('mars')) && !E.isDeep(E.get('oort-cloud')));
});

test('with no deep-space stops loaded the route and the destinations are exactly as before', () => {
  loadAll(true);
  const r = E.route(), d = E.destinations('earth');
  assert.equal(r[r.length - 1], 'oort-cloud');
  assert.equal(d[d.length - 1], 'oort-cloud');
  assert.deepEqual(E.deepStops(), []);
});

/* ---------- distances in light-years, and very long journeys ---------- */

test('distances to and between deep-space stops are in light-years', () => {
  loadAll(true);
  E.register(variant(s => { s.id = 'a'; s.distanceLy = 100; s.sky = { raDeg: 0, decDeg: 0 }; }));
  E.register(variant(s => { s.id = 'b'; s.distanceLy = 100; s.sky = { raDeg: 90, decDeg: 0 }; }));
  E.register(variant(s => { s.id = 'p'; s.kind = 'planet'; s.parent = 'a'; s.orbitKm = 7.5e6; }));
  E.register(variant(s => { s.id = 'z'; s.kind = 'galaxy'; s.distanceLy = null; s.lightTravelYears = 13e9; }));
  assert.equal(E.distanceLy('earth', 'a'), 100);
  assert.equal(E.distanceLy('a', 'oort-cloud'), 100);
  assert.equal(E.distanceLy('charon', 'p'), 100);
  assert.ok(Math.abs(E.distanceLy('a', 'b') - 100 * Math.SQRT2) < 1e-9);
  assert.ok(Math.abs(E.distanceLy('p', 'b') - 100 * Math.SQRT2) < 1e-9);
  assert.equal(E.distanceLy('a', 'a'), 0);
  assert.equal(E.distanceKm('a', 'p'), 7.5e6);
  assert.equal(E.distanceKm('p', 'a'), 7.5e6);
  assert.equal(E.distanceKm('earth', 'a'), 100 * E.LY_KM);
  assert.ok(isNaN(E.distanceLy('earth', 'z')) && isNaN(E.distanceKm('a', 'z')));
  assert.ok(isNaN(E.distanceLy('earth', 'no-such-stop')));
  assert.equal(E.distanceKind('earth', 'a'), 'from-sun');
  assert.equal(E.distanceKind('a', 'earth'), 'from-sun');
  assert.equal(E.distanceKind('oort-cloud', 'a'), 'from-sun');
  assert.equal(E.distanceKind('a', 'b'), 'between-stops');
  assert.equal(E.distanceKind('a', 'p'), 'average');
  assert.equal(E.distanceKind('earth', 'z'), 'not-simple');
  assert.equal(E.distanceKind('a', 'z'), 'not-simple');
  assert.equal(E.distanceKind('earth', 'mars'), 'orbit-gap');
  assert.equal(E.distanceKind('mars', 'asteroid-belt'), 'edge');
  assert.ok(E.LY_KM > 9.4e12 && E.LY_KM < 9.5e12);
  assert.equal(E.journeySeconds(NaN), 4, 'unchanged: the page gives a trip with no simple distance its own length');
  assert.equal(E.journeySeconds(100 * E.LY_KM), 9, 'a trip to the stars is the longest on screen');
  assert.equal(E.journeySeconds(5e4), 4, 'short hops are as before');
  assert.deepEqual(E.journeyEvents('earth', 'a', NaN), []);
  assert.deepEqual(E.journeyEvents('a', 'b', NaN), []);
  [0, 0.5, 1].forEach(f => assert.ok(E.journeySunKm('earth', 'a', NaN, f) > 0, 'no NaN at ' + f));
  assert.ok(E.journeySunKm('earth', 'a', NaN, 1) > E.journeySunKm('earth', 'a', NaN, 0));
  assert.ok(E.journeySunKm('earth', 'z', NaN, 0.5) > 0, 'even with no simple distance');
  assert.ok(isNaN(E.distanceTodayKm('earth', 'a', 2461385.5)), 'a far stop has no place today');
});

test('very long and very short journey times read as words', () => {
  const Y = 365.25 * 86400;
  assert.equal(E.formatDuration(804 * Y + 239 * 86400), '804 years 239 days');   /* as before */
  assert.equal(E.formatDuration(9999 * Y), '9,999 years');                          /* as before */
  assert.equal(E.formatDuration(100 * Y), '100 years');
  assert.equal(E.formatDuration(12345 * Y), 'about 12,000 years');
  assert.equal(E.formatDuration(1.23e6 * Y), 'about 1.2 million years');
  assert.equal(E.formatDuration(3.44e9 * Y), 'about 3.4 billion years');
  assert.equal(E.formatDuration(999999 * Y), 'about 1 million years');
  assert.equal(E.formatDuration(0.4), '0.4 seconds');
  assert.equal(E.formatDuration(NaN), '');
});
