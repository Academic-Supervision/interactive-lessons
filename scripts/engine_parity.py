"""Parity check for moving a lesson onto the shared engine (ARCHITECTURE §4.21).

capture  every screen's #screenCard HTML (fresh and after the right answer), the progress strip, and the mastered and
         remedial → second-check paths with the SCORM final report they send. Option order is seeded, so two captures of
         the same code match (3D boards and Noro's sway are left out of the comparison).
compare  two captures; lists every screen or path that differs. Exit code 1 when anything differs.

Usage:
    python scripts/engine_parity.py capture subjects/<subject>/lessons/<lesson> before.json   # on the old code
    python scripts/engine_parity.py capture subjects/<subject>/lessons/<lesson> after.json    # on the new code
    python scripts/engine_parity.py compare before.json after.json
Needs window.__T behind ?test=1. Set CHROME to a Chromium binary if Playwright's own is not installed.
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

SEED = """(() => { let a = 12345, b = 777; Math.random = () => { const st = new Error().stack || '';
  if (/lesson-kit|lesson-player|lesson-engine|guide-spark/.test(st.split('\\n').slice(2, 4).join(' '))) { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; }
  b = (b * 1103515245 + 12345) & 0x7fffffff; return b / 0x7fffffff; };
  try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} })();"""
JUMP = "(id) => { const T = window.__T; if (!T.STATE.queue.includes(id)) T.STATE.queue.push(id); T.STATE.cursor = T.STATE.queue.indexOf(id); T.renderCurrentScreen(); }"
RIGHT = """(id) => { const T = window.__T; const s = T.DATA.screens.find(x => x.id === id) || (T.DATA.adaptiveBoosters || {})[id];
  if (!s || !Array.isArray(s.options)) return null; const r = s.options.find(o => o && o.isCorrect); return r ? String(r.text) : null; }"""
TAP = """(text) => { const bs = [...document.querySelectorAll('#screenCard button, #screenCard [role=button]')];
  const b = bs.find(x => x.textContent.replace(/\\s+/g, ' ').includes(text)); if (!b) return false; b.click(); return true; }"""
GRAB = """() => { const c = document.getElementById('screenCard'); const p = document.querySelector('.progress-inner');
  return { card: c ? c.outerHTML : '', strip: p ? p.outerHTML : '', label: (document.getElementById('progressLabel')||{}).textContent || '' }; }"""


def norm(h):
    """Leave out what moves between runs: animation transforms, fit scale, Noro's speaking state, word lighting."""
    if not isinstance(h, str):
        return h
    h = re.sub(r'(transform|translate|rotate|scale|opacity|visibility|--lf-fit|--compa-size):\s*[^;"]*;?', '', h)
    h = re.sub(r'\bword-(on|done)\b', '', h)
    h = re.sub(r'\b(playing|speaking-now|is-speaking)\b', '', h)
    h = re.sub(r' style="\s*"', '', h)
    h = re.sub(r'>\s+<', '><', h)
    h = re.sub(r'\s+', ' ', h)
    h = re.sub(r' +"', '"', h)
    return h.strip()


