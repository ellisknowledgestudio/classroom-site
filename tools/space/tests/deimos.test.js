const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../../space/assets/space-engine.js');
require('../../../space/assets/bodies/mars.js');
require('../../../space/assets/bodies/deimos.js');

test('Deimos is a moon of Mars at NASA\'s distance, with no air', () => {
  const d = E.get('deimos');
  assert.deepEqual(E.validate(d), []);
  assert.equal(d.parent, 'mars');
  assert.equal(d.orbitKm, 23459);
  assert.equal(E.distanceKm('mars', 'deimos'), 23459);
  assert.deepEqual(d.atmosphere.layers, []);
});

test('Deimos has its two real named craters, and the dive comes down at Voltaire', () => {
  const d = E.get('deimos');
  const spots = [].concat.apply([], d.look.features.map(f => f.spots || []));
  const find = n => spots.find(s => s.name === n);
  assert.deepEqual([find('Voltaire').lon, find('Voltaire').lat, find('Voltaire').diameterKm], [-3.5, 22, 1.9]);
  assert.deepEqual([find('Swift').lon, find('Swift').lat, find('Swift').diameterKm], [1.8, 12.5, 1]);
  assert.equal(spots.length, 2);
  assert.deepEqual(d.descent.lookAt, {lon: -3.5, lat: 22});
});
