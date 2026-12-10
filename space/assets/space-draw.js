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
 *   SpaceDraw.zip(ctx, w, h, progress, still)        the jump between bodies (progress 0..1)
 *   SpaceDraw.descent(ctx, w, h, body, altitudeKm)   falling through the atmosphere to the end point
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

  function globe(ctx, cx, cy, R, body, t) {
    var look = body.look, rand, f;
    var rot = t * 0.05;

    f = feature(body, 'glow');
    if (f) {
      var halo = ctx.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * (1.1 + f.amount * 0.5));
      halo.addColorStop(0, rgba(f.colour, 0.55 * Math.min(1, f.amount * 2)));
      halo.addColorStop(1, rgba(f.colour, 0));
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(cx, cy, R * (1.1 + f.amount * 0.5), 0, TAU); ctx.fill();
    }

    var rings = feature(body, 'rings');
    if (rings) { ringHalf(ctx, cx, cy, R, rings, true); }

    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
    ctx.fillStyle = look.base;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

    f = feature(body, 'bands');
    if (f && f.belts) {
      /* real, named belts at their true latitudes, with any storms (spots) on top, turning with the globe */
      belts(ctx, cx, cy, R, f, 0);
      outlines(ctx, cx, cy, R, mappedFor(body, body.look.features.indexOf(f)), f.colour, rot, 0, false);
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

    if (rings) { ringHalf(ctx, cx, cy, R, rings, false); }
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

  /* Is a place inside an outline? Counts crossings on the flat longitude and latitude pairs, which is right
     for land outlines because none of them crosses the 180 degree line. */
  function inShape(pts, lon, lat) {
    var hit = false;
    for (var i = 0, j = pts.length - 2; i < pts.length; j = i, i += 2) {
      if ((pts[i + 1] > lat) !== (pts[j + 1] > lat) &&
          lon < (pts[j] - pts[i]) * (lat - pts[i + 1]) / (pts[j + 1] - pts[i + 1]) + pts[i]) { hit = !hit; }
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

  function orbit(ctx, w, h, body, t) {
    space(ctx, w, h);
    stars(ctx, w, h, t, 1);
    var R = Math.min(w, h) * 0.3;
    globe(ctx, w / 2, h / 2, R, body, t);
  }

  /* ---------- the zip between bodies ---------- */
  function zip(ctx, w, h, progress, still) {
    space(ctx, w, h);
    var p = clamp01(progress);
    if (still) {
      stars(ctx, w, h, 0, 1);
      var bw = Math.min(w * 0.6, 360), bx = (w - bw) / 2, by = h / 2 - 6;
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(bx, by, bw, 12);
      ctx.fillStyle = '#F4B942';
      ctx.fillRect(bx, by, bw * p, 12);
      return;
    }
    var power = Math.sin(p * Math.PI);            /* speed up, then slow down */
    var cx = w / 2, cy = h / 2, reach = Math.sqrt(w * w + h * h) / 2;
    ctx.lineCap = 'round';
    for (var i = 0; i < STARS.length; i++) {
      var s = STARS[i];
      var ang = s.p + i;
      var d0 = ((s.x * 0.9 + p * (0.6 + s.y * 1.6)) % 1) * reach;
      var len = 2 + power * (30 + s.y * 160) * (d0 / reach + 0.2);
      var x0 = cx + Math.cos(ang) * d0, y0 = cy + Math.sin(ang) * d0;
      ctx.strokeStyle = s.warm ? 'rgba(255,226,170,' + (0.35 + 0.6 * power) + ')' : 'rgba(200,225,255,' + (0.35 + 0.6 * power) + ')';
      ctx.lineWidth = s.s * (0.8 + power * 0.8);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + Math.cos(ang) * len, y0 + Math.sin(ang) * len);
      ctx.stroke();
    }
    var glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, reach * 0.5);
    glow.addColorStop(0, 'rgba(160,200,255,' + (0.22 * power) + ')');
    glow.addColorStop(1, 'rgba(160,200,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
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
  }

  function mixHex(hexA, hexB, t) {
    var a = rgb(hexA), b = rgb(hexB);
    function two(n) { var s = Math.round(n).toString(16); return s.length < 2 ? '0' + s : s; }
    return '#' + two(a[0] + (b[0] - a[0]) * t) + two(a[1] + (b[1] - a[1]) * t) + two(a[2] + (b[2] - a[2]) * t);
  }

  return { orbit: orbit, zip: zip, descent: descent };
}));
