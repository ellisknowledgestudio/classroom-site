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

/* ---------- the scenes ---------- */

const LOOKS = {
  star: { colour: '#FFB07A', size: 0.2, companions: [{ colour: '#FFFFFF', size: 0.02, offset: [0.3, 0.1] }] },
  planet: { colour: '#6688AA', size: 0.25, starColour: '#FFB07A' },
  nebula: { colours: ['#88CCEE', '#EE8866'], shape: 'ring', size: 0.3 },
  supernova: { colours: ['#EE8866', '#88CCEE', '#FFFFFF'], shape: 'tangle', size: 0.3, pulsar: true },
  'black-hole': { colour: '#FFB347', size: 0.15, disc: true, companion: { colour: '#AACCFF', size: 0.1 } },
  galaxy: { colours: ['#CCDDFF', '#FFEEBB'], shape: 'spiral', size: 0.35, tiltDeg: 30 },
  edge: { colour: '#553322' }
};
function sample(kind) {
  return variant(s => {
    s.id = 'sample-' + kind; s.kind = kind; s.look = Object.assign({ picture: 'impression' }, LOOKS[kind]);
    if (kind === 'edge') { s.sky = null; }
  });
}

test('every kind of stop has a scene, the same on every visit, with an honest caption', () => {
  E.DEEP_KINDS.forEach(kind => {
    const s = sample(kind); assert.deepEqual(E.validate(s), [], kind);
    const a = fakeCtx(), b = fakeCtx();
    const rep = Draw.deep(a, 820, 460, s, 3, { light: 0 });
    Draw.deep(b, 820, 460, s, 3, { light: 0 });
    assert.deepEqual(b.calls, a.calls, kind);
    assert.equal(rep.kind, kind); assert.equal(rep.hull, true);
    assert.ok(kind === 'edge' ? rep.radius === 0 : rep.radius > 0 && rep.radius < 230, kind);
    assert.ok(rep.caption.indexOf('Artist\'s impression') === 0, kind);
    assert.ok(a.calls.some(c => c[0] === 'fillText' && c[1] === rep.caption), 'the caption is painted: ' + kind);
  });
  assert.equal(Draw.deep(fakeCtx(), 820, 460, sample('star'), 3, {}).parts, 1, 'one companion');
  assert.ok(Draw.deep(fakeCtx(), 820, 460, sample('galaxy'), 3, {}).parts >= 100);
  assert.equal(Draw.deep(fakeCtx(), 820, 460, sample('edge'), 3, {}).caption, 'Artist\'s impression: the oldest light is in every direction');
  const img = sample('black-hole'); img.look.picture = 'from-image'; img.look.pictureCredit = 'the Event Horizon Telescope';
  assert.equal(Draw.deep(fakeCtx(), 820, 460, img, 3, {}).caption, 'Drawn from a picture by the Event Horizon Telescope');
  assert.ok(Draw.deep(fakeCtx(), 820, 460, sample('star'), 3, {}).radius >
    Draw.deep(fakeCtx(), 820, 460, variant(s => { s.look.size = 0.05; }), 3, {}).radius, 'a giant fills more of the window than a dwarf');
  /* a look with nothing but its picture still draws: every other field has a fallback */
  E.DEEP_KINDS.forEach(kind => {
    const bare = variant(s => { s.id = 'bare-' + kind; s.kind = kind; s.look = { picture: 'impression' }; if (kind === 'edge') { s.sky = null; } });
    assert.doesNotThrow(() => Draw.deep(fakeCtx(), 390, 300, bare, 0, {}), kind);
  });
});

