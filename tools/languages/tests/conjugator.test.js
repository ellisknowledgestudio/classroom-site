#!/usr/bin/env node
// Tests for the verb conjugator.
//   NODE_PATH=/tmp/i18n/node_modules node tools/languages/tests/conjugator.test.js [engine]
// "engine" runs only the scene/latinise tests (no built page needed).
var fs = require('fs');
var path = require('path');
var JSDOM = require('jsdom').JSDOM;
var ROOT = path.join(__dirname, '..', '..', '..');
var TEMPLATE = path.join(ROOT, 'tools/languages/_conjugator-template.html');
var PAGE = path.join(ROOT, 'languages/verb-conjugator/index.html');
var ONLY_ENGINE = process.argv[2] === 'engine';
var passed = 0, failed = 0;

function test(name, fn) {
  try { fn(); passed++; }
  catch (e) { failed++; console.error('FAIL: ' + name + '\n   ' + (e && e.message ? e.message : e)); }
}
function eq(a, b, msg) { if (a !== b) throw new Error((msg ? msg + ': ' : '') + 'expected ' + JSON.stringify(b) + ', got ' + JSON.stringify(a)); }
function ok(v, msg) { if (!v) throw new Error(msg || 'expected true'); }

var COMMON = ['have', 'want', 'can', 'know', 'do', 'go', 'come', 'say', 'see', 'give', 'take',
  'play', 'eat', 'drink', 'sleep', 'run', 'read', 'write', 'work'];
var ALL_IDS = ['be', 'be-ser', 'be-estar'].concat(COMMON);
var TENSES = ['past', 'present', 'future'];

function loadEngine() {
  if (!fs.existsSync(TEMPLATE)) throw new Error('template not found: ' + TEMPLATE);
  var html = fs.readFileSync(TEMPLATE, 'utf8');
  var m = html.match(/<script id="engine">([\s\S]*?)<\/script>/);
  if (!m) throw new Error('no <script id="engine"> in the template');
  return new Function(m[1] + '\nreturn { scene: scene, latinise: latinise };')();
}
function svgDoc(str) { return new JSDOM('<body>' + str + '</body>').window.document; }

var engine = null;
test('engine loads from the template', function () { engine = loadEngine(); });

if (engine) {
  test('every verb, person and tense gives an svg with one prop', function () {
    ALL_IDS.forEach(function (id) {
      for (var p = 0; p < 6; p++) TENSES.forEach(function (t) {
        var s = engine.scene(id, p, t);
        ok(typeof s === 'string' && s.indexOf('<svg') === 0, id + ' ' + p + ' ' + t + ': not an svg string');
        ok(s.indexOf('viewBox="0 0 200 140"') !== -1, id + ': wrong viewBox');
        eq(svgDoc(s).querySelectorAll('.prop').length, 1, id + ' ' + p + ' ' + t + ' props');
      });
    });
  });
  test('one figure for I/you/he-she, three for we/you all/they', function () {
    for (var p = 0; p < 6; p++) eq(svgDoc(engine.scene('play', p, 'present')).querySelectorAll('.fig').length, p < 3 ? 1 : 3, 'person ' + p);
  });
  test('highlighted "me" figure only for I and we', function () {
    for (var p = 0; p < 6; p++) eq(svgDoc(engine.scene('eat', p, 'present')).querySelectorAll('.me').length, (p === 0 || p === 3) ? 1 : 0, 'person ' + p);
  });
  test('pointing hand only for you and you all', function () {
    for (var p = 0; p < 6; p++) eq(svgDoc(engine.scene('eat', p, 'present')).querySelectorAll('.pointer').length, (p === 1 || p === 4) ? 1 : 0, 'person ' + p);
  });
  test('tense classes appear only for their tense', function () {
    TENSES.forEach(function (t) {
      var svg = svgDoc(engine.scene('run', 0, t)).querySelector('svg');
      eq(svg.classList.contains('t-past'), t === 'past', t + ' t-past');
      eq(svg.classList.contains('t-future'), t === 'future', t + ' t-future');
      eq(svg.querySelectorAll('.cal').length, t === 'past' ? 1 : 0, t + ' calendar');
      eq(svg.querySelectorAll('.bubble').length, t === 'future' ? 1 : 0, t + ' thought bubble');
    });
  });
  test('every verb has its own picture', function () {
    var seen = {};
    ALL_IDS.forEach(function (id) {
      var s = engine.scene(id, 0, 'present');
      ok(!seen[s], id + ' looks the same as ' + seen[s]);
      seen[s] = id;
    });
  });
  test('the "me" marker sits beside the head when the prop is above it', function () {
    ['know', 'can'].forEach(function (id) {
      var mark = svgDoc(engine.scene(id, 0, 'present')).querySelector('.memark');
      var xs = mark.getAttribute('d').match(/-?\d+(\.\d+)?/g).filter(function (v, i) { return i % 2 === 0; }).map(Number);
      ok(Math.max.apply(null, xs) <= -12, id + ': marker should be left of the head, got x up to ' + Math.max.apply(null, xs));
    });
    var normal = svgDoc(engine.scene('eat', 0, 'present')).querySelector('.memark').getAttribute('d');
    ok(/^M-6 -78/.test(normal), 'other verbs keep the marker above the head');
  });
  test('the pointing hand is a hand aimed at the figures, not at the ground', function () {
    [['eat', 1], ['eat', 4], ['go', 1], ['go', 4], ['sleep', 4]].forEach(function (c) {
      var d = svgDoc(engine.scene(c[0], c[1], 'present'));
      var finger = d.querySelector('.pointer .finger'), fist = d.querySelector('.pointer .fist');
      ok(finger && fist, c.join(' ') + ': hand needs a fist and a finger');
      var tip = Number(finger.getAttribute('x')) + Number(finger.getAttribute('width'));
      var y = Number(finger.getAttribute('y'));
      ok(y >= 50 && y <= 105, c.join(' ') + ': finger should be at body height, got y ' + y);
      var first = d.querySelector('.figs > g').getAttribute('transform').match(/translate\((-?[\d.]+)/);
      ok(tip + 8 <= Number(first[1]), c.join(' ') + ': finger tip ' + tip + ' should stop short of the first figure at ' + first[1]);
    });
  });
  test('scenes contain no backticks', function () {
    ok(fs.readFileSync(TEMPLATE, 'utf8').replace(/<style>[\s\S]*?<\/style>/g, '').indexOf('`') === -1);
  });
  test('latinise', function () {
    eq(engine.latinise('παίζουμε'), 'paízoume');
    eq(engine.latinise('είμαι'), 'eímai');
    eq(engine.latinise('έχω'), 'écho');
    eq(engine.latinise('μπορώ'), 'boró');
    eq(engine.latinise('ήξερα'), 'íxera');
    eq(engine.latinise('θα πάω'), 'tha páo');
    eq(engine.latinise('ευχαριστώ'), 'efcharistó');
  });
}

if (!ONLY_ENGINE) {
  var pageTests = require('./page.test.js');
  pageTests(test, eq, ok, PAGE);
  pageTests.reviewSheet(test, eq, ok, path.join(ROOT, 'tools/languages/_review-sheet.html'));
}

console.log(passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
