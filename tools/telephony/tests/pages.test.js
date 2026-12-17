// Run with:  node --test tools/telephony/tests/*.test.js
// Checks every Telephony page follows the site rules. A new tool folder is picked up automatically.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../../..');
const dir = path.join(root, 'telephony');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const SKIP = ['assets', 'es', 'fr', 'el', 'de', 'it', 'nl', 'pt', 'pl']; // shared files and translations, not tools
const tools = fs.readdirSync(dir).filter(f => !SKIP.includes(f) && fs.existsSync(path.join(dir, f, 'index.html')));
const pages = ['telephony/index.html'].concat(tools.map(t => 'telephony/' + t + '/index.html'));
const count = (s, sub) => s.split(sub).length - 1;

test('the five engine-built tools exist', () => {
  for (const t of ['digitising-voice', 'mobile-networks', 'voip-sip', 'call-centres', 'trader-voice']) assert.ok(tools.includes(t), t);
});

for (const f of pages) {
  test(f + ' follows the site rules', () => {
    const h = read(f), slug = f.replace(/index\.html$/, '');
    assert.ok(h.includes('<html lang="en-GB">'), 'lang');
    assert.ok(h.includes('rel="canonical" href="https://classroom.ellisknowledgestudio.com/' + slug + '"'), 'canonical');
    assert.equal(count(h, "gtag('config', 'G-BKF789W3RD')"), 1, 'GA4 config once');
    assert.equal(count(h, 'googletagmanager.com/gtag/js?id=G-BKF789W3RD'), 1, 'GA4 script once');
    assert.ok(h.includes('static.cloudflareinsights.com/beacon.min.js'), 'Cloudflare beacon');
    assert.ok(h.includes('<!-- EKS-SITE-NAV:START -->'), 'site nav (run python3 tools/site_nav.py)');
    assert.ok(h.includes('/telephony/assets/telephony.css'), 'shared stylesheet');
    assert.ok(!h.replace(/<style>[\s\S]*?<\/style>/g, '').includes('`'), 'no backticks');
    assert.doesNotThrow(() => JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]), 'JSON-LD parses');
    assert.ok(!/\b(color|center|analog|digitiz|quantiz|organiz|recogniz)(?!ue)[a-z]*\b/i.test(
      h.replace(/<style>[\s\S]*?<\/style>/g, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ')), 'British spelling in visible text');
  });
}

test('tool pages load the engine in the right order and have a quiz', () => {
  for (const t of tools) {
    const h = read('telephony/' + t + '/index.html');
    const e = h.indexOf('/telephony/assets/voice-engine.js'), u = h.indexOf('/telephony/assets/voice-ui.js');
    assert.ok(e > 0 && u > e, t + ': voice-engine.js before voice-ui.js');
    assert.ok(h.includes('TP.quiz('), t + ': has a quiz');
    assert.ok(h.includes('href="/telephony/"'), t + ': links back to the hub');
  }
});

test('no backticks in the shared scripts', () => {
  for (const f of ['voice-engine.js', 'voice-ui.js', 'diagram.js']) assert.ok(!read('telephony/assets/' + f).includes('`'), f);
});

test('the hub links to every live tool, and every link on the hub works', () => {
  const hub = read('telephony/index.html').replace(/<!--[\s\S]*?-->/g, '');
  for (const t of tools) assert.ok(hub.includes('href="/telephony/' + t + '/"'), 'hub card for ' + t);
  for (const m of hub.matchAll(/href="\/([a-z0-9\-\/]+)\/"/g)) assert.ok(fs.existsSync(path.join(root, m[1], 'index.html')), 'hub link /' + m[1] + '/');
  const live = count(hub.slice(hub.indexOf('id="tpGrid"'), hub.indexOf('<aside')), '<h3><a href="/telephony/');
  assert.equal(live, tools.length, 'live cards match tool folders');
  const home = read('index.html').match(/href="\/telephony\/">[\s\S]*?<p>(\d+) free tools? to explore/);
  assert.equal(Number(home[1]), tools.length, 'homepage count matches the number of live tools');
});
