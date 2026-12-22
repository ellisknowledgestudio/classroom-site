# Space Explorer beyond the Solar System: pull request 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the deep-space stop type, its seven scenes, the distance ladder and the first stop (Proxima Centauri) to Space Explorer, as one pull request for James to judge from screenshots.

**Architecture:** A third list in the engine beside worlds and regions, built the way regions were: `type: 'deep-space'` files in their own folder, known to `get`, `route`, `neighbours` and `destinations`, invisible to every loop over `all()` and `regions()`. The drawing code gets one new scene function and one ladder function; the page code gets a third branch wherever it already branches on `isRegion`.

**Tech Stack:** Plain JavaScript (ES5 style, UMD modules as the three shared scripts already are), canvas 2D, `node --test`. No libraries, no images, no template literals.

**Spec:** `tools/space/plans/2026-12-22-deep-space-design.md`. Read it first, and "Regions" under "Agreed designs" in `tools/space/HANDOVER.md`, which is the precedent this follows step for step.

## Global Constraints

- Branch `space/deep-space`, from `main`. Commit and push only to that branch and open a pull request with `gh api -X POST repos/ellisknowledgestudio/classroom-site/pulls` (REST only; `gh pr` is refused). Never push to `main`, never merge, never force-push. Never touch `.github/workflows`.
- Every existing world and region must look and behave exactly as before. An existing test may change only where it counts or lists the stops. Never weaken or skip a test.
- No dives for a deep-space stop. No pack: nothing in `space/assets/packs.js`, and nothing under "## Live" in `HANDOVER.md`.
- Every figure a visitor sees comes from a page in the stop's `sources`; NASA first. No figure means `null` and "not known". Sky positions come from SIMBAD (`https://simbad.cds.unistra.fr/`).
- Web pages can be fetched only if the address came from a web search result or is already in the repository: search first.
- British English. Fact text for ages 7 to 14. No backticks in any page or script. No images, no libraries.
- Must stay fast on a tablet: a scene is painted into a saved picture once and reused, as `mapLayer()` does.
- Files James allowed for this pull request: `space/assets/space-engine.js`, `space-draw.js`, `space-ui.js`, `space/explorer/index.html`, `space/index.html`, `space/assets/deep/*.js`, `tools/space/HANDOVER.md`, tests. `git diff --stat main` must show nothing else.

## Review Focus

1. A stop with `distanceLy: null` (the two furthest): every dial, button and the ladder must show words, never "NaN", "0 seconds" or a dash. Test in Task 2 and Task 4.
2. Two stops at nearly the same distance on the ladder: labels must not overlap and both must be tappable. Test in Task 5.
3. A planet whose `parent` star is not registered (its file failed to load): it must not break the route or the buttons of the other stops. Test in Task 1.
4. Arriving with `?body=<a deep-space id>` and with `?body=<id>&map=1`: the page opens at the stop, and the map opens on the ladder with that stop marked. Test in Task 4 and Task 5.
5. Journey times of thousands to billions of years, and of under a second (a planet and its star at light speed): readable words at every size. Test in Task 2.

---

### Task 1: The stop type in the engine

**Files:**
- Modify: `space/assets/space-engine.js` (schema comment near line 85, `validate` near 475, `register`/`get`/`route`/`neighbours`/`destinations` near 600 to 660, exports near 800)
- Create: `tools/space/tests/deep-space.test.js`

