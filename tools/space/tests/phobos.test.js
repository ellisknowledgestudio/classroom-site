const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../../space/assets/space-engine.js');
require('../../../space/assets/bodies/mars.js');
require('../../../space/assets/bodies/phobos.js');

test('Phobos is a moon of Mars at NASA\'s distance, with no air', () => {
  const p = E.get('phobos');
  assert.deepEqual(E.validate(p), []);
  assert.equal(p.parent, 'mars');
  assert.equal(p.orbitKm, 9378);
  assert.equal(E.distanceKm('mars', 'phobos'), 9378);
  assert.deepEqual(p.atmosphere.layers, []);
});

test('Phobos has its real named craters, and the dive comes down at Stickney', () => {
  const p = E.get('phobos');
  const spots = [].concat.apply([], p.look.features.map(f => f.spots || []));
  const find = n => spots.find(s => s.name === n);
  assert.deepEqual([find('Stickney').lon, find('Stickney').lat, find('Stickney').diameterKm], [-49, 1, 9]);
  assert.deepEqual([find('Hall').lon, find('Hall').lat], [150, -80]);
  assert.deepEqual([find('Kepler Dorsum').lon, find('Kepler Dorsum').lat], [4, -45]);
  assert.equal(spots.length, 20);
  spots.forEach(s => assert.ok(s.lon >= -180 && s.lon <= 180 && s.lat >= -90 && s.lat <= 90, s.name));
  assert.deepEqual(p.descent.lookAt, {lon: -49, lat: 1});
});
