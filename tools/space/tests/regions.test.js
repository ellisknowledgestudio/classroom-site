/* Regions: stretches of space (the asteroid belt and, later, the Kuiper belt, heliopause and Oort Cloud).
   A region has edges instead of a place, a fly-through scene instead of an orbit view, and no dive. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../../..');
const E = require('../../../space/assets/space-engine.js');
const Draw = require('../../../space/assets/space-draw.js');
const UI = require('../../../space/assets/space-ui.js');
const bodyDir = path.join(root, 'space/assets/bodies');
const regionDir = path.join(root, 'space/assets/regions');
const regionFiles = fs.readdirSync(regionDir).filter(f => f.endsWith('.js'));

function loadAll() {
  E.reset();
  [bodyDir, regionDir].forEach(dir => fs.readdirSync(dir).filter(f => f.endsWith('.js')).forEach(f => {
    const p = path.join(dir, f);
    delete require.cache[require.resolve(p)];
    require(p);
  }));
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
  id: 'test-region', name: 'the test region', type: 'region', innerKm: 100, outerKm: 200,
  facts: [{ label: 'A', text: 'a' }, { label: 'B', text: 'b' }, { label: 'C', text: 'c' }],
  look: { colour: '#888888', amount: 0.5 }, sources: ['https://science.nasa.gov/x/']
};
function variant(change) { const r = JSON.parse(JSON.stringify(GOOD)); change(r); return r; }

test('validate checks a region by its own short schema', () => {
  assert.deepEqual(E.validate(GOOD), []);
  assert.deepEqual(E.validate(variant(r => { r.outerKm = null; })), [], 'an edge no source gives may be null');
  assert.deepEqual(E.validate(variant(r => { r.innerKm = null; })), []);
  assert.ok(E.validate(variant(r => { r.innerKm = null; r.outerKm = null; })).length, 'but not both edges');
  assert.ok(E.validate(variant(r => { r.innerKm = 300; })).length, 'inner must be inside outer');
  assert.ok(E.validate(variant(r => { r.innerKm = -1; })).length);
  assert.ok(E.validate(variant(r => { delete r.outerKm; })).length, 'a missing edge must be written as null');
  assert.ok(E.validate(variant(r => { r.facts = r.facts.slice(0, 2); })).length);
  assert.ok(E.validate(variant(r => { r.facts[0] = { label: 'A' }; })).length);
  assert.ok(E.validate(variant(r => { r.look.amount = 1.5; })).length);
  assert.ok(E.validate(variant(r => { delete r.look.colour; })).length);
  assert.ok(E.validate(variant(r => { r.sources = ['https://example.com/']; })).length);
  assert.ok(E.validate(variant(r => { r.name = ''; })).length);
  assert.ok(E.validate(variant(r => { r.id = 'Bad Id'; })).length);
});

test('every region file registers, is named after its id and is loaded by the page', () => {
  loadAll();
  const page = fs.readFileSync(path.join(root, 'space/explorer/index.html'), 'utf8');
  assert.equal(E.regions().length, regionFiles.length);
  E.regions().forEach(r => {
    assert.deepEqual(E.validate(r), []);
    assert.ok(regionFiles.includes(r.id + '.js'), r.id);
    const at = page.indexOf('/space/assets/regions/' + r.id + '.js');
    assert.ok(at > page.indexOf('/space/assets/space-engine.js') && at < page.indexOf('/space/assets/space-ui.js'), r.id);
    assert.ok(E.isRegion(E.get(r.id)));
  });
  regionFiles.forEach(f => assert.ok(!fs.readFileSync(path.join(regionDir, f), 'utf8').includes('`'), f));
});

test('regions are kept apart from the bodies, and an id cannot be used twice', () => {
  loadAll();
  assert.equal(E.all().length, fs.readdirSync(bodyDir).filter(f => f.endsWith('.js')).length);
  assert.ok(E.all().every(b => !E.isRegion(b)));
  assert.equal(E.register(variant(r => { r.id = 'mars'; })), false);
  assert.equal(E.register(variant(r => { r.id = 'asteroid-belt'; })), false);
});

test('the asteroid belt is on the route between Mars and Jupiter, and Ceres is still its own stop', () => {
  loadAll();
  const belt = E.get('asteroid-belt'), r = E.route();
  assert.equal(belt.type, 'region');
  /* NASA/JPL: from 2.2 AU to about 3.3 AU */
  assert.ok(Math.abs(belt.innerKm / E.AU_KM - 2.2) < 0.01 && Math.abs(belt.outerKm / E.AU_KM - 3.3) < 0.01);
  assert.deepEqual(r.slice(r.indexOf('mars'), r.indexOf('jupiter') + 1), ['mars', 'asteroid-belt', 'ceres', 'jupiter']);
  assert.equal(E.neighbours('mars').outward, 'asteroid-belt');
  assert.deepEqual(E.neighbours('asteroid-belt'), { sunward: 'mars', outward: 'ceres', moons: [], parent: null });
  assert.equal(E.neighbours('ceres').sunward, 'asteroid-belt');
  assert.equal(E.neighbours('ceres').outward, 'jupiter');
  const d = E.destinations('earth');
  assert.equal(d[d.indexOf('asteroid-belt') + 1], 'ceres');
  assert.equal(d[d.indexOf('asteroid-belt') - 1], 'deimos');
  assert.ok(belt.sources.some(u => u.includes('jpl.nasa.gov/news/galileo-flyby-of-gaspra')), 'the page the edges come from');
});

