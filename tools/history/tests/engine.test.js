// Run with:  node --test tools/history/tests/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('../../../history/assets/history-engine.js');
const PINS = require('../../../history/assets/pins.json');
const TRAILS = require('../../../history/assets/trails.json');

test('six eras run from 3000 BC to the last year with no gaps', () => {
  assert.equal(H.ERAS.length, 6);
  assert.equal(H.ERAS[0].from, -3000);
  assert.equal(H.ERAS[5].to, H.LAST_YEAR);
  assert.ok(H.LAST_YEAR >= 2026);
  for (let i = 1; i < H.ERAS.length; i++) assert.equal(H.ERAS[i].from, H.ERAS[i - 1].to);
});

test('every era gets the same width on the slider', () => {
  assert.equal(H.sliderToYear(0), -3000);
  assert.equal(H.sliderToYear(100), -500);
  assert.equal(H.sliderToYear(250), 975);
  assert.equal(H.sliderToYear(550), Math.round(1900 + (H.LAST_YEAR - 1900) / 2));
  assert.equal(H.sliderToYear(600), H.LAST_YEAR);
  assert.equal(H.sliderToYear(-5), -3000);
  assert.equal(H.sliderToYear(999), H.LAST_YEAR);
});

test('there is no year 0', () => {
  for (let p = 100; p <= 200; p += 0.05) assert.notEqual(H.sliderToYear(p), 0);
});

test('year to slider and back agree', () => {
  [-3000, -2560, -500, -221, 1, 499, 1066, 1450, 1492, 1876, 1969, 2000, 2021, H.LAST_YEAR].forEach((y) => {
    assert.equal(H.sliderToYear(H.yearToSlider(y)), y, 'year ' + y);
  });
});

test('eraAt puts boundary years in the later era, and 2000 in the last', () => {
  assert.equal(H.eraAt(-500).id, 'classical');
  assert.equal(H.eraAt(-501).id, 'ancient');
  assert.equal(H.eraAt(1450).id, 'exploration');
  assert.equal(H.eraAt(2000).id, 'modern');
  assert.equal(H.eraAt(H.LAST_YEAR).id, 'modern');
  assert.equal(H.eraAt(H.LAST_YEAR + 1), null);
  assert.equal(H.eraAt(-3001), null);
});

test('years are written the way a history book writes them', () => {
  assert.equal(H.formatYear(-2560), '2560 BC');
  assert.equal(H.formatYear(500), 'AD 500');
  assert.equal(H.formatYear(1066), '1066');
});

test('a pin glows only in its own era, brightest at its own year', () => {
  const pin = { era: 'medieval', year: 1066 };
  const at = H.yearToSlider(1066);
  assert.equal(H.strength(pin, at), 1);
  assert.ok(H.strength(pin, 201) < 1 && H.strength(pin, 201) >= 0.5);
  assert.equal(H.strength(pin, 150), 0);
  assert.equal(H.strength(pin, 350), 0);
});

test('visible pins come in date order and the current pin is the closest in time', () => {
  const pins = [
    { id: 'b', era: 'medieval', year: 1215 }, { id: 'a', era: 'medieval', year: 1066 }, { id: 'c', era: 'modern', year: 1969 }
  ];
  assert.deepEqual(H.visiblePins(pins, 250).map((p) => p.id), ['a', 'b']);
  assert.equal(H.currentPin(pins, H.yearToSlider(1200)).id, 'b');
  assert.equal(H.currentPin(pins, H.yearToSlider(1100)).id, 'a');
  assert.equal(H.currentPin(pins, 450), null);
});

test('validate catches the mistakes that matter', () => {
  const good = { id: 'x-1', era: 'medieval', year: 1066, lat: 50.9, lon: 0.5, place: 'P', title: 'T',
    summary: new Array(66).join('word '), next: null, tags: [] };
  assert.deepEqual(H.validate([good]), []);
  const has = (pin, text) => assert.ok(H.validate([Object.assign({}, good, pin)]).some((m) => m.indexOf(text) >= 0), text);
  has({ year: 1500 }, 'outside the Medieval era');
  has({ year: 0, era: 'classical' }, 'not 0');
  has({ lat: 95 }, 'lat');
  has({ lon: 200 }, 'lon');
  has({ summary: 'Too short.' }, 'summary is 2 words');
  has({ next: 'nowhere' }, 'does not exist');
  has({ era: 'future' }, 'unknown era');
  has({ id: 'Bad Id' }, 'lower case');
  assert.ok(H.validate([good, good]).some((m) => m.indexOf('more than once') >= 0));
});

test('the live pins file passes every check', () => {
  assert.deepEqual(H.validate(PINS), []);
});

