"""Access audit (PEDAGOGY A4.15). Opens every lesson screen at 1366x768 and reports, for what the learner sees:
  - CONTRAST  text below 4.5 : 1 against what is behind it (3 : 1 for large text: >= 24 px, or >= 18.7 px bold),
  - TARGET    a control smaller than 44 x 44 px (a link or a word-button inside a sentence is exempt),
  - KEYBOARD  something that reacts to a tap (pointer cursor) but cannot be reached with Tab,
  - NAME      a control with no name a screen reader can read,
  - FOCUS     (warning) a control that shows no visible change when it takes keyboard focus.
Disabled controls, hidden elements and anything inside an embedded frame (games) are skipped. Text over a picture
or a gradient is measured against the nearest solid colour behind it, so check those by eye as well.

Usage: python scripts/a11y_audit.py <lesson res folder>   (needs window.__T behind ?test=1; set CHROME for a
local Chrome). Output: one line per finding (a finding on many screens, like the header, is listed once), then "problems: N" and "focus warnings: N".
"""
import asyncio
import json
import os
import sys

from playwright.async_api import async_playwright

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audit_server import serve  # noqa: E402

ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
ROOT = os.path.abspath(ARGS[0] if ARGS else '.')
MIN_TARGET = 44

JS = r"""(MIN) => {
  const FOCUSABLE = 'button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=tab], [role=checkbox], [role=radio], [tabindex]';
  const shown = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1 || el.closest('[hidden], [aria-hidden="true"], .sr-only')) return false;
    if (r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) return false;
    for (let o = el; o && o !== document.documentElement; o = o.parentElement) {
      const cs = getComputedStyle(o);
      if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.05) return false;
    }
    return true;
  };
  const off = (el) => el.disabled || el.getAttribute('aria-disabled') === 'true' || Boolean(el.closest('[disabled], [inert]'));
  const rgba = (s) => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const over = (top, bot) => { const a = top[3]; return [top[0] * a + bot[0] * (1 - a), top[1] * a + bot[1] * (1 - a), top[2] * a + bot[2] * (1 - a), 1]; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const backdrop = (el) => {
    const layers = []; let picture = false;
    for (let o = el; o; o = o.parentElement) {
      const cs = getComputedStyle(o);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') picture = true;
      const c = rgba(cs.backgroundColor);
      if (c && c[3] > 0) { layers.push(c); if (c[3] >= 0.999) break; }
    }
    let bg = [255, 255, 255, 1];
    for (let i = layers.length - 1; i >= 0; i--) bg = over(layers[i], bg);
    return { bg, picture };
  };
  const label = (el) => {
    const t = (el.getAttribute('aria-label') || '').trim(); if (t) return t;
    const by = el.getAttribute('aria-labelledby');
    if (by) { const s = by.split(/\s+/).map((id) => (document.getElementById(id) || {}).textContent || '').join(' ').trim(); if (s) return s; }
    if (el.labels && el.labels.length) return Array.from(el.labels).map((l) => l.textContent).join(' ').trim();
    const txt = (el.innerText || el.textContent || '').trim(); if (txt) return txt;
    const img = el.querySelector('img[alt]:not([alt=""]), svg title'); if (img) return img.getAttribute('alt') || img.textContent;
    return (el.getAttribute('title') || el.getAttribute('placeholder') || el.value || '').toString().trim();
  };
  const tag = (el) => (el.id ? '#' + el.id : '') + (el.className && el.className.toString ? '.' + el.className.toString().trim().split(/\s+/).slice(0, 2).join('.') : '') || el.tagName.toLowerCase();
  const out = { contrast: [], target: [], keyboard: [], name: [], focus: [] };

  // text contrast
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    const t = n.textContent.trim(); if (!t || !/[\p{L}\p{N}]/u.test(t)) continue;
    const el = n.parentElement; if (!el || seen.has(el)) continue; seen.add(el);
    if (el.closest('svg, canvas, video, iframe, noscript, script, style, .praise-toast, #introF') || !shown(el)) continue;
    const ctl = el.closest('button, [role=button], input, select, textarea, a');
    if (ctl && off(ctl)) continue;
    const cs = getComputedStyle(el);
    const fg = rgba(cs.color); if (!fg) continue;
    let op = 1; for (let o = el; o; o = o.parentElement) op *= +getComputedStyle(o).opacity;
    const { bg, picture } = backdrop(el);
    const col = over([fg[0], fg[1], fg[2], fg[3] * op], bg);
    const r = ratio(col, bg);
    const fs = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight, 10) >= 700;
    const need = fs >= 24 || (fs >= 18.66 && bold) ? 3 : 4.5;
    if (r + 0.005 < need) out.contrast.push([r.toFixed(2) + ' < ' + need + (picture ? ' (over a picture)' : ''), t.slice(0, 40), tag(el)]);
  }

  // controls: size, name, keyboard, focus
  const ctrls = Array.from(document.querySelectorAll(FOCUSABLE)).filter((el) => !el.closest('#introF') && el.tabIndex >= 0 && shown(el) && !off(el));
  for (const el of ctrls) {
    const r = el.getBoundingClientRect();
    const inline = (el.tagName === 'A' || el.getAttribute('role') === 'button') && el.parentElement && el.parentElement.closest('p, li, span') && getComputedStyle(el).display === 'inline';
    if (!inline && (r.width + 0.5 < MIN || r.height + 0.5 < MIN)) out.target.push([Math.round(r.width) + 'x' + Math.round(r.height), label(el).slice(0, 30), tag(el)]);
    if (!label(el)) out.name.push(['no name', '', tag(el)]);
  }
  const reachable = new Set(ctrls);
  const pointers = Array.from(document.querySelectorAll('body *')).filter((el) => {
    if (el.closest('#introF, iframe, svg, canvas')) return false;
    const cs = getComputedStyle(el);
    if (cs.cursor !== 'pointer') return false;
    const p = el.parentElement;
    if (p && getComputedStyle(p).cursor === 'pointer') return false;   // only the outermost tappable box
    return shown(el) && !off(el);
  });
  for (const el of pointers) {
    if (reachable.has(el) || el.closest(FOCUSABLE) || el.querySelector(FOCUSABLE) || el.tagName === 'LABEL') continue;
    out.keyboard.push(['pointer, no Tab stop', (el.innerText || '').trim().slice(0, 30), tag(el)]);
  }
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  for (const el of ctrls.slice(0, 40)) {
    const before = getComputedStyle(el); const b = [before.outlineStyle, before.outlineWidth, before.boxShadow, before.borderColor, before.backgroundColor].join('|');
    el.focus({ preventScroll: true });
    const after = getComputedStyle(el); const a = [after.outlineStyle, after.outlineWidth, after.boxShadow, after.borderColor, after.backgroundColor].join('|');
    const visible = a !== b && !(after.outlineStyle === 'none' && after.boxShadow === before.boxShadow && after.borderColor === before.borderColor && after.backgroundColor === before.backgroundColor);
    if (document.activeElement === el && !visible) out.focus.push(['no focus ring', label(el).slice(0, 30), tag(el)]);
    el.blur();
  }
  return { id: window.__T.STATE.queue[window.__T.STATE.cursor], out };
}"""