def capture(lesson, out_path):
    from audit_server import serve
    from playwright.sync_api import sync_playwright
    res = os.path.join(lesson, 'res') if os.path.isdir(os.path.join(lesson, 'res')) else lesson
    srv, BASE = serve(res)

    def page(b):
        ctx = b.new_context(viewport={'width': 1366, 'height': 768})
        pg = ctx.new_page()
        pg.add_init_script(SEED)
        errs = []
        pg.on('pageerror', lambda e: errs.append('pageerror ' + str(e).split('\n')[0][:200]))
        pg.on('console', lambda m: errs.append('console ' + m.text[:200]) if m.type == 'error' else None)
        pg.goto(BASE + '/index.html?test=1', wait_until='load', timeout=90000)
        pg.wait_for_timeout(800)
        pg.evaluate("() => window.postMessage({ ajyalIntro: 'start' }, '*')")
        pg.wait_for_timeout(1200)
        return ctx, pg, errs
    result = {'screens': {}, 'paths': {}, 'errors': []}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None)
        ctx, pg, errs = page(b)
        ids = pg.evaluate("() => [...new Set([...__T.STATE.queue, ...__T.DATA.screens.map(s => s.id), ...Object.keys(__T.DATA.adaptiveBoosters || {})])]")
        result['ids'] = ids
        for sid in ids:
            pg.evaluate(JUMP, sid); pg.wait_for_timeout(1400)
            g = pg.evaluate(GRAB)
            rec = {'fresh': norm(g['card']), 'strip': norm(g['strip']), 'label': g['label']}
            r = pg.evaluate(RIGHT, sid)
            if r and pg.evaluate(TAP, r):
                pg.wait_for_timeout(900)
                rec['answered'] = norm(pg.evaluate(GRAB)['card'])
            result['screens'][sid] = rec
        result['errors'] += errs
        ctx.close()
        # paths
        for name in ('mastered', 'remedial'):
            ctx, pg, errs = page(b)
            info = pg.evaluate("""(name) => { const T = window.__T; const D = T.DATA;
              const mids = D.screens.filter(s => s.isMastery).map(s => s.id);
              let miss = null;
              if (name === 'remedial') { const bank = D.recheckBank || {};
                miss = mids.find(id => { const s = D.screens.find(x => x.id === id); const it = bank[s.objective_id]; return it && (it.kind === 'choose' || Array.isArray(it.options)); }) || mids[0]; }
              mids.forEach(id => { T.STATE.mcq[id] = { attempts: 1, wrongTexts: [], solved: id !== miss, locked: true, fb: null, kind: 'ok' }; });
              return { mids, miss, gate: (D.screens.find(s => s.type === 'mastery_gate')||{}).id, fin: (D.screens.find(s => s.type === 'finale')||{}).id }; }""", name)
            pg.evaluate(JUMP, info['gate']); pg.wait_for_timeout(500)
            pg.click('#checkMasteryBtn'); pg.wait_for_timeout(600)
            steps = {'gate': norm(pg.evaluate(GRAB)['card'])}
            if name == 'remedial':
                q = pg.evaluate('() => __T.STATE.queue')
                rem = [x for x in q if 'remedial' in x][0]; rc = [x for x in q if 'recheck' in x][0]
                pg.evaluate(JUMP, rem); pg.wait_for_timeout(500)
                pg.click('#remedialReadyBtn'); pg.wait_for_timeout(400)
                steps['remedial'] = norm(pg.evaluate(GRAB)['card'])
                pg.evaluate(JUMP, rc); pg.wait_for_timeout(500)
                right = pg.evaluate("""() => { const T = window.__T; const ms = T.STATE.mastery; const D = T.DATA;
                  const items = (T.STATE.recheck && T.STATE.recheck.items) || ms.recheckItems || [];
                  const it = items[0] || (D.screens.find(s => s.type === 'mastery_recheck')||{});
                  const o = (it.options || []).find(o => o.isCorrect); return o ? o.text : null; }""")
                steps['recheck_right'] = right
                if right: pg.evaluate(TAP, right); pg.wait_for_timeout(700)
                # a "Check" button may follow a choice
                for lab in ('Check answer', 'Check my answer', 'Check'):
                    if pg.evaluate(TAP, lab): pg.wait_for_timeout(700); break
                pg.wait_for_timeout(1500)
                steps['recheck'] = norm(pg.evaluate(GRAB)['card'])
            pg.evaluate("() => { window.__REPORT = []; if (window.SCORM) { const r = SCORM.report; SCORM.report = function (x) { window.__REPORT.push(JSON.parse(JSON.stringify(x))); try { return r.apply(this, arguments); } catch (e) { return false; } }; } }")
            pg.evaluate("(fin) => { const T = window.__T; const i = T.STATE.queue.indexOf(fin); T.STATE.cursor = i - 1; T.renderCurrentScreen(); }", info['fin'])
            pg.wait_for_timeout(500)
            pg.evaluate(TAP, 'Continue'); pg.wait_for_timeout(1200)
            steps['finale'] = norm(pg.evaluate(GRAB)['card'])
            steps['report'] = pg.evaluate('() => window.__REPORT')
            steps['status'] = pg.evaluate('() => __T.STATE.mastery.finalStatus')
            steps['info'] = info
            result['paths'][name] = steps
            result['errors'] += [name + ': ' + e for e in errs]
            ctx.close()
        b.close()
    srv.shutdown()
    json.dump(result, open(out_path, 'w'), indent=1)
    print(f'{len(result["screens"])} screens captured; page errors: {len(result["errors"])}')
    for n, s in result['paths'].items():
        print(f'  {n} path: {s["status"]}')
    for e in result['errors'][:15]:
        print('  ', e)


def compare(pa, pb):
    a = json.load(open(pa))
    b = json.load(open(pb))
    bad = 0

    def show(label, u, v):
        u, v = str(u), str(v)
        i = next((i for i in range(min(len(u), len(v))) if u[i] != v[i]), min(len(u), len(v)))
        print(label, '\n   before:', u[max(0, i - 120):i + 160], '\n   after: ', v[max(0, i - 120):i + 160])

    for sid in sorted(set(a['screens']) | set(b['screens'])):
        x, y = a['screens'].get(sid), b['screens'].get(sid)
        if not x or not y:
            print('MISSING', sid, 'before' if not x else 'after')
            bad += 1
            continue
        for k in ('fresh', 'answered', 'strip', 'label'):
            if norm(x.get(k)) != norm(y.get(k)):
                bad += 1
                show(f'DIFF {sid} {k}', norm(x.get(k) or ''), norm(y.get(k) or ''))
    for n in a['paths']:
        for k in a['paths'][n]:
            if norm(a['paths'][n][k]) != norm(b['paths'].get(n, {}).get(k)):
                bad += 1
                show(f'PATH DIFF {n} {k}', norm(a['paths'][n][k]), norm(b['paths'].get(n, {}).get(k)))
    print('differences:', bad)
    return bad


if __name__ == '__main__':
    if len(sys.argv) == 4 and sys.argv[1] == 'capture':
        capture(sys.argv[2], sys.argv[3])
    elif len(sys.argv) == 4 and sys.argv[1] == 'compare':
        sys.exit(1 if compare(sys.argv[2], sys.argv[3]) else 0)
    else:
        print(__doc__)
        sys.exit(2)