test('a region has no place today: distances are to its nearer edge and are labelled that way', () => {
  loadAll();
  const belt = E.get('asteroid-belt');
  assert.equal(E.positionKm('asteroid-belt', 2461385.5), null);
  assert.ok(isNaN(E.distanceTodayKm('earth', 'asteroid-belt', 2461385.5)));
  assert.equal(E.distanceKm('mars', 'asteroid-belt'), belt.innerKm - E.get('mars').sunDistanceKm);
  assert.equal(E.distanceKm('asteroid-belt', 'mars'), belt.innerKm - E.get('mars').sunDistanceKm);
  assert.equal(E.distanceKm('jupiter', 'asteroid-belt'), E.get('jupiter').sunDistanceKm - belt.outerKm);
  assert.equal(E.distanceKm('io', 'asteroid-belt'), E.get('jupiter').sunDistanceKm - belt.outerKm, 'a moon counts as its planet');
  /* Ceres is inside the belt: the nearer edge is the outer one */
  assert.equal(E.distanceKm('ceres', 'asteroid-belt'), belt.outerKm - E.get('ceres').sunDistanceKm);
  assert.equal(E.distanceKind('mars', 'asteroid-belt'), 'edge');
  assert.equal(E.distanceKind('asteroid-belt', 'mars'), 'from-edge');
  assert.equal(E.distanceKind('earth', 'moon'), 'average');
  assert.equal(E.distanceKind('earth', 'mars'), 'orbit-gap');
  assert.equal(UI.distanceLabel('edge'), 'Distance to its nearer edge');
  assert.equal(UI.distanceLabel('from-edge'), 'Distance from its nearer edge');
  assert.equal(UI.distanceLabel('orbit-gap'), 'Distance between their orbits');
  /* the journey runs from the world to that edge */
  assert.equal(E.journeySunKm('mars', 'asteroid-belt', NaN, 0), E.get('mars').sunDistanceKm);
  assert.equal(E.journeySunKm('mars', 'asteroid-belt', NaN, 1), belt.innerKm);
  assert.equal(E.journeySunKm('asteroid-belt', 'jupiter', NaN, 0), belt.outerKm);
  assert.deepEqual(E.journeyEvents('mars', 'asteroid-belt', NaN), []);
});

test('with the regions loaded, journeys between worlds are exactly as before', () => {
  loadAll();
  assert.equal(E.distanceKm('mars', 'jupiter'), E.get('jupiter').sunDistanceKm - E.get('mars').sunDistanceKm);
  assert.equal(E.journeySunKm('earth', 'jupiter', NaN, 0.5), (E.get('earth').sunDistanceKm + E.get('jupiter').sunDistanceKm) / 2);
  assert.deepEqual(E.journeyEvents('earth', 'jupiter', NaN).map(e => e.kind + ':' + e.id), ['orbit:mars', 'belt:ceres']);
});

test('the dials say where you are, how wide the region is and how far it is from the Sun', () => {
  loadAll();
  const belt = E.get('asteroid-belt');
  assert.equal(UI.regionSunText(belt), '329 million km to 494 million km');
  assert.equal(UI.regionWidthText(belt), '165 million km from its inner edge to its outer edge');
  assert.equal(UI.regionWidthText(variant(r => { r.outerKm = null; })), 'Not known');
  assert.ok(UI.regionSunText(variant(r => { r.outerKm = null; })).includes('Nobody knows where it ends'));
  assert.equal(UI.startBodyId('?body=asteroid-belt'), 'asteroid-belt');
  assert.equal(UI.hasSunward(belt), true);
});

