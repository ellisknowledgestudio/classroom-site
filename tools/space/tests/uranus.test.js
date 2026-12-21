const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../../space/assets/space-engine.js');
require('../../../space/assets/bodies/saturn.js');
require('../../../space/assets/bodies/uranus.js');

test('Uranus is a planet with no solid surface, beyond Saturn, and agrees with Planet Explorer', () => {
  const u = E.get('uranus');
  assert.deepEqual(E.validate(u), []);
  assert.equal(u.type, 'planet');
  assert.equal(u.solidSurface, false);
  assert.equal(u.facts.diameter.value, 51118);
  assert.equal(u.sunDistanceKm, 2867000000);
  assert.equal(u.facts.temperature.value, -195);
  const r = E.route();
  assert.ok(r.indexOf('uranus') > r.indexOf('saturn'));
});

test('Uranus has its real named bands, and the dive falls through the southern bright band', () => {
  const u = E.get('uranus');
  const bands = u.look.features.find(f => f.kind === 'bands');
  bands.belts.forEach((b, i) => { if (i) { assert.ok(b.latTop <= bands.belts[i - 1].latBottom, b.name + ' lies south of the band above it'); } });
  assert.equal(E.beltAt(u, -45).name, 'southern bright band');
  assert.equal(E.beltAt(u, 44).name, 'northern bright band');
  assert.equal(E.beltAt(u, 0), null, 'the equator is left plain: no source gives a band there');
  assert.equal(E.descentReadout(u, 10).belt, 'southern bright band');
  assert.match(u.descent.endLabel, /no solid ground/);
});

test('Uranus has its real narrow rings at NASA\'s distances, and the two unmeasured dust rings are not drawn', () => {
  const u = E.get('uranus');
  const ft = u.look.features.find(f => f.kind === 'rings');
  assert.equal(ft.tiltDeg, 82.23);
  const by = n => ft.rings.find(r => r.name === n);
  assert.equal((by('Epsilon ring').innerKm + by('Epsilon ring').outerKm) / 2, 51149);
  assert.equal((by('6 ring').innerKm + by('6 ring').outerKm) / 2, 41837);
  assert.equal(by('Nu ring (R/2003 U 2)').opacity, null);
  assert.equal(by('Mu ring (R/2003 U 1)').opacity, null);
  assert.ok(ft.rings.every(r => r.opacity === null || by('Epsilon ring').opacity >= r.opacity));
});
