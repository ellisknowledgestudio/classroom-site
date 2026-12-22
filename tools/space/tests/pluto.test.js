const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../../space/assets/space-engine.js');
require('../../../space/assets/bodies/neptune.js');
require('../../../space/assets/bodies/pluto.js');
require('../../../space/assets/bodies/charon.js');

const spotsOf = b => [].concat.apply([], b.look.features.map(f => f.spots || []));

test('Pluto is a solid dwarf planet beyond Neptune with NASA\'s figures', () => {
  const p = E.get('pluto');
  assert.deepEqual(E.validate(p), []);
  assert.equal(p.type, 'dwarf-planet');
  assert.equal(p.parent, null);
  assert.equal(p.solidSurface, true);
  assert.equal(p.sunDistanceKm, 5870000000);
  assert.equal(p.facts.diameter.value, 2376);
  assert.equal(p.facts.gravity.value, 0.62);
  assert.equal(p.facts.temperature.value, -232);
  assert.equal(p.facts.moons.value, 5);
  const r = E.route();
  assert.equal(r.indexOf('pluto'), r.indexOf('neptune') + 1);
  assert.deepEqual(E.neighbours('pluto').moons, ['charon']);
});

test('Pluto is drawn from all 73 IAU features, with longitudes turned into -180 to 180', () => {
  const spots = spotsOf(E.get('pluto'));
  const find = n => spots.find(s => s.name === n);
  assert.equal(spots.length, 73);
  assert.equal(new Set(spots.map(s => s.name)).size, 73);
  spots.forEach(s => assert.ok(s.lon >= -180 && s.lon <= 180 && s.lat >= -90 && s.lat <= 90 && s.diameterKm > 0, s.name));
  assert.deepEqual([find('Sputnik Planitia').lon, find('Sputnik Planitia').lat, find('Sputnik Planitia').heightKm], [178.69, 19.51, 1492]);
  assert.deepEqual([find('Tombaugh Regio').lon, find('Tombaugh Regio').lat], [-176.78, 7.62]);   /* IAU 183.22 E */
  assert.deepEqual([find('Burney').lon, find('Burney').lat, find('Burney').diameterKm], [133.79, 45.68, 296]);
  assert.deepEqual([find('Belton Regio').diameterKm, find('Belton Regio').heightKm], [3255, 1000]);
  assert.deepEqual([find('Simonelli').lon, find('Simonelli').diameterKm], [-45.24, 286]);       /* IAU 314.76 E */
});

test('the Pluto dive comes down at Tenzing Montes through its thin nitrogen air', () => {
  const p = E.get('pluto');
  assert.deepEqual(p.descent.lookAt, { lon: 177.38, lat: -15.61 });
  assert.match(p.descent.endLabel, /Tenzing Montes/);
  assert.equal(p.atmosphere.layers.length, 1);
  const l = p.atmosphere.layers[0];
  assert.deepEqual([l.bottomKm, l.topKm, l.pressureBottomBar], [0, 30, 0.000013]);
  assert.ok(Math.abs(l.pressureTopBar - 0.000013 * Math.exp(-30 / 18)) < 1e-7);
  assert.equal(l.tempBottomC, null, 'NASA gives only a range, so no single figure');
  assert.equal(E.descentReadout(p, 60).aboveAtmosphere, true);
  const r = E.descentReadout(p, 15);
  assert.equal(r.layer, 'Lower atmosphere');
  assert.ok(r.pressureBar < 0.000013 && r.pressureBar > 0.0000025);
});

test('Pluto goes round the Sun about once every 248 years', () => {
  const o = E.get('pluto').orbit;
  assert.ok(Math.abs(36000 / o.meanLongDeg[1] - 248) < 2);
  assert.ok(o.e[0] > 0.24 && o.e[0] < 0.25);
});

test('Charon is a solid moon of Pluto with NASA\'s figures', () => {
  const c = E.get('charon');
  assert.deepEqual(E.validate(c), []);
  assert.equal(c.type, 'moon');
  assert.equal(c.parent, 'pluto');
  assert.equal(c.solidSurface, true);
  assert.equal(c.orbitKm, 19596);
  assert.equal(c.facts.diameter.value, 1212);
  assert.equal(c.facts.gravity.value, 0.29);
  assert.equal(c.facts.temperature.value, null, 'no NASA figure, so no guess');
  assert.deepEqual(c.atmosphere.layers, []);
});

test('Charon is drawn from all 15 IAU features and the dive comes down at Kubrick Mons', () => {
  const c = E.get('charon');
  const spots = spotsOf(c);
  const find = n => spots.find(s => s.name === n);
  assert.equal(spots.length, 15);
  assert.equal(new Set(spots.map(s => s.name)).size, 15);
  assert.deepEqual([find('Dorothy').lon, find('Dorothy').lat, find('Dorothy').diameterKm], [40.58, 58.53, 261]);
  assert.deepEqual([find('Neverland Regio').lat, find('Neverland Regio').diameterKm], [85, 465]);
  assert.deepEqual([find('Nemo').lon, find('Nemo').lat], [-45.9, -15.7]);                         /* IAU 314.10 E */
  assert.deepEqual(c.descent.lookAt, { lon: find('Kubrick Mons').lon, lat: find('Kubrick Mons').lat });
  assert.match(c.descent.endLabel, /Kubrick Mons/);
});

test('Charon goes round Pluto once every 6.387 days, above Pluto\'s equator', () => {
  const o = E.get('charon').orbit;
  assert.ok(Math.abs(360 / o.degPerDay - 6.387222) < 0.0001);
  /* NASA's fact sheet gives Pluto's pole of rotation as R.A. 132.99, Dec. -6.16 */
  assert.ok(Math.abs(o.poleRaDeg - 132.99) < 0.2 && Math.abs(o.poleDecDeg - -6.16) < 0.2);
  const p = E.offsetKm('charon', 2461385.5);
  assert.ok(Math.abs(Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z) - 19596) < 1);
});

test('a spot that straddles the 180 degree line (Pluto\'s heart) is not mistaken for a band right round the globe', () => {
  const Draw = require('../../../space/assets/space-draw.js');
  const p = E.get('pluto');
  const heart = E.mappedOutlines(p, p.look.features.find(f => (f.spots || []).some(s => s.name === 'Tombaugh Regio')))[0].points;
  assert.equal(Draw.inShape(heart, 0, 0), false, 'the far side of Pluto is not inside the heart');
  assert.equal(Draw.inShape(heart, 90, 5), false);
  assert.equal(Draw.inShape(heart, 179, 5), true);
  assert.equal(Draw.inShape(heart, -170, 5), true);
  assert.equal(Draw.inShape(heart, -176.78, 60), false);
  /* outlines that do not cross the line are counted exactly as before */
  const box = [10, -10, 40, -10, 40, 20, 10, 20];
  assert.equal(Draw.inShape(box, 20, 0), true);
  assert.equal(Draw.inShape(box, 50, 0), false);
  assert.equal(Draw.inShape(box, -170, 0), false);
});
