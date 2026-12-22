/*!
 * space-draw.js  -  Ellis Knowledge Studio, Space Explorer
 * Path: /space/assets/space-draw.js
 *
 * Paints the view out of the ship's window on a 2D canvas. Every body is drawn
 * from the "look" in its body file, so a new body needs no drawing code.
 * Feature positions come from a random generator seeded by the body id, so a
 * body looks the same on every visit.
 *
 *   SpaceDraw.orbit(ctx, w, h, body, tSeconds)       the body from orbit, slowly turning
 *   SpaceDraw.region(ctx, w, h, region, tSeconds, opts)  flying through a region: a few drifting rocks, the stars, the far-off Sun
 *   SpaceDraw.journey(ctx, w, h, scene)              the trip between bodies: still stars, the world ahead growing, the ship's hull
 *   SpaceDraw.descent(ctx, w, h, body, altitudeKm)   falling through the atmosphere to the end point
 *   SpaceDraw.map(ctx, w, h, view)                   the map: every world where it is on view.jd, seen from above
 *   SpaceDraw.scaleBar(kmPerPx, maxPx)               a round length (1, 2 or 5 followed by noughts) for the map's scale bar
 *
 * Needs SpaceEngine (for descent readings). No template literals, no libraries.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(require('./space-engine.js')); }
  else { root.SpaceDraw = factory(root.SpaceEngine); }
}(typeof self !== 'undefined' ? self : this, function (Engine) {
  'use strict';

  var TAU = Math.PI * 2;

  /* ---------- small helpers ---------- */
  function seedFrom(text) {
    var h = 2166136261;
    for (var i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function rgb(hex) {
    var s = String(hex).replace('#', '');
    if (s.length === 3) { s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2]; }
    var n = parseInt(s, 16);
    if (isNaN(n)) { return [128, 128, 128]; }
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgba(hex, a) { var c = rgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function feature(body, kind) {
    for (var i = 0; i < body.look.features.length; i++) {
      if (body.look.features[i].kind === kind) { return body.look.features[i]; }
    }
    return null;
  }

  /* ---------- stars ---------- */
  var STARS = (function () {
    var r = rng(20261126), out = [];
    for (var i = 0; i < 170; i++) {
      out.push({ x: r(), y: r(), s: 0.4 + r() * 1.3, p: r() * TAU, warm: r() < 0.18 });
    }
    return out;
  }());

  function space(ctx, w, h) {
    var g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#02040C');
    g.addColorStop(1, '#070D22');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  function stars(ctx, w, h, t, alpha) {
    if (alpha <= 0) { return; }
    for (var i = 0; i < STARS.length; i++) {
      var s = STARS[i];
      var tw = 0.65 + 0.35 * Math.sin(s.p + t * 1.3);
      ctx.fillStyle = s.warm ? 'rgba(255,226,170,' + (alpha * tw) + ')' : 'rgba(255,255,255,' + (alpha * tw) + ')';
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.s, 0, TAU);
      ctx.fill();
    }
  }

  /* ---------- the body as a globe ---------- */
  /* Features sit at a longitude and latitude on the globe and turn with it. */
  function globePoint(cx, cy, R, lon, lat, rot) {
    var a = lon - rot;
    var front = Math.cos(a) * Math.cos(lat);
    return { x: cx + R * Math.sin(a) * Math.cos(lat), y: cy - R * Math.sin(lat), front: front };
  }

  function spots(ctx, cx, cy, R, rot, rand, count, sizeMin, sizeMax, draw) {
    for (var i = 0; i < count; i++) {
      var lon = rand() * TAU, lat = (rand() - 0.5) * 2.4, size = lerp(sizeMin, sizeMax, rand()) * R;
      var stretch = 0.7 + rand() * 0.9, tilt = (rand() - 0.5) * 1.2;
      var p = globePoint(cx, cy, R, lon, lat, rot);
      if (p.front <= 0.02) { continue; }
      draw(p.x, p.y, size * (0.25 + 0.75 * p.front), size * stretch * (0.5 + 0.5 * Math.cos(lat)), tilt, p.front, i);
    }
  }

  /* The real map of the world in orbit, kept as a picture. Painting a detailed map is the slowest part of a
     frame, and the globe turns slowly, so the map is only painted again once it has turned far enough to move
     by about a pixel; in between, the saved picture is put down. This keeps slow tablets smooth however fine
     the outlines are. Returns {canvas, pad, side}, or null where a picture cannot be kept (then the caller
     paints the map directly, as before). */
  var layer = null;
  function mapLayer(ctx, R, body, rot) {
    if (typeof document === 'undefined' || !ctx.getTransform || !hasMap(body)) { return null; }
    var m = ctx.getTransform(), scale = m && Math.sqrt(m.a * m.a + m.b * m.b);
    if (!scale || !isFinite(scale)) { return null; }
    var pad = 2, side = (R + pad) * 2, px = Math.ceil(side * scale);
    if (px < 8 || px > 4096) { return null; }
    if (!layer) {
      layer = { canvas: document.createElement('canvas') };
      layer.ctx = layer.canvas.getContext && layer.canvas.getContext('2d');
    }
    if (!layer.ctx) { return null; }
    var fresh = layer.id === body.id && layer.R === R && layer.scale === scale &&
      Math.abs(rot - layer.rot) * R * scale < 0.75;
    if (!fresh) {
      if (layer.canvas.width !== px) { layer.canvas.width = px; layer.canvas.height = px; }
      layer.ctx.setTransform(1, 0, 0, 1, 0, 0);
      layer.ctx.clearRect(0, 0, px, px);
      layer.ctx.setTransform(scale, 0, 0, scale, 0, 0);
      body.look.features.forEach(function (ft, index) {
        if (ft.kind !== 'land' && ft.kind !== 'craters') { return; }
        var real = mappedFor(body, index);
        if (real.length) { outlines(layer.ctx, R + pad, R + pad, R, real, ft.colour, rot, 0, ft.kind === 'craters'); }
      });
      layer.id = body.id; layer.R = R; layer.scale = scale; layer.rot = rot;
    }
    layer.pad = pad; layer.side = side;
    return layer;
  }

  function globe(ctx, cx, cy, R, body, t, open) {
    var look = body.look, rand, f;
    var rot = t * 0.05;
    /* a world with real rings is tipped towards the ship by its real tilt (or by "open", in radians, on the way in),
       so the rings open out and the cloud belts curve to match; every other world is seen from over its equator */
    var real = realRings(body), tip = real ? (open === undefined ? ringOpen(real) : open) : 0;

    f = feature(body, 'glow');
    if (f) {
      var halo = ctx.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * (1.1 + f.amount * 0.5));
      halo.addColorStop(0, rgba(f.colour, 0.55 * Math.min(1, f.amount * 2)));
      halo.addColorStop(1, rgba(f.colour, 0));
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(cx, cy, R * (1.1 + f.amount * 0.5), 0, TAU); ctx.fill();
    }

    var rings = feature(body, 'rings');
    if (real) { ringsToScale(ctx, cx, cy, R, body, real, tip, true); }
    else if (rings) { ringHalf(ctx, cx, cy, R, rings, true); }

    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
    ctx.fillStyle = look.base;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

    f = feature(body, 'bands');
    if (f && f.belts) {
      /* real, named belts at their true latitudes, with any storms (spots) on top, turning with the globe */
      belts(ctx, cx, cy, R, f, tip);
      outlines(ctx, cx, cy, R, mappedFor(body, body.look.features.indexOf(f)), f.colour, rot, tip, false);
    } else if (f) {
      rand = rng(seedFrom(body.id + 'bands'));
      var y = cy - R;
      while (y < cy + R) {
        var bh = R * (0.05 + rand() * 0.13);
        ctx.fillStyle = rgba(f.colour, f.amount * (0.25 + rand() * 0.75));
        ctx.fillRect(cx - R, y, R * 2, bh * 0.7);
        y += bh;
      }
    }

    /* land and craters, in the order the body file lists them. A feature with real shapes or spots is drawn
       from its map; one without is scattered at random (used as fine texture, or until a map is added). */
    var kept = mapLayer(ctx, R, body, rot), blitted = false;
    body.look.features.forEach(function (ft, index) {
      if (ft.kind !== 'land' && ft.kind !== 'craters') { return; }
      var real = mappedFor(body, index);
      if (real.length && kept) {
        /* the whole real map is one saved picture: put it down where its first feature comes in the list */
        if (!blitted) { ctx.drawImage(kept.canvas, cx - R - kept.pad, cy - R - kept.pad, kept.side, kept.side); blitted = true; }
      } else if (real.length) {
        outlines(ctx, cx, cy, R, real, ft.colour, rot, 0, ft.kind === 'craters');
      } else if (ft.kind === 'land') {
        rand = rng(seedFrom(body.id + 'land' + index));
        ctx.fillStyle = ft.colour;
        spots(ctx, cx, cy, R, -rot, rand, Math.round(10 + ft.amount * 40), 0.08, 0.3, function (x, yy, rx, ry, tilt) {
          ctx.beginPath(); ctx.ellipse(x, yy, rx, ry, tilt, 0, TAU); ctx.fill();
        });
      } else {
        rand = rng(seedFrom(body.id + 'craters' + index));
        var fine = hasMap(body);                  /* beside a real map, random craters are only fine texture */
        spots(ctx, cx, cy, R, -rot, rand, Math.round(20 + ft.amount * 70), fine ? 0.006 : 0.015, fine ? 0.028 : 0.09, function (x, yy, rx, ry) {
          var r = Math.min(rx, ry * 1.2);
          ctx.fillStyle = rgba(ft.colour, 0.85);
          ctx.beginPath(); ctx.ellipse(x, yy, rx, r, 0, 0, TAU); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.28)';
          ctx.lineWidth = Math.max(0.6, r * 0.18);
          ctx.beginPath(); ctx.ellipse(x, yy, rx, r, 0, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
        });
      }
    });

    f = feature(body, 'clouds');
    if (f) {
      rand = rng(seedFrom(body.id + 'clouds'));
      ctx.fillStyle = rgba(f.colour, 0.55);
      spots(ctx, cx, cy, R, rot * 1.6 + 1, rand, Math.round(8 + f.amount * 40), 0.08, 0.26, function (x, yy, rx, ry, tilt) {
        ctx.beginPath(); ctx.ellipse(x, yy, rx * 1.5, ry * 0.32, tilt * 0.3, 0, TAU); ctx.fill();
      });
    }

    if (real) { ringShadowOnGlobe(ctx, cx, cy, R, body, real, tip); }

    /* day and night: light comes from the upper left. A star makes its own light, so it has no night side. */
    if (body.type !== 'star') {
      var shade = ctx.createRadialGradient(cx - R * 0.45, cy - R * 0.4, R * 0.15, cx - R * 0.1, cy - R * 0.05, R * 1.25);
      shade.addColorStop(0, 'rgba(255,255,255,0.14)');
      shade.addColorStop(0.45, rgba(look.shade, 0));
      shade.addColorStop(0.85, rgba(look.shade, 0.82));
      shade.addColorStop(1, 'rgba(0,0,8,0.94)');
      ctx.fillStyle = shade;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    }
    ctx.restore();

    if (real) { ringsToScale(ctx, cx, cy, R, body, real, tip, false); }
    else if (rings) { ringHalf(ctx, cx, cy, R, rings, false); }
  }

  /* A feature's real shapes and spots as outlines, worked out once per body and kept. */
  var mappedCache = {};
  function mappedFor(body, index) {
    var key = body.id + ':' + index;
    if (!mappedCache[key]) {
      var real = (body.look.features[index].shapes || []).length;       /* the real outlines come first in the list */
      mappedCache[key] = Engine.mappedOutlines(body, body.look.features[index]).map(function (o, i) {
        /* each point as a direction from the centre of the globe, worked out once, so that turning the globe
           every frame needs no sines or cosines per point: [x, z, y, x, z, y, ...] */
        var RAD = Math.PI / 180, vec = new Array(o.points.length / 2 * 3);
        for (var k = 0, j = 0; k < o.points.length; k += 2, j += 3) {
          var lon = o.points[k] * RAD, lat = o.points[k + 1] * RAD;
          vec[j] = Math.cos(lat) * Math.sin(lon); vec[j + 1] = Math.cos(lat) * Math.cos(lon); vec[j + 2] = Math.sin(lat);
        }
        return { points: o.points, vec: vec, colour: o.colour, real: i < real, at: i };
      });
      /* real outlines never overlap, so their order does not matter: put those of one colour side by side,
         so that outlines() can fill each colour as a single path */
      mappedCache[key].sort(function (a, b) {
        if (a.real && b.real && a.colour !== b.colour) { return String(a.colour) < String(b.colour) ? -1 : 1; }
        return a.at - b.at;
      });
    }
    return mappedCache[key];
  }
  function hasMap(body) {
    for (var i = 0; i < body.look.features.length; i++) { if (mappedFor(body, i).length) { return true; } }
    return false;
  }

  /* Is a place inside an outline? Counts crossings on the flat longitude and latitude pairs. An outline that
     crosses the 180 degree line and comes back (a spot that straddles it, such as Pluto's heart) is first laid out
     flat by carrying its longitudes on past 180; without that it looked like a band right round the globe. An
     outline that never crosses the line, or that circles a pole, is counted exactly as before. */
  function inShape(pts, lon, lat) {
    var n = pts.length, i, j, d, jumps = 0, drift = 0;
    for (i = 0, j = n - 2; i < n; j = i, i += 2) {
      d = pts[i] - pts[j];
      if (d > 180) { jumps++; drift -= 360; } else if (d < -180) { jumps++; drift += 360; }
    }
    if (!jumps || drift !== 0) { return crossings(pts, lon, lat, false); }
    return crossings(pts, lon, lat, true) || crossings(pts, lon + 360, lat, true) || crossings(pts, lon - 360, lat, true);
  }
  function crossings(pts, lon, lat, unwrap) {
    var hit = false, n = pts.length, off = 0, xj = pts[n - 2], yj = pts[n - 1], xi, yi, d, i;
    if (unwrap) {
      /* where the last point sits once the outline has been carried round from the first */
      for (i = 2; i < n; i += 2) { d = pts[i] - pts[i - 2]; if (d > 180) { off -= 360; } else if (d < -180) { off += 360; } }
      xj += off; off = 0;
    }
    for (i = 0; i < n; i += 2) {
      if (unwrap && i > 0) { d = pts[i] - pts[i - 2]; if (d > 180) { off -= 360; } else if (d < -180) { off += 360; } }
      xi = pts[i] + off; yi = pts[i + 1];
      if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) { hit = !hit; }
      xj = xi; yj = yi;
    }
    return hit;
  }

  /* Real outlines (continents) on the turning globe: north is up and the surface moves west to east.
     A point round the back is slid to the edge of the disc, so an outline that wraps over the horizon
     still closes cleanly along the limb. rot turns the globe; tilt (optional) tips it towards us. */
  function outlines(ctx, cx, cy, R, list, colour, rot, tilt, rim) {
    var RAD = Math.PI / 180, ct = Math.cos(tilt || 0), st = Math.sin(tilt || 0), cr = Math.cos(rot), sr = Math.sin(rot);
    /* the place exactly behind the globe, as longitude and latitude in degrees */
    var farLat = Math.asin(Math.max(-1, Math.min(1, -st))) / RAD;
    var farLon = ((ct >= 0 ? 180 : 0) - rot / RAD) % 360;
    if (farLon > 180) { farLon -= 360; } else if (farLon < -180) { farLon += 360; }
    /* Real outlines never overlap, so those of one colour are gathered into a single path and filled together:
       hundreds of separate fills are what makes a detailed map slow on a tablet. open is the colour of the path
       being gathered, or null. */
    var open = null;
    function flush() { if (open !== null) { ctx.fillStyle = open; ctx.fill(); open = null; } }
    for (var s = 0; s < list.length; s++) {
      var pts = list[s].points, vec = list[s].vec, k, j, any = false;
      /* is any of it on the side facing us? If not, leave it out altogether */
      for (j = 0; j < vec.length && !any; j += 3) {
        any = vec[j + 2] * st + (vec[j + 1] * cr - vec[j] * sr) * ct > 0;
      }
      if (!any) { continue; }
      var fill = list[s].colour || colour;
      var wraps = !rim && inShape(pts, farLon, farLat);
      var alone = rim || wraps || !list[s].real;
      if (alone || open !== fill) { flush(); ctx.beginPath(); }
      var prevBack = false, prevAngle = 0, lastX = 0, lastY = 0;
      for (k = 0, j = 0; k < pts.length; k += 2, j += 3) {
        /* turn the globe by rot, then tilt it so latitude tilt (radians) faces us, then flip y for the screen */
        var x = vec[j] * cr + vec[j + 1] * sr, z0 = vec[j + 1] * cr - vec[j] * sr;
        var y = -(vec[j + 2] * ct - z0 * st), z = vec[j + 2] * st + z0 * ct;
        var back = z <= 0, angle = 0;
        if (back) { angle = Math.atan2(y, x); x = Math.cos(angle); y = Math.sin(angle); }
        var px = cx + x * R, py = cy + y * R;
        /* a point that lands less than half a pixel from the last one drawn adds nothing we can see: leave it out */
        if (k > 0 && k < pts.length - 2 && !back && !prevBack && Math.abs(px - lastX) + Math.abs(py - lastY) < 0.5) { continue; }
        lastX = px; lastY = py;
        if (k === 0) {
          ctx.moveTo(px, py);
        } else if (back && prevBack) {
          /* both ends are round the back: follow the edge of the disc, the short way, not a chord across it */
          var turn = angle - prevAngle;
          while (turn > Math.PI) { turn -= TAU; }
          while (turn < -Math.PI) { turn += TAU; }
          ctx.arc(cx, cy, R, prevAngle, prevAngle + turn, turn < 0);
        } else {
          ctx.lineTo(px, py);
        }
        prevBack = back; prevAngle = angle;
      }
      ctx.closePath();
      if (!alone) { open = fill; continue; }
      ctx.fillStyle = fill;
      if (wraps) {
        /* This land wraps right round the back of the globe, so its outline runs the whole way round the edge
           of the disc and the path encloses the sea in the middle, not the land. Fill the other side of it.
           (The same fix as drawLand() in /history/assets/globe.js.) */
        ctx.moveTo(cx + R, cy);
        ctx.arc(cx, cy, R, 0, TAU);
        ctx.fill('evenodd');
      } else {
        ctx.fill();
      }
      if (rim) {                                  /* a crater wall catching the light */
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = Math.max(0.8, R * 0.006);
        ctx.stroke();
      }
    }
    flush();
  }

  /* Real cloud belts on the globe. The part of the globe we can see that lies north of one latitude is added
     to the current path: it is the area of the disc above the near side of that circle of latitude. A belt is
     then the area north of its bottom edge but not north of its top edge (an even-odd fill of the two).
     tilt (radians) tips the globe as in outlines(); the caller has already clipped to the disc. */
  function northOf(ctx, cx, cy, R, latDeg, tilt) {
    var lat = Math.max(-89.9, Math.min(89.9, latDeg)) * Math.PI / 180;
    var ct = Math.cos(tilt), st = Math.sin(tilt), sl = Math.sin(lat), cl = Math.cos(lat);
    var c = -sl * st / (cl * ct);                 /* the circle faces us where cos(longitude) is above this */
    var far = R * 3, k, n = 48;
    function px(lon) { return cx + R * cl * Math.sin(lon); }
    function py(lon) { return cy - R * (sl * ct - cl * Math.cos(lon) * st); }
    if (c >= 1) {                                 /* the whole circle is round the back */
      if (tilt > lat) { ctx.rect(cx - far, cy - far, far * 2, far * 2); }
      return;
    }
    if (c <= -1) {                                /* the whole circle faces us, ringing the pole we can see */
      ctx.moveTo(px(0), py(0));
      for (k = 1; k < n; k++) { ctx.lineTo(px(k / n * TAU), py(k / n * TAU)); }
      ctx.closePath();
      if (st < 0) { ctx.rect(cx - far, cy - far, far * 2, far * 2); }   /* south pole: north is everything outside the ring */
      return;
    }
    var reach = Math.acos(c);
    ctx.moveTo(px(-reach), py(-reach));
    for (k = 1; k <= n; k++) { ctx.lineTo(px(-reach + k / n * reach * 2), py(-reach + k / n * reach * 2)); }
    ctx.lineTo(cx + far, py(reach));
    ctx.lineTo(cx + far, cy - far);
    ctx.lineTo(cx - far, cy - far);
    ctx.lineTo(cx - far, py(-reach));
    ctx.closePath();
  }
  function belts(ctx, cx, cy, R, f, tilt) {
    var alpha = clamp01(0.4 + f.amount * 0.6);
    for (var i = 0; i < f.belts.length; i++) {
      ctx.beginPath();
      northOf(ctx, cx, cy, R, f.belts[i].latBottom, tilt);
      northOf(ctx, cx, cy, R, f.belts[i].latTop, tilt);
      ctx.fillStyle = rgba(f.belts[i].colour || f.colour, alpha);
      ctx.fill('evenodd');
    }
  }

  function ringHalf(ctx, cx, cy, R, f, back) {
    ctx.save();
    ctx.strokeStyle = rgba(f.colour, 0.3 + f.amount * 0.5);
    for (var i = 0; i < 4; i++) {
      ctx.lineWidth = R * 0.07;
      ctx.beginPath();
      ctx.ellipse(cx, cy, R * (1.4 + i * 0.16), R * (0.34 + i * 0.04), -0.25,
        back ? Math.PI : 0, back ? TAU : Math.PI);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------- real rings, drawn to scale ---------- */
  /* A 'rings' feature with real, named rings (km from the planet's centre) is drawn to scale against the globe,
     whose own radius is half facts.diameter.value. The rings lie in the plane of the equator, tipped towards the
     ship by the feature's tiltDeg, so each ring edge is an ellipse: the far half is drawn behind the globe and
     the near half in front. Each ring is painted at its own opacity (worked out in the body file from its
     published optical depth), so a dense ring is bright and solid, a thin one is faint, and a gap is just the
     space between two rings. A ring whose opacity is null (no published figure) is not drawn. */
  var RING_FIT = 0.05;               /* the orbit view is fitted round every ring at least this opaque; fainter ones may run off the window */
  var LIGHT = [-0.8, 0.25, 0.55];    /* the way to the Sun, for ring shadows: from the left, a little above, and towards the ship */
  function realRings(body) {
    var f = feature(body, 'rings');
    return (f && Array.isArray(f.rings) && f.rings.length && body.facts.diameter.value > 0) ? f : null;
  }
  function ringOpen(f) { return Math.max(0.5, Math.min(90, f.tiltDeg > 0 ? f.tiltDeg : 0)) * Math.PI / 180; }
  /* How far the rings the view is fitted round reach, in globe radii (1 when there are none). */
  function ringReach(body, f) {
    var far = 0;
    f.rings.forEach(function (rg) { if (rg.opacity !== null && rg.opacity >= RING_FIT) { far = Math.max(far, rg.outerKm); } });
    return Math.max(1, far / (body.facts.diameter.value / 2));
  }
  /* The globe's radius on screen in orbit: three tenths of the shorter side, or less so that real rings fit. */
  function orbitRadius(w, h, body) {
    var R = Math.min(w, h) * 0.3, f = body ? realRings(body) : null;
    if (f) {
      var far = ringReach(body, f);
      if (far > 1) { R = Math.min(R, w * 0.48 / far, h * 0.46 / (far * Math.sin(ringOpen(f)))); }
    }
    return R;
  }
  /* The rings as plain pieces to paint, inside to outside: a ring with brightness steps becomes one piece a step. */
  function ringPieces(f) {
    var out = [];
    f.rings.forEach(function (rg) {
      var colour = rg.colour || f.colour;
      if (rg.opacity === null) { return; }
      if (!Array.isArray(rg.steps) || !rg.steps.length) { out.push({ inner: rg.innerKm, outer: rg.outerKm, opacity: rg.opacity, colour: colour }); return; }
      if (rg.steps[0][0] > rg.innerKm) { out.push({ inner: rg.innerKm, outer: rg.steps[0][0], opacity: rg.opacity, colour: colour }); }
      for (var k = 0; k < rg.steps.length; k++) {
        out.push({ inner: rg.steps[k][0], outer: k + 1 < rg.steps.length ? rg.steps[k + 1][0] : rg.outerKm, opacity: rg.steps[k][1], colour: colour });
      }
    });
    return out;
  }
  /* The far (back) or near half of the band between two ring edges, added to the current path. a and b are the
     edges' radii in pixels; squash is the sine of the angle the rings are opened by. */
  function halfBand(ctx, cx, cy, a, b, squash, back) {
    ctx.ellipse(cx, cy, b, b * squash, 0, back ? Math.PI : 0, back ? TAU : Math.PI);
    ctx.ellipse(cx, cy, a, a * squash, 0, back ? TAU : Math.PI, back ? Math.PI : 0, true);
    ctx.closePath();
  }
  function paintRings(ctx, cx, cy, R, body, f, tip, back) {
    var Rp = body.facts.diameter.value / 2, k = R / Rp, squash = Math.sin(tip), i;
    var pieces = ringPieces(f);
    for (i = 0; i < pieces.length; i++) {
      if (!(pieces[i].opacity > 0)) { continue; }
      ctx.fillStyle = rgba(pieces[i].colour, pieces[i].opacity);
      ctx.beginPath();
      halfBand(ctx, cx, cy, pieces[i].inner * k, pieces[i].outer * k, squash, back);
      ctx.fill();
    }
    /* the planet's shadow, lying across the rings on the side away from the Sun. In the plane of the rings the
       shadow is half an ellipse: as wide as the planet, and stretched away from the Sun the lower the Sun is. */
    var a = LIGHT[0], b = LIGHT[1] * Math.sin(tip) - LIGHT[2] * Math.cos(tip), q = a * a + b * b;
    if (q <= 0 || q >= 0.9999) { return; }
    var reachKm = Rp / Math.sqrt(1 - q), n = Math.sqrt(q), dx = -a / n, dy = -b / n;
    for (i = 0; i < f.rings.length; i++) {
      if (!(f.rings[i].opacity > 0)) { continue; }
      ctx.save();
      ctx.beginPath();
      halfBand(ctx, cx, cy, f.rings[i].innerKm * k, f.rings[i].outerKm * k, squash, back);
      ctx.clip();
      ctx.beginPath();
      for (var j = 0; j <= 32; j++) {
        var th = -Math.PI / 2 + Math.PI * j / 32;
        var u = Math.cos(th) * reachKm * dx - Math.sin(th) * Rp * dy, v = Math.cos(th) * reachKm * dy + Math.sin(th) * Rp * dx;
        if (j === 0) { ctx.moveTo(cx + u * k, cy - v * squash * k); } else { ctx.lineTo(cx + u * k, cy - v * squash * k); }
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(0,0,8,0.88)';
      ctx.fill();
      ctx.restore();
    }
  }
  /* The rings kept as two saved pictures (far half, near half), as mapLayer() keeps a map: rings do not turn, so
     in orbit they are painted once and then only put down. While the view is still changing (the way in), or
     where a picture cannot be kept, they are painted directly. */
  var ringKept = { back: null, front: null }, ringSeen = { back: '', front: '' };
  function ringsToScale(ctx, cx, cy, R, body, f, tip, back) {
    var which = back ? 'back' : 'front';
    var m = (typeof document !== 'undefined' && ctx.getTransform && ctx.canvas) ? ctx.getTransform() : null;
    var W = m ? ctx.canvas.width : 0, H = m ? ctx.canvas.height : 0;
    if (!m || !(W > 0) || !(H > 0) || W * H > 4096 * 4096) { paintRings(ctx, cx, cy, R, body, f, tip, back); return; }
    var key = [body.id, cx, cy, R, tip, W, H, m.a, m.b, m.c, m.d, m.e, m.f].join(',');
    var kept = ringKept[which];
    if (!kept || kept.key !== key) {
      if (ringSeen[which] !== key) {              /* the first frame of a new view: it may change again at once */
        ringSeen[which] = key;
        paintRings(ctx, cx, cy, R, body, f, tip, back);
        return;
      }
      if (!kept) { kept = ringKept[which] = { canvas: document.createElement('canvas') }; kept.ctx = kept.canvas.getContext && kept.canvas.getContext('2d'); }
      if (!kept.ctx) { paintRings(ctx, cx, cy, R, body, f, tip, back); return; }
      if (kept.canvas.width !== W || kept.canvas.height !== H) { kept.canvas.width = W; kept.canvas.height = H; }
      kept.ctx.setTransform(1, 0, 0, 1, 0, 0);
      kept.ctx.clearRect(0, 0, W, H);
      kept.ctx.setTransform(m.a, m.b, m.c, m.d, m.e, m.f);
      paintRings(kept.ctx, cx, cy, R, body, f, tip, back);
      kept.key = key;
    }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(kept.canvas, 0, 0);
    ctx.restore();
  }
  /* The dark band the rings cast on the globe. Each ring edge is followed round the planet; from every point on
     it a line is run away from the Sun, and where that line meets the side of the globe facing the ship, the
     shadow falls. The caller has already clipped to the disc. */
  function ringShadowOnGlobe(ctx, cx, cy, R, body, f, tip) {
    var Rp = body.facts.diameter.value / 2, sB = Math.sin(tip), cB = Math.cos(tip), N = 96;
    function hit(r, phi) {
      var hx = r * Math.cos(phi), hy = r * Math.sin(phi) * sB, hz = -r * Math.sin(phi) * cB;
      var hs = hx * LIGHT[0] + hy * LIGHT[1] + hz * LIGHT[2], disc = hs * hs - (r * r - Rp * Rp);
      if (disc < 0) { return null; }
      var t = hs - Math.sqrt(disc);
      if (t <= 0 || hz - t * LIGHT[2] <= 0) { return null; }
      return [cx + (hx - t * LIGHT[0]) / Rp * R, cy - (hy - t * LIGHT[1]) / Rp * R];
    }
    f.rings.forEach(function (rg) {
      if (!(rg.opacity > 0) || rg.innerKm <= Rp) { return; }
      var outer = [], inner = [], any = false;
      function flush() {
        if (outer.length > 1) {
          var j;
          ctx.moveTo(outer[0][0], outer[0][1]);
          for (j = 1; j < outer.length; j++) { ctx.lineTo(outer[j][0], outer[j][1]); }
          for (j = inner.length - 1; j >= 0; j--) { ctx.lineTo(inner[j][0], inner[j][1]); }
          ctx.closePath();
          any = true;
        }
        outer = []; inner = [];
      }
      ctx.beginPath();
      for (var i = 0; i <= N; i++) {
        var o = hit(rg.outerKm, i / N * TAU), n = hit(rg.innerKm, i / N * TAU);
        if (o && n) { outer.push(o); inner.push(n); } else { flush(); }
      }
      flush();
      if (any) { ctx.fillStyle = 'rgba(0,0,8,' + (0.7 * rg.opacity) + ')'; ctx.fill(); }
    });
  }
  /* The ring-plane crossing at the top of a dive: seen from the gap between the innermost ring and the cloud
     tops, the rings are a sheet stretching away overhead. From just off their plane they are a thin wedge of
     stripes to one side, nearest ring widest; as the ship passes through the plane (x = 0.5) the wedge closes to
     a line, because the rings are so thin, and then opens on the other side. Returns true if it was drawn. */
  function ringCrossing(ctx, w, h, body, f, alt, x, horizonY) {
    var r0 = body.facts.diameter.value / 2 + alt, pieces = ringPieces(f), near = Infinity, i;
    for (i = 0; i < pieces.length; i++) { if (pieces[i].opacity > 0) { near = Math.min(near, pieces[i].inner); } }
    if (!(near > r0) || near === Infinity) { return false; }
    var swing = (1 - 2 * clamp01(x)) * w * 0.42, topY = -h * 0.1, ax = w / 2;
    function off(r) { return swing * (near - r0) / (r - r0); }
    for (i = 0; i < pieces.length; i++) {
      if (!(pieces[i].opacity > 0)) { continue; }
      ctx.fillStyle = rgba(pieces[i].colour, pieces[i].opacity);
      ctx.beginPath();
      ctx.moveTo(ax, horizonY);
      ctx.lineTo(ax + off(pieces[i].inner), topY);
      ctx.lineTo(ax + off(pieces[i].outer), topY);
      ctx.closePath();
      ctx.fill();
    }
    /* edge-on, the rings are only a hair's breadth across */
    ctx.strokeStyle = rgba(f.colour, 0.55);
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(ax, horizonY); ctx.lineTo(ax + swing * 0.5, topY); ctx.stroke();
    return true;
  }

  function orbit(ctx, w, h, body, t) {
    space(ctx, w, h);
    stars(ctx, w, h, t, 1);
    var R = orbitRadius(w, h, body);
    globe(ctx, w / 2, h / 2, R, body, t);
  }

  /* A caption in a dark pill along the bottom of the window, shrunk or broken in two to fit. */
  function captionPill(ctx, w, h, text) {
    var room = w - 40, lines = [text], size = Math.max(12, Math.min(18, w / 26));
    var setFont = function () { ctx.font = '600 ' + size + 'px system-ui, -apple-system, "Segoe UI", sans-serif'; };
    var widest = function () {
      var m = 0;
      for (var q = 0; q < lines.length; q++) { m = Math.max(m, ctx.measureText(lines[q]).width); }
      return m;
    };
    setFont();
    while (widest() > room && size > 11) { size -= 1; setFont(); }
    if (widest() > room) {
      /* still too wide (a phone held upright): break it into two lines as near the middle as the words allow */
      var words = text.split(' '), best = 1, gap = Infinity;
      for (var c = 1; c < words.length; c++) {
        var d = Math.abs(words.slice(0, c).join(' ').length - words.slice(c).join(' ').length);
        if (d < gap) { gap = d; best = c; }
      }
      lines = [words.slice(0, best).join(' '), words.slice(best).join(' ')];
      while (widest() > room && size > 8) { size -= 1; setFont(); }
    }
    var tw = widest(), lineH = size * 1.35;
    var ph = lineH * lines.length + size * 0.7, pw = Math.min(w - 8, tw + size * 1.8), rad = Math.min(ph / 2, size);
    var px = (w - pw) / 2, py = h - ph - Math.max(10, h * 0.05);
    ctx.fillStyle = 'rgba(7,13,34,0.78)';
    ctx.beginPath();
    ctx.moveTo(px + rad, py); ctx.lineTo(px + pw - rad, py);
    ctx.arc(px + pw - rad, py + rad, rad, -Math.PI / 2, 0);
    ctx.lineTo(px + pw, py + ph - rad);
    ctx.arc(px + pw - rad, py + ph - rad, rad, 0, Math.PI / 2);
    ctx.lineTo(px + rad, py + ph);
    ctx.arc(px + rad, py + ph - rad, rad, Math.PI / 2, Math.PI);
    ctx.lineTo(px, py + rad);
    ctx.arc(px + rad, py + rad, rad, Math.PI, Math.PI * 1.5);
    ctx.fill();
    ctx.fillStyle = '#F7F9FC'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (var li = 0; li < lines.length; li++) { ctx.fillText(lines[li], w / 2, py + size * 0.35 + lineH * (li + 0.5) + 1); }
    ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic';
  }

  /* ---------- the journey between bodies ---------- */
  /* The honest view: the stars are so far away that they do not move at all, so nothing streaks.
     What changes is the world ahead (it grows), the Sun (its real apparent size from where the ship is)
     and the light on the ship's hull. scene = { progress 0..1, still, from, to, sunKm, sunInView,
     sunDiameterKm, light 0..1, caption, rocks, t }. t is the clock in seconds, so the world ahead is turned
     exactly as the orbit view will show it on arrival. Returns a report of what was drawn. */
  var JOURNEY_VIEW_DEG = 60;      /* the shorter side of the window spans this much sky */

  function hull(ctx, w, h, light) {
    var depth = Math.min(h * 0.16, w * 0.14), cx = w / 2;
    var lit = 0.18 + 0.72 * clamp01(light);
    function edge() {
      ctx.moveTo(-2, depth * 0.34);
      ctx.bezierCurveTo(w * 0.2, depth * 0.42, w * 0.36, depth * 0.98, cx, depth);
      ctx.bezierCurveTo(w * 0.64, depth * 0.98, w * 0.8, depth * 0.42, w + 2, depth * 0.34);
    }
    var g = ctx.createLinearGradient(0, 0, 0, depth);
    g.addColorStop(0, '#0A0F1E');
    g.addColorStop(1, 'rgb(' + Math.round(26 + 44 * lit) + ',' + Math.round(33 + 50 * lit) + ',' + Math.round(52 + 62 * lit) + ')');
    ctx.fillStyle = g;
    ctx.beginPath(); edge(); ctx.lineTo(w + 2, -2); ctx.lineTo(-2, -2); ctx.closePath(); ctx.fill();
    /* panel seams running back from the nose */
    ctx.strokeStyle = 'rgba(150,175,220,' + (0.10 + 0.14 * lit) + ')'; ctx.lineWidth = 1;
    for (var i = -2; i <= 2; i++) {
      if (i === 0) { continue; }
      ctx.beginPath(); ctx.moveTo(cx + i * w * 0.035, depth * 0.9); ctx.lineTo(cx + i * w * 0.16, -2); ctx.stroke();
    }
    /* the lit rim: bright near the Sun, faint far from it, never gone */
    ctx.strokeStyle = 'rgba(206,224,255,' + lit + ')'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath(); edge(); ctx.stroke();
    /* two small running lights */
    ctx.fillStyle = 'rgba(244,185,66,0.85)';
    ctx.beginPath(); ctx.arc(cx - w * 0.3, depth * 0.36, 1.8, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + w * 0.3, depth * 0.36, 1.8, 0, TAU); ctx.fill();
  }

  function rock(ctx, x, y, r, seed, fill) {
    var rand = rng(seed), n = 9;
    ctx.fillStyle = fill || 'rgba(128,124,118,0.75)';
    ctx.beginPath();
    for (var k = 0; k < n; k++) {
      var a = k / n * TAU, rr = r * (0.7 + rand() * 0.45);
      if (k) { ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8); } else { ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8); }
    }
    ctx.closePath(); ctx.fill();
  }

  /* ---------- flying through a region ---------- */
  /* A region (the asteroid belt and its like) is almost entirely empty space, so the scene is sparse: at most
     a dozen bits, most of them specks, drifting slowly past. Where each one starts comes from the region's id,
     so it looks the same on every visit. The bigger a bit looks the nearer it is, so the faster it drifts.
     alpha fades them in and out at the ends of a journey. Returns how many were drawn. */
  function regionRocks(ctx, w, h, region, t, alpha) {
    var n = Math.round(clamp01(region.look.amount) * 12), rand = rng(seedFrom(region.id)), side = Math.min(w, h), drawn = 0;
    if (!(alpha > 0)) { return 0; }
    for (var i = 0; i < n; i++) {
      var x0 = rand(), y0 = 0.2 + rand() * 0.72, big = rand(), dir = rand() < 0.5 ? -1 : 1, seed = Math.floor(rand() * 1e6);
      /* one in four is near enough to show its shape; the rest are specks */
      var r = side * (i % 4 === 0 ? 0.014 + big * 0.022 : 0.003 + big * 0.005);
      var speed = (0.004 + r / side * 0.9) * dir;
      var x = x0 + speed * t;
      x = (x - Math.floor(x)) * 1.2 - 0.1;                     /* off one side and back on at the other */
      var y = y0 + Math.sin(t * 0.05 + i) * 0.01;
      /* the dark side first, then the sunlit face a little towards the Sun (up and to the right) */
      rock(ctx, x * w, y * h, r, seed, rgba(mixHex(region.look.colour, '#000000', 0.62), alpha));
      rock(ctx, x * w + r * 0.16, y * h - r * 0.12, r * 0.84, seed, rgba(region.look.colour, alpha));
      drawn++;
    }
    return drawn;
  }

  /* The Sun as a small disc at the size it really looks from sunKm away, with a soft glow. Returns its radius. */
  function farSun(ctx, w, h, sunKm, sunDiameterKm) {
    if (!(sunKm > 0) || !(sunDiameterKm > 0)) { return 0; }
    var side = Math.min(w, h), angle = Math.atan(sunDiameterKm / 2 / sunKm);
    var sr = Math.max(1.5, angle / (JOURNEY_VIEW_DEG * Math.PI / 180) * side);
    var sx = w * 0.8, sy = h * 0.36, reach = sr * 5 + side * 0.07;
    var glow = ctx.createRadialGradient(sx, sy, sr * 0.6, sx, sy, reach);
    glow.addColorStop(0, 'rgba(255,238,190,0.55)');
    glow.addColorStop(1, 'rgba(255,238,190,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(sx, sy, reach, 0, TAU); ctx.fill();
    ctx.fillStyle = '#FFF7DC';
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); ctx.fill();
    return sr;
  }

  /* The view while the ship flies through a region: not an orbit view, because there is no world to circle.
     opts = { sunKm, sunDiameterKm, light 0..1 }: how far the Sun is (for its real apparent size) and how
     brightly it lights the hull. Returns a report of what was drawn. */
  function region(ctx, w, h, reg, t, opts) {
    opts = opts || {};
    var report = { sunRadius: 0, rocks: 0, hull: true };
    space(ctx, w, h);
    stars(ctx, w, h, t, 1);
    report.sunRadius = farSun(ctx, w, h, opts.sunKm, opts.sunDiameterKm);
    report.rocks = regionRocks(ctx, w, h, reg, t > 0 ? t : 0, 1);
    hull(ctx, w, h, opts.light === undefined ? 1 : opts.light);
    return report;
  }

  /* ---------- a deep-space stop: something beyond the Oort Cloud that you fly up to and look at ---------- */
  /* Nobody has been to any of these, so each scene is a drawing made from the stop's look: its kind picks the
     scene, and colours and sizes come from the file (the fallbacks below are drawing choices, not data).
     Where each blob or point goes comes from the stop's id, so it looks the same on every visit, and nothing
     in the object moves: only the stars behind it twinkle. */
  var DEEP_CAPTION = 'Artist\'s impression: nobody has seen this close up';
  var DEEP_EDGE_CAPTION = 'Artist\'s impression: the oldest light is in every direction';
  function deepCaption(stop) {
    if (stop.look.picture === 'from-image') { return 'Drawn from a picture by ' + stop.look.pictureCredit; }
    return stop.kind === 'edge' ? DEEP_EDGE_CAPTION : DEEP_CAPTION;
  }
  function softBlob(ctx, x, y, r, colour, alpha) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(colour, alpha));
    g.addColorStop(1, rgba(colour, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  /* a star: a glowing disc with no night side */
  function deepStar(ctx, x, y, r, colour, a) {
    softBlob(ctx, x, y, r * 2.6, colour, 0.35 * a);
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(mixHex(colour, '#FFFFFF', 0.7), a));
    g.addColorStop(0.7, rgba(colour, a));
    g.addColorStop(1, rgba(mixHex(colour, '#000000', 0.25), a));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  function deepSize(look, fallback, side) { return side * Math.max(0.02, Math.min(0.6, look.size > 0 ? look.size : fallback)); }
  function deepColours(look, fallback) {
    return (Array.isArray(look.colours) && look.colours.length) ? look.colours : (look.colour ? [look.colour] : fallback);
  }
  /* Paints the object itself (no sky, no hull) at strength a (0..1). Returns {radius, parts}. */
  function deepObject(ctx, w, h, stop, a) {
    var look = stop.look, side = Math.min(w, h), cx = w / 2, cy = h * 0.56, rand = rng(seedFrom(stop.id));
    var out = { radius: 0, parts: 0 }, R, i, cols, ang, d, x, y;
    if (!(a > 0)) { return out; }
    if (stop.kind === 'star') {
      R = deepSize(look, 0.15, side);
      deepStar(ctx, cx, cy, R, look.colour || '#FFE9B0', a);
      (look.companions || []).forEach(function (c) {
        var off = c.offset || [0.3, 0];
        deepStar(ctx, cx + off[0] * side, cy + off[1] * side, deepSize(c, 0.03, side), c.colour || '#FFFFFF', a);
        out.parts++;
      });
    } else if (stop.kind === 'planet') {
      R = deepSize(look, 0.22, side);
      var pc = look.colour || '#7C8CA0', sx = cx - side * 0.62, sy = cy - side * 0.3;
      deepStar(ctx, sx, sy, Math.max(2, side * 0.012), look.starColour || '#FFE9B0', a);   /* its star, far off on the lit side */
      out.parts++;
      var pg = ctx.createRadialGradient(cx - R * 0.45, cy - R * 0.3, R * 0.1, cx, cy, R);
      pg.addColorStop(0, rgba(mixHex(pc, '#FFFFFF', 0.35), a));
      pg.addColorStop(0.55, rgba(pc, a));
      pg.addColorStop(1, rgba(mixHex(pc, '#000000', 0.85), a));
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
    } else if (stop.kind === 'nebula' || stop.kind === 'supernova') {
      R = deepSize(look, 0.3, side);
      cols = deepColours(look, ['#E07A5F', '#81B5D9']);
      var n = 44, shape = look.shape || 'cloud';
      for (i = 0; i < n; i++) {
        ang = rand() * TAU; d = rand();
        if (shape === 'ring') { d = 0.72 + (d - 0.5) * 0.3; }
        else if (shape === 'shell') { d = 0.85 + (d - 0.5) * 0.22; }
        else if (shape === 'tangle') { d = Math.sqrt(d) * 0.9; }
        else { d = d * 0.95; }
        x = cx + Math.cos(ang) * d * R * (shape === 'ring' ? 1.15 : 1); y = cy + Math.sin(ang) * d * R * (shape === 'cloud' ? 0.7 : 0.9);
        softBlob(ctx, x, y, R * (shape === 'tangle' ? 0.16 + rand() * 0.2 : 0.2 + rand() * 0.26), cols[i % cols.length], (0.1 + rand() * 0.16) * a);
        out.parts++;
      }
      if (shape === 'tangle') {
        /* the threads of a torn-up star */
        ctx.lineWidth = 1;
        for (i = 0; i < 26; i++) {
          ang = rand() * TAU; d = 0.25 + rand() * 0.7;
          ctx.strokeStyle = rgba(cols[i % cols.length], 0.3 * a);
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * d * R * 0.3, cy + Math.sin(ang) * d * R * 0.3);
          ctx.quadraticCurveTo(cx + Math.cos(ang + 0.5) * d * R * 0.8, cy + Math.sin(ang + 0.5) * d * R * 0.7, cx + Math.cos(ang + 0.2) * d * R, cy + Math.sin(ang + 0.2) * d * R * 0.9);
          ctx.stroke();
        }
      }
      if (look.pulsar) { deepStar(ctx, cx, cy, Math.max(1.6, side * 0.006), '#E8F4FF', a); out.parts++; }
    } else if (stop.kind === 'black-hole') {
      R = deepSize(look, 0.12, side);
      var bc = look.colour || '#FFB347';
      if (look.companion) {
        deepStar(ctx, cx + side * 0.5, cy - side * 0.16, deepSize(look.companion, 0.08, side), look.companion.colour || '#AACCFF', a);
        out.parts++;
      }
      softBlob(ctx, cx, cy, R * 3, bc, 0.22 * a);
      if (look.disc) {
        /* the far half of the disc of hot gas, then the hole, then the near half in front of it */
        ctx.strokeStyle = rgba(bc, 0.75 * a); ctx.lineWidth = Math.max(2, R * 0.22);
        ctx.beginPath(); ctx.ellipse(cx, cy, R * 2.4, R * 0.5, -0.18, Math.PI, TAU); ctx.stroke();
        out.parts++;
      }
      ctx.strokeStyle = rgba(mixHex(bc, '#FFFFFF', 0.35), a); ctx.lineWidth = Math.max(1.5, R * 0.14);
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.12, 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,' + a + ')';
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
      if (look.disc) {
        ctx.strokeStyle = rgba(mixHex(bc, '#FFFFFF', 0.2), 0.9 * a); ctx.lineWidth = Math.max(2, R * 0.22);
        ctx.beginPath(); ctx.ellipse(cx, cy, R * 2.4, R * 0.5, -0.18, 0, Math.PI); ctx.stroke();
      }
    } else if (stop.kind === 'galaxy') {
      R = deepSize(look, 0.32, side);
      cols = deepColours(look, ['#CFDcff', '#FFE9B0']);
      var gs = look.shape || 'spiral', tilt = Math.cos((look.tiltDeg > 0 ? look.tiltDeg : 0) * Math.PI / 180), lean = rand() * Math.PI;
      if (gs === 'smudge') {
        R = Math.max(3, Math.min(R, side * 0.04));
        softBlob(ctx, cx, cy, R * 2.2, cols[0], 0.5 * a);
        softBlob(ctx, cx, cy, R, cols[cols.length - 1], 0.9 * a);
        out.parts = 1;
      } else {
        softBlob(ctx, cx, cy, R * 1.1, cols[0], 0.16 * a);
        softBlob(ctx, cx, cy, R * 0.32, cols[cols.length - 1], 0.7 * a);
        var count = 320;
        for (i = 0; i < count; i++) {
          var u = rand(), px, py;
          if (gs === 'irregular') {
            ang = rand() * TAU; d = Math.sqrt(u) * R;
            px = Math.cos(ang) * d * (0.7 + rand() * 0.6); py = Math.sin(ang) * d * 0.55;
          } else {
            /* two arms winding out from the middle, with the points scattered a little off each arm */
            d = (0.08 + u * 0.92) * R; ang = (i % 2) * Math.PI + u * 4.4 + (rand() - 0.5) * 0.7;
            px = Math.cos(ang) * d; py = Math.sin(ang) * d * tilt;
          }
          x = cx + px * Math.cos(lean) - py * Math.sin(lean); y = cy + px * Math.sin(lean) + py * Math.cos(lean);
          ctx.fillStyle = rgba(cols[i % cols.length], (0.35 + rand() * 0.5) * a);
          ctx.beginPath(); ctx.arc(x, y, 0.6 + rand() * 1.1, 0, TAU); ctx.fill();
          out.parts++;
        }
      }
    } else {
      /* the edge of what we can see: no object, only a faint mottled glow right across the sky */
      var ec = look.colour || '#5A3A2A';
      for (i = 0; i < 70; i++) {
        softBlob(ctx, rand() * w, rand() * h, side * (0.08 + rand() * 0.16), i % 3 ? ec : mixHex(ec, '#FFFFFF', 0.25), (0.05 + rand() * 0.09) * a);
        out.parts++;
      }
      R = 0;
    }
    out.radius = R;
    return out;
  }
  /* The object is painted once into a saved picture and put down each frame, so a slow tablet does not redo
     hundreds of soft blobs sixty times a second. Returns null where a picture cannot be kept. */
  var deepLayer = null;
  function deepPicture(ctx, w, h, stop) {
    if (typeof document === 'undefined' || !ctx.getTransform) { return null; }
    var m = ctx.getTransform(), scale = m && Math.sqrt(m.a * m.a + m.b * m.b);
    if (!scale || !isFinite(scale)) { return null; }
    var pw = Math.ceil(w * scale), ph = Math.ceil(h * scale);
    if (pw < 8 || ph < 8 || pw > 4096 || ph > 4096) { return null; }
    if (!deepLayer) {
      deepLayer = { canvas: document.createElement('canvas') };
      deepLayer.ctx = deepLayer.canvas.getContext && deepLayer.canvas.getContext('2d');
    }
    if (!deepLayer.ctx) { return null; }
    if (deepLayer.stop !== stop || deepLayer.pw !== pw || deepLayer.ph !== ph) {
      deepLayer.canvas.width = pw; deepLayer.canvas.height = ph;
      deepLayer.ctx.setTransform(scale, 0, 0, scale, 0, 0);
      deepLayer.report = deepObject(deepLayer.ctx, w, h, stop, 1);
      deepLayer.stop = stop; deepLayer.pw = pw; deepLayer.ph = ph;
    }
    return deepLayer;
  }
  function deepPaint(ctx, w, h, stop, a) {
    if (!(a > 0)) { return { radius: 0, parts: 0 }; }
    var pic = deepPicture(ctx, w, h, stop);
    if (!pic) { return deepObject(ctx, w, h, stop, a); }
    ctx.save(); ctx.globalAlpha = a; ctx.drawImage(pic.canvas, 0, 0, w, h); ctx.restore();
    return pic.report;
  }
  /* The caption sits at the foot of the window, small and plain, so nobody takes the drawing for a photograph. */
  function deepCaptionLine(ctx, w, h, text) {
    var size = Math.max(11, Math.min(14, w / 34));
    ctx.font = '600 ' + size + 'px system-ui, -apple-system, "Segoe UI", sans-serif';
    while (ctx.measureText(text).width > w - 24 && size > 9) { size -= 1; ctx.font = '600 ' + size + 'px system-ui, -apple-system, "Segoe UI", sans-serif'; }
    var tw = ctx.measureText(text).width, x = (w - tw) / 2, y = h - 14;
    ctx.fillStyle = 'rgba(2,4,12,0.62)';
    ctx.fillRect(x - 8, y - size * 0.8 - 2, tw + 16, size * 1.6 + 4);
    ctx.fillStyle = '#C7D2EE'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
  }
  /* The view at a deep-space stop. opts = { light 0..1 } for the hull. Returns what was drawn. */
  function deep(ctx, w, h, stop, t, opts) {
    opts = opts || {};
    space(ctx, w, h);
    stars(ctx, w, h, t > 0 ? t : 0, 1);
    var drawn = deepPaint(ctx, w, h, stop, 1), caption = deepCaption(stop);
    hull(ctx, w, h, opts.light === undefined ? 0 : opts.light);
    deepCaptionLine(ctx, w, h, caption);
    return { kind: stop.kind, radius: drawn.radius, parts: drawn.parts, caption: caption, hull: true };
  }

  function journey(ctx, w, h, scene) {
    var p = scene.progress > 0 ? Math.min(1, scene.progress) : 0;      /* NaN and negatives count as the start */
    var report = { stars: 'still', toRadius: 0, fromShown: false, sunRadius: 0, rocks: 0, hull: false, caption: null, bar: false };
    space(ctx, w, h);
    stars(ctx, w, h, 0, 1);
    if (scene.still) {
      var bw = Math.min(w * 0.6, 360), bx = (w - bw) / 2, by = h / 2 - 6;
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(bx, by, bw, 12);
      ctx.fillStyle = '#F4B942';
      ctx.fillRect(bx, by, bw * p, 12);
      report.bar = true;
      return report;
    }
    var side = Math.min(w, h), cx = w / 2, cy = h / 2, turn = scene.t > 0 ? scene.t : 0;

    /* the Sun, at the size it really looks from here */
    if (scene.sunInView && scene.sunKm > 0 && scene.sunDiameterKm > 0) {
      var angle = Math.atan(scene.sunDiameterKm / 2 / scene.sunKm);
      var sr = Math.max(1.5, angle / (JOURNEY_VIEW_DEG * Math.PI / 180) * side);
      var sx = w * 0.8, sy = h * 0.36, reach = sr * 5 + side * 0.07;
      var glow = ctx.createRadialGradient(sx, sy, sr * 0.6, sx, sy, reach);
      glow.addColorStop(0, 'rgba(255,238,190,0.55)');
      glow.addColorStop(1, 'rgba(255,238,190,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(sx, sy, reach, 0, TAU); ctx.fill();
      ctx.fillStyle = '#FFF7DC';
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); ctx.fill();
      report.sunRadius = sr;
    }

    /* the asteroid belt: almost empty, so one or two far-off rocks and no more */
    if (scene.rocks) {
      var drift = p * 3;
      rock(ctx, w * (0.16 + 0.05 * drift), h * (0.62 - 0.03 * drift), Math.max(2.5, side * 0.012), 7301);
      rock(ctx, w * (0.9 - 0.04 * drift), h * (0.7 + 0.02 * drift), Math.max(1.8, side * 0.007), 7302);
      report.rocks = 2;
    }

    /* the world we are leaving turns out of view as the ship swings round to face the way it is going */
    if (Engine.isDeep(scene.from)) {
      /* leaving a far stop: it fades behind, with no globe to turn away from */
      deepPaint(ctx, w, h, scene.from, 1 - p / 0.15);
    } else if (Engine.isRegion(scene.from)) {
      /* leaving a region: its few rocks fall behind */
      regionRocks(ctx, w, h, scene.from, turn, 1 - p / 0.15);
    } else if (p < 0.15 && scene.from) {
      var k = p / 0.15, fr = orbitRadius(w, h, scene.from) * (1 - 0.35 * k);
      globe(ctx, cx - (w / 2 + fr) * k * 1.15, cy + side * 0.2 * k, fr, scene.from, 0);
      report.fromShown = true;
    }

    /* the world ahead: a point of light for most of the way, a globe as we close in */
    /* a region ahead has no globe to grow: its rocks come into view over the last part of the trip, where the
       fly-through scene will show them on arrival */
    var toDeep = Engine.isDeep(scene.to), toRegion = Engine.isRegion(scene.to) || toDeep;
    if (toDeep) { deepPaint(ctx, w, h, scene.to, clamp01((p - 0.8) / 0.2)); }   /* it fades in over the last fifth */
    else if (toRegion) { report.rocks += regionRocks(ctx, w, h, scene.to, turn, clamp01((p - 0.6) / 0.35)); }
    var full = toRegion ? 0 : orbitRadius(w, h, scene.to), tr = toRegion ? 0 : (p >= 1 ? full : 1.5 + (full - 1.5) * p * p * p);
    var seen = toRegion ? 0 : clamp01((p - 0.08) / 0.1);
    if (seen > 0 && scene.to) {
      if (tr < 5) {
        ctx.fillStyle = 'rgba(255,255,255,' + (0.9 * seen) + ')';
        ctx.beginPath(); ctx.arc(w / 2, cy, tr, 0, TAU); ctx.fill();
      } else {
        /* a world with real rings is come at from above their plane, so the rings open out as it grows */
        var ahead = realRings(scene.to);
        globe(ctx, w / 2, cy, tr, scene.to, turn, ahead ? ringOpen(ahead) * (0.25 + 0.75 * p * p) : undefined);
      }
    }
    report.toRadius = tr;
    report.toCentre = { x: w / 2, y: cy };

    hull(ctx, w, h, scene.light);
    report.hull = true;

    if (scene.caption) {
      captionPill(ctx, w, h, scene.caption);
      report.caption = scene.caption;
    }
    return report;
  }

  /* ---------- the descent ---------- */
  /* How deep into the air we are: 0 at the top of the atmosphere, 1 at its floor. Each layer counts equally,
     so a thin low layer (where the sky changes most) is not swamped by a very tall, empty upper one. */
  function airDepth(body, alt) {
    var layers = body.atmosphere.layers.slice().sort(function (a, b) { return a.bottomKm - b.bottomKm; });
    var n = layers.length;
    if (!n || alt >= layers[n - 1].topKm) { return 0; }
    for (var i = 0; i < n; i++) {
      if (alt < layers[i].topKm) {
        var f = clamp01((alt - layers[i].bottomKm) / (layers[i].topKm - layers[i].bottomKm));
        return clamp01((n - 1 - i + (1 - f)) / n);
      }
    }
    return 1;
  }

  function descent(ctx, w, h, body, altitudeKm) {
    var d = body.descent;
    var alt = Math.max(d.endKm, Math.min(d.startKm, altitudeKm));
    var fall = clamp01((d.startKm - alt) / (d.startKm - d.endKm));       /* 0 at the start, 1 at the end */
    var depth = airDepth(body, alt);
    var glowF = feature(body, 'glow'), cloudF = feature(body, 'clouds');
    var skyColour = glowF ? glowF.colour : body.look.base;
    var rand, i;

    /* sky */
    space(ctx, w, h);
    stars(ctx, w, h, 0, 1 - clamp01(depth * 1.6));
    if (depth > 0) {
      var sky = ctx.createLinearGradient(0, 0, 0, h);
      var strength = Math.pow(depth, 1.4);
      sky.addColorStop(0, rgba(skyColour, strength * 0.75));
      sky.addColorStop(1, rgba(mixHex(skyColour, '#FFFFFF', 0.45), strength));
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
    }

    /* the ground (or the deep haze of a world with no surface) curving below us */
    var horizonY = lerp(h * 0.8, h * 0.52, fall);

    /* a world with real rings: the dive opens with the ring-plane crossing, while the ship is still above the air */
    var ringF = realRings(body), crossed = false, airTop = d.endKm;
    body.atmosphere.layers.forEach(function (l) { airTop = Math.max(airTop, l.topKm); });
    if (ringF && alt > airTop && d.startKm > airTop) {
      crossed = ringCrossing(ctx, w, h, body, ringF, alt, (d.startKm - alt) / (d.startKm - airTop), horizonY);
    }
    var mapped = body.solidSurface && hasMap(body);
    /* a world with real outlines stays a little further out at the end, so its coastlines do not turn into straight lines */
    var radius = lerp(w * 0.85, w * (mapped ? 6 : 14), fall * fall);
    var gx = w / 2, gy = horizonY + radius;

    if (depth > 0 || glowF) {                    /* thin bright line of air along the horizon */
      var rim = ctx.createRadialGradient(gx, gy, radius, gx, gy, radius + h * lerp(0.06, 0.3, depth));
      rim.addColorStop(0, rgba(mixHex(skyColour, '#FFFFFF', 0.5), 0.75));
      rim.addColorStop(1, rgba(skyColour, 0));
      ctx.fillStyle = rim;
      ctx.beginPath(); ctx.arc(gx, gy, radius + h * 0.32, 0, TAU); ctx.fill();
    }

    ctx.save();
    ctx.beginPath(); ctx.arc(gx, gy, radius, 0, TAU); ctx.clip();
    if (body.solidSurface) {
      ctx.fillStyle = body.look.base;
      ctx.fillRect(0, horizonY - 2, w, h - horizonY + 2);
      var zoom = lerp(1, 2.2, fall);
      var at = d.lookAt || { lon: 0, lat: 0 };
      body.look.features.forEach(function (ft, index) {
        if (ft.kind !== 'land' && ft.kind !== 'craters') { return; }
        var real = mappedFor(body, index);
        if (real.length) {
          /* the same globe as in orbit, seen edge-on: the ground disc is the globe, tipped so that the spot we
             are falling towards sits just this side of the horizon, with the real map stretching away */
          outlines(ctx, gx, gy, radius, real, ft.colour, -at.lon * Math.PI / 180, (at.lat - 78) * Math.PI / 180, ft.kind === 'craters');
        } else if (ft.kind === 'land' && !mapped) {
          rand = rng(seedFrom(body.id + 'ground-land' + index));
          ctx.fillStyle = ft.colour;
          for (i = 0; i < Math.round(8 + ft.amount * 30); i++) {
            var lx = (rand() - 0.5) * w * 1.6 * zoom + w / 2, ly = horizonY + rand() * rand() * (h - horizonY) * zoom;
            var squash = clamp01((ly - horizonY) / (h - horizonY)) * 0.85 + 0.08;
            ctx.beginPath();
            ctx.ellipse(lx, ly, w * (0.05 + rand() * 0.16) * zoom, w * (0.03 + rand() * 0.07) * zoom * squash, 0, 0, TAU);
            ctx.fill();
          }
        } else if (ft.kind === 'craters') {
          /* small unnamed craters: scattered texture on top of the real map */
          rand = rng(seedFrom(body.id + 'ground-craters' + index));
          var small = mapped ? 0.45 : 1;
          for (i = 0; i < Math.round(14 + ft.amount * 40); i++) {
            var kx = (rand() - 0.5) * w * 1.5 * zoom + w / 2, ky = horizonY + rand() * rand() * (h - horizonY) * zoom;
            var ks = clamp01((ky - horizonY) / (h - horizonY)) * 0.85 + 0.08;
            var kr = w * (0.012 + rand() * 0.06) * zoom * small;
            ctx.fillStyle = rgba(ft.colour, 0.9);
            ctx.beginPath(); ctx.ellipse(kx, ky, kr, kr * ks, 0, 0, TAU); ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.3)';
            ctx.lineWidth = Math.max(0.8, kr * 0.12);
            ctx.beginPath(); ctx.ellipse(kx, ky, kr, kr * ks, 0, Math.PI, TAU); ctx.stroke();
          }
        }
      });
      /* distance haze near the horizon, stronger the more air there is */
      var haze = ctx.createLinearGradient(0, horizonY, 0, horizonY + (h - horizonY) * 0.7);
      haze.addColorStop(0, rgba(mixHex(skyColour, '#FFFFFF', 0.4), 0.15 + depth * 0.6));
      haze.addColorStop(1, rgba(skyColour, 0));
      ctx.fillStyle = haze;
      ctx.fillRect(0, horizonY - 2, w, h - horizonY + 2);
      ctx.fillStyle = rgba(body.look.shade, 0.25 * (1 - fall));
      ctx.fillRect(0, horizonY - 2, w, h - horizonY + 2);
    } else {
      var deep = ctx.createLinearGradient(0, horizonY, 0, h);
      deep.addColorStop(0, body.look.base);
      deep.addColorStop(1, body.look.shade);
      ctx.fillStyle = deep;
      ctx.fillRect(0, horizonY - 2, w, h - horizonY + 2);
      var bands = feature(body, 'bands');
      if (bands && bands.belts) {
        /* the same belts as in orbit, on the cloud tops below: the globe is tipped so that the belt we are
           falling through (at descent.lookAt) sits just this side of the horizon, with the others beyond it */
        var over = d.lookAt || { lon: 0, lat: 0 }, tip = (over.lat - 78) * Math.PI / 180;
        belts(ctx, gx, gy, radius, bands, tip);
        outlines(ctx, gx, gy, radius, mappedFor(body, body.look.features.indexOf(bands)), bands.colour, -over.lon * Math.PI / 180, tip, false);
      } else if (bands) {
        rand = rng(seedFrom(body.id + 'deep-bands'));
        for (i = 0; i < 9; i++) {
          ctx.fillStyle = rgba(bands.colour, bands.amount * (0.2 + rand() * 0.5));
          ctx.fillRect(0, horizonY + rand() * (h - horizonY), w, 4 + rand() * 18);
        }
      }
      /* deeper into a gas world it gets darker; a star makes its own light, so it gets brighter instead */
      ctx.fillStyle = body.type === 'star' ? 'rgba(255,244,200,' + (0.3 * fall) + ')' : 'rgba(0,0,8,' + (0.55 * fall) + ')';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();

    /* clouds rushing past in the lowest layer */
    if (cloudF && depth > 0.72) {
      var near = clamp01((depth - 0.72) / 0.28);
      rand = rng(seedFrom(body.id + 'fall-clouds'));
      for (i = 0; i < 14; i++) {
        var cx0 = rand() * w, phase = rand(), size = w * (0.12 + rand() * 0.22);
        var cy0 = ((phase + near * 1.7) % 1) * h * 1.2 - h * 0.1;        /* drifting upward as we fall */
        cy0 = h - cy0;
        ctx.fillStyle = rgba(cloudF.colour, 0.5 * Math.sin(near * Math.PI));
        ctx.beginPath(); ctx.ellipse(cx0, cy0, size, size * 0.28, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx0 + size * 0.35, cy0 - size * 0.1, size * 0.6, size * 0.22, 0, 0, TAU); ctx.fill();
      }
    }

    if (crossed && d.crossing && d.crossing.caption) { captionPill(ctx, w, h, d.crossing.caption); }
  }

  /* ---------- the map ---------- */
  /* A round number of km (1, 2 or 5 followed by noughts) whose bar is as long as possible without passing maxPx. */
  function scaleBar(kmPerPx, maxPx) {
    if (!(kmPerPx > 0) || !(maxPx > 0)) { return { km: 0, px: 0 }; }
    var most = kmPerPx * maxPx, pow = Math.pow(10, Math.floor(Math.log(most) / Math.LN10));
    var km = most >= 5 * pow ? 5 * pow : (most >= 2 * pow ? 2 * pow : pow);
    return { km: km, px: km / kmPerPx };
  }

  /* The solar system from above its north side, with every world where it really is on view.jd.
       view = { jd, cxKm, cyKm,      the day, and the point (km from the Sun) at the middle of the window
                radiusKm,            how far the view reaches from the middle to the nearest edge
                hereId, pickId,      where the ship is, and the world chosen (or null)
                dateText, kmText }   the caption, and a function that writes a distance in km
     Discs are true size once that is big enough to see; smaller ones are drawn as a dot.
     Returns the worlds drawn as [{id, x, y, r}] so the page can tell which one was tapped. */
  function map(ctx, w, h, view) {
    var hits = [], bodies = Engine.all(), jd = view.jd, i;
    var half = Math.min(w, h) / 2 * 0.86, scale = half / view.radiusKm;
    function sx(x) { return w / 2 + (x - view.cxKm) * scale; }
    function sy(y) { return h / 2 - (y - view.cyKm) * scale; }
    function onScreen(x, y, pad) { return x > -pad && x < w + pad && y > -pad && y < h + pad; }

    space(ctx, w, h);
    stars(ctx, w, h, 0, 0.55);
    ctx.save();
    ctx.lineJoin = 'round';

    var pos = {};
    bodies.forEach(function (b) { pos[b.id] = Engine.positionKm(b.id, jd); });

    /* --- regions: each a shaded ring round the Sun, from its inner edge to its outer edge. A region has no
           place "today", so the ring is all there is to choose. One that lies wholly beyond this view is
           listed at the top of the map, with an honest label, when the Sun is in view. --- */
    var sun0 = { x: sx(0), y: sy(0) }, ringsShown = [], beyond = [];
    function hyp(dx, dy) { return Math.sqrt(dx * dx + dy * dy); }
    var farCorner = Math.max(hyp(sun0.x, sun0.y), hyp(w - sun0.x, sun0.y), hyp(sun0.x, h - sun0.y), hyp(w - sun0.x, h - sun0.y));
    Engine.regions().forEach(function (rg) {
      var ra = (rg.innerKm === null ? rg.outerKm : rg.innerKm) * scale, rb = (rg.outerKm === null ? rg.innerKm : rg.outerKm) * scale;
      if (ra > farCorner) { if (onScreen(sun0.x, sun0.y, 0)) { beyond.push(rg); } return; }
      if (rb < 4) { return; }                       /* too small to see at this zoom */
      if (rb - ra < 2) { rb = ra + 2; }             /* a boundary, or a region with one known edge: a thin line */
      var chosen = rg.id === view.pickId;
      ctx.fillStyle = rgba(rg.look.colour, chosen ? 0.34 : 0.2);
      ctx.beginPath();
      ctx.arc(sun0.x, sun0.y, rb, 0, TAU, false);
      ctx.arc(sun0.x, sun0.y, ra, 0, TAU, true);
      ctx.fill('evenodd');
      ctx.strokeStyle = chosen ? '#F4B942' : rgba(rg.look.colour, 0.55); ctx.lineWidth = chosen ? 2 : 1;
      ctx.setLineDash([3, 5]);
      ctx.beginPath(); ctx.arc(sun0.x, sun0.y, ra, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(sun0.x, sun0.y, rb, 0, TAU); ctx.stroke();
      ctx.setLineDash([]);
      ringsShown.push({ rg: rg, a: ra, b: rb });
      hits.push({ id: rg.id, x: sun0.x, y: sun0.y, r: 0, ring: [ra, rb] });
    });
    /* the edge of a region nearest to a point r km from the Sun */
    function nearEdge(rg, r) {
      var a = rg.innerKm === null ? rg.outerKm : rg.innerKm, b2 = rg.outerKm === null ? rg.innerKm : rg.outerKm;
      return Math.abs(r - a) <= Math.abs(r - b2) ? a : b2;
    }

    /* --- orbits --- */
    bodies.forEach(function (b) {
      var p = pos[b.id], path = p && b.orbit ? Engine.orbitPathKm(b.id, jd, 180) : null;
      if (!path) { return; }
      var par = b.parent === null ? { x: 0, y: 0 } : pos[b.parent];
      var size = (b.parent === null ? b.orbit.aAu[0] * Engine.AU_KM : b.orbitKm) * scale;
      if (size < (b.parent === null ? 3 : 8)) { return; }
      var marked = b.id === view.hereId || b.id === view.pickId;
      ctx.strokeStyle = b.parent === null ? 'rgba(199,210,238,' + (marked ? 0.6 : 0.3) + ')' : 'rgba(244,185,66,' + (marked ? 0.75 : 0.4) + ')';
      ctx.lineWidth = marked ? 1.6 : 1;
      ctx.beginPath();
      if (size > Math.max(w, h) * 30) {
        /* zoomed in so far that the orbit is almost a straight line: draw the stretch through the body itself */
        var before = b.parent === null ? Engine.positionKm(b.id, jd - 0.02) : null;
        if (!before) { return; }
        var dx = p.x - before.x, dy = p.y - before.y, len = Math.sqrt(dx * dx + dy * dy) || 1, reach = (w + h) / scale;
        ctx.moveTo(sx(p.x - dx / len * reach), sy(p.y - dy / len * reach));
        ctx.lineTo(sx(p.x + dx / len * reach), sy(p.y + dy / len * reach));
      } else {
        for (i = 0; i < path.length; i += 2) {
          var px = sx(par.x + path[i]), py = sy(par.y + path[i + 1]);
          if (i) { ctx.lineTo(px, py); } else { ctx.moveTo(px, py); }
        }
        ctx.closePath();
      }
      ctx.stroke();
    });

    /* --- which worlds are drawn: a moon only once its orbit is wide enough to see --- */
    var shown = [];
    bodies.forEach(function (b) {
      var p = pos[b.id];
      if (!p) { return; }
      if (b.parent !== null && b.orbitKm * scale < 8) { return; }
      var across = b.facts.diameter.value, real = isFinite(across) && across > 0 ? across / 2 * scale : 0;
      var least = b.type === 'star' ? 6 : (b.parent === null ? 4 : 3);
      var x = sx(p.x), y = sy(p.y), r = Math.max(least, real);
      if (!onScreen(x, y, r)) { return; }
      shown.push({ b: b, x: x, y: y, r: r });
    });
    shown.sort(function (a, c) { return c.r - a.r; });   /* big discs first, so a moon is never hidden behind its planet */

    /* --- the route from the ship to the chosen world --- */
    var here = pos[view.hereId], pick = view.pickId ? pos[view.pickId] : null;
    if (here && pick && view.pickId !== view.hereId) {
      ctx.strokeStyle = '#F4B942'; ctx.lineWidth = 2; ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.moveTo(sx(here.x), sy(here.y)); ctx.lineTo(sx(pick.x), sy(pick.y)); ctx.stroke();
      ctx.setLineDash([]);
    }
    /* to or from a region the route is the shortest way: straight out (or in) to the region's nearer edge */
    var hereRg = Engine.get(view.hereId), pickRg = view.pickId ? Engine.get(view.pickId) : null;
    var world = Engine.isRegion(pickRg) ? here : (Engine.isRegion(hereRg) ? pick : null);
    var ringOf = Engine.isRegion(pickRg) ? pickRg : (Engine.isRegion(hereRg) && pick ? hereRg : null);
    if (world && ringOf && view.pickId !== view.hereId) {
      var wr = hyp(world.x, world.y), er = nearEdge(ringOf, wr), ux0 = wr > 0 ? world.x / wr : 0, uy0 = wr > 0 ? world.y / wr : 1;
      ctx.strokeStyle = '#F4B942'; ctx.lineWidth = 2; ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.moveTo(sx(world.x), sy(world.y)); ctx.lineTo(sx(ux0 * er), sy(uy0 * er)); ctx.stroke();
      ctx.setLineDash([]);
    }

    /* --- the worlds --- */
    var sunAt = { x: sx(0), y: sy(0) };
    shown.forEach(function (s) {
      var b = s.b;
      if (b.type === 'star') {
        var glowR = Math.max(s.r * 2.6, 26);
        var g = ctx.createRadialGradient(s.x, s.y, s.r * 0.5, s.x, s.y, glowR);
        g.addColorStop(0, 'rgba(255,214,120,0.55)'); g.addColorStop(1, 'rgba(255,214,120,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, glowR, 0, TAU); ctx.fill();
        ctx.fillStyle = b.look.base;
      } else if (s.r > 7) {
        /* lit on the side that faces the Sun */
        var ax = sunAt.x - s.x, ay = sunAt.y - s.y, al = Math.sqrt(ax * ax + ay * ay) || 1;
        var lg = ctx.createLinearGradient(s.x + ax / al * s.r, s.y + ay / al * s.r, s.x - ax / al * s.r, s.y - ay / al * s.r);
        lg.addColorStop(0, b.look.base); lg.addColorStop(0.55, b.look.base); lg.addColorStop(1, b.look.shade);
        ctx.fillStyle = lg;
      } else {
        ctx.fillStyle = b.look.base;
      }
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1; ctx.stroke();
      if (b.id === view.pickId) {
        ctx.strokeStyle = '#F4B942'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r + 6, 0, TAU); ctx.stroke();
      }
      hits.push({ id: b.id, x: s.x, y: s.y, r: s.r });
    });

    /* --- the ship --- */
    /* at a moon too close to its planet to be drawn at this zoom, the ship is shown at the planet */
    var hereShown = view.hereId, hb = Engine.get(view.hereId);
    function isShown(id) { return shown.some(function (s) { return s.b.id === id; }); }
    if (hb && !isShown(hereShown) && hb.parent !== null && isShown(hb.parent)) { hereShown = hb.parent; }
    var ship = null;
    shown.forEach(function (s) { if (s.b.id === hereShown) { ship = s; } });
    /* in a region the ship is shown in the ring, up and to the right of the Sun */
    ringsShown.forEach(function (r) {
      if (r.rg.id !== view.hereId) { return; }
      var mid = (r.a + r.b) / 2;
      ship = { x: sun0.x + mid * 0.5, y: sun0.y - mid * 0.866, r: 0 };
    });
    if (ship) {
      var tx = ship.x, ty = ship.y - ship.r - 5;
      ctx.fillStyle = '#F4B942'; ctx.strokeStyle = '#0F1C3F'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx - 7, ty - 13); ctx.lineTo(tx + 7, ty - 13); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    /* --- names: the ship's world and the chosen one first; a name that would sit on another is left off --- */
    ctx.font = "700 13px 'Nunito Sans', sans-serif";
    ctx.textBaseline = 'middle';
    var boxes = [];
    function rank(s) { return s.b.id === view.pickId ? 0 : (s.b.id === hereShown ? 1 : (s.b.parent === null ? 2 : 3)); }
    shown.slice().sort(function (a, c) { return rank(a) - rank(c); }).forEach(function (s) {
      var text = s.b.name.charAt(0).toUpperCase() + s.b.name.slice(1);
      if (s.b.id === hereShown) { text += ' (you are here)'; }
      var tw = ctx.measureText(text).width, gap = s.r + (s.b.id === view.pickId ? 11 : 6);
      var spots = [[s.x + gap, s.y], [s.x - gap - tw, s.y], [s.x - tw / 2, s.y + gap + 8], [s.x - tw / 2, s.y - gap - (s.b.id === hereShown ? 24 : 8)]];
      for (var k = 0; k < spots.length; k++) {
        var bx = spots[k][0], by = spots[k][1] - 9;
        if (bx < 4 || bx + tw > w - 4 || by < 4 || by + 18 > h - 4) { continue; }
        var clash = boxes.some(function (o) { return bx < o.x + o.w && bx + tw > o.x && by < o.y + 18 && by + 18 > o.y; });
        if (clash && rank(s) > 1) { continue; }
        if (clash) { continue; }
        boxes.push({ x: bx - 3, y: by, w: tw + 6 });
        ctx.fillStyle = 'rgba(2,4,12,0.6)';
        ctx.fillRect(bx - 3, by, tw + 6, 18);
        ctx.fillStyle = rank(s) < 2 ? '#F4B942' : '#F7F9FC';
        ctx.fillText(text, bx, spots[k][1]);
        break;
      }
    });

    /* --- the regions' names, in italics: on the ring where there is room, after the worlds have had theirs --- */
    ctx.font = "italic 700 13px 'Nunito Sans', sans-serif";
    ringsShown.forEach(function (r) {
      var text = r.rg.name.charAt(0).toUpperCase() + r.rg.name.slice(1) + (r.rg.id === view.hereId ? ' (you are here)' : '');
      var tw = ctx.measureText(text).width, mid = (r.a + r.b) / 2, turns = [-90, 90, 180, 0, -135, -45, 135, 45], placed = false;
      for (var k = 0; k < turns.length; k++) {
        var an = turns[k] * Math.PI / 180, bx = sun0.x + Math.cos(an) * mid - tw / 2, by = sun0.y + Math.sin(an) * mid - 9;
        if (bx < 4 || bx + tw > w - 4 || by < 4 || by + 18 > h - 36) { continue; }
        if (boxes.some(function (o) { return bx < o.x + o.w && bx + tw > o.x && by < o.y + 18 && by + 18 > o.y; })) { continue; }
        boxes.push({ x: bx - 3, y: by, w: tw + 6 });
        ctx.fillStyle = 'rgba(2,4,12,0.6)'; ctx.fillRect(bx - 3, by, tw + 6, 18);
        ctx.fillStyle = (r.rg.id === view.pickId || r.rg.id === view.hereId) ? '#F4B942' : '#C7D2EE';
        ctx.fillText(text, bx, by + 9);
        placed = true;
        break;
      }
      if (!placed) { beyond.push({ rg: r.rg, onView: true }); }   /* only a corner of the ring is in view: name it at the top */
    });
    /* regions too far out for this view: named at the top right, so they can still be chosen, and never drawn
       at a made-up distance */
    beyond.forEach(function (item, n) {
      var rg = item.rg || item, title = rg.name.charAt(0).toUpperCase() + rg.name.slice(1);
      var text = title + (item.onView ? ': the shaded ring' : ': further out than this view shows') + (rg.id === view.hereId ? ' (you are here)' : '');
      var tw = ctx.measureText(text).width;
      if (tw > w - 16) { text = title + (item.onView ? '' : ': further out'); tw = ctx.measureText(text).width; }
      var bx = w - tw - 11, by = (w < 560 ? 46 : 8) + n * 22;   /* on a narrow screen, below the place name */
      ctx.fillStyle = 'rgba(2,4,12,0.6)'; ctx.fillRect(bx - 3, by, tw + 6, 18);
      ctx.fillStyle = (rg.id === view.pickId || rg.id === view.hereId) ? '#F4B942' : '#C7D2EE';
      ctx.fillText(text, bx, by + 9);
      if (!item.onView) { hits.push({ id: rg.id, x: bx + tw / 2, y: by + 9, r: 0 }); }
    });
    ctx.font = "700 13px 'Nunito Sans', sans-serif";

    /* --- which way the Sun is, when it is off the edge --- */
    if (!onScreen(sunAt.x, sunAt.y, 0)) {
      var ux = sunAt.x - w / 2, uy = sunAt.y - h / 2, ul = Math.sqrt(ux * ux + uy * uy) || 1;
      ux /= ul; uy /= ul;
      var edge = Math.min((w / 2 - 22) / Math.abs(ux || 1e-9), (h / 2 - 22) / Math.abs(uy || 1e-9));
      var ex = w / 2 + ux * edge, ey = h / 2 + uy * edge;
      ctx.fillStyle = '#FFD678';
      ctx.beginPath();
      ctx.moveTo(ex + ux * 9, ey + uy * 9); ctx.lineTo(ex - uy * 6, ey + ux * 6); ctx.lineTo(ex + uy * 6, ey - ux * 6);
      ctx.closePath(); ctx.fill();
      var st = 'To the Sun', sw = ctx.measureText(st).width;
      var lx = Math.max(6, Math.min(w - sw - 6, ex - ux * 16 - sw / 2)), ly = Math.max(52, Math.min(h - 76, ey - uy * 18));
      ctx.fillStyle = 'rgba(2,4,12,0.6)'; ctx.fillRect(lx - 3, ly - 9, sw + 6, 18);
      ctx.fillStyle = '#FFD678'; ctx.fillText(st, lx, ly);
    }

    /* --- scale bar and caption --- */
    var bar = scaleBar(1 / scale, Math.min(150, w * 0.32));
    var dw = view.dateText ? ctx.measureText(view.dateText).width : 0;
    if (bar.km > 0) {
      var barText = view.kmText ? view.kmText(bar.km) : String(bar.km) + ' km';
      /* on a narrow screen the caption needs the whole bottom line, so the scale bar sits above it */
      var crowded = dw > 0 && w - dw - 20 < 14 + Math.max(bar.px, ctx.measureText(barText).width) + 12;
      var x0 = 14, y0 = h - (crowded ? 42 : 16);
      ctx.strokeStyle = '#F7F9FC'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x0, y0 - 5); ctx.lineTo(x0, y0); ctx.lineTo(x0 + bar.px, y0); ctx.lineTo(x0 + bar.px, y0 - 5);
      ctx.stroke();
      ctx.fillStyle = '#F7F9FC'; ctx.textBaseline = 'alphabetic';
      ctx.fillText(barText, x0, y0 - 9);
    }
    if (view.dateText) {
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = 'rgba(2,4,12,0.6)'; ctx.fillRect(w - dw - 20, h - 31, dw + 12, 22);
      ctx.fillStyle = '#C7D2EE'; ctx.fillText(view.dateText, w - dw - 14, h - 15);
    }
    ctx.restore();
    return hits;
  }

  function mixHex(hexA, hexB, t) {
    var a = rgb(hexA), b = rgb(hexB);
    function two(n) { var s = Math.round(n).toString(16); return s.length < 2 ? '0' + s : s; }
    return '#' + two(a[0] + (b[0] - a[0]) * t) + two(a[1] + (b[1] - a[1]) * t) + two(a[2] + (b[2] - a[2]) * t);
  }

  /* ---------- the ladder: the map beyond the Solar System ---------- */
  /* No picture can hold both the nearest star (4 light-years) and the far galaxies (billions), so beyond the
     Oort Cloud the map becomes a ruler on which each step is ten times further than the last. Its scale is how
     long the light takes to reach us, in years, from 1 to 100 billion: for everything in and near our galaxy
     that is the same number as the distance in light-years, and it gives the furthest stops (which have no
     simple distance) an honest place. It shows how far, not which way.
       view = { hereId, pickId }   where the ship is, and the stop chosen (or null)
     Returns [{id, x, y, r}] for the page's mapHit(): one for each stop drawn, and one for the Solar System. */
  var LADDER_DECADES = Engine.LADDER_DECADES, ladderFraction = Engine.ladderFraction;
  var LADDER_TICKS = ['1', '10', '100', '1,000', '10,000', '100,000', '1 million', '10 million', '100 million', '1 billion', '10 billion', '100 billion'];
  var LADDER_NOTE = 'Each step is ten times further. For everything in and near our galaxy, years of light travel is the same as light-years of distance. This shows how far, not which way.';
  function wrapText(ctx, text, room) {
    var words = text.split(' '), lines = [], line = '';
    words.forEach(function (wd) {
      var next = line ? line + ' ' + wd : wd;
      if (line && ctx.measureText(next).width > room) { lines.push(line); line = wd; } else { line = next; }
    });
    if (line) { lines.push(line); }
    return lines;
  }
  function ladder(ctx, w, h, view) {
    var hits = [], narrow = w < 560, x0 = w * 0.08, x1 = w * 0.94, y = h * (narrow ? 0.46 : 0.5), i;
    var gold = '#F4B942', pale = '#C7D2EE';
    space(ctx, w, h);
    stars(ctx, w, h, 0, 0.7);
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';

    /* the ruler and its tenfold steps */
    ctx.strokeStyle = 'rgba(199,210,238,0.7)'; ctx.lineWidth = 2; ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    ctx.font = "600 " + (narrow ? 9 : 11) + "px 'Nunito Sans', sans-serif";
    for (i = 0; i <= LADDER_DECADES; i++) {
      var tx = x0 + (x1 - x0) * i / LADDER_DECADES;
      ctx.strokeStyle = 'rgba(199,210,238,0.7)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(tx, y - 5); ctx.lineTo(tx, y + 5); ctx.stroke();
      /* on a narrow screen there is room to name the thousandfold steps only */
      if (!narrow || i % 3 === 0) {
        var tl = LADDER_TICKS[i], tlw = ctx.measureText(tl).width;
        ctx.fillStyle = 'rgba(199,210,238,0.85)';
        ctx.fillText(tl, Math.max(2, Math.min(w - tlw - 2, tx - tlw / 2)), y + 14);
      }
    }

    /* what is on it: the Solar System at the near end, then every stop with a place of its own */
    var here = Engine.get(view.hereId), homeId = (here && !Engine.isDeep(here)) ? here.id : 'sun';
    /* a planet that goes round a star is not on the ruler itself: its star is marked for it */
    function starOf(id) {
      var s = Engine.get(id), st = (s && Engine.isDeep(s) && s.parent) ? Engine.get(s.parent) : null;
      return Engine.isDeep(st) ? { star: st.id, planet: s.name } : null;
    }
    var hereVia = starOf(view.hereId), pickVia = starOf(view.pickId);
    var marks = [{ id: homeId, name: 'The Sun and its planets', x: x0, home: true }];
    var unplaced = [];
    Engine.route().forEach(function (id) {
      var s = Engine.get(id);
      if (!Engine.isDeep(s)) { return; }
      var f = ladderFraction(Engine.lightYears(s));
      if (f === null) { unplaced.push(s); return; }
      marks.push({ id: s.id, name: s.name.charAt(0).toUpperCase() + s.name.slice(1), x: x0 + (x1 - x0) * f });
    });

    /* names go in four lanes, above and below the ruler, so stops at nearly the same distance do not overlap.
       A stop that still cannot be named keeps its dot (and is in the list under the map). */
    var lanes = [-34, 36, -58, 60, -82, 84], boxes = [];
    ctx.font = "700 " + (narrow ? 11 : 13) + "px 'Nunito Sans', sans-serif";
    /* the title and the "distance not known" labels have fixed places: keep the names off them */
    var title = 'How long light takes to reach us, in years', ttw = ctx.measureText(title).width, titleY = (narrow ? 46 : 8) + 9;
    boxes.push({ x: w - ttw - 11, y: titleY, w: ttw });
    var lost = unplaced.map(function (s, n) {
      var text = s.name.charAt(0).toUpperCase() + s.name.slice(1) + ': distance not known' + (s.id === view.hereId ? ' (you are here)' : '');
      var tw = ctx.measureText(text).width, item = { s: s, text: text, tw: tw, bx: w - tw - 11, by: (narrow ? 74 : 40) + n * 22 };
      boxes.push({ x: item.bx, y: item.by, w: tw });
      return item;
    });
    marks.forEach(function (mk) {
      var viaHere = hereVia && hereVia.star === mk.id, viaPick = pickVia && pickVia.star === mk.id;
      var chosen = mk.id === view.pickId || viaPick, at = mk.id === view.hereId || (mk.home && homeId === view.hereId) || viaHere;
      var text = mk.name + (viaHere ? ' (you are at ' + hereVia.planet + ')' : (at ? ' (you are here)' : (viaPick ? ' (' + pickVia.planet + ' chosen)' : '')));
      var tw = ctx.measureText(text).width, bx = Math.max(4, Math.min(w - tw - 4, mk.x - tw / 2)), k, by = null;
      for (k = 0; k < lanes.length; k++) {
        var cy = y + lanes[k];
        if (cy - 9 < 4 || cy + 9 > h - 4) { continue; }
        if (boxes.some(function (o) { return bx < o.x + o.w + 6 && bx + tw + 6 > o.x && Math.abs(cy - o.y) < 18; })) { continue; }
        by = cy; break;
      }
      var colour = (chosen || at) ? gold : pale;
      if (by !== null) {
        boxes.push({ x: bx, y: by, w: tw });
        ctx.strokeStyle = rgba(colour, 0.5); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(mk.x, y); ctx.lineTo(mk.x, by + (by < y ? 9 : -9)); ctx.stroke();
        ctx.fillStyle = 'rgba(2,4,12,0.6)'; ctx.fillRect(bx - 3, by - 9, tw + 6, 18);
        ctx.fillStyle = colour;
        ctx.fillText(text, bx, by);
        /* the name can be tapped as well as the dot, so two stops at the same distance can both be chosen */
        hits.push({ id: mk.id, x: bx + tw / 2, y: by, r: 0, label: true });
      }
      if (mk.home) {
        softBlob(ctx, mk.x, y, 16, '#FFD678', 0.55);
        ctx.fillStyle = '#FFF7DC';
        ctx.beginPath(); ctx.arc(mk.x, y, 4, 0, TAU); ctx.fill();
      } else {
        ctx.fillStyle = colour;
        ctx.beginPath(); ctx.arc(mk.x, y, chosen ? 6 : 4.5, 0, TAU); ctx.fill();
        if (chosen) { ctx.strokeStyle = gold; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(mk.x, y, 10, 0, TAU); ctx.stroke(); }
      }
      hits.push({ id: mk.id, x: mk.x, y: y, r: 6 });
    });

    /* a stop with no figure at all: named at the far end, never given a made-up place */
    lost.forEach(function (item) {
      ctx.fillStyle = 'rgba(2,4,12,0.6)'; ctx.fillRect(item.bx - 3, item.by - 9, item.tw + 6, 18);
      ctx.fillStyle = (item.s.id === view.pickId || item.s.id === view.hereId) ? gold : pale;
      ctx.fillText(item.text, item.bx, item.by);
      hits.push({ id: item.s.id, x: item.bx + item.tw / 2, y: item.by, r: 0 });
    });

    /* the title (top right, clear of the place name), and the note along the foot */
    ctx.font = "700 " + (narrow ? 11 : 13) + "px 'Nunito Sans', sans-serif";
    ctx.fillStyle = 'rgba(2,4,12,0.6)'; ctx.fillRect(w - ttw - 14, titleY - 9, ttw + 6, 18);
    ctx.fillStyle = pale;
    ctx.fillText(title, w - ttw - 11, titleY);
    ctx.font = "600 " + (narrow ? 10 : 12) + "px 'Nunito Sans', sans-serif";
    var lines = wrapText(ctx, LADDER_NOTE, w - 24), lh = narrow ? 13 : 15;
    lines.forEach(function (ln, n) {
      ctx.fillStyle = 'rgba(199,210,238,0.9)';
      ctx.fillText(ln, 12, h - 10 - (lines.length - 1 - n) * lh);
    });
    return hits;
  }

  return { orbit: orbit, region: region, deep: deep, ladder: ladder, journey: journey, descent: descent, map: map, scaleBar: scaleBar, inShape: inShape };
}));
