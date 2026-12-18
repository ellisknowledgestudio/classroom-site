/* eks-i18n: fr; source 66f1a1e9fb2b (translated from /history/assets/history-engine.js) */
/* History Through Time: the timeline rules. No drawing here, so it can be tested with Node.
 *
 * Years are whole numbers: 1066 is AD 1066 and -2560 is 2560 BC. There is no year 0.
 * The slider runs from 0 to SLIDER_MAX and gives every era the same width, so the short modern
 * eras are as easy to reach as the long ancient ones.
 *
 * A pin (history/assets/pins.json) is:
 *   { id, era, year, lat, lon, place, title, summary, next, tags, date (optional), link (optional) }
 *   date: how the date is written on the card, e.g. "14 October 1066". Left out, the year is shown.
 *   next: the id of the "what happened next" pin, or null.
 *   link: { href, label } to another classroom tool, e.g. the Telephony timeline.
 *
 *   HistoryEngine.ERAS, HistoryEngine.SLIDER_MAX, HistoryEngine.ERA_WIDTH
 *   HistoryEngine.sliderToYear(pos), HistoryEngine.yearToSlider(year)
 *   HistoryEngine.eraAt(year), HistoryEngine.eraById(id), HistoryEngine.formatYear(year)
 *   HistoryEngine.strength(pin, pos)   -> 0 (hidden) to 1 (brightest) for the slider position
 *   HistoryEngine.visiblePins(pins, pos), HistoryEngine.currentPin(pins, pos)
 *   HistoryEngine.wordCount(text), HistoryEngine.validate(pins) -> list of problems (empty when all is well)
 *
 * A trail (history/assets/trails.json) joins pins that tell one story, in date order:
 *   { id, name, pins: [pin ids], route (optional) }
 *   route: the line to draw when it is not simply pin to pin, e.g. a voyage. A list whose items are either
 *   a pin id or a [lon, lat] point along the way: ["dias-cape-1488", [40.1, -3.2], "da-gama-1498"].
 *   HistoryEngine.trailPoints(trail, pinsById) -> the route as [{ lon, lat }]
 *   HistoryEngine.validateTrails(trails, pins) -> list of problems
 *   HistoryEngine.trailsOf(trails, pinId)      -> [{ trail, index }] for every trail the pin is on
 *   HistoryEngine.nextFor(pin, pins, trails)   -> the id "next" should hold: the next pin on the pin's trail,
 *     or the next pin in its region (its first tag), or the next pin in time. null for the very last pin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); }
  else { root.HistoryEngine = factory(); }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* The timeline ends at LAST_YEAR. Move it on each January, and add pins for the year just gone. */
  var LAST_YEAR = 2026;
  var ERAS = [
    { id: 'ancient',     name: 'Monde antique',           from: -3000, to: -500, colour: '#F4B942' },
    { id: 'classical',   name: 'Époque classique',               from: -500,  to: 500,  colour: '#FF8A5B' },
    { id: 'medieval',    name: 'Moyen Âge',                from: 500,   to: 1450, colour: '#C58CFF' },
    { id: 'exploration', name: 'Explorations et empires', from: 1450,  to: 1750, colour: '#5BD6C0' },
    { id: 'revolutions', name: 'Révolutions',             from: 1750,  to: 1900, colour: '#FF6B8B' },
    { id: 'modern',      name: 'Monde moderne',            from: 1900,  to: LAST_YEAR, colour: '#7FC8FF' }
  ];
  var ERA_WIDTH = 100;
  var SLIDER_MAX = ERAS.length * ERA_WIDTH;
  /* Summaries are written to 60 to 80 words. A correction may add a caveat, so up to 95 is allowed. */
  var SUMMARY_MIN = 60, SUMMARY_MAX = 95;
  var DIMMEST = 0.5;

  function isNum(v) { return typeof v === 'number' && isFinite(v); }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function eraIndexAt(year) {
    for (var i = 0; i < ERAS.length; i++) {
      if (year >= ERAS[i].from && (year < ERAS[i].to || i === ERAS.length - 1 && year <= ERAS[i].to)) { return i; }
    }
    return -1;
  }
  function eraAt(year) { var i = eraIndexAt(year); return i < 0 ? null : ERAS[i]; }
  function eraById(id) {
    for (var i = 0; i < ERAS.length; i++) { if (ERAS[i].id === id) { return ERAS[i]; } }
    return null;
  }

  function sliderToYear(pos) {
    pos = clamp(pos, 0, SLIDER_MAX);
    var i = Math.min(ERAS.length - 1, Math.floor(pos / ERA_WIDTH));
    var era = ERAS[i], part = (pos - i * ERA_WIDTH) / ERA_WIDTH;
    var year = Math.round(era.from + part * (era.to - era.from));
    return year === 0 ? 1 : year;
  }
  function yearToSlider(year) {
    year = clamp(year, ERAS[0].from, ERAS[ERAS.length - 1].to);
    var i = eraIndexAt(year), era = ERAS[i];
    return i * ERA_WIDTH + (year - era.from) / (era.to - era.from) * ERA_WIDTH;
  }

  function formatYear(year) {
    if (year < 0) { return (-year) + ' av. J.-C.'; }
    if (year < 1000) { return 'l\'an ' + year; }
    return String(year);
  }

  /* A pin glows while the slider is inside its era: brightest at its own year, dimmer further away. */
  function strength(pin, pos) {
    var year = sliderToYear(pos), era = eraAt(year);
    if (!era || era.id !== pin.era) { return 0; }
    var away = Math.abs(yearToSlider(pin.year) - pos) / ERA_WIDTH;
    return 1 - (1 - DIMMEST) * Math.min(1, away);
  }
  function visiblePins(pins, pos) {
    return pins.filter(function (p) { return strength(p, pos) > 0; })
      .sort(function (a, b) { return a.year - b.year; });
  }
  /* The pin closest in time to the slider, among those showing. */
  function currentPin(pins, pos) {
    var best = null, bestAway = Infinity;
    visiblePins(pins, pos).forEach(function (p) {
      var away = Math.abs(yearToSlider(p.year) - pos);
      if (away < bestAway) { best = p; bestAway = away; }
    });
    return best;
  }

  function wordCount(text) {
    var words = String(text || '').trim().split(/\s+/);
    return words[0] === '' ? 0 : words.length;
  }

  function validate(pins) {
    var problems = [], seen = {};
    if (!Array.isArray(pins)) { return ['les épingles doivent former une liste']; }
    pins.forEach(function (p) { if (p && p.id) { seen[p.id] = (seen[p.id] || 0) + 1; } });
    pins.forEach(function (p, n) {
      var who = (p && p.id) || ('épingle ' + n);
      function bad(msg) { problems.push(who + ': ' + msg); }
      if (!p || typeof p !== 'object') { bad('n\'est pas un objet'); return; }
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id || '')) { bad('id doit être en minuscules, avec des mots reliés par des traits d\'union'); }
      if (seen[p.id] > 1) { bad('id est utilisé plus d\'une fois'); }
      var era = eraById(p.era);
      if (!era) { bad('époque inconnue "' + p.era + '"'); }
      if (!isNum(p.year) || p.year !== Math.round(p.year) || p.year === 0) { bad('l\'année doit être un nombre entier différent de 0'); }
      else if (era && eraAt(p.year) !== era) { bad('l\'année ' + p.year + ' est en dehors de la période ' + era.name + ' '); }
      if (!isNum(p.lat) || p.lat < -90 || p.lat > 90) { bad('lat doit être entre -90 et 90'); }
      if (!isNum(p.lon) || p.lon < -180 || p.lon > 180) { bad('lon doit être entre -180 et 180'); }
      ['place', 'title', 'summary'].forEach(function (k) {
        if (typeof p[k] !== 'string' || !p[k].trim()) { bad(k + ' manque'); }
      });
      var words = wordCount(p.summary);
      if (words < SUMMARY_MIN || words > SUMMARY_MAX) { bad('le résumé contient ' + words + ' mots ; il doit en contenir de ' + SUMMARY_MIN + ' à ' + SUMMARY_MAX); }
      if (p.next !== null && p.next !== undefined) {
        if (!seen[p.next]) { bad('next renvoie à "' + p.next + '", qui n\'existe pas'); }
        if (p.next === p.id) { bad('next renvoie à lui-même'); }
      }
      if (!Array.isArray(p.tags)) { bad('tags doit être une liste'); }
      if (p.date !== undefined && (typeof p.date !== 'string' || !p.date.trim())) { bad('la date, si elle est donnée, doit être du texte'); }
      if (p.link !== undefined && (!p.link || typeof p.link.href !== 'string' || typeof p.link.label !== 'string')) { bad('le lien doit avoir href et label'); }
    });
    return problems;
  }

  function validateTrails(trails, pins) {
    var problems = [], byId = {}, seen = {};
    if (!Array.isArray(trails)) { return ['les parcours doivent former une liste']; }
    (pins || []).forEach(function (p) { byId[p.id] = p; });
    trails.forEach(function (t, n) {
      var who = 'parcours ' + ((t && t.id) || n);
      function bad(msg) { problems.push(who + ': ' + msg); }
      if (!t || typeof t !== 'object') { bad('n\'est pas un objet'); return; }
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.id || '')) { bad('id doit être en minuscules, avec des mots reliés par des traits d\'union'); }
      if (seen[t.id]) { bad('id est utilisé plus d\'une fois'); }
      seen[t.id] = true;
      if (typeof t.name !== 'string' || !t.name.trim()) { bad('le nom manque'); }
      if (!Array.isArray(t.pins) || t.pins.length < (t.route ? 1 : 2)) { bad('doit avoir au moins deux épingles, ou une épingle et un itinéraire'); return; }
      t.pins.forEach(function (id, i) {
        if (!byId[id]) { bad('l\'épingle "' + id + '" n\'existe pas'); return; }
        if (t.pins.indexOf(id) !== i) { bad('l\'épingle "' + id + '" figure deux fois dans la liste'); }
        var before = byId[t.pins[i - 1]];
        if (i > 0 && before && byId[id].year < before.year) { bad('l\'épingle "' + id + '" est plus ancienne que l\'épingle précédente'); }
      });
      if (t.route !== undefined) {
        if (!Array.isArray(t.route) || t.route.length < 2) { bad('l\'itinéraire doit avoir au moins deux points'); return; }
        t.route.forEach(function (stop, i) {
          if (typeof stop === 'string') {
            if (t.pins.indexOf(stop) < 0) { bad('l\'itinéraire cite "' + stop + '", qui ne fait pas partie des épingles du parcours'); }
          } else if (!Array.isArray(stop) || stop.length !== 2 || !isNum(stop[0]) || !isNum(stop[1]) ||
              stop[0] < -180 || stop[0] > 180 || stop[1] < -90 || stop[1] > 90) {
            bad('le point d\'itinéraire ' + i + ' doit être un id d\'épingle ou [lon, lat]');
          }
        });
        t.pins.forEach(function (id) { if (t.route.indexOf(id) < 0) { bad('l\'itinéraire oublie l\'épingle "' + id + '"'); } });
      }
    });
    return problems;
  }
  function trailPoints(trail, pinsById) {
    var out = [];
    (trail.route || trail.pins).forEach(function (stop) {
      var p = typeof stop === 'string' ? pinsById[stop] : { lon: stop[0], lat: stop[1] };
      if (p) { out.push({ lon: p.lon, lat: p.lat }); }
    });
    return out;
  }
  function trailsOf(trails, pinId) {
    var out = [];
    (trails || []).forEach(function (t) {
      var i = t.pins.indexOf(pinId);
      if (i >= 0) { out.push({ trail: t, index: i }); }
    });
    return out;
  }
  function nextFor(pin, pins, trails) {
    var on = trailsOf(trails, pin.id);
    for (var i = 0; i < on.length; i++) {
      if (on[i].index < on[i].trail.pins.length - 1) { return on[i].trail.pins[on[i].index + 1]; }
    }
    var later = pins.filter(function (p) { return p.year > pin.year; })
      .sort(function (a, b) { return a.year - b.year; });
    var region = pin.tags && pin.tags[0];
    var same = later.filter(function (p) { return p.tags && p.tags[0] === region; });
    return same.length ? same[0].id : (later.length ? later[0].id : null);
  }

  return {
    validateTrails: validateTrails, trailsOf: trailsOf, trailPoints: trailPoints, nextFor: nextFor,
    LAST_YEAR: LAST_YEAR, ERAS: ERAS, ERA_WIDTH: ERA_WIDTH, SLIDER_MAX: SLIDER_MAX, SUMMARY_MIN: SUMMARY_MIN, SUMMARY_MAX: SUMMARY_MAX,
    eraAt: eraAt, eraById: eraById, sliderToYear: sliderToYear, yearToSlider: yearToSlider, formatYear: formatYear,
    strength: strength, visiblePins: visiblePins, currentPin: currentPin, wordCount: wordCount, validate: validate
  };
}));