test('a journey to or from a deep-space stop grows no globe', () => {
  loadAll(true);
  const base = { still: false, sunKm: 3e8, sunInView: false, sunDiameterKm: 1391400, t: 2, light: 0, caption: null, rocks: false };
  const to = Draw.journey(fakeCtx(), 820, 460, Object.assign({ progress: 0.95, from: E.get('oort-cloud'), to: sample('star') }, base));
  assert.equal(to.toRadius, 0); assert.equal(to.hull, true);
  const from = Draw.journey(fakeCtx(), 820, 460, Object.assign({ progress: 0.05, from: sample('star'), to: E.get('earth') }, base));
  assert.equal(from.fromShown, false);
  const between = Draw.journey(fakeCtx(), 820, 460, Object.assign({ progress: 0.5, from: sample('star'), to: sample('galaxy') }, base));
  assert.equal(between.toRadius, 0);
});

/* ---------- the words on the page ---------- */

test('the page words light-years, kinds and trips for deep-space stops', () => {
  assert.equal(UI.lyText(4.24), '4.2 light-years');
  assert.equal(UI.lyText(1), '1 light-year');
  assert.equal(UI.lyText(860), '860 light-years');
  assert.equal(UI.lyText(6500), '6,500 light-years');
  assert.equal(UI.lyText(26000), '26,000 light-years');
  assert.equal(UI.lyText(168000), '168,000 light-years', 'a figure from NASA is not rounded away');
  assert.equal(UI.lyText(2537000), '2.5 million light-years');
  assert.equal(UI.lyText(13.5e9), '13.5 billion light-years');
  assert.equal(UI.lyText(null), 'Not known');
  assert.equal(UI.lyText(NaN), 'Not known');
  assert.equal(UI.lyText(7.5e6 / E.LY_KM), '7.5 million km');
  assert.equal(UI.yearsText(13.5e9), '13.5 billion years');
  assert.equal(UI.yearsText(1), '1 year');
  assert.equal(UI.deepKindLabel('black-hole'), 'Black hole');
  assert.equal(UI.deepKindLabel('planet'), 'Planet round another star');
  assert.equal(UI.deepKindLabel('edge'), 'The edge of what we can see');
  E.DEEP_KINDS.forEach(k => assert.ok(UI.deepKindLabel(k), k));
  assert.equal(UI.distanceLabel('from-sun'), 'Distance from the Sun');
  assert.equal(UI.distanceLabel('between-stops'), 'Distance between them');
  assert.equal(UI.distanceLabel('not-simple'), 'Distance');
  assert.equal(UI.distanceLabel('orbit-gap'), 'Distance between their orbits');
  assert.equal(UI.distanceLabel('average'), 'Average distance');
  loadAll(true);
  E.register(variant(s => { s.id = 'a'; s.distanceLy = 100; s.sky = { raDeg: 0, decDeg: 0 }; }));
  E.register(variant(s => { s.id = 'b'; s.distanceLy = 100; s.sky = { raDeg: 90, decDeg: 0 }; }));
  E.register(variant(s => { s.id = 'p'; s.kind = 'planet'; s.parent = 'a'; s.orbitKm = 7.5e6; }));
  E.register(variant(s => { s.id = 'z'; s.kind = 'galaxy'; s.distanceLy = null; s.lightTravelYears = 13.5e9; }));
  E.register(variant(s => { s.id = 'q'; s.distanceLy = null; }));
  assert.equal(UI.deepDistanceText(E.get('a')), '100 light-years');
  assert.equal(UI.deepDistanceText(E.get('p')), '100 light-years', 'a planet is as far away as its star');
  assert.equal(UI.deepLightText(E.get('a')), '100 years to reach us');
  assert.equal(UI.deepLightText(E.get('p')), '100 years to reach us');
  assert.equal(UI.deepLightText(E.get('z')), 'Its light set out 13.5 billion years ago');
  assert.ok(UI.deepDistanceText(E.get('z')).indexOf('No simple distance') === 0);
  assert.equal(UI.deepDistanceText(E.get('q')), 'Not known');
  assert.equal(UI.deepLightText(E.get('q')), 'Not known');
  assert.equal(UI.tripText('earth', 'z', E.C_KMH), 'Nobody can give a simple distance');
  assert.equal(UI.tripText('earth', 'q', 39937), 'Distance not known', 'no figure at all is not the same as no simple distance');
  assert.equal(UI.tripText('earth', 'a', E.C_KMH), '100 light-years · 100 years');
  assert.ok(UI.tripText('a', 'b', E.C_KMH).indexOf('about 140 light-years · ') === 0);
  assert.ok(/^7\.5 million km · /.test(UI.tripText('a', 'p', E.C_KMH)));
  assert.ok(/^7\.5 million km · /.test(UI.tripText('p', 'a', E.C_KMH)));
  assert.ok(/ km · /.test(UI.tripText('earth', 'mars', E.C_KMH)), 'worlds are worded as before');
  assert.equal(UI.tripText('earth', 'mars', 39937), UI.km(E.distanceKm('earth', 'mars')) + ' · ' + E.formatDuration(E.travelSeconds(E.distanceKm('earth', 'mars'), 39937)));
  assert.equal(UI.startBodyId('?body=a'), 'a');
  assert.equal(UI.startBodyId('?body=p'), 'p');
  assert.equal(UI.hasSunward(E.get('a')), true);
  [UI.tripText('earth', 'z', 39937), UI.tripText('earth', 'a', 39937), UI.tripText('a', 'p', E.C_KMH),
   UI.deepDistanceText(E.get('z')), UI.deepLightText(E.get('z'))]
    .forEach(t => assert.ok(!/NaN|undefined|^0 |—/.test(t), t));
  assert.ok(E.validate(variant(s => { delete s.parent; })).length, 'parent must be written, as null or a star');
});

