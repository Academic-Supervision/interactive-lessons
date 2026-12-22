"""Guide Spark audit (ARCHITECTURE §4.12). Walks every lesson screen at 1366x768 and 1024x768 (and once with
reduced motion) and reports: the spark (home button or perch) covering text / a control / media, a missing
home button or label, the old Guide pill, pointers left hidden after a guide line, leftovers after leaving a
screen mid-line, old pointing_hand.png images, and console errors. Also checks once that tapping the home
spark replays the line and that an idle learner gets the pointer reminder.
Every screen is visited (window.__T behind ?test=1); a screen that is not reached is a problem.
Usage: python scripts/spark_audit.py <lesson res folder>   (needs: pip install playwright; playwright install chromium)
Optional: set CHROME to a Chrome / Chromium executable."""
import json, os, sys, time
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audit_server import serve  # noqa: E402  free port, quiet server
srv, BASE = serve(ROOT)

PROBE = r"""() => {
  const home = document.querySelector('#guideReplayBtn.gs-home');
  const perch = document.querySelector('.gs-perch');
  const active = document.querySelector('.is-speaking .gs-noro, .is-speaking .gs-svg');
  const ptrs = Array.from(document.querySelectorAll('#screenCard .guide-hand, #screenCard .hand-cue'));
  const o = { id: document.getElementById('screenCard').dataset.screenId, home: !!home, homeLabel: home ? home.getAttribute('aria-label') : null,
    pill: document.querySelectorAll('.guide-pill-btn').length, perch: !!perch, form: active ? active.dataset.form : null,
    dart: !!document.querySelector('.gs-dart'), holding: document.body.classList.contains('gs-holding'),
    pointers: ptrs.length, shown: ptrs.filter(p => getComputedStyle(p).visibility !== 'hidden').length,
    nudged: ptrs.some(p => p.classList.contains('gs-nudge')),
    oldHand: document.querySelectorAll('img[src*="pointing_hand"]').length, hits: [] };
  const box = home ? (home.querySelector('.gs-noro, .gs-svg') || home) : perch;
  if (!box) return o;
  // the visible shape is the middle of the art box (the sheet spans 20–80 % × 10–90 %)
  const b = box.getBoundingClientRect();
  const pr = home ? { left: b.left + b.width * 0.22, right: b.right - b.width * 0.22, top: b.top + b.height * 0.14, bottom: b.bottom - b.height * 0.14 } : b;
  const hit = (r, l) => { if (r.width > 1 && r.height > 1 && pr.left < r.right && pr.right > r.left && pr.top < r.bottom && pr.bottom > r.top) o.hits.push(l); };
  const card = document.getElementById('screenCard');
  card.querySelectorAll('button,a,input,select,textarea,[role=button],img,video,canvas,label').forEach(el => {
    if (el === home || (home && home.contains(el))) return;
    const cs = getComputedStyle(el); if (cs.visibility !== 'hidden' && cs.display !== 'none') hit(el.getBoundingClientRect(), el.tagName.toLowerCase() + '.' + String(el.className).split(' ')[0]);
  });
  const w = document.createTreeWalker(card, NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeValue.trim() ? 1 : 2 });
  // text scrolled out of a scrolling box (a passage panel) is hidden: count only the part its boxes leave visible
  const clipOf = (el) => { let c = { left: -1e9, right: 1e9, top: -1e9, bottom: 1e9 };
    for (let a = el; a && a !== card.parentElement; a = a.parentElement) { const cs = getComputedStyle(a);
      if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') { const q = a.getBoundingClientRect();
        c = { left: Math.max(c.left, q.left), right: Math.min(c.right, q.right), top: Math.max(c.top, q.top), bottom: Math.min(c.bottom, q.bottom) }; } }
    return c; };
  const cut = (r, c) => { const left = Math.max(r.left, c.left), right = Math.min(r.right, c.right), top = Math.max(r.top, c.top), bottom = Math.min(r.bottom, c.bottom);
    return { left, right, top, bottom, width: right - left, height: bottom - top }; };
  let n; while ((n = w.nextNode())) { if (home && home.contains(n.parentNode)) continue; const g = document.createRange(); g.selectNodeContents(n); const c = clipOf(n.parentNode); Array.from(g.getClientRects()).forEach(r => hit(cut(r, c), 'text: ' + n.nodeValue.trim().slice(0, 30))); }
  document.querySelectorAll('.progress-inner > *, .top-bar .hud-group').forEach(el => hit(el.getBoundingClientRect(), 'strip'));
  return o;
}"""


