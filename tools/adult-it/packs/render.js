/* PDFs for the Adult IT Skills packs: OUT/pdf/<pack>.pdf from OUT/html/<pack>.html.
 *
 *   node tools/adult-it/packs/render.js OUT
 *
 * Needs Playwright (npm i playwright). Uses Playwright's Chromium, or Chrome if CHROME is set to its path.
 * Reports any page whose content runs into the footer.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const out = process.argv[2];
if (!out) { console.error('usage: node render.js OUT'); process.exit(1); }

(async () => {
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  fs.mkdirSync(path.join(out, 'pdf'), { recursive: true });
  let bad = 0;
  for (const name of fs.readdirSync(path.join(out, 'html')).filter((f) => f.endsWith('.html')).sort()) {
    const page = await browser.newPage();
    await page.goto('file://' + path.resolve(out, 'html', name));
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() => Array.from(document.querySelectorAll('.page')).map((p, i) => {
      const foot = p.querySelector('.foot');
      const limit = foot ? foot.getBoundingClientRect().top : p.getBoundingClientRect().bottom;
      let low = 0;
      p.querySelectorAll(':scope > *:not(.foot)').forEach((c) => { low = Math.max(low, c.getBoundingClientRect().bottom); });
      return low > limit + 1 ? i + 1 : 0;
    }).filter(Boolean));
    await page.pdf({ path: path.join(out, 'pdf', name.replace(/\.html$/, '.pdf')), format: 'A4', printBackground: true, preferCSSPageSize: true });
    console.log('pdf', name.replace(/\.html$/, ''), overflow.length ? 'OVERFLOW on page(s) ' + overflow.join(', ') : 'ok');
    if (overflow.length) bad++;
    await page.close();
  }
  await browser.close();
  process.exit(bad ? 1 : 0);
})();
