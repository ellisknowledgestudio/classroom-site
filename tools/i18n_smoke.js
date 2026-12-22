// Smoke test for translated pages: loads each translated page and its English original
// in jsdom, clicks every button/tab, and fails if the translation throws any JavaScript
// error the English page doesn't.
//
//   npm i --prefix /tmp/i18n jsdom
//   NODE_PATH=/tmp/i18n/node_modules node tools/i18n_smoke.js it/binary/es/index.html [...]
//
// Each argument is a translated page (repo-relative); its English page is found by
// dropping the language folder (homepages: es/index.html -> index.html).
"use strict";
var fs = require("fs"), path = require("path");
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var ROOT = path.resolve(__dirname, "..");
var HOME = { es: 1, fr: 1, pl: 1, el: 1, de: 1, italiano: 1, nl: 1, pt: 1 };
var CODES = { es: 1, fr: 1, pl: 1, el: 1, de: 1, it: 1, nl: 1, pt: 1 };

function englishOf(rel) {
  var p = rel.split("/");
  if (p.length === 2 && HOME[p[0]]) return "index.html";
  if (p.length >= 3 && CODES[p[p.length - 2]]) return p.slice(0, -2).concat(p[p.length - 1]).join("/");
  throw new Error("not a translated page: " + rel);
}

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

function run(rel) {
  var html = fs.readFileSync(path.join(ROOT, rel), "utf8")
    .replace(/<script[^>]*googletagmanager[^>]*><\/script>/g, "")
    .replace(/<script\b[^>]*\bsrc="https?:[^"]*"[^>]*><\/script>/g, "");
  // local scripts (/space/assets/...) are inlined so the page runs as on the site
  html = html.replace(/<script\b([^>]*)\bsrc="\/([^"]+)"([^>]*)><\/script>/g, function (m, a, src, b) {
    var f = path.join(ROOT, src);
    return fs.existsSync(f) ? "<script" + a + b + ">" + fs.readFileSync(f, "utf8").replace(/<\/script/g, "<\\/script") + "</script>" : m;
  });
  var errors = [];
  var vc = new VirtualConsole();
  vc.on("jsdomError", function (e) {
    var msg = String(e && (e.message || e)).split("\n")[0];
    if (/Not implemented|Could not load|getContext|HTMLCanvasElement|scrollTo|scrollIntoView|matchMedia/.test(msg)) return;
    errors.push(msg);
  });
  var dom = new JSDOM(html, {
    runScripts: "dangerously", pretendToBeVisual: true, virtualConsole: vc,
    url: "https://classroom.ellisknowledgestudio.com/" + path.dirname(rel) + "/",
    beforeParse: function (w) {
      w.alert = w.confirm = w.prompt = function () { return ""; };
      w.HTMLElement.prototype.scrollIntoView = function () {};
      w.scrollTo = function () {};
      w.matchMedia = w.matchMedia || function () { return { matches: false, addListener: function () {}, removeListener: function () {}, addEventListener: function () {}, removeEventListener: function () {} }; };
      w.addEventListener("error", function (ev) { errors.push(String(ev.message || ev.error)); });
    }
  });
  var w = dom.window;
  return sleep(250).then(function () {
    var els = w.document.querySelectorAll("button, [role=tab], input[type=button], input[type=submit], .tab");
    var n = Math.min(els.length, 80);
    for (var i = 0; i < n; i++) {
      try { els[i].click(); } catch (e) { errors.push(String(e.message || e)); }
    }
    return sleep(250);
  }).then(function () {
    var text = w.document.body ? w.document.body.textContent.length : 0;
    w.close();
    return { errors: errors, textLength: text };
  });
}

(async function () {
  var pages = process.argv.slice(2), bad = 0;
  for (var k = 0; k < pages.length; k++) {
    var rel = pages[k];
    var en = englishOf(rel);
    var a = await run(en), b = await run(rel);
    var known = {};
    a.errors.forEach(function (e) { known[e] = 1; });
    var extra = b.errors.filter(function (e) { return !known[e]; });
    if (extra.length) {
      bad++;
      console.log("FAIL " + rel + "\n  " + extra.slice(0, 8).join("\n  "));
    } else {
      console.log("ok   " + rel + (a.errors.length ? " (English page has " + a.errors.length + " jsdom error(s) too)" : ""));
    }
  }
  if (bad) { console.log(bad + " page(s) failed"); process.exit(1); }
})();