STILL = r"""() => new Promise(res => {
  const b = document.querySelector('#guideReplayBtn'), fit = document.querySelector('.lf-fit');
  const boxes = new Set(); let n = 0;
  const f = () => { const r = b.getBoundingClientRect(); boxes.add([r.x, r.y, r.width, r.height].map(v => v.toFixed(1)).join(','));
    if (++n < 30) requestAnimationFrame(f);
    else res({ boxes: [...boxes], frames: n, fit: fit ? fit.style.getPropertyValue('--lf-fit') : '', speaking: !!document.querySelector('.is-speaking') }); };
  requestAnimationFrame(f);
})"""


def wait(pg, js, secs):
    t0 = time.time()
    while time.time() - t0 < secs:
        v = pg.evaluate(js)
        if v:
            return v
        pg.wait_for_timeout(80)
    return None


def run(b, W, reduced, checks=None):
    problems, errors, spoke = [], [], 0
    ctx = b.new_context(viewport={'width': W, 'height': 768}, reduced_motion='reduce' if reduced else 'no-preference')
    pg = ctx.new_page()
    pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto(f'{BASE}/index.html?test=1', wait_until='domcontentloaded', timeout=90000)
    try: pg.wait_for_function('() => window.__T && window.__T.DATA', timeout=90000)
    except Exception: pass  # no test hook: reported at the end
    pg.wait_for_timeout(1200)
    pg.evaluate("() => { try { localStorage.clear(); } catch (e) {} window.postMessage({ ajyalIntro: 'start' }, '*'); }")
    pg.wait_for_timeout(900)
    # Every screen of the lesson (queue + data + boosters) when the test hook is there; the walk uses Continue
    # and jumps to the next unseen screen when a screen keeps Continue locked until the learner acts.
    all_ids = pg.evaluate("() => window.__T ? [...new Set([...__T.STATE.queue, ...__T.DATA.screens.map(s => s.id), ...Object.keys(__T.DATA.adaptiveBoosters || {})])] : null")
    JUMP = "(id) => { const T = window.__T; if (!T.STATE.queue.includes(id)) T.STATE.queue.push(id); T.STATE.cursor = T.STATE.queue.indexOf(id); T.renderCurrentScreen(); }"

    tried = set()

    def jump_next():
        rest = [i for i in (all_ids or []) if i not in seen and i not in tried]
        if not rest:
            return False
        tried.add(rest[0])
        pg.evaluate(JUMP, rest[0]); pg.wait_for_timeout(500)
        return True

    seen, k = set(), 0
    while True:
        p = pg.evaluate(PROBE)
        if p['id'] in seen:
            if jump_next():
                continue
            break
        seen.add(p['id']); k += 1
        if p['oldHand']:
            problems.append((p['id'], 'old pointing_hand.png image'))
        if p['pill']:
            problems.append((p['id'], 'old Guide pill still shown'))
        d = wait(pg, "() => { const s = document.querySelector('.is-speaking .gs-noro, .is-speaking .gs-svg'); return s ? s.dataset.form : null; }", 1.6)
        interrupted = False
        if d:
            spoke += 1
            pg.wait_for_timeout(400)
            p = pg.evaluate(PROBE)
            if p['hits']:
                problems.append((p['id'], 'spark covers ' + ', '.join(p['hits'][:3])))
            if p['home'] and p['homeLabel'] not in ('Hear the guide again', 'Hear Noro again', 'Noro lesson companion'):
                problems.append((p['id'], 'home button has no label'))
            if reduced and p['pointers'] and p['shown'] < p['pointers']:
                problems.append((p['id'], 'pointers hidden during speech with reduced motion'))
            interrupted = k % 3 == 0
            if not interrupted:
                wait(pg, "() => !document.querySelector('.is-speaking') && !document.querySelector('.gs-dart')", 14)
                pg.wait_for_timeout(250)
                p = pg.evaluate(PROBE)
                if p['holding'] or p['shown'] < p['pointers']:
                    problems.append((p['id'], 'pointers still hidden after the guide line'))
                if checks is not None and p['home'] and p['homeLabel'] in ('Hear the guide again', 'Hear Noro again') and 'replay' not in checks:
                    # A learner can only tap a button that holds still: sample its box over 30 frames first, so a
                    # button that keeps moving is reported with what moves it instead of a 30-second click timeout.
                    for _ in range(4):   # a short settle (a late refit) is fine; only a button that never stops is a problem
                        moves = pg.evaluate(STILL)
                        if len(moves['boxes']) == 1:
                            break
                        pg.wait_for_timeout(1000)
                    if len(moves['boxes']) > 1:
                        problems.append((p['id'], f"home button keeps moving ({len(moves['boxes'])} positions in {moves['frames']} frames, "
                                         f"fit {moves['fit'] or '1'}, speaking {moves['speaking']}, e.g. {' | '.join(moves['boxes'][:3])})"))
                        checks['replay'] = True   # reported above; the replay itself is not what failed
                    else:
                        try:
                            pg.locator('#guideReplayBtn').click(timeout=5000)
                            checks['replay'] = bool(wait(pg, "() => !!document.querySelector('#guideReplayBtn.is-speaking')", 2))
                        except Exception as e:
                            # say what took the tap: the element at the button's centre and the click's last steps
                            top = pg.evaluate("""() => { const b = document.getElementById('guideReplayBtn'); if (!b) return 'no button';
                              const r = b.getBoundingClientRect(); const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
                              if (!el) return 'nothing at its centre (' + Math.round(r.x) + ',' + Math.round(r.y) + ')';
                              return b.contains(el) ? 'the button itself' : (el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && el.className.baseVal === undefined ? '.' + String(el.className).trim().split(/\\s+/).join('.') : '')); }""")
                            steps = [l.strip() for l in str(e).splitlines()[1:] if l.strip().startswith('-')][-3:]
                            problems.append((p['id'], 'home button could not be tapped: ' + str(e).splitlines()[0][:120]
                                             + f'; at its centre: {top}' + (f"; last steps: {' / '.join(steps)}" if steps else '')))
                            checks['replay'] = True   # reported above
                    wait(pg, "() => !document.querySelector('.is-speaking') && !document.querySelector('.gs-dart')", 14)
                    pg.wait_for_timeout(250)
                if checks is not None and not reduced and p['pointers'] and 'nudge' not in checks:
                    checks['nudge'] = bool(wait(pg, "() => Array.from(document.querySelectorAll('#screenCard .guide-hand, #screenCard .hand-cue')).some(e => e.classList.contains('gs-nudge'))", 11))
        nxt = pg.locator('#screenCard .card-footer .next-wrap button')
        moved = False
        if nxt.count() and nxt.first.is_enabled():
            try:
                nxt.first.click(timeout=1500); pg.wait_for_timeout(350)
                moved = pg.evaluate("() => document.getElementById('screenCard').dataset.screenId") != p['id']
            except Exception:
                moved = False
        if not moved:
            if jump_next():
                continue
            break
        if interrupted:
            left = pg.evaluate("() => ({ dart: !!document.querySelector('.gs-dart'), holding: document.body.classList.contains('gs-holding') })")
            if left['dart']:
                problems.append((p['id'], 'dart left behind after leaving mid-line'))
        pg.wait_for_timeout(350)
    if all_ids:
        missed = [i for i in all_ids if i not in seen]
        if missed:
            problems.append(('-', f'visited {len(seen)} of {len(all_ids)} screens; not reached: {", ".join(missed[:6])}'))
    else:
        problems.append(('-', 'no window.__T behind ?test=1, so coverage of every screen cannot be confirmed'))
    ctx.close()
    return k, spoke, problems, errors


chrome = os.environ.get('CHROME') or None
total = 0
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=chrome, args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
    for W, reduced in ((1366, False), (1024, False), (1366, True)):
        checks = {} if (W == 1366 and not reduced) else None
        k, spoke, probs, errs = run(b, W, reduced, checks)
        if checks is not None:
            for name in ('replay', 'nudge'):
                if not checks.get(name):
                    probs.append(('-', f'{name} check failed' if name in checks else f'{name} check not reached'))
        total += len(probs) + len(errs)
        print(f"{W}{' reduced-motion' if reduced else ''}: {k} screens, spark on {spoke}, problems {len(probs)}, console errors {len(errs)}")
        for pid, msg in probs:
            print('  ', pid, '-', msg)
        for e in errs[:5]:
            print('   ERROR', e[:200])
    b.close()
srv.shutdown()
print('problems:', total)
