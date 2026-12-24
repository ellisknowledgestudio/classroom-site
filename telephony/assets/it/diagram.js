/* eks-i18n: it; source 7c1b31151f70 (translated from /telephony/assets/diagram.js) */
/*!
 * diagram.js  –  Ellis Knowledge Studio, Telephony & Voice
 * Path: /telephony/assets/diagram.js
 *
 * Three reusable diagrams for the Telephony tools. It defines one global, TPDiagram.
 * Styles are the tpd-* rules in telephony.css.
 *
 * 1. TPDiagram.signalPath(mount, { stages: [{ icon, label, sub, text }], onStage: fn(i) })
 *      A row of boxes a signal passes through, lit one at a time, with an explanation below.
 *      Returns { go(i), next(), prev(), play(), stop(), index() }.
 *      Use for: voice -> microphone -> wire -> exchange -> earpiece, or the stages of an ADC.
 *
 * 2. TPDiagram.ladder(mount, { parties: ['Alice', 'Proxy', 'Bob'],
 *                              messages: [{ from: 0, to: 1, label: 'INVITE', kind: '', text: '...' }] })
 *      A message sequence chart ("ladder"), revealed one message at a time.
 *      kind is '' (request), 'info', 'ok', 'bad' or 'media' (a thick two-way stream).
 *      Returns { next(), prev(), reset(), all(), index() } and calls opts.onStep(i, message).
 *      Use for: SIP call set-up, SS7 signalling, a mobile handover.
 *
 * 3. TPDiagram.network(mount, { width, height, nodes: [{ id, x, y, label, icon }], links: [['a', 'b']] })
 *      A network map with packets you can send along a route.
 *      Returns { send(['a', 'b', 'c'], { color, ms, dropAt: 'b', delay, onDone }), light(id, on), clear() }.
 *      Use for: packets crossing the internet, circuit switching through exchanges.
 *
 * No backticks, no libraries.
 */
