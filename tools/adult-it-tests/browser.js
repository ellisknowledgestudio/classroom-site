var pw = require('playwright');
var assert = require('assert');
(async function () {
  var browser;
  try { browser = await pw.chromium.launch(); }
  catch (e) { browser = await pw.chromium.launch({ channel: 'chrome' }); }
  var ctx = await browser.newContext({ viewport: { width: 1100, height: 900 } });
  var page = await ctx.newPage();
  var errors = [];
  page.on('pageerror', function (e) { errors.push(String(e)); });
  page.on('console', function (m) { if (m.type() === 'error' && !/ERR_|Failed to load resource/.test(m.text())) { errors.push(m.text()); } });
  await page.route(/googletagmanager|cloudflareinsights|fonts\.g/, function (r) { r.abort(); });
  var base = process.env.EKT_BASE || 'http://localhost:8765';

  await page.goto(base + '/adult-it/linux-shell/');
  var input = page.locator('.ekt-input');
  async function prog() { return (await page.locator('.ekt-progress').textContent()).trim(); }
  async function type(cmd) { await input.fill(''); await input.type(cmd); await input.press('Enter'); }
  assert.strictEqual(await prog(), 'Mission 1 of 10');
  assert.strictEqual((await page.locator('.ekt-prompt').textContent()), 'learner@ellis:~$ ');
  await type('ls');                      assert.strictEqual(await prog(), 'Mission 1 of 10');   /* wrong command does not advance */
  await type('whoami');                  assert.strictEqual(await prog(), 'Mission 2 of 10');
  await type('echo');                    assert.strictEqual(await prog(), 'Mission 2 of 10');
  await type('echo Hello Linux');        assert.strictEqual(await prog(), 'Mission 3 of 10');
  await type('ls');                      assert.strictEqual(await prog(), 'Mission 3 of 10');
  await type('ls -l');                   assert.strictEqual(await prog(), 'Mission 4 of 10');
  await type('ls -l');                   assert.strictEqual(await prog(), 'Mission 4 of 10');
  await type('ls -l documents');         assert.strictEqual(await prog(), 'Mission 4 of 10');
  await type('ls -l Documents');         assert.strictEqual(await prog(), 'Mission 5 of 10');
  await type('echo --help');             assert.strictEqual(await prog(), 'Mission 5 of 10');
  await type('ls --help');               assert.strictEqual(await prog(), 'Mission 6 of 10');
  await type('man ls');                  assert.strictEqual(await prog(), 'Mission 6 of 10');
  await type('man date');                assert.strictEqual(await prog(), 'Mission 7 of 10');
  await type('date');                    assert.strictEqual(await prog(), 'Mission 7 of 10');
  await type('date +%Y');                assert.strictEqual(await prog(), 'Mission 8 of 10');
  await type('cat welcome-to-the-terminal.txt'); assert.strictEqual(await prog(), 'Mission 8 of 10');   /* typed in full: Tab not used */
  await input.type('cat w'); await input.press('Tab');
  assert.strictEqual(await input.inputValue(), 'cat welcome-to-the-terminal.txt ');
  await input.press('Enter');            assert.strictEqual(await prog(), 'Mission 9 of 10');
  await type('pwd');                     assert.strictEqual(await prog(), 'Mission 9 of 10');
  await input.press('ArrowUp'); await input.press('ArrowUp');
  assert.strictEqual(await input.inputValue(), 'cat welcome-to-the-terminal.txt');
  await input.press('ArrowDown'); assert.strictEqual(await input.inputValue(), 'pwd');
  await input.press('Enter');            assert.strictEqual(await prog(), 'Mission 10 of 10');
  await type('clear');                   assert.strictEqual(await prog(), 'Mission 10 of 10');
  await type('history');
  assert.ok(/history\n\s+1  ls\n\s+2  whoami\n/.test(await page.locator('.ekt-screen').textContent()));
  await page.screenshot({ path: '/tmp/ekt-shot-tool-mid.png' });
  await input.press('Control+l');        assert.strictEqual(await prog(), 'All 10 missions complete');
  assert.strictEqual(await page.locator('.ekt-screen').textContent(), '');
  /* progress persists across a reload */
  await page.reload();
  assert.strictEqual(await prog(), 'All 10 missions complete');
  /* double Tab lists candidates; Esc then Tab leaves the terminal */
  input = page.locator('.ekt-input');
  await input.type('cat D'); await input.press('Tab'); assert.strictEqual(await input.inputValue(), 'cat Do');
  await input.press('Tab'); await input.press('Tab');
  assert.ok(/Documents\/\s+Downloads\/\n$/.test(await page.locator('.ekt-screen').textContent()));
  await input.press('Escape'); await input.press('Tab');
  assert.notStrictEqual(await page.evaluate(function () { return document.activeElement.className; }), 'ekt-input');
  /* reset: two presses, back to mission 1 with files restored */
  await input.fill(''); await type('rm -r Documents'); await type('ls');
  await page.locator('.ekt-btn-quiet').click(); assert.strictEqual(await prog(), 'All 10 missions complete');
  await page.locator('.ekt-btn-quiet').click(); assert.strictEqual(await prog(), 'Mission 1 of 10');
  await type('ls'); assert.ok(/Documents/.test(await page.locator('.ekt-screen').textContent()));
  /* hint toggles */
  await page.locator('.ekt-btn').first().click();
  assert.ok(await page.locator('.ekt-hint').isVisible());
  await type('echo -n partial'); assert.strictEqual(await page.locator('.ekt-prompt').textContent(), 'partiallearner@ellis:~$ ');
  await type('whoami');
  await page.screenshot({ path: '/tmp/ekt-shot-tool-top.png', fullPage: true });
  await page.locator('#practice').scrollIntoViewIfNeeded();
  await page.screenshot({ path: '/tmp/ekt-shot-tool-term.png' });

  await page.goto(base + '/adult-it/');
  assert.strictEqual(await page.locator('a.card').count(), 1);
  assert.strictEqual(await page.locator('.card.soon').count(), 25);
  assert.strictEqual(await page.locator('#eks-sitenav a[aria-current="page"]').textContent(), 'Adult IT Skills');
  await page.screenshot({ path: '/tmp/ekt-shot-hub.png', fullPage: true });
  await page.locator('a.card').click();
  assert.ok(/\/adult-it\/linux-shell\/$/.test(page.url()));
  await page.goto(base + '/');
  await page.locator('a.card[href="/adult-it/"]').scrollIntoViewIfNeeded();
  await page.screenshot({ path: '/tmp/ekt-shot-home.png' });

  /* phone: touch keys visible, nothing wider than the screen */
  var phone = await browser.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true });
  var p2 = await phone.newPage();
  p2.on('pageerror', function (e) { errors.push(String(e)); });
  await p2.route(/googletagmanager|cloudflareinsights|fonts\.g/, function (r) { r.abort(); });
  await p2.goto(base + '/adult-it/linux-shell/');
  assert.ok(await p2.locator('.ekt-keys').isVisible());
  var i2 = p2.locator('.ekt-input');
  await i2.fill('whoami'); await i2.press('Enter');
  await i2.fill('cat w'); await p2.locator('.ekt-key').nth(0).tap();
  assert.strictEqual(await i2.inputValue(), 'cat welcome-to-the-terminal.txt ');
  await i2.fill(''); await p2.locator('.ekt-key').nth(1).tap();
  assert.strictEqual(await i2.inputValue(), 'whoami');
  await i2.fill('ls -l'); await i2.press('Enter');
  var over = await p2.evaluate(function () { return document.documentElement.scrollWidth - window.innerWidth; });
  assert.ok(over <= 0, 'page scrolls sideways on a phone by ' + over + 'px');
  await p2.locator('#practice').scrollIntoViewIfNeeded();
  await p2.screenshot({ path: '/tmp/ekt-shot-phone.png' });
  await p2.goto(base + '/adult-it/');
  over = await p2.evaluate(function () { return document.documentElement.scrollWidth - window.innerWidth; });
  assert.ok(over <= 0, 'hub scrolls sideways on a phone by ' + over + 'px');
  await p2.screenshot({ path: '/tmp/ekt-shot-hub-phone.png' });

  assert.deepStrictEqual(errors, []);
  await browser.close();
  console.log('browser checks passed');
})().catch(function (e) { console.error(e); process.exit(1); });
