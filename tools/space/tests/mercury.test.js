const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../../space/assets/space-engine.js');
require('../../../space/assets/bodies/mercury.js');

test('Mercury agrees with Planet Explorer', () => {
  const m = E.get('mercury');
  assert.equal(m.facts.diameter.value, 4879);
  assert.equal(m.sunDistanceKm, 57900000);
  assert.equal(m.facts.temperature.value, 167);
});

test('Mercury has its real plains and craters, and the dive comes down where MESSENGER did', () => {
  const m = E.get('mercury');
  const spots = [].concat.apply([], m.look.features.map(f => f.spots || []));
  const find = n => spots.find(s => s.name === n);
  assert.deepEqual([find('Caloris Planitia').lon, find('Caloris Planitia').lat, find('Caloris Planitia').diameterKm], [161.98, 31.65, 1550]);
  assert.deepEqual([find('Kuiper').lon, find('Kuiper').lat], [-31.32, -11.34]);
  assert.ok(spots.length >= 25);
  spots.forEach(s => assert.ok(s.lon >= -180 && s.lon <= 180 && s.lat >= -90 && s.lat <= 90, s.name));
  assert.deepEqual(m.descent.lookAt, {lon: -149.88, lat: 54.44});
  assert.deepEqual(m.atmosphere.layers, []);
  assert.equal(m.solidSurface, true);
});
