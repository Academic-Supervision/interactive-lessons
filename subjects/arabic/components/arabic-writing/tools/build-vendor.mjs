// Builds the two offline vendor bundles of the Arabic writing checker (classic scripts, so they
// load on file:// as well as over http — module scripts and fetch() are blocked on file://).
//
//   vendor/hunspell-wasm.js  Hunspell 1.7 compiled to WebAssembly (npm hunspell-wasm 0.3.0, Rotem Dan,
//                            LGPL-2.0 / GPL-2.0 / MPL-1.1): the Emscripten glue, turned from an ES module
//                            into a classic script, plus the .wasm binary as gzip + base64.
//   vendor/ayaspell-ar.js    The Ayaspell Arabic dictionary (ar.aff + ar.dic, GPL-2+ / LGPL-2.1+ / MPL-1.1)
//                            as gzip + base64. Source: LibreOffice/dictionaries, folder ar/.
//
// Usage (from this folder):
//   npm i --prefix /tmp/hw hunspell-wasm@0.3.0
//   curl -LO https://raw.githubusercontent.com/LibreOffice/dictionaries/master/ar/ar.aff   (and ar.dic)
//   node tools/build-vendor.mjs --pkg /tmp/hw/node_modules/hunspell-wasm --aff ar.aff --dic ar.dic
//
// Why not nspell (the English fallback)? nspell expands every word at load time and does not follow
// Ayaspell's alias (AF) flags and two-level prefixes: "المدرسة" and "الطلاب" came out as misspelled,
// and with the aliases expanded it ran out of time. Real Hunspell reads Ayaspell as it was written for.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => (v.startsWith('--') ? a.concat([[v.slice(2), arr[i + 1]]]) : a), []));
if (!args.pkg || !args.aff || !args.dic) { console.error('usage: --pkg <hunspell-wasm dir> --aff ar.aff --dic ar.dic'); process.exit(2); }
const here = path.dirname(new URL(import.meta.url).pathname);
const out = path.join(here, '..', 'vendor');
const gz64 = (buf) => zlib.gzipSync(buf, { level: 9 }).toString('base64');
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

// 1. Hunspell glue + wasm
const pkg = JSON.parse(fs.readFileSync(path.join(args.pkg, 'package.json'), 'utf8'));
let glue = fs.readFileSync(path.join(args.pkg, 'wasm', 'hunspell.js'), 'utf8');
const wasm = fs.readFileSync(path.join(args.pkg, 'wasm', 'hunspell.wasm'));
if (!/export default Hunspell;?\s*$/.test(glue)) throw new Error('unexpected glue ending: the Emscripten output changed, re-check this script');
glue = glue
  .replace(/export default Hunspell;?\s*$/, '')
  // A classic script has no import.meta. "data:" makes the glue skip its script-directory logic;
  // the binary is always handed over as Module.wasmBinary, so no file is ever looked up.
  .replace(/import\.meta\.url/g, '"data:"')
  // Never take the Node path: in a browser `process` is absent anyway, and the tests run in Chromium.
  .replace(/var ENVIRONMENT_IS_NODE=[^;]+;/, 'var ENVIRONMENT_IS_NODE=false;');
if (/import\.meta/.test(glue)) throw new Error('import.meta left in the glue');
const hv = `/*! Ajyal Arabic writing checker — vendor bundle: Hunspell (WebAssembly)
 * hunspell-wasm ${pkg.version} by Rotem Dan — https://github.com/rotemdan/hunspell-wasm
 * Hunspell — https://github.com/hunspell/hunspell
 * License: LGPL-2.0 OR GPL-2.0 OR MPL-1.1 (used here under MPL-1.1; see vendor/LICENSES.md)
 * Built by tools/build-vendor.mjs — do not edit by hand. wasm sha256 ${sha(wasm)}
 */
(function (global) {
${glue}
global.AjyalHunspellFactory = Hunspell;
global.AjyalHunspellWasmGz = "${gz64(wasm)}";
})(typeof window !== 'undefined' ? window : globalThis);
`;
fs.writeFileSync(path.join(out, 'hunspell-wasm.js'), hv);

// 2. Ayaspell dictionary
const aff = fs.readFileSync(args.aff);
const dic = fs.readFileSync(args.dic);
const dv = `/*! Ajyal Arabic writing checker — vendor bundle: Ayaspell Arabic dictionary for Hunspell
 * Ayaspell project — https://ayaspell.sourceforge.net/ (packaged in LibreOffice/dictionaries, folder ar/)
 * License: GPL-2+ OR LGPL-2.1+ OR MPL-1.1 (used here under MPL-1.1; see vendor/LICENSES.md)
 * Built by tools/build-vendor.mjs — do not edit by hand.
 * ar.aff sha256 ${sha(aff)} · ar.dic sha256 ${sha(dic)} (${dic.toString('utf8').split('\n')[0].trim()} stems)
 */
(function (global) {
global.AjyalAyaspellGz = { aff: "${gz64(aff)}", dic: "${gz64(dic)}" };
})(typeof window !== 'undefined' ? window : globalThis);
`;
fs.writeFileSync(path.join(out, 'ayaspell-ar.js'), dv);
for (const f of ['hunspell-wasm.js', 'ayaspell-ar.js']) console.log(f, (fs.statSync(path.join(out, f)).size / 1e6).toFixed(2), 'MB');
