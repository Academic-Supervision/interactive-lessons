"""Screen gate (ARCHITECTURE Stage E, §4.16). Opens every screen of a lesson on the browser engines and screen
sizes the school uses, and reports for each screen:
  - page errors and console errors,
  - files that fail to load (HTTP 400+),
  - scrolling (the page is taller than the window),
  - the footer or its Continue button outside the window,
and, for screens whose data marks a right answer (`options[].isCorrect`), the same checks again after the
right answer is tapped (the "completed" state). It also measures how much the lesson downloads before the
first screen is ready (start-up size) and compares it with the budget.

Profiles: desktop-1366 (1366x768), desktop-1024 (1024x768), ipad (1180x820 touch), android-tablet (1280x800 touch).
Engines: chromium (Chrome, Edge, Android) always; webkit (Safari, iPad) when installed
         (once per machine: python -m playwright install webkit).

Usage: python scripts/gate_audit.py <lesson res folder> [--engine chromium|webkit|all] [--quick]
       --quick = desktop-1366 and android-tablet only. Needs window.__T behind ?test=1.
Output: one line per finding ("GATE error|warn <engine>/<profile> <screen> <message>"), then
        "problems: N" and "warnings: N". Set CHROME to use a local Chrome for the chromium engine.
"""
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audit_server import serve  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

STARTUP_BUDGET_MB = 8.0   # ARCHITECTURE §4.16

ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
ROOT = os.path.abspath(ARGS[0] if ARGS else '.')
ENGINE = 'all'
for a in sys.argv[1:]:
    if a.startswith('--engine'):
        ENGINE = a.split('=', 1)[1] if '=' in a else sys.argv[sys.argv.index(a) + 1]
QUICK = '--quick' in sys.argv

PROFILES = {
    'desktop-1366': {'viewport': {'width': 1366, 'height': 768}},
    'desktop-1024': {'viewport': {'width': 1024, 'height': 768}},
    'ipad': {'viewport': {'width': 1180, 'height': 820}, 'has_touch': True, 'is_mobile': True, 'device_scale_factor': 2},
    'android-tablet': {'viewport': {'width': 1280, 'height': 800}, 'has_touch': True, 'is_mobile': True, 'device_scale_factor': 1.5},
}
PLAN = {
    'chromium': ['desktop-1366', 'android-tablet'] if QUICK else ['desktop-1366', 'desktop-1024', 'ipad', 'android-tablet'],
    'webkit': ['ipad'] if QUICK else ['ipad', 'desktop-1366'],
}

PROBE = r"""() => {
  const card = document.getElementById('screenCard');
  const id = card ? card.dataset.screenId : null;
  const vh = innerHeight, vw = innerWidth;
  const doc = document.scrollingElement || document.documentElement;
  const visible = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && r.bottom <= vh + 1 && r.top >= -1 && r.right <= vw + 1; };
  const foot = card && card.querySelector('.card-footer');
  const next = foot && (foot.querySelector('.next-wrap button') || foot.querySelector('button.btn-primary'));
  // Lesson Frame (ARCHITECTURE §4.19): the canvas never scrolls, so content that does not fit scrolls inside the card body instead.
  const body = card && card.querySelector('.screen-body');
  const inner = body && getComputedStyle(body).overflowY !== 'visible' ? body.scrollHeight - body.clientHeight : 0;
  return { id, scroll: doc.scrollHeight - vh, inner, sideways: doc.scrollWidth - vw,
           footer: !!foot, footerVisible: visible(foot), next: !!next, nextVisible: visible(next) };
}"""

JUMP = "(id) => { const T = window.__T; if (!T.STATE.queue.includes(id)) T.STATE.queue.push(id); T.STATE.cursor = T.STATE.queue.indexOf(id); T.renderCurrentScreen(); }"
RIGHT = """(id) => { const T = window.__T; const s = T.DATA.screens.find(x => x.id === id) || (T.DATA.adaptiveBoosters || {})[id];
  if (!s || !Array.isArray(s.options)) return null; const r = s.options.find(o => o && o.isCorrect); return r ? String(r.text) : null; }"""
TAP = """(text) => { const bs = [...document.querySelectorAll('#screenCard button, #screenCard [role=button]')];
  const b = bs.find(x => x.textContent.replace(/\\s+/g, ' ').includes(text)); if (!b) return false; b.click(); return true; }"""

findings = []


def report(level, where, sid, msg):
    findings.append(level)
    print(f'GATE {level} {where} {sid or "-"} {msg}')


