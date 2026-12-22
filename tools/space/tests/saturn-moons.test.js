const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../../space/assets/space-engine.js');
require('../../../space/assets/bodies/saturn.js');
const IDS = ['mimas', 'tethys', 'dione', 'rhea', 'iapetus'];
IDS.concat(['enceladus', 'titan']).forEach(id => require('../../../space/assets/bodies/' + id + '.js'));
const spotsOf = id => [].concat.apply([], E.get(id).look.features.map(f => f.spots || []));
const find = (id, n) => spotsOf(id).find(s => s.name === n);

test('Mimas, Tethys, Dione, Rhea and Iapetus are solid moons of Saturn with NASA\'s figures', () => {
  const figures = { mimas: [185520, 394, null], tethys: [294660, 1066, -187], dione: [377400, 1124, -186], rhea: [527040, 1528, null], iapetus: [3560850, 1472, null] };
  IDS.forEach(id => {
    const m = E.get(id);
    assert.deepEqual(E.validate(m), [], id);
    assert.equal(m.type, 'moon');
    assert.equal(m.parent, 'saturn');
    assert.equal(m.solidSurface, true);
    assert.deepEqual([m.orbitKm, m.facts.diameter.value, m.facts.temperature.value], figures[id], id);
    assert.equal(m.facts.gravity.value, null, id + ': no NASA figure, so no guess');
    assert.deepEqual(m.atmosphere.layers, []);
  });
  assert.deepEqual(E.neighbours('saturn').moons, ['mimas', 'enceladus', 'tethys', 'dione', 'rhea', 'titan', 'iapetus']);
  assert.equal(E.get('saturn').facts.moons.value, 293);
});

test('each moon is drawn from its real IAU map, with west longitudes turned into east, and dives at a named place', () => {
  assert.deepEqual(IDS.map(id => spotsOf(id).length), [42, 53, 95, 96, 68]);
  assert.deepEqual([find('mimas', 'Herschel').lon, find('mimas', 'Herschel').lat, find('mimas', 'Herschel').diameterKm], [-111.76, -1.38, 139]);
  assert.deepEqual([find('tethys', 'Odysseus').lon, find('tethys', 'Odysseus').lat, find('tethys', 'Odysseus').diameterKm], [-128.89, 32.82, 445]);
  assert.deepEqual([find('dione', 'Padua Chasmata').lon, find('dione', 'Padua Chasmata').lat, find('dione', 'Padua Chasmata').diameterKm], [112.83, 17.7, 1025]);
  assert.deepEqual([find('rhea', 'Mamaldi').lon, find('rhea', 'Mamaldi').lat, find('rhea', 'Mamaldi').diameterKm], [176, 14, 480]);
  assert.deepEqual([find('iapetus', 'Engelier').lon, find('iapetus', 'Engelier').lat, find('iapetus', 'Engelier').diameterKm], [95.3, -40.5, 504]);
  IDS.forEach(id => {
    spotsOf(id).forEach(s => assert.ok(s.diameterKm > 0 && s.lon >= -180 && s.lon <= 180 && Math.abs(s.lat) <= 90, id + ' ' + s.name));
    const at = E.get(id).descent.lookAt;
    assert.ok(spotsOf(id).some(s => s.lon === at.lon && s.lat === at.lat), id + ' dives at a named place');
  });
});

test('Ithaca Chasma runs north-south and the ridge of Iapetus runs along its equator', () => {
  const ithaca = find('tethys', 'Ithaca Chasma');
  assert.deepEqual([ithaca.diameterKm, ithaca.heightKm], [100, 1219]);
  const ridge = spotsOf('iapetus').filter(s => / Mon(s|tes)$/.test(s.name));
  assert.equal(ridge.length, 9);
  ridge.forEach(s => { assert.equal(s.lat, 0, s.name); assert.ok(s.diameterKm > s.heightKm, s.name); });
  const dark = find('iapetus', 'Cassini Regio');
  assert.deepEqual([dark.lon, dark.lat], [-92.6, -28.1]);
});

test('Mimas, Tethys and Iapetus have swinging orbits; Dione and Rhea do not', () => {
  ['mimas', 'tethys', 'iapetus'].forEach(id => assert.ok(E.get(id).orbit.swing.tiltDeg > 0, id));
  ['dione', 'rhea', 'titan', 'enceladus'].forEach(id => assert.equal(E.get(id).orbit.swing, undefined, id));
  /* a stretched orbit comes closest at its closest point: Iapetus, e 0.028 */
  const i = E.get('iapetus'), len = p => Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z);
  let lo = Infinity, hi = 0;
  for (let d = 0; d < 80; d += 0.5) { const r = len(E.offsetKm('iapetus', i.orbit.epochJd + d)); lo = Math.min(lo, r); hi = Math.max(hi, r); }
  assert.ok(Math.abs(lo / i.orbitKm - (1 - 0.028)) < 0.001 && Math.abs(hi / i.orbitKm - (1 + 0.028)) < 0.001);
});
