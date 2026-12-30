// Tests of the built page (languages/verb-conjugator/index.html), run by conjugator.test.js.
var fs = require('fs');
var JSDOM = require('jsdom').JSDOM;

module.exports = function (test, eq, ok, PAGE) {
  var html = null;
  test('built page exists', function () {
    ok(fs.existsSync(PAGE), 'page not found: ' + PAGE + ' (run python3 tools/languages/build_conjugator.py)');
    html = fs.readFileSync(PAGE, 'utf8');
  });
  if (!html) return;

  function open() {
    var dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://classroom.ellisknowledgestudio.com/languages/verb-conjugator/' });
    var d = dom.window.document;
    return {
      d: d, w: dom.window,
      panel: function (i) { return d.querySelectorAll('#panels .panel')[i]; },
      text: function (i, sel) { return this.panel(i).querySelector(sel).textContent; },
      click: function (sel) { var el = d.querySelector(sel); ok(el, 'no element ' + sel); el.click(); },
      pickVerb: function (id) { var s = d.querySelector('#verb'); s.value = id; s.dispatchEvent(new dom.window.Event('change', { bubbles: true })); },
      tick: function (sel, on) { var c = d.querySelector(sel); c.checked = on; c.dispatchEvent(new dom.window.Event('change', { bubbles: true })); },
      shown: function (el) { for (var n = el; n && n.nodeType === 1; n = n.parentNode) { if (n.hidden) return false; } return true; }
    };
  }
  var css = (html.match(/<style>([\s\S]*?)<\/style>/) || ['', ''])[1];

  test('opens on Greek, play, present with six panels', function () {
    var p = open();
    eq(p.d.querySelectorAll('#panels .panel').length, 6);
    eq(p.text(3, '.form'), 'παίζουμε');
    eq(p.text(3, '.form .ending'), 'ουμε');
    eq(p.text(3, '.english'), 'we play');
    eq(p.d.querySelector('#verb').value, 'play');
    ok(p.panel(3).querySelector('.scene svg'), 'panel has a scene');
  });
  test('past and future buttons change the forms', function () {
    var p = open();
    p.click('#tense [data-tense="past"]');
    eq(p.text(0, '.form'), 'έπαιξα');
    eq(p.text(0, '.english'), 'I played');
    ok(p.panel(0).querySelector('svg.t-past'), 'scene is drawn as past');
    p.click('#tense [data-tense="future"]');
    eq(p.text(0, '.form'), 'θα παίξω');
  });
  test('choosing another verb changes forms and picture', function () {
    var p = open();
    var before = p.panel(0).querySelector('.scene').innerHTML;
    p.pickVerb('eat');
    eq(p.text(0, '.form'), 'τρώω');
    ok(p.panel(0).querySelector('.scene').innerHTML !== before, 'picture changed');
  });
  test('Spanish shows Spanish forms and hides the Latin letters option', function () {
    var p = open();
    p.tick('#showLatin', true);
    p.click('#lang [data-lang="es"]');
    eq(p.text(3, '.form'), 'jugamos');
    eq(p.text(3, '.form .ending'), 'amos');
    ok(!p.shown(p.d.querySelector('#showLatin')), 'Latin option hidden in Spanish');
    for (var i = 0; i < 6; i++) ok(!p.shown(p.panel(i).querySelector('.latin')) || p.text(i, '.latin') === '', 'no Latin line in Spanish');
  });
  test('Latin letters option shows the Greek form in Latin letters', function () {
    var p = open();
    ok(!p.shown(p.panel(3).querySelector('.latin')), 'off by default');
    p.tick('#showLatin', true);
    ok(p.shown(p.panel(3).querySelector('.latin')), 'shown when ticked');
    eq(p.text(3, '.latin'), 'paízoume');
  });
  test('switching language on a verb the other lacks lands on "be"', function () {
    var p = open();
    p.pickVerb('be');
    p.click('#lang [data-lang="es"]');
    eq(p.d.querySelector('#verb').value, 'be-ser');
    eq(p.text(0, '.form'), 'soy');
    p.pickVerb('be-estar');
    p.click('#lang [data-lang="el"]');
    eq(p.d.querySelector('#verb').value, 'be');
    eq(p.text(0, '.form'), 'είμαι');
  });
  test('a form with no separable ending has nothing picked out, in every tense', function () {
    var p = open();
    p.pickVerb('be');
    ['past', 'present', 'future'].forEach(function (t) {
      p.click('#tense [data-tense="' + t + '"]');
      eq(p.text(0, '.form .ending'), '', 'Greek be ' + t);
    });
    eq(p.text(0, '.form'), 'θα είμαι');
  });
  test('each panel is labelled with its person even when English is hidden', function () {
    var p = open();
    p.tick('#showEnglish', false);
    var want = ['I', 'you', 'he or she', 'we', 'you all', 'they'];
    for (var i = 0; i < 6; i++) {
      eq(p.panel(i).getAttribute('role'), 'group', 'panel ' + i + ' role');
      eq(p.panel(i).getAttribute('aria-label'), want[i], 'panel ' + i + ' label');
    }
  });
  test('Greek "want" and "can" use the everyday past', function () {
    var p = open();
    p.click('#tense [data-tense="past"]');
    p.pickVerb('want');
    eq(p.text(0, '.form'), 'ήθελα'); eq(p.text(3, '.form'), 'θέλαμε'); eq(p.text(0, '.english'), 'I wanted');
    p.pickVerb('can');
    eq(p.text(0, '.form'), 'μπορούσα'); eq(p.text(5, '.form'), 'μπορούσαν'); eq(p.text(0, '.english'), 'I could');
    p.click('#tense [data-tense="future"]');
    p.pickVerb('want');
    eq(p.text(0, '.form'), 'θα θέλω');
  });
  test('Spanish past lines say what the pretérito means', function () {
    var p = open();
    p.click('#lang [data-lang="es"]');
    p.click('#tense [data-tense="past"]');
    p.pickVerb('know');
    eq(p.text(0, '.form'), 'supe'); eq(p.text(0, '.english'), 'I found out'); eq(p.text(2, '.english'), 'he/she found out');
    p.pickVerb('can');
    eq(p.text(0, '.form'), 'pude'); eq(p.text(0, '.english'), 'I managed to');
    p.click('#lang [data-lang="el"]');
    eq(p.text(0, '.english'), 'I could', 'Greek keeps the shared line');
  });
  test('verb forms are bold so Greek matches Spanish', function () {
    ok(/\.form\s*\{[^}]*font-weight:\s*700/.test(css));
  });
  test('switching language keeps a shared verb', function () {
    var p = open();
    p.pickVerb('sleep');
    p.click('#lang [data-lang="es"]');
    eq(p.d.querySelector('#verb').value, 'sleep');
    eq(p.text(0, '.form'), 'duermo');
  });
  test('"show English" off hides the English lines and stays off', function () {
    var p = open();
    p.tick('#showEnglish', false);
    function allHidden(when) { for (var i = 0; i < 6; i++) ok(!p.shown(p.panel(i).querySelector('.english')), 'English visible ' + when); }
    allHidden('after unticking');
    p.pickVerb('run'); allHidden('after verb change');
    p.click('#tense [data-tense="past"]'); allHidden('after tense change');
    p.click('#lang [data-lang="es"]'); allHidden('after language change');
  });
  test('phone layout: two columns and long forms wrap', function () {
    ok(/@media\s*\(max-width:\s*480px\)\s*\{[^@]*#panels\s*\{[^}]*grid-template-columns:\s*repeat\(2,/.test(css), 'two columns at 480px');
    ok(/\.form\s*\{[^}]*overflow-wrap:\s*anywhere/.test(css), '.form wraps');
  });
  test('reduced motion stops the animations', function () {
    ok(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[^@]*animation:\s*none/.test(css));
  });
  test('page follows the site rules', function () {
    ok(html.replace(/<style>[\s\S]*?<\/style>/g, '').indexOf('`') === -1, 'no backticks');
    eq(html.split("gtag('config', 'G-BKF789W3RD')").length - 1, 1, 'gtag config count');
    eq(html.split('googletagmanager.com/gtag/js?id=G-BKF789W3RD').length - 1, 1, 'gtag script count');
    ok(html.indexOf('rel="canonical" href="https://classroom.ellisknowledgestudio.com/languages/verb-conjugator/"') !== -1, 'canonical');
    ok(html.indexOf('/*VERB_DATA*/') === -1, 'data slot filled');
    eq(html.split('<!-- EKS-SITE-NAV:START -->').length - 1, 1, 'site nav bar present after a build');
  });
};

// Review sheet for the fluent-speaker read-through (tools/languages/_review-sheet.html).
module.exports.reviewSheet = function (test, eq, ok, SHEET) {
  test('review sheet lists every verb in both languages', function () {
    ok(fs.existsSync(SHEET), 'review sheet not found: ' + SHEET);
    var d = new JSDOM(fs.readFileSync(SHEET, 'utf8')).window.document;
    eq(d.querySelectorAll('table.verb').length, 41, 'verb tables');
    eq(d.querySelectorAll('section[lang="el"] table.verb').length, 20, 'Greek tables');
    eq(d.querySelectorAll('section[lang="es"] table.verb').length, 21, 'Spanish tables');
    eq(d.querySelectorAll('script').length, 0, 'no scripts');
    var play = d.querySelector('section[lang="el"] table.verb[data-verb="play"]');
    eq(play.querySelectorAll('tbody tr').length, 6, 'six person rows');
    var cells = play.querySelectorAll('tbody tr')[3].querySelectorAll('td');
    eq(cells.length, 3, 'three tense columns');
    eq(cells[1].querySelector('.f').textContent, 'παίζουμε');
    eq(cells[1].querySelector('.f b').textContent, 'ουμε');
    eq(cells[1].querySelector('.lat').textContent, 'paízoume');
    eq(cells[1].querySelector('.en').textContent, 'we play');
    eq(cells[0].querySelector('.f').textContent, 'παίξαμε');
    var know = d.querySelector('section[lang="es"] table.verb[data-verb="know"]').querySelectorAll('tbody tr')[0].querySelectorAll('td');
    eq(know[0].querySelector('.en').textContent, 'I found out', 'sheet uses the Spanish line');
    eq(d.querySelectorAll('section[lang="es"] .lat').length, 0, 'no Latin line for Spanish');
  });
};
