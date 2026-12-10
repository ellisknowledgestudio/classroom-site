/* Pictures and PDFs for the History Through Time era packs. See make-packs.py for the whole run.
 *
 *   node tools/history/packs/render.js covers OUT   -> OUT/covers/<era>.png: the globe, facing each era's pins
 *   node tools/history/packs/render.js pdf OUT      -> OUT/pdf/<pack>.pdf from OUT/html/<pack>.html
 *
 * Needs Playwright (npm i playwright). The covers are taken from the real tool page, served from this repo.
 */
const fs = require('fs');
const http = require('http');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '../../..');
const [mode, out] = process.argv.slice(2);
if (!mode || !out) { console.error('usage: node render.js covers|pdf OUT'); process.exit(1); }

function serve() {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
  const server = http.createServer((req, res) => {
    let file = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
    if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((done) => server.listen(0, '127.0.0.1', () => done(server)));
}

(async () => {
  const browser = await chromium.launch();
  if (mode === 'covers') {
    const server = await serve();
    const page = await browser.newPage({ viewport: { width: 900, height: 1100 }, deviceScaleFactor: 3, reducedMotion: 'reduce' });
    await page.route(/googletagmanager|cloudflareinsights|fonts\.g/, (r) => r.abort());
    await page.goto('http://127.0.0.1:' + server.address().port + '/history/through-time/');
    await page.waitForSelector('.ht-canvas');
    fs.mkdirSync(path.join(out, 'covers'), { recursive: true });
    const eras = await page.evaluate(() => window.HistoryEngine.ERAS.map((e) => e.id));
    await page.evaluate(async () => { window.__packPins = await (await fetch('/history/assets/pins.json')).json(); });
    for (let i = 0; i < eras.length; i++) {
      await page.locator('.ht-era').nth(i).click();
      // face the pin with the most neighbours, so the cover shows as many of the era's pins as it can
      const best = await page.evaluate((era) => {
        const G = window.Globe, pins = window.__packPins.filter((p) => p.era === era);
        let top = null, most = -1;
        pins.forEach((p) => {
          const near = pins.filter((o) => G.angleBetween(p.lon, p.lat, o.lon, o.lat) < 60).length;
          if (near > most) { most = near; top = p.title; }
        });
        return top;
      }, eras[i]);
      await page.locator('.ht-list .ht-pin strong', { hasText: best }).first().click();
      await page.locator('.ht-close').click();
      await page.addStyleTag({ content: '.ht-zoom{display:none}.ht-globe{background:#0F1C3F!important;border-color:#0F1C3F!important}' });
      await page.waitForTimeout(500);
      await page.locator('.ht-canvas').screenshot({ path: path.join(out, 'covers', eras[i] + '.png'), omitBackground: true });
      console.log('cover', eras[i]);
    }
    server.close();
  } else if (mode === 'pdf') {
    fs.mkdirSync(path.join(out, 'pdf'), { recursive: true });
    for (const name of fs.readdirSync(path.join(out, 'html')).filter((f) => f.endsWith('.html')).sort()) {
      const page = await browser.newPage();
      await page.goto('file://' + path.resolve(out, 'html', name));
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(() => Array.from(document.querySelectorAll('.page')).map((p, i) => {
        const foot = p.querySelector('.foot');
        const limit = foot ? foot.getBoundingClientRect().top : p.getBoundingClientRect().bottom;
        let low = 0;
        p.querySelectorAll(':scope > *:not(.foot), .card > *').forEach((c) => { low = Math.max(low, c.getBoundingClientRect().bottom); });
        return low > limit + 1 ? i + 1 : 0;
      }).filter(Boolean));
      await page.pdf({ path: path.join(out, 'pdf', name.replace(/\.html$/, '.pdf')), format: 'A4', printBackground: true, preferCSSPageSize: true });
      console.log('pdf', name.replace(/\.html$/, ''), overflow.length ? 'OVERFLOW on page(s) ' + overflow.join(', ') : 'ok');
      await page.close();
    }
  }
  await browser.close();
})();