/* ---------- the distance ladder ---------- */

function ladderView(hereId, pickId) { return { hereId, pickId, lyText: UI.lyText, yearsText: UI.yearsText }; }

test('the ladder puts every stop at its light-travel time, ten times further at each step', () => {
  assert.equal(UI.LADDER_DECADES, 11);
  assert.equal(UI.ladderFraction(1), 0);
  assert.ok(Math.abs(UI.ladderFraction(1000) - 3 / 11) < 1e-12);
  assert.equal(UI.ladderFraction(1e12), 1);
  assert.equal(UI.ladderFraction(0.5), 0);
  assert.equal(UI.ladderFraction(null), null);
  loadAll(true);
  E.register(variant(s => { s.id = 'near'; s.name = 'Near Star'; s.distanceLy = 4.2; }));
  E.register(variant(s => { s.id = 'twin-a'; s.name = 'Twin A With A Long Name'; s.distanceLy = 6500; }));
  E.register(variant(s => { s.id = 'twin-b'; s.name = 'Twin B With A Long Name'; s.distanceLy = 6600; }));
  E.register(variant(s => { s.id = 'old'; s.name = 'Old Galaxy'; s.kind = 'galaxy'; s.distanceLy = null; s.lightTravelYears = 13.5e9; }));
  E.register(variant(s => { s.id = 'near-p'; s.kind = 'planet'; s.parent = 'near'; s.orbitKm = 7e6; }));
  E.register(variant(s => { s.id = 'lost'; s.name = 'Lost Star'; s.distanceLy = null; }));
  const ctx = fakeCtx();
  const hits = Draw.ladder(ctx, 820, 460, ladderView('earth', 'twin-a'));
  const at = id => hits.filter(h => h.id === id && !h.label)[0];   /* the dot; a name is a tap target too (label: true) */
  const x0 = 820 * 0.08, x1 = 820 * 0.94;
  ['near', 'twin-a', 'twin-b', 'old'].forEach(id =>
    assert.ok(Math.abs(at(id).x - (x0 + (x1 - x0) * UI.ladderFraction(E.lightYears(E.get(id))))) < 0.5, id));
  assert.ok(at('near').x < at('twin-a').x && at('twin-b').x < at('old').x);
  assert.equal(at('near-p'), undefined, 'a planet is reached from its star');
  assert.equal(UI.mapHit(hits, at('near').x, at('near').y), 'near');
  assert.equal(UI.mapHit(hits, at('old').x, at('old').y), 'old');
  assert.ok(['twin-a', 'twin-b'].includes(UI.mapHit(hits, at('twin-a').x, at('twin-a').y)));
  assert.ok(at('earth') && Math.abs(at('earth').x - x0) < 0.5, 'the Solar System marker takes you back');
  /* the two near-twins' names do not overlap: fakeCtx measures 7 px a character, boxes are 18 px high */
  const names = ctx.calls.filter(c => c[0] === 'fillText' && /^Twin [AB]/.test(c[1]));
  assert.equal(names.length, 2);
  const [p, q] = names.map(c => ({ x: c[2], y: c[3], w: String(c[1]).length * 7 }));
  assert.ok(Math.abs(p.y - q.y) >= 18 || p.x + p.w <= q.x || q.x + q.w <= p.x, 'labels are staggered');
  names.forEach(c => assert.ok(c[2] >= 0 && c[2] + String(c[1]).length * 7 <= 820, 'a name stays inside the window'));
  const said = ctx.calls.filter(c => c[0] === 'fillText').map(c => String(c[1]));
  assert.ok(said.some(t => /not which way/.test(t)));
  assert.ok(said.some(t => /How long light takes to reach us/.test(t)));
  assert.ok(said.includes('1 million') && said.includes('1 billion') && said.includes('1,000'));
  assert.ok(said.some(t => /^Lost Star: distance not known/.test(t)), 'a stop with no figure is named honestly at the far end');
  assert.equal(UI.mapHit(hits, at('lost').x, at('lost').y), 'lost');
  /* the ship's own stop is marked */
  const here = fakeCtx(); Draw.ladder(here, 820, 460, ladderView('near', null));
  assert.ok(here.calls.some(c => c[0] === 'fillText' && c[1] === 'Near Star (you are here)'));
  /* a phone held upright still places every stop and keeps it tappable */
  const narrow = Draw.ladder(fakeCtx(), 390, 300, ladderView('earth', null));
  ['near', 'twin-a', 'twin-b', 'old', 'lost'].forEach(id => assert.ok(narrow.some(h => h.id === id), id));
  narrow.forEach(h => assert.ok(h.x >= 0 && h.x <= 390 && h.y >= 0 && h.y <= 300));
});

