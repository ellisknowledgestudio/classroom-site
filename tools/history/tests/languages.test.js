/* The globe's cards in other languages: the same pins and trails as English, with only the words changed. */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '../../..');
const ASSETS = path.join(ROOT, 'history/assets');
const read = (...p) => JSON.parse(fs.readFileSync(path.join(ASSETS, ...p), 'utf8'));
const LANGS = ['es', 'fr', 'el'];
const enPins = read('pins.json'), enTrails = read('trails.json');
const byId = Object.fromEntries(enPins.map((p) => [p.id, p]));

for (const lang of LANGS) {
  const pins = read(lang, 'pins.json'), trails = read(lang, 'trails.json');
  const ids = new Set(pins.map((p) => p.id));

  test(lang + ': cards follow the English order, years and map places', () => {
    assert.ok(pins.length > 100);
    assert.deepStrictEqual(pins.map((p) => p.id), enPins.map((p) => p.id).filter((id) => ids.has(id)));
    for (const p of pins) {
      for (const k of ['era', 'year', 'lat', 'lon', 'tags']) { assert.deepStrictEqual(p[k], byId[p.id][k], p.id + ' ' + k); }
      assert.ok(p.next === null || ids.has(p.next), p.id + ' next');
    }
  });

  test(lang + ': every card has its words, and they are not the English ones', () => {
    for (const p of pins) {
      for (const k of ['date', 'place', 'title', 'summary']) { assert.ok(p[k] && p[k].trim(), p.id + ' ' + k); }
      assert.notStrictEqual(p.summary, byId[p.id].summary, p.id);
      const words = p.summary.split(/\s+/).length;
      assert.ok(words >= 55 && words <= 120, p.id + ' summary is ' + words + ' words');
      const year = String(Math.abs(p.year));
      if (byId[p.id].date.includes(year)) { assert.ok(p.date.includes(year), p.id + ' date'); }
    }
  });

  test(lang + ': card links go to pages that exist', () => {
    for (const p of pins) {
      assert.strictEqual(!!p.link, !!byId[p.id].link, p.id);
      if (p.link) {
        assert.ok(p.link.label);
        assert.ok(fs.existsSync(path.join(ROOT, p.link.href, 'index.html')), p.id + ' ' + p.link.href);
      }
    }
  });

  test(lang + ': trails', () => {
    for (const t of trails) {
      const en = enTrails.find((x) => x.id === t.id);
      assert.ok(en && t.name && t.name !== en.name, t.id);
      t.pins.forEach((id) => assert.ok(ids.has(id), t.id + ' ' + id));
      (t.route || []).filter((s) => typeof s === 'string').forEach((id) => assert.ok(ids.has(id), t.id + ' ' + id));
    }
  });

  test(lang + ': the page reads its own cards', () => {
    const html = fs.readFileSync(path.join(ROOT, 'history/through-time', lang, 'index.html'), 'utf8');
    assert.ok(html.includes('data-pins="/history/assets/' + lang + '/pins.json"'));
    assert.ok(html.includes('data-trails="/history/assets/' + lang + '/trails.json"'));
  });
}
