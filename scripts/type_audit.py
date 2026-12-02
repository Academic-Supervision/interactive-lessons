"""Type-floor audit (PEDAGOGY A9). Opens every lesson screen at 1366x768 and 1024x768 and reports
text below the floor: English ≥24px (≥22 at 1024), prompts/labels/feedback ≥18px, meta ≥14px.
Usage: python type_audit.py <lesson res folder>  (needs: pip install playwright; playwright install chromium)"""
import asyncio, sys, json, threading, http.server, functools, socketserver, os
from playwright.async_api import async_playwright
ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
PORT = 8811
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
socketserver.ThreadingTCPServer.allow_reuse_address = True
srv = socketserver.ThreadingTCPServer(('127.0.0.1', PORT), functools.partial(Q, directory=ROOT)); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
META = ('.stage-badge,.guide-pill-btn,.mcq-live-pill,.qm-tab,.video-tab-btn,.mini-step-btn,.hud-btn,.ss-label,.cc-context-tag,'
        '.hotspot-pin,.situation-float-speaker,.sign-hotspot,.fslot-block small,.fmodel-tag,.hots-active-tag,.audio-btn,.sp-privacy,'
        '.mission-save-note,.tile-zone-label,.btn,.slide-no,.hots-step-no,.sz-play,.cc-play,.drag-ghost,.demo-ghost-tile,.mmap,.tun-col-label .guide-hand,.tile-bank-hdr,.vt-meta,.machine-media-tag,.rs-tag,.sp-btn,.v3lab-tag,.v3lab-card-badge,.v3lab-peek-timer,.v3lab-listen-btn,.v3lab-peek-close')
LABEL = ('.cue-pill,.hots-step-title,.fac-col-title,.tun-col-label,.tun-round,.fslot-ph,.sz-head,.ss-empty,.qm-caption,.build-placeholder,'
         '.feedback-box,.cc-note,.fac-board-title,.tile-slot-pill,.tile-placeholder,.sp-check-q,.finale-message,.create-cards .opt-btn,'
         '.type-base-arrow,.bucket-box span,.q-clue-label,.screen-title,.cc-question,.ss-caption,.formula-pick-btn,.sp-hint,.ss-tag,'
         '.mast-intro,.label-sm,.fac-done,.cc-wrap h2,.sp-label,.mission-card,.finale-wrap,.recap-list,.wb-invite,.fslot-block,.mission-recap,.context-banner,.mastery-gate-card,.recheck-topic,.rs-title,.rs-detail,.v3lab-prompt,.v3lab-hint-idle,.v3lab-frame-label,.v3lab-tray-title,.v3lab-peek-title')
JS = r"""([META, LABEL, en, lab, meta]) => {
  const c = document.getElementById('screenCard'); const out = [];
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
  }
  return { id: window.__T.STATE.queue[window.__T.STATE.cursor], bad: out, overflow: document.documentElement.scrollHeight > innerHeight + 1 };
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox'])
        total = 0
        for W, en in ((1366, 24), (1024, 22)):
            pg = await (await b.new_context(viewport={'width': W, 'height': 768})).new_page()
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(800)
            await pg.evaluate("window.postMessage({ajyalIntro:'start'},'*')"); await pg.wait_for_timeout(500)
            ids = await pg.evaluate("[...new Set([...__T.STATE.queue, ...__T.DATA.screens.map(s=>s.id), ...Object.keys(__T.DATA.adaptiveBoosters||{})])]")
            for sid in ids:
                await pg.evaluate("(id)=>{const T=__T; if(!T.STATE.queue.includes(id)) T.STATE.queue.push(id); T.STATE.cursor=T.STATE.queue.indexOf(id); T.renderCurrentScreen();}", sid)
                await pg.wait_for_timeout(450)
                r = await pg.evaluate(JS, [META, LABEL, en, 18, 14])
                if r['bad'] or r['overflow']:
                    total += len(r['bad']) + (1 if r['overflow'] else 0)
                    print(W, r['id'], 'OVERFLOW' if r['overflow'] else '', json.dumps(r['bad'], ensure_ascii=False)[:600])
        print('problems:', total)
        await b.close()
asyncio.run(main())
