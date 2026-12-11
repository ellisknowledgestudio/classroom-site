# Space Explorer Map and Direct Travel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a live, zoomable map to Space Explorer showing every world at today's real position, and let the visitor fly directly to any world from it.

**Architecture:** Each body file gains an optional `orbit`. The pure engine turns an `orbit` and a Julian day into a position in km (J2000 ecliptic, Sun at the origin). A new `SpaceDraw.map` paints the map, and `space-ui.js` gains a `map` state with a world list and a "Fly to" button.

**Tech Stack:** Hand-written ES5-style JavaScript, 2D canvas, no libraries, no build step; Node 22 `node --test`.

**Spec:** `tools/space/plans/2026-12-11-map-direct-travel-design.md`

## Global Constraints

- No template literals (no backtick) in the page or scripts. No images, no libraries.
- Every number in a body file comes from a page in its `sources`. Planet elements: `https://ssd.jpl.nasa.gov/planets/approx_pos.html` Table 1. Moons and Ceres: JPL Horizons, `https://ssd.jpl.nasa.gov/horizons/`.
- A body with no `orbit`, or a moon whose planet has none, is never drawn at a guessed place.
- The neighbour buttons, their distances and journey times do not change.
- A moon and its own planet always show the average distance. Nothing else is ever labelled an average.
- British spelling; text for ages 7 to 14. Works by mouse, touch and keyboard. Reduced motion: no animated zoom.
- Existing 67 tests keep passing.

## Review Focus

1. A body file with a malformed `orbit` is rejected by `register` and the rest still load (test, Task 1).
2. A world with no `orbit` can still be flown to from the list; its "distance today" is left out, not shown as NaN (test, Task 1; checked on the page, Task 4).
3. The date used is the visitor's clock: a clock set to a year outside 1800 to 2050 must not break the page; positions are still drawn (test, Task 1: finite positions for 1700 and 2200).
4. On a 360 px phone the map, list and buttons fit without sideways scrolling, and every world can be chosen by Tab and Enter (checked, Task 4).
5. Tapping empty space on the map chooses nothing and throws no error (checked, Task 4).

---

### Task 1: Positions in the engine

**Files:** Modify `space/assets/space-engine.js`; Test `tools/space/tests/orbits.test.js`.

**Produces:**
- `orbit` schema. Top-level body: `{epochJd, aAu:[v,r], e:[v,r], incDeg:[v,r], meanLongDeg:[v,r], periLongDeg:[v,r], nodeLongDeg:[v,r]}` (`r` = change per Julian century). Moon: `{epochJd, angleDeg, degPerDay, poleRaDeg, poleDecDeg}` (pole `null` = the ecliptic), optional `e`, `periDeg`, `periDegPerDay`. The angle is measured in the orbit plane from the plane's rising node on the ecliptic (from the March equinox when the plane is the ecliptic).
- `julianDay(ms) -> number` (Unix ms to Julian day, plus 69.184 s for TT)
- `offsetKm(id, jd) -> {x,y,z} | null` relative to its parent (the Sun for a top-level body; `{0,0,0}` for the Sun)
- `positionKm(id, jd) -> {x,y,z} | null`
- `orbitPathKm(id, jd, n) -> [x,y,x,y,...] | null` relative to its parent
- `distanceTodayKm(idA, idB, jd) -> number` (NaN if either has no position)
- `destinations(fromId) -> [ids]` route order, each planet followed by its moons, without `fromId`
- `AU_KM = 149597870.7`, `OBLIQUITY_DEG = 23.43928`
- `validate` rejects a malformed `orbit`.

- [ ] Tests: Earth test body with Table 1 EM Bary elements is 0.98 to 1.02 au from the Sun on any date and returns to the same place after 365.256 days (within 0.01 au); a moon with `degPerDay: 36` is opposite its start after 5 days; malformed `orbit` rejected; no `orbit` gives `null` and `NaN`; years 1700 and 2200 give finite numbers; `destinations` order.
- [ ] Implement, run, commit.

### Task 2: Orbit figures for every live world

**Files:** Modify all ten files in `space/assets/bodies/` (not `sun.js`); Create `tools/space/make-moon-orbits.js` (the Horizons vectors used and the fit); Test `tools/space/tests/orbits.test.js`.

- [ ] Planets: Table 1 rows, `epochJd: 2451545.0`; Earth uses the EM Bary row.
- [ ] Moons: fit `angleDeg` and `degPerDay` to Horizons vectors (planet-centred, ecliptic J2000) at JD 2461385.5 plus 0, 10, 100, 1000 and 3000 days; pole from `https://ssd.jpl.nasa.gov/sats/elem/` (Laplace plane RA and Dec). Ceres: Horizons osculating elements at JD 2461385.5.
- [ ] Tests against Horizons values not used in the fit: every planet within 0.5 degrees and 1% of distance; every moon within 3 degrees (the Moon within 4); every live body except the Sun has an `orbit`; every body with an `orbit` lists a `ssd.jpl.nasa.gov` source.
- [ ] Run all tests, commit.

### Task 3: Drawing the map

**Files:** Modify `space/assets/space-draw.js`.

**Produces:** `SpaceDraw.map(ctx, w, h, view) -> [{id, x, y, r}]` (hit targets). `view = {jd, cxKm, cyKm, radiusKm, hereId, pickId, dateText}`.

- [ ] Stars, Sun glow, orbit ellipses, moon orbits once wider than 8 px on screen, true-size discs with a 3 px minimum, labels (dropped when crowded, always kept for here and pick), ship marker, dashed route line, scale bar, date. Commit.

### Task 4: The map state, the list and direct travel

**Files:** Modify `space/assets/space-ui.js`, `space/assets/space.css`, `space/explorer/index.html` (About the numbers), `tools/space/tests/page.test.js`.

**Produces (pure, tested):** `SpaceUI.mapFit(focusId, jd) -> radiusKm`; `SpaceUI.scaleBar(kmPerPx, maxPx) -> {km, px}` (a round 1, 2 or 5 figure).

- [ ] "Map" button in orbit. Map state: canvas tap picks, list picks, "Zoom in on X", "Whole solar system", "Fly to X" (distance today, journey time), "Close map". Zip dials for a map trip: "Distance today", journey time, "Distance between their orbits".
- [ ] Browser check at 1280 and 360 px wide, reduced motion, keyboard. Run all tests, commit.

### Task 5: Hand over

- [ ] Update `tools/space/HANDOVER.md` (the `orbit` step for new bodies, how to fit a moon), the Space Explorer card in `space/index.html` if it describes the journey, push and open a pull request.
