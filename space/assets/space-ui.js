/*!
 * space-ui.js  -  Ellis Knowledge Studio, Space Explorer
 * Path: /space/assets/space-ui.js
 *
 * The cockpit: one screen with five states.
 *   orbit    the body fills the window; route buttons offer the next stops
 *   zip      the journey: still stars, the world ahead growing and captions for what the ship passes,
 *            while the dials show the real distance and journey time
 *   descent  falling through the atmosphere, dials changing as you go
 *   facts    orbit, with the fact file open
 *            (at a region, such as the asteroid belt, "orbit" is a fly-through scene and there is no dive)
 *   map      every world where it is today; choose any of them and fly straight there
 *
 * SpaceUI.start(rootElement) wires everything up. The page supplies the markup
 * (see /space/explorer/index.html); this file never builds HTML from strings.
 * Needs SpaceEngine and SpaceDraw. No template literals, no libraries.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(require('./space-engine.js'), null); }
  else { root.SpaceUI = factory(root.SpaceEngine, root.SpaceDraw); }
}(typeof self !== 'undefined' ? self : this, function (Engine, Draw) {
  'use strict';

  var CAPTION_SHOWS = 0.18;       /* how much of a journey one caption stays up for */
  var CAPTION_HOLDS = 0.08;       /* the least of a journey a caption gets before the next may replace it */
  var DESCENT_SECONDS = 20;
  var MAP_SECONDS = 1.4;          /* how long the map takes to zoom from one view to another */
  var DASH = '—';
  var TYPE_LABEL = { 'star': 'Star', 'planet': 'Planet', 'dwarf-planet': 'Dwarf planet', 'moon': 'Moon', 'region': 'Region of space' };
  function isRegion(b) { return !!b && b.type === 'region'; }
  function isDeep(b) { return Engine.isDeep(b); }
  /* a moon of a planet, or a planet round another star that is visited from its star */
  function isMoon(b) { return !!b && !isRegion(b) && b.parent !== null; }
  var DEEP_KIND_ORDER = [['star', 'Stars'], ['planet', 'Planets round other stars'], ['nebula', 'Nebulae'], ['supernova', 'Supernova remains'],
    ['black-hole', 'Black holes'], ['galaxy', 'Galaxies'], ['edge', 'The edge of what we can see']];
  var DEEP_KIND_LABEL = { 'star': 'Star', 'planet': 'Planet round another star', 'nebula': 'Nebula', 'supernova': 'Supernova remains',
    'black-hole': 'Black hole', 'galaxy': 'Galaxy', 'edge': 'The edge of what we can see' };
  function deepKindLabel(kind) { return DEEP_KIND_LABEL[kind] || 'Far-off object'; }
  function typeLabel(b) { return isDeep(b) ? deepKindLabel(b.kind) : TYPE_LABEL[b.type]; }

  /* ---------- pure helpers (tested in tools/space/tests/page.test.js) ---------- */

  function startBodyId(search) {
    var m = /[?&]body=([a-z0-9-]+)/.exec(String(search || ''));
    var asked = m ? Engine.get(m[1]) : null;
    /* a moon whose planet failed to load has nowhere to fly back to, so it is not a starting point */
    if (asked && (isRegion(asked) || asked.parent === null || Engine.get(asked.parent))) { return asked.id; }
    if (Engine.get('earth')) { return 'earth'; }
    var r = Engine.route();
    return r.length ? r[0] : null;
  }

  /* Altitudes where the descent changes layer, highest first, from descent.startKm down to descent.endKm. */
  function descentStops(body) {
    var d = body.descent, stops = [d.startKm];
    var edges = [];
    body.atmosphere.layers.forEach(function (l) { edges.push(l.topKm); edges.push(l.bottomKm); });
    edges.sort(function (a, b) { return b - a; });
    edges.forEach(function (e) {
      if (e < d.startKm && e > d.endKm && stops.indexOf(e) < 0) { stops.push(e); }
    });
    stops.push(d.endKm);
    return stops;
  }

  /* Altitude after a fraction p (0..1) of the descent. Each stretch between stops takes the same time,
     so a thin layer full of weather gets as long on screen as a tall, empty one. */
  function altitudeAt(body, p) {
    var stops = descentStops(body), n = stops.length - 1;
    p = Math.max(0, Math.min(1, p));
    var i = Math.min(n - 1, Math.floor(p * n));
    var f = p * n - i;
    return stops[i] + (stops[i + 1] - stops[i]) * f;
  }

  /* ---------- the map: how far each view reaches (pure, tested in tools/space/tests/map.test.js) ---------- */

  function isSun(b) { return !!b && b.type === 'star' && b.parent === null; }
  /* the furthest a top-level body gets from the Sun, in km; 0 if it has no orbit */
  function reachKm(b) {
    return (b.orbit && b.parent === null) ? b.orbit.aAu[0] * (1 + b.orbit.e[0]) * Engine.AU_KM : 0;
  }
  function mappedMoons(id) {
    return Engine.neighbours(id).moons.filter(function (m) { return !!Engine.get(m).orbit; });
  }

  /* The Sun-centred views, widest first: the whole solar system, then closer views that each show at least
     2.2 times more detail than the one before, so the crowded inner planets can be told apart. */
  function mapLevels() {
    var reach = Engine.all().map(reachKm).filter(function (r) { return r > 0; }).sort(function (a, b) { return b - a; });
    var out = [];
    reach.forEach(function (r) {
      var fit = r * 1.12;
      if (!out.length || fit <= out[out.length - 1] / 2.2) { out.push(fit); }
    });
    return out.length ? out : [Engine.AU_KM * 1.12];
  }

  /* How far the view reaches (km) when it is centred on a body: the whole solar system for the Sun,
     a planet's own moons for a planet. */
  function mapFit(focusId) {
    var b = Engine.get(focusId);
    if (!b || isSun(b)) { return mapLevels()[0]; }
    var far = 0;
    mappedMoons(focusId).forEach(function (m) { far = Math.max(far, Engine.get(m).orbitKm); });
    if (far > 0) { return far * 1.3; }
    return (b.facts.diameter.value > 0 ? b.facts.diameter.value : 10000) * 6;
  }

  /* The closest Sun-centred view that still shows a body (a moon counts as its planet). */
  function mapLevelFor(id) {
    var b = Engine.get(id), levels = mapLevels(), i;
    if (isMoon(b)) { b = Engine.get(b.parent); }
    /* a region needs a view that reaches its outer edge; one further out than every view gets the widest */
    var need = isRegion(b) ? (b.outerKm === null ? b.innerKm : b.outerKm) * 1.02 : (b ? reachKm(b) * 1.02 : 0);
    if (!(need > 0)) { return levels[0]; }   /* the Sun, or a world with no place on the map: the whole system */
    for (i = levels.length - 1; i >= 0; i--) { if (levels[i] >= need) { return levels[i]; } }
    return levels[0];
  }

  /* Where the map is, a fraction k (0..1) of the way from one view to another. The reach changes by equal
     ratios, and the middle slides in step with it, so the place being zoomed in on stays put on screen. */
  function mapTween(from, to, k) {
    if (!(k > 0)) { return { x: from.x, y: from.y, r: from.r }; }
    if (k >= 1) { return { x: to.x, y: to.y, r: to.r }; }
    var e = k * k * (3 - 2 * k);
    var r = Math.exp(Math.log(from.r) + (Math.log(to.r) - Math.log(from.r)) * e);
    var f = Math.abs(from.r - to.r) > 1e-9 * to.r ? (r - to.r) / (from.r - to.r) : 1 - e;
    return { x: to.x + (from.x - to.x) * f, y: to.y + (from.y - to.y) * f, r: r };
  }

  /* Which drawn world a tap at (x, y) lands on: the nearest one whose disc, or a finger-sized 22 px circle
     round it, covers the tap. null for empty space. */
  function mapHit(hits, x, y) {
    var best = null, bestD = Infinity, ring = null;
    (hits || []).forEach(function (h) {
      var d = Math.sqrt((h.x - x) * (h.x - x) + (h.y - y) * (h.y - y));
      /* a region is a ring round the Sun: a tap in the ring (or within a finger of it) chooses it, but only
         when no world is under the finger */
      if (h.ring) { if (!ring && d >= h.ring[0] - 10 && d <= h.ring[1] + 10) { ring = h; } return; }
      if (d <= Math.max(h.r, 22) && (d < bestD || (d === bestD && best && h.r < best.r))) { best = h; bestD = d; }
    });
    return best ? best.id : (ring ? ring.id : null);
  }

  /* ---------- a region's dials (pure, tested in tools/space/tests/regions.test.js) ---------- */
  function regionSunText(r) {
    if (r.innerKm !== null && r.outerKm !== null) { return km(r.innerKm) + ' to ' + km(r.outerKm); }
    return r.innerKm !== null ? 'It starts about ' + km(r.innerKm) + ' out. Nobody knows where it ends.'
                              : 'It ends about ' + km(r.outerKm) + ' out. Nobody knows where it starts.';
  }
  function regionWidthText(r) {
    return (r.innerKm !== null && r.outerKm !== null) ? km(r.outerKm - r.innerKm) + ' from its inner edge to its outer edge' : 'Not known';
  }

  function trim(n, dp) { return String(parseFloat(n.toFixed(dp))); }
  function km(v) {
    if (v === null || v === undefined || isNaN(v)) { return DASH; }
    if (v >= 1e9) { return trim(v / 1e9, 1) + ' billion km'; }
    if (v >= 1e6) { return trim(v / 1e6, 1) + ' million km'; }
    return Math.round(v).toLocaleString('en-GB') + ' km';
  }
  function kmh(v) {
    if (v >= 1e9) { return trim(v / 1e9, 2) + ' billion km/h'; }
    if (v >= 1e6) { return trim(v / 1e6, 1) + ' million km/h'; }
    return Math.round(v).toLocaleString('en-GB') + ' km/h';
  }
  /* ---------- light-years (pure, tested in tools/space/tests/deep-space.test.js) ---------- */
  /* A number of light-years or years in words. Under 100 it keeps one decimal place; thousands keep three
     significant figures, so a figure such as NASA's 168,000 is shown as given; millions and billions keep one
     decimal place. */
  function bigCount(v) {
    if (v >= 1e9) { return trim(v / 1e9, 1) + ' billion'; }
    if (v >= 1e6) { return trim(v / 1e6, 1) + ' million'; }
    if (v >= 1000) { return parseFloat(v.toPrecision(3)).toLocaleString('en-GB'); }
    if (v >= 100) { return String(Math.round(v)); }
    return trim(v, 1);
  }
  function counted(v, word) { var n = bigCount(v); return n + ' ' + word + (n === '1' ? '' : 's'); }
  function lyText(ly) {
    if (typeof ly !== 'number' || !isFinite(ly)) { return 'Not known'; }
    if (ly < 0.01) { return km(ly * Engine.LY_KM); }   /* a planet and its own star */
    return counted(ly, 'light-year');
  }
  function yearsText(y) { return (typeof y !== 'number' || !isFinite(y)) ? 'Not known' : counted(y, 'year'); }
  /* a distance we worked out ourselves (between two far stops): two significant figures, with "about" */
  function lyAbout(ly) { return 'about ' + lyText(parseFloat(ly.toPrecision(2))); }
  /* a planet that goes round a star which is itself a stop is as far from us as that star */
  function deepStar(stop) { var s = stop && stop.parent ? Engine.get(stop.parent) : null; return isDeep(s) ? s : stop; }
  function deepDistanceText(stop) {
    var s = deepStar(stop);
    if (typeof s.distanceLy === 'number') { return lyText(s.distanceLy); }
    if (typeof s.lightTravelYears === 'number') { return 'No simple distance: space has stretched while its light was travelling'; }
    return 'Not known';
  }
  function deepLightText(stop) {
    var s = deepStar(stop);
    if (typeof s.distanceLy === 'number') { return yearsText(s.distanceLy) + ' to reach us'; }
    if (typeof s.lightTravelYears === 'number') { return 'Its light set out ' + yearsText(s.lightTravelYears) + ' ago'; }
    return 'Not known';
  }
  var NOT_SIMPLE = 'Nobody can give a simple distance', NOT_KNOWN = 'Distance not known';
  /* what to say in place of a distance when there is none */
  function noGapText(fromId, toId) { return Engine.distanceKind(fromId, toId) === 'not-simple' ? NOT_SIMPLE : NOT_KNOWN; }
  /* How far apart two stops are, in the words the dials use; null when there is no figure. */
  function gapText(fromId, toId) {
    var kind = Engine.distanceKind(fromId, toId);
    if (kind === 'not-simple' || kind === 'not-known') { return null; }
    if (kind === 'from-sun') { return lyText(Engine.distanceLy(fromId, toId)); }
    if (kind === 'between-stops') { return lyAbout(Engine.distanceLy(fromId, toId)); }
    return km(Engine.distanceKm(fromId, toId));
  }
  /* The line under a route button: how far, and how long at this speed (km/h). */
  function tripText(fromId, toId, speedKmh) {
    var gap = gapText(fromId, toId);
    if (gap === null) { return noGapText(fromId, toId); }
    return gap + ' · ' + Engine.formatDuration(Engine.travelSeconds(Engine.distanceKm(fromId, toId), speedKmh));
  }

  /* One sentence for the spoken status line, in the same words as the dials. */
  function gapSentence(fromId, toId) {
    var gap = gapText(fromId, toId);
    return gap === null ? noGapText(fromId, toId) + '.' : distanceLabel(Engine.distanceKind(fromId, toId)) + ': ' + gap + '.';
  }

  function hasSunward(body) { return (isRegion(body) || body.parent === null) && body.type !== 'star'; }
  function distanceLabel(kind) {
    if (kind === 'edge') { return 'Distance to its nearer edge'; }
    if (kind === 'from-edge') { return 'Distance from its nearer edge'; }
    if (kind === 'from-sun') { return 'Distance from the Sun'; }
    if (kind === 'between-stops') { return 'Distance between them'; }
    if (kind === 'not-simple' || kind === 'not-known') { return 'Distance'; }
    return kind === 'average' ? 'Average distance' : 'Distance between their orbits';
  }
  function cap(text) { return text.charAt(0).toUpperCase() + text.slice(1); }

  /* ---------- the journey's words and light (tested in tools/space/tests/journey-ui.test.js) ---------- */
  function eventText(e) {
    var b = Engine.get(e.id);
    return e.kind === 'belt' ? 'the asteroid belt' : 'the orbit of ' + (b ? b.name : e.id);
  }
  /* When each caption is on screen, as [{from, to, event}] in fractions of the journey. Three rules keep
     the words readable when crossings come close together: a crossing of the same orbit straight after
     itself is said once; a caption gets a moment before the next may take its place, and stays up until
     the next one if the gap between them would only be a blink; and a caption that could not start in
     time to be read before arrival is left out. */
  function captionTimes(events) {
    var out = [], start = -1, i;
    for (i = 0; i < events.length; i++) {
      var last = out.length ? out[out.length - 1].event : null;
      if (last && last.id === events[i].id && last.kind === events[i].kind) { continue; }
      start = Math.max(events[i].at, start + CAPTION_HOLDS);
      if (start > 1 - CAPTION_HOLDS) { break; }
      out.push({ from: start, to: Math.min(1, start + CAPTION_SHOWS), event: events[i] });
    }
    for (i = 0; i < out.length - 1; i++) {
      if (out[i + 1].from - out[i].to < CAPTION_HOLDS) { out[i].to = out[i + 1].from; }
    }
    if (out.length && 1 - out[out.length - 1].to < CAPTION_HOLDS) { out[out.length - 1].to = 1.01; }
    return out;
  }
  /* The one caption to show a fraction "progress" of the way along, or null. */
  function journeyCaption(events, progress) {
    var times = captionTimes(events), shown = null;
    for (var i = 0; i < times.length; i++) {
      if (progress >= times[i].from && progress < times[i].to) { shown = times[i].event; }
    }
    if (!shown) { return null; }
    return shown.kind === 'belt' ? 'The asteroid belt. It is almost entirely empty space.' : 'Crossing ' + eventText(shown);
  }
  /* Sunlight on the hull: 1 at Earth's distance or nearer, falling with the square of the distance. */
  function journeyLight(sunKm) {
    var earth = Engine.get('earth');
    if (!earth || !(sunKm > 0)) { return 1; }
    var k = earth.sunDistanceKm / sunKm;
    return Math.min(1, k * k);
  }
  /* What the trip crosses, as a sentence for the spoken status line ('' when it crosses nothing). */
  function journeySummary(events) {
    var names = [];
    events.forEach(function (e) { var t = eventText(e); if (names.indexOf(t) < 0) { names.push(t); } });
    if (!names.length) { return ''; }
    var last = names.pop();
    return ' On the way you cross ' + (names.length ? names.join(', ') + ' and ' : '') + last + '.';
  }
  function temp(v) { return (v === null || v === undefined) ? DASH : Math.round(v) + ' °C'; }
  function pressure(v) {
    if (v === null || v === undefined) { return DASH; }
    if (v >= 0.1) { return trim(v, 2) + ' bar'; }
    return String(parseFloat(v.toPrecision(1))) + ' bar';
  }

  /* ---------- the cockpit ---------- */

  function start(rootEl) {
    var doc = rootEl.ownerDocument, win = doc.defaultView;
    function $(name) { return rootEl.querySelector('[data-sx="' + name + '"]'); }

    var canvas = $('canvas'), ctx = canvas.getContext('2d');
    var elPlace = $('place'), elDials = $('dials'), elStatus = $('status');
    var elSpeed = $('speed'), elSpeedOut = $('speed-out');
    var elRoute = $('route'), elFacts = $('facts'), elFactsBody = $('facts-body'), elFactsTitle = $('facts-title');
    var elPack = $('pack'), elWorlds = $('worlds');
    var packs = (win.SpacePacks && typeof win.SpacePacks === 'object') ? win.SpacePacks : {};

    var reduce = !!(win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var state = {
      mode: 'orbit', bodyId: startBodyId(win.location.search), speed: 0,
      zipTo: null, zipKm: 0, zipKind: 'average', zipStart: 0,
      fallStart: 0, fallStep: 0, altitude: 0, lastLayer: null, wantFocus: false,
      zipToday: NaN,
      /* the map: which world it is centred on, how far it reaches (km), the chosen world, where it is zooming from */
      /* ladder: true once the map has zoomed out past the Solar System to the ruler of far stops */
      map: { focus: null, reach: 0, pick: null, from: null, start: 0, cur: null, hits: [], ladder: false }
    };
    if (!state.bodyId) { elStatus.textContent = 'Space Explorer could not load its worlds. Please refresh the page.'; return; }

    function body() { return Engine.get(state.bodyId); }
    /* 'in orbit around Mars', or 'flying through the asteroid belt' */
    function atText(b) { return (isDeep(b) ? 'at ' : isRegion(b) ? 'flying through ' : 'in orbit around ') + b.name; }
    function parentName(b) { var p = Engine.get(b.parent); return p ? p.name : (isDeep(b) ? 'its star' : 'its planet'); }
    function speed() { return Engine.SPEEDS[state.speed]; }
    function journey(kmAway) { return Engine.formatDuration(Engine.travelSeconds(kmAway, speed().kmh)); }

    /* --- small DOM builders --- */
    function el(tag, cls, text) {
      var n = doc.createElement(tag);
      if (cls) { n.className = cls; }
      if (text !== undefined) { n.textContent = text; }
      return n;
    }
    function clear(node) { while (node.firstChild) { node.removeChild(node.firstChild); } }
    function dial(label, value, wide) {
      var d = el('div', 'sx-dial' + (wide ? ' sx-dial-wide' : ''));
      d.appendChild(el('span', 'sx-dial-label', label));
      d.appendChild(el('span', 'sx-dial-value', value));
      return d;
    }
    function button(label, sub, handler, kind) {
      var b = el('button', 'sx-btn' + (kind ? ' sx-btn-' + kind : ''));
      b.type = 'button';
      b.appendChild(el('span', 'sx-btn-label', label));
      if (sub) { b.appendChild(el('span', 'sx-btn-sub', sub)); }
      if (handler) { b.addEventListener('click', handler); } else { b.disabled = true; }
      return b;
    }

    /* --- the map --- */
    function today() { return Engine.julianDay(Date.now()); }
    function dateText() {
      var d = new Date(), text;
      try { text = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }
      catch (e) { text = d.toDateString(); }
      return (size.w < 420 ? 'Today, ' : 'Where everything is today, ') + text;
    }
    function topOf(id) { var b = Engine.get(id); return isMoon(b) ? b.parent : id; }
    function sunId() { var r = Engine.route(); return (r.length && isSun(Engine.get(r[0]))) ? r[0] : null; }
    /* 'Mars and its moons', or 'Earth and the Moon' when there is only one */
    function systemName(id) {
      var moons = mappedMoons(id), b = Engine.get(id);
      return cap(b.name) + (moons.length === 1 ? ' and ' + Engine.get(moons[0]).name : (moons.length ? ' and its moons' : ''));
    }
    function mapTarget() {
      var c = state.map.focus ? Engine.positionKm(state.map.focus, today()) : null;
      return { x: c ? c.x : 0, y: c ? c.y : 0, r: state.map.reach };
    }
    function mapNow() {
      var m = state.map, to = mapTarget();
      if (!m.from || reduce) { return to; }
      return mapTween(m.from, to, (now() - m.start) / MAP_SECONDS);
    }
    function mapGo(focus, reach) {
      var m = state.map;
      m.from = m.cur || null; m.start = now();
      m.focus = focus; m.reach = reach;
    }
    /* a trip from the map: the real distance today when both worlds have a place, else NaN */
    function todayKm(toId) {
      if (Engine.distanceKind(state.bodyId, toId) === 'average') { return NaN; }
      return Engine.distanceTodayKm(state.bodyId, toId, today());
    }
    function directText(toId) {
      var d = todayKm(toId);
      if (isNaN(d)) { return tripHere(toId); }
      return km(d) + ' today · ' + journey(d);
    }
    function openMap() {
      var m = state.map, top = topOf(state.bodyId);
      state.mode = 'map'; m.pick = null; m.cur = null; m.from = null;
      m.ladder = isDeep(body());   /* out among the stars the map opens on the ladder */
      /* start close in on where the ship is, then open out to the whole solar system */
      var at = Engine.positionKm(top, today());
      if (at && !reduce) { m.cur = { x: at.x, y: at.y, r: mapFit(top) }; }
      mapGo(sunId(), mapLevels()[0]);
      buildWorlds();
      renderAll(m.ladder ? 'Map open. Beyond the Solar System it is a ruler: each step is ten times further. Choose a stop to fly to.'
                         : 'Map open. It shows where every world is today. Choose a world to fly to.');
    }
    function closeMap() { state.mode = 'orbit'; renderAll('Map closed. Back ' + atText(body()) + '.'); }
    function pickWorld(id) {
      var m = state.map, b = Engine.get(id), jd = today();
      if (!b) { return; }
      m.pick = id;
      if (isDeep(b)) {
        m.ladder = true;
        renderAll(cap(b.name) + ' chosen.' + (id === state.bodyId ? ' You are already here.'
          : ' ' + gapSentence(state.bodyId, id)));
        return;
      }
      if (m.ladder) { m.ladder = false; m.cur = null; m.from = null; m.focus = sunId(); m.reach = mapLevels()[0]; }   /* back from the ladder to the Solar System */
      if (isRegion(b)) {
        /* a region is a ring round the Sun: go to the closest Sun-centred view that holds it, so the ring is
           big enough to see */
        if (m.focus !== sunId() || Math.abs(m.reach - mapLevelFor(id)) > 1e-9 * m.reach) { mapGo(sunId(), mapLevelFor(id)); }
      } else if (Engine.positionKm(id, jd)) {
        if (isMoon(b)) {
          if (m.focus !== b.parent) { mapGo(b.parent, mapFit(b.parent)); }
        } else if (m.focus !== id && (m.focus !== sunId() || m.reach < mapLevelFor(id))) {
          mapGo(sunId(), mapLevelFor(id));
        }
      }
      var say = cap(b.name) + ' chosen.';
      if (id === state.bodyId) { say += ' You are already here.'; }
      else if (isRegion(b)) {
        say += ' It is a region of space, not a world, so it has no place of its own today. ' +
          (isDeep(body()) ? gapSentence(state.bodyId, id) : distanceLabel('edge') + ': ' + km(Engine.distanceKm(state.bodyId, id)) + '.');
      }
      else if (!Engine.positionKm(id, jd)) { say += ' It is not on the map yet, but you can still fly there.'; }
      else {
        var d = todayKm(id);
        say += isNaN(d) ? ' ' + gapSentence(state.bodyId, id)
                        : ' Distance today: ' + km(d) + '. Journey time at this speed: ' + journey(d) + '.';
      }
      renderAll(say);
    }
    function zoomTo(id) { mapGo(id, mapFit(id)); renderAll('Zooming in on ' + systemName(id) + '.'); }
    function zoomStep(dir) {
      var m = state.map, levels = mapLevels(), i = 0, k;
      if (m.ladder) {
        if (dir > 0) { m.ladder = false; m.cur = null; m.from = null; m.focus = sunId(); m.reach = levels[0]; renderAll('Back to the map of the Solar System.'); }
        return;
      }
      if (m.focus !== sunId()) { mapGo(sunId(), mapLevelFor(m.focus)); renderAll('Zooming out.'); return; }
      if (dir < 0 && atWidest()) { m.ladder = true; renderAll('Out to the stars and galaxies. Each step along the ruler is ten times further.'); return; }
      for (k = 0; k < levels.length; k++) { if (Math.abs(levels[k] - m.reach) < Math.abs(levels[i] - m.reach)) { i = k; } }
      i = Math.max(0, Math.min(levels.length - 1, i + dir));
      mapGo(sunId(), levels[i]);
      renderAll(dir > 0 ? 'Zooming in.' : 'Zooming out.');
    }
    /* at the widest view of the Solar System, with far stops to zoom out to */
    function atWidest() {
      var m = state.map;
      return m.focus === sunId() && m.reach >= mapLevels()[0] * 0.999 && Engine.deepStops().length > 0;
    }
    function canZoom(dir) {
      var m = state.map, levels = mapLevels();
      if (m.ladder) { return dir > 0; }
      if (m.focus !== sunId()) { return dir < 0; }
      return dir > 0 ? m.reach > levels[levels.length - 1] * 1.001 : (m.reach < levels[0] * 0.999 || atWidest());
    }
    /* the list of worlds under the map: the way to choose by keyboard, and for worlds too small to tap */
    function buildWorlds() {
      if (!elWorlds) { return; }
      clear(elWorlds);
      elWorlds.appendChild(el('h2', 'sx-worlds-title', 'Choose a world'));
      var list = el('div', 'sx-worlds-list');
      function addChip(id) {
        var b = Engine.get(id);
        var chip = el('button', 'sx-chip' + (isMoon(b) ? ' sx-chip-moon' : ''), cap(b.name));
        chip.type = 'button';
        chip.setAttribute('data-world', id);
        chip.addEventListener('click', function () { pickWorld(id); });
        list.appendChild(chip);
      }
      var far = [];
      Engine.destinations(null).forEach(function (id) { if (isDeep(Engine.get(id))) { far.push(id); } else { addChip(id); } });
      /* the stops beyond the Solar System, under a small heading for each kind */
      DEEP_KIND_ORDER.forEach(function (group) {
        var ids = far.filter(function (id) { return Engine.get(id).kind === group[0]; });
        if (!ids.length) { return; }
        var head = el('h3', 'sx-worlds-kind', group[1]);
        head.style.cssText = 'flex-basis:100%;margin:8px 0 0;font:700 14px/1.2 \'Nunito Sans\',sans-serif;color:#C7D2EE';
        list.appendChild(head);
        ids.forEach(addChip);
      });
      elWorlds.appendChild(list);
    }
    function renderWorlds() {
      if (!elWorlds) { return; }
      elWorlds.hidden = state.mode !== 'map';
      if (elWorlds.hidden) { return; }
      var chips = elWorlds.querySelectorAll('[data-world]'), i, id, b, label;
      for (i = 0; i < chips.length; i++) {
        id = chips[i].getAttribute('data-world'); b = Engine.get(id);
        label = cap(b.name);
        if (isDeep(b)) { label += ', ' + deepKindLabel(b.kind).toLowerCase() + (isMoon(b) ? ' ' + parentName(b) : ''); }
        else if (isMoon(b)) { label += ', a moon of ' + parentName(b); }
        if (isRegion(b)) { label += ', a region of space'; }
        if (id === state.bodyId) { label += ' (you are here)'; }
        if (!isRegion(b) && !isDeep(b) && !Engine.positionKm(id, today())) { label += ' (not on the map yet)'; }
        chips[i].setAttribute('aria-label', label);
        chips[i].setAttribute('aria-pressed', id === state.map.pick ? 'true' : 'false');
        chips[i].className = 'sx-chip' + (isMoon(b) ? ' sx-chip-moon' : '') + (id === state.bodyId ? ' sx-chip-here' : '');
      }
    }

    /* --- what the dials and buttons show in each state --- */
    function tripHere(toId) { return tripText(state.bodyId, toId, speed().kmh); }
    /* the two dials for a trip with no real distance today: how far (in km or light-years), and how long */
    function gapDials(kind, fromId, toId) {
      var gap = gapText(fromId, toId);
      if (gap === null) {
        elDials.appendChild(dial('Distance', kind === 'not-simple' ? NOT_SIMPLE + ': space has stretched while the light was travelling' : 'Not known', true));
        return;
      }
      elDials.appendChild(dial(distanceLabel(kind), gap));
      elDials.appendChild(dial('Journey time at this speed', journey(Engine.distanceKm(fromId, toId)), true));
    }

    function renderDials() {
      var b = body(), r;
      clear(elDials);
      if (state.mode === 'zip') {
        if (!isNaN(state.zipToday)) {
          /* a trip chosen on the map: the real straight-line distance today, with the closest the two ever get beside it */
          elDials.appendChild(dial('Distance today', km(state.zipToday)));
          elDials.appendChild(dial('Journey time at this speed', journey(state.zipToday), true));
          elDials.appendChild(dial(distanceLabel(state.zipKind), km(state.zipKm)));
        } else {
          gapDials(state.zipKind, state.zipFrom, state.zipTo);
        }
        elDials.appendChild(dial('Ship speed', kmh(speed().kmh)));
      } else if (state.mode === 'map') {
        var pick = state.map.pick ? Engine.get(state.map.pick) : null;
        elDials.appendChild(dial(isRegion(b) ? 'You are in' : 'You are at', cap(b.name)));
        elDials.appendChild(dial(isRegion(pick) ? 'Chosen region' : (isDeep(pick) ? 'Chosen stop' : 'Chosen world'), pick ? cap(pick.name) : 'None yet'));
        if (pick && pick.id !== b.id) {
          var dToday = todayKm(pick.id), kind = Engine.distanceKind(b.id, pick.id), gap = Engine.distanceKm(b.id, pick.id);
          if (!isNaN(dToday)) {
            elDials.appendChild(dial('Distance today', km(dToday)));
            elDials.appendChild(dial('Journey time at this speed', journey(dToday), true));
            elDials.appendChild(dial(distanceLabel(kind), km(gap)));
          } else {
            gapDials(kind, b.id, pick.id);
          }
        }
      } else if (state.mode === 'descent') {
        r = Engine.descentReadout(b, state.altitude);
        elDials.appendChild(dial('Altitude', km(state.altitude)));
        if (r.airless) {
          elDials.appendChild(dial('Air', 'No air here', true));
          elDials.appendChild(dial('Surface temperature', b.facts.temperature.value === null ? b.facts.temperature.text : temp(b.facts.temperature.value), true));
        } else {
          elDials.appendChild(dial('Layer', r.aboveAtmosphere ? 'Space, above the air' : (r.layer || DASH)));
          /* a reading with no NASA figure behind it is left off the panel, never guessed */
          if (r.tempC !== null) { elDials.appendChild(dial('Temperature', temp(r.tempC))); }
          if (r.pressureBar !== null) { elDials.appendChild(dial('Pressure', pressure(r.pressureBar))); }
          if (r.windKmh !== null) { elDials.appendChild(dial('Wind', kmh(r.windKmh))); }
          if (r.madeOf) { elDials.appendChild(dial('Made of', r.madeOf, true)); }
          if (r.note) { elDials.appendChild(dial('What happens here', r.note, true)); }
        }
      } else if (isDeep(b)) {
        /* a far stop: what it is, how far away, and how old the light is that we see it by. No dive. */
        elDials.appendChild(dial('You are at', cap(b.name)));
        elDials.appendChild(dial('Type', typeLabel(b)));
        elDials.appendChild(dial('Distance from the Sun', deepDistanceText(b), true));
        elDials.appendChild(dial(lightLabel(b), deepLightText(b), true));
        if (isMoon(b) && Engine.get(b.parent)) { elDials.appendChild(dial('Average distance from ' + parentName(b), km(b.orbitKm), true)); }
      } else if (isRegion(b)) {
        /* a region: where you are, how wide it is and how far from the Sun. There is nothing to dive into. */
        elDials.appendChild(dial('You are in', cap(b.name)));
        elDials.appendChild(dial('Type', TYPE_LABEL[b.type]));
        elDials.appendChild(dial('How wide it is', regionWidthText(b), true));
        elDials.appendChild(dial('Distance from the Sun', regionSunText(b), true));
      } else {
        elDials.appendChild(dial('You are at', cap(b.name)));
        elDials.appendChild(dial('Type', TYPE_LABEL[b.type]));
        if (b.parent !== null) {
          elDials.appendChild(dial('Average distance from ' + parentName(b), km(b.orbitKm), true));
        } else if (b.sunDistanceKm > 0) {
          elDials.appendChild(dial('Average distance from the Sun', km(b.sunDistanceKm), true));
        }
      }
    }

    /* 'Its light takes' 4.2 years to reach us, or 'Its light': set out 13 billion years ago */
    function lightLabel(b) { return deepLightText(b).indexOf('Its light') === 0 ? 'How old its light is' : 'Its light takes'; }

    function renderRoute() {
      var b = body(), n = Engine.neighbours(state.bodyId);
      var hadFocus = elRoute.contains(doc.activeElement);
      var hadLabel = hadFocus && doc.activeElement.firstChild ? doc.activeElement.firstChild.textContent : null;
      clear(elRoute);
      if (state.mode === 'zip') {
        elRoute.appendChild(el('p', 'sx-note', 'Flying to ' + Engine.get(state.zipTo).name + '. The stars stay still because they are so far away. Move the speed slider to see how long the real journey would take.'));
      } else if (state.mode === 'map') {
        var m = state.map, pk = m.pick ? Engine.get(m.pick) : null;
        if (!pk) {
          elRoute.appendChild(el('p', 'sx-note', m.ladder ? 'Tap a stop on the ruler, or choose one from the list, to fly straight there.' : 'Tap a world on the map, or choose one from the list, to fly straight there.'));
        } else if (pk.id === b.id) {
          elRoute.appendChild(el('p', 'sx-note', 'You are already at ' + pk.name + '. Choose another world to fly to.'));
        } else {
          elRoute.appendChild(button('Fly to ' + pk.name, directText(pk.id), function () { zipTo(pk.id, true); }, 'main'));
        }
        var sys = pk ? topOf(pk.id) : null;
        if (sys && m.focus !== sys && mappedMoons(sys).length && Engine.positionKm(sys, today())) {
          elRoute.appendChild(button('Zoom in on ' + Engine.get(sys).name,
            mappedMoons(sys).length === 1 ? 'See where ' + Engine.get(mappedMoons(sys)[0]).name + ' is now' : 'See its moons where they are now', function () { zoomTo(sys); }));
        }
        elRoute.appendChild(canZoom(1) ? button('Zoom in', m.ladder ? 'Back to the Solar System' : 'A closer look at the inner worlds', function () { zoomStep(1); }) : button('Zoom in', null, null));
        elRoute.appendChild(canZoom(-1) ? button('Zoom out', m.focus !== sunId() ? 'Back to the planets' : (atWidest() ? 'Out to the stars and galaxies' : 'Towards the whole solar system'), function () { zoomStep(-1); }) : button('Zoom out', null, null));
        elRoute.appendChild(button('Close map', (isRegion(b) || isDeep(b)) ? 'Back to ' + b.name : 'Back to orbit round ' + b.name, closeMap));
      } else if (state.mode === 'descent') {
        var atEnd = state.altitude <= b.descent.endKm;
        if (reduce && !atEnd) {
          elRoute.appendChild(button('Next layer down', null, nextStep, 'main'));
        }
        if (atEnd) {
          elRoute.appendChild(el('p', 'sx-note', 'You have reached: ' + b.descent.endLabel + '.'));
          elRoute.appendChild(button('Dive again', null, dive));
          /* the facts live in orbit mode, so this goes back up to orbit with the fact file open */
          elRoute.appendChild(button('Fact file', 'Back to orbit, with the facts open', toggleFacts));
        }
        elRoute.appendChild(button('Back to orbit', null, toOrbit, atEnd ? 'main' : null));
      } else {
        if (isMoon(b)) {
          elRoute.appendChild((Engine.get(b.parent) ? button('Back to ' + parentName(b), tripHere(b.parent), function () { zipTo(b.parent); }, 'main') : button('Back to ' + parentName(b), 'Coming soon', null)));
        } else {
          if (hasSunward(b)) {
            elRoute.appendChild(n.sunward
              ? button('Towards the Sun: ' + Engine.get(n.sunward).name, tripHere(n.sunward), function () { zipTo(n.sunward); }, 'main')
              : button('Towards the Sun', 'Coming soon', null));
          }
          n.moons.forEach(function (id) {
            elRoute.appendChild(button('Visit ' + Engine.get(id).name, tripHere(id), function () { zipTo(id); }, 'main'));
          });
          elRoute.appendChild(n.outward
            ? button('Away from the Sun: ' + Engine.get(n.outward).name, tripHere(n.outward), function () { zipTo(n.outward); }, 'main')
            : button('Away from the Sun', isDeep(b) && b.kind === 'edge' ? 'Nothing beyond: this is as far as anyone can see' : 'Coming soon', null));
        }
        elRoute.appendChild(button('Open the map', 'See where every world is today and fly straight to any of them', openMap));
        /* a region is open space: there is nothing to dive into, so it has no Dive button */
        if (!isRegion(b) && !isDeep(b)) { elRoute.appendChild(button('Dive in', b.atmosphere.layers.length ? 'Fall through the atmosphere' : 'Fall to the surface', dive)); }
        var ff = button(state.mode === 'facts' ? 'Close fact file' : 'Fact file', null, toggleFacts);
        ff.setAttribute('aria-expanded', state.mode === 'facts' ? 'true' : 'false');
        elRoute.appendChild(ff);
      }
      /* the buttons are rebuilt on every change, so hand keyboard focus on to the new first button
         (during a zip there is none, so remember to do it on arrival) */
      if (hadFocus || state.wantFocus) {
        var first = elRoute.querySelector('button:not([disabled])');
        /* a button that is still there after the rebuild (Zoom in, Zoom out) keeps the focus */
        var again = elRoute.querySelectorAll('button:not([disabled])'), bi;
        for (bi = 0; hadLabel && bi < again.length; bi++) {
          if (again[bi].firstChild.textContent === hadLabel) { first = again[bi]; break; }
        }
        state.wantFocus = !first;
        if (first) { first.focus(); }
      }
    }

    function renderFacts() {
      var b = body();
      elFacts.hidden = state.mode !== 'facts';
      if (elFacts.hidden) { return; }
      elFactsTitle.textContent = 'Fact file: ' + b.name;
      clear(elFactsBody);
      var dl = el('dl', 'sx-facts-list');
      function row(label, value) { dl.appendChild(el('dt', null, label)); dl.appendChild(el('dd', null, value)); }
      row('Type', typeLabel(b));
      if (isDeep(b)) {
        row('Distance from the Sun', deepDistanceText(b));
        row(lightLabel(b), deepLightText(b));
        if (isMoon(b) && Engine.get(b.parent)) { row('Average distance from ' + parentName(b), km(b.orbitKm)); }
        b.facts.forEach(function (f) { row(f.label, f.text); });
      } else if (isRegion(b)) {
        row('Distance from the Sun', regionSunText(b));
        row('How wide it is', regionWidthText(b));
        b.facts.forEach(function (f) { row(f.label, f.text); });
      } else {
      if (b.parent !== null) { row('Average distance from ' + parentName(b), km(b.orbitKm)); }
      else if (b.sunDistanceKm > 0) { row('Average distance from the Sun', km(b.sunDistanceKm)); }
      row('How big', b.facts.diameter.text);
      row('Gravity', b.facts.gravity.text);
      row('Temperature', b.facts.temperature.text);
      row('What it looks like', b.facts.looksLike.text);
      row('Atmosphere', b.atmosphere.summary);
      row('Solid surface', b.solidSurface ? 'Yes, you could stand on it' : 'No, there is nothing to stand on');
      row('One day', b.facts.day.text);
      row('One year', b.facts.year.text);
      row('Moons', b.facts.moons.text);
      if (b.facts.rings) { row('Rings', b.facts.rings.text); }
      row('Visitors', b.facts.missions.text);
      }
      elFactsBody.appendChild(dl);
      elFactsBody.appendChild(el('h3', null, 'Sources'));
      var ul = el('ul', 'sx-sources');
      b.sources.forEach(function (u) {
        var li = el('li'), a = el('a', null, u.replace(/^https:\/\//, ''));
        a.href = u; a.rel = 'noopener';
        li.appendChild(a); ul.appendChild(li);
      });
      elFactsBody.appendChild(ul);
    }

    /* the printable pack for the world you are at (data: /space/assets/packs.js) */
    function renderPack() {
      if (!elPack) { return; }
      var b = body(), p = (state.mode === 'zip' || state.mode === 'map') ? null : packs[b.id];
      var shops = [];
      if (p && p.tes) { shops.push({ url: p.tes, label: 'Buy on Tes', price: p.tesSet ? p.tesSet.name + ', ' + p.tesSet.price : '£2' }); }
      if (p && p.tpt) { shops.push({ url: p.tpt, label: 'Buy on TPT', price: '$2' }); }
      clear(elPack);
      elPack.hidden = !shops.length;
      if (!shops.length) { return; }
      elPack.appendChild(el('h2', null, 'Printable pack: ' + cap(b.name)));
      elPack.appendChild(el('p', null, 'Take ' + b.name + ' into the classroom with a fact file, a map, the journey and the dive, a worksheet, a quiz and answers. 6 A4 pages for ages 7 to 14.'));
      var row = el('div', 'sx-pack-links');
      shops.forEach(function (s) {
        var a = el('a', 'sx-pack-link');
        a.href = s.url; a.target = '_blank'; a.rel = 'noopener';
        a.appendChild(el('span', 'sx-btn-label', s.label));
        a.appendChild(el('span', 'sx-btn-sub', s.price + ', opens in a new tab'));
        row.appendChild(a);
      });
      elPack.appendChild(row);
    }

    function renderSpeed() {
      elSpeedOut.textContent = speed().label + ': ' + kmh(speed().kmh);
      elSpeed.setAttribute('aria-valuetext', elSpeedOut.textContent);
    }

    function placeText() {
      var b = body();
      if (state.mode === 'zip') { return cap(b.name) + ' to ' + Engine.get(state.zipTo).name; }
      if (state.mode === 'descent') { return 'Diving into ' + b.name; }
      if (state.mode === 'map') {
        if (state.map.ladder) { return 'Map: the stars and beyond'; }
        return state.map.focus && state.map.focus !== sunId() ? 'Map: ' + systemName(state.map.focus) : 'Map of the solar system';
      }
      if (isDeep(b)) { return 'At ' + b.name; }
      return isRegion(b) ? 'Flying through ' + b.name : cap(b.name) + ' from orbit';
    }

    function renderAll(announce) {
      elPlace.textContent = placeText();
      canvas.setAttribute('aria-label', 'View from the ship: ' + placeText());
      renderDials(); renderRoute(); renderFacts(); renderPack(); renderSpeed(); renderWorlds();
      canvas.className = state.mode === 'map' ? 'sx-canvas-map' : '';
      if (announce) { elStatus.textContent = announce; }
    }

    /* --- moving between states --- */
    /* direct is true for a trip chosen on the map: it shows the real distance today as well */
    function zipTo(id, direct) {
      state.zipToday = direct ? todayKm(id) : NaN;
      state.zipTo = id;
      state.zipKm = Engine.distanceKm(state.bodyId, id);
      state.zipKind = Engine.distanceKind(state.bodyId, id);
      state.zipFrom = state.bodyId;
      state.zipJd = direct ? today() : NaN;
      state.zipSeconds = Engine.journeySeconds(isNaN(state.zipToday) ? state.zipKm : state.zipToday);
      if (state.zipKind === 'not-simple' || state.zipKind === 'not-known') { state.zipSeconds = 9; }   /* the furthest stops: the longest trip on screen */
      state.zipEvents = Engine.journeyEvents(state.bodyId, id, state.zipJd);
      state.zipStart = now();
      state.mode = 'zip';
      state.wantFocus = !!direct;   /* the Fly button is about to go, so hand the keyboard on when we arrive */
      renderAll('Flying to ' + Engine.get(id).name + '. ' +
        (isNaN(state.zipToday) ? (gapText(state.bodyId, id) === null ? gapSentence(state.bodyId, id)
            : gapSentence(state.bodyId, id) + ' Journey time at this speed: ' + journey(state.zipKm) + '.')
                               : 'Distance today: ' + km(state.zipToday) + '. Journey time at this speed: ' + journey(state.zipToday) + '.') +
        journeySummary(state.zipEvents));
    }
    /* true when the trip heads towards the Sun (but not to it), so the Sun is in the window */
    function sunAhead(fromId, toId) {
      var a = Engine.journeySunKm(fromId, toId, NaN, 0), b = Engine.journeySunKm(fromId, toId, NaN, 1);
      return b > 0 && b < a;
    }
    function arrive() {
      state.bodyId = state.zipTo; state.zipTo = null; state.mode = 'orbit';
      try { win.history.replaceState(null, '', '?body=' + state.bodyId); } catch (e) { /* file:// or sandboxed frame: the address just stays as it was */ }
      renderAll('You have arrived at ' + body().name + '.');
    }
    function dive() {
      state.mode = 'descent'; state.fallStart = now(); state.fallStep = 0; state.lastLayer = null;
      state.altitude = body().descent.startKm;
      renderAll('Diving into ' + body().name + ' from ' + km(state.altitude) + ' up.');
    }
    function nextStep() {
      var stops = descentStops(body());
      state.fallStep = Math.min(stops.length - 1, state.fallStep + 1);
      state.altitude = stops[state.fallStep];
      announceLayer();
      renderAll();
    }
    function toOrbit() { state.mode = 'orbit'; renderAll('Back in orbit around ' + body().name + '.'); }
    function toggleFacts() {
      state.mode = state.mode === 'facts' ? 'orbit' : 'facts';
      renderAll(state.mode === 'facts' ? 'Fact file open.' : 'Fact file closed.');
      if (state.mode === 'facts') { elFactsTitle.focus(); }
    }
    function announceLayer() {
      var b = body(), r = Engine.descentReadout(b, state.altitude);
      var name = r.airless ? 'airless' : (r.aboveAtmosphere ? 'space' : r.layer);
      if (state.altitude <= b.descent.endKm) { name = 'end'; }
      if (name === state.lastLayer) { return; }
      state.lastLayer = name;
      if (name === 'end') { elStatus.textContent = 'You have reached: ' + b.descent.endLabel + '.'; renderRoute(); }
      else if (r.layer) { elStatus.textContent = 'Entering the ' + r.layer + ' at ' + km(state.altitude) + '.'; }
    }

    elSpeed.max = String(Engine.SPEEDS.length - 1);
    elSpeed.value = String(state.speed);
    elSpeed.addEventListener('input', function () {
      state.speed = Math.max(0, Math.min(Engine.SPEEDS.length - 1, parseInt(elSpeed.value, 10) || 0));
      renderSpeed();
      if (state.mode === 'zip') { renderDials(); }
      else if (state.mode === 'map') { renderDials(); renderRoute(); }
      else if (state.mode !== 'descent') { renderRoute(); }
    });

    /* tapping a world on the map chooses it; tapping empty space does nothing */
    canvas.addEventListener('click', function (ev) {
      if (state.mode !== 'map') { return; }
      var box = canvas.getBoundingClientRect();
      var id = mapHit(state.map.hits, ev.clientX - box.left, ev.clientY - box.top);
      if (id) { pickWorld(id); }
    });

    /* --- drawing --- */
    function now() { return (win.performance && win.performance.now ? win.performance.now() : Date.now()) / 1000; }
    var size = { w: 0, h: 0 };
    function fit() {
      var box = canvas.getBoundingClientRect();
      var ratio = Math.min(2, win.devicePixelRatio || 1);
      var w = Math.max(200, Math.round(box.width)), h = Math.max(140, Math.round(box.height));
      if (w === size.w && h === size.h) { return; }
      size.w = w; size.h = h;
      canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    var lastDial = 0;
    function frame() {
      fit();
      var t = now(), b = body();
      if (state.mode === 'zip') {
        var p = (t - state.zipStart) / state.zipSeconds;
        var sunKm = Engine.journeySunKm(state.zipFrom, state.zipTo, state.zipJd, p);
        var words = journeyCaption(state.zipEvents, p), sun = Engine.get('sun');
        Draw.journey(ctx, size.w, size.h, {
          progress: p, still: reduce, from: Engine.get(state.zipFrom), to: Engine.get(state.zipTo),
          sunKm: sunKm, sunInView: sunAhead(state.zipFrom, state.zipTo),
          sunDiameterKm: sun ? sun.facts.diameter.value : 0,
          t: reduce ? 0 : t, light: journeyLight(sunKm), caption: words, rocks: words !== null && words.indexOf('asteroid belt') >= 0
        });
        if (p >= 1) { arrive(); }
      } else if (state.mode === 'descent') {
        if (!reduce) { state.altitude = altitudeAt(b, (t - state.fallStart) / DESCENT_SECONDS); }
        Draw.descent(ctx, size.w, size.h, b, state.altitude);
        if (!reduce) {
          announceLayer();
          if (t - lastDial > 0.1) { lastDial = t; renderDials(); }
        }
      } else if (state.mode === 'map') {
        if (state.map.ladder) {
          state.map.hits = Draw.ladder(ctx, size.w, size.h, { hereId: state.bodyId, pickId: state.map.pick });
          win.requestAnimationFrame(frame);
          return;
        }
        var v = mapNow();
        state.map.cur = v;
        state.map.hits = Draw.map(ctx, size.w, size.h, {
          jd: today(), cxKm: v.x, cyKm: v.y, radiusKm: v.r,
          hereId: state.bodyId, pickId: state.map.pick, dateText: dateText(), kmText: km
        });
      } else if (isDeep(b)) {
        Draw.deep(ctx, size.w, size.h, b, reduce ? 0 : t, { light: 0.05 });
      } else if (isRegion(b)) {
        var star = Engine.get('sun'), mid = ((b.innerKm === null ? b.outerKm : b.innerKm) + (b.outerKm === null ? b.innerKm : b.outerKm)) / 2;
        Draw.region(ctx, size.w, size.h, b, reduce ? 0 : t, { sunKm: mid, sunDiameterKm: star ? star.facts.diameter.value : 0, light: journeyLight(mid) });
      } else {
        Draw.orbit(ctx, size.w, size.h, b, reduce ? 0 : t);
      }
      win.requestAnimationFrame(frame);
    }

    renderAll('You are ' + atText(body()) + '.');
    if (/[?&]map=1(&|$)/.test(String(win.location.search || ''))) { openMap(); }   /* a link straight to the map */
    win.requestAnimationFrame(frame);
  }

  return {
    start: start,
    startBodyId: startBodyId,
    descentStops: descentStops,
    altitudeAt: altitudeAt,
    hasSunward: hasSunward,
    distanceLabel: distanceLabel,
    LADDER_DECADES: Engine.LADDER_DECADES, ladderFraction: Engine.ladderFraction,
    mapLevels: mapLevels, mapFit: mapFit, mapLevelFor: mapLevelFor, mapTween: mapTween, mapHit: mapHit,
    journeyCaption: journeyCaption, journeyLight: journeyLight, journeySummary: journeySummary,
    regionSunText: regionSunText, regionWidthText: regionWidthText,
    lyText: lyText, yearsText: yearsText, deepKindLabel: deepKindLabel, deepDistanceText: deepDistanceText,
    deepLightText: deepLightText, tripText: tripText, gapSentence: gapSentence,
    km: km, kmh: kmh, temp: temp, pressure: pressure
  };
}));
