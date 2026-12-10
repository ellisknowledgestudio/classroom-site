const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../../..');
const E = require('../../../space/assets/space-engine.js');
const Draw = require('../../../space/assets/space-draw.js');
const LAND = require('../../../history/assets/land.js');
require('../../../space/assets/bodies/earth.js');

const land = E.get('earth').look.features.find(f => f.kind === 'land');

test('Earth uses the same coastlines as the History globe', () => {
  assert.equal(land.shapes.length, LAND.length);
  land.shapes.forEach((sh, i) => {
    assert.equal(sh.points, LAND[i].points);
    assert.equal(sh.colour, LAND[i].ice ? '#EEF3F8' : undefined);
  });
  assert.deepEqual(E.validate(E.get('earth')), []);
});

test('the page loads the shared coastlines before the Earth file', () => {
  const page = fs.readFileSync(path.join(root, 'space/explorer/index.html'), 'utf8');
  const at = page.indexOf('<script src="/history/assets/land.js"></script>');
  assert.ok(at > 0, 'land.js is loaded');
  assert.ok(at < page.indexOf('/space/assets/bodies/earth.js'), 'and before earth.js');
});

/* A stand-in canvas that records how each shape is filled. */
function fills(t) {
  const out = [];
  const gradient = { addColorStop: () => undefined };
  const ctx = new Proxy({ fill: function (rule) { out.push({ style: this.fillStyle, rule: rule }); } }, {
    get: (target, key) => (key in target) ? target[key]
      : (/^create.*Gradient$/.test(String(key)) ? () => gradient : () => undefined),
    set: (target, key, value) => { target[key] = value; return true; }
  });
  Draw.orbit(ctx, 500, 500, E.get('earth'), t);
  return out.filter(f => f.style === '#4CAF6A' || f.style === '#EEF3F8');
}

test('land that wraps round the back of the globe does not paint the sea green', () => {
  /* The globe turns by t * 0.05 radians. At t = 54.1 the Pacific faces us and the spot exactly behind the globe
     is in central Africa, so Africa with Europe and Asia wraps right round the edge of the disc. */
  assert.equal(fills(54.1).filter(f => f.rule === 'evenodd').length, 1);
  /* At t = 35 the Americas face us and the spot behind the globe is in the Indian Ocean: nothing wraps. */
  assert.equal(fills(35).filter(f => f.rule === 'evenodd').length, 0);
});

test('coastlines of one colour are filled together, not one island at a time', () => {
  /* Hundreds of separate fills are what makes a detailed map slow on a tablet. Over the Americas nothing wraps,
     so the green land is a few fills (the white ice of Greenland and Antarctica sits between them in the list). */
  const f = fills(35);
  assert.ok(f.filter(x => x.style === '#4CAF6A').length <= 4, 'green land in a handful of fills');
  assert.ok(f.length <= 8, 'got ' + f.length + ' fills');
});
