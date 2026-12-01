const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../../space/assets/space-engine.js');
require('../../../space/assets/bodies/sun.js');
require('../../../space/assets/bodies/earth.js');
const Draw = require('../../../space/assets/space-draw.js');

test('the Sun is a star at the middle of the route, with NASA fact sheet figures', () => {
  const s = E.get('sun');
  assert.equal(s.type, 'star');
  assert.equal(s.sunDistanceKm, 0);
  assert.equal(s.solidSurface, false);
  assert.equal(s.facts.diameter.value, 2 * 695700);
  assert.equal(s.facts.gravity.value, 274);
  assert.equal(E.route()[0], 'sun');
  assert.equal(E.distanceKm('sun', 'earth'), 149600000);
  assert.deepEqual(s.atmosphere.layers.map(l => l.name), ['Photosphere', 'Chromosphere']);
  assert.equal(E.descentReadout(s, 0).tempC, 6327);
});

/* A stand-in canvas that records every colour stop put on a gradient. */
function fakeCanvas() {
  const stops = [];
  const gradient = { addColorStop: (at, colour) => stops.push(colour) };
  const fills = [];
  const ctx = new Proxy({ fillRect: function () { fills.push(this.fillStyle); } }, {
    get: (target, key) => (key in target) ? target[key]
      : (/^create.*Gradient$/.test(String(key)) ? () => gradient : () => undefined),
    set: (target, key, value) => { target[key] = value; return true; }
  });
  return { ctx, stops, fills };
}
const NIGHT = 'rgba(0,0,8,0.94)';

test('a star is drawn with no night side, but a planet still has one', () => {
  const sun = fakeCanvas(), earth = fakeCanvas();
  Draw.orbit(sun.ctx, 800, 600, E.get('sun'), 0);
  Draw.orbit(earth.ctx, 800, 600, E.get('earth'), 0);
  assert.ok(!sun.stops.includes(NIGHT), 'the Sun must not be shaded');
  assert.ok(earth.stops.includes(NIGHT), 'Earth keeps its night side');
});

test('the dive into a star does not get darker as you fall', () => {
  const s = E.get('sun'), c = fakeCanvas();
  [s.descent.startKm, 1500, 400, s.descent.endKm].forEach(km => Draw.descent(c.ctx, 800, 600, s, km));
  assert.ok(!c.fills.some(f => /^rgba\(0,0,8,/.test(String(f))), 'no dark wash over the Sun');
});
