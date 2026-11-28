const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../../space/assets/space-engine.js');
require('../../../space/assets/bodies/venus.js');

test('Venus agrees with Planet Explorer', () => {
  const v = E.get('venus');
  assert.equal(v.facts.diameter.value, 12104);
  assert.equal(v.sunDistanceKm, 108200000);
  assert.equal(v.facts.temperature.value, 464);
});

test('Venus has its real highlands, and the dive comes down at Maxwell Montes', () => {
  const v = E.get('venus');
  const spots = [].concat.apply([], v.look.features.map(f => f.spots || []));
  const find = n => spots.find(s => s.name === n);
  assert.deepEqual([find('Aphrodite Terra').lon, find('Aphrodite Terra').lat, find('Aphrodite Terra').diameterKm], [104.8, -5.8, 10000]);
  assert.deepEqual([find('Maxwell Montes').lon, find('Maxwell Montes').lat], [3.3, 65.2]);
  assert.ok(spots.length >= 25);
  assert.deepEqual(v.descent.lookAt, {lon: 3.3, lat: 65.2});
  assert.equal(v.atmosphere.layers.length, 2);
});