def check(where, sid, p, phase=''):
    tag = f' ({phase})' if phase else ''
    if p['scroll'] > 1:
        report('error', where, sid, f'scrolls {p["scroll"]} px{tag}')
    if p.get('inner', 0) > 2:
        report('error', where, sid, f'card content scrolls {p["inner"]} px{tag}')
    if p['sideways'] > 1:
        report('error', where, sid, f'scrolls sideways {p["sideways"]} px{tag}')
    if p['footer'] and not p['footerVisible']:
        report('error', where, sid, f'footer not fully visible{tag}')
    if p['next'] and not p['nextVisible']:
        report('error', where, sid, f'Continue button not fully visible{tag}')


def run_profile(browser, engine, name):
    where = f'{engine}/{name}'
    ctx = browser.new_context(**PROFILES[name])
    pg = ctx.new_page()
    errs, failed, sizes = [], [], {'bytes': 0}
    pg.on('pageerror', lambda e: errs.append('page error: ' + str(e).split('\n')[0][:160]))
    pg.on('console', lambda m: errs.append('console: ' + m.text[:160]) if m.type == 'error' else None)

    def on_response(r):
        try:
            if r.status >= 400 and r.url.startswith(BASE):
                failed.append(f'{r.status} {r.url[len(BASE):]}')
        except Exception:
            pass

    def on_done(req):
        try:
            sizes['bytes'] += max(0, req.sizes().get('responseBodySize', 0))
        except Exception:
            pass
    pg.on('response', on_response)
    pg.on('requestfinished', on_done)
    pg.goto(f'{BASE}/index.html?test=1', wait_until='load', timeout=90000)
    pg.evaluate("() => { try { localStorage.clear(); } catch (e) {} window.postMessage({ ajyalIntro: 'start' }, '*'); }")
    pg.wait_for_timeout(2500)
    startup_mb = sizes['bytes'] / 1e6
    has_t = pg.evaluate('() => !!window.__T')
    if not has_t:
        report('error', where, None, 'no window.__T behind ?test=1; screens cannot be visited')
        ctx.close()
        return 0, 0, startup_mb
    ids = pg.evaluate("() => [...new Set([...__T.STATE.queue, ...__T.DATA.screens.map(s => s.id), ...Object.keys(__T.DATA.adaptiveBoosters || {})])]")
    done_states = 0
    for sid in ids:
        errs.clear(); failed.clear()
        try:
            pg.evaluate(JUMP, sid)
        except Exception as e:
            report('error', where, sid, 'could not open: ' + str(e).split('\n')[0][:160])
            continue
        pg.wait_for_timeout(650)
        p = pg.evaluate(PROBE)
        shown = p['id'] or sid
        check(where, shown, p)
        right = pg.evaluate(RIGHT, sid)
        if right and pg.evaluate(TAP, right):
            pg.wait_for_timeout(900)
            check(where, shown, pg.evaluate(PROBE), 'after the right answer')
            done_states += 1
        for e in sorted(set(errs))[:4]:
            report('error', where, shown, e)
        for f in sorted(set(failed))[:4]:
            report('error', where, shown, 'file failed: ' + f)
    ctx.close()
    return len(ids), done_states, startup_mb


srv, BASE = serve(ROOT)
summary = []
with sync_playwright() as pw:
    engines = ['chromium', 'webkit'] if ENGINE == 'all' else [ENGINE]
    for eng in engines:
        try:
            if eng == 'chromium':
                br = pw.chromium.launch(executable_path=os.environ.get('CHROME') or None,
                                        args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
            else:
                br = pw.webkit.launch()
        except Exception as e:
            report('warn', eng, None, f'{eng} engine not available here ({str(e).splitlines()[0][:90]}); install it with: python -m playwright install {eng}')
            continue
        for prof in PLAN[eng]:
            t0 = time.time()
            n, done, mb = run_profile(br, eng, prof)
            summary.append(f'{eng}/{prof}: {n} screens, {done} completed states, start-up {mb:.1f} MB, {time.time() - t0:.0f} s')
            if prof == PLAN[eng][0] and mb > STARTUP_BUDGET_MB:
                report('warn', f'{eng}/{prof}', None, f'start-up download {mb:.1f} MB is over the {STARTUP_BUDGET_MB:.0f} MB budget')
        br.close()
srv.shutdown()
for s in summary:
    print('SUMMARY', s)
print('problems:', findings.count('error'))
print('warnings:', findings.count('warn'))
