const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../../space/assets/space-engine.js');
require('../../../space/assets/bodies/ceres.js');
require('../../../space/assets/bodies/jupiter.js');

test('Jupiter is a planet with no solid surface, beyond Ceres, and agrees with Planet Explorer', () => {
  const j = E.get('jupiter');
  assert.deepEqual(E.validate(j), []);
  assert.equal(j.type, 'planet');
  assert.equal(j.solidSurface, false);
  assert.equal(j.facts.diameter.value, 142984);
  assert.equal(j.sunDistanceKm, 778500000);
  assert.equal(j.facts.temperature.value, -110);
  const r = E.route();
  assert.ok(r.indexOf('jupiter') > r.indexOf('ceres'));
});

test('Jupiter has its real named belts and zones in order, with the Great Red Spot south of the South Equatorial Belt', () => {
  const j = E.get('jupiter');
  const bands = j.look.features.find(f => f.kind === 'bands');
  assert.equal(bands.belts.length, 11);
  bands.belts.forEach((b, i) => { if (i) { assert.equal(b.latTop, bands.belts[i - 1].latBottom, b.name + ' meets the belt above it'); } });
  assert.equal(E.beltAt(j, 12).name, 'North Equatorial Belt');
  assert.equal(E.beltAt(j, 0).name, 'Equatorial Zone');
  assert.equal(E.beltAt(j, -15).name, 'South Equatorial Belt');
  assert.equal(E.beltAt(j, 28).name, 'North Temperate Belt');
  const grs = bands.spots.find(s => s.name === 'Great Red Spot');
  assert.equal(grs.diameterKm, 16350);
  assert.equal(E.beltAt(j, grs.lat).name, 'South Tropical Zone');
});

test('the Jupiter dive follows the Galileo probe and ends where its radio stopped, not at a surface', () => {
  const j = E.get('jupiter');
  assert.deepEqual(j.descent.lookAt, {lon: -4.4, lat: 6.5});
  assert.equal(j.descent.startKm, 180);
  assert.match(j.descent.endLabel, /no solid ground/);
  const r = E.descentReadout(j, 90);
  assert.equal(r.belt, 'North Equatorial Belt');
  assert.equal(r.windKmh, 540);
  assert.equal(r.tempC, null);
  assert.equal(r.pressureBar, null);
});