test('with no deep-space stops the ladder still draws, and the map is exactly as before', () => {
  loadAll(true);
  const hits = Draw.ladder(fakeCtx(), 820, 460, ladderView('earth', null));
  assert.equal(hits.filter(h => !h.label).length, 1);
  assert.ok(hits.every(h => h.id === 'earth'), 'only the Solar System marker and its name');
  assert.equal(Draw.ladder(fakeCtx(), 820, 460, ladderView('oort-cloud', null))[0].id, 'oort-cloud');
  assert.equal(UI.mapLevels().length, 5);
});

/* ---------- the stops themselves ---------- */

test('Proxima Centauri is the first stop beyond the Oort Cloud', () => {
  loadAll();
  const p = E.get('proxima-centauri'), r = E.route();
  assert.ok(E.isDeep(p)); assert.equal(p.kind, 'star'); assert.equal(p.parent, null);
  assert.ok(p.distanceLy >= 4.2 && p.distanceLy <= 4.25);          /* NASA's pages: 4.2, 4.24 and 4.25 light-years */
  assert.equal(UI.lyText(p.distanceLy), '4.2 light-years');
  assert.ok(Math.abs(p.sky.raDeg - 217.4) < 0.2 && Math.abs(p.sky.decDeg + 62.7) < 0.2);
  assert.equal(r[r.indexOf('oort-cloud') + 1], 'proxima-centauri');
  assert.equal(E.neighbours('oort-cloud').outward, 'proxima-centauri');
  assert.equal(E.neighbours('proxima-centauri').sunward, 'oort-cloud');
  assert.equal(p.look.picture, 'impression');
  assert.ok(p.look.size <= 0.15, 'a small red dwarf, not a giant');
  ['What it is', 'How far away', 'What it looks like', 'Solid surface', 'Visitors'].forEach(l => assert.ok(p.facts.some(f => f.label === l), l));
  assert.ok(p.sources.some(u => /nasa\.gov/.test(u)));
  assert.ok(p.sources.some(u => /uni-heidelberg\.de/.test(u)), 'the page its place in the sky comes from');
  assert.equal(UI.tripText('oort-cloud', 'proxima-centauri', E.C_KMH), '4.2 light-years · 4 years 88 days');
});

