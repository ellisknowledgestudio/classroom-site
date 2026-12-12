# Space Explorer Honest Journey Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the streaking-stars jump between worlds with a truthful window view: still stars, the destination growing, the Sun at its real apparent size, orbit-crossing captions, sparse belt rocks, and the ship's upper hull along the top.

**Architecture:** The engine works out what a route passes and how long the trip lasts (pure functions, tested in Node). The drawing module gets one new pure function, `journey`, that paints a frame from a plain scene object and reports what it drew. The page code builds that scene each frame and no longer calls `zip`.

**Tech Stack:** Plain browser JavaScript (UMD modules, ES5 style, 2D canvas), `node:test` + `node:assert/strict` for tests. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-11-space-explorer-honest-journey-design.md`

## Global Constraints

- Stars never move or stretch during a journey. No streaks, no centre glow.
- Every number a visitor sees comes from a body file (the engine's existing rule). The new captions contain no numbers.
- Trip length: 4 seconds for the shortest hops, about 9 for the longest.
- Caption copy, exact: `Crossing the orbit of <Name>` and `The asteroid belt. It is almost entirely empty space.`
- The hull is drawn during the journey only. Orbit, descent and map views are unchanged.
- Dials, speed slider, journey-time sums and the reduced-motion screen (still stars plus progress bar) are unchanged.
- Match the existing code style: ES5 (`var`, no arrow functions) in `space/assets/`, plain-English comments.
- Work on branch `space/honest-journey`; open a pull request for James to merge (merging to `main` deploys).
- Run all tests with: `node --test tools/space/tests/*.test.js` (91 pass before this work).

## Review Focus

1. Two planets on opposite sides of the Sun: the straight route dips inward and crosses several orbits twice. Captions must stay readable, one at a time, never flickering. (Test in Task 1 and Task 3.)
2. A direct flight to a body with no position today (`positionKm` returns null): falls back to the average-distance route without an error. (Task 1.)
3. The Sun as start or destination (`sunDistanceKm: 0`): no side Sun drawn, no divide-by-zero in the light value. (Task 1 and Task 2.)
4. Moon to its planet, or moon to a sister moon (Io to Europa): no captions, no rocks. (Task 1.)
5. A phone-sized canvas (360 × 300) and progress outside 0..1 or NaN: the frame draws without throwing. (Task 2.)

---

### Task 1: Engine works out the route

**Files:**
- Modify: `space/assets/space-engine.js` (new functions, export list, PUBLIC API comment)
- Test: `tools/space/tests/journey.test.js` (create; copy `loadAll` from `orbits.test.js`)

**Interfaces:**
- Produces:
  - `SpaceEngine.journeySeconds(km: number) -> number`
  - `SpaceEngine.journeySunKm(fromId, toId, jd, f: 0..1) -> number` km from the Sun at fraction `f` of the route
  - `SpaceEngine.journeyEvents(fromId, toId, jd) -> [{ at: 0..1, kind: 'orbit' | 'belt', id: string }]`, sorted by `at`

- [ ] **Step 1: Write the failing tests**

```js
test('trip length runs from 4 seconds to 9', () => {
  assert.equal(E.journeySeconds(1e5), 4);
  assert.equal(E.journeySeconds(1), 4);
  assert.equal(E.journeySeconds(1e9), 9);
  assert.equal(E.journeySeconds(1e12), 9);
  assert.ok(E.journeySeconds(384400) > 4 && E.journeySeconds(384400) < 5.5);
  assert.equal(E.journeySeconds(NaN), 4);
});

test('a hop along the route (no date) lists the orbits strictly between', () => {
  loadAll();
  const ev = E.journeyEvents('mercury', 'jupiter', NaN);
  assert.deepEqual(ev.map(e => e.kind + ':' + e.id), ['orbit:venus', 'orbit:earth', 'orbit:mars', 'belt:ceres']);
  assert.ok(ev.every((e, i) => e.at > 0 && e.at < 1 && (i === 0 || e.at >= ev[i - 1].at)));
  assert.deepEqual(E.journeyEvents('earth', 'mars', NaN), []);
});

test('moons: no events to the parent or a sister moon; a moon counts as its planet otherwise', () => {
  loadAll();
  assert.deepEqual(E.journeyEvents('moon', 'earth', NaN), []);
  assert.deepEqual(E.journeyEvents('io', 'europa', NaN), []);
  assert.deepEqual(E.journeyEvents('moon', 'io', NaN).map(e => e.id), ['mars', 'ceres']);
});

test('a dated flight across the Sun crosses inner orbits twice, in order', () => {
  loadAll();
  /* pick a day when Mars and Jupiter are more than 150 degrees apart, found by stepping jd from 2461385.5 */
  const jd = oppositeDay('mars', 'jupiter');
  const ev = E.journeyEvents('mars', 'jupiter', jd);
  assert.equal(ev.filter(e => e.id === 'earth').length, 2);
  assert.ok(ev.every((e, i) => i === 0 || e.at >= ev[i - 1].at));
});

