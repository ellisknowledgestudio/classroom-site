// Run with:  node --test tools/history/tests/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../../../history/assets/globe.js');
const LAND = require('../../../history/assets/land.js');

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, (msg || '') + ' expected ' + b + ' +/- ' + tol + ', got ' + a);

test('the place the globe faces lands in the middle of the disc', () => {
  const p = G.project(31.13, 29.98, { lon: 31.13, lat: 29.98 });
  near(p.x, 0, 1e-12); near(p.y, 0, 1e-12); near(p.z, 1, 1e-12);
});

test('east is right, north is up the screen, and the far side has z below 0', () => {
  const view = { lon: 0, lat: 0 };
  assert.ok(G.project(30, 0, view).x > 0, 'east is right');
  assert.ok(G.project(-30, 0, view).x < 0, 'west is left');
  assert.ok(G.project(0, 30, view).y < 0, 'north is up (y runs down the screen)');
  assert.ok(G.project(180, 0, view).z < 0, 'the far side is behind');
  near(G.project(0, 90, view).y, -1, 1e-12, 'the north pole is at the top edge');
});

test('tipping the globe north brings the north pole onto the front', () => {
  const p = G.project(0, 90, { lon: 0, lat: 40 });
  assert.ok(p.z > 0);
  assert.ok(p.y < 0 && p.y > -1);
});

test('unproject is the reverse of project, for any view', () => {
  const views = [{ lon: 0, lat: 0 }, { lon: 100, lat: 35 }, { lon: -170, lat: -60 }, { lon: 179, lat: 70 }];
  const places = [[0.49, 50.91], [31.13, 29.98], [108.71, 34.33], [-74.5, 24.05], [-71.06, 42.36], [151.2, -33.9], [-70.6, -33.4]];
  let checked = 0;
  views.forEach((view) => places.forEach(([lon, lat]) => {
    const p = G.project(lon, lat, view);
    if (p.z <= 0.01) return;                       // round the back: nothing to tap
    const back = G.unproject(p.x, p.y, view);
    near(G.angleBetween(lon, lat, back.lon, back.lat), 0, 1e-6, lon + ',' + lat + ' in view ' + view.lon + ',' + view.lat);
    checked++;
  }));
  assert.ok(checked >= 10, 'enough places were on the front to test: ' + checked);
});

test('a tap off the globe gives nothing', () => {
  assert.equal(G.unproject(0.9, 0.9, { lon: 0, lat: 0 }), null);
  assert.notEqual(G.unproject(0.7, 0.7, { lon: 0, lat: 0 }), null);
});

test('distances round the globe are right', () => {
  near(G.angleBetween(0, 0, 90, 0), 90, 1e-9);
  near(G.angleBetween(0, 90, 0, -90), 180, 1e-9);
  near(G.angleBetween(170, 0, -170, 0), 20, 1e-9, 'across the date line');
  // London to New York is about 5,570 km: 5570 / 6371 radians
  near(G.angleBetween(-0.13, 51.51, -74.01, 40.71), 5570 / 6371 * 180 / Math.PI, 0.3);
});

test('nearest finds the closest pin within reach, and nothing beyond it', () => {
  const pins = [{ id: 'hastings', lon: 0.49, lat: 50.91 }, { id: 'giza', lon: 31.13, lat: 29.98 }];
  assert.equal(G.nearest(pins, 1, 51, 5).id, 'hastings');
  assert.equal(G.nearest(pins, 30, 31, 5).id, 'giza');
  assert.equal(G.nearest(pins, -40, 0, 5), null);
  assert.equal(G.nearest([], 0, 0, 5), null);
});

test('wrapLon keeps longitudes between -180 and 180', () => {
  near(G.wrapLon(190), -170, 1e-9);
  near(G.wrapLon(-190), 170, 1e-9);
  near(G.wrapLon(540), 180, 1e-9);
  near(G.wrapLon(45), 45, 1e-9);
});

