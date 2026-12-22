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
