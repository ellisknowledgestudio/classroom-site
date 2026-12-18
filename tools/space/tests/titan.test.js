const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../../space/assets/space-engine.js');
require('../../../space/assets/bodies/saturn.js');
require('../../../space/assets/bodies/titan.js');

test('Titan is a moon of Saturn at NASA\'s distance, with its thick air as one layer', () => {
  const t = E.get('titan');
  assert.deepEqual(E.validate(t), []);
  assert.equal(t.parent, 'saturn');
  assert.equal(t.orbitKm, 1221870);
  assert.equal(E.distanceKm('saturn', 'titan'), 1221870);
  assert.equal(t.facts.diameter.value, 5150);
  assert.equal(t.facts.temperature.value, -179);
  assert.equal(t.facts.gravity.value, null);
  assert.equal(t.atmosphere.layers.length, 1);
  assert.equal(t.atmosphere.layers[0].topKm, 600);
  assert.equal(t.atmosphere.layers[0].tempBottomC, -179);
});

test('Titan has its real named seas, highlands, mountains and craters, and the dive comes down where Huygens landed', () => {
  const t = E.get('titan');
  const spots = [].concat.apply([], t.look.features.map(f => f.spots || []));
  const find = n => spots.find(s => s.name === n);
  /* IAU centres are 0-360 west; the file uses east-positive -180..180 */
  assert.deepEqual([find('Kraken Mare').lon, find('Kraken Mare').lat, find('Kraken Mare').diameterKm], [50, 68, 1170]);
  assert.deepEqual([find('Xanadu').lon, find('Xanadu').lat, find('Xanadu').diameterKm], [-100, -15, 3400]);
  assert.deepEqual([find('Ontario Lacus').lon, find('Ontario Lacus').lat], [177, -72]);
  assert.deepEqual([find('Menrva').lon, find('Menrva').lat, find('Menrva').diameterKm], [-87.2, 20.1, 392]);
  assert.deepEqual([find('Selk').lon, find('Selk').lat], [161, 7]);
  assert.equal(spots.length, 50);
  assert.equal(new Set(spots.map(s => s.name)).size, 50);
  spots.forEach(s => assert.ok(s.lon >= -180 && s.lon <= 180 && s.lat >= -90 && s.lat <= 90, s.name));
  assert.deepEqual(t.descent.lookAt, {lon: 167.68, lat: -10.25});
});
