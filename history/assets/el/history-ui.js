/* eks-i18n: el; source 8e5feb44edf7 (translated from /history/assets/history-ui.js) */
/* History Through Time: the page. Builds the globe, the timeline and the pin cards inside #history-app.
 * Needs HistoryEngine, Globe and HistoryLand. No template literals, no libraries.
 *
 * Pins are read from the file named in data-pins on #history-app (default /history/assets/pins.json),
 * or from window.HISTORY_PINS when a page sets it. Trails the same way: data-trails, or window.HISTORY_TRAILS.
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
  var PLAY_SPEED = 7;                 /* slider steps a second: the whole of history in about 86 seconds */
  var HOP_GAP = 1.6;                  /* while playing, the globe turns to a new pin no more often than this (seconds) */

  var pins = [], trails = [], byId = {}, shown = {}, sinceHop = 99;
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
  function eraDates(era) { return H.formatYear(era.from) + ' έως ' + H.formatYear(era.to); }
  function dateOf(pin) { return pin.date || H.formatYear(pin.year); }

  /* ---------- layout ---------- */

  function build() {
    app.textContent = '';
    var stage = el('div', 'ht-stage');
    var left = el('div', 'ht-globe');
    ui.canvas = el('canvas', 'ht-canvas');
    ui.canvas.setAttribute('tabindex', '0');
    ui.canvas.setAttribute('role', 'img');
    ui.canvas.setAttribute('aria-label', 'Μια υδρόγειος με φωτεινές πινέζες. Σύρε την ή χρησιμοποίησε τα βελάκια για να τη γυρίσεις. Κάθε πινέζα υπάρχει και στην παρακάτω λίστα.');
    left.appendChild(ui.canvas);
    var zoom = el('div', 'ht-zoom');
    zoom.setAttribute('role', 'group');
    zoom.setAttribute('aria-label', 'Ζουμ της υδρογείου');
    ui.zoomIn = el('button', '', '+');
    ui.zoomIn.type = 'button';
    ui.zoomIn.setAttribute('aria-label', 'Μεγέθυνση');
    ui.zoomOut = el('button', '', '−');
    ui.zoomOut.type = 'button';
    ui.zoomOut.setAttribute('aria-label', 'Σμίκρυνση');
    ui.zoomOut.disabled = true;
    ui.zoomIn.addEventListener('click', function () { globe.zoomBy(1.6); });
    ui.zoomOut.addEventListener('click', function () { globe.zoomBy(1 / 1.6); });
    zoom.appendChild(ui.zoomIn);
    zoom.appendChild(ui.zoomOut);
    left.appendChild(zoom);
    left.appendChild(el('p', 'ht-hint', 'Σύρε την υδρόγειο για να τη γυρίσεις. Πάτησε μια φωτεινή πινέζα για να διαβάσεις την ιστορία της. Χρησιμοποίησε τα + και − για ζουμ.'));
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
    ui.play = el('button', 'ht-play', 'Αναπαραγωγή');
    ui.play.type = 'button';
    ui.slider = el('input', 'ht-slider');
    ui.slider.type = 'range';
    ui.slider.min = '0';
    ui.slider.max = String(H.SLIDER_MAX);
    ui.slider.step = '1';
    ui.slider.setAttribute('aria-label', 'Χρονολόγιο: ' + H.formatYear(H.ERAS[0].from) + ' έως ' + H.LAST_YEAR);
    row.appendChild(ui.play);
    row.appendChild(ui.slider);
    ui.eras = el('div', 'ht-eras');
    ui.eras.setAttribute('role', 'group');
    ui.eras.setAttribute('aria-label', 'Πήγαινε σε μια περίοδο');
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
    ui.listTitle = el('h2', '', 'Πινέζες αυτής της περιόδου');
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
      ? (here.length === 1 ? '1 πινέζα φωτίζεται' : here.length + ' πινέζες φωτίζονται') + ' σε αυτή την περίοδο. Πάτησε μία στην υδρόγειο ή διάλεξέ την από την παρακάτω λίστα, για να μάθεις τι συνέβη εκεί.'
      : 'Δεν έχουν προστεθεί ακόμα πινέζες σε αυτή την περίοδο.'));
  }

  function showPinCard(pin) {
    var era = H.eraById(pin.era);
    ui.card.textContent = '';
    ui.card.style.setProperty('--era', era.colour);
    var close = el('button', 'ht-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', 'Κλείσε αυτή την κάρτα');
    close.addEventListener('click', function () { select(null); });
    ui.card.appendChild(close);
    ui.card.appendChild(el('p', 'ht-tag', era.name));
    ui.card.appendChild(el('h2', '', pin.title));
    var meta = el('p', 'ht-meta');
    meta.appendChild(el('span', 'ht-date', dateOf(pin)));
    meta.appendChild(el('span', 'ht-place', pin.place));
    ui.card.appendChild(meta);
    ui.card.appendChild(el('p', 'ht-summary', pin.summary));
    H.trailsOf(trails, pin.id).forEach(function (on) {
      var row = el('p', 'ht-trail');
      row.appendChild(el('strong', '', 'Διαδρομή: ' + on.trail.name));
      if (on.trail.pins.length > 1) { row.appendChild(el('span', '', ' Στάση ' + (on.index + 1) + ' από ' + on.trail.pins.length + '.')); }
      else { row.appendChild(el('span', '', ' Η διακεκομμένη γραμμή δείχνει την πορεία.')); }
      var before = byId[on.trail.pins[on.index - 1]];
      if (before) {
        var back = el('button', 'ht-back', '← ' + before.title);
        back.type = 'button';
        back.addEventListener('click', function () { stopPlay(); select(before, { sweep: true }); });
        row.appendChild(back);
      }
      ui.card.appendChild(row);
    });
    if (pin.link) {
      var a = el('a', 'ht-link', pin.link.label + ' →');
      a.href = pin.link.href;
      ui.card.appendChild(a);
    }
    var next = pin.next && byId[pin.next];
    if (next) {
      var b = el('button', 'ht-next');
      b.type = 'button';
      b.appendChild(el('span', '', 'Τι συνέβη μετά'));
      b.appendChild(el('strong', '', next.title + ' (' + dateOf(next) + ') →'));
      b.addEventListener('click', function () { stopPlay(); select(next, { sweep: true }); track('history_next', { pin: next.id }); });
      ui.card.appendChild(b);
    }
  }

  /* Several pins sit under one tap: let the student choose. */
  function showChooser(list) {
    var era = eraNow();
    selected = null;
    ui.card.textContent = '';
    ui.card.style.setProperty('--era', era.colour);
    ui.card.appendChild(el('p', 'ht-tag', era.name));
    ui.card.appendChild(el('h2', '', list.length + ' πινέζες είναι πολύ κοντά εδώ'));
    ui.card.appendChild(el('p', 'ht-summary', 'Διάλεξε μία ή κάνε ζουμ με το + για να απομακρυνθούν μεταξύ τους.'));
    var box = el('div', 'ht-choose');
    list.slice().sort(function (a, b) { return a.year - b.year; }).forEach(function (pin) {
      var b = el('button', 'ht-pin');
      b.type = 'button';
      b.style.setProperty('--era', era.colour);
      b.appendChild(el('strong', '', pin.title));
      b.appendChild(el('span', '', dateOf(pin) + ' · ' + pin.place));
      b.addEventListener('click', function () { select(pin); });
      box.appendChild(b);
    });
    ui.card.appendChild(box);
    renderList();
  }

  /* ---------- moving through time ---------- */

  function renderList() {
    var era = eraNow(), here = H.visiblePins(pins, pos);
    ui.listTitle.textContent = 'Πινέζες της περιόδου: ' + era.name;
    ui.listBox.textContent = '';
    if (!here.length) { ui.listBox.appendChild(el('p', 'ht-none', 'Δεν υπάρχουν ακόμα πινέζες.')); }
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
    ui.play.textContent = 'Παύση';
    ui.play.classList.add('is-on');
    track('history_play');
  }
  function stopPlay() {
    if (!playing) { return; }
    playing = false;
    ui.play.textContent = 'Αναπαραγωγή';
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
      sinceHop += dt;
      if (now && now !== lastCurrent && sinceHop >= HOP_GAP) {
        lastCurrent = now; sinceHop = 0;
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
    /* a trail joins its pins while they glow, and stands out when the chosen pin is on it */
    globe.setTrails(trails.map(function (t) {
      var on = selected && t.pins.indexOf(selected.id) >= 0, stops = [], glow = 0;
      t.pins.forEach(function (id) {
        var p = byId[id];
        if (p && shown[id] > 0.02) { stops.push({ lon: p.lon, lat: p.lat }); glow = Math.max(glow, shown[id]); }
      });
      if (t.route && glow > 0) { stops = H.trailPoints(t, byId); }       /* a voyage shows its whole route */
      return { points: stops, colour: on ? '#FFFFFF' : H.eraById(byId[t.pins[0]].era).colour, alpha: glow * (on ? 0.95 : 0.55) };
    }));
  }

  /* ---------- start ---------- */

  function start(list, trailList) {
    var problems = H.validate(list).concat(H.validateTrails(trailList || [], list));
    trails = problems.length ? [] : (trailList || []);
    if (problems.length && window.console) { window.console.warn('Οι πινέζες ιστορίας χρειάζονται έλεγχο:\n' + problems.join('\n')); }
    pins = list;
    pins.forEach(function (p) { byId[p.id] = p; });
    build();
    globe = G.create(ui.canvas, {
      land: window.HistoryLand || [],
      reducedMotion: still,
      onFrame: frame,
      onZoom: function (z) {
        ui.zoomOut.disabled = z <= 1.001;
        ui.zoomIn.disabled = z >= G.MAX_ZOOM - 0.001;
      },
      onPick: function (hit, all) {
        if (!hit) { return; }
        stopPlay(); tween = null;
        if (all && all.length > 1) { showChooser(all.map(function (h) { return byId[h.id]; })); return; }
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
    app.appendChild(el('p', 'ht-error', 'Συγγνώμη, δεν ήταν δυνατή η φόρτωση των πινεζών ιστορίας. Ανανέωσε τη σελίδα για να δοκιμάσεις ξανά.'));
  }

  function load(url, done) {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', url);
    xhr.onload = function () {
      var list = null;
      try { list = JSON.parse(xhr.responseText); } catch (err) { list = null; }
      done(xhr.status >= 200 && xhr.status < 300 && Array.isArray(list) ? list : null);
    };
    xhr.onerror = function () { done(null); };
    xhr.send();
  }

  if (Array.isArray(window.HISTORY_PINS)) {
    start(window.HISTORY_PINS, window.HISTORY_TRAILS || []);
  } else {
    load(app.getAttribute('data-pins') || '/history/assets/pins.json', function (list) {
      if (!list) { fail(); return; }
      /* the globe still works without its trails, so a missing trails file is not an error */
      load(app.getAttribute('data-trails') || '/history/assets/trails.json', function (trailList) { start(list, trailList || []); });
    });
  }
}());
