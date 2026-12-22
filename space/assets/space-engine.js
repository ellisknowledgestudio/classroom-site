/*!
 * space-engine.js  -  Ellis Knowledge Studio, Space Explorer
 * Path: /space/assets/space-engine.js
 *
 * The pure logic behind Space Explorer. No DOM access, no timers, no randomness.
 * Load it with a plain <script> tag; it creates one global, SpaceEngine.
 * (It also sets module.exports under Node, which is how the tests in
 *  tools/space/tests/ load it.)
 *
 * ===========================================================================
 * ADDING A BODY
 * ===========================================================================
 * Each planet, moon or star is ONE file in /space/assets/bodies/<id>.js that
 * calls SpaceEngine.register({...}) with the object described below. The route
 * is worked out from the registered bodies, so nothing else needs editing
 * except the <script> tag for the new file in /space/explorer/index.html.
 *
 *   {
 *     id: 'earth',               // lowercase letters, digits and hyphens; same as the file name
 *     name: 'Earth',
 *     type: 'planet',            // 'star' | 'planet' | 'dwarf-planet' | 'moon'
 *     parent: null,              // id of the body it orbits; null for the Sun and planets
 *     sunDistanceKm: 149600000,  // AVERAGE distance from the Sun. Number when parent is null (0 for the Sun), else null
 *     orbitKm: null,             // AVERAGE distance from the parent. Number when parent is set, else null
 *     solidSurface: true,
 *     facts: {                   // all eight keys required; each is {value, unit, text}. A world with rings may add
 *                                //   rings: {value: null, unit: null, text: '...'}   (its own row in the fact file)
 *       diameter:    {value: 12756, unit: 'km', text: '12,756 km'},
 *       gravity:     {value: 9.82, unit: 'm/s2', text: '...'},
 *       day:         {value: null, unit: null, text: '24 hours'},
 *       year:        {value: null, unit: null, text: '365 days'},
 *       temperature: {value: 15, unit: 'C', text: '...'},   // value may be null when there is no single figure
 *       moons:       {value: 1, unit: null, text: '1'},
 *       looksLike:   {value: null, unit: null, text: '...'},
 *       missions:    {value: null, unit: null, text: '...'}
 *     },
 *     look: {                    // what space-draw.js paints
 *       base: '#1F5FAF', shade: '#0B2A5A',
 *       features: [ {kind: 'land'|'bands'|'craters'|'clouds'|'rings'|'glow', colour: '#4CAF6A', amount: 0.3} ]
 *       // A 'land' feature may also carry real outlines, drawn in place of random patches:
 *       //   shapes: [ {points: [lon, lat, lon, lat, ...]}, {colour: '#EEF3F8', points: [...]} ]
 *       // Longitude -180..180 (east positive), latitude -90..90, at least three points per shape.
 *       // Any feature may also carry real round features (seas, craters, storms) as spots:
 *       //   spots: [ {name: 'Tycho', lon: -11.36, lat: -43.31, diameterKm: 85, colour: '#E4E3DC'} ]
 *       // diameterKm is the size east-west; add heightKm (north-south) for a long, thin feature.
 *       // EVERY body with a solid surface must have shapes or spots at real coordinates, plus descent.lookAt.
 *       // A 'bands' feature (a world with no solid surface) may carry real, named cloud belts, drawn at their
 *       // true latitudes in place of random stripes, with any storms as spots on top:
 *       //   belts: [ {name: 'North Equatorial Belt', latTop: 18, latBottom: 7, colour: '#9C6B4A'} ]
 *       // Latitudes in degrees, north positive, latTop greater than latBottom; colour is optional.
 *       // EVERY planet with no solid surface must have named belts, plus descent.lookAt (the dials name the belt there).
 *       // A 'rings' feature may carry real, named rings, drawn to scale against the globe in place of the made-up ones:
 *       //   {kind: 'rings', colour: '#D8C7A0', amount: 0.6, tiltDeg: 26.7,
 *       //    rings: [ {name: 'B ring', innerKm: 92000, outerKm: 117580, opacity: 0.8, colour: '#E3D3AE'} ]}
 *       // innerKm and outerKm are km from the planet's centre (the globe's own radius is half facts.diameter.value).
 *       // opacity is how much light the ring blocks, 0 to 1, worked out from its published optical depth
 *       // (1 - e^-depth); null when no figure is published, and the ring is then not drawn. colour is optional.
 *       // A ring may add finer brightness steps from a published profile:  steps: [[km, opacity], ...]  (each
 *       // step runs from its km out to the next step, or to outerKm; rising km, all inside the ring).
 *       // Gaps are just the space between rings. Rings must not overlap. tiltDeg (needed with rings) is how far
 *       // the rings are tipped towards the ship: the planet's real axial tilt.
 *     },
 *     atmosphere: {
 *       summary: 'Mostly nitrogen and oxygen',
 *       layers: [                // [] for a body with no real atmosphere
 *         { name: 'Troposphere', bottomKm: 0, topKm: 12,
 *           tempBottomC: 15, tempTopC: -56,             // numbers, or null when NASA gives no figure
 *           pressureBottomBar: 1.014, pressureTopBar: 0.194,  // numbers or null
 *           windKmh: null,                               // number or null
 *           madeOf: 'Nitrogen and oxygen',
 *           note: 'Clouds and weather happen here.' }    // optional; shown on the dials
 *       ]
 *     },
 *     descent: {startKm: 700, endKm: 0, endLabel: 'Surface'},
 *       // optional: lookAt: {lon: -2, lat: 51}  the spot the dive comes down over, for a body whose land has shapes
 *       // optional, for a world with real rings: crossing: {caption: 'Crossing the ring plane, ...'}. When the dive
 *       // starts above the top of the air, inside the innermost ring, it opens with a ring-plane crossing: the
 *       // rings sweep across the sky and thin to a line as the ship passes through their plane. The caption is
 *       // shown while it happens.
 *     sources: ['https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html'],  // at least one nasa.gov page
 *     orbit: {...}               // optional: where the body is on any date, for the map (see WHERE A BODY IS NOW)
 *   }
 *
 * ===========================================================================
 * ADDING A REGION (the asteroid belt, the Kuiper belt, the heliopause, the Oort Cloud)
 * ===========================================================================
 * A region is a stretch of space, not a world: there is no globe to orbit and nothing to dive into. Each is
 * ONE file in /space/assets/regions/<id>.js that calls SpaceEngine.register({...}) with this short schema
 * (plus its <script> tag in /space/explorer/index.html):
 *
 *   {
 *     id: 'asteroid-belt',       // lowercase letters, digits and hyphens; same as the file name
 *     name: 'the asteroid belt',
 *     type: 'region',
 *     innerKm: 329000000,        // its inner edge, km from the Sun
 *     outerKm: 494000000,        // its outer edge, km from the Sun. Either edge may be null when no source gives
 *                                // it, but not both; with both, inner must be less than outer
 *     facts: [                   // the fact file: at least three rows, each {label, text}
 *       {label: 'What it is', text: '...'}
 *     ],
 *     look: {colour: '#8C857B', amount: 0.5},   // the drifting bits in the fly-through scene: their colour, and
 *                                // how many, 0 (none: only the stars and the far-off Sun) to 1. Keep it sparse.
 *     sources: ['https://science.nasa.gov/solar-system/asteroids/facts/']   // at least one nasa.gov page
 *   }
 *
 * A region takes its place on the route by its inner edge (its outer edge if the inner is null). It has no
 * position "today", so every distance to or from it is measured to its NEARER EDGE (distanceKind says
 * 'edge' or 'from-edge'), and on the map it is a shaded ring. Regions are kept apart from the bodies:
 * all() lists only bodies, regions() only regions; get(), route(), neighbours() and destinations() know both.
 *
 * ===========================================================================
 * ADDING A DEEP-SPACE STOP (the stars, and everything beyond the Oort Cloud)
 * ===========================================================================
 * A deep-space stop is something you fly up to and look at: a star, a planet round another star, a nebula,
 * the remains of a supernova, a black hole, a galaxy, or the edge of what we can see. There is no dive and no
 * printable pack. Each is ONE file in /space/assets/deep/<id>.js that calls SpaceEngine.register({...}) with
 * this schema (plus its <script> tag in /space/explorer/index.html):
 *
 *   {
 *     id: 'proxima-centauri',    // lowercase letters, digits and hyphens; same as the file name
 *     name: 'Proxima Centauri',
 *     type: 'deep-space',
 *     kind: 'star',              // 'star', 'planet', 'nebula', 'supernova', 'black-hole', 'galaxy' or 'edge'
 *     distanceLy: 4.2,           // light-years from the Sun, from a page in sources; null if there is no figure
 *     lightTravelYears: 13.5e9,  // optional: how long ago its light set out. ONLY for a stop so far away that
 *                                // the stretching of space leaves no simple distance (then distanceLy is null)
 *     sky: {raDeg: 217.4, decDeg: -62.7},   // where it is in the sky (from SIMBAD); null only for kind 'edge'
 *     parent: null,              // a planet whose star is also a stop: that star's id, and then
 *     orbitKm: null,             //   its average distance from that star in km. Otherwise parent is null
 *     facts: [                   // the fact file: at least three rows, each {label, text}
 *       {label: 'What it is', text: '...'}
 *     ],
 *     look: {                    // what the scene draws: see deep() in space-draw.js for each kind's fields
 *       picture: 'impression',   // 'impression' (an artist's impression), or 'from-image' (shape and colours
 *       pictureCredit: null,     //   taken from a named telescope picture in sources: then give the credit)
 *       colour: '#E8704A', size: 0.1
 *     },
 *     sources: ['https://science.nasa.gov/...']   // at least one nasa.gov page
 *   }
 *
 * Deep-space stops follow the Oort Cloud on the route, nearest first (by lightYears(stop): its distance, or
 * its light-travel time); the edge of what we can see is always last. They are kept apart from the bodies and
 * the regions: deepStops() lists them, and get(), route(), neighbours() and destinations() know all three.
 * Distances to and between them are in light-years: see distanceLy() and distanceKind().
 *
 * ===========================================================================
 * WHERE A BODY IS NOW (the map)
 * ===========================================================================
 * A body is drawn on the map, and gets a real "distance today", only if its file has an orbit.
 * No orbit means it is left off the map: it is never put at a guessed place.
 *
 * The Sun, a planet or a dwarf planet (parent null). Each figure is [value at the epoch, change per
 * Julian century], in the J2000 ecliptic frame, exactly as in Table 1 of
 * https://ssd.jpl.nasa.gov/planets/approx_pos.html (Earth uses the "EM Bary" row):
 *   orbit: { epochJd: 2451545.0,
 *            aAu: [1.00000261, 0.00000562], e: [0.01671123, -0.00004392], incDeg: [-0.00001531, -0.01294668],
 *            meanLongDeg: [100.46457166, 35999.37244981], periLongDeg: [102.93768193, 0.32327364],
 *            nodeLongDeg: [0, 0] }
 * The Sun has no orbit: it is the centre of the map.
 *
 * A moon (parent set) goes round its planet in a circle of radius orbitKm, at a steady rate:
 *   orbit: { epochJd: 2461385.5,     // the date the angle is for (a Julian day)
 *            angleDeg: 123.4,        // where it is on that date, measured round the orbit from the point where
 *                                    // the orbit climbs through the plane of the planets (the ecliptic)
 *            degPerDay: 1128.8,      // how fast it goes round
 *            poleRaDeg: 317.7, poleDecDeg: 52.9 }   // which way the orbit is tipped (its north pole on the sky);
 *                                    // both null means the orbit lies flat in the ecliptic, and the angle is
 *                                    // then measured from the March equinox
 * A moon on a stretched orbit may add  e: 0.0554, periDeg: 83.2, periDegPerDay: 0.1114  (how stretched, where
 * its closest point is on the epoch date, and how fast that point creeps round).
 * A moon whose orbit is tipped to the steady plane it circles in, and swings slowly round it (Miranda), may add
 *   swing: { tiltDeg: 4.4, nodeDeg: 12.3, nodeDegPerDay: -0.0554 }
 * The pole is then the pole of the steady plane; the orbit is tipped tiltDeg to it, crossing it at nodeDeg (measured
 * round the steady plane as angleDeg is, on the epoch date), and that crossing point creeps round at nodeDegPerDay.
 * angleDeg is then measured round the tipped orbit from the crossing point.
 * tools/space/make-moon-orbits.js works out angleDeg and degPerDay from JPL Horizons positions.
 *
 * RULE: every number a visitor sees comes from a body file, and every number in
 * a body file comes from a page listed in its sources. No figure? Use null.
 *
 * ===========================================================================
 * PUBLIC API
 * ===========================================================================
 *   SpaceEngine.validate(body)            -> array of problems ([] when valid)
 *   SpaceEngine.register(body)            -> true, or false (with a console warning)
 *   SpaceEngine.get(id) / all() / reset()   (all() is the bodies; get() finds a body or a region)
 *   SpaceEngine.regions() / isRegion(x)   -> the registered regions; whether x is one
 *   SpaceEngine.deepStops() / isDeep(x)   -> the registered deep-space stops; whether x is one
 *   SpaceEngine.lightYears(stop)          -> a deep-space stop's place on the route: its distance in light-years,
 *                                            or the years its light took; null if neither is known
 *   SpaceEngine.distanceLy(idA, idB)      -> light-years between the two when either is a deep-space stop (or NaN)
 *   SpaceEngine.route()                   -> ids of the Sun, planets and regions, nearest the Sun first
 *   SpaceEngine.neighbours(id)            -> {sunward, outward, moons, parent}
 *   SpaceEngine.distanceKm(idA, idB)      -> km between the two (see distanceKind)
 *   SpaceEngine.distanceKind(idA, idB)    -> 'average' (moon and its planet), 'orbit-gap', or for a region
 *                                            'edge' (flying to it) / 'from-edge' (flying from it to a world)
 *   SpaceEngine.travelSeconds(km, kmh)    -> seconds
 *   SpaceEngine.formatDuration(seconds)   -> '3 days 2 hours'
 *   SpaceEngine.journeySeconds(km)        -> how long the trip lasts on screen, 4 to 9 seconds
 *   SpaceEngine.journeySunKm(a, b, jd, f) -> km from the Sun a fraction f of the way from a to b
 *   SpaceEngine.journeyEvents(a, b, jd)   -> [{at, kind: 'orbit' | 'belt', id}] the orbits and belt the trip crosses
 *   SpaceEngine.descentReadout(body, km)  -> readings for the dials at that altitude
 *   SpaceEngine.mappedOutlines(body, feature) -> a feature's shapes and spots as outlines to draw
 *   SpaceEngine.beltAt(body, latitude)    -> the named cloud belt at that latitude, or null
 *   SpaceEngine.julianDay(ms)             -> the Julian day for a JavaScript time in milliseconds
 *   SpaceEngine.offsetKm(id, jd)          -> {x, y, z} km from its parent (the Sun for a planet), or null
 *   SpaceEngine.positionKm(id, jd)        -> {x, y, z} km from the Sun, or null when there is no orbit
 *   SpaceEngine.orbitPathKm(id, jd, n)    -> the orbit as n points [x, y, x, y, ...] km from its parent, or null
 *   SpaceEngine.distanceTodayKm(a, b, jd) -> straight-line km between the two on that day (NaN if unknown)
 *   SpaceEngine.destinations(fromId)      -> every other body: planets nearest the Sun first, each followed by its moons
 *   SpaceEngine.SPEEDS, SpaceEngine.C_KMH, SpaceEngine.AU_KM
 *   x points at the March equinox, y is a quarter-turn on in the direction the planets travel, z is north.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); }
  else { root.SpaceEngine = factory(); }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var C_KMH = 299792.458 * 3600;
  /* The km in one light-year. NASA ("What is a light-year?", https://science.nasa.gov/exoplanets/what-is-a-light-year/):
     "Light-year is the distance light travels in one year", which it gives as 9.46 trillion kilometres. It is
     worked out here from the speed of light and a year of 365.25 days (9.4607 trillion km), so that a trip
     of N light-years at light speed takes exactly N years. */
  var LY_KM = C_KMH * 24 * 365.25;

  var SPEEDS = [
    { id: 'apollo', label: 'Apollo 10 (fastest crewed flight)', kmh: 39937,
      source: 'https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_10a_Summary.htm' },
    { id: 'voyager', label: 'Voyager 1', kmh: 61200,
      source: 'https://science.nasa.gov/mission/voyager/voyager-1/' },
    { id: 'parker', label: 'Parker Solar Probe (fastest spacecraft)', kmh: 692000,
      source: 'https://blogs.nasa.gov/parkersolarprobe' },
    { id: 'c1', label: '1% of light speed', kmh: C_KMH * 0.01, source: null },
    { id: 'c10', label: '10% of light speed', kmh: C_KMH * 0.1, source: null },
    { id: 'c50', label: '50% of light speed', kmh: C_KMH * 0.5, source: null },
    { id: 'c99', label: '99% of light speed', kmh: C_KMH * 0.99, source: null },
    { id: 'c100', label: 'Light speed', kmh: C_KMH, source: null }
  ];

  var TYPES = ['star', 'planet', 'dwarf-planet', 'moon'];
  var FACT_KEYS = ['diameter', 'gravity', 'day', 'year', 'temperature', 'moons', 'looksLike', 'missions'];
  var FEATURE_KINDS = ['land', 'bands', 'craters', 'clouds', 'rings', 'glow'];

  var bodies = {};
  var regionList = {};
  var deepList = {};
  var DEEP_KINDS = ['star', 'planet', 'nebula', 'supernova', 'black-hole', 'galaxy', 'edge'];

  function isRegion(b) { return !!b && b.type === 'region'; }
  function isDeep(b) { return !!b && b.type === 'deep-space'; }

  function isNum(v) { return typeof v === 'number' && isFinite(v); }
  function isStr(v) { return typeof v === 'string' && v.length > 0; }
  function numOrNull(v) { return v === null || isNum(v); }
  function isObj(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }

  function nasaUrl(u) {
    var m = /^https:\/\/([^\/]+)\//.exec(String(u) + '/');
    return !!m && /(^|\.)nasa\.gov$/.test(m[1]);
  }

  /* Real outlines for a feature: each shape is a closed outline as a flat list of longitude, latitude pairs. */
  function shapesOk(shapes) {
    if (!Array.isArray(shapes)) { return false; }
    return shapes.every(function (sh) {
      if (!isObj(sh) || !Array.isArray(sh.points) || sh.points.length < 6 || sh.points.length % 2) { return false; }
      if (!(sh.colour === undefined || isStr(sh.colour))) { return false; }
      for (var k = 0; k < sh.points.length; k += 2) {
        if (!isNum(sh.points[k]) || !isNum(sh.points[k + 1]) ||
            Math.abs(sh.points[k]) > 180 || Math.abs(sh.points[k + 1]) > 90) { return false; }
      }
      return true;
    });
  }

  /* Real round (or oval) features for a feature: seas, craters, storms. Positions in degrees, sizes in km. */
  function spotsOk(spots) {
    if (!Array.isArray(spots)) { return false; }
    return spots.every(function (sp) {
      return isObj(sp) && isNum(sp.lon) && isNum(sp.lat) && Math.abs(sp.lon) <= 180 && Math.abs(sp.lat) <= 90 &&
        isNum(sp.diameterKm) && sp.diameterKm > 0 &&
        (sp.heightKm === undefined || (isNum(sp.heightKm) && sp.heightKm > 0)) &&
        (sp.colour === undefined || isStr(sp.colour)) && (sp.name === undefined || isStr(sp.name));
    });
  }

  /* Real cloud belts for a 'bands' feature: named stripes between two latitudes (degrees, north positive). */
  function beltsOk(belts) {
    if (!Array.isArray(belts) || !belts.length) { return false; }
    return belts.every(function (bt) {
      return isObj(bt) && isStr(bt.name) && isNum(bt.latTop) && isNum(bt.latBottom) &&
        Math.abs(bt.latTop) <= 90 && Math.abs(bt.latBottom) <= 90 && bt.latTop > bt.latBottom &&
        (bt.colour === undefined || isStr(bt.colour));
    });
  }

  /* Real rings for a 'rings' feature: named rings between two distances from the planet's centre, in km. */
  function ringsOk(rings) {
    if (!Array.isArray(rings) || !rings.length) { return false; }
    var ok = rings.every(function (rg) {
      if (!isObj(rg) || !isStr(rg.name) || !isNum(rg.innerKm) || !isNum(rg.outerKm) || rg.innerKm <= 0 ||
          rg.innerKm >= rg.outerKm || !(rg.opacity === null || (isNum(rg.opacity) && rg.opacity >= 0 && rg.opacity <= 1)) ||
          !(rg.colour === undefined || isStr(rg.colour))) { return false; }
      if (rg.steps === undefined) { return true; }
      if (!Array.isArray(rg.steps) || !rg.steps.length) { return false; }
      for (var k = 0; k < rg.steps.length; k++) {
        var st = rg.steps[k];
        if (!Array.isArray(st) || st.length !== 2 || !isNum(st[0]) || !isNum(st[1]) || st[1] < 0 || st[1] > 1 ||
            st[0] < rg.innerKm || st[0] >= rg.outerKm || (k > 0 && st[0] <= rg.steps[k - 1][0])) { return false; }
      }
      return true;
    });
    if (!ok) { return false; }
    var sorted = rings.slice().sort(function (a, b) { return a.innerKm - b.innerKm; });
    for (var i = 1; i < sorted.length; i++) { if (sorted[i].innerKm < sorted[i - 1].outerKm) { return false; } }
    return true;
  }

  /* The named belt at a latitude (the first that covers it), or null: no belts, or a gap between them. */
  function beltAt(body, lat) {
    var found = null;
    body.look.features.forEach(function (ft) {
      if (ft.kind !== 'bands' || !Array.isArray(ft.belts)) { return; }
      ft.belts.forEach(function (bt) {
        if (!found && lat <= bt.latTop && lat >= bt.latBottom) { found = bt; }
      });
    });
    return found;
  }

  /* The outline of a spot on a globe, as a flat list of longitude, latitude pairs (degrees), starting due
     north of the centre and going clockwise. halfWidthDeg is its reach east-west, halfHeightDeg north-south. */
  function spotOutline(lon, lat, halfWidthDeg, halfHeightDeg, n) {
    var RAD = Math.PI / 180, out = [], lat0 = lat * RAD;
    for (var i = 0; i < n; i++) {
      var th = i / n * Math.PI * 2;
      var e = Math.sin(th) / halfWidthDeg, nn = Math.cos(th) / halfHeightDeg;
      var rho = 1 / Math.sqrt(e * e + nn * nn) * RAD;
      var la = Math.asin(Math.sin(lat0) * Math.cos(rho) + Math.cos(lat0) * Math.sin(rho) * Math.cos(th));
      var lo = lon + Math.atan2(Math.sin(th) * Math.sin(rho) * Math.cos(lat0), Math.cos(rho) - Math.sin(lat0) * Math.sin(la)) / RAD;
      while (lo > 180) { lo -= 360; }
      while (lo <= -180) { lo += 360; }
      out.push(lo, la / RAD);
    }
    return out;
  }

  /* Everything in a feature that sits at a real place, as outlines ready to draw:
     [{points: [lon, lat, ...], colour: string or undefined}]. Shapes first, then spots. [] if it has neither. */
  function mappedOutlines(body, ft) {
    var out = [], across = body.facts.diameter.value;
    (ft.shapes || []).forEach(function (sh) { out.push({ points: sh.points, colour: sh.colour }); });
    if (isNum(across) && across > 0) {
      (ft.spots || []).forEach(function (sp) {
        var half = sp.diameterKm / across * 180 / Math.PI;
        var halfN = (sp.heightKm === undefined ? sp.diameterKm : sp.heightKm) / across * 180 / Math.PI;
        out.push({ points: spotOutline(sp.lon, sp.lat, half, halfN, 28), colour: sp.colour });
      });
    }
    return out;
  }

  /* ---------- where a body is on a given day ---------- */

  var AU_KM = 149597870.7;
  var OBLIQUITY_DEG = 23.43928;   /* tilt of Earth's equator to the ecliptic (JPL approx_pos page) */
  var RAD = Math.PI / 180;
  var PLANET_KEYS = ['aAu', 'e', 'incDeg', 'meanLongDeg', 'periLongDeg', 'nodeLongDeg'];

  function pairOk(v) { return Array.isArray(v) && v.length === 2 && isNum(v[0]) && isNum(v[1]); }

  function orbitOk(b) {
    var o = b.orbit;
    if (!isObj(o) || !isNum(o.epochJd)) { return false; }
    if (b.parent === null) {
      return PLANET_KEYS.every(function (k) { return pairOk(o[k]); }) &&
        o.aAu[0] > 0 && o.e[0] >= 0 && o.e[0] < 1;
    }
    var flat = o.poleRaDeg === null && o.poleDecDeg === null;
    if (!isNum(o.angleDeg) || !isNum(o.degPerDay) || o.degPerDay === 0) { return false; }
    if (!flat && !(isNum(o.poleRaDeg) && isNum(o.poleDecDeg) && Math.abs(o.poleDecDeg) <= 90)) { return false; }
    if (o.e !== undefined && !(isNum(o.e) && o.e >= 0 && o.e < 1 && isNum(o.periDeg) && isNum(o.periDegPerDay))) { return false; }
    if (o.swing !== undefined && !(isObj(o.swing) && isNum(o.swing.tiltDeg) && o.swing.tiltDeg >= 0 && o.swing.tiltDeg <= 90 &&
        isNum(o.swing.nodeDeg) && isNum(o.swing.nodeDegPerDay))) { return false; }
    return true;
  }

  /* Milliseconds since 1970 (Date.now()) to a Julian day. The 69.184 seconds turn clock time into the steady
     time the orbit figures use; Phobos moves almost a degree in that time. */
  function julianDay(ms) { return (ms + 69184) / 86400000 + 2440587.5; }

  /* Kepler's equation: the angle E (radians) for mean anomaly M (radians) and eccentricity e. */
  function kepler(M, e) {
    M = Math.atan2(Math.sin(M), Math.cos(M));
    var E = M + e * Math.sin(M), i, d;
    for (i = 0; i < 12; i++) {
      d = (M - (E - e * Math.sin(E))) / (1 - e * Math.cos(E));
      E += d;
      if (Math.abs(d) < 1e-10) { break; }
    }
    return E;
  }

  /* A planet's elements on a day. With atMeanAnomaly set (radians) the body is put at that point of the same
     orbit instead, which is how the orbit's outline is traced. */
  function planetPoint(o, jd, atMeanAnomaly) {
    var T = (jd - o.epochJd) / 36525;
    function at(k) { return o[k][0] + o[k][1] * T; }
    var a = at('aAu') * AU_KM, e = Math.max(0, Math.min(0.99, at('e')));
    var inc = at('incDeg') * RAD, node = at('nodeLongDeg') * RAD, peri = at('periLongDeg') * RAD;
    var w = peri - node;
    var M = atMeanAnomaly === undefined ? (at('meanLongDeg') * RAD - peri) : atMeanAnomaly;
    var E = kepler(M, e);
    var xp = a * (Math.cos(E) - e), yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
    var cw = Math.cos(w), sw = Math.sin(w), cn = Math.cos(node), sn = Math.sin(node), ci = Math.cos(inc), si = Math.sin(inc);
    return {
      x: (cw * cn - sw * sn * ci) * xp + (-sw * cn - cw * sn * ci) * yp,
      y: (cw * sn + sw * cn * ci) * xp + (-sw * sn + cw * cn * ci) * yp,
      z: (sw * si) * xp + (cw * si) * yp
    };
  }

  /* The two directions that span a moon's orbit plane, in ecliptic coordinates: e1 points at the place where
     the orbit climbs through the ecliptic, e2 is a quarter-turn on in the direction the moon travels. */
  function moonPlane(o, days) {
    var pl = steadyPlane(o);
    if (!o.swing) { return pl; }
    /* an orbit tipped to the steady plane: e1 becomes the point where it crosses that plane (which creeps round),
       e2 a quarter-turn on round the tipped orbit */
    var a = pl.e1, b = pl.e2, pole = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    var node = (o.swing.nodeDeg + o.swing.nodeDegPerDay * (days || 0)) * RAD, tilt = o.swing.tiltDeg * RAD;
    var cn = Math.cos(node), sn = Math.sin(node), ct = Math.cos(tilt), st = Math.sin(tilt), e1 = [], e2 = [], i;
    for (i = 0; i < 3; i++) {
      e1.push(cn * a[i] + sn * b[i]);
      e2.push(ct * (cn * b[i] - sn * a[i]) + st * pole[i]);
    }
    return { e1: e1, e2: e2 };
  }
  function steadyPlane(o) {
    if (o.poleRaDeg === null) { return { e1: [1, 0, 0], e2: [0, 1, 0] }; }
    var ra = o.poleRaDeg * RAD, dec = o.poleDecDeg * RAD, ob = OBLIQUITY_DEG * RAD;
    var qx = Math.cos(dec) * Math.cos(ra), qy = Math.cos(dec) * Math.sin(ra), qz = Math.sin(dec);
    /* equator of J2000 to ecliptic of J2000 */
    var px = qx, py = qy * Math.cos(ob) + qz * Math.sin(ob), pz = -qy * Math.sin(ob) + qz * Math.cos(ob);
    var len = Math.sqrt(px * px + py * py);
    if (len < 1e-9) { return { e1: [1, 0, 0], e2: [0, pz < 0 ? -1 : 1, 0] }; }
    var e1 = [-py / len, px / len, 0];                       /* z-axis cross pole */
    var e2 = [py * e1[2] - pz * e1[1], pz * e1[0] - px * e1[2], px * e1[1] - py * e1[0]];   /* pole cross e1 */
    return { e1: e1, e2: e2 };
  }

  /* A moon on a day; with atAngleDeg set it is put at that angle round the same orbit (to trace the outline). */
  function moonPoint(b, jd, atAngleDeg) {
    var o = b.orbit, days = jd - o.epochJd, pl = moonPlane(o, days);
    var u = (atAngleDeg === undefined ? o.angleDeg + o.degPerDay * days : atAngleDeg) * RAD, r = b.orbitKm;
    if (o.e !== undefined) {
      var peri = (o.periDeg + o.periDegPerDay * days) * RAD;
      var E = kepler(u - peri, o.e);
      u = peri + 2 * Math.atan2(Math.sqrt(1 + o.e) * Math.sin(E / 2), Math.sqrt(1 - o.e) * Math.cos(E / 2));
      r = b.orbitKm * (1 - o.e * Math.cos(E));
    }
    var c = r * Math.cos(u), s = r * Math.sin(u);
    return { x: c * pl.e1[0] + s * pl.e2[0], y: c * pl.e1[1] + s * pl.e2[1], z: c * pl.e1[2] + s * pl.e2[2] };
  }

  function offsetKm(id, jd) {
    var b = get(id);
    if (!b || !isNum(jd)) { return null; }
    if (b.type === 'star' && b.parent === null && b.sunDistanceKm === 0) { return { x: 0, y: 0, z: 0 }; }
    if (!b.orbit) { return null; }
    return b.parent === null ? planetPoint(b.orbit, jd) : moonPoint(b, jd);
  }

  function positionKm(id, jd) {
    var b = get(id), off = offsetKm(id, jd), seen = 0;
    while (b && off && b.parent !== null && seen++ < 5) {
      var up = offsetKm(b.parent, jd);
      if (!up) { return null; }
      off = { x: off.x + up.x, y: off.y + up.y, z: off.z + up.z };
      b = get(b.parent);
    }
    return (b && off) ? off : null;
  }

  function orbitPathKm(id, jd, n) {
    var b = get(id), out = [], i, pt;
    if (!b || !b.orbit || !isNum(jd)) { return null; }
    n = Math.max(8, Math.round(n) || 96);
    for (i = 0; i < n; i++) {
      pt = b.parent === null ? planetPoint(b.orbit, jd, i / n * Math.PI * 2) : moonPoint(b, jd, i / n * 360);
      out.push(pt.x, pt.y);
    }
    return out;
  }

  function distanceTodayKm(idA, idB, jd) {
    var a = positionKm(idA, jd), b = positionKm(idB, jd);
    if (!a || !b) { return NaN; }
    var dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  /* Everywhere you can fly to from a body: the Sun and planets nearest the Sun first, each followed by its moons.
     A moon whose planet is not loaded is left out, as it has no place on the route. */
  function destinations(fromId) {
    var out = [];
    route().forEach(function (id) {
      out.push(id);
      neighbours(id).moons.forEach(function (m) { out.push(m); });
    });
    /* a planet whose star's file is missing has no place on the route: it is still listed, at the very end */
    deepStops().forEach(function (s) { if (hasStar(s) && !isDeep(get(s.parent))) { out.push(s.id); } });
    return out.filter(function (id) { return id !== fromId; });
  }

  function sortedLayers(body) {
    return body.atmosphere.layers.slice().sort(function (a, b) { return a.bottomKm - b.bottomKm; });
  }

  function validate(b) {
    var p = [], i;
    if (!isObj(b)) { return ['body is not an object']; }
    if (b.type === 'region') { return validateRegion(b); }
    if (b.type === 'deep-space') { return validateDeep(b); }
    if (!isStr(b.id) || !/^[a-z0-9-]+$/.test(b.id)) { p.push('id must be lowercase letters, digits and hyphens'); }
    if (!isStr(b.name)) { p.push('name is missing'); }
    if (TYPES.indexOf(b.type) < 0) { p.push('type must be one of ' + TYPES.join(', ')); }
    if (b.parent === null) {
      if (!isNum(b.sunDistanceKm) || b.sunDistanceKm < 0 || b.orbitKm !== null) {
        p.push('a body with no parent needs sunDistanceKm (a number) and orbitKm null');
      }
    } else if (isStr(b.parent)) {
      if (!isNum(b.orbitKm) || b.orbitKm <= 0 || b.sunDistanceKm !== null) {
        p.push('a body with a parent needs orbitKm (a number) and sunDistanceKm null');
      }
    } else { p.push('parent must be an id or null'); }
    if (typeof b.solidSurface !== 'boolean') { p.push('solidSurface must be true or false'); }

    if (!isObj(b.facts)) { p.push('facts is missing'); }
    else {
      for (i = 0; i < FACT_KEYS.length; i++) {
        var f = b.facts[FACT_KEYS[i]];
        if (!isObj(f) || !numOrNull(f.value) || !isStr(f.text) || !(f.unit === null || isStr(f.unit))) {
          p.push('facts.' + FACT_KEYS[i] + ' must be {value, unit, text}');
        }
      }
      var fr = b.facts.rings;
      if (fr !== undefined && (!isObj(fr) || !numOrNull(fr.value) || !isStr(fr.text) || !(fr.unit === null || isStr(fr.unit)))) {
        p.push('facts.rings must be {value, unit, text}');
      }
    }

    if (!isObj(b.look) || !isStr(b.look.base) || !isStr(b.look.shade) || !Array.isArray(b.look.features)) {
      p.push('look must have base, shade and features');
    } else {
      for (i = 0; i < b.look.features.length; i++) {
        var ft = b.look.features[i];
        if (!isObj(ft) || FEATURE_KINDS.indexOf(ft.kind) < 0 || !isStr(ft.colour) || !isNum(ft.amount)) {
          p.push('look.features[' + i + '] must be {kind, colour, amount}');
        } else if (ft.shapes !== undefined && !shapesOk(ft.shapes)) {
          p.push('look.features[' + i + '].shapes must be a list of {points: [lon, lat, lon, lat, ...]} with at least three points each');
        }
        if (isObj(ft) && ft.spots !== undefined && !spotsOk(ft.spots)) {
          p.push('look.features[' + i + '].spots must be a list of {lon, lat, diameterKm} on the globe');
        }
        if (isObj(ft) && ft.belts !== undefined && (ft.kind !== 'bands' || !beltsOk(ft.belts))) {
          p.push('look.features[' + i + '].belts must be on a bands feature, as a list of {name, latTop, latBottom} with latTop above latBottom');
        }
        if (isObj(ft) && ft.rings !== undefined && (ft.kind !== 'rings' || !ringsOk(ft.rings) ||
            !isNum(ft.tiltDeg) || ft.tiltDeg < 0 || ft.tiltDeg > 90)) {
          p.push('look.features[' + i + '].rings must be on a rings feature with tiltDeg (0 to 90), as a list of {name, innerKm, outerKm, opacity} that do not overlap, with inner less than outer, opacity 0 to 1 or null, and any steps inside their ring');
        } else if (isObj(ft) && ft.rings === undefined && ft.tiltDeg !== undefined) {
          p.push('look.features[' + i + '].tiltDeg belongs with real rings');
        }
      }
    }

    if (!isObj(b.atmosphere) || !isStr(b.atmosphere.summary) || !Array.isArray(b.atmosphere.layers)) {
      p.push('atmosphere must have summary and layers');
    } else {
      var layersOk = true;
      for (i = 0; i < b.atmosphere.layers.length; i++) {
        var l = b.atmosphere.layers[i];
        if (!isObj(l) || !isStr(l.name) || !isNum(l.bottomKm) || !isNum(l.topKm) || l.topKm <= l.bottomKm ||
            !numOrNull(l.tempBottomC) || !numOrNull(l.tempTopC) ||
            !numOrNull(l.pressureBottomBar) || !numOrNull(l.pressureTopBar) ||
            !numOrNull(l.windKmh) || !isStr(l.madeOf) ||
            !(l.note === undefined || isStr(l.note))) {
          p.push('atmosphere.layers[' + i + '] is not a valid layer');
          layersOk = false;
        }
      }
      if (layersOk) {
        var s = sortedLayers(b);
        for (i = 1; i < s.length; i++) {
          if (s[i].bottomKm < s[i - 1].topKm) { p.push('atmosphere layers overlap: ' + s[i - 1].name + ' and ' + s[i].name); break; }
        }
      }
    }

    if (!isObj(b.descent) || !isNum(b.descent.startKm) || !isNum(b.descent.endKm) || !isStr(b.descent.endLabel)) {
      p.push('descent must have startKm, endKm and endLabel');
    } else if (b.descent.startKm <= b.descent.endKm) {
      p.push('descent.startKm must be above descent.endKm');
    } else if (b.descent.lookAt !== undefined && !(isObj(b.descent.lookAt) && isNum(b.descent.lookAt.lon) &&
        isNum(b.descent.lookAt.lat) && Math.abs(b.descent.lookAt.lon) <= 180 && Math.abs(b.descent.lookAt.lat) <= 90)) {
      p.push('descent.lookAt must be {lon, lat}');
    }
    if (isObj(b.descent) && b.descent.crossing !== undefined && !(isObj(b.descent.crossing) && isStr(b.descent.crossing.caption))) {
      p.push('descent.crossing must be {caption}');
    }

    if (b.orbit !== undefined && !orbitOk(b)) {
      p.push(b.parent === null
        ? 'orbit must be {epochJd, aAu, e, incDeg, meanLongDeg, periLongDeg, nodeLongDeg}, each figure a [value, change per century] pair'
        : 'orbit must be {epochJd, angleDeg, degPerDay, poleRaDeg, poleDecDeg} (both poles numbers, or both null); swing, if given, {tiltDeg, nodeDeg, nodeDegPerDay}');
    }

    if (!Array.isArray(b.sources) || !b.sources.some(nasaUrl)) {
      p.push('sources needs at least one https nasa.gov page');
    }
    return p;
  }

  /* A region: a stretch of space with an inner and an outer edge, a fact file and a simple look. */
  function validateRegion(b) {
    var p = [], i;
    if (!isStr(b.id) || !/^[a-z0-9-]+$/.test(b.id)) { p.push('id must be lowercase letters, digits and hyphens'); }
    if (!isStr(b.name)) { p.push('name is missing'); }
    var edgeOk = function (v) { return v === null || (isNum(v) && v > 0); };
    if (!edgeOk(b.innerKm) || !edgeOk(b.outerKm) || (b.innerKm === null && b.outerKm === null)) {
      p.push('a region needs innerKm and outerKm in km from the Sun (either may be null, but not both)');
    } else if (b.innerKm !== null && b.outerKm !== null && b.innerKm >= b.outerKm) {
      p.push('innerKm must be less than outerKm');
    }
    if (!Array.isArray(b.facts) || b.facts.length < 3) { p.push('a region needs facts: at least three {label, text} rows'); }
    else {
      for (i = 0; i < b.facts.length; i++) {
        if (!isObj(b.facts[i]) || !isStr(b.facts[i].label) || !isStr(b.facts[i].text)) { p.push('facts[' + i + '] must be {label, text}'); }
      }
    }
    if (!isObj(b.look) || !isStr(b.look.colour) || !isNum(b.look.amount) || b.look.amount < 0 || b.look.amount > 1) {
      p.push('look must be {colour, amount} with amount from 0 to 1');
    }
    if (!Array.isArray(b.sources) || !b.sources.some(nasaUrl)) {
      p.push('sources needs at least one https nasa.gov page');
    }
    return p;
  }

  /* A deep-space stop: something beyond the Oort Cloud that you fly up to and look at. */
  function validateDeep(b) {
    var p = [], i;
    if (!isStr(b.id) || !/^[a-z0-9-]+$/.test(b.id)) { p.push('id must be lowercase letters, digits and hyphens'); }
    if (!isStr(b.name)) { p.push('name is missing'); }
    if (DEEP_KINDS.indexOf(b.kind) < 0) { p.push('kind must be one of ' + DEEP_KINDS.join(', ')); }
    if (!(b.distanceLy === null || (isNum(b.distanceLy) && b.distanceLy > 0))) {
      p.push('distanceLy must be light-years from the Sun (more than 0), or null when no source gives one');
    }
    if (b.lightTravelYears !== undefined && b.lightTravelYears !== null && !(isNum(b.lightTravelYears) && b.lightTravelYears > 0)) {
      p.push('lightTravelYears must be a number of years, or left out');
    }
    if (b.sky === null) {
      if (b.kind !== 'edge') { p.push('sky may be null only for kind edge'); }
    } else if (!isObj(b.sky) || !isNum(b.sky.raDeg) || b.sky.raDeg < 0 || b.sky.raDeg > 360 ||
               !isNum(b.sky.decDeg) || b.sky.decDeg < -90 || b.sky.decDeg > 90) {
      p.push('sky must be {raDeg 0 to 360, decDeg -90 to 90}');
    }
    if (b.parent === undefined) { p.push('parent must be written: null, or for a planet the id of its star'); }
    else if (b.parent !== null) {
      if (b.kind !== 'planet' || !isStr(b.parent)) { p.push('only a planet may have a parent (the id of its star)'); }
      else if (!isNum(b.orbitKm) || b.orbitKm <= 0) { p.push('a planet with a parent needs orbitKm, its average distance from its star'); }
    }
    if (!Array.isArray(b.facts) || b.facts.length < 3) { p.push('a deep-space stop needs facts: at least three {label, text} rows'); }
    else {
      for (i = 0; i < b.facts.length; i++) {
        if (!isObj(b.facts[i]) || !isStr(b.facts[i].label) || !isStr(b.facts[i].text)) { p.push('facts[' + i + '] must be {label, text}'); }
      }
    }
    if (!isObj(b.look) || (b.look.picture !== 'impression' && b.look.picture !== 'from-image')) {
      p.push('look.picture must be impression or from-image');
    } else if (b.look.picture === 'from-image' && !isStr(b.look.pictureCredit)) {
      p.push('a look drawn from a picture needs look.pictureCredit, the telescope or team that took it');
    }
    if (!Array.isArray(b.sources) || !b.sources.some(nasaUrl)) {
      p.push('sources needs at least one https nasa.gov page');
    }
    return p;
  }

  function register(b) {
    var problems = validate(b);
    if (!problems.length && (bodies[b.id] || regionList[b.id] || deepList[b.id])) { problems = ['a body with id ' + b.id + ' is already registered']; }
    if (problems.length) {
      if (typeof console !== 'undefined' && console.warn) {
        console.warn('SpaceEngine: body ' + (b && b.id ? b.id : '(no id)') + ' was not added: ' + problems.join('; '));
      }
      return false;
    }
    if (isRegion(b)) { regionList[b.id] = b; } else if (isDeep(b)) { deepList[b.id] = b; } else { bodies[b.id] = b; }
    return true;
  }

  function get(id) {
    if (Object.prototype.hasOwnProperty.call(bodies, id)) { return bodies[id]; }
    if (Object.prototype.hasOwnProperty.call(regionList, id)) { return regionList[id]; }
    return Object.prototype.hasOwnProperty.call(deepList, id) ? deepList[id] : null;
  }
  function all() { return Object.keys(bodies).map(function (k) { return bodies[k]; }); }
  function regions() { return Object.keys(regionList).map(function (k) { return regionList[k]; }); }
  function deepStops() { return Object.keys(deepList).map(function (k) { return deepList[k]; }); }
  function reset() { bodies = {}; regionList = {}; deepList = {}; }

  /* A deep-space stop's place on the route and on the ladder: its distance in light-years, or, for the few
     with no simple distance, the years its light took to get here. null if neither is known. */
  function lightYears(s) {
    if (!isDeep(s)) { return null; }
    return isNum(s.lightTravelYears) ? s.lightTravelYears : (isNum(s.distanceLy) ? s.distanceLy : null);
  }
  /* Where a number of years of light travel sits on the map's ladder, 0..1: the ladder runs from 1 year to
     100 billion years in eleven tenfold steps (fixed, so no figure is needed to draw it). null for no figure. */
  var LADDER_DECADES = 11;
  function ladderFraction(years) {
    if (typeof years !== 'number' || !isFinite(years)) { return null; }
    if (years <= 1) { return 0; }
    return Math.min(1, Math.log(years) / Math.LN10 / LADDER_DECADES);
  }
  /* A planet round another star that is visited from its star, as a moon is from its planet. */
  function hasStar(s) { return isDeep(s) && isStr(s.parent); }
  /* The deep-space stops that take a place on the route: nearest first, an unknown distance after the known
     ones, and the edge of what we can see last of all. */
  function deepRoute() {
    function rank(s) { return s.kind === 'edge' ? 2 : (lightYears(s) === null ? 1 : 0); }
    return deepStops().filter(function (s) { return !hasStar(s); }).sort(function (a, b) {
      if (rank(a) !== rank(b)) { return rank(a) - rank(b); }
      return (lightYears(a) || 0) - (lightYears(b) || 0);
    });
  }

  /* A region's known edges, km from the Sun, nearer the Sun first. */
  function edgesKm(r) { return [r.innerKm, r.outerKm].filter(isNum); }
  /* Where a top-level stop sits on the route: a body's average distance from the Sun, a region's inner edge. */
  function routeKm(b) { return isRegion(b) ? edgesKm(b)[0] : b.sunDistanceKm; }
  /* The two ends of the gap between two top-level stops, as km from the Sun: [at a, at b]. For a region it is
     the edge nearer the other stop, so a world inside a region is measured to the edge it is closer to. */
  function gapEnds(a, b) {
    var ea = isRegion(a) ? edgesKm(a) : [a.sunDistanceKm], eb = isRegion(b) ? edgesKm(b) : [b.sunDistanceKm];
    var best = [ea[0], eb[0]], i, j;
    for (i = 0; i < ea.length; i++) {
      for (j = 0; j < eb.length; j++) {
        if (Math.abs(ea[i] - eb[j]) < Math.abs(best[0] - best[1])) { best = [ea[i], eb[j]]; }
      }
    }
    return best;
  }

  function route() {
    return all().filter(function (b) { return b.parent === null; }).concat(regions())
      .sort(function (a, b) { return routeKm(a) - routeKm(b); })
      .concat(deepRoute())   /* everything beyond the Oort Cloud comes after it, in its own order */
      .map(function (b) { return b.id; });
  }

  function neighbours(id) {
    var b = get(id), out = { sunward: null, outward: null, moons: [], parent: null };
    if (!b) { return out; }
    if (hasStar(b)) { out.parent = isDeep(get(b.parent)) ? b.parent : null; return out; }
    if (!isRegion(b) && !isDeep(b) && b.parent !== null) { out.parent = get(b.parent) ? b.parent : null; return out; }
    var r = route(), i = r.indexOf(id);
    if (i > 0) { out.sunward = r[i - 1]; }
    if (i < r.length - 1) { out.outward = r[i + 1]; }
    out.moons = (isDeep(b) ? deepStops() : all()).filter(function (m) { return m.parent === id; })
      .sort(function (a, c) { return a.orbitKm - c.orbitKm; })
      .map(function (m) { return m.id; });
    return out;
  }

  /* The top-level body (Sun or planet) a body belongs to; null if its parent is not registered. */
  function anchor(b) {
    var seen = 0;
    if (isRegion(b)) { return b; }
    if (isDeep(b)) { return hasStar(b) && isDeep(get(b.parent)) ? get(b.parent) : b; }
    while (b && b.parent !== null && seen++ < 5) { b = get(b.parent); }
    return b && b.parent === null ? b : null;
  }

  /* Light-years between two stops when at least one is a deep-space stop; NaN when a figure is missing.
       a planet and its own star        its orbit, turned into light-years
       a far stop and anything in the   the far stop's distance from the Sun (nothing in the Solar System is
         Solar System                     far enough from the Sun to change the figure)
       two far stops                    the real straight-line distance, from the two distances and the angle
                                          between their places in the sky. This is our own arithmetic, so the
                                          page shows it rounded, with "about". */
  function distanceLy(idA, idB) {
    var a = get(idA), b = get(idB);
    if (!a || !b || (!isDeep(a) && !isDeep(b))) { return NaN; }
    if (idA === idB) { return 0; }
    if (isDeep(a) && isDeep(b)) {
      if (a.parent === idB) { return a.orbitKm / LY_KM; }
      if (b.parent === idA) { return b.orbitKm / LY_KM; }
      var sa = anchor(a), sb = anchor(b);
      if (sa === sb) { return Math.abs(a.orbitKm - b.orbitKm) / LY_KM; }   /* two planets of one star */
      if (!isNum(sa.distanceLy) || !isNum(sb.distanceLy) || !sa.sky || !sb.sky) { return NaN; }
      var D = Math.PI / 180;
      var cosAngle = Math.sin(sa.sky.decDeg * D) * Math.sin(sb.sky.decDeg * D) +
        Math.cos(sa.sky.decDeg * D) * Math.cos(sb.sky.decDeg * D) * Math.cos((sa.sky.raDeg - sb.sky.raDeg) * D);
      var sq = sa.distanceLy * sa.distanceLy + sb.distanceLy * sb.distanceLy - 2 * sa.distanceLy * sb.distanceLy * cosAngle;
      return Math.sqrt(Math.max(0, sq));
    }
    var far = anchor(isDeep(a) ? a : b);
    return isNum(far.distanceLy) ? far.distanceLy : NaN;
  }

  function distanceKm(idA, idB) {
    var a = get(idA), b = get(idB);
    if (!a || !b) { return NaN; }
    if (idA === idB) { return 0; }
    if (isDeep(a) || isDeep(b)) {
      if (isDeep(a) && a.parent === idB) { return a.orbitKm; }
      if (isDeep(b) && b.parent === idA) { return b.orbitKm; }
      return distanceLy(idA, idB) * LY_KM;
    }
    if (a.parent === idB) { return a.orbitKm; }
    if (b.parent === idA) { return b.orbitKm; }
    var ra = anchor(a), rb = anchor(b);
    if (!ra || !rb) { return NaN; }
    if (isRegion(ra) || isRegion(rb)) { var g = gapEnds(ra, rb); return Math.abs(g[0] - g[1]); }  /* to a region's nearer edge */
    if (ra === rb) { return Math.abs(a.orbitKm - b.orbitKm); }  /* two moons of one planet */
    return Math.abs(ra.sunDistanceKm - rb.sunDistanceKm);
  }

  function travelSeconds(km, kmh) { return km / kmh * 3600; }

  /* ---------- the journey between two worlds ---------- */
  /* How long the trip lasts on screen: 4 seconds for the shortest hops, 9 for the longest.
     (The real journey time is on the dials; this is only how long the visitor watches.) */
  function journeySeconds(km) {
    if (!isNum(km) || km <= 0) { return 4; }
    var k = Math.log(km / 1e5) / Math.LN10 / 4;
    return 4 + 5 * (k < 0 ? 0 : k > 1 ? 1 : k);
  }

  /* The two ends of a trip as Sun-centred points. With a date and both positions known, the real places
     on that day; otherwise only the two average distances from the Sun. A moon stands in for its planet. */
  function journeyEnds(fromId, toId, jd) {
    var a = anchor(get(fromId)), b = anchor(get(toId));
    if (!a || !b) { return null; }
    var pa = isNum(jd) ? positionKm(a.id, jd) : null, pb = isNum(jd) ? positionKm(b.id, jd) : null;
    if (a.id === 'sun' || a.sunDistanceKm === 0) { pa = pa || { x: 0, y: 0, z: 0 }; }
    if (b.id === 'sun' || b.sunDistanceKm === 0) { pb = pb || { x: 0, y: 0, z: 0 }; }
    var g = gapEnds(a, b);   /* for two bodies these are just their average distances from the Sun */
    return { a: a, b: b, ra: g[0], rb: g[1], pa: isNum(jd) && pa && pb ? pa : null, pb: isNum(jd) && pa && pb ? pb : null };
  }

  /* How far the ship is from the Sun, in km, a fraction f (0..1) of the way along the trip. */
  function journeySunKm(fromId, toId, jd, f) {
    var ends = journeyEnds(fromId, toId, jd);
    if (!ends) { return NaN; }
    f = f < 0 ? 0 : f > 1 ? 1 : (isNum(f) ? f : 0);
    if (isDeep(ends.a) || isDeep(ends.b)) {
      /* out among the stars the Sun is only a point of light: all the scene needs is a distance that is
         never NaN and grows on the way out. A stop with no simple distance counts as its light-travel years. */
      var endKm = function (x) { return isDeep(x) ? (lightYears(x) || 1) * LY_KM : (isRegion(x) ? edgesKm(x)[0] : x.sunDistanceKm); };
      return endKm(ends.a) + (endKm(ends.b) - endKm(ends.a)) * f;
    }
    if (ends.pa) {
      var x = ends.pa.x + (ends.pb.x - ends.pa.x) * f, y = ends.pa.y + (ends.pb.y - ends.pa.y) * f,
          z = ends.pa.z + (ends.pb.z - ends.pa.z) * f;
      return Math.sqrt(x * x + y * y + z * z);
    }
    return ends.ra + (ends.rb - ends.ra) * f;
  }

  /* What the trip passes: every time the ship crosses another planet's orbit, and the asteroid belt
     (marked by Ceres, which is in it). Each is {at: 0..1, kind: 'orbit' | 'belt', id}, in the order met. */
  function journeyEvents(fromId, toId, jd) {
    var ends = journeyEnds(fromId, toId, jd), out = [], N = 200;
    if (!ends || ends.a === ends.b) { return out; }
    if (isDeep(ends.a) || isDeep(ends.b)) { return out; }   /* a trip to the stars names no orbits on the way */
    var others = all().filter(function (b) {
      return b.parent === null && b.sunDistanceKm > 0 && b !== ends.a && b !== ends.b;
    });
    var prev = journeySunKm(fromId, toId, jd, 0);
    for (var i = 1; i <= N; i++) {
      var cur = journeySunKm(fromId, toId, jd, i / N);
      for (var j = 0; j < others.length; j++) {
        var r = others[j].sunDistanceKm;
        if ((prev > r) !== (cur > r)) {
          out.push({ at: (i - 1 + (r - prev) / (cur - prev)) / N, kind: others[j].id === 'ceres' ? 'belt' : 'orbit', id: others[j].id });
        }
      }
      prev = cur;
    }
    out.sort(function (p, q) { return p.at - q.at; });
    return out;
  }

  var UNITS = [
    ['year', 365.25 * 86400], ['day', 86400], ['hour', 3600], ['minute', 60], ['second', 1]
  ];
  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }

  function formatDuration(seconds) {
    if (!isNum(seconds) || seconds < 0) { return ''; }
    if (seconds < 59.95) {
      var t = Math.round(seconds * 10) / 10;
      return (t === Math.round(t) ? String(t) : t.toFixed(1)) + (t === 1 ? ' second' : ' seconds');
    }
    /* from ten thousand years up, the exact count means nothing: two significant figures, in words */
    var years = seconds / UNITS[0][1];
    if (years >= 10000) {
      var two = parseFloat(years.toPrecision(2));
      if (two >= 1e9) { return 'about ' + parseFloat((two / 1e9).toPrecision(2)) + ' billion years'; }
      if (two >= 1e6) { return 'about ' + parseFloat((two / 1e6).toPrecision(2)) + ' million years'; }
      return 'about ' + two.toLocaleString('en-GB') + ' years';
    }
    var total = Math.round(seconds), i = 0;
    while (total < UNITS[i][1]) { i++; }
    if (i === UNITS.length - 1) { return plural(total, 'second'); }
    var big = Math.floor(total / UNITS[i][1]);
    var small = Math.round((total - big * UNITS[i][1]) / UNITS[i + 1][1]);
    if (small * UNITS[i + 1][1] >= UNITS[i][1]) { big += 1; small = 0; }
    /* rounding can fill the unit: 23 hours 60 minutes is 1 day, not 24 hours */
    if (small === 0 && i > 0 && big * UNITS[i][1] >= UNITS[i - 1][1]) { return formatDuration(big * UNITS[i][1]); }
    if (big >= 1000) { return big.toLocaleString('en-GB') + ' ' + UNITS[i][0] + 's'; }
    return plural(big, UNITS[i][0]) + (small ? ' ' + plural(small, UNITS[i + 1][0]) : '');
  }

  /* What distanceKm(a, b) means for this pair:
       'average'    a moon and its own planet: the true average distance between them
       'orbit-gap'  anything else: the gap between the two orbits, which is about as close as the two
                    worlds ever get. Planets drift far further apart than this, so never call it an average.
       'edge'       flying to a region: the gap to its nearer edge (a region has no place "today")
       'from-edge'  flying from a region to a world: the gap from the region's nearer edge
     and when either is a deep-space stop (see distanceLy):
       'from-sun'       a far stop and anything in the Solar System: the far stop's distance from the Sun
       'between-stops'  two far stops: the straight line between them, worked out by us
       'not-simple'     no figure (NaN) because the stop's light has crossed stretching space (it has lightTravelYears)
       'not-known'      no figure (NaN) because no source gives one */
  function distanceKind(idA, idB) {
    var a = get(idA), b = get(idB);
    if (a && b && (isDeep(a) || isDeep(b))) {
      if (a.parent === idB || b.parent === idA) { return 'average'; }
      if (isNaN(distanceLy(idA, idB))) {
        /* why there is no figure: the light has crossed stretching space, or simply nobody has one */
        var fa = isDeep(a) ? anchor(a) : null, fb = isDeep(b) ? anchor(b) : null;
        return ((fa && isNum(fa.lightTravelYears)) || (fb && isNum(fb.lightTravelYears))) ? 'not-simple' : 'not-known';
      }
      return isDeep(a) && isDeep(b) ? 'between-stops' : 'from-sun';
    }
    if (a && b && isRegion(b)) { return 'edge'; }
    if (a && b && isRegion(a)) { return 'from-edge'; }
    return (a && b && (a.parent === idB || b.parent === idA)) ? 'average' : 'orbit-gap';
  }

  /* Readings for the dials at one altitude. Numbers are null when the body file has no figure. */
  function descentReadout(body, altitudeKm) {
    var out = { layer: null, tempC: null, pressureBar: null, windKmh: null, madeOf: null, note: null,
                belt: null, airless: false, aboveAtmosphere: false, altitudeKm: 0 };
    var alt = Math.max(body.descent.endKm, Math.min(body.descent.startKm, altitudeKm));
    out.altitudeKm = alt;
    var layers = sortedLayers(body);
    if (!layers.length) {
      out.airless = true;
      out.tempC = body.facts.temperature.value;
      return out;
    }
    if (alt >= layers[layers.length - 1].topKm) { out.aboveAtmosphere = true; return out; }
    for (var i = 0; i < layers.length; i++) {
      var l = layers[i];
      /* the lowest layer also covers anything beneath it, e.g. a descent that ends below its floor */
      if ((alt >= l.bottomKm || i === 0) && alt < l.topKm) {
        var f = Math.max(0, (alt - l.bottomKm) / (l.topKm - l.bottomKm));
        out.layer = l.name;
        out.madeOf = l.madeOf;
        out.note = l.note || null;
        /* a world with real cloud belts: name the belt the dive is falling through, on the same dial as the note */
        var belt = body.descent.lookAt ? beltAt(body, body.descent.lookAt.lat) : null;
        if (belt) {
          out.belt = belt.name;
          out.note = (out.note ? out.note + ' ' : '') + 'You are falling through the ' + belt.name + '.';
        }
        out.windKmh = l.windKmh;
        if (l.tempBottomC !== null && l.tempTopC !== null) {
          out.tempC = l.tempBottomC + (l.tempTopC - l.tempBottomC) * f;
        }
        if (l.pressureBottomBar !== null && l.pressureTopBar !== null && l.pressureBottomBar > 0 && l.pressureTopBar > 0) {
          out.pressureBar = Math.exp(Math.log(l.pressureBottomBar) +
            (Math.log(l.pressureTopBar) - Math.log(l.pressureBottomBar)) * f);
        }
        return out;
      }
    }
    return out;  /* in a gap between layers: no readings */
  }

  return {
    descentReadout: descentReadout,
    C_KMH: C_KMH,
    SPEEDS: SPEEDS,
    AU_KM: AU_KM,
    OBLIQUITY_DEG: OBLIQUITY_DEG,
    julianDay: julianDay,
    offsetKm: offsetKm,
    positionKm: positionKm,
    orbitPathKm: orbitPathKm,
    distanceTodayKm: distanceTodayKm,
    destinations: destinations,
    moonPlane: moonPlane,
    validate: validate,
    register: register,
    get: get,
    all: all,
    regions: regions,
    isRegion: isRegion,
    deepStops: deepStops,
    isDeep: isDeep,
    DEEP_KINDS: DEEP_KINDS,
    lightYears: lightYears,
    LADDER_DECADES: LADDER_DECADES,
    ladderFraction: ladderFraction,
    reset: reset,
    route: route,
    neighbours: neighbours,
    distanceKm: distanceKm,
    distanceLy: distanceLy,
    LY_KM: LY_KM,
    distanceKind: distanceKind,
    spotOutline: spotOutline,
    mappedOutlines: mappedOutlines,
    beltAt: beltAt,
    travelSeconds: travelSeconds,
    journeySeconds: journeySeconds,
    journeySunKm: journeySunKm,
    journeyEvents: journeyEvents,
    formatDuration: formatDuration
  };
}));
