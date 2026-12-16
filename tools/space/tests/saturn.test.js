const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../../space/assets/space-engine.js');
require('../../../space/assets/bodies/jupiter.js');
require('../../../space/assets/bodies/saturn.js');

test('Saturn is a planet with no solid surface, beyond Jupiter, and agrees with Planet Explorer', () => {
  const s = E.get('saturn');
  assert.deepEqual(E.validate(s), []);
  assert.equal(s.type, 'planet');
  assert.equal(s.solidSurface, false);
  assert.equal(s.facts.diameter.value, 120536);
  assert.equal(s.sunDistanceKm, 1432000000);
  assert.equal(s.facts.temperature.value, -140);
  const r = E.route();
  assert.ok(r.indexOf('saturn') > r.indexOf('jupiter'));
});

test('Saturn has its real named belts in order from north to south, without overlaps', () => {
  const s = E.get('saturn');
  const bands = s.look.features.find(f => f.kind === 'bands');
  assert.equal(bands.belts.length, 15);
  bands.belts.forEach((b, i) => { if (i) { assert.ok(b.latTop <= bands.belts[i - 1].latBottom, b.name + ' lies south of the belt above it'); } });
  assert.equal(E.beltAt(s, 0).name, 'Equatorial Zone');
  assert.equal(E.beltAt(s, -5).name, 'Equatorial Band');
  assert.equal(E.beltAt(s, 44).name, 'North Temperate Belt');
  assert.equal(E.beltAt(s, 25), null, 'the gap between the two parts of the North Equatorial Belt is left plain');
});

test('Saturn has its real rings, to scale, with the Cassini Division and the Encke Gap left as gaps', () => {
  const s = E.get('saturn');
  const ft = s.look.features.find(f => f.kind === 'rings');
  assert.equal(ft.tiltDeg, 26.73);
  const by = n => ft.rings.find(r => r.name === n);
  assert.equal(by('C ring').innerKm, 74658);
  assert.equal(by('B ring').outerKm, 117507);
  assert.equal(by('A ring (inside the Encke Gap)').innerKm, 122340);
  assert.equal(by('A ring (inside the Encke Gap)').outerKm, 133410);
  assert.equal(by('A ring (outside the Encke Gap)').outerKm, 136780);
  assert.equal(by('E ring').outerKm, 480000);
  assert.ok(by('B ring').opacity > by('A ring (inside the Encke Gap)').opacity && by('A ring (inside the Encke Gap)').opacity > by('C ring').opacity);
  assert.ok(!ft.rings.some(r => /^[DG] ring/.test(r.name)));
  assert.ok(s.facts.rings.text.length > 50);
});

test('the Saturn dive opens with the ring-plane crossing inside the innermost ring and ends at the cloud tops, not at a surface', () => {
  const s = E.get('saturn');
  const top = s.atmosphere.layers[0].topKm;
  assert.equal(top, 1900);
  assert.ok(s.descent.startKm > top);
  const ft = s.look.features.find(f => f.kind === 'rings');
  assert.ok(s.facts.diameter.value / 2 + s.descent.startKm < Math.min.apply(null, ft.rings.map(r => r.innerKm)));
  assert.match(s.descent.crossing.caption, /Cassini/);
  assert.match(s.descent.endLabel, /no solid ground/);
  const r = E.descentReadout(s, 900);
  assert.equal(r.belt, 'Equatorial Zone');
  assert.equal(r.windKmh, 1440);
});
