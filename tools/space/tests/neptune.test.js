const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../../space/assets/space-engine.js');
require('../../../space/assets/bodies/uranus.js');
require('../../../space/assets/bodies/neptune.js');

test('Neptune is a planet with no solid surface, beyond Uranus, and agrees with Planet Explorer', () => {
  const n = E.get('neptune');
  assert.deepEqual(E.validate(n), []);
  assert.equal(n.type, 'planet');
  assert.equal(n.solidSurface, false);
  assert.equal(n.facts.diameter.value, 49528);
  assert.equal(n.sunDistanceKm, 4515000000);
  assert.equal(n.facts.temperature.value, -200);
  assert.equal(n.facts.moons.value, 16);
  const r = E.route();
  assert.ok(r.indexOf('neptune') > r.indexOf('uranus'));
});

test('Neptune has its real named bands and the Great Dark Spot, and the dive falls through the dark band', () => {
  const n = E.get('neptune');
  const bands = n.look.features.find(f => f.kind === 'bands');
  bands.belts.forEach((b, i) => { if (i) { assert.ok(b.latTop <= bands.belts[i - 1].latBottom, b.name + ' lies south of the band above it'); } });
  assert.equal(E.beltAt(n, -60).name, 'dark band of the south polar wave');
  assert.equal(E.beltAt(n, -70).name, 'band of the South Polar Features');
  assert.equal(E.beltAt(n, 0), null, 'the equator is left plain: no source gives a band there');
  assert.equal(E.descentReadout(n, 10).belt, 'dark band of the south polar wave');
  const spot = bands.spots[0];
  assert.deepEqual([spot.lat, spot.diameterKm, spot.heightKm], [-22, 13000, 6600]);
  assert.match(n.descent.endLabel, /no solid ground/);
});

test('Neptune has its real faint rings at NASA\'s distances, and the Adams ring is the brightest', () => {
  const n = E.get('neptune');
  const ft = n.look.features.find(f => f.kind === 'rings');
  assert.equal(ft.tiltDeg, 28.32);
  const by = name => ft.rings.find(r => r.name === name);
  assert.equal((by('Adams ring').innerKm + by('Adams ring').outerKm) / 2, 62933);
  assert.equal((by('Galle ring').innerKm + by('Galle ring').outerKm) / 2, 41900);
  assert.equal((by('Le Verrier ring').innerKm + by('Le Verrier ring').outerKm) / 2, 53200);
  assert.ok(ft.rings.every(r => by('Adams ring').opacity >= r.opacity));
});
