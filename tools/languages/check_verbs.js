#!/usr/bin/env node
// Checks the verb tables in tools/languages/verbs/. Exits 1 on the first problem list.
var fs = require('fs');
var path = require('path');
var DIR = path.join(__dirname, 'verbs');
var TENSES = ['past', 'present', 'future'];
var COMMON = ['have', 'want', 'can', 'know', 'do', 'go', 'come', 'say', 'see', 'give', 'take',
  'play', 'eat', 'drink', 'sleep', 'run', 'read', 'write', 'work'];
var IDS = { el: ['be'].concat(COMMON), es: ['be-ser', 'be-estar'].concat(COMMON) };
var STRESS = /[άέήίόύώΐΰ]/;
var GREEK_VOWEL_GROUPS = /(?:αι|ει|οι|ου|υι|αυ|ευ|ηυ|[αεηιουω]|[άέήίόύώϊϋΐΰ])/g;
// One-syllable forms where ι glides into the next vowel, so they take no stress mark.
var GLIDE_MONOSYLLABLES = ['πιω', 'πιεις', 'πιει', 'πιουν'];
var errors = [];

function load(name) {
  var p = path.join(DIR, name);
  if (!fs.existsSync(p)) { errors.push(name + ': file not found'); return null; }
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); }
  catch (e) { errors.push(name + ': not valid JSON (' + e.message + ')'); return null; }
}

function syllables(word) {
  var m = word.toLowerCase().match(GREEK_VOWEL_GROUPS);
  return m ? m.length : 0;
}

function checkForm(lang, id, tense, i, form) {
  var where = lang + ' ' + id + ' ' + tense + ' [' + i + ']';
  if (typeof form !== 'string' || !form.replace('|', '').trim()) { errors.push(where + ': empty form'); return; }
  if (form.split('|').length !== 2) errors.push(where + ': needs exactly one | (got "' + form + '")');
  var plain = form.replace('|', '');
  if (lang === 'el') {
    if (tense === 'future' && plain.indexOf('θα ') !== 0) errors.push(where + ': Greek future must start with θα');
    var word = plain.replace(/^θα /, '');
    if (syllables(word) > 1 && GLIDE_MONOSYLLABLES.indexOf(word) === -1 && !STRESS.test(word)) errors.push(where + ': no stress mark on "' + plain + '"');
  }
  if (lang === 'es') {
    if (/vosotros/i.test(plain) || /(áis|éis|ís)$/.test(plain)) errors.push(where + ': vosotros form "' + plain + '"');
  }
}

var en = load('en.json');
var counts = [];
Object.keys(IDS).forEach(function (lang) {
  var data = load(lang + '.json');
  if (!data) return;
  if (data.lang !== lang) errors.push(lang + '.json: "lang" should be "' + lang + '"');
  if (!data.name) errors.push(lang + '.json: missing "name"');
  var verbs = data.verbs || [];
  var seen = {};
  verbs.forEach(function (v) {
    if (seen[v.id]) errors.push(lang + ' ' + v.id + ': listed twice');
    seen[v.id] = true;
    if (IDS[lang].indexOf(v.id) === -1) errors.push(lang + ' ' + v.id + ': not a launch verb id');
    if (!v.headword) errors.push(lang + ' ' + v.id + ': missing headword');
    TENSES.forEach(function (t) {
      var forms = (v.forms || {})[t];
      if (!Array.isArray(forms) || forms.length !== 6) { errors.push(lang + ' ' + v.id + ' ' + t + ': needs exactly 6 forms'); return; }
      forms.forEach(function (f, i) { checkForm(lang, v.id, t, i, f); });
    });
    Object.keys(v.en || {}).forEach(function (t) {
      if (TENSES.indexOf(t) === -1 || !Array.isArray(v.en[t]) || v.en[t].length !== 6 || v.en[t].some(function (x) { return !x; })) errors.push(lang + ' ' + v.id + ' en ' + t + ': an English override needs exactly 6 lines for a known tense');
    });
    if (en) {
      var e = en[v.id];
      if (!e) errors.push(lang + ' ' + v.id + ': no entry in en.json');
      else TENSES.forEach(function (t) {
        if (!Array.isArray(e[t]) || e[t].length !== 6 || e[t].some(function (s) { return !s; })) errors.push('en ' + v.id + ' ' + t + ': needs exactly 6 lines');
      });
    }
  });
  IDS[lang].forEach(function (id) { if (!seen[id]) errors.push(lang + ' ' + id + ': missing'); });
  var order = verbs.map(function (v) { return v.id; }).join(',');
  if (!errors.length && order !== IDS[lang].join(',')) errors.push(lang + '.json: verbs are not in the launch order');
  counts.push(lang + ' ' + verbs.length);
});

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('verbs OK: ' + counts.join(', '));
