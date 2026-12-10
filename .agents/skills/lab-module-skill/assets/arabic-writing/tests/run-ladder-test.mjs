// End-to-end check of the ladder in demo/index.html, opened from disk (file://) in Chromium:
// code only → clue without the answer → two tries → «أرني الإجابة» → answer + onSupport log → apply.
//   node tests/run-ladder-test.mjs [--shots <dir>]
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = createRequire('/usr/lib/node_modules/')('playwright')); }
const here = path.dirname(fileURLToPath(import.meta.url));
const shotsAt = process.argv.indexOf('--shots');
const shots = shotsAt !== -1 ? process.argv[shotsAt + 1] : null;

const browser = await chromium.launch();
let fail = 0;
const check = (ok, msg) => { console.log((ok ? '✓ ' : '✗ ') + msg); if (!ok) fail++; };
for (const vp of [{ width: 1366, height: 768 }, { width: 1024, height: 768 }]) {
  const page = await browser.newPage({ viewport: vp });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(pathToFileURL(path.join(here, '..', 'demo', 'index.html')).href);
  await page.waitForFunction(() => /Ayaspell/.test(document.querySelector('.awl-engine').textContent), null, { timeout: 15000 });
  check(true, `${vp.width}: dictionary ready`);
  await page.click('#sample');
  await page.waitForTimeout(100);
  const tags = await page.$$eval('.awl-mark', (els) => els.map((e) => e.dataset.code));
  check(tags.length >= 6, `${vp.width}: marks shown (${tags.length}): ${tags.join(' · ')}`);
  const marksText = await page.$$eval('.awl-mark', (els) => els.map((e) => e.textContent));
  // open the hint on المدرسه
  const idx = marksText.findIndex((t) => t === 'المدرسه');
  check(idx !== -1, `${vp.width}: المدرسه is marked`);
  await page.locator('.awl-mark').nth(idx).click();
  let card = await page.textContent('.awl-card');
  check(/إملاء/.test(card) && !/المدرسة/.test(card), `${vp.width}: clue shows the code and not the answer`);
  check(!(await page.$('.awl-reveal')), `${vp.width}: no reveal before two tries`);
  // two tries that are still wrong: the highlight stays (same rule) but its word changes each time
  const ta = page.locator('.awl-text');
  for (const w of ['المكتبه', 'الساحه']) {
    const cur = await ta.inputValue();
    await ta.fill(cur.replace(/(المدرسه|المكتبه|الساحه)/, w));
    await page.waitForTimeout(450);
  }
  const marks2 = await page.$$eval('.awl-mark', (els) => els.map((e) => e.textContent));
  const j = marks2.findIndex((t) => t === 'الساحه');
  await page.locator('.awl-mark').nth(j).click();
  check(!!(await page.$('.awl-reveal')), `${vp.width}: «أرني الإجابة» appears after two tries`);
  if (shots) await page.screenshot({ path: path.join(shots, `ladder-hint-${vp.width}.png`), fullPage: true });
  await page.click('.awl-reveal');
  card = await page.textContent('.awl-card');
  check(/الساحة/.test(card) && /التاء المربوطة/.test(card), `${vp.width}: answer and rule shown after reveal`);
  const log = await page.evaluate(() => (window.__supportLog || []).map((e) => e.level));
  check(log.includes('hint_opened') && log.includes('answer_revealed'), `${vp.width}: onSupport logged ${log.join(', ')}`);
  if (shots) await page.screenshot({ path: path.join(shots, `ladder-reveal-${vp.width}.png`), fullPage: true });
  await page.click('.awl-apply');
  await page.waitForTimeout(100);
  const after = await page.$$eval('.awl-mark', (els) => els.map((e) => e.textContent));
  check(!after.includes('الساحه') && (await ta.inputValue()).includes('الساحة'), `${vp.width}: applying the answer fixes the text`);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  check(!overflow, `${vp.width}: no horizontal overflow`);
  check(errors.length === 0, `${vp.width}: 0 page/console errors ${errors.join(' | ')}`);
  await page.close();
}
await browser.close();
console.log(fail ? `\n${fail} failed` : '\nall passed');
process.exit(fail ? 1 : 0);