test('every deep-space file registers, is named after its id, is loaded by the page and has no pack', () => {
  loadAll();
  const dir = path.join(root, 'space/assets/deep'), files = fs.readdirSync(dir).filter(f => f.endsWith('.js'));
  const page = fs.readFileSync(path.join(root, 'space/explorer/index.html'), 'utf8');
  const packs = fs.readFileSync(path.join(root, 'space/assets/packs.js'), 'utf8');
  const handover = fs.readFileSync(path.join(root, 'tools/space/HANDOVER.md'), 'utf8');
  const live = handover.slice(handover.indexOf('## Live\n'), handover.indexOf('## Live regions'));
  assert.ok(files.length >= 1);
  assert.equal(E.deepStops().length, files.length);
  E.deepStops().forEach(s => {
    assert.deepEqual(E.validate(s), []);
    assert.ok(files.includes(s.id + '.js'), s.id);
    const at = page.indexOf('/space/assets/deep/' + s.id + '.js');
    assert.ok(at > page.indexOf('/space/assets/space-engine.js') && at < page.indexOf('/space/assets/space-draw.js'), s.id);
    assert.ok(!packs.includes('\'' + s.id + '\'') && !packs.includes('"' + s.id + '"'), s.id + ' has no pack');
    assert.ok(!live.includes(s.id + '.js'), s.id + ' is not under "## Live"');
    assert.ok(handover.includes('space/assets/deep/' + s.id + '.js'), s.id + ' is listed in the handover file');
    assert.ok(['impression', 'from-image'].includes(s.look.picture));
    if (s.look.picture === 'from-image') { assert.ok(s.look.pictureCredit && s.sources.length >= 2, s.id); }
    if (s.parent !== null) { assert.ok(E.isDeep(E.get(s.parent)) && E.get(s.parent).kind === 'star', s.id + ' goes round a star that is a stop'); }
  });
  files.forEach(f => assert.ok(!fs.readFileSync(path.join(dir, f), 'utf8').includes('`'), f));
});

/* ---------- found by the review of the whole branch ---------- */

test('what is announced when a stop is chosen uses the same words as the dials', () => {
  loadAll(true);
  E.register(variant(s => { s.id = 'a'; s.distanceLy = 100; s.sky = { raDeg: 0, decDeg: 0 }; }));
  E.register(variant(s => { s.id = 'z'; s.kind = 'galaxy'; s.distanceLy = null; s.lightTravelYears = 13.5e9; }));
  E.register(variant(s => { s.id = 'q'; s.distanceLy = null; }));
  assert.equal(UI.gapSentence('a', 'moon'), 'Distance from the Sun: 100 light-years.');
  assert.equal(UI.gapSentence('a', 'asteroid-belt'), 'Distance from the Sun: 100 light-years.');
  assert.equal(UI.gapSentence('earth', 'a'), 'Distance from the Sun: 100 light-years.');
  assert.equal(UI.gapSentence('z', 'earth'), 'Nobody can give a simple distance.');
  assert.equal(UI.gapSentence('q', 'earth'), 'Distance not known.');
  assert.equal(UI.gapSentence('earth', 'mars'), 'Distance between their orbits: ' + UI.km(E.distanceKm('earth', 'mars')) + '.');
  assert.equal(UI.gapSentence('mars', 'asteroid-belt'), 'Distance to its nearer edge: ' + UI.km(E.distanceKm('mars', 'asteroid-belt')) + '.');
});