test('the fly-through scene is sparse: the stars, a small Sun, a few rocks and the hull', () => {
  loadAll();
  const belt = E.get('asteroid-belt'), sun = E.get('sun'), ctx = fakeCtx();
  const mid = (belt.innerKm + belt.outerKm) / 2;
  const rep = Draw.region(ctx, 820, 460, belt, 3, { sunKm: mid, sunDiameterKm: sun.facts.diameter.value, light: 0.1 });
  assert.ok(rep.rocks >= 1 && rep.rocks <= 12, 'sparse: the real belt is mostly empty space');
  assert.ok(rep.sunRadius > 0 && rep.sunRadius < 6, 'the Sun is small from here');
  assert.equal(rep.hull, true);
  /* nothing is drawn for a region with amount 0 but the sky, the Sun and the hull */
  assert.equal(Draw.region(fakeCtx(), 820, 460, variant(r => { r.look.amount = 0; }), 3, { sunKm: mid, sunDiameterKm: 1391400 }).rocks, 0);
  /* the same on every visit: positions come from the region's id, not from chance */
  const again = fakeCtx();
  Draw.region(again, 820, 460, belt, 3, { sunKm: mid, sunDiameterKm: sun.facts.diameter.value, light: 0.1 });
  assert.deepEqual(again.calls, ctx.calls);
});

test('a journey to or from a region draws no globe for it', () => {
  loadAll();
  const base = { still: false, sunKm: 3e8, sunInView: false, sunDiameterKm: 1391400, t: 2, light: 0.2, caption: null, rocks: false };
  const to = Draw.journey(fakeCtx(), 820, 460, Object.assign({ progress: 0.95, from: E.get('mars'), to: E.get('asteroid-belt') }, base));
  assert.equal(to.toRadius, 0);
  assert.ok(to.rocks > 0, 'its rocks come into view near the end');
  const from = Draw.journey(fakeCtx(), 820, 460, Object.assign({ progress: 0.05, from: E.get('asteroid-belt'), to: E.get('ceres') }, base));
  assert.equal(from.fromShown, false);
  assert.equal(from.hull, true);
});

test('on the map a region is a ring round the Sun that can be chosen, behind the worlds', () => {
  loadAll();
  const jd = 2461385.5, belt = E.get('asteroid-belt'), reach = UI.mapLevelFor('asteroid-belt');
  assert.ok(reach >= belt.outerKm, 'the view chosen for a region holds its outer edge');
  const hits = Draw.map(fakeCtx(), 820, 460, { jd, cxKm: 0, cyKm: 0, radiusKm: reach, hereId: 'earth', pickId: 'asteroid-belt', dateText: 'x', kmText: UI.km });
  const ring = hits.filter(h => h.id === 'asteroid-belt')[0];
  assert.ok(ring && ring.ring, 'the belt is drawn as a ring');
  const scale = Math.min(820, 460) / 2 * 0.86 / reach;
  assert.ok(Math.abs(ring.ring[0] - belt.innerKm * scale) < 1e-6 && Math.abs(ring.ring[1] - belt.outerKm * scale) < 1e-6, 'to scale');
  assert.equal(ring.x, 410); assert.equal(ring.y, 230);
  /* a tap in the ring chooses the belt; a tap on a world in it (Ceres) chooses the world */
  const mid = (ring.ring[0] + ring.ring[1]) / 2, ceres = hits.filter(h => h.id === 'ceres')[0];
  let ang = 0, tx, ty;
  do { ang += 0.3; tx = 410 + Math.cos(ang) * mid; ty = 230 + Math.sin(ang) * mid; }
  while (hits.some(h => !h.ring && Math.hypot(h.x - tx, h.y - ty) <= 30));
  assert.equal(UI.mapHit(hits, tx, ty), 'asteroid-belt');
  assert.equal(UI.mapHit(hits, ceres.x, ceres.y), 'ceres');
  assert.equal(UI.mapHit(hits, 410 + ring.ring[1] + 40, 230) === 'asteroid-belt', false);
  /* a view too close in to reach the belt names it at the edge instead of drawing it somewhere it is not */
  const close = Draw.map(fakeCtx(), 820, 460, { jd, cxKm: 0, cyKm: 0, radiusKm: 1e8, hereId: 'earth', pickId: null, dateText: 'x', kmText: UI.km });
  const label = close.filter(h => h.id === 'asteroid-belt')[0];
  assert.ok(label && !label.ring && label.y < 40);
});

test('with no regions loaded the map and the route are exactly as before', () => {
  E.reset();
  fs.readdirSync(bodyDir).filter(f => f.endsWith('.js')).forEach(f => {
    const p = path.join(bodyDir, f);
    delete require.cache[require.resolve(p)];
    require(p);
  });
  assert.deepEqual(E.regions(), []);
  const r = E.route();
  assert.equal(r[r.indexOf('mars') + 1], 'ceres');
  const hits = Draw.map(fakeCtx(), 820, 460, { jd: 2461385.5, cxKm: 0, cyKm: 0, radiusKm: UI.mapLevels()[0], hereId: 'earth', pickId: null });
  assert.ok(hits.every(h => !h.ring));
});