test('following "what happened next" never goes back in time or loops', () => {
  const byId = {};
  PINS.forEach((p) => { byId[p.id] = p; });
  PINS.forEach((p) => { if (p.next) assert.ok(byId[p.next].year > p.year, p.id + ' -> ' + p.next); });
});

test('the live trails file passes every check', () => {
  assert.deepEqual(H.validateTrails(TRAILS, PINS), []);
});

test('validateTrails catches missing pins, short trails and pins out of date order', () => {
  const pins = [{ id: 'a', year: 1771 }, { id: 'b', year: 1776 }];
  assert.deepEqual(H.validateTrails([{ id: 't', name: 'T', pins: ['a', 'b'] }], pins), []);
  const has = (trail, text) => assert.ok(H.validateTrails([trail], pins).some((m) => m.indexOf(text) >= 0), text);
  has({ id: 't', name: 'T', pins: ['a'] }, 'at least two');
  assert.deepEqual(H.validateTrails([{ id: 't', name: 'T', pins: ['a'], route: [[0, 0], 'a'] }], [{ id: 'a', year: 1, lon: 1, lat: 1 }]), [], 'one pin and a route is a voyage');
  has({ id: 't', name: 'T', pins: ['a', 'zzz'] }, 'does not exist');
  has({ id: 't', name: 'T', pins: ['b', 'a'] }, 'earlier than');
  has({ id: 't', name: '', pins: ['a', 'b'] }, 'name is missing');
});

test('next follows the trail, then the region, then time', () => {
  const pins = [
    { id: 'mill', year: 1771, tags: ['europe'] }, { id: 'usa', year: 1776, tags: ['americas'] },
    { id: 'paris', year: 1789, tags: ['europe'] }, { id: 'rail', year: 1830, tags: ['europe'] },
    { id: 'pole', year: 1911, tags: ['antarctica'] }, { id: 'last', year: 1994, tags: ['africa'] }
  ];
  const trails = [{ id: 't', name: 'T', pins: ['mill', 'rail'] }];
  const by = (id) => H.nextFor(pins.filter((p) => p.id === id)[0], pins, trails);
  assert.equal(by('mill'), 'rail', 'the trail comes first');
  assert.equal(by('paris'), 'rail', 'then the same region');
  assert.equal(by('usa'), 'paris', 'then the next pin in time');
  assert.equal(by('pole'), 'last');
  assert.equal(by('last'), null);
});

test('every pin in the live file has the next link the rule gives (run node tools/history/set-next.js)', () => {
  PINS.forEach((p) => assert.equal(p.next, H.nextFor(p, PINS, TRAILS), p.id));
});

// Four, not five: the Classical era has no well-dated event in Oceania or Antarctica to pin.
test('each era that has been written has pins in at least four regions of the world', () => {
  const regions = {};
  PINS.forEach((p) => { (regions[p.era] = regions[p.era] || {})[p.tags[0]] = true; });
  Object.keys(regions).forEach((era) => {
    const n = PINS.filter((p) => p.era === era).length;
    if (n >= 10) assert.ok(Object.keys(regions[era]).length >= 4, era + ' covers ' + Object.keys(regions[era]).join(', '));
  });
});

test('a trail route may mix pins and points along the way', () => {
  const pins = [{ id: 'a', year: 1488, lon: 18, lat: -34 }, { id: 'b', year: 1498, lon: 75, lat: 11 }];
  const ok = { id: 't', name: 'T', pins: ['a', 'b'], route: [[-9, 38], 'a', [40, -3], 'b'] };
  assert.deepEqual(H.validateTrails([ok], pins), []);
  assert.deepEqual(H.trailPoints(ok, { a: pins[0], b: pins[1] }), [{ lon: -9, lat: 38 }, { lon: 18, lat: -34 }, { lon: 40, lat: -3 }, { lon: 75, lat: 11 }]);
  assert.deepEqual(H.trailPoints({ pins: ['a', 'b'] }, { a: pins[0], b: pins[1] }), [{ lon: 18, lat: -34 }, { lon: 75, lat: 11 }]);
  const has = (route, text) => assert.ok(H.validateTrails([Object.assign({}, ok, { route })], pins).some((m) => m.indexOf(text) >= 0), text);
  has([[-9, 38], 'a'], 'misses the pin "b"');
  has(['a', 'b', 'zzz'], 'not one of');
  has(['a', [200, 0], 'b'], 'must be a pin id');
});

test('every era has at least 20 pins', () => {
  H.ERAS.forEach((era) => assert.ok(PINS.filter((p) => p.era === era.id).length >= 20, era.name));
});
