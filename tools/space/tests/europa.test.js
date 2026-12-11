const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../../space/assets/space-engine.js');
require('../../../space/assets/bodies/jupiter.js');
require('../../../space/assets/bodies/europa.js');

test('Europa is a moon of Jupiter at NASA\'s distance, with no air layers', () => {
  const eu = E.get('europa');
  assert.deepEqual(E.validate(eu), []);
  assert.equal(eu.parent, 'jupiter');
  assert.equal(eu.orbitKm, 671000);
  assert.equal(E.distanceKm('jupiter', 'europa'), 671000);
  assert.equal(eu.facts.diameter.value, 3122);
  assert.equal(eu.facts.gravity.value, 1.31);
  assert.equal(eu.facts.temperature.value, -170);
  assert.deepEqual(eu.atmosphere.layers, []);
});

test('Europa has its real named regions, cracks, chaos and craters, and the dive comes down at Conamara Chaos', () => {
  const eu = E.get('europa');
  const spots = [].concat.apply([], eu.look.features.map(f => f.spots || []));
  const find = n => spots.find(s => s.name === n);
  assert.deepEqual([find('Conamara Chaos').lon, find('Conamara Chaos').lat, find('Conamara Chaos').diameterKm], [87.3, 9.7, 143.7]);
  assert.deepEqual([find('Pwyll').lon, find('Pwyll').lat, find('Pwyll').diameterKm], [88.6, -25.2, 45]);
  assert.deepEqual([find('Tyre').lon, find('Tyre').lat], [-146.6, 33.6]);
  assert.deepEqual([find('Annwn Regio').lon, find('Annwn Regio').lat], [40, 20]);
  assert.equal(spots.length, 106);
  assert.equal(new Set(spots.map(s => s.name)).size, 106);
  spots.forEach(s => assert.ok(s.lon >= -180 && s.lon <= 180 && s.lat >= -90 && s.lat <= 90, s.name));
  assert.deepEqual(eu.descent.lookAt, {lon: 87.3, lat: 9.7});
});
