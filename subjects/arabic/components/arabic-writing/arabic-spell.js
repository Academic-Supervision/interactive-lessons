/*! ArabicSpell v1.0.0 — offline Arabic spelling for Ajyal lessons (Hunspell WebAssembly + Ayaspell)
 *
 * Loads two classic-script bundles on demand (vendor/hunspell-wasm.js, vendor/ayaspell-ar.js), so it works
 * the same over http(s) and from disk (file://, where fetch() and module scripts are blocked).
 * Nothing leaves the device: the dictionary and the engine run in the page.
 *
 *   ArabicSpell.load({ base, extraWords })  → Promise<dict>   (base defaults to where the bundles are synced)
 *   dict.spell('المدرسة') → true      dict.suggest('مدرسه') → ['مدرسة', …]
 *   ArabicSpell.state → 'idle' | 'loading' | 'ready' | 'failed'
 *
 * The rule pack (arabic-writing-rules.js) asks the dictionary only yes/no questions about variants it
 * builds itself, so a slow first load never blocks the rules: they run at once without it.
 */
(function (global) {
  'use strict';

  let loading = null;
  const api = { state: 'idle', error: null, dict: null };

  function scriptDir() {
    const cur = global.document && global.document.currentScript;
    if (cur && cur.src) return cur.src.replace(/[^/]*$/, '');
    return '';
  }
  const HERE = scriptDir();

  function addScript(src) {
    return new Promise((resolve, reject) => {
      const s = global.document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('could not load ' + src));
      global.document.head.appendChild(s);
    });
  }

  async function gunzip(b64) {
    const bin = global.atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    if (typeof global.DecompressionStream !== 'function') throw new Error('DecompressionStream not supported');
    const stream = new global.Blob([bytes]).stream().pipeThrough(new global.DecompressionStream('gzip'));
    return new Uint8Array(await new global.Response(stream).arrayBuffer());
  }

  // Minimal wrapper over Hunspell's C API (the same calls hunspell-wasm's own wrapper makes).
  function wrap(m, handle) {
    const enc = new global.TextEncoder();
    const dec = new global.TextDecoder();
    function cstr(s) {
      const b = enc.encode(s);
      const p = m._malloc(b.length + 1);
      m.HEAPU8.set(b, p);
      m.HEAPU8[p + b.length] = 0;
      return p;
    }
    function readC(p) {
      const h = m.HEAPU8;
      let e = p;
      while (h[e] !== 0) e++;
      return dec.decode(h.subarray(p, e));
    }
    const cache = new Map();
    function spell(word) {
      const w = String(word || '');
      if (!w) return true;
      if (cache.has(w)) return cache.get(w);
      const p = cstr(w);
      const ok = m._Hunspell_spell(handle, p) !== 0;
      m._free(p);
      if (cache.size > 20000) cache.clear();
      cache.set(w, ok);
      return ok;
    }
    function suggest(word, max) {
      const p = cstr(String(word || ''));
      const listPtr = m._malloc(4);
      const n = m._Hunspell_suggest(handle, listPtr, p);
      const out = [];
      if (n > 0) {
        const arr = m.HEAPU32[listPtr >> 2];
        for (let i = 0; i < n; i++) out.push(readC(m.HEAPU32[(arr >> 2) + i]));
        m._Hunspell_free_list(handle, listPtr, n);
      }
      m._free(listPtr);
      m._free(p);
      return out.slice(0, max || 6);
    }
    function add(word) {
      const p = cstr(String(word || ''));
      m._Hunspell_add(handle, p);
      m._free(p);
      cache.delete(String(word || ''));
    }
    return { spell, suggest, add, engine: 'hunspell+ayaspell' };
  }

  api.load = function load(opts) {
    if (loading) return loading;
    const o = opts || {};
    // in a lesson the loader sits in res/js/ and the bundles in res/js/vendor/arabic-writing/ (sync_shared.py);
    // in this shared folder they sit next to it in vendor/
    const base = o.base || (/\/js\/$/.test(HERE) ? HERE + 'vendor/arabic-writing/' : HERE + 'vendor/');
    api.state = 'loading';
    loading = (async () => {
      if (!global.AjyalHunspellFactory) await addScript(base + 'hunspell-wasm.js');
      if (!global.AjyalAyaspellGz) await addScript(base + 'ayaspell-ar.js');
      const [wasm, aff, dic] = await Promise.all([
        gunzip(global.AjyalHunspellWasmGz),
        gunzip(global.AjyalAyaspellGz.aff),
        gunzip(global.AjyalAyaspellGz.dic)
      ]);
      const m = await global.AjyalHunspellFactory({
        wasmBinary: wasm,
        locateFile: (f) => f // the binary is in memory; never resolve a path against the page
      });
      m.FS.writeFile('/ar.aff', aff);
      m.FS.writeFile('/ar.dic', dic);
      const pa = m._malloc(8); const pd = m._malloc(8);
      const enc = new global.TextEncoder();
      m.HEAPU8.set(enc.encode('/ar.aff\0'), pa);
      m.HEAPU8.set(enc.encode('/ar.dic\0'), pd);
      const handle = m._Hunspell_create(pa, pd);
      m._free(pa); m._free(pd);
      m.FS.unlink('/ar.aff'); m.FS.unlink('/ar.dic');
      // free the base64 copies: they are no longer needed and weigh ~3 MB
      global.AjyalHunspellWasmGz = null;
      global.AjyalAyaspellGz = { aff: '', dic: '' };
      if (!handle) throw new Error('Hunspell could not read the Ayaspell dictionary');
      api.dict = wrap(m, handle);
      (o.extraWords || []).forEach((w) => api.dict.add(w));
      api.state = 'ready';
      return api.dict;
    })().catch((err) => {
      api.state = 'failed';
      api.error = err;
      throw err;
    });
    return loading;
  };

  global.ArabicSpell = api;
})(typeof window !== 'undefined' ? window : globalThis);