**Interfaces:**
- Produces: `SpaceEngine.deepStops()` → array of registered deep-space stops; `SpaceEngine.isDeep(x)` → boolean; `SpaceEngine.DEEP_KINDS` = `['star', 'planet', 'nebula', 'supernova', 'black-hole', 'galaxy', 'edge']`; `SpaceEngine.lightYears(stop)` → `stop.lightTravelYears` if it is a number, else `stop.distanceLy`, else `null` (the stop's place on the route and on the ladder).
- Schema (document it under a new heading "ADDING A DEEP-SPACE STOP" after "ADDING A REGION"):

```
{ id, name, type: 'deep-space',
  kind,                      // one of DEEP_KINDS
  distanceLy,                // light-years from the Sun; a number > 0, or null
  lightTravelYears,          // optional; years the light took. Only for stops with no simple distance
  sky: {raDeg, decDeg},      // 0..360 and -90..90; null only when kind is 'edge'
  parent,                    // null, or the id of a deep-space star stop (kind 'planet' only)
  orbitKm,                   // required and > 0 when parent is set; otherwise absent or null
  facts: [{label, text}],    // at least three
  look: { picture: 'impression' | 'from-image', pictureCredit,   // pictureCredit required for 'from-image'
          colour, colours, size, shape, companions, pulsar, disc, companion },   // see Task 3
  sources: [...] }           // at least one https nasa.gov page
```

- [ ] **Step 1: Write the failing tests** in `deep-space.test.js`. Copy `loadAll()`, `fakeCtx()` and the `GOOD`/`variant` pattern from `regions.test.js`, loading `bodies/`, `regions/` and `deep/` (skip a folder that does not exist yet). `GOOD` is a star: `{id: 'test-star', name: 'Test Star', type: 'deep-space', kind: 'star', distanceLy: 10, sky: {raDeg: 10, decDeg: 20}, parent: null, facts: [3 rows], look: {picture: 'impression', colour: '#FFCC99', size: 0.3}, sources: ['https://science.nasa.gov/x/']}`.

```js
test('validate checks a deep-space stop by its own schema', () => {
  assert.deepEqual(E.validate(GOOD), []);
  assert.deepEqual(E.validate(variant(s => { s.distanceLy = null; s.lightTravelYears = 13e9; })), []);
  assert.deepEqual(E.validate(variant(s => { s.kind = 'edge'; s.sky = null; s.distanceLy = null; s.lightTravelYears = 13e9; })), []);
  [s => { s.kind = 'comet'; }, s => { s.distanceLy = -1; }, s => { delete s.distanceLy; },
   s => { s.sky = null; }, s => { s.sky.raDeg = 400; }, s => { s.sky.decDeg = -91; },
   s => { s.parent = 'x'; },                              // only a planet may have a parent
   s => { s.kind = 'planet'; s.parent = 'x'; },           // a parent needs orbitKm
   s => { s.look.picture = 'photo'; }, s => { s.look.picture = 'from-image'; },   // from-image needs pictureCredit
   s => { s.facts = s.facts.slice(0, 2); }, s => { s.sources = ['https://example.com/']; },
   s => { s.id = 'Bad Id'; }, s => { s.name = ''; }
  ].forEach((change, i) => assert.ok(E.validate(variant(change)).length, 'case ' + i));
});

test('deep-space stops are kept apart from worlds and regions and follow the Oort Cloud on the route', () => {
  loadAll();
  const worlds = E.all().length, regs = E.regions().length, before = E.route().slice();
  E.register(variant(s => { s.id = 'far'; s.distanceLy = 500; }));
  E.register(GOOD);
  E.register(variant(s => { s.id = 'edge-x'; s.kind = 'edge'; s.sky = null; s.distanceLy = null; s.lightTravelYears = 13e9; }));
  E.register(variant(s => { s.id = 'test-planet'; s.kind = 'planet'; s.parent = 'test-star'; s.orbitKm = 7e6; }));
  E.register(variant(s => { s.id = 'orphan'; s.kind = 'planet'; s.parent = 'no-such-star'; s.orbitKm = 7e6; }));
  assert.equal(E.all().length, worlds); assert.equal(E.regions().length, regs);
  assert.deepEqual(E.route(), before.concat(['test-star', 'far', 'edge-x']));
  assert.deepEqual(E.neighbours('test-star'), { sunward: 'oort-cloud', outward: 'far', moons: ['test-planet'], parent: null });
  assert.deepEqual(E.neighbours('test-planet'), { sunward: null, outward: null, moons: [], parent: 'test-star' });
  assert.equal(E.neighbours('orphan').parent, null);
  assert.equal(E.neighbours('oort-cloud').outward, 'test-star');
  const d = E.destinations('earth');
  assert.deepEqual(d.slice(d.indexOf('oort-cloud') + 1), ['test-star', 'test-planet', 'far', 'edge-x', 'orphan']);
  assert.equal(E.register(GOOD), false, 'an id cannot be used twice');
  assert.equal(E.register(variant(s => { s.id = 'mars'; })), false);
  assert.equal(E.lightYears(E.get('edge-x')), 13e9);
  assert.equal(E.positionKm('test-star', 2461385.5), null);
});

test('with no deep-space stops loaded the route and the destinations are exactly as before', () => {
  loadAll();   // deep/ holds no files yet in this task
  const r = E.route();
  assert.equal(r[r.length - 1], 'oort-cloud');
  assert.deepEqual(E.deepStops().filter(s => s.id.indexOf('test') === 0), []);
});
```

- [ ] **Step 2: Run** `node --test tools/space/tests/deep-space.test.js`. Expected: FAIL, `E.deepStops is not a function`.
- [ ] **Step 3: Implement.** A third store `deepList` beside `regionList`; `validate` branches to `validateDeep(b)` on `b.type === 'deep-space'`; `reset()` clears it. `route()` appends the stops with `parent === null`, sorted by `lightYears(stop)` with `null` last and kind `'edge'` after everything, after the existing sorted list (do not merge them into the km sort). `neighbours` returns a star's planets in `moons`, ordered by `orbitKm`. `destinations` appends them after the existing list in route order, each star followed by its planets, and planets whose parent is missing at the very end. Add the schema comment and the four exports.
- [ ] **Step 4: Run** `node --test tools/space/tests/*.test.js`. Expected: every test passes, the old 167 untouched.
- [ ] **Step 5: Commit** `git commit -m "Add the deep-space stop type to the engine"`.

### Task 2: Distances in light-years and long journey times

**Files:**
- Modify: `space/assets/space-engine.js` (`distanceKm`, `distanceKind`, `journeySeconds`, `journeySunKm`, `journeyEvents`, `formatDuration`)
- Test: `tools/space/tests/deep-space.test.js`

**Interfaces:**
- Consumes: Task 1's `isDeep`, `deepStops`, `lightYears`.
- Produces:
  - `SpaceEngine.LY_KM`: the km in one light-year. Find the figure on a NASA page by web search (NASA gives about 9.46 trillion km), cite the page in a comment beside the constant, and use the figure as NASA prints it.
  - `SpaceEngine.distanceLy(idA, idB)` → light-years, or `NaN`. Rules, in order: either id unknown → `NaN`; a planet and its own parent star → `orbitKm / LY_KM`; exactly one of the two is a deep-space stop → that stop's `distanceLy` (its star's for a planet), `NaN` if `null`; both deep → the cosine rule on the two `distanceLy` and the angle between the two `sky` positions (a planet uses its star's `sky` and distance when it has a parent), `NaN` if any of the four values is missing; two stops that share a star → the difference of their `orbitKm` in light-years.
  - `SpaceEngine.distanceKm(idA, idB)`: unchanged for worlds and regions; when either is deep, `distanceLy(idA, idB) * LY_KM` (so `NaN` flows through), except a planet and its own star, which is `orbitKm` exactly.
  - `SpaceEngine.distanceKind(idA, idB)` gains: `'from-sun'` (one is deep, the other is not), `'between-stops'` (both deep, a figure exists), `'not-simple'` (the result is `NaN` because a figure is missing); `'average'` for a planet and its own star.
  - `SpaceEngine.journeySeconds(NaN)` → 9 (the longest on-screen trip). `journeyEvents` returns `[]` when either end is deep. `journeySunKm` returns the Solar System end's own distance from the Sun at fraction 0 and a value that only grows after it; no test depends on the figure beyond "no NaN".
  - `SpaceEngine.formatDuration(seconds)`: unchanged below 10,000 years. From 10,000 years up: `'about 12,000 years'`, `'about 1.2 million years'`, `'about 3.4 billion years'`, two significant figures, thousands with a comma. `NaN` still returns `''`.

- [ ] **Step 1: Write the failing tests.**

```js
test('distances to and between deep-space stops are in light-years', () => {
  loadAll();
  E.register(variant(s => { s.id = 'a'; s.distanceLy = 100; s.sky = { raDeg: 0, decDeg: 0 }; }));
  E.register(variant(s => { s.id = 'b'; s.distanceLy = 100; s.sky = { raDeg: 90, decDeg: 0 }; }));
  E.register(variant(s => { s.id = 'p'; s.kind = 'planet'; s.parent = 'a'; s.orbitKm = 7.5e6; }));
  E.register(variant(s => { s.id = 'z'; s.kind = 'galaxy'; s.distanceLy = null; s.lightTravelYears = 13e9; }));
  assert.equal(E.distanceLy('earth', 'a'), 100);
  assert.equal(E.distanceLy('a', 'oort-cloud'), 100);
  assert.equal(E.distanceLy('charon', 'p'), 100);
  assert.ok(Math.abs(E.distanceLy('a', 'b') - 100 * Math.SQRT2) < 1e-9);
  assert.ok(Math.abs(E.distanceLy('p', 'b') - 100 * Math.SQRT2) < 1e-9);
  assert.equal(E.distanceKm('a', 'p'), 7.5e6);
  assert.equal(E.distanceKm('earth', 'a'), 100 * E.LY_KM);
  assert.ok(isNaN(E.distanceLy('earth', 'z')) && isNaN(E.distanceKm('a', 'z')));
  assert.equal(E.distanceKind('earth', 'a'), 'from-sun');
  assert.equal(E.distanceKind('a', 'earth'), 'from-sun');
  assert.equal(E.distanceKind('a', 'b'), 'between-stops');
  assert.equal(E.distanceKind('a', 'p'), 'average');
  assert.equal(E.distanceKind('earth', 'z'), 'not-simple');
  assert.equal(E.distanceKind('earth', 'mars'), 'orbit-gap');
  assert.ok(E.LY_KM > 9.4e12 && E.LY_KM < 9.5e12);
  assert.equal(E.journeySeconds(NaN), 9);
  assert.deepEqual(E.journeyEvents('earth', 'a', NaN), []);
  assert.ok(!isNaN(E.journeySunKm('earth', 'a', NaN, 0.5)));
});

test('very long and very short journey times read as words', () => {
  const Y = 365.25 * 86400;
  assert.equal(E.formatDuration(804 * Y + 239 * 86400), '804 years 239 days');   // as today
  assert.equal(E.formatDuration(9999 * Y), '9999 years');                         // as today
  assert.equal(E.formatDuration(12345 * Y), 'about 12,000 years');
  assert.equal(E.formatDuration(1.23e6 * Y), 'about 1.2 million years');
  assert.equal(E.formatDuration(3.44e9 * Y), 'about 3.4 billion years');
  assert.equal(E.formatDuration(0.4), '0.4 seconds');
  assert.equal(E.formatDuration(NaN), '');
});
```

Before relying on the two "as today" lines, run them against the unchanged engine and copy what it really prints into the test.

- [ ] **Step 2: Run** the file. Expected: FAIL, `E.distanceLy is not a function`.
- [ ] **Step 3: Implement** as the Interfaces block says. Angle between two sky positions: `cos d = sin(dec1) sin(dec2) + cos(dec1) cos(dec2) cos(ra1 - ra2)`.
- [ ] **Step 4: Run** `node --test tools/space/tests/*.test.js`. Expected: all pass.
- [ ] **Step 5: Commit** `git commit -m "Light-years, distances between far stops and long journey times"`.

### Task 3: The seven scenes

**Files:**
- Modify: `space/assets/space-draw.js` (new functions after `region()` near line 739; `journey()` near 750; the export line at the end)
- Test: `tools/space/tests/deep-space.test.js`

**Interfaces:**
- Consumes: `Engine.isDeep`, the existing `stars(ctx, w, h, t, alpha)` and `hull(ctx, w, h, light)`.
- Produces: `SpaceDraw.deep(ctx, w, h, stop, t, opts)` → `{kind, radius, parts, caption, hull: true}`. `opts = {light}` as `region()` takes. `radius` is the main object's radius in px (0 for `edge`); `parts` is how many separate things were drawn besides the main object (companions, cloud blobs, galaxy points); `caption` is the text painted at the bottom of the window. Positions come from the stop's `id` (reuse the seeded generator `regionRocks` uses), so the scene is the same on every visit; with `t === 0` nothing moves.
- What each `kind` reads from `look`, and draws:

| kind | look fields | drawing |
|---|---|---|
| `star` | `colour`, `size` (0.05 to 0.6: radius as a fraction of the shorter side), `companions: [{colour, size, offset: [dx, dy]}]` | a disc with a soft glow, no night side (as the Sun's globe); each companion likewise |
| `planet` | `colour`, `size`, `starColour` | a disc lit from one side, and its star as a small bright point on the lit side |
| `nebula`, `supernova` | `colours` (2 or 3), `shape`: `'ring'`, `'tangle'`, `'shell'` or `'cloud'`, `size`, `pulsar` (boolean) | 30 to 60 soft blobs laid out by `shape`; a bright point in the middle when `pulsar` |
| `black-hole` | `colour` (the ring), `size`, `disc` (boolean), `companion: {colour, size}` | a black disc, a bright thin ring round it, a tilted glowing disc when `disc`, the fed-on star when `companion` |
| `galaxy` | `colours`, `shape`: `'spiral'`, `'irregular'` or `'smudge'`, `size`, `tiltDeg` | a few hundred faint points in two arms, a loose patch, or a small blurred dot |
| `edge` | `colour` | a faint mottled glow over the whole sky; no object |

- Caption (exact copy): `picture: 'impression'` → `Artist's impression: nobody has seen this close up`; `picture: 'from-image'` → `Drawn from a picture by ` + `look.pictureCredit`. For `kind: 'edge'` with `'impression'` → `Artist's impression: the oldest light is in every direction`.
- `journey()`: when `scene.to` is deep, grow no globe (`toRadius: 0`) and fade the scene in over the last fifth of the trip, as a region's rocks do; when `scene.from` is deep, `fromShown: false`.
- Speed: paint the finished scene (everything but the stars and the hull) into an offscreen canvas keyed by stop id and window size, and blit it each frame. In `node` there is no `document`: paint straight to `ctx`, as `mapLayer()` already handles.

- [ ] **Step 1: Write the failing tests.**

```js
const LOOKS = {
  star: { colour: '#FFB07A', size: 0.2, companions: [{ colour: '#FFFFFF', size: 0.02, offset: [0.3, 0.1] }] },
  planet: { colour: '#6688AA', size: 0.25, starColour: '#FFB07A' },
  nebula: { colours: ['#88CCEE', '#EE8866'], shape: 'ring', size: 0.3 },
  supernova: { colours: ['#EE8866', '#88CCEE', '#FFFFFF'], shape: 'tangle', size: 0.3, pulsar: true },
  'black-hole': { colour: '#FFB347', size: 0.15, disc: true, companion: { colour: '#AACCFF', size: 0.1 } },
  galaxy: { colours: ['#CCDDFF', '#FFEEBB'], shape: 'spiral', size: 0.35, tiltDeg: 30 },
  edge: { colour: '#553322' }
};
function sample(kind) {
  return variant(s => { s.id = 'sample-' + kind; s.kind = kind; s.look = Object.assign({ picture: 'impression' }, LOOKS[kind]); if (kind === 'edge') { s.sky = null; } });
}

test('every kind of stop has a scene, the same on every visit, with an honest caption', () => {
  E.DEEP_KINDS.forEach(kind => {
    const s = sample(kind); assert.deepEqual(E.validate(s), [], kind);
    const a = fakeCtx(), b = fakeCtx();
    const rep = Draw.deep(a, 820, 460, s, 3, { light: 0 });
    Draw.deep(b, 820, 460, s, 3, { light: 0 });
    assert.deepEqual(b.calls, a.calls, kind);
    assert.equal(rep.kind, kind); assert.equal(rep.hull, true);
    assert.ok(kind === 'edge' ? rep.radius === 0 : rep.radius > 0 && rep.radius < 230, kind);
    assert.ok(rep.caption.indexOf('Artist\'s impression') === 0, kind);
    assert.ok(a.calls.some(c => c[0] === 'fillText' && c[1] === rep.caption), 'the caption is painted');
  });
  assert.equal(Draw.deep(fakeCtx(), 820, 460, sample('star'), 3, {}).parts, 1, 'one companion');
  assert.ok(Draw.deep(fakeCtx(), 820, 460, sample('galaxy'), 3, {}).parts >= 100);
  const img = sample('black-hole'); img.look.picture = 'from-image'; img.look.pictureCredit = 'the Event Horizon Telescope';
  assert.equal(Draw.deep(fakeCtx(), 820, 460, img, 3, {}).caption, 'Drawn from a picture by the Event Horizon Telescope');
  assert.ok(Draw.deep(fakeCtx(), 820, 460, sample('star'), 3, {}).radius > Draw.deep(fakeCtx(), 820, 460, variant(s => { s.look.size = 0.05; }), 3, {}).radius);
});

test('a journey to or from a deep-space stop grows no globe', () => {
  loadAll();
  const base = { still: false, sunKm: 3e8, sunInView: false, sunDiameterKm: 1391400, t: 2, light: 0, caption: null, rocks: false };
  const to = Draw.journey(fakeCtx(), 820, 460, Object.assign({ progress: 0.95, from: E.get('oort-cloud'), to: sample('star') }, base));
  assert.equal(to.toRadius, 0); assert.equal(to.hull, true);
  const from = Draw.journey(fakeCtx(), 820, 460, Object.assign({ progress: 0.05, from: sample('star'), to: E.get('earth') }, base));
  assert.equal(from.fromShown, false);
});
```

- [ ] **Step 2: Run.** Expected: FAIL, `Draw.deep is not a function`.
- [ ] **Step 3: Implement** `deep()` with one small private function per kind, and the two `journey()` branches. Colours not given in `look` are drawing choices: say so in a comment.
- [ ] **Step 4: Run** `node --test tools/space/tests/*.test.js`. Expected: all pass (the existing journey and region drawing tests prove nothing else moved).
- [ ] **Step 5: Commit** `git commit -m "Scenes for the seven kinds of deep-space stop"`.

### Task 4: The stop on the page (dials, buttons, fact file)

**Files:**
- Modify: `space/assets/space-ui.js` (every place that branches on `isRegion`: lines near 29 to 40, 160, 250, 407, 427 to 460, 525, 554, 619, 746, and the exports)
- Modify: `space/explorer/index.html` (help text near line 123 only; script tags come in Task 6)
- Test: `tools/space/tests/deep-space.test.js`

**Interfaces:**
- Consumes: Tasks 1 to 3.
- Produces (pure, exported, tested):
  - `UI.lyText(ly)` → `'4.2 light-years'`, `'1 light-year'`, `'860 light-years'`, `'26,000 light-years'`, `'2.5 million light-years'`, `'13.5 billion light-years'`; below 0.01 light-years it hands over to `UI.km(ly * Engine.LY_KM)`; `null`/`NaN` → `'Not known'`. Two significant figures from 1,000 up; one decimal place below 100.
  - `UI.yearsText(y)` → the same numbers with `'years'`: `'4.2 years'`, `'13.5 billion years'`.
  - `UI.deepKindLabel(kind)` → `'Star'`, `'Planet round another star'`, `'Nebula'`, `'Supernova remains'`, `'Black hole'`, `'Galaxy'`, `'The edge of what we can see'`.
  - `UI.deepDistanceText(stop)` → `lyText(stop.distanceLy)` when it is a number; else, with `lightTravelYears`, `'No simple distance: space has stretched while its light was travelling'`; else `'Not known'`.
  - `UI.deepLightText(stop)` → `'N years to reach us'` from `distanceLy`, or `'Its light set out N years ago'` from `lightTravelYears`, or `'Not known'`. For a planet with a parent, its star's figures.
  - `UI.distanceLabel(kind)` gains `'from-sun'` → `'Distance from the Sun'`, `'between-stops'` → `'Distance between them'`, `'not-simple'` → `'Distance'`.
  - `UI.tripText(fromId, toId)` (move the existing inner `tripText` out so it can be tested; the inner one calls it with the current speed): for worlds and regions exactly today's `km(d) + ' · ' + journey(d)`; when either end is deep, `lyText(...) + ' · ' + duration`, with `'about '` in front of the distance when the kind is `'between-stops'`; when the kind is `'not-simple'`, exactly `'Nobody can give a simple distance'`.
- Page behaviour (not unit tested; checked in Task 6's browser step): at a deep-space stop the window shows `Draw.deep`; the heading reads `'At ' + name`; dials are "You are at", "Type", "Distance from the Sun", "Its light takes" (or "Its light" for the set-out wording), then the ship speed; buttons are "Towards the Sun: ...", "Away from the Sun: ..." (at the last stop: "Away from the Sun / Nothing beyond: this is as far as anyone can see"), "Visit ..." for a star's planets, "Back to ..." for a planet, "Open the map", "Fact file"; no "Dive in". The fact file shows Type, Distance from the Sun and the light row, then the stop's own rows. `UI.startBodyId('?body=<deep id>')` returns that id.
- Help text in `index.html` gains one sentence: beyond the Oort Cloud distances are in light-years, one light-year is how far light travels in a year, and the far stops are artist's impressions unless the window says otherwise.

- [ ] **Step 1: Write the failing tests.**

```js
test('the page words light-years, kinds and trips for deep-space stops', () => {
  assert.equal(UI.lyText(4.24), '4.2 light-years');
  assert.equal(UI.lyText(1), '1 light-year');
  assert.equal(UI.lyText(860), '860 light-years');
  assert.equal(UI.lyText(26000), '26,000 light-years');
  assert.equal(UI.lyText(2537000), '2.5 million light-years');
  assert.equal(UI.lyText(13.5e9), '13.5 billion light-years');
  assert.equal(UI.lyText(null), 'Not known');
  assert.equal(UI.lyText(7.5e6 / E.LY_KM), '7.5 million km');
  assert.equal(UI.yearsText(13.5e9), '13.5 billion years');
  assert.equal(UI.deepKindLabel('black-hole'), 'Black hole');
  assert.equal(UI.deepKindLabel('planet'), 'Planet round another star');
  assert.equal(UI.distanceLabel('from-sun'), 'Distance from the Sun');
  assert.equal(UI.distanceLabel('between-stops'), 'Distance between them');
  assert.equal(UI.distanceLabel('orbit-gap'), 'Distance between their orbits');
  loadAll();
  E.register(variant(s => { s.id = 'a'; s.distanceLy = 100; s.sky = { raDeg: 0, decDeg: 0 }; }));
  E.register(variant(s => { s.id = 'b'; s.distanceLy = 100; s.sky = { raDeg: 90, decDeg: 0 }; }));
  E.register(variant(s => { s.id = 'z'; s.kind = 'galaxy'; s.distanceLy = null; s.lightTravelYears = 13.5e9; }));
  assert.equal(UI.deepDistanceText(E.get('a')), '100 light-years');
  assert.equal(UI.deepLightText(E.get('a')), '100 years to reach us');
  assert.equal(UI.deepLightText(E.get('z')), 'Its light set out 13.5 billion years ago');
  assert.ok(UI.deepDistanceText(E.get('z')).indexOf('No simple distance') === 0);
  assert.equal(UI.tripText('earth', 'z', E.C_KMH), 'Nobody can give a simple distance');
  assert.equal(UI.tripText('earth', 'a', E.C_KMH), '100 light-years · 100 years');
  assert.ok(UI.tripText('a', 'b', E.C_KMH).indexOf('about 140 light-years · ') === 0);
  assert.ok(/ km · /.test(UI.tripText('earth', 'mars', E.C_KMH)), 'worlds are worded as before');
  assert.equal(UI.startBodyId('?body=a'), 'a');
  assert.equal(UI.hasSunward(E.get('a')), true);
  [UI.tripText('earth', 'z', 39937), UI.deepDistanceText(E.get('z')), UI.deepLightText(E.get('z'))]
    .forEach(t => assert.ok(!/NaN|undefined|^0 /.test(t), t));
});
```

`tripText` takes the speed in km/h as its third argument. Check the exact wording `formatDuration` gives for 100 years before fixing that assertion.

- [ ] **Step 2: Run.** Expected: FAIL, `UI.lyText is not a function`.
- [ ] **Step 3: Implement** the pure functions, then add an `isDeep(b)` branch beside each `isRegion(b)` branch in the page code. Do not alter what the region and world branches produce.
- [ ] **Step 4: Run** `node --test tools/space/tests/*.test.js`. Expected: all pass.
- [ ] **Step 5: Commit** `git commit -m "Dials, buttons and fact file for deep-space stops"`.

### Task 5: The distance ladder

**Files:**
- Modify: `space/assets/space-draw.js` (new `ladder()` after `map()`; export it)
- Modify: `space/assets/space-ui.js` (map state near line 244, `mapGo`/`zoomStep`/`pickWorld` near 302 to 350, the map's buttons near 490, the chip list near 396, the draw call for the map)
- Test: `tools/space/tests/deep-space.test.js`

**Interfaces:**
- Consumes: Tasks 1, 2 and 4.
- Produces:
  - `UI.LADDER_DECADES` = 11 and `UI.ladderFraction(years)` → `log10(years) / 11`, clamped to 0..1 (so the ruler runs from 1 year to 100 billion years in eleven tenfold steps; fixed, so no figure needs a source). `null` → `null`.
  - `SpaceDraw.ladder(ctx, w, h, view)` → hits `[{id, x, y, r}]` for `UI.mapHit`. `view = {hereId, pickId, lyText, yearsText}`. It draws: the stars; a horizontal ruler from 8% to 94% of the width at mid-height, with a tick and a label at each tenfold step (`'1'`, `'10'`, `'100'`, `'1,000'`, `'1 million'`, `'1 billion'` and so on, in years); `'The Sun and its planets'` as one marker at the left end (hit id `'sun'`, or `view.hereId` when the ship is at a world or region, so tapping it returns you to the Solar System map); a dot and a name for every deep-space stop with `parent === null` at `ladderFraction(Engine.lightYears(stop))`; the title `'How long light takes to reach us, in years'`; and one line under the ruler: `'Each step is ten times further. For everything in and near our galaxy, years of light travel is the same as light-years of distance. This shows how far, not which way.'` The chosen stop and the ship's stop are drawn in the gold `#F4B942` used on the map, with `' (you are here)'` after the ship's.
  - Labels: place each name above the ruler; when its box would overlap one already placed, try below, then a second row above, then a second row below (four lanes), with a thin line from dot to name. A stop that still cannot be placed keeps its dot and hit and loses its name (it is still in the list under the map). A stop for which `lightYears` is `null` is named at the right-hand end: `name + ': distance not known'`.
  - Page: map state gains `ladder: false`. `zoomStep(-1)` at the widest Sun-centred view sets `ladder = true` (button text `Zoom out` / `Out to the stars and galaxies`); on the ladder, `Zoom in` (`Back to the Solar System`) clears it and shows the widest view, and `Zoom out` is disabled. Choosing a deep-space stop from the list or opening the map while at one sets `ladder = true`; choosing a world or region clears it. On the ladder a planet with a parent is chosen from the list only. The dials for a chosen deep-space stop use Task 4's wording. The chips under the map list the deep-space stops after the regions under small headings by kind, in the order Stars, Planets round other stars, Nebulae, Supernova remains, Black holes, Galaxies, The edge of what we can see; a heading with no stops is left out.

- [ ] **Step 1: Write the failing tests.**

```js
test('the ladder puts every stop at its light-travel time, ten times further at each step', () => {
  assert.equal(UI.ladderFraction(1), 0);
  assert.ok(Math.abs(UI.ladderFraction(1000) - 3 / 11) < 1e-12);
  assert.equal(UI.ladderFraction(1e12), 1);
  assert.equal(UI.ladderFraction(0.5), 0);
  assert.equal(UI.ladderFraction(null), null);
  loadAll();
  E.register(variant(s => { s.id = 'near'; s.name = 'Near Star'; s.distanceLy = 4.2; }));
  E.register(variant(s => { s.id = 'twin-a'; s.name = 'Twin A With A Long Name'; s.distanceLy = 6500; }));
  E.register(variant(s => { s.id = 'twin-b'; s.name = 'Twin B With A Long Name'; s.distanceLy = 6600; }));
  E.register(variant(s => { s.id = 'old'; s.kind = 'galaxy'; s.distanceLy = null; s.lightTravelYears = 13.5e9; }));
  E.register(variant(s => { s.id = 'near-p'; s.kind = 'planet'; s.parent = 'near'; s.orbitKm = 7e6; }));
  const ctx = fakeCtx();
  const hits = Draw.ladder(ctx, 820, 460, { hereId: 'earth', pickId: 'twin-a', lyText: UI.lyText, yearsText: UI.yearsText });
  const at = id => hits.filter(h => h.id === id)[0];
  const x0 = 820 * 0.08, x1 = 820 * 0.94;
  ['near', 'twin-a', 'twin-b', 'old'].forEach(id =>
    assert.ok(Math.abs(at(id).x - (x0 + (x1 - x0) * UI.ladderFraction(E.lightYears(E.get(id))))) < 0.5, id));
  assert.ok(at('near').x < at('twin-a').x && at('twin-b').x < at('old').x);
  assert.equal(at('near-p'), undefined, 'a planet is reached from its star');
  assert.equal(UI.mapHit(hits, at('twin-a').x, at('twin-a').y), 'twin-a');
  assert.equal(UI.mapHit(hits, at('old').x, at('old').y), 'old');
  assert.ok(at('earth'), 'the Solar System marker takes you back');
  /* the two near-twins' names do not overlap: fakeCtx measures 7 px a character, boxes are 18 px high */
  const names = ctx.calls.filter(c => c[0] === 'fillText' && /^Twin [AB]/.test(c[1]));
  assert.equal(names.length, 2);
  const [p, q] = names.map(c => ({ x: c[2], y: c[3], w: String(c[1]).length * 7 }));
  assert.ok(Math.abs(p.y - q.y) >= 18 || p.x + p.w <= q.x || q.x + q.w <= p.x, 'labels are staggered');
  assert.ok(ctx.calls.some(c => c[0] === 'fillText' && /not which way/.test(c[1])));
});

test('with no deep-space stops the ladder still draws, and the map is exactly as before', () => {
  loadAll();
  const hits = Draw.ladder(fakeCtx(), 820, 460, { hereId: 'earth', pickId: null, lyText: UI.lyText, yearsText: UI.yearsText });
  assert.equal(hits.length, 1);
  assert.equal(UI.mapLevels().length, 5);   // copy the real count from the unchanged code before fixing this
});
```

- [ ] **Step 2: Run.** Expected: FAIL, `UI.ladderFraction is not a function`.
- [ ] **Step 3: Implement** `ladderFraction`, `ladder()`, then the page wiring. `mapLevels()` and `Draw.map()` are not changed.
- [ ] **Step 4: Run** `node --test tools/space/tests/*.test.js`. Expected: all pass; `map.test.js` and `regions.test.js` untouched.
- [ ] **Step 5: Commit** `git commit -m "The distance ladder: choose the far stops by how long their light takes"`.

### Task 6: Proxima Centauri, the browser check and the pull request

**Files:**
- Create: `space/assets/deep/proxima-centauri.js`
- Modify: `space/explorer/index.html` (script tag after the regions and before `space-draw.js`), `space/index.html` (the Space Explorer card), `tools/space/HANDOVER.md`
- Test: `tools/space/tests/deep-space.test.js`

**Interfaces:**
- Consumes: everything above.

- [ ] **Step 1: Look up the figures.** WebSearch for NASA's pages on Proxima Centauri (try `science.nasa.gov` and the Exoplanet Catalog's Proxima Centauri b page for the star's distance and type) and fetch the pages the search returns. Collect, each with its page: distance in light-years; kind of star (red dwarf, M type); size and mass against the Sun; temperature if given; age if given; its flares; that it goes round Alpha Centauri A and B if NASA says so, and how far from them; when and by whom it was discovered if given; its planets. Then SIMBAD for its position (expect about RA 217.4 degrees, Dec -62.7 degrees; use SIMBAD's own figures, turned into degrees). Anything not on a page is left out.
- [ ] **Step 2: Write the failing tests.**

```js
test('Proxima Centauri is the first stop beyond the Oort Cloud', () => {
  loadAll();
  const p = E.get('proxima-centauri'), r = E.route();
  assert.ok(E.isDeep(p)); assert.equal(p.kind, 'star'); assert.equal(p.parent, null);
  assert.ok(p.distanceLy > 4.2 && p.distanceLy < 4.3);           // NASA: about 4.2 light-years
  assert.ok(Math.abs(p.sky.raDeg - 217.4) < 0.2 && Math.abs(p.sky.decDeg + 62.7) < 0.2);
  assert.equal(r[r.indexOf('oort-cloud') + 1], 'proxima-centauri');
  assert.equal(E.neighbours('oort-cloud').outward, 'proxima-centauri');
  assert.equal(p.look.picture, 'impression');
  assert.ok(p.look.size <= 0.15, 'a small red dwarf, not a giant');
  ['What it is', 'How far away', 'What it looks like', 'Visitors'].forEach(l => assert.ok(p.facts.some(f => f.label === l), l));
  assert.ok(p.sources.some(u => /nasa\.gov/.test(u)) && p.sources.some(u => /simbad/.test(u)));
});

test('every deep-space file registers, is named after its id, is loaded by the page and has no pack', () => {
  loadAll();
  const dir = path.join(root, 'space/assets/deep'), files = fs.readdirSync(dir).filter(f => f.endsWith('.js'));
  const page = fs.readFileSync(path.join(root, 'space/explorer/index.html'), 'utf8');
  const packs = fs.readFileSync(path.join(root, 'space/assets/packs.js'), 'utf8');
  const handover = fs.readFileSync(path.join(root, 'tools/space/HANDOVER.md'), 'utf8');
  const live = handover.slice(handover.indexOf('## Live\n'), handover.indexOf('## Live regions'));
  assert.equal(E.deepStops().length, files.length);
  E.deepStops().forEach(s => {
    assert.deepEqual(E.validate(s), []);
    assert.ok(files.includes(s.id + '.js'), s.id);
    const at = page.indexOf('/space/assets/deep/' + s.id + '.js');
    assert.ok(at > page.indexOf('/space/assets/space-engine.js') && at < page.indexOf('/space/assets/space-draw.js'), s.id);
    assert.ok(!packs.includes('\'' + s.id + '\''), s.id + ' has no pack');
    assert.ok(!live.includes(s.id + '.js'), s.id + ' is not under "## Live"');
    assert.ok(['impression', 'from-image'].includes(s.look.picture));
    if (s.look.picture === 'from-image') { assert.ok(s.look.pictureCredit && s.sources.length >= 2, s.id); }
    assert.ok(s.kind === 'edge' || s.sources.some(u => /simbad/.test(u)), s.id + ': the sky position needs its source');
  });
  files.forEach(f => assert.ok(!fs.readFileSync(path.join(dir, f), 'utf8').includes('`'), f));
});
```

- [ ] **Step 3: Run.** Expected: FAIL (no `deep/` folder, or `get('proxima-centauri')` is null).
- [ ] **Step 4: Write `proxima-centauri.js`,** copying the shape of `space/assets/regions/oort-cloud.js`: a comment quoting the page each figure came from, then the stop. Fact rows: What it is, How far away, What it looks like, How big it is, Its planets, Solid surface (none: it is a star), Visitors (none; how long Voyager 1 would take is only given if a NASA page gives it). `look`: `picture: 'impression'`, a red-orange `colour` (a drawing choice, said so in a comment), `size` 0.1. Add the script tag to the page.
- [ ] **Step 5: Run** `node --test tools/space/tests/*.test.js`. Expected: all pass. In `regions.test.js` the assertion that the Oort Cloud's `outward` neighbour is `null` now fails for a true reason (a stop was added): change that one value to `'proxima-centauri'` and nothing else.
- [ ] **Step 6: Browser check.** Serve the repo (`python3 -m http.server`) and, with the pre-installed Playwright chromium at a 900 px wide window, take: `/space/explorer/?body=proxima-centauri` (scene and dials); the same after pressing "Fact file"; `/space/explorer/?body=proxima-centauri&map=1` (the ladder); `/space/explorer/?body=earth&map=1` after "Zoom out" to the ladder and back; `/space/explorer/?body=oort-cloud` after pressing "Away from the Sun" (the journey and arrival); `/space/explorer/?body=saturn` and `?body=asteroid-belt` (unchanged). Then one sheet of the other six scenes: in a page, register the six non-star `sample(kind)` stops from the tests with `page.evaluate` and call `SpaceDraw.deep` on six canvases; this script is not committed. Join the pictures side by side and look once. Check: dials show words, no "NaN" or dash where words are promised; the caption is in the window; no console errors from the site's own scripts (blocked outside resources do not count). Repeat the first two at a 390 px wide window for a phone. Fix real problems only, at most two rounds.
- [ ] **Step 7: Update `HANDOVER.md`.** Add "## Live deep-space stops" after "## Live regions" with one line saying why it is not under "## Live" and the Proxima Centauri entry. Add "## Deep-space stops waiting" listing the other 23 by batch (as the table in the spec), headed by: "Not to be built by a scheduled run until James says who builds them." Make "## Next, in order" a single line pointing at it, with the two star maps after it. Under "Agreed designs" add "Beyond the Solar System (BUILT ...)" with how it was built and each choice made, as the Regions entry does. Add "## How to add a deep-space stop" (look up NASA figures and the SIMBAD position; copy `proxima-centauri.js`; add the script tag; run the tests; open `?body=<id>` and `?body=<id>&map=1`; list it under "Live deep-space stops"; no pack). Add Proxima Centauri's known gaps. Update the card in `space/index.html` to mention the first star and the ladder.
- [ ] **Step 8: Check the diff.** `git diff --stat main` shows only: the three shared scripts, `space/explorer/index.html`, `space/index.html`, `space/assets/deep/proxima-centauri.js`, `tools/space/HANDOVER.md`, `tools/space/tests/deep-space.test.js`, `tools/space/tests/regions.test.js` (one value), and the two plan files.
- [ ] **Step 9: Commit, push, open the pull request.** Commit `Add the stars to Space Explorer: the deep-space stop type, the ladder and Proxima Centauri`. Push with `git -c push.negotiate=true push -u origin space/deep-space`. Pull request title `Space Explorer: beyond the Solar System (1 of 7): the stars begin`. Body: what was added; where the figures came from; checks done; anything left null; each choice made where the design left one open; the live URL `https://classroom.ellisknowledgestudio.com/space/explorer/?body=proxima-centauri`; last line "Merge to publish - it goes live about a minute later. Close the PR to reject it." Send James the joined screenshots.