async def main():
    srv, base = serve(ROOT)
    problems = 0
    warns = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox'])
        pg = await (await b.new_context(viewport={'width': 1366, 'height': 768})).new_page()
        await pg.goto(f'{base}/index.html?test=1', wait_until='domcontentloaded', timeout=90000)
        await pg.wait_for_function('() => window.__T && window.__T.DATA', timeout=90000)
        await pg.wait_for_timeout(800)
        await pg.evaluate("window.postMessage({ajyalIntro:'start'},'*'); document.getElementById('introF')?.remove()")
        await pg.wait_for_timeout(500)
        await pg.keyboard.press('Tab')   # the learner arrives by keyboard, so focus rings show (:focus-visible)
        ids = await pg.evaluate("[...new Set([...__T.STATE.queue, ...__T.DATA.screens.map(s=>s.id), ...Object.keys(__T.DATA.adaptiveBoosters||{})])]")
        found = {}   # (kind, finding, element) -> screens; the shell repeats on every screen, so count it once
        for sid in ids:
            await pg.evaluate("(id)=>{const T=__T; if(!T.STATE.queue.includes(id)) T.STATE.queue.push(id); T.STATE.cursor=T.STATE.queue.indexOf(id); T.renderCurrentScreen();}", sid)
            await pg.wait_for_timeout(500)
            r = await pg.evaluate(JS, MIN_TARGET)
            for kind in ('contrast', 'target', 'keyboard', 'name', 'focus'):
                for it in r['out'][kind]:
                    found.setdefault((kind, json.dumps(it, ensure_ascii=False)), []).append(r['id'])
        for (kind, it), screens in found.items():
            if kind == 'focus':
                warns += 1
            else:
                problems += 1
            where = screens[0] if len(screens) == 1 else f'{screens[0]} (+{len(screens) - 1} screens)'
            print(kind.upper(), where, it)
        await b.close()
    srv.shutdown()
    print('problems:', problems)
    print('focus warnings:', warns)


asyncio.run(main())
