const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../../space/assets/space-engine.js');
require('../../../space/assets/bodies/saturn.js');
require('../../../space/assets/bodies/enceladus.js');

test('Enceladus is a moon of Saturn at NASA\'s distance, with no air layers', () => {
  const e = E.get('enceladus');
  assert.deepEqual(E.validate(e), []);
  assert.equal(e.parent, 'saturn');
  assert.equal(e.orbitKm, 238020);
  assert.equal(E.distanceKm('saturn', 'enceladus'), 238020);
  assert.equal(e.facts.diameter.value, 500);
  assert.equal(e.facts.temperature.value, -201);
  assert.equal(e.facts.gravity.value, null);
  assert.deepEqual(e.atmosphere.layers, []);
});

test('Enceladus has its real named tiger stripes, sulci, plains and craters, and the dive comes down on a tiger stripe', () => {
  const e = E.get('enceladus');
  const spots = [].concat.apply([], e.look.features.map(f => f.spots || []));
  const find = n => spots.find(s => s.name === n);
  /* IAU centres are 0-360 west; the file uses east-positive -180..180 */
  assert.deepEqual([find('Baghdad Sulcus').lon, find('Baghdad Sulcus').lat, find('Baghdad Sulcus').diameterKm], [129.46, -86.91, 176]);
  assert.deepEqual([find('Alexandria Sulcus').lon, find('Alexandria Sulcus').lat, find('Alexandria Sulcus').diameterKm], [-137.56, -75.63, 111]);
  assert.deepEqual([find('Cairo Sulcus').lon, find('Cairo Sulcus').lat], [-154.48, -81.62]);
  assert.deepEqual([find('Damascus Sulcus').lon, find('Damascus Sulcus').lat, find('Damascus Sulcus').diameterKm], [74.13, -80.59, 125]);
  assert.deepEqual([find('Harran Sulci').lon, find('Harran Sulci').lat, find('Harran Sulci').diameterKm], [114.07, 26.39, 291]);
  assert.deepEqual([find('Ali Baba').lon, find('Ali Baba').lat, find('Ali Baba').diameterKm], [-17.51, 56.84, 34.09]);
  assert.deepEqual([find('Diyar Planitia').lon, find('Diyar Planitia').lat, find('Diyar Planitia').diameterKm], [108.05, -13.4, 325]);
  assert.equal(spots.length, 86);
  assert.equal(new Set(spots.map(s => s.name)).size, 86);
  spots.forEach(s => assert.ok(s.lon >= -180 && s.lon <= 180 && s.lat >= -90 && s.lat <= 90, s.name));
  assert.deepEqual(e.descent.lookAt, {lon: 74.13, lat: -80.59});
});