(function (root) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var D = {};
  root.TPDiagram = D;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text !== undefined) { e.textContent = text; } return e; }
  function svg(tag, attrs, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) { if (Object.prototype.hasOwnProperty.call(attrs, k)) { e.setAttribute(k, attrs[k]); } }
    if (text !== undefined) { e.textContent = text; }
    return e;
  }
  var reduced = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------ 1. signal path */
  D.signalPath = function (mount, opts) {
    var stages = opts.stages, at = -1, timer = null;
    mount.innerHTML = '';
    var row = el('div', 'tpd-path'), explain = el('div', 'tp-explain'), bar = el('div', 'tp-row');
    explain.setAttribute('aria-live', 'polite');
    var boxes = stages.map(function (s, i) {
      if (i > 0) { var a = el('span', 'tpd-arrow', '→'); a.setAttribute('aria-hidden', 'true'); row.appendChild(a); }
      var b = el('button', 'tpd-stage'); b.type = 'button';
      if (s.icon) { var ic = el('i', '', s.icon); ic.setAttribute('aria-hidden', 'true'); b.appendChild(ic); }
      b.appendChild(el('b', '', s.label));
      if (s.sub) { b.appendChild(el('span', '', s.sub)); }
      b.addEventListener('click', function () { stop(); go(i); });
      row.appendChild(b); return b;
    });
    var prevB = el('button', 'tp-btn ghost', '← Indietro'), nextB = el('button', 'tp-btn', 'Passo successivo →'), playB = el('button', 'tp-btn ghost', '▶ Riproduci tutto');
    prevB.type = nextB.type = playB.type = 'button';
    bar.appendChild(prevB); bar.appendChild(nextB); bar.appendChild(playB);
    mount.appendChild(row); mount.appendChild(explain); mount.appendChild(bar);
    function go(i) {
      at = Math.max(0, Math.min(stages.length - 1, i));
      boxes.forEach(function (b, k) { b.classList.toggle('on', k === at); b.classList.toggle('done', k < at); });
      explain.innerHTML = '';
      explain.appendChild(el('strong', '', (at + 1) + '. ' + stages[at].label + ' '));
      explain.appendChild(document.createTextNode(stages[at].text || ''));
      prevB.disabled = at === 0; nextB.disabled = at === stages.length - 1;
      if (opts.onStage) { opts.onStage(at, stages[at]); }
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; playB.textContent = '▶ Riproduci tutto'; } }
    function play() {
      if (timer) { stop(); return; }
      go(0); playB.textContent = '■ Ferma';
      timer = setInterval(function () { if (at >= stages.length - 1) { stop(); return; } go(at + 1); }, opts.stepMs || 2600);
    }
    prevB.addEventListener('click', function () { stop(); go(at - 1); });
    nextB.addEventListener('click', function () { stop(); go(at + 1); });
    playB.addEventListener('click', play);
    go(0);
    return { go: go, next: function () { go(at + 1); }, prev: function () { go(at - 1); }, play: play, stop: stop, index: function () { return at; } };
  };

  /* ----------------------------------------------------------------- 2. ladder */
  D.ladder = function (mount, opts) {
    var parties = opts.parties, msgs = opts.messages, W = opts.width || 720, top = 54, rowH = opts.rowH || 44;
    var H = top + msgs.length * rowH + 24, at = 0;
    mount.innerHTML = '';
    var s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'tpd-svg', role: 'img', 'aria-label': opts.label || 'Diagramma della sequenza dei messaggi' });
    var defs = svg('defs', {});
    s.appendChild(defs);
    var xs = parties.map(function (p, i) { return W * (i + 0.5) / parties.length; });
    parties.forEach(function (p, i) {
      var g = svg('g', { 'class': 'tpd-party' }), bw = Math.min(150, W / parties.length - 16);
      g.appendChild(svg('rect', { x: xs[i] - bw / 2, y: 8, width: bw, height: 32, rx: 8 }));
      g.appendChild(svg('text', { x: xs[i], y: 29 }, p));
      s.appendChild(g);
      s.appendChild(svg('line', { 'class': 'tpd-life', x1: xs[i], y1: 40, x2: xs[i], y2: H - 8 }));
    });
    var groups = msgs.map(function (m, i) {
      var y = top + i * rowH + 18, x1 = xs[m.from], x2 = xs[m.to], dir = x2 > x1 ? 1 : -1;
      var g = svg('g', { 'class': 'tpd-msg' + (m.kind ? ' k-' + m.kind : '') });
      if (m.kind === 'media') {
        g.appendChild(svg('line', { x1: x1 + 10 * dir, y1: y, x2: x2 - 10 * dir, y2: y }));
        g.appendChild(svg('polygon', { points: (x2 - 2 * dir) + ',' + y + ' ' + (x2 - 14 * dir) + ',' + (y - 7) + ' ' + (x2 - 14 * dir) + ',' + (y + 7) }));
        g.appendChild(svg('polygon', { points: (x1 + 2 * dir) + ',' + y + ' ' + (x1 + 14 * dir) + ',' + (y - 7) + ' ' + (x1 + 14 * dir) + ',' + (y + 7) }));
      } else {
        g.appendChild(svg('line', { x1: x1, y1: y, x2: x2 - 10 * dir, y2: y }));
        g.appendChild(svg('polygon', { points: (x2 - 1 * dir) + ',' + y + ' ' + (x2 - 12 * dir) + ',' + (y - 6) + ' ' + (x2 - 12 * dir) + ',' + (y + 6) }));
      }
      g.appendChild(svg('text', { x: (x1 + x2) / 2, y: y - 7 }, m.label));
      s.appendChild(g); return g;
    });
    var explain = el('div', 'tp-explain'), bar = el('div', 'tp-row');
    explain.setAttribute('aria-live', 'polite');
    var prevB = el('button', 'tp-btn ghost', '← Indietro'), nextB = el('button', 'tp-btn', 'Messaggio successivo →'), resetB = el('button', 'tp-btn ghost', 'Ricomincia');
    prevB.type = nextB.type = resetB.type = 'button';
    bar.appendChild(prevB); bar.appendChild(nextB); bar.appendChild(resetB);
    mount.appendChild(s); mount.appendChild(explain); mount.appendChild(bar);
    function draw() {
      groups.forEach(function (g, i) { g.classList.toggle('show', i < at); g.classList.toggle('now', i === at - 1); });
      explain.innerHTML = '';
      if (at === 0) { explain.textContent = opts.intro || 'Premi "Messaggio successivo" per seguire la chiamata passo dopo passo.'; }
      else {
        var m = msgs[at - 1];
        explain.appendChild(el('strong', '', at + '. ' + m.label + ' '));
        explain.appendChild(document.createTextNode(m.text || ''));
      }
      prevB.disabled = at === 0; nextB.disabled = at === msgs.length;
      if (opts.onStep) { opts.onStep(at, at ? msgs[at - 1] : null); }
    }
    function set(n) { at = Math.max(0, Math.min(msgs.length, n)); draw(); }
    prevB.addEventListener('click', function () { set(at - 1); });
    nextB.addEventListener('click', function () { set(at + 1); });
    resetB.addEventListener('click', function () { set(0); });
    draw();
    return { next: function () { set(at + 1); }, prev: function () { set(at - 1); }, reset: function () { set(0); }, all: function () { set(msgs.length); }, index: function () { return at; } };
  };

  /* ---------------------------------------------------------------- 3. network */
  D.network = function (mount, opts) {
    var W = opts.width || 720, H = opts.height || 220, byId = {}, live = [], raf = null;
    mount.innerHTML = '';
    var s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'tpd-svg', role: 'img', 'aria-label': opts.label || 'Schema della rete' });
    var linkLayer = svg('g', {}), pktLayer = svg('g', {}), nodeLayer = svg('g', {});
    s.appendChild(linkLayer); s.appendChild(pktLayer); s.appendChild(nodeLayer);
    opts.nodes.forEach(function (n) { byId[n.id] = n; });
    (opts.links || []).forEach(function (l) {
      var a = byId[l[0]], b = byId[l[1]];
      linkLayer.appendChild(svg('line', { 'class': 'tpd-link', x1: a.x, y1: a.y, x2: b.x, y2: b.y }));
    });
    opts.nodes.forEach(function (n) {
      var g = svg('g', { 'class': 'tpd-node' });
      if (n.shape === 'rect') { g.appendChild(svg('rect', { x: n.x - 26, y: n.y - 20, width: 52, height: 40, rx: 8 })); }
      else { g.appendChild(svg('circle', { cx: n.x, cy: n.y, r: n.r || 22 })); }
      if (n.icon) { g.appendChild(svg('text', { 'class': 'ico', x: n.x, y: n.y + 8, 'aria-hidden': 'true' }, n.icon)); }
      if (n.label) { g.appendChild(svg('text', { x: n.x, y: n.y + (n.labelDy || 40) }, n.label)); }
      nodeLayer.appendChild(g); n.g = g;
    });
    mount.appendChild(s);
    function tick(now) {
      raf = null;
      for (var i = live.length - 1; i >= 0; i--) {
        var p = live[i], t = (now - p.t0) / p.ms;
        if (t < 0) { continue; }
        var segs = p.pts.length - 1, stopAt = p.dropIndex >= 0 ? p.dropIndex / segs : 1;
        if (t >= stopAt) {
          if (p.dropIndex >= 0 && !p.falling) { p.falling = now; p.dot.setAttribute('fill', '#FF6B6B'); }
          if (p.dropIndex < 0 || now - p.falling > 500) { p.dot.remove(); live.splice(i, 1); if (p.onDone) { p.onDone(p.dropIndex < 0); } continue; }
          var f = (now - p.falling) / 500, dp = p.pts[p.dropIndex];
          p.dot.setAttribute('cx', dp.x); p.dot.setAttribute('cy', dp.y + f * 34); p.dot.setAttribute('opacity', String(1 - f));
          continue;
        }
        var u = t * segs, k = Math.min(segs - 1, Math.floor(u)), fr = u - k, a = p.pts[k], b = p.pts[k + 1];
        p.dot.setAttribute('cx', a.x + (b.x - a.x) * fr); p.dot.setAttribute('cy', a.y + (b.y - a.y) * fr + (p.lane || 0)); p.dot.setAttribute('opacity', '1');
      }
      if (live.length) { raf = root.requestAnimationFrame(tick); }
    }
    /* Send one packet along a list of node ids. o: { color, ms (whole journey), delay (ms before it sets off), dropAt (node id where it is lost), lane (px offset), onDone(arrived) } */
    function send(path, o) {
      o = o || {};
      var pts = path.map(function (id) { return byId[id]; });
      if (reduced) { if (o.onDone) { setTimeout(function () { o.onDone(!o.dropAt); }, 0); } return; }
      var dot = svg('circle', { 'class': 'tpd-pkt', r: o.r || 6, fill: o.color || '#F4B942', cx: pts[0].x, cy: pts[0].y, opacity: '0' });
      pktLayer.appendChild(dot);
      live.push({ dot: dot, pts: pts, ms: o.ms || 1600, t0: root.performance.now() + (o.delay || 0), dropIndex: o.dropAt ? path.indexOf(o.dropAt) : -1, lane: o.lane || 0, onDone: o.onDone, falling: 0 });
      if (!raf) { raf = root.requestAnimationFrame(tick); }
    }
    function clear() { live.forEach(function (p) { p.dot.remove(); }); live = []; }
    function light(id, on) { if (byId[id]) { byId[id].g.classList.toggle('on', on !== false); } }
    return { send: send, clear: clear, light: light, svg: s, node: function (id) { return byId[id]; } };
  };
})(window);
