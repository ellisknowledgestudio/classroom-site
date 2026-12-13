const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../../space/assets/space-engine.js');
require('../../../space/assets/bodies/jupiter.js');
require('../../../space/assets/bodies/callisto.js');

test('Callisto is a moon of Jupiter at NASA\'s distance, with no air layers', () => {
  const c = E.get('callisto');
  assert.deepEqual(E.validate(c), []);
  assert.equal(c.parent, 'jupiter');
  assert.equal(c.orbitKm, 1882700);
  assert.equal(E.distanceKm('jupiter', 'callisto'), 1882700);
  assert.equal(c.facts.diameter.value, 4821);
  assert.equal(c.facts.gravity.value, null);
  assert.equal(c.facts.temperature.value, null);
  assert.deepEqual(c.atmosphere.layers, []);
});

test('Callisto has its real named ringed features, crater chains and craters, and the dive comes down at Valhalla', () => {
  const c = E.get('callisto');
  const spots = [].concat.apply([], c.look.features.map(f => f.spots || []));
  const find = n => spots.find(s => s.name === n);
  assert.deepEqual([find('Valhalla').lon, find('Valhalla').lat, find('Valhalla').diameterKm], [-56, 14.7, 3000]);
  assert.deepEqual([find('Asgard').lon, find('Asgard').lat, find('Asgard').diameterKm], [-139.9, 32.2, 1400]);
  assert.deepEqual([find('Gipul Catena').lon, find('Gipul Catena').lat, find('Gipul Catena').diameterKm], [-54.2, 68.5, 641]);
  assert.deepEqual([find('Heimdall').lon, find('Heimdall').lat, find('Heimdall').diameterKm], [3, -63.5, 210]);
  assert.deepEqual([find('Lofn').lon, find('Lofn').lat, find('Lofn').diameterKm], [-22.3, -56.5, 200]);
  assert.equal(spots.length, 153);
  assert.equal(new Set(spots.map(s => s.name)).size, 153);
  spots.forEach(s => assert.ok(s.lon >= -180 && s.lon <= 180 && s.lat >= -90 && s.lat <= 90, s.name));
  assert.deepEqual(c.descent.lookAt, {lon: -56, lat: 14.7});
});
