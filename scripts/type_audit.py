"""Type-floor audit (PEDAGOGY A4). Opens every lesson screen at 1366x768 and 1024x768 and reports
text below the floor: English ≥24px (≥22 at 1024), prompts/labels/feedback ≥18px, meta ≥14px.
With --a11y it also checks reading comfort (ARCHITECTURE §4.13): blocks of two or more lines need a line height
of at least 1.4 and no more than 75 characters a line, and at 200 % zoom (a 683 x 384 window) no screen may
scroll sideways. Reading-comfort findings are counted separately as warnings.
Usage: python type_audit.py <lesson res folder> [--a11y]  (needs: pip install playwright; playwright install chromium)
The lesson must expose window.__T (lessons do behind ?test=1; scripts/lesson_check.py adds it to a copy otherwise)."""
import asyncio, sys, json, os
from playwright.async_api import async_playwright
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
A11Y = '--a11y' in sys.argv
ROOT = os.path.abspath(ARGS[0] if ARGS else '.')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audit_server import serve  # noqa: E402  free port, quiet server
srv, BASE = serve(ROOT)
META = ('.stage-badge,.guide-pill-btn,.mcq-live-pill,.qm-tab,.video-tab-btn,.mini-step-btn,.hud-btn,.ss-label,.cc-context-tag,'
        '.hotspot-pin,.situation-float-speaker,.sign-hotspot,.fslot-block small,.fmodel-tag,.hots-active-tag,.audio-btn,.sp-privacy,.le-speak-privacy,'
        '.mission-save-note,.tile-zone-label,.btn,.slide-no,.hots-step-no,.sz-play,.cc-play,.drag-ghost,.demo-ghost-tile,.mmap,.tun-col-label .guide-hand,.tile-bank-hdr,.vt-meta,.machine-media-tag,.rs-tag,.sp-btn,'
        # controls and tags of shared components and older lessons (tabs, toggles, pins, step dots, kickers)
        '.ar-tab,.ar-ctrl-btn,.ar-pb-badge,.ar-stage-pill,.ar-tip,.ar-next-btn,.sb3-top-btn,.sb3-orbit-hint,.sb3-mlbl,.sb3-reset-btn,.sb3-run-btn,'
        '.sb3-slot-step,.sb3-slot-val,.sb3-pin,.mpf-s-back-link,.mpf-s-replay-btn,.seq-dot,.m-block,.norway-badge,.blueprint-kicker')
LABEL = ('.cue-pill,.task-line,.hots-step-title,.fac-col-title,.tun-col-label,.tun-round,.fslot-ph,.sz-head,.ss-empty,.qm-caption,.build-placeholder,.le-build-placeholder,.le-type-scaffold,.le-concept-note,.le-speak-tip,.le-speak-q,.le-video-meta,.le-video-cp-label,.le-video-done,.le-game-status,'
         '.feedback-box,.qa-tray-placeholder,.cc-note,.fac-board-title,.tile-slot-pill,.tile-placeholder,.sp-check-q,.finale-message,.create-cards .opt-btn,'
         '.type-base-arrow,.bucket-box span,.q-clue-label,.screen-title,.cc-question,.ss-caption,.formula-pick-btn,.sp-hint,.ss-tag,'
         '.mast-intro,.label-sm,.fac-done,.cc-wrap h2,.sp-label,.mission-card,.finale-wrap,.recap-list,.wb-invite,.fslot-block,.mission-recap,.context-banner,.mastery-gate-card,.recheck-topic,.rs-title,.rs-detail,'
         # questions, panel labels, captions and goal lines of shared components and older lessons
         '.ar-q-text,.mpf-s-clue,.mpf-s-ccq-q,.s3-frame-q,.s3-panel-label,.scan-sentence-row,.sb3-goal-pill,.sb3-obs-box,.blueprint-fact-cap,.s3-quad-head,'
         '.pa-para-head,.pa-col-title,.pa-slot-num,.rp-paper-label,.rp-step-head,.ww-step-btn,.ww-plan-col h4,.ww-plan-empty,.ww-plan-task,.ww-btn,.ww-headline-chip,.ww-starter-btn,.ww-audience-bar,.finale-can-do-list,.remedial-step-item,.blueprint-preview-chips,.diag-slot-btn')
