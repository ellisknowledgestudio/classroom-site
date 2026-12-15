const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const E = require('../../../space/assets/space-engine.js');
const Draw = require('../../../space/assets/space-draw.js');
const dir = path.join(__dirname, '../../../space/assets/bodies');

/* A made-up ringed gas planet, used only here: the tests are about the rings code, not about any real world. */
function f(v) { return {value: v, unit: null, text: 'x'}; }
function ringed(id) {
  return {id: id, name: id, type: 'planet', parent: null, sunDistanceKm: 5, orbitKm: null, solidSurface: false,
    facts: {diameter: f(100000), gravity: f(1), day: f(null), year: f(null), temperature: f(1), moons: f(0), looksLike: f(null), missions: f(null),
      rings: {value: null, unit: null, text: 'Mostly ice.'}},
    look: {base: '#E8D8C0', shade: '#3A2A1A', features: [
      {kind: 'bands', colour: '#C9A27A', amount: 0.5, belts: [{name: 'North Belt', latTop: 18, latBottom: 7}]},
      {kind: 'rings', colour: '#D8C7A0', amount: 0.6, tiltDeg: 30,
        rings: [
          {name: 'Inner ring', innerKm: 60000, outerKm: 80000, opacity: 0.2},
          {name: 'Bright ring', innerKm: 80000, outerKm: 100000, opacity: 0.8, colour: '#E3D3AE', steps: [[90000, 0.5]]},
          {name: 'Outer ring', innerKm: 105000, outerKm: 120000, opacity: 0.5},
          {name: 'Unmeasured ring', innerKm: 130000, outerKm: 131000, opacity: null},
          {name: 'Faint wide ring', innerKm: 200000, outerKm: 400000, opacity: 0.01}
        ]}
    ]},
    atmosphere: {summary: 'gas', layers: [
      {name: 'Cloud tops', bottomKm: -100, topKm: 50, tempBottomC: 0, tempTopC: -100, pressureBottomBar: 10, pressureTopBar: 0.1, windKmh: null, madeOf: 'x', note: 'Clouds.'}
    ]},
    descent: {startKm: 3000, endKm: -100, endLabel: 'As deep as the probe went', lookAt: {lon: 0, lat: 10},
      crossing: {caption: 'Crossing the ring plane'}},
    sources: ['https://science.nasa.gov/x']};
}

/* A stand-in canvas that records what is filled and every ellipse and caption drawn. */
function fakeCanvas() {
  const fills = [], ellipses = [], texts = [], strokes = [];
  const gradient = { addColorStop: () => undefined };
  const ctx = new Proxy({
    fill: function () { fills.push(this.fillStyle); },
    stroke: function () { strokes.push(this.strokeStyle); },
    ellipse: function (x, y, rx, ry, rot, a0, a1) { ellipses.push({rx, ry, a0, a1}); },
    fillText: function (t) { texts.push(t); },
    measureText: () => ({width: 10})
  }, {
    get: (target, key) => (key in target) ? target[key]
      : (/^create.*Gradient$/.test(String(key)) ? () => gradient : () => undefined),
    set: (target, key, value) => { target[key] = value; return true; }
  });
  return { ctx, fills, ellipses, texts, strokes };
}
const INNER = 'rgba(216,199,160,0.2)', BRIGHT = 'rgba(227,211,174,0.8)', STEP = 'rgba(227,211,174,0.5)', OUTER = 'rgba(216,199,160,0.5)';

test('named rings are valid on a rings feature, and bad rings are rejected', () => {
  assert.deepEqual(E.validate(ringed('ringed')), []);
  const bad = (change) => { const b = ringed('ringed'); change(b.look.features[1], b); return E.validate(b).length; };
  assert.equal(bad(ft => { ft.rings[0].innerKm = 90000; }), 1, 'inner must be less than outer');
  assert.equal(bad(ft => { delete ft.rings[0].name; }), 1, 'a ring needs a name');
  assert.equal(bad(ft => { ft.rings[0].opacity = 1.2; }), 1, 'opacity is 0 to 1');
  assert.equal(bad(ft => { delete ft.rings[0].opacity; }), 1, 'opacity must be given, even if null');
  assert.equal(bad(ft => { ft.rings[1].innerKm = 79000; }), 1, 'rings must not overlap');
  assert.equal(bad(ft => { ft.rings[1].steps = [[70000, 0.5]]; }), 1, 'steps stay inside their ring');
  assert.equal(bad(ft => { ft.rings[1].steps = [[95000, 0.5], [90000, 0.4]]; }), 1, 'steps go outwards');
  assert.equal(bad(ft => { ft.rings[1].steps = [[90000, 2]]; }), 1, 'step opacity is 0 to 1');
  assert.equal(bad(ft => { ft.rings = []; }), 1, 'an empty list is not a set of rings');
  assert.equal(bad(ft => { delete ft.tiltDeg; }), 1, 'real rings need the real tilt');
  assert.equal(bad(ft => { ft.kind = 'clouds'; }), 1, 'rings belong on a rings feature');
  assert.equal(bad((ft, b) => { b.facts.rings = 'ice'; }), 1, 'the rings fact is {value, unit, text}');
  assert.equal(bad((ft, b) => { b.descent.crossing = {}; }), 1, 'a crossing needs its caption');
  assert.equal(bad(ft => { delete ft.rings; delete ft.tiltDeg; }), 0, 'rings without a list are still allowed');
  assert.equal(bad((ft, b) => { delete b.facts.rings; delete b.descent.crossing; }), 0, 'the rings fact and the crossing are optional');
});

