// Runs the Arabic rule pack on tests/corpus.js in Chromium, from disk (file://), with the real
// Hunspell + Ayaspell bundles — the same way a lesson opened from a folder loads them.
//   node tests/run-tests.mjs            exit 1 on any failure
//   node tests/run-tests.mjs --verbose  print every issue found
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = createRequire('/usr/lib/node_modules/')('playwright')); }

const here = path.dirname(fileURLToPath(import.meta.url));
const verbose = process.argv.includes('--verbose');
const browser = await chromium.launch();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(pathToFileURL(path.join(here, 'test.html')).href);
const res = await page.evaluate(async () => {
  const t0 = performance.now();
  const dict = await ArabicSpell.load();
  const loadMs = Math.round(performance.now() - t0);
  const R = ArabicWritingRules;
  const out = { loadMs, flag: [], clean: [], leaks: [], noDict: [] };
  for (const c of AR_CORPUS.FLAG) {
    const issues = R.check(c.text, { dict });
    const hit = issues.find((i) => c.text.slice(i.start, i.end) === c.word);
    const ok = !!hit && hit.code === c.code && hit.rule === c.rule && hit.answer === c.answer;
    out.flag.push({ text: c.text, want: c, got: hit || null, all: issues.map((i) => [c.text.slice(i.start, i.end), i.code, i.rule, i.answer]), ok, extra: issues.length - (hit ? 1 : 0) });
    issues.forEach((i) => { if (R.clueLeaks(i.clue, [i.answer].concat(i.suggestions || []))) out.leaks.push([c.text, i.rule, i.clue]); });
  }
  for (const t of AR_CORPUS.CLEAN) {
    const issues = R.check(t, { dict });
    out.clean.push({ text: t, issues: issues.map((i) => [t.slice(i.start, i.end), i.code, i.rule, i.answer]) });
  }
  // without a dictionary the text rules still work and nothing throws
  for (const c of AR_CORPUS.FLAG) { try { R.check(c.text, {}); } catch (e) { out.noDict.push([c.text, e.message]); } }
  const t1 = performance.now();
  const long = AR_CORPUS.CLEAN.join(' ').repeat(3);
  R.check(long, { dict });
  out.longMs = Math.round(performance.now() - t1);
  out.longWords = R.tokenize(long).length;
  return out;
});
await browser.close();

let fail = 0;
for (const f of res.flag) {
  if (!f.ok) { fail++; console.log('✗ FLAG', f.text, '\n   want', [f.want.word, f.want.code, f.want.rule, f.want.answer], '\n   got ', JSON.stringify(f.all)); }
  else if (f.extra) { fail++; console.log('✗ EXTRA', f.text, JSON.stringify(f.all)); }
  else if (verbose) console.log('✓', f.text, JSON.stringify(f.all));
}
for (const c of res.clean) {
  if (c.issues.length) { fail++; console.log('✗ CLEAN', c.text, JSON.stringify(c.issues)); }
  else if (verbose) console.log('✓ clean', c.text);
}
res.leaks.forEach((l) => { fail++; console.log('✗ LEAK', JSON.stringify(l)); });
res.noDict.forEach((l) => { fail++; console.log('✗ NO-DICT', JSON.stringify(l)); });
errors.forEach((e) => { fail++; console.log('✗ PAGE', e); });
console.log(`\nflag cases ${res.flag.filter((f) => f.ok && !f.extra).length}/${res.flag.length} · clean ${res.clean.filter((c) => !c.issues.length).length}/${res.clean.length} · clue leaks ${res.leaks.length} · dictionary load ${res.loadMs} ms · ${res.longWords} words checked in ${res.longMs} ms`);
process.exit(fail ? 1 : 0);
