/* The map's sums: how far each view reaches, zooming between views, and which world a tap lands on. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../../..');
const E = require('../../../space/assets/space-engine.js');
const UI = require('../../../space/assets/space-ui.js');
const Draw = require('../../../space/assets/space-draw.js');
const dir = path.join(root, 'space/assets/bodies');
function loadAll() {
  E.reset();
  fs.readdirSync(dir).filter(f => f.endsWith('.js')).forEach(f => {
    const p = path.join(dir, f);
    delete require.cache[require.resolve(p)];
    require(p);
  });
}

test('the widest view holds every world, and each closer view shows at least 2.2 times more detail', () => {
  loadAll();
  const levels = UI.mapLevels(), jd = 2461385.5;
  E.all().forEach(b => {
    const p = E.positionKm(b.id, jd);
    assert.ok(Math.sqrt(p.x * p.x + p.y * p.y) < levels[0], b.id + ' is off the edge of the whole-system view');
  });
  for (let i = 1; i < levels.length; i++) { assert.ok(levels[i] <= levels[i - 1] / 2.2); }
  assert.ok(levels.length >= 2, 'there must be a closer view of the inner planets');
});

test('zooming in on a planet fits its furthest moon; a moon is shown in its planet\'s view', () => {
  loadAll();
  assert.equal(UI.mapFit('sun'), UI.mapLevels()[0]);
  assert.equal(UI.mapFit('mars'), 23459 * 1.3);
  assert.equal(UI.mapFit('earth'), 384400 * 1.3);
  assert.ok(UI.mapFit('venus') > 12104);          /* no moons: a view a few planet-widths across */
  assert.equal(UI.mapLevelFor('phobos'), UI.mapLevelFor('mars'));
  assert.equal(UI.mapLevelFor('uranus'), UI.mapLevels()[0]);   /* the outermost world on the map needs the widest view */
  assert.ok(UI.mapLevelFor('jupiter') <= UI.mapLevels()[0]);
  assert.ok(UI.mapLevelFor('mercury') < UI.mapLevels()[0]);
  assert.equal(UI.mapLevelFor('nowhere'), UI.mapLevels()[0]);
});

test('a zoom starts at one view, ends at the other, and keeps its target still on screen', () => {
  const from = { x: 0, y: 0, r: 9e8 }, to = { x: 2e8, y: -1e8, r: 3e4 };
  assert.deepEqual(UI.mapTween(from, to, 0), from);
  const end = UI.mapTween(from, to, 1);
  assert.ok(Math.abs(end.x - to.x) < 1e-3 && Math.abs(end.y - to.y) < 1e-3 && Math.abs(end.r - to.r) < 1e-6);
  /* the target starts 2e8 / 9e8 of the reach to the right of the middle. On the way in it never drifts further
     out than that (so it cannot fly off the screen), and it slides steadily to the middle. */
  let last = 2e8 / 9e8;
  [0.1, 0.2, 0.35, 0.5, 0.65, 0.8, 0.9, 0.97].forEach(k => {
    const v = UI.mapTween(from, to, k), share = (to.x - v.x) / v.r;
    assert.ok(share >= 0 && share <= last + 1e-9, 'k=' + k);
    assert.ok(v.r < from.r && v.r > to.r);
    last = share;
  });
  /* same reach, new middle: a plain slide */
  const slide = UI.mapTween({ x: 0, y: 0, r: 5 }, { x: 10, y: 0, r: 5 }, 0.5);
  assert.ok(Math.abs(slide.x - 5) < 1e-9 && slide.r === 5);
  assert.ok(isFinite(UI.mapTween(from, to, 7).r) && isFinite(UI.mapTween(from, to, -3).r));
});