test('in orbit the rings are drawn to scale, each at its own opacity, tipped by the real tilt', () => {
  const b = ringed('ringed'), c = fakeCanvas();
  Draw.orbit(c.ctx, 800, 600, b, 0);
  /* the view is fitted round the outermost ring that can be seen (120,000 km = 2.4 globe radii), not the faint wide one */
  const R = Math.min(600 * 0.3, 800 * 0.48 / 2.4), perKm = R / 50000;
  const close = (a, e) => Math.abs(a - e) < 1e-6;
  [60000, 80000, 90000, 100000, 105000, 120000, 200000, 400000].forEach(km => {
    const hits = c.ellipses.filter(e => close(e.rx, km * perKm) && close(e.ry, km * perKm * 0.5));
    assert.ok(hits.length >= 2, 'ring edge at ' + km + ' km, far half and near half, opened by sin 30');
  });
  assert.ok(!c.ellipses.some(e => close(e.rx, 130000 * perKm)), 'a ring with no published opacity is not drawn');
  [INNER, BRIGHT, STEP, OUTER].forEach(style => {
    assert.equal(c.fills.filter(s => s === style).length, 2, style + ' painted once behind the globe and once in front');
  });
  /* the far half goes down before the globe and the near half after it */
  const base = c.fills.indexOf('rgba(201,162,122,0.7)');                 /* the cloud belt, on the globe */
  assert.ok(c.fills.indexOf(BRIGHT) < base && c.fills.lastIndexOf(BRIGHT) > base);
  assert.ok(c.fills.some(s => s === 'rgba(0,0,8,0.88)'), "the planet's shadow lies across the rings");
  assert.ok(c.fills.some(s => /^rgba\(0,0,8,0\.(1[34]|5[56]|35)/.test(String(s))), 'the rings cast a shadow on the globe');
});

test('a rings feature without a list keeps the old drawing, and other worlds keep their size', () => {
  const b = ringed('plain');
  delete b.look.features[1].rings; delete b.look.features[1].tiltDeg;
  const c = fakeCanvas();
  Draw.orbit(c.ctx, 800, 600, b, 0);
  assert.equal(c.ellipses.length, 8, 'four made-up ellipses, behind and in front');
  assert.ok(c.ellipses.every(e => Math.abs(e.rx - 180 * 1.4) < 180 * 0.5));
  assert.ok(!c.fills.some(s => s === 'rgba(0,0,8,0.88)'));
});

test('the way in comes from above the ring plane: the rings open out as the planet grows', () => {
  const b = ringed('ringed');
  const squash = (p) => {
    const c = fakeCanvas();
    const r = Draw.journey(c.ctx, 800, 600, {progress: p, from: null, to: b, sunKm: 0, sunInView: false, sunDiameterKm: 0, light: 0.5, caption: null, rocks: false, t: 0});
    const e = c.ellipses.filter(x => x.rx > r.toRadius * 1.1)[0];
    return {open: e.ry / e.rx, radius: r.toRadius};
  };
  const far = squash(0.6), near = squash(0.9), there = squash(1);
  assert.ok(far.open < near.open && near.open < there.open);
  assert.ok(Math.abs(there.open - 0.5) < 1e-9, 'on arrival the rings are open by the real tilt');
  assert.equal(there.radius, Math.min(600 * 0.3, 800 * 0.48 / 2.4), 'and the globe is the size the orbit view shows');
});

test('the dive opens with the ring-plane crossing, named by its caption, and it ends at the top of the air', () => {
  const b = ringed('ringed');
  const at = (alt) => { const c = fakeCanvas(); Draw.descent(c.ctx, 800, 600, b, alt); return c; };
  const start = at(3000), mid = at(1525), air = at(40);
  [start, mid].forEach(c => {
    assert.ok(c.fills.includes(BRIGHT) && c.fills.includes(INNER), 'the rings are in the sky');
    assert.deepEqual(c.texts, ['Crossing the ring plane']);
  });
  assert.ok(!air.fills.includes(BRIGHT), 'no rings once inside the air');
  assert.deepEqual(air.texts, []);
  const plain = ringed('plain');
  delete plain.look.features[1].rings; delete plain.look.features[1].tiltDeg;
  const c = fakeCanvas();
  Draw.descent(c.ctx, 800, 600, plain, 3000);
  assert.deepEqual(c.texts, [], 'no crossing without real rings');
});

test('every world with real rings has a NASA source for their radii, a real tilt, and rings that do not overlap', () => {
  E.reset();
  fs.readdirSync(dir).filter(n => n.endsWith('.js')).forEach(n => {
    delete require.cache[require.resolve(path.join(dir, n))];
    require(path.join(dir, n));
  });
  E.all().forEach(b => {
    b.look.features.filter(ft => ft.rings).forEach(ft => {
      assert.equal(ft.kind, 'rings');
      assert.ok(typeof ft.tiltDeg === 'number', b.id + ' needs tiltDeg, its real axial tilt');
      /* ring radii come from a page in sources: NASA's ring fact sheet for the planet */
      assert.ok(b.sources.some(u => /^https:\/\/nssdc\.gsfc\.nasa\.gov\/planetary\/factsheet\/.*ring/.test(u)), b.id + ' needs the NASA ring fact sheet in sources');
      const sorted = ft.rings.slice().sort((x, y) => x.innerKm - y.innerKm);
      sorted.forEach((rg, i) => {
        assert.ok(rg.innerKm >= b.facts.diameter.value / 2, b.id + ': ' + rg.name + ' starts outside the globe');
        if (i) { assert.ok(rg.innerKm >= sorted[i - 1].outerKm, b.id + ': ' + rg.name + ' overlaps ' + sorted[i - 1].name); }
      });
      assert.ok(b.facts.rings, b.id + ' needs a rings entry in its fact file');
    });
  });
});
