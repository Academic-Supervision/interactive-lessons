# Licences of the vendor bundles

Both bundles are offered by their authors under a choice of three licences. Ajyal uses them under the
**Mozilla Public License 1.1**, which is file-level: the two files below stay under MPL-1.1 (their source is
named in each file header and rebuilt by `tools/build-vendor.mjs`), and nothing else in the lesson is affected.
Any change to these two files must be published under the same licence.

| File | Contents | Authors | Licence choice | Source |
|---|---|---|---|---|
| `hunspell-wasm.js` | Hunspell 1.7 compiled to WebAssembly + its Emscripten glue (turned into a classic script) | Hunspell: László Németh and contributors; WebAssembly port: Rotem Dan | LGPL-2.0 · GPL-2.0 · **MPL-1.1** | npm `hunspell-wasm` 0.3.0 — https://github.com/rotemdan/hunspell-wasm |
| `ayaspell-ar.js` | `ar.aff` + `ar.dic` of the Ayaspell Arabic dictionary, gzip + base64 | Ayaspell project (Taha Zerrouki and contributors) | GPL-2+ · LGPL-2.1+ · **MPL-1.1** | https://ayaspell.sourceforge.net/ via LibreOffice/dictionaries `ar/` (licence: Debian `hunspell-ar` copyright file) |

Full licence texts: https://www.mozilla.org/en-US/MPL/1.1/ (also shipped as `COPYING.MPL` in the npm package).
