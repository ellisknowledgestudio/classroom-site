/* eks-i18n: fr; source 683d28d16210 (translated from /history/assets/globe.js) */
/* Shared globe: the Earth on a 2D canvas that you can drag to spin, with glowing pins you can tap.
 *
 * The drawing follows the Space Explorer's Earth (space/assets/space-draw.js, outlines()): real coastlines,
 * north up, and a point round the back is slid to the edge of the disc so shapes close cleanly on the limb.
 * What is new here: you choose where the globe faces (a view), you can turn a screen point back into a
 * longitude and latitude (unproject), and the globe holds pins.
 *
 * No libraries, no template literals. The maths at the top has no drawing in it, so Node can test it.
 *
 * A view is { lon, lat } in degrees: the place at the centre of the disc.
 *
 *   Globe.project(lon, lat, view)        -> { x, y, z } on a globe of radius 1. x is right, y is DOWN the
 *                                           screen, z is towards you (z > 0 means the point is on the front).
 *   Globe.unproject(x, y, view)          -> { lon, lat } for a point on the disc, or null if it misses the globe
 *   Globe.angleBetween(lonA, latA, lonB, latB) -> degrees apart, measured round the globe
 *   Globe.nearest(points, lon, lat, maxDeg)    -> the closest of points (each { lon, lat }) within maxDeg, or null
 *   Globe.within(points, lon, lat, maxDeg)     -> every point within maxDeg, closest first
 *   Globe.arc(lonA, latA, lonB, latB, stepDeg) -> [lon, lat, lon, lat, ...] along the shortest path between two places
 *   Globe.wrapLon(lon)                   -> the same longitude between -180 and 180
 *
 *   Globe.create(canvas, options)        -> a live globe. options: { land, onPick, onFrame, reducedMotion }
 *     land: shapes as in history/assets/land.js. onPick(pin or null) is called on a tap.
 *     onFrame(seconds) is called before each drawing, for anything that should move in step with the globe.
 *   globe.setPins(list)   each { id, lon, lat, colour, glow (0 to 1), selected, label }
 *   globe.setTrails(list) each { points: [{ lon, lat }, ...], colour, alpha (0 to 1) }: a dotted line joining places
 *   globe.setZoom(z), globe.zoomBy(factor), globe.zoom(), options.onZoom(z): 1 is the whole globe, up to MAX_ZOOM
 *   globe.pinsAt(clientX, clientY) -> the showing pins under a tap, closest first. onPick(pin, all) gets the
 *     closest pin and, when several pins are too close together to tell apart, all of them.
 *   globe.flyTo(lon, lat, ms), globe.view, globe.resize(), globe.pinAt(clientX, clientY), globe.stop()
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); }
  else { root.Globe = factory(); }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var RAD = Math.PI / 180, TAU = Math.PI * 2;
  var MAX_TILT = 70;                 /* how far north or south the globe can be tipped, in degrees */
  var TAP_PX = 26;                   /* how close to a pin a tap has to land */
  var MAX_ZOOM = 8;

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function wrapLon(lon) {
    lon = (lon + 180) % 360;
    if (lon <= 0) { lon += 360; }
    return lon - 180;
  }

  function project(lon, lat, view) {
    var l = (lon - view.lon) * RAD, p = lat * RAD, p0 = view.lat * RAD;
    var x = Math.cos(p) * Math.sin(l), z0 = Math.cos(p) * Math.cos(l);
    var up = Math.sin(p) * Math.cos(p0) - z0 * Math.sin(p0);
    return { x: x, y: -up, z: Math.sin(p) * Math.sin(p0) + z0 * Math.cos(p0) };
  }

  /* The reverse sum: from a point on the disc back to the place on the globe under it. */
  function unproject(x, y, view) {
    var r2 = x * x + y * y;
    if (r2 > 1) { return null; }
    var z = Math.sqrt(1 - r2), up = -y, p0 = view.lat * RAD;
    var sinLat = up * Math.cos(p0) + z * Math.sin(p0);
    var z0 = z * Math.cos(p0) - up * Math.sin(p0);
    return { lon: wrapLon(view.lon + Math.atan2(x, z0) / RAD), lat: Math.asin(clamp(sinLat, -1, 1)) / RAD };
  }

  function angleBetween(lonA, latA, lonB, latB) {
    var a = latA * RAD, b = latB * RAD;
    var h = Math.pow(Math.sin((b - a) / 2), 2) + Math.cos(a) * Math.cos(b) * Math.pow(Math.sin((lonB - lonA) * RAD / 2), 2);
    return 2 * Math.asin(Math.min(1, Math.sqrt(h))) / RAD;
  }

  function nearest(points, lon, lat, maxDeg) {
    var best = null, bestAway = maxDeg;
    for (var i = 0; i < points.length; i++) {
      var away = angleBetween(lon, lat, points[i].lon, points[i].lat);
      if (away <= bestAway) { best = points[i]; bestAway = away; }
    }
    return best;
  }

  function within(points, lon, lat, maxDeg) {
    var out = [];
    for (var i = 0; i < points.length; i++) {
      var away = angleBetween(lon, lat, points[i].lon, points[i].lat);
      if (away <= maxDeg) { out.push({ point: points[i], away: away }); }
    }
    out.sort(function (a, b) { return a.away - b.away; });
    return out.map(function (o) { return o.point; });
  }

  /* Points along the shortest path round the globe from A to B, as flat [lon, lat, lon, lat, ...]. */
  function arc(lonA, latA, lonB, latB, stepDeg) {
    function vec(lon, lat) {
      return [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
    }
    var a = vec(lonA, latA), b = vec(lonB, latB);
    var whole = angleBetween(lonA, latA, lonB, latB) * RAD;
    var steps = Math.max(1, Math.ceil(whole / ((stepDeg || 3) * RAD)));
    var out = [lonA, latA];
    for (var i = 1; i < steps; i++) {
      var t = i / steps, s = Math.sin(whole);
      var wa = s < 1e-9 ? 1 - t : Math.sin((1 - t) * whole) / s, wb = s < 1e-9 ? t : Math.sin(t * whole) / s;
      var x = a[0] * wa + b[0] * wb, y = a[1] * wa + b[1] * wb, z = a[2] * wa + b[2] * wb;
      out.push(Math.atan2(y, x) / RAD, Math.atan2(z, Math.sqrt(x * x + y * y)) / RAD);
    }
    out.push(lonB, latB);
    return out;
  }

  /* Is a place inside an outline? Counts crossings on the flat longitude and latitude pairs, which is right
     for these outlines because none of them crosses the 180 degree line. */
  function inShape(pts, lon, lat) {
    var hit = false;
    for (var i = 0, j = pts.length - 2; i < pts.length; j = i, i += 2) {
      if ((pts[i + 1] > lat) !== (pts[j + 1] > lat) &&
          lon < (pts[j] - pts[i]) * (lat - pts[i + 1]) / (pts[j + 1] - pts[i + 1]) + pts[i]) { hit = !hit; }
    }
    return hit;
  }

  /* ---------- drawing ---------- */

  function drawLand(ctx, cx, cy, R, land, view) {
    var farLon = wrapLon(view.lon + 180), farLat = -view.lat;      /* the place exactly behind the globe */
    for (var s = 0; s < land.length; s++) {
      var pts = land[s].points, any = false, prevBack = false, prevAngle = 0;
      ctx.beginPath();
      for (var k = 0; k < pts.length; k += 2) {
        var q = project(pts[k], pts[k + 1], view), x = q.x, y = q.y;
        var back = q.z <= 0, angle = Math.atan2(y, x);
        if (back) { x = Math.cos(angle); y = Math.sin(angle); } else { any = true; }
        if (k === 0) {
          ctx.moveTo(cx + x * R, cy + y * R);
        } else if (back && prevBack) {
          /* both ends are round the back: follow the edge of the disc the short way, not a chord across it */
          var turn = angle - prevAngle;
          while (turn > Math.PI) { turn -= TAU; }
          while (turn < -Math.PI) { turn += TAU; }
          ctx.arc(cx, cy, R, prevAngle, prevAngle + turn, turn < 0);
        } else {
          ctx.lineTo(cx + x * R, cy + y * R);
        }
        prevBack = back; prevAngle = angle;
      }
      if (!any) { continue; }
      ctx.closePath();
      ctx.fillStyle = land[s].ice ? '#EEF4FA' : '#4CAF6A';
      if (inShape(pts, farLon, farLat)) {
        /* This land wraps right round the back of the globe, so its outline runs the whole way round the edge
           of the disc and the path encloses the sea in the middle, not the land. Fill the other side of it. */
        ctx.moveTo(cx + R, cy);
        ctx.arc(cx, cy, R, 0, TAU);
        ctx.fill('evenodd');
      } else {
        ctx.fill();
      }
    }
  }

  /* Faint lines of longitude and latitude every 30 degrees, so the spin is easy to read over open ocean. */
  function drawGrid(ctx, cx, cy, R, view) {
    var a, b, q, pen;
    ctx.beginPath();
    for (a = -180; a < 180; a += 30) {
      pen = false;
      for (b = -85; b <= 85; b += 5) {
        q = project(a, b, view);
        if (q.z <= 0) { pen = false; continue; }
        if (pen) { ctx.lineTo(cx + q.x * R, cy + q.y * R); } else { ctx.moveTo(cx + q.x * R, cy + q.y * R); pen = true; }
      }
    }
    for (b = -60; b <= 60; b += 30) {
      pen = false;
      for (a = -180; a <= 180; a += 6) {
        q = project(a, b, view);
        if (q.z <= 0) { pen = false; continue; }
        if (pen) { ctx.lineTo(cx + q.x * R, cy + q.y * R); } else { ctx.moveTo(cx + q.x * R, cy + q.y * R); pen = true; }
      }
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function hexToRgb(hex) {
    var n = parseInt(String(hex).replace('#', ''), 16);
    return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255);
  }

  function drawPin(ctx, cx, cy, R, unit, pin, view, time, still) {
    if (!(pin.glow > 0.01)) { return; }
    var q = project(pin.lon, pin.lat, view);
    if (q.z <= 0.04) { return; }
    var a = pin.glow * Math.min(1, q.z / 0.25);          /* fade as the pin nears the edge of the disc */
    var x = cx + q.x * R, y = cy + q.y * R;
    var core = Math.max(5, unit * 0.026) * (pin.selected ? 1.25 : 1);
    var beat = still ? 0.5 : 0.5 + 0.5 * Math.sin(time * 2.6 + pin.lon);
    var halo = core * (3 + beat * 1.2);
    var rgb = hexToRgb(pin.colour || '#F4B942');
    var g = ctx.createRadialGradient(x, y, core * 0.4, x, y, halo);
    g.addColorStop(0, 'rgba(' + rgb + ',' + (0.75 * a) + ')');
    g.addColorStop(1, 'rgba(' + rgb + ',0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, halo, 0, TAU); ctx.fill();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgb(' + rgb + ')';
    ctx.beginPath(); ctx.arc(x, y, core, 0, TAU); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(x, y, core * 0.42, 0, TAU); ctx.fill();
    if (pin.selected) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, core * 2.1, 0, TAU); ctx.stroke();
      if (pin.label) {
        var size = Math.max(12, Math.round(unit * 0.055));
        ctx.font = '700 ' + size + "px 'Nunito Sans', system-ui, sans-serif";
        var w = ctx.measureText(pin.label).width + 14, h = size + 10;
        var lx = clamp(x - w / 2, 4, cx * 2 - w - 4), ly = y - core * 2.1 - h - 6;
        if (ly < 4) { ly = y + core * 2.1 + 6; }
        ctx.fillStyle = 'rgba(10,19,48,0.9)';
        ctx.beginPath();
        if (ctx.roundRect) { ctx.roundRect(lx, ly, w, h, 8); } else { ctx.rect(lx, ly, w, h); }
        ctx.fill();
        ctx.fillStyle = '#F7F9FC';
        ctx.textBaseline = 'middle';
        ctx.fillText(pin.label, lx + 7, ly + h / 2 + 1);
      }
    }
    ctx.globalAlpha = 1;
  }

  /* A trail: a dotted line along the shortest path from each place to the next. */
  function drawTrail(ctx, cx, cy, R, unit, trail, view) {
    if (!(trail.alpha > 0.01) || !trail.points || trail.points.length < 2) { return; }
    ctx.beginPath();
    for (var i = 1; i < trail.points.length; i++) {
      var a = trail.points[i - 1], b = trail.points[i], path = arc(a.lon, a.lat, b.lon, b.lat, 2), pen = false;
      for (var k = 0; k < path.length; k += 2) {
        var q = project(path[k], path[k + 1], view);
        if (q.z <= 0.02) { pen = false; continue; }
        if (pen) { ctx.lineTo(cx + q.x * R, cy + q.y * R); } else { ctx.moveTo(cx + q.x * R, cy + q.y * R); pen = true; }
      }
    }
    ctx.save();
    ctx.globalAlpha = trail.alpha;
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(2, unit * 0.012);
    ctx.setLineDash([1, Math.max(6, unit * 0.03)]);
    ctx.strokeStyle = trail.colour || '#FFFFFF';
    ctx.stroke();
    ctx.restore();
  }

  /* ---------- the live globe ---------- */

  function create(canvas, options) {
    options = options || {};
    var ctx = canvas.getContext('2d');
    var land = options.land || [];
    var still = !!options.reducedMotion;
    var globe = { view: { lon: 0, lat: 20 } };
    var pins = [], trails = [], size = 0, dpr = 1, cx = 0, cy = 0, R = 1, unit = 1, zoom = 1;
    var touches = {}, pinch = null;
    var drag = null, spin = { lon: 0, lat: 0 }, fly = null, time = 0, last = 0, running = true;

    function resize() {
      var css = canvas.clientWidth || 320;
      dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
      size = css;
      canvas.width = canvas.height = Math.round(css * dpr);
      cx = cy = css / 2;
      unit = css * 0.45;                         /* the radius of the whole globe: pins and labels are sized from it */
      R = unit * zoom;
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      var g = ctx.createRadialGradient(cx, cy, R - unit * 0.04, cx, cy, R + unit * 0.1);     /* the thin glow of the atmosphere */
      g.addColorStop(0, 'rgba(127,200,255,0.45)');
      g.addColorStop(1, 'rgba(127,200,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, R + unit * 0.1, 0, TAU); ctx.fill();
      g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      g.addColorStop(0, '#2E7AD1');
      g.addColorStop(0.6, '#1F5FAF');
      g.addColorStop(1, '#123C7A');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
      drawGrid(ctx, cx, cy, R, globe.view);
      drawLand(ctx, cx, cy, R, land, globe.view);
      g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.5, cx, cy, R * 1.02);   /* shade towards the edge */
      g.addColorStop(0, 'rgba(5,12,40,0)');
      g.addColorStop(1, 'rgba(5,12,40,0.5)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      for (var t = 0; t < trails.length; t++) { drawTrail(ctx, cx, cy, R, unit, trails[t], globe.view); }
      ctx.restore();
      var chosen = null;
      for (var i = 0; i < pins.length; i++) {
        if (pins[i].selected) { chosen = pins[i]; } else { drawPin(ctx, cx, cy, R, unit, pins[i], globe.view, time, still); }
      }
      if (chosen) { drawPin(ctx, cx, cy, R, unit, chosen, globe.view, time, still); }      /* the chosen pin goes on top */
    }

    function step(dt) {
      if (fly) {
        fly.t = Math.min(1, fly.t + dt / fly.secs);
        var e = fly.t < 0.5 ? 2 * fly.t * fly.t : 1 - Math.pow(-2 * fly.t + 2, 2) / 2;
        globe.view.lon = wrapLon(fly.fromLon + fly.turn * e);
        globe.view.lat = fly.fromLat + (fly.toLat - fly.fromLat) * e;
        if (fly.t >= 1) { fly = null; }
      } else if (!drag && (Math.abs(spin.lon) > 0.5 || Math.abs(spin.lat) > 0.5)) {
        globe.view.lon = wrapLon(globe.view.lon + spin.lon * dt);                    /* keep turning after a flick */
        globe.view.lat = clamp(globe.view.lat + spin.lat * dt, -MAX_TILT, MAX_TILT);
        var slow = Math.exp(-dt * 3);
        spin.lon *= slow; spin.lat *= slow;
      }
    }

    function frame(now) {
      if (!running) { return; }
      var dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now; time += dt;
      if (canvas.clientWidth && canvas.clientWidth !== size) { resize(); }
      step(dt);
      if (options.onFrame) { options.onFrame(dt); }
      draw();
      window.requestAnimationFrame(frame);
    }

    function local(ev) {
      var box = canvas.getBoundingClientRect();
      return { x: ev.clientX - box.left, y: ev.clientY - box.top };
    }

    function pinsAt(clientX, clientY) {
      var p = local({ clientX: clientX, clientY: clientY });
      var ux = (p.x - cx) / R, uy = (p.y - cy) / R;
      var place = unproject(ux, uy, globe.view);
      if (!place) { return []; }
      /* a tap this many pixels wide covers more of the globe near the edge, where the surface turns away */
      var facing = Math.max(0.3, Math.sqrt(Math.max(0, 1 - ux * ux - uy * uy)));
      var reach = (TAP_PX / R) / RAD / facing;
      var showing = pins.filter(function (pin) { return pin.glow > 0.05 && project(pin.lon, pin.lat, globe.view).z > 0.04; });
      var hits = within(showing, place.lon, place.lat, reach);
      if (hits.length < 2) { return hits; }
      /* one pin clearly under the finger wins; pins about as close as each other are all offered */
      var first = angleBetween(place.lon, place.lat, hits[0].lon, hits[0].lat);
      return hits.filter(function (pin, i) {
        return i === 0 || angleBetween(place.lon, place.lat, pin.lon, pin.lat) - first < reach * 0.4;
      });
    }
    function pinAt(clientX, clientY) { return pinsAt(clientX, clientY)[0] || null; }

    function setZoom(z) {
      var next = clamp(z, 1, MAX_ZOOM);
      if (next === zoom) { return; }
      zoom = next;
      R = unit * zoom;
      if (options.onZoom) { options.onZoom(zoom); }
    }
    function spread() {
      var ids = Object.keys(touches);
      if (ids.length < 2) { return 0; }
      var a = touches[ids[0]], b = touches[ids[1]];
      return Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2));
    }

    function down(ev) {
      if (ev.button !== undefined && ev.button > 0) { return; }
      var p = local(ev);
      touches[ev.pointerId === undefined ? 'mouse' : ev.pointerId] = p;
      fly = null; spin.lon = spin.lat = 0;
      if (Object.keys(touches).length >= 2) {                  /* two fingers: pinch to zoom, not a drag or a tap */
        pinch = { spread: spread() || 1, zoom: zoom };
        drag = null;
        return;
      }
      drag = { x: p.x, y: p.y, startX: p.x, startY: p.y, moved: 0, at: Date.now(), id: ev.pointerId };
      if (canvas.setPointerCapture && ev.pointerId !== undefined) { try { canvas.setPointerCapture(ev.pointerId); } catch (err) { /* older browsers */ } }
      canvas.classList.add('is-dragging');
    }
    function move(ev) {
      var key = ev.pointerId === undefined ? 'mouse' : ev.pointerId;
      if (touches[key]) { touches[key] = local(ev); }
      if (pinch) {
        setZoom(pinch.zoom * spread() / pinch.spread);
        if (ev.cancelable) { ev.preventDefault(); }
        return;
      }
      if (!drag) {
        canvas.style.cursor = pinAt(ev.clientX, ev.clientY) ? 'pointer' : '';
        return;
      }
      var p = local(ev), dx = p.x - drag.x, dy = p.y - drag.y;
      var now = Date.now(), dt = Math.max(0.008, (now - (drag.moveAt || drag.at)) / 1000);
      var dLon = -(dx / R) / RAD, dLat = (dy / R) / RAD;
      globe.view.lon = wrapLon(globe.view.lon + dLon);
      globe.view.lat = clamp(globe.view.lat + dLat, -MAX_TILT, MAX_TILT);
      spin.lon = clamp(dLon / dt, -400, 400);
      spin.lat = clamp(dLat / dt, -400, 400);
      drag.moved += Math.abs(dx) + Math.abs(dy);
      drag.x = p.x; drag.y = p.y; drag.moveAt = now;
      if (ev.cancelable) { ev.preventDefault(); }
    }
    function up(ev) {
      delete touches[ev.pointerId === undefined ? 'mouse' : ev.pointerId];
      if (pinch) {
        if (Object.keys(touches).length < 2) { pinch = null; touches = {}; }
        return;
      }
      if (!drag) { return; }
      var wasTap = drag.moved < 8 && Date.now() - drag.at < 600;
      var stale = Date.now() - (drag.moveAt || drag.at) > 120;
      drag = null;
      canvas.classList.remove('is-dragging');
      if (wasTap || stale || still) { spin.lon = spin.lat = 0; }
      if (wasTap && options.onPick) { var hits = pinsAt(ev.clientX, ev.clientY); options.onPick(hits[0] || null, hits); }
    }
    function key(ev) {
      if (ev.key === '+' || ev.key === '=') { setZoom(zoom * 1.5); ev.preventDefault(); return; }
      if (ev.key === '-' || ev.key === '_') { setZoom(zoom / 1.5); ev.preventDefault(); return; }
      var by = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[ev.key];
      if (!by) { return; }
      fly = null;
      globe.view.lon = wrapLon(globe.view.lon + by[0] / zoom);
      globe.view.lat = clamp(globe.view.lat + by[1] / zoom, -MAX_TILT, MAX_TILT);
      ev.preventDefault();
    }

    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', function () { drag = null; pinch = null; touches = {}; canvas.classList.remove('is-dragging'); });
    canvas.addEventListener('keydown', key);
    if (typeof window !== 'undefined') { window.addEventListener('resize', resize); }

    globe.setPins = function (list) { pins = list || []; };
    globe.setTrails = function (list) { trails = list || []; };
    globe.setZoom = setZoom;
    globe.zoomBy = function (factor) { setZoom(zoom * factor); };
    globe.zoom = function () { return zoom; };
    globe.pinsAt = pinsAt;
    globe.resize = resize;
    globe.pinAt = pinAt;
    globe.draw = draw;
    globe.flyTo = function (lon, lat, ms) {
      var toLat = clamp(lat, -MAX_TILT, MAX_TILT);
      if (still || ms === 0) { globe.view.lon = wrapLon(lon); globe.view.lat = toLat; fly = null; return; }
      var turn = wrapLon(lon - globe.view.lon);
      spin.lon = spin.lat = 0;
      fly = { fromLon: globe.view.lon, turn: turn, fromLat: globe.view.lat, toLat: toLat, t: 0, secs: (ms || 900) / 1000 };
    };
    globe.stop = function () { running = false; };

    resize();
    draw();
    if (typeof window !== 'undefined' && window.requestAnimationFrame) { window.requestAnimationFrame(frame); }
    return globe;
  }

  return {
    project: project, unproject: unproject, angleBetween: angleBetween, nearest: nearest, within: within, arc: arc,
    inShape: inShape,
    wrapLon: wrapLon, create: create, MAX_TILT: MAX_TILT, MAX_ZOOM: MAX_ZOOM
  };
}));
