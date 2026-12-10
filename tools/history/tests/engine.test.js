// Run with:  node --test tools/history/tests/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('../../../history/assets/history-engine.js');
const PINS = require('../../../history/assets/pins.json');

test('six eras run from 3000 BC to 2000 with no gaps', () => {
  assert.equal(H.ERAS.length, 6);
  assert.equal(H.ERAS[0].from, -3000);
  assert.equal(H.ERAS[5].to, 2000);
  for (let i = 1; i < H.ERAS.length; i++) assert.equal(H.ERAS[i].from, H.ERAS[i - 1].to);
});

test('every era gets the same width on the slider', () => {
  assert.equal(H.sliderToYear(0), -3000);
  assert.equal(H.sliderToYear(100), -500);
  assert.equal(H.sliderToYear(250), 975);
  assert.equal(H.sliderToYear(550), 1950);
  assert.equal(H.sliderToYear(600), 2000);
  assert.equal(H.sliderToYear(-5), -3000);
  assert.equal(H.sliderToYear(999), 2000);
});

test('there is no year 0', () => {
  for (let p = 100; p <= 200; p += 0.05) assert.notEqual(H.sliderToYear(p), 0);
});

test('year to slider and back agree', () => {
  [-3000, -2560, -500, -221, 1, 499, 1066, 1450, 1492, 1876, 1969, 2000].forEach((y) => {
    assert.equal(H.sliderToYear(H.yearToSlider(y)), y, 'year ' + y);
  });
});

test('eraAt puts boundary years in the later era, and 2000 in the last', () => {
  assert.equal(H.eraAt(-500).id, 'classical');
  assert.equal(H.eraAt(-501).id, 'ancient');
  assert.equal(H.eraAt(1450).id, 'exploration');
  assert.equal(H.eraAt(2000).id, 'modern');
  assert.equal(H.eraAt(2001), null);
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
