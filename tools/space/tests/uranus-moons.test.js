const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../../space/assets/space-engine.js');
require('../../../space/assets/bodies/uranus.js');
const IDS = ['miranda', 'ariel', 'umbriel', 'titania', 'oberon'];
IDS.forEach(id => require('../../../space/assets/bodies/' + id + '.js'));

test('the five big moons of Uranus are solid moons with NASA\'s figures, nearest first', () => {
  const figures = { miranda: [129900, 472], ariel: [190900, 1158], umbriel: [266000, 1169], titania: [436300, 1578], oberon: [583500, 1523] };
  IDS.forEach(id => {
    const m = E.get(id);
    assert.deepEqual(E.validate(m), [], id);
    assert.equal(m.type, 'moon');
    assert.equal(m.parent, 'uranus');
    assert.equal(m.solidSurface, true);
    assert.deepEqual([m.orbitKm, m.facts.diameter.value], figures[id], id);
    assert.equal(m.facts.gravity.value, null, id + ': no NASA figure, so no guess');
    assert.equal(m.facts.temperature.value, null, id + ': no NASA figure, so no guess');
    assert.deepEqual(m.atmosphere.layers, []);
  });
  assert.deepEqual(E.neighbours('uranus').moons, IDS);
  assert.equal(E.get('uranus').facts.moons.value, 29);
});

test('each moon is drawn from its real IAU map and the dive comes down at a named place', () => {
  const spotsOf = id => [].concat.apply([], E.get(id).look.features.map(f => f.spots || []));
  const find = (id, n) => spotsOf(id).find(s => s.name === n);
  assert.deepEqual([spotsOf('miranda').length, spotsOf('ariel').length, spotsOf('umbriel').length, spotsOf('titania').length, spotsOf('oberon').length], [18, 26, 13, 18, 10]);
  assert.deepEqual([find('miranda', 'Verona Rupes').lon, find('miranda', 'Verona Rupes').lat, find('miranda', 'Verona Rupes').diameterKm], [-12.2, -18.3, 116]);
  assert.deepEqual([find('ariel', 'Kachina Chasmata').lon, find('ariel', 'Kachina Chasmata').lat, find('ariel', 'Kachina Chasmata').diameterKm], [-114, -33.7, 622]);
  assert.deepEqual([find('umbriel', 'Wunda').lon, find('umbriel', 'Wunda').lat, find('umbriel', 'Wunda').diameterKm], [-86.4, -7.9, 131]);
  assert.deepEqual([find('titania', 'Messina Chasmata').lon, find('titania', 'Messina Chasmata').lat, find('titania', 'Messina Chasmata').diameterKm], [-25, -33.3, 1492]);
  assert.deepEqual([find('oberon', 'Hamlet').lon, find('oberon', 'Hamlet').lat, find('oberon', 'Hamlet').diameterKm], [44.4, -46.1, 206]);
  IDS.forEach(id => {
    /* Voyager 2 saw only the sunlit southern half of each moon */
    spotsOf(id).forEach(s => assert.ok(s.lat < 0 && s.lon >= -180 && s.lon <= 180, id + ' ' + s.name));
    const at = E.get(id).descent.lookAt;
    assert.ok(spotsOf(id).some(s => s.lon === at.lon && s.lat === at.lat), id + ' dives at a named place');
  });
});

test('a swinging orbit is tipped to its steady plane, and its crossing point creeps round', () => {
  const mir = E.get('miranda').orbit, steady = E.moonPlane({ poleRaDeg: mir.poleRaDeg, poleDecDeg: mir.poleDecDeg });
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const pole0 = cross(steady.e1, steady.e2);
  [0, 1000, 3000].forEach(days => {
    const pl = E.moonPlane(mir, days), pole = cross(pl.e1, pl.e2);
    assert.ok(Math.abs(Math.acos(dot(pole, pole0)) * 180 / Math.PI - 4.4) < 1e-6, 'tipped 4.4 degrees to the steady plane');
    assert.ok(Math.abs(dot(pl.e1, pole0)) < 1e-9, 'the crossing point lies in the steady plane');
    assert.ok(Math.abs(dot(pl.e1, pl.e2)) < 1e-9);
  });
  /* the crossing point goes once round, backwards, in 17.787 years */
  const a = E.moonPlane(mir, 0).e1, b = E.moonPlane(mir, 17.787 * 365.25).e1, half = E.moonPlane(mir, 17.787 * 365.25 / 2).e1;
  assert.ok(dot(a, b) > 0.999999);
  assert.ok(dot(a, half) < -0.999999);
  assert.ok(mir.swing.nodeDegPerDay < 0);
  /* a moon without a swing is placed exactly as before */
  assert.deepEqual(E.moonPlane(E.get('titania').orbit, 500), E.moonPlane(E.get('titania').orbit));
});

test('a bad swing is refused', () => {
  const m = JSON.parse(JSON.stringify(E.get('miranda')));
  m.id = 'bad-swing';
  m.orbit.swing = { tiltDeg: 4.4, nodeDeg: 'x', nodeDegPerDay: -0.05 };
  assert.ok(E.validate(m).some(p => /swing/.test(p)));
});