test('a stop with no figure at all says "not known", not that space has stretched', () => {
  loadAll(true);
  E.register(variant(s => { s.id = 'a'; s.distanceLy = 100; }));
  E.register(variant(s => { s.id = 'z'; s.kind = 'galaxy'; s.distanceLy = null; s.lightTravelYears = 13.5e9; }));
  E.register(variant(s => { s.id = 'q'; s.distanceLy = null; }));
  E.register(variant(s => { s.id = 'orphan'; s.kind = 'planet'; s.parent = 'no-such-star'; s.orbitKm = 7e6; s.distanceLy = null; }));
  assert.equal(E.distanceKind('earth', 'q'), 'not-known');
  assert.equal(E.distanceKind('q', 'a'), 'not-known');
  assert.equal(E.distanceKind('earth', 'orphan'), 'not-known');
  assert.equal(E.distanceKind('earth', 'z'), 'not-simple');
  assert.equal(E.distanceKind('z', 'a'), 'not-simple');
  assert.equal(E.distanceKind('z', 'q'), 'not-simple');
  assert.equal(UI.distanceLabel('not-known'), 'Distance');
  assert.equal(UI.tripText('earth', 'orphan', 39937), 'Distance not known');
  assert.equal(UI.tripText('earth', 'z', 39937), 'Nobody can give a simple distance');
});

test('on the ladder a name can be tapped too, so two stops at the same distance can both be chosen', () => {
  loadAll(true);
  E.register(variant(s => { s.id = 'same-a'; s.name = 'Same Place A'; s.distanceLy = 55e6; }));
  E.register(variant(s => { s.id = 'same-b'; s.name = 'Same Place B'; s.distanceLy = 55e6; }));
  const hits = Draw.ladder(fakeCtx(), 820, 460, ladderView('earth', null));
  ['same-a', 'same-b'].forEach(id => {
    const name = hits.filter(h => h.id === id && h.label)[0];
    assert.ok(name, id + ' has a tap target on its name');
    assert.equal(UI.mapHit(hits, name.x, name.y), id);
  });
});

test('on a phone the names keep clear of the title and of the "distance not known" labels', () => {
  loadAll(true);
  for (let i = 0; i < 18; i++) {
    E.register(variant(s => { s.id = 'crowd-' + i; s.name = 'Crowd ' + i; s.distanceLy = 4 * Math.pow(3.2, i); }));
  }
  E.register(variant(s => { s.id = 'lost'; s.name = 'Lost Star'; s.distanceLy = null; }));
  [320, 340, 390].forEach(w => {
    const ctx = fakeCtx(); Draw.ladder(ctx, w, 300, ladderView('earth', null));
    const texts = ctx.calls.filter(c => c[0] === 'fillText').map(c => ({ t: String(c[1]), x: c[2], y: c[3], w: String(c[1]).length * 7 }));
    const fixed = texts.filter(o => /^How long light takes|distance not known/.test(o.t));
    assert.equal(fixed.length, 2);
    texts.filter(o => /^Crowd /.test(o.t)).forEach(n => fixed.forEach(f =>
      assert.ok(Math.abs(n.y - f.y) >= 18 || n.x + n.w <= f.x || f.x + f.w <= n.x, w + ' px: ' + n.t + ' is clear of ' + f.t)));
  });
});

test('at a planet that goes round a star, the ladder marks that star', () => {
  loadAll(true);
  E.register(variant(s => { s.id = 'near'; s.name = 'Near Star'; s.distanceLy = 4.2; }));
  E.register(variant(s => { s.id = 'near-p'; s.name = 'Near b'; s.kind = 'planet'; s.parent = 'near'; s.orbitKm = 7e6; }));
  const here = fakeCtx(); Draw.ladder(here, 820, 460, ladderView('near-p', null));
  assert.ok(here.calls.some(c => c[0] === 'fillText' && c[1] === 'Near Star (you are at Near b)'));
  const picked = fakeCtx(); Draw.ladder(picked, 820, 460, ladderView('earth', 'near-p'));
  assert.ok(picked.calls.some(c => c[0] === 'fillText' && c[1] === 'Near Star (Near b chosen)'));
});
