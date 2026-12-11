const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../../space/assets/space-engine.js');
require('../../../space/assets/bodies/jupiter.js');
require('../../../space/assets/bodies/io.js');

test('Io is a moon of Jupiter at NASA\'s distance, with no air layers', () => {
  const io = E.get('io');
  assert.deepEqual(E.validate(io), []);
  assert.equal(io.parent, 'jupiter');
  assert.equal(io.orbitKm, 422000);
  assert.equal(E.distanceKm('jupiter', 'io'), 422000);
  assert.equal(io.facts.diameter.value, 3643);
  assert.deepEqual(io.atmosphere.layers, []);
});

test('Io has its real named regions, mountains and volcanic craters, and the dive comes down at Loki Patera', () => {
  const io = E.get('io');
  const spots = [].concat.apply([], io.look.features.map(f => f.spots || []));
  const find = n => spots.find(s => s.name === n);
  assert.deepEqual([find('Loki Patera').lon, find('Loki Patera').lat, find('Loki Patera').diameterKm], [51.2, 12.97, 227.79]);
  assert.deepEqual([find('Colchis Regio').lon, find('Colchis Regio').lat], [154.98, 1.63]);
  assert.deepEqual([find('Tohil Mons').lon, find('Tohil Mons').lat], [-160.48, -29.5]);
  assert.equal(spots.length, 85);
  assert.equal(new Set(spots.map(s => s.name)).size, 85);
  assert.deepEqual(io.descent.lookAt, {lon: 51.2, lat: 12.97});
});
