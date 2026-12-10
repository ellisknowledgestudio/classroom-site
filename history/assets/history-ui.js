/* History Through Time: the page. Builds the globe, the timeline and the pin cards inside #history-app.
 * Needs HistoryEngine, Globe and HistoryLand. No template literals, no libraries.
 *
 * Pins are read from the file named in data-pins on #history-app (default /history/assets/pins.json),
 * or from window.HISTORY_PINS when a page sets it.
 * Add ?demo to the address for a hands-free run (for screen recordings): it plays the timeline and
 * opens each pin as it is reached.
 */
(function () {
  'use strict';
  var H = window.HistoryEngine, G = window.Globe;
  var app = document.getElementById('history-app');
  if (!app || !H || !G) { return; }

  var DEMO = /[?&]demo\b/.test(window.location.search);
  var still = !DEMO && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PLAY_SPEED = 14;                /* slider steps a second: the whole of history in about 43 seconds */

  var pins = [], byId = {}, shown = {};
  var pos = H.SLIDER_MAX, selected = null, playing = false, tween = null, lastCurrent = null, lastEra = null;
  var globe, ui = {};

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (text !== undefined) { n.textContent = text; }
    return n;
  }
  function track(name, detail) {
    if (typeof window.gtag === 'function') { window.gtag('event', name, detail || {}); }
  }
  function eraNow() { return H.eraAt(H.sliderToYear(pos)); }
  function eraDates(era) { return H.formatYear(era.from) + ' to ' + H.formatYear(era.to); }
  function dateOf(pin) { return pin.date || H.formatYear(pin.year); }

  /* ---------- layout ---------- */

  function build() {
    app.textContent = '';
    var stage = el('div', 'ht-stage');
    var left = el('div', 'ht-globe');
    ui.canvas = el('canvas', 'ht-canvas');
    ui.canvas.setAttribute('tabindex', '0');
    ui.canvas.setAttribute('role', 'img');
    ui.canvas.setAttribute('aria-label', 'A globe of the Earth with glowing pins. Drag it, or use the arrow keys, to spin it. Every pin is also in the list below.');
    left.appendChild(ui.canvas);
    left.appendChild(el('p', 'ht-hint', 'Drag the globe to spin it. Tap a glowing pin to read about it.'));
    ui.card = el('div', 'ht-card');
    ui.card.setAttribute('aria-live', 'polite');
    stage.appendChild(left);
    stage.appendChild(ui.card);

    var time = el('div', 'ht-time');
    var read = el('div', 'ht-read');
    ui.year = el('span', 'ht-year');
    ui.eraName = el('span', 'ht-era-name');
    read.appendChild(ui.year);
    read.appendChild(ui.eraName);
    var row = el('div', 'ht-row');
    ui.play = el('button', 'ht-play', 'Play');
    ui.play.type = 'button';
    ui.slider = el('input', 'ht-slider');
    ui.slider.type = 'range';
    ui.slider.min = '0';
    ui.slider.max = String(H.SLIDER_MAX);
    ui.slider.step = '1';
    ui.slider.setAttribute('aria-label', 'Timeline: 3000 BC to 2000');
    row.appendChild(ui.play);
    row.appendChild(ui.slider);
    ui.eras = el('div', 'ht-eras');
    ui.eras.setAttribute('role', 'group');
    ui.eras.setAttribute('aria-label', 'Jump to an era');
    ui.eraButtons = H.ERAS.map(function (era) {
      var b = el('button', 'ht-era');
      b.type = 'button';
      b.style.setProperty('--era', era.colour);
      b.appendChild(el('strong', '', era.name));
      b.appendChild(el('span', '', eraDates(era)));
      b.addEventListener('click', function () { stopPlay(); jumpToEra(era); });
      ui.eras.appendChild(b);
      return b;
    });
    time.appendChild(read);
    time.appendChild(row);
    time.appendChild(ui.eras);

    var list = el('div', 'ht-list');
    ui.listTitle = el('h2', '', 'Pins in this era');
    ui.listBox = el('div', 'ht-list-box');
    list.appendChild(ui.listTitle);
    list.appendChild(ui.listBox);

    app.appendChild(stage);
    app.appendChild(time);
    app.appendChild(list);

    ui.slider.addEventListener('input', function () {
      stopPlay(); tween = null;
      setPos(Number(ui.slider.value));
    });
    ui.play.addEventListener('click', function () { if (playing) { stopPlay(); } else { startPlay(); } });
  }

  /* ---------- the card ---------- */

  function showEraCard(era) {
    var here = H.visiblePins(pins, pos);
    ui.card.textContent = '';
    ui.card.style.setProperty('--era', era.colour);
    ui.card.appendChild(el('p', 'ht-tag', eraDates(era)));
    ui.card.appendChild(el('h2', '', era.name));
    ui.card.appendChild(el('p', 'ht-summary', here.length
      ? (here.length === 1 ? '1 pin is glowing' : here.length + ' pins are glowing') + ' in this era. Tap one on the globe, or pick it from the list below, to find out what happened there.'
      : 'No pins have been added to this era yet.'));
  }

  function showPinCard(pin) {
    var era = H.eraById(pin.era);
    ui.card.textContent = '';
    ui.card.style.setProperty('--era', era.colour);
    var close = el('button', 'ht-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close this card');
    close.addEventListener('click', function () { select(null); });
    ui.card.appendChild(close);
    ui.card.appendChild(el('p', 'ht-tag', era.name));
    ui.card.appendChild(el('h2', '', pin.title));
    var meta = el('p', 'ht-meta');
    meta.appendChild(el('span', 'ht-date', dateOf(pin)));
    meta.appendChild(el('span', 'ht-place', pin.place));
    ui.card.appendChild(meta);
    ui.card.appendChild(el('p', 'ht-summary', pin.summary));
    if (pin.link) {
      var a = el('a', 'ht-link', pin.link.label + ' →');
      a.href = pin.link.href;
      ui.card.appendChild(a);
    }
    var next = pin.next && byId[pin.next];
    if (next) {
      var b = el('button', 'ht-next');
      b.type = 'button';
      b.appendChild(el('span', '', 'What happened next'));
      b.appendChild(el('strong', '', next.title + ' (' + dateOf(next) + ') →'));
      b.addEventListener('click', function () { stopPlay(); select(next, { sweep: true }); track('history_next', { pin: next.id }); });
      ui.card.appendChild(b);
    }
  }

  /* ---------- moving through time ---------- */

  function renderList() {
    var era = eraNow(), here = H.visiblePins(pins, pos);
    ui.listTitle.textContent = 'Pins in the ' + era.name + ' era';
    ui.listBox.textContent = '';
    if (!here.length) { ui.listBox.appendChild(el('p', 'ht-none', 'No pins yet.')); }
    here.forEach(function (pin) {
      var b = el('button', 'ht-pin' + (selected === pin ? ' is-on' : ''));
      b.type = 'button';
      b.style.setProperty('--era', era.colour);
      b.appendChild(el('strong', '', pin.title));
      b.appendChild(el('span', '', dateOf(pin) + ' · ' + pin.place));
      b.addEventListener('click', function () { stopPlay(); select(pin); });
      ui.listBox.appendChild(b);
    });
  }

  function setPos(next, keepSlider) {
    pos = Math.max(0, Math.min(H.SLIDER_MAX, next));
    var year = H.sliderToYear(pos), era = H.eraAt(year);
    if (!keepSlider) { ui.slider.value = String(Math.round(pos)); }
    ui.year.textContent = H.formatYear(year);
    ui.eraName.textContent = era.name;
    ui.eraName.style.color = era.colour;
    ui.slider.setAttribute('aria-valuetext', H.formatYear(year) + ', ' + era.name);
    ui.slider.style.setProperty('--era', era.colour);
    ui.slider.style.setProperty('--fill', (pos / H.SLIDER_MAX * 100) + '%');
    if (era !== lastEra) {
      lastEra = era;
      H.ERAS.forEach(function (e, i) { ui.eraButtons[i].setAttribute('aria-pressed', e === era ? 'true' : 'false'); });
      if (selected && selected.era !== era.id) { selected = null; }
      if (!selected) { showEraCard(era); }
      renderList();
    }
  }

  function select(pin, how) {
    selected = pin || null;
    if (!pin) { showEraCard(eraNow()); renderList(); return; }
    var target = H.yearToSlider(pin.year);
    if (how && how.sweep && !still) {
      tween = { from: pos, to: target, t: 0, secs: 1.4, pin: pin };      /* sweep the slider so the eras change on the way */
    } else {
      tween = null;
      setPos(target);
    }
    selected = pin;
    globe.flyTo(pin.lon, pin.lat, 900);
    if (!tween) { showPinCard(pin); renderList(); }
    track('history_pin_open', { pin: pin.id });
  }

  function jumpToEra(era) {
    var first = pins.filter(function (p) { return p.era === era.id; }).sort(function (a, b) { return a.year - b.year; })[0];
    selected = null; tween = null;
    setPos(first ? H.yearToSlider(first.year) : H.yearToSlider(Math.round((era.from + era.to) / 2)));
    showEraCard(era);
    renderList();
    if (first) { globe.flyTo(first.lon, first.lat, 900); }
  }

  function startPlay() {
    if (pos >= H.SLIDER_MAX - 0.5) { selected = null; lastCurrent = null; setPos(0); showEraCard(eraNow()); renderList(); }
    playing = true; tween = null;
    ui.play.textContent = 'Pause';
    ui.play.classList.add('is-on');
    track('history_play');
  }
  function stopPlay() {
    if (!playing) { return; }
    playing = false;
    ui.play.textContent = 'Play';
    ui.play.classList.remove('is-on');
  }

  /* Called by the globe before every drawing. */
  function frame(dt) {
    if (tween) {
      tween.t = Math.min(1, tween.t + dt / tween.secs);
      var e = tween.t < 0.5 ? 2 * tween.t * tween.t : 1 - Math.pow(-2 * tween.t + 2, 2) / 2;
      var pin = tween.pin;
      setPos(tween.from + (tween.to - tween.from) * e);
      if (tween && tween.t >= 1) { tween = null; selected = pin; showPinCard(pin); renderList(); }
      else { selected = pin; }
    } else if (playing) {
      setPos(pos + dt * PLAY_SPEED);
      var now = H.currentPin(pins, pos);
      if (now && now !== lastCurrent) {
        lastCurrent = now;
        globe.flyTo(now.lon, now.lat, 1100);
        if (DEMO) { selected = now; showPinCard(now); renderList(); }
      }
      if (pos >= H.SLIDER_MAX) { stopPlay(); }
    }
    /* pins fade in and out as the slider moves */
    var ease = still ? 1 : Math.min(1, dt * 5);
    globe.setPins(pins.map(function (p) {
      var want = H.strength(p, pos);
      shown[p.id] = (shown[p.id] || 0) + (want - (shown[p.id] || 0)) * ease;
      return { id: p.id, lon: p.lon, lat: p.lat, colour: H.eraById(p.era).colour, glow: shown[p.id], selected: p === selected, label: p.title };
    }));
  }

  /* ---------- start ---------- */

  function start(list) {
    var problems = H.validate(list);
    if (problems.length && window.console) { window.console.warn('History pins need attention:\n' + problems.join('\n')); }
    pins = list;
    pins.forEach(function (p) { byId[p.id] = p; });
    build();
    globe = G.create(ui.canvas, {
      land: window.HistoryLand || [],
      reducedMotion: still,
      onFrame: frame,
      onPick: function (hit) {
        if (!hit) { return; }
        stopPlay();
        select(byId[hit.id]);
      }
    });
    setPos(H.SLIDER_MAX);
    var first = H.currentPin(pins, pos);
    if (first) { globe.flyTo(first.lon, first.lat, 0); }
    frame(0);
    globe.draw();
    if (DEMO) { window.setTimeout(function () { setPos(0); startPlay(); }, 1200); }
  }

  function fail() {
    app.textContent = '';
    app.appendChild(el('p', 'ht-error', 'Sorry, the history pins could not be loaded. Please refresh the page to try again.'));
  }

  if (Array.isArray(window.HISTORY_PINS)) {
    start(window.HISTORY_PINS);
  } else {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', app.getAttribute('data-pins') || '/history/assets/pins.json');
    xhr.onload = function () {
      var list = null;
      try { list = JSON.parse(xhr.responseText); } catch (err) { list = null; }
      if (xhr.status >= 200 && xhr.status < 300 && Array.isArray(list)) { start(list); } else { fail(); }
    };
    xhr.onerror = fail;
    xhr.send();
  }
}());