test('a tap lands on the nearest world within a finger\'s width, and empty space gives nothing', () => {
  const hits = [{ id: 'mars', x: 100, y: 100, r: 30 }, { id: 'phobos', x: 140, y: 100, r: 3 }];
  assert.equal(UI.mapHit(hits, 100, 100), 'mars');
  assert.equal(UI.mapHit(hits, 136, 104), 'phobos');     /* inside Mars's finger circle too, but nearer Phobos */
  assert.equal(UI.mapHit(hits, 160, 100), 'phobos');     /* 20 px away from a 3 px dot still counts */
  assert.equal(UI.mapHit(hits, 300, 300), null);
  assert.equal(UI.mapHit([], 10, 10), null);
  assert.equal(UI.mapHit(undefined, 10, 10), null);
});

test('the scale bar is a round number that fits', () => {
  assert.deepEqual(Draw.scaleBar(1000, 150), { km: 100000, px: 100 });
  const b = Draw.scaleBar(3.3e6, 120);
  assert.equal(b.km, 200000000);
  assert.ok(b.px <= 120);
  assert.deepEqual(Draw.scaleBar(0, 100), { km: 0, px: 0 });
  assert.deepEqual(Draw.scaleBar(NaN, 100), { km: 0, px: 0 });
});

test('the page has the list of worlds for the map, and explains the map', () => {
  const page = fs.readFileSync(path.join(root, 'space/explorer/index.html'), 'utf8');
  assert.ok(page.includes('data-sx="worlds"'));
  assert.ok(page.includes('distance today'));
  assert.ok(page.includes('https://ssd.jpl.nasa.gov/planets/approx_pos.html'));
});

/* The map is drawn with a stand-in canvas that records nothing: this checks it runs and reports what it drew. */
function fakeCtx() {
  const grad = { addColorStop() {} };
  return new Proxy({}, { get(t, k) {
    if (k === 'measureText') { return s => ({ width: String(s).length * 7 }); }
    if (k === 'createRadialGradient' || k === 'createLinearGradient') { return () => grad; }
    if (k in t) { return t[k]; }
    return () => {};
  }, set(t, k, v) { t[k] = v; return true; } });
}

test('the whole-system map draws the Sun and planets but not moons; zoomed in, the moons appear', () => {
  loadAll();
  const jd = 2461385.5;
  const wide = Draw.map(fakeCtx(), 820, 460, { jd, cxKm: 0, cyKm: 0, radiusKm: UI.mapLevels()[0], hereId: 'phobos', pickId: 'jupiter', dateText: 'x', kmText: UI.km });
  const ids = wide.map(h => h.id);
  ['sun', 'mercury', 'venus', 'earth', 'mars', 'ceres', 'jupiter'].forEach(id => assert.ok(ids.includes(id), id));
  ['moon', 'phobos', 'deimos'].forEach(id => assert.ok(!ids.includes(id), id + ' is too close to its planet to show at this zoom'));
  const mars = E.positionKm('mars', jd);
  const near = Draw.map(fakeCtx(), 360, 300, { jd, cxKm: mars.x, cyKm: mars.y, radiusKm: UI.mapFit('mars'), hereId: 'earth', pickId: null });
  assert.deepEqual(near.map(h => h.id).sort(), ['deimos', 'mars', 'phobos']);
  const m = near.filter(h => h.id === 'mars')[0];
  assert.ok(Math.abs(m.x - 180) < 1e-6 && Math.abs(m.y - 150) < 1e-6);
  assert.ok(m.r > 10, 'Mars is drawn at its true size once that is big enough to see');
});

test('a world with no orbit is left off the map, never put at a guessed place', () => {
  loadAll();
  const b = JSON.parse(JSON.stringify(E.get('mars')));
  b.id = 'saturn-test'; b.sunDistanceKm = 1432000000; delete b.orbit;
  assert.equal(E.register(b), true);
  const hits = Draw.map(fakeCtx(), 820, 460, { jd: 2461385.5, cxKm: 0, cyKm: 0, radiusKm: 2e9, hereId: 'saturn-test', pickId: 'saturn-test' });
  assert.ok(!hits.some(h => h.id === 'saturn-test'));
  assert.ok(E.destinations('earth').includes('saturn-test'), 'it can still be chosen from the list');
});
