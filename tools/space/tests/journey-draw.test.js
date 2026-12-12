/* The view out of the window during a journey: still stars, the destination growing, the Sun at its real
   apparent size, a rock or two in the belt, and the ship's hull along the top. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../../..');
const E = require('../../../space/assets/space-engine.js');
const Draw = require('../../../space/assets/space-draw.js');
const dir = path.join(root, 'space/assets/bodies');

function loadAll() {
  E.reset();
  fs.readdirSync(dir).filter(f => f.endsWith('.js')).forEach(f => {
    const p = path.join(dir, f);
    delete require.cache[require.resolve(p)];
    require(p);
  });
}

/* A stand-in canvas. It keeps a list of the calls made on it, so a test can see what was drawn. */
function fakeCtx() {
  const grad = { addColorStop() {} };
  const calls = [];
  return new Proxy({ calls }, { get(t, k) {
    if (k === 'measureText') { return s => ({ width: String(s).length * 7 }); }
    if (k === 'createRadialGradient' || k === 'createLinearGradient') { return () => grad; }
    if (k in t) { return t[k]; }
    return (...a) => { calls.push([k].concat(a)); };
  }, set(t, k, v) { t[k] = v; return true; } });
}

const base = () => ({ progress: 0.5, still: false, from: E.get('earth'), to: E.get('mars'), sunKm: 1.9e8,
  sunInView: false, sunDiameterKm: E.get('sun').facts.diameter.value, light: 0.6, caption: null, rocks: false });

test('the destination grows from a dot to its orbit-view size; the hull is always there', () => {
  loadAll();
  const a = Draw.journey(fakeCtx(), 820, 460, Object.assign(base(), { progress: 0.05 }));
  const b = Draw.journey(fakeCtx(), 820, 460, Object.assign(base(), { progress: 1 }));
  assert.ok(a.toRadius <= 3);
  assert.equal(b.toRadius, 460 * 0.3);
  assert.equal(a.stars, 'still'); assert.equal(a.hull, true); assert.equal(a.bar, false);
  assert.equal(a.fromShown, true); assert.equal(b.fromShown, false);
});

test('nothing is drawn as a streak: the stars are the same dots at the start, middle and end', () => {
  loadAll();
  const dots = p => {
    const ctx = fakeCtx();
    Draw.journey(ctx, 820, 460, Object.assign(base(), { progress: p, from: E.get('moon'), to: E.get('moon') }));
    return JSON.stringify(ctx.calls.filter(c => c[0] === 'arc').slice(0, 170));
  };
  assert.equal(dots(0.3), dots(0.5));
  assert.equal(dots(0.5), dots(0.9));
});

test('the Sun is drawn only when in view, bigger when nearer; rocks only when asked, at most two', () => {
  loadAll();
  const far = Draw.journey(fakeCtx(), 820, 460, Object.assign(base(), { sunInView: true, sunKm: 1.5e8 }));
  const near = Draw.journey(fakeCtx(), 820, 460, Object.assign(base(), { sunInView: true, sunKm: 5.8e7 }));
  assert.ok(near.sunRadius > far.sunRadius && far.sunRadius > 0);
  assert.equal(Draw.journey(fakeCtx(), 820, 460, base()).sunRadius, 0);
  assert.equal(Draw.journey(fakeCtx(), 820, 460, Object.assign(base(), { sunInView: true, sunKm: 0 })).sunRadius, 0);
  const r = Draw.journey(fakeCtx(), 820, 460, Object.assign(base(), { rocks: true }));
  assert.ok(r.rocks >= 1 && r.rocks <= 2);
  assert.equal(Draw.journey(fakeCtx(), 820, 460, base()).rocks, 0);
});

test('captions pass through; reduced motion keeps the bar; odd inputs do not throw', () => {
  loadAll();
  const c = Draw.journey(fakeCtx(), 820, 460, Object.assign(base(), { caption: 'Crossing the orbit of Mars' }));
  assert.equal(c.caption, 'Crossing the orbit of Mars');
  const s = Draw.journey(fakeCtx(), 820, 460, Object.assign(base(), { still: true }));
  assert.equal(s.bar, true); assert.equal(s.hull, false);
  [-1, 2, NaN].forEach(p => assert.doesNotThrow(() => Draw.journey(fakeCtx(), 360, 300, Object.assign(base(), { progress: p }))));
  assert.equal(Draw.zip, undefined);
});
