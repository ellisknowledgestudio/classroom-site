const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../../space/assets/space-engine.js');
require('../../../space/assets/bodies/neptune.js');
require('../../../space/assets/bodies/triton.js');

test('Triton is a solid moon of Neptune with NASA\'s figures', () => {
  const t = E.get('triton');
  assert.deepEqual(E.validate(t), []);
  assert.equal(t.type, 'moon');
  assert.equal(t.parent, 'neptune');
  assert.equal(t.solidSurface, true);
  assert.equal(t.orbitKm, 354760);
  assert.equal(t.facts.diameter.value, 2707);
  assert.equal(t.facts.temperature.value, -235);
  assert.equal(t.facts.gravity.value, null, 'no NASA figure, so no guess');
  assert.deepEqual(t.atmosphere.layers, []);
  assert.ok(E.neighbours('neptune').moons.indexOf('triton') >= 0);
});

test('Triton is drawn from real, named places and the dive comes down at Leviathan Patera', () => {
  const t = E.get('triton');
  const spots = [].concat.apply([], t.look.features.map(f => f.spots || []));
  const find = n => spots.find(s => s.name === n);
  assert.deepEqual([find('Leviathan Patera').lon, find('Leviathan Patera').lat, find('Leviathan Patera').diameterKm], [28.5, 17, 80]);
  assert.deepEqual([find('Xuuch').lon, find('Xuuch').lat, find('Xuuch').diameterKm], [62.45, -6.43, 14]);
  assert.deepEqual([find('Tuonela Planitia').diameterKm, find('Tuonela Planitia').heightKm], [400, 150]);
  assert.ok(spots.length >= 9);
  assert.deepEqual(t.descent.lookAt, { lon: 28.5, lat: 17 });
  assert.match(t.descent.endLabel, /Leviathan Patera/);
});

test('Triton goes round Neptune backwards, once every 5.88 days', () => {
  const t = E.get('triton');
  assert.ok(Math.abs(360 / t.orbit.degPerDay - 5.876854) < 0.001);
  /* its orbit pole points south of the ecliptic: seen from above the Sun's north pole it goes round clockwise */
  const a = E.offsetKm('triton', 2461385.5), b = E.offsetKm('triton', 2461386.0);
  assert.ok(a.x * b.y - a.y * b.x < 0);
});