test('the coastline file is sound: closed outlines, inside the map, none across the 180 degree line', () => {
  let points = 0;
  assert.ok(LAND.length > 100, 'the finer 1:50m outlines are in use (run python3 tools/history/make-land.py)');
  LAND.forEach((shape, i) => {
    assert.equal(shape.points.length % 2, 0, 'shape ' + i);
    assert.ok(shape.points.length >= 6, 'shape ' + i + ' has at least three corners');
    for (let k = 0; k < shape.points.length; k += 2) {
      assert.ok(shape.points[k] >= -180 && shape.points[k] <= 180, 'shape ' + i + ' longitude');
      assert.ok(shape.points[k + 1] >= -90 && shape.points[k + 1] <= 90, 'shape ' + i + ' latitude');
      // a jump of more than half the world between neighbours would mean an outline crossing the 180 degree line
      const next = shape.points[(k + 2) % shape.points.length];
      assert.ok(Math.abs(next - shape.points[k]) <= 180 || Math.abs(shape.points[k + 1]) > 85, 'shape ' + i + ' crosses the 180 degree line');
    }
    points += shape.points.length / 2;
  });
  assert.ok(points < 15000, 'few enough points to draw every frame on a school Chromebook: ' + points);
  assert.ok(LAND.some((s) => s.ice), 'Antarctica and Greenland are marked as ice');
});

test('known places are on land and open ocean is not', () => {
  // even-odd crossing test on the flat longitude and latitude outlines (fine away from the date line and poles)
  const inside = (lon, lat) => LAND.some((s) => {
    let hit = false;
    const p = s.points;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > lat) !== (p[j + 1] > lat) && lon < (p[j] - p[i]) * (lat - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) hit = !hit;
    }
    return hit;
  });
  assert.ok(inside(31.13, 29.98), 'Giza');
  assert.ok(inside(108.71, 34.33), 'Xianyang');
  assert.ok(inside(-71.5, 42.36), 'near Boston');
  assert.ok(inside(-1.56, 53.11), 'Cromford, in the middle of England');
  assert.ok(inside(-109.35, -27.11), 'Rapa Nui is kept, small as it is');
  assert.ok(!inside(-4.5, 53.8), 'the Irish Sea');
  assert.ok(!inside(-40, 30), 'mid Atlantic');
  assert.ok(!inside(-140, 0), 'mid Pacific');
});

test('within lists every pin in reach, closest first', () => {
  const pins = [{ id: 'cromford', lon: -1.56, lat: 53.11 }, { id: 'soho', lon: -1.93, lat: 52.5 }, { id: 'manchester', lon: -2.26, lat: 53.48 }, { id: 'paris', lon: 2.37, lat: 48.85 }];
  assert.deepEqual(G.within(pins, -1.6, 53.1, 2).map((p) => p.id), ['cromford', 'manchester', 'soho']);
  assert.deepEqual(G.within(pins, -1.6, 53.1, 0.2).map((p) => p.id), ['cromford']);
  assert.deepEqual(G.within(pins, 100, 0, 5), []);
});

test('arc follows the shortest path and ends where it should', () => {
  const path = G.arc(-2.26, 53.48, 72.84, 18.94, 2);       // Manchester to Mumbai
  assert.equal(path.length % 2, 0);
  near(path[0], -2.26, 1e-9); near(path[1], 53.48, 1e-9);
  near(path[path.length - 2], 72.84, 1e-9); near(path[path.length - 1], 18.94, 1e-9);
  const whole = G.angleBetween(-2.26, 53.48, 72.84, 18.94);
  let along = 0;
  for (let i = 2; i < path.length; i += 2) {
    const hop = G.angleBetween(path[i - 2], path[i - 1], path[i], path[i + 1]);
    assert.ok(hop <= 2.01, 'no hop is longer than the step');
    along += hop;
  }
  near(along, whole, 1e-6, 'the hops add up to the straight distance');
  assert.deepEqual(G.arc(10, 10, 10, 10, 2), [10, 10, 10, 10]);
});

test('inShape tells land from sea, for the check on land that wraps round the back of the globe', () => {
  const holds = (lon, lat) => LAND.some((s) => G.inShape(s.points, lon, lat));
  assert.ok(holds(109, 53.5), 'Siberia: the place behind the globe when it faces the Strait of Magellan');
  assert.ok(holds(31.13, 29.98), 'Giza');
  assert.ok(!holds(-140, 0), 'mid Pacific');
  assert.ok(G.inShape([0, 0, 10, 0, 10, 10, 0, 10], 5, 5));
  assert.ok(!G.inShape([0, 0, 10, 0, 10, 10, 0, 10], 15, 5));
});