JS = r"""([META, LABEL, en, lab, meta]) => {
  const c = document.getElementById('screenCard'); const out = []; const comfort = [];
  const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); let n; const seen = new Set();
  while ((n = w.nextNode())) {
    const t = n.textContent.trim(); if (!t || !/[A-Za-z]/.test(t)) continue;
    const el = n.parentElement; if (seen.has(el)) continue; seen.add(el);
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    if (r.width < 2 || cs.visibility === 'hidden' || el.closest('[hidden]')) continue;
    let o = el, op = 1; while (o && o !== c) { op *= +getComputedStyle(o).opacity; o = o.parentElement; } if (op < 0.05) continue;
    const fs = parseFloat(cs.fontSize);
    const kind = el.closest(META) ? 'meta' : el.closest(LABEL) ? 'label' : 'en';
    const min = kind === 'meta' ? meta : kind === 'label' ? lab : en;
    if (fs + 0.5 < min) out.push([kind, Math.round(fs), t.slice(0, 40), (el.className && el.className.toString().slice(0, 30)) || el.parentElement.className.toString().slice(0, 30)]);
    const full = el.textContent.trim();
    const lhRaw = parseFloat(cs.lineHeight), lh = isNaN(lhRaw) ? fs * 1.2 : lhRaw;
    const lines = Math.round(r.height / lh);
    if (lines >= 2 && full.length >= 60) {
      if (lh / fs < 1.38) comfort.push(['line-height ' + (lh / fs).toFixed(2), t.slice(0, 40)]);
      const perLine = full.length / lines;
      if (perLine > 75) comfort.push(['measure ' + Math.round(perLine) + ' ch', t.slice(0, 40)]);
    }
  }
  return { id: window.__T.STATE.queue[window.__T.STATE.cursor], bad: out, comfort,
           overflow: document.documentElement.scrollHeight > innerHeight + 1,
           sideways: document.documentElement.scrollWidth > innerWidth + 1 };
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox'])
        total = 0; warn = 0
        runs = [(1366, 768, 24), (1024, 768, 22)] + ([(683, 384, 22)] if A11Y else [])
        for W, H, en in runs:
            zoom = W == 683
            pg = await (await b.new_context(viewport={'width': W, 'height': H})).new_page()
            await pg.goto(f'{BASE}/index.html?test=1', wait_until='domcontentloaded', timeout=90000)
            await pg.wait_for_function('() => window.__T && window.__T.DATA', timeout=90000); await pg.wait_for_timeout(800)
            await pg.evaluate("window.postMessage({ajyalIntro:'start'},'*')"); await pg.wait_for_timeout(500)
            ids = await pg.evaluate("[...new Set([...__T.STATE.queue, ...__T.DATA.screens.map(s=>s.id), ...Object.keys(__T.DATA.adaptiveBoosters||{})])]")
            for sid in ids:
                await pg.evaluate("(id)=>{const T=__T; if(!T.STATE.queue.includes(id)) T.STATE.queue.push(id); T.STATE.cursor=T.STATE.queue.indexOf(id); T.renderCurrentScreen();}", sid)
                await pg.wait_for_timeout(450)
                r = await pg.evaluate(JS, [META, LABEL, en, 18, 14])
                if zoom:
                    if r['sideways']:
                        warn += 1; print('ZOOM200', r['id'], 'scrolls sideways at 200 % zoom')
                    continue
                if A11Y and r['comfort'] and W == 1366:
                    warn += len(r['comfort']); print('COMFORT', r['id'], json.dumps(r['comfort'], ensure_ascii=False)[:400])
                if r['bad'] or r['overflow']:
                    total += len(r['bad']) + (1 if r['overflow'] else 0)
                    print(W, r['id'], 'OVERFLOW' if r['overflow'] else '', json.dumps(r['bad'], ensure_ascii=False)[:600])
        print('problems:', total)
        if A11Y: print('reading-comfort warnings:', warn)
        await b.close()
asyncio.run(main())