test('the Sun and missing positions are handled', () => {
  loadAll();
  assert.equal(E.journeySunKm('earth', 'sun', NaN, 1), 0);
  assert.equal(E.journeySunKm('earth', 'mars', NaN, 0), E.get('earth').sunDistanceKm);
  assert.deepEqual(E.journeyEvents('earth', 'sun', NaN).map(e => e.id), ['venus', 'mercury']);
  E.register(Object.assign({}, E.get('mars'), { id: 'nowhere-test', name: 'Nowhere', orbit: null }));
  assert.doesNotThrow(() => E.journeyEvents('earth', 'nowhere-test', 2461385.5));
});
```

If `register` rejects the cut-down copy, build the test body the way `map.test.js` builds `saturn-test`.

- [ ] **Step 2: Run to verify they fail**

Run: `node --test tools/space/tests/journey.test.js`
Expected: FAIL, `E.journeySeconds is not a function`

- [ ] **Step 3: Implement the three functions in `space/assets/space-engine.js`**

- `journeySeconds`: `4 + 5 * clamp01(log10(km / 1e5) / 4)`; anything not a positive number gives 4.
- `journeySunKm`: a moon stands in for its planet. With a usable `jd` and both `positionKm` results non-null, take the straight line between the two positions and return its distance from the Sun at `f`. Otherwise interpolate linearly between the two `sunDistanceKm` values.
- `journeyEvents`: sample `journeySunKm` at 200 even steps. For each registered body with `parent === null` and `sunDistanceKm > 0`, other than the two ends' own planets, every sign change of `(shipKm - body.sunDistanceKm)` is one event at that step's fraction. A crossing of Ceres's distance is `kind: 'belt'`; all others `kind: 'orbit'`. Same planet at both ends (moon and parent, sister moons) returns `[]`.
- Add all three to the export object and the PUBLIC API comment.

- [ ] **Step 4: Run to verify they pass**

Run: `node --test tools/space/tests/*.test.js`
Expected: all pass, 0 fail

- [ ] **Step 5: Commit**

```bash
git add space/assets/space-engine.js tools/space/tests/journey.test.js
git commit -m "Space Explorer: engine works out what a journey passes and how long it lasts"
```

---

### Task 2: Draw the journey frame

**Files:**
- Modify: `space/assets/space-draw.js` (add `journey`, delete `zip`, update header comment and export)
- Test: `tools/space/tests/journey-draw.test.js` (create; reuse the `fakeCtx` from `map.test.js`)

**Interfaces:**
- Consumes: body objects from `SpaceEngine.get`
- Produces: `SpaceDraw.journey(ctx, w, h, scene) -> report`
  - `scene`: `{ progress: number, still: boolean, to: body, from: body, sunKm: number, sunInView: boolean, sunDiameterKm: number, light: 0..1, caption: string | null, rocks: boolean }`
  - `report`: `{ stars: 'still', toRadius: px, fromShown: boolean, sunRadius: px (0 when not drawn), rocks: count, hull: boolean, caption: string | null, bar: boolean }`
- `SpaceDraw.zip` no longer exists.

- [ ] **Step 1: Write the failing tests**

```js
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
```

- [ ] **Step 2: Run to verify they fail**

Run: `node --test tools/space/tests/journey-draw.test.js`
Expected: FAIL, `Draw.journey is not a function`

- [ ] **Step 3: Implement `journey` in `space/assets/space-draw.js` and remove `zip`**

- `still: true` keeps today's reduced-motion screen exactly (`space`, `stars(…, 0, 1)`, progress bar) and returns with `bar: true, hull: false`.
- Otherwise: `space`, then `stars(ctx, w, h, 0, 1)` so nothing twinkles or moves.
- Departing world: for progress below 0.15, draw `from` with `globe` sliding off the lower left edge and shrinking; `fromShown` is true only in that window.
- Destination: `globe` at the centre, radius eased from 1.5 px to `Math.min(w, h) * 0.3`, growing slowly at first and fastest near arrival.
- Sun (only when `sunInView` and `sunKm > 0`): a disc at about `(0.8w, 0.36h)` whose radius is the true angle `atan((sunDiameterKm / 2) / sunKm)` on a view where `Math.min(w, h)` spans 60 degrees, with a soft glow so a small disc still reads as the Sun. Minimum 1.5 px.
- Rocks (only when `rocks`): one or two small, dim, irregular grey shapes far off-centre drifting slowly across.
- Hull: a dark sleek silhouette across the top edge, at most 16% of the height, with a thin rim whose brightness follows `light` (never fully invisible).
- Caption: one centred line near the bottom on a dark translucent pill, using the page's existing text colour `#F7F9FC`; shrink the font so it fits a 360 px width.
- Update the file's header comment and the returned export object (`journey` in, `zip` out).

- [ ] **Step 4: Run to verify they pass**

Run: `node --test tools/space/tests/*.test.js`
Expected: all pass, 0 fail

- [ ] **Step 5: Commit**

```bash
git add space/assets/space-draw.js tools/space/tests/journey-draw.test.js
git commit -m "Space Explorer: honest journey frame with still stars, growing destination, Sun and ship hull"
```

---

### Task 3: Wire it into the page

**Files:**
- Modify: `space/assets/space-ui.js` (header comment line 7, `ZIP_SECONDS` line 22, `zipTo` ~534, route note ~388, frame loop ~613, exports ~642)
- Modify: `space/explorer/index.html` only if it describes the streaks in its text
- Test: `tools/space/tests/journey-ui.test.js` (create); `tools/space/tests/page.test.js` if it asserts on the old wording

**Interfaces:**
- Consumes: `SpaceEngine.journeySeconds`, `journeySunKm`, `journeyEvents` (Task 1); `SpaceDraw.journey` (Task 2)
- Produces (exported from the UI module beside `km` and `mapLevels`):
  - `journeyCaption(events, progress) -> string | null`
  - `journeyLight(sunKm) -> 0..1`

- [ ] **Step 1: Write the failing tests**

```js
test('one caption at a time, held long enough to read, latest wins', () => {
  loadAll();
  const ev = [{ at: 0.2, kind: 'orbit', id: 'mars' }, { at: 0.25, kind: 'belt', id: 'ceres' }, { at: 0.7, kind: 'orbit', id: 'earth' }];
  assert.equal(UI.journeyCaption(ev, 0.1), null);
  assert.equal(UI.journeyCaption(ev, 0.22), 'Crossing the orbit of Mars');
  assert.equal(UI.journeyCaption(ev, 0.3), 'The asteroid belt. It is almost entirely empty space.');
  assert.equal(UI.journeyCaption(ev, 0.5), null);
  assert.equal(UI.journeyCaption(ev, 0.75), 'Crossing the orbit of Earth');
  assert.equal(UI.journeyCaption([], 0.5), null);
});

test('light falls with the square of distance and is safe at the Sun', () => {
  loadAll();
  const earth = E.get('earth').sunDistanceKm;
  assert.equal(UI.journeyLight(earth), 1);
  assert.equal(UI.journeyLight(0), 1);
  assert.ok(Math.abs(UI.journeyLight(earth * 2) - 0.25) < 1e-9);
  assert.equal(UI.journeyLight(earth / 3), 1);
});
```

- [ ] **Step 2: Run to verify they fail**

Run: `node --test tools/space/tests/journey-ui.test.js`
Expected: FAIL, `UI.journeyCaption is not a function`

- [ ] **Step 3: Implement in `space/assets/space-ui.js`**

- `journeyCaption`: the latest event with `at <= progress` whose window (`at` to `at + 0.18`) still covers `progress`; names come from `Engine.get(id).name`, capitalised with the existing `cap`.
- `journeyLight`: `min(1, (earthKm / sunKm)^2)` with Earth's `sunDistanceKm` from its body file; 1 when `sunKm` is 0 or not a number.
- In `zipTo`: store `state.zipSeconds = Engine.journeySeconds(isNaN(state.zipToday) ? state.zipKm : state.zipToday)`, `state.zipEvents = Engine.journeyEvents(from, to, direct ? jd : NaN)` and `state.zipFrom = state.bodyId`. Replace every use of `ZIP_SECONDS` with `state.zipSeconds` and delete the constant.
- Append to the spoken status message in `zipTo`, when there are events: `On the way you cross <list>.` using "the orbit of Mars" and "the asteroid belt" joined with commas and "and", each named once, so screen-reader users get what the captions show.
- In the frame loop, replace `Draw.zip(...)` with `Draw.journey(ctx, size.w, size.h, scene)`, where `sunKm = Engine.journeySunKm(...)` at the current progress, `sunInView` is true when the destination's planet is nearer the Sun than the start's and the destination is not the Sun, `rocks` is true while the current caption is the belt one, and `caption`/`light` come from the two new helpers.
- Route note (~388): `Flying to <Name>. The stars stay still because they are so far away. Move the speed slider to see how long the real journey would take.`
- Header comment line 7: describe the new journey instead of "streaking stars".

- [ ] **Step 4: Run to verify they pass**

Run: `node --test tools/space/tests/*.test.js`
Expected: all pass, 0 fail

- [ ] **Step 5: Look at it**

Serve the repo root locally and open `/space/explorer/` at 1024 × 768 and 360 × 640. Fly Earth to Moon, Earth to Mars, Mercury to Jupiter (direct, from the map) and Mars to the Sun. Check by eye: no streaks; hull along the top; destination grows; Sun appears only heading inward; belt caption and rocks on Mercury to Jupiter; captions readable on the narrow screen; no console errors. Record a performance profile for one long trip and confirm frames hold near 60 per second.

- [ ] **Step 6: Commit and open the pull request**

```bash
git add space/assets/space-ui.js space/explorer/index.html tools/space/tests docs/superpowers
git commit -m "Space Explorer: journeys now show the honest view with orbit captions and the ship's hull"
git push -u origin space/honest-journey
```

Open a pull request titled "Space Explorer: honest journey view" with before and after screenshots of the same trip.
