const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../../space/assets/space-engine.js');
require('../../../space/assets/bodies/mars.js');
require('../../../space/assets/bodies/ceres.js');

test('Ceres is a dwarf planet on the route beyond Mars, with NASA\'s figures and no air layers', () => {
  const c = E.get('ceres');
  assert.deepEqual(E.validate(c), []);
  assert.equal(c.type, 'dwarf-planet');
  assert.equal(c.parent, null);
  assert.equal(c.sunDistanceKm, 413000000);
  assert.equal(c.facts.diameter.value, 950);
  assert.equal(c.facts.gravity.value, null);
  assert.equal(c.facts.temperature.value, null);
  assert.deepEqual(c.atmosphere.layers, []);
  const r = E.route();
  assert.ok(r.indexOf('ceres') > r.indexOf('mars'));
});

test('Ceres has its real craters and bright spot, and the dive comes down at Cerealia Facula', () => {
  const c = E.get('ceres');
  const spots = [].concat.apply([], c.look.features.map(f => f.spots || []));
  const find = n => spots.find(s => s.name === n);
  assert.deepEqual([find('Kerwan').lon, find('Kerwan').lat, find('Kerwan').diameterKm], [125, -10, 280]);
  assert.deepEqual([find('Occator').lon, find('Occator').lat, find('Occator').diameterKm], [-121, 20, 92]);
  assert.deepEqual([find('Cerealia Facula').lon, find('Cerealia Facula').lat, find('Cerealia Facula').diameterKm], [-120.4, 19.7, 14]);
  assert.deepEqual([find('Ahuna Mons').lon, find('Ahuna Mons').lat], [-44, -10]);
  assert.ok(spots.length >= 16);
  spots.forEach(s => assert.ok(s.lon >= -180 && s.lon <= 180 && s.lat >= -90 && s.lat <= 90, s.name));
  assert.deepEqual(c.descent.lookAt, {lon: -120.4, lat: 19.7});
});
