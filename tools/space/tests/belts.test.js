const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const E = require('../../../space/assets/space-engine.js');
const Draw = require('../../../space/assets/space-draw.js');
const dir = path.join(__dirname, '../../../space/assets/bodies');

/* A made-up gas planet, used only here: the tests are about the belts code, not about any real world. */
function f(v) { return {value: v, unit: null, text: 'x'}; }
function gas(id) {
  return {id: id, name: id, type: 'planet', parent: null, sunDistanceKm: 5, orbitKm: null, solidSurface: false,
    facts: {diameter: f(100000), gravity: f(1), day: f(null), year: f(null), temperature: f(1), moons: f(0), looksLike: f(null), missions: f(null)},
    look: {base: '#E8D8C0', shade: '#3A2A1A', features: [
      {kind: 'bands', colour: '#C9A27A', amount: 0.5,
        belts: [
          {name: 'North Belt', latTop: 18, latBottom: 7, colour: '#9C6B4A'},
          {name: 'South Belt', latTop: -7, latBottom: -20}
        ],
        spots: [{name: 'Big Storm', lon: 10, lat: -22, diameterKm: 16000, heightKm: 12000, colour: '#B5533C'}]}
    ]},
    atmosphere: {summary: 'gas', layers: [
      {name: 'Cloud tops', bottomKm: -100, topKm: 50, tempBottomC: 0, tempTopC: -100, pressureBottomBar: 10, pressureTopBar: 0.1, windKmh: null, madeOf: 'x', note: 'Clouds.'}
    ]},
    descent: {startKm: 100, endKm: -100, endLabel: 'As deep as the probe went', lookAt: {lon: 0, lat: 10}},
    sources: ['https://science.nasa.gov/x']};
}

/* A stand-in canvas that records what is filled, and how. */
function fakeCanvas() {
  const fills = [], rects = [];
  const gradient = { addColorStop: () => undefined };
  const ctx = new Proxy({
    fill: function (rule) { fills.push({style: this.fillStyle, rule: rule}); },
    fillRect: function () { rects.push(this.fillStyle); }
  }, {
    get: (target, key) => (key in target) ? target[key]
      : (/^create.*Gradient$/.test(String(key)) ? () => gradient : () => undefined),
    set: (target, key, value) => { target[key] = value; return true; }
  });
  return { ctx, fills, rects };
}
const NORTH = 'rgba(156,107,74,0.7)', SOUTH = 'rgba(201,162,122,0.7)';   /* amount 0.5 gives 0.4 + 0.3 */

test('named belts are valid on a bands feature, and bad belts are rejected', () => {
  assert.deepEqual(E.validate(gas('gas')), []);
  const bad = (change) => { const b = gas('gas'); change(b.look.features[0]); return E.validate(b).length; };
  assert.equal(bad(ft => { ft.belts[0].latTop = 5; }), 1, 'top must be above bottom');
  assert.equal(bad(ft => { delete ft.belts[0].name; }), 1, 'a belt needs a name');
  assert.equal(bad(ft => { ft.belts[1].latBottom = -95; }), 1, 'latitude out of range');
  assert.equal(bad(ft => { ft.belts[0].latTop = '18'; }), 1, 'latitudes are numbers');
  assert.equal(bad(ft => { ft.belts = []; }), 1, 'an empty list is not a map');
  assert.equal(bad(ft => { ft.kind = 'clouds'; }), 1, 'belts belong on a bands feature');
  assert.equal(bad(ft => { delete ft.belts; }), 0, 'bands without belts are still allowed');
});

test('the dials name the belt the dive falls through', () => {
  const b = gas('gas');
  assert.equal(E.beltAt(b, 10).name, 'North Belt');
  assert.equal(E.beltAt(b, -10).name, 'South Belt');
  assert.equal(E.beltAt(b, 0), null);
  const r = E.descentReadout(b, 0);
  assert.equal(r.belt, 'North Belt');
  assert.equal(r.layer, 'Cloud tops');
  assert.equal(r.note, 'Clouds. You are falling through the North Belt.');
  b.descent.lookAt = {lon: 0, lat: 0};                       /* between the belts */
  assert.equal(E.descentReadout(b, 0).belt, null);
  assert.equal(E.descentReadout(b, 0).note, 'Clouds.');
  assert.equal(E.descentReadout(b, 100).note, null, 'no belt named from above the air');
});

test('in orbit and in the dive each belt is drawn in its own colour, with the storm on top', () => {
  const b = gas('gas');
  [c => Draw.orbit(c, 800, 600, b, 0), c => Draw.descent(c, 800, 600, b, 20)].forEach(draw => {
    const c = fakeCanvas();
    draw(c.ctx);
    const styles = c.fills.map(x => x.style);
    assert.ok(c.fills.some(x => x.style === NORTH && x.rule === 'evenodd'), 'North Belt in its own colour');
    assert.ok(c.fills.some(x => x.style === SOUTH && x.rule === 'evenodd'), 'South Belt falls back to the feature colour');
    assert.ok(styles.lastIndexOf('#B5533C') > styles.lastIndexOf(SOUTH), 'the storm is drawn after the belts');
    assert.ok(!c.rects.some(s => /^rgba\(201,162,122,/.test(String(s))), 'no random stripes');
  });
});

test('a bands feature without belts keeps its random stripes', () => {
  const b = gas('plain');
  delete b.look.features[0].belts; delete b.look.features[0].spots;
  const c = fakeCanvas();
  Draw.orbit(c.ctx, 800, 600, b, 0);
  Draw.descent(c.ctx, 800, 600, b, 20);
  assert.ok(c.rects.filter(s => /^rgba\(201,162,122,/.test(String(s))).length > 9);
  assert.ok(!c.fills.some(x => x.rule === 'evenodd'));
});

test('every planet with no solid surface has real named belts, and its dive aims at a real place (a star is exempt)', () => {
  E.reset();
  fs.readdirSync(dir).filter(n => n.endsWith('.js')).forEach(n => {
    delete require.cache[require.resolve(path.join(dir, n))];
    require(path.join(dir, n));
  });
  E.all().filter(b => !b.solidSurface && b.type !== 'star').forEach(b => {
    const bands = b.look.features.filter(ft => ft.kind === 'bands' && ft.belts && ft.belts.length);
    assert.ok(bands.length, b.id + ' needs a bands feature with named belts at real latitudes');
    assert.ok(b.descent.lookAt, b.id + ' needs descent.lookAt');
    /* belt latitudes come from a page in sources: NASA, or a second published source named in a comment */
    assert.ok(b.sources.length >= 1, b.id + ' needs sources for its belt latitudes');
  });
  assert.equal(E.get('sun').look.features.some(ft => ft.belts), false);
});
