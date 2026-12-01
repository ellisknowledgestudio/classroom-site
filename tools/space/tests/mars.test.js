const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../../space/assets/space-engine.js');
require('../../../space/assets/bodies/mars.js');

test('Mars agrees with Planet Explorer', () => {
  const m = E.get('mars');
  assert.equal(m.facts.diameter.value, 6792);
  assert.equal(m.sunDistanceKm, 228000000);
  assert.equal(m.facts.temperature.value, -65);
});

test('Mars has its real volcanoes, canyon, basins and ice caps, and the dive comes down at Jezero Crater', () => {
  const m = E.get('mars');
  const spots = [].concat.apply([], m.look.features.map(f => f.spots || []));
  const find = n => spots.find(s => s.name === n);
  assert.deepEqual([find('Olympus Mons').lon, find('Olympus Mons').lat, find('Olympus Mons').diameterKm], [-133.8, 18.65, 648]);
  assert.deepEqual([find('Hellas Planitia').lon, find('Hellas Planitia').lat], [70.5, -42.5]);
  assert.deepEqual([find('Valles Marineris').lon, find('Valles Marineris').lat, find('Valles Marineris').diameterKm], [-59.2, -13.9, 3870]);
  assert.deepEqual([find('Syrtis Major Planum').lon, find('Syrtis Major Planum').lat], [69.5, 8.41]);
  assert.ok(find('Planum Boreum').lat > 85 && find('Planum Australe').lat < -80);
  assert.ok(spots.length >= 50);
  spots.forEach(s => assert.ok(s.lon >= -180 && s.lon <= 180 && s.lat >= -90 && s.lat <= 90, s.name));
  assert.deepEqual(m.descent.lookAt, {lon: 77.62, lat: 18.41});
});

test('Mars has thin air that gets colder and thinner with height', () => {
  const layers = E.get('mars').atmosphere.layers;
  assert.equal(layers.length, 2);
  assert.ok(layers[0].pressureBottomBar < 0.01);
  assert.ok(layers[0].tempTopC < layers[0].tempBottomC);
  assert.ok(layers[0].pressureTopBar < layers[0].pressureBottomBar);
});
