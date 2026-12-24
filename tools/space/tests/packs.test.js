const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../../..');
const packs = require(path.join(root, 'space/assets/packs.js'));
const page = fs.readFileSync(path.join(root, 'space/explorer/index.html'), 'utf8');
const bodyIds = fs.readdirSync(path.join(root, 'space/assets/bodies')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3));

test('every pack belongs to a live body and links only to Tes or TPT', () => {
  Object.keys(packs).forEach(id => {
    assert.ok(bodyIds.includes(id), 'no body file for pack ' + id);
    const p = packs[id];
    assert.deepEqual(Object.keys(p).filter(k => k !== 'tesSet').sort(), ['tes', 'tpt'], id);
    if (p.tesSet) {
      assert.equal(p.tes, p.tesSet.url, id + ' links to a different page from its set');
      assert.ok(p.tesSet.name, id);
      assert.match(p.tesSet.price, /^£\d+$/, id);
    }
    if (p.tes !== null) { assert.match(p.tes, /^https:\/\/www\.tes\.com\/teaching-resource\/[a-z0-9-]+-\d+$/, id); }
    if (p.tpt !== null) { assert.match(p.tpt, /^https:\/\/www\.teacherspayteachers\.com\/Product\/[A-Za-z0-9-]+-\d+$/, id); }
    assert.ok(p.tes || p.tpt, id + ' has no shop link');
  });
});

test('packs.js is loaded before the UI and the page has the pack box', () => {
  assert.ok(page.indexOf('/space/assets/packs.js') > 0);
  assert.ok(page.indexOf('/space/assets/packs.js') < page.indexOf('/space/assets/space-ui.js'));
  assert.ok(page.includes('data-sx="pack"'));
  assert.ok(!fs.readFileSync(path.join(root, 'space/assets/packs.js'), 'utf8').includes('`'));
});
