const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../../space/assets/space-engine.js');
require('../../../space/assets/bodies/jupiter.js');
require('../../../space/assets/bodies/ganymede.js');

test('Ganymede is a moon of Jupiter at NASA\'s distance, with no air layers', () => {
  const g = E.get('ganymede');
  assert.deepEqual(E.validate(g), []);
  assert.equal(g.parent, 'jupiter');
  assert.equal(g.orbitKm, 1070000);
  assert.equal(E.distanceKm('jupiter', 'ganymede'), 1070000);
  assert.equal(g.facts.diameter.value, 5262);
  assert.equal(g.facts.gravity.value, 1.43);
  assert.equal(g.facts.temperature.value, -160);
  assert.deepEqual(g.atmosphere.layers, []);
});

test('Ganymede has its real named dark regions, grooved belts, bright patches and craters, and the dive comes down at Tros', () => {
  const g = E.get('ganymede');
  const spots = [].concat.apply([], g.look.features.map(f => f.spots || []));
  const find = n => spots.find(s => s.name === n);
  assert.deepEqual([find('Galileo Regio').lon, find('Galileo Regio').lat, find('Galileo Regio').diameterKm], [-127, 45, 4440]);
  assert.deepEqual([find('Marius Regio').lon, find('Marius Regio').lat], [172.3, 2.5]);
  assert.deepEqual([find('Uruk Sulcus').lon, find('Uruk Sulcus').lat, find('Uruk Sulcus').diameterKm], [-160.3, 0.8, 2200]);
  assert.deepEqual([find('Gilgamesh').lon, find('Gilgamesh').lat, find('Gilgamesh').diameterKm], [-124.83, -62.84, 153]);
  assert.deepEqual([find('Tros').lon, find('Tros').lat, find('Tros').diameterKm], [-27.26, 11.14, 94]);
  assert.equal(spots.length, 195);
  assert.equal(new Set(spots.map(s => s.name)).size, 195);
  spots.forEach(s => assert.ok(s.lon >= -180 && s.lon <= 180 && s.lat >= -90 && s.lat <= 90, s.name));
  assert.deepEqual(g.descent.lookAt, {lon: -27.26, lat: 11.14});
});
