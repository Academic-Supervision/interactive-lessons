/**
 * Guide Spark — the Ajyal lesson guide (one folded aqua sheet).   @version 1.1.0
 * SHARED FILE. Source: .agents/skills/lab-module-skill/assets/guide-spark/guide-spark.js
 * Do not edit the copy inside a lesson: edit the source, then run `python scripts/sync_shared.py`.
 * Design: Figma "Ajyal Guide Spark" v1 · spec ARCHITECTURE.md §4.12 · pedagogy PEDAGOGY.md A7.
 *
 * One form, one job:
 *   resting   — at home, still: the "Hear the guide again" button
 *   speaking  — the guide's voice is playing (the fold deepens with the clip's loudness, AUDIO_ENV)
 *   question  — the guide asks (CCQs, predictions, a line ending in "?")
 *   insight   — "notice this" at a discovery reveal
 *   encourage — after a miss, with the guiding hint (shield)
 *   praise    — spoken / written praise (pinwheel turns once)
 *   mastery   — final screen after mastery only (PEDAGOGY A6)
 *   pointer / dart — what to tap next / the fold sent from home to the pointer (no eyes)
 *
 * API:
 *   attachHome(button)            the spark lives in this button (screen header); call after every render
 *   formFor(clipId, text, ctx)    → form; ctx = { screenType, override } (override comes from lesson data)
 *   hold()                        hide the screen's pointers until the spark sends them (same frame as render)
 *   say({ form, audio, clipId })  the line started playing
 *   done()                        the line ended: send a dart to the first pointer, or rest
 *   interrupt()                   the next guide line follows at once (keep pointers held)
 *   cancel()                      stop now (navigation, another clip, error); pointers shown again
 *   pointerSvg(cls, style) · dartSvg() · formSvg(form) · demoPointer()
 * Without a home button the spark falls back to a perch beside the screen card.
 * Colours come from CSS variables (guide-spark.css): deep aqua on light surfaces, light aqua on dark ones.
 */
(function (global) {
  'use strict';

  const VERSION = '1.1.0';
  // Fallback fills (used when guide-spark.css is missing and in exported SVG files); CSS classes override them.
  const C = { t1: '#c9f6ec', t2: '#8fe9d7', t3: '#4fd6bd', t4: '#1fb497', edge: '#027a60', navy: '#0a1544', gold: '#ffd91a', goldEdge: '#c9a800' };
  const TONE = { [C.t1]: 'gs-f1', [C.t2]: 'gs-f2', [C.t3]: 'gs-f3', [C.t4]: 'gs-f4' };
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PERCH_W = 64;
  const PERCH_H = PERCH_W * 0.8;
  const TIMING = { fold: 0.12, unfold: 0.18, travel: 0.7, glance: 0.2, keep: 0.5, fade: 0.2 };
  const NUDGE = { idleMs: 8000, max: 2 };

  let uidN = 0;
  const uid = () => 'gs' + (++uidN) + '_' + Math.floor(Math.random() * 1e6).toString(36);
  const f2 = (n) => Math.round(n * 100) / 100;
  const pts = (arr) => arr.map((p) => f2(p[0]) + ',' + f2(p[1])).join(' ');
  const gsap = () => global.gsap || null;
  const reduced = () => Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // ---------- geometry (the same numbers as the Figma components) ----------
  function rounded(p, r) {
    const n = p.length;
    const rs = Array.isArray(r) ? r : p.map(() => r);
    const seg = p.map((q, i) => {
      const a = p[(i - 1 + n) % n], b = p[(i + 1) % n];
      const v1 = [a[0] - q[0], a[1] - q[1]], v2 = [b[0] - q[0], b[1] - q[1]];
      const l1 = Math.hypot(v1[0], v1[1]), l2 = Math.hypot(v2[0], v2[1]);
      const rr = Math.min(rs[i], l1 * 0.45, l2 * 0.45);
      return [[q[0] + v1[0] / l1 * rr, q[1] + v1[1] / l1 * rr], q, [q[0] + v2[0] / l2 * rr, q[1] + v2[1] / l2 * rr]];
    });
    let d = 'M' + f2(seg[0][2][0]) + ' ' + f2(seg[0][2][1]);
    for (let k = 1; k <= n; k++) {
      const s = seg[k % n];
      d += 'L' + f2(s[0][0]) + ' ' + f2(s[0][1]) + 'Q' + f2(s[1][0]) + ' ' + f2(s[1][1]) + ' ' + f2(s[2][0]) + ' ' + f2(s[2][1]);
    }
    return d + 'Z';
  }

  function band(c, w) {
    const n = c.length, L = [], R = [];
    const unit = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [dx / l, dy / l]; };
    for (let i = 0; i < n; i++) {
      let m, s = w;
      if (i === 0) { const d = unit(c[0], c[1]); m = [-d[1], d[0]]; }
      else if (i === n - 1) { const d = unit(c[n - 2], c[n - 1]); m = [-d[1], d[0]]; }
      else {
        const d1 = unit(c[i - 1], c[i]), d2 = unit(c[i], c[i + 1]);
        const n1 = [-d1[1], d1[0]], n2 = [-d2[1], d2[0]];
        const mm = [n1[0] + n2[0], n1[1] + n2[1]], l = Math.hypot(mm[0], mm[1]);
        m = [mm[0] / l, mm[1] / l];
        s = w / (m[0] * n1[0] + m[1] * n1[1]);
      }
      L.push([c[i][0] + m[0] * s, c[i][1] + m[1] * s]);
      R.push([c[i][0] - m[0] * s, c[i][1] - m[1] * s]);
    }
    return { L, R };
  }

  // A piece = facets clipped to a rounded outline, with a crisp edge on top.
  function piece(outline, r, facets, cls) {
    const id = uid();
    const d = rounded(outline, r);
    const polys = facets.map((f, i) => `<polygon data-f="${i}" class="${TONE[f[1]] || ''}" points="${pts(f[0])}" fill="${f[1]}"/>`).join('');
    return `<g class="gs-piece ${cls || ''}"><clipPath id="${id}"><path d="${d}"/></clipPath>` +
      `<path class="gs-f3" d="${d}" fill="${C.t3}"/><g clip-path="url(#${id})">${polys}</g>` +
      `<path class="gs-e" d="${d}" fill="none" stroke="${C.edge}" stroke-width="1.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></g>`;
  }

  function eyesOpen(list, w, h) {
    return '<g class="gs-eyes">' + list.map(([x, y]) =>
      `<ellipse cx="${x}" cy="${y}" rx="${f2(w / 2)}" ry="${f2(h / 2)}" fill="${C.navy}"/>` +
      `<circle cx="${f2(x - w * 0.18)}" cy="${f2(y - h * 0.2)}" r="${f2(w * 0.19)}" fill="#fff"/>`).join('') + '</g>';
  }
  function eyesHappy(list, w) {
    return '<g class="gs-eyes">' + list.map(([x, y]) =>
      `<path d="M${f2(x - w / 2)} ${f2(y + 1.1)}Q${x} ${f2(y - 2.6)} ${f2(x + w / 2)} ${f2(y + 1.1)}" fill="none" stroke="${C.navy}" stroke-width="1.7" stroke-linecap="round"/>`).join('') + '</g>';
  }

  const SHEET = { T: [50, 10], R: [80, 40], B: [50, 70], L: [20, 40] };
  function sheetFacets(apexY, speaking) {
    const A = [50, apexY], { T, R, B, L } = SHEET;
    return [[[T, A, L], C.t1], [[T, R, A], C.t2], [[L, A, B], speaking ? C.t3 : C.t2], [[A, R, B], speaking ? C.t4 : C.t3]];
  }

  const QUESTION = (() => {
    const cl = [[36, 27], [49, 12], [65, 22], [53, 40], [53, 52]];
    const { L, R } = band(cl, 6.5);
    const Lt = [C.t3, C.t3, C.t2, C.t2], Rt = [C.t2, C.t1, C.t4, C.t3], fac = [];
    for (let i = 0; i < cl.length - 1; i++) {
      fac.push([[L[i], L[i + 1], cl[i + 1], cl[i]], Lt[i]]);
      fac.push([[cl[i], cl[i + 1], R[i + 1], R[i]], Rt[i]]);
    }
    return { outline: L.concat(R.slice().reverse()), facets: fac };
  })();

  function formBody(form) {
    switch (form) {
      case 'speaking':
      case 'resting': {
        const sp = form === 'speaking';
        const { T, R, B, L } = SHEET;
        const arcs = sp
          ? `<g class="gs-voice"><path class="gs-e" d="M85 33Q89 40 85 47" fill="none" stroke="${C.edge}" stroke-width="1.8" stroke-linecap="round"/>` +
            `<path class="gs-e" d="M90.5 28.5Q96.5 40 90.5 51.5" fill="none" stroke="${C.edge}" stroke-width="1.8" stroke-linecap="round" opacity="0.5"/></g>`
          : '';
        return piece([T, R, B, L], 4, sheetFacets(sp ? 35 : 37, sp), 'gs-sheet') + arcs + eyesOpen([[44, 37], [56, 37]], 5.2, 7.4);
      }
      case 'question':
        return piece(QUESTION.outline, 2.2, QUESTION.facets) +
          piece([[53, 60], [60, 67], [53, 74], [46, 67]], 1.5, [[[[53, 60], [53, 74], [46, 67]], C.t1], [[[53, 60], [60, 67], [53, 74]], C.t3]]) +
          eyesOpen([[54.1, 15.6], [61, 19.9]], 4.6, 6.4);
      case 'insight': {
        const top = [50, 5], rr = [66, 13], bot = [50, 56], ll = [34, 13], k = [50, 22];
        return piece([top, rr, bot, ll], 2.5, [[[ll, top, k], C.t1], [[top, rr, k], C.t2], [[ll, k, bot], C.t2], [[k, rr, bot], C.t3]]) +
          piece([[50, 62], [57, 69], [50, 76], [43, 69]], 1.5, [[[[50, 62], [50, 76], [43, 69]], C.t1], [[[50, 62], [57, 69], [50, 76]], C.t3]]) +
          eyesOpen([[45.5, 28], [54.5, 28]], 5, 7);
      }
      case 'encourage': {
        const P = { t: [50, 6], tr: [76, 14], mr: [74, 30], br: [72, 46], b: [50, 72], bl: [28, 46], ml: [26, 30], tl: [24, 14], k: [50, 34] };
        return piece([P.t, P.tr, P.br, P.b, P.bl, P.tl], 3.5, [[[P.tl, P.t, P.k, P.ml], C.t1], [[P.t, P.tr, P.mr, P.k], C.t2], [[P.ml, P.k, P.b, P.bl], C.t2], [[P.k, P.mr, P.br, P.b], C.t3]]) +
          eyesOpen([[44, 23], [56, 23]], 5, 6.4);
      }
      case 'praise': {
        const Cc = [50, 40];
        const blades = [[[24, 14], [50, 14], C.t1], [[76, 14], [76, 40], C.t2], [[76, 66], [50, 66], C.t4], [[24, 66], [24, 40], C.t3]];
        return '<g class="gs-blades">' + blades.map((b) => piece([Cc, b[0], b[1]], 2.5, [[[Cc, b[0], b[1]], b[2]]])).join('') + '</g>' +
          `<circle class="gs-f1" cx="50" cy="40" r="9.5" fill="${C.t1}"/><circle class="gs-e" cx="50" cy="40" r="9.5" fill="none" stroke="${C.edge}" stroke-width="1.6" vector-effect="non-scaling-stroke"/>` +
          eyesHappy([[46.6, 40], [53.4, 40]], 4);
      }
      case 'mastery': {
        const o = [[50, 4], [58, 32], [86, 40], [58, 48], [50, 76], [42, 48], [14, 40], [42, 32]], Cc = [50, 40];
        const fl = [[18, 14, 7], [83, 17, 5.5], [84, 63, 4.5]].map(([x, y, s]) =>
          `<polygon class="gs-fleck" points="${pts([[x, y - s / 2], [x + s / 2, y], [x, y + s / 2], [x - s / 2, y]])}" fill="${C.gold}" stroke="${C.goldEdge}" stroke-width="0.8"/>`).join('');
        return piece(o, 2.5, [[[o[7], o[0], Cc], C.t1], [[o[0], o[1], Cc], C.t2], [[o[1], o[2], Cc], C.t2], [[Cc, o[2], o[3]], C.t4], [[Cc, o[3], o[4]], C.t4], [[o[5], Cc, o[4]], C.t3], [[o[6], Cc, o[5]], C.t3], [[o[7], Cc, o[6]], C.t1]]) +
          eyesHappy([[46, 40], [54, 40]], 4) + fl;
      }
      default:
        return formBody('resting');
    }
  }

  const POINTER = { o: [[4, 4], [92, 32], [4, 60], [26, 32]], r: [3, 1.2, 3, 2], f: [[[[4, 4], [92, 32], [15, 18]], C.t1], [[[15, 18], [92, 32], [26, 32]], C.t2], [[[26, 32], [92, 32], [15, 46]], C.t4], [[[15, 46], [92, 32], [4, 60]], C.t3]] };
  const DART = { o: [[4, 10], [98, 30], [42, 58], [22, 46], [36, 34]], r: [2.5, 1.2, 2.5, 2, 1], f: [[[[4, 10], [98, 30], [36, 34]], C.t1], [[[36, 34], [98, 30], [22, 46]], C.t2], [[[22, 46], [98, 30], [42, 58]], C.t4]] };

  function pointerSvg(cls, style) {
    return `<svg class="${cls || 'ptr-img'}"${style ? ` style="${style}"` : ''} viewBox="0 0 96 64" aria-hidden="true" focusable="false" xmlns="${SVG_NS}">` +
      piece(POINTER.o, POINTER.r, POINTER.f) + '</svg>';
  }
  function dartSvg() {
    return `<svg viewBox="0 0 104 64" aria-hidden="true" focusable="false" xmlns="${SVG_NS}">` + piece(DART.o, DART.r, DART.f) + '</svg>';
  }
  function formSvg(form) {
    return `<svg class="gs-svg" data-form="${form}" viewBox="0 0 100 80" aria-hidden="true" focusable="false" xmlns="${SVG_NS}">${formBody(form)}</svg>`;
  }

  // Pointer for the tap / drag demos: points up-left; a 42 × 28 px pointer rotated −135° in a 42 × 42 box puts its tip at about (7.4, 7.4).
  function demoPointer() {
    const el = document.createElement('div');
    el.className = 'demo-hand gs-demo';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = pointerSvg('gs-demo-svg', 'transform:rotate(-135deg)');
    return { el, tip: { x: 7.4, y: 7.4 } };
  }

  // ---------- which form for a line ----------
  const FORMS = ['speaking', 'question', 'insight', 'encourage', 'praise', 'mastery', 'resting'];
  function formFor(clipId, text, ctx) {
    const c = ctx || {};
    const id = String(clipId || '');
    const line = String(text || '').trim();
    if (c.override && FORMS.includes(c.override)) return c.override === 'mastery' && c.screenType !== 'finale' ? 'praise' : c.override;
    if (c.screenType === 'finale' && id === 'mast_pass_praise') return 'mastery';
    if (/^hint_/.test(id) || id === 'formula_arrange_demo') return 'encourage';
    if (/praise/.test(id) || id === 'hots_fixed' || /^(great|well done|fantastic|awesome|wonderful|nice|excellent|brilliant|perfect|yes|right|exactly|spot on|smart|correct|good|super|master engineer)\b/i.test(line) || /\bcomplete!/i.test(line)) return 'praise';
    if (/ccq|_q\d*$|^qm_/.test(id) || /\?\s*$/.test(line)) return 'question';
    if (/stage_\d|q_morph|machine_\d/.test(id) || /\b(notice|look closely|watch how|watch out)\b/i.test(line)) return 'insight';
    return 'speaking';
  }

  // ---------- state ----------
  const S = { home: null, perch: null, body: null, form: null, audio: null, clip: null, raf: 0, loud: 0, holding: false, speaking: false, tweens: [], dart: null };
  function track(t) { if (t) S.tweens.push(t); return t; }
  function killTweens() { S.tweens.forEach((t) => { try { t.kill(); } catch (e) {} }); S.tweens = []; }
  const homeLive = () => Boolean(S.home && S.home.isConnected);

  // ---------- home button ----------
  function attachHome(btn) {
    if (!btn) return;
    S.home = btn;
    btn.classList.add('gs-home');
    if (!btn.getAttribute('aria-label')) btn.setAttribute('aria-label', 'Hear the guide again');
    if (!btn.title) btn.title = 'Hear the guide again';
    btn.innerHTML = '<span class="gs-home-art" aria-hidden="true"></span>';
    const art = btn.firstChild;
    const form = S.speaking && S.form ? S.form : 'resting';
    art.innerHTML = formSvg(form);
    btn.classList.toggle('is-speaking', S.speaking);
    if (S.speaking && !S.perch) { S.body = art; S.form = form; }
    startNudgeWatcher();
  }

  // ---------- perch (fallback when a lesson has no home button) ----------
  function rectsOverlap(a, b, pad) {
    return a.left < b.right + pad && a.right > b.left - pad && a.top < b.bottom + pad && a.bottom > b.top - pad;
  }
  function obstacleRects() {
    const card = document.getElementById('screenCard');
    const out = [];
    const take = (el) => {
      if (!el || el.closest('.gs-perch')) return;
      const cs = global.getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) return;
      const r = el.getBoundingClientRect();
      if (r.width >= 2 && r.height >= 2) out.push(r);
    };
    if (card) {
      card.querySelectorAll('button, a, input, select, textarea, [role="button"], img, video, canvas, label, .stage-badge, .cue-pill').forEach(take);
      const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
      let n;
      while ((n = walker.nextNode())) {
        const range = document.createRange();
        range.selectNodeContents(n);
        Array.from(range.getClientRects()).forEach((r) => { if (r.width > 1 && r.height > 1) out.push(r); });
      }
    }
    document.querySelectorAll('.progress-inner > *, .top-bar .hud-group').forEach(take);
    return out;
  }
  function choosePerch() {
    const card = document.getElementById('screenCard');
    const vw = global.innerWidth, vh = global.innerHeight;
    if (!card) return { x: vw - PERCH_W - 16, y: 16, clear: true };
    const r = card.getBoundingClientRect();
    const W = PERCH_W, H = PERCH_H;
    const strip = document.querySelector('.progress-strip');
    const stripBottom = strip ? strip.getBoundingClientRect().bottom : 0;
    const cands = [[r.right + 6, r.top + 10]];
    const gutter = vw - r.right;
    if (gutter >= W + 6) cands.push([r.right + gutter / 2, r.top + H / 2 + 4]);
    if (r.top - stripBottom >= H + 4) cands.push([r.right - W / 2 - 8, (stripBottom + r.top) / 2]);
    cands.push([r.left - 6, r.top + 10]);
    for (let cx = r.right - 40; cx >= r.left + 40; cx -= 12) cands.push([cx, r.top + 6]);
    for (let cx = r.left + 40; cx <= r.right - 40; cx += 12) cands.push([cx, r.bottom - 6]);
    const obs = obstacleRects();
    const box = (c) => {
      const x = Math.max(2, Math.min(vw - W - 2, c[0] - W / 2));
      const y = Math.max(2, Math.min(vh - H - 2, c[1] - H / 2));
      return { left: x, top: y, right: x + W, bottom: y + H, x, y };
    };
    for (const c of cands) { const b = box(c); if (!obs.some((o) => rectsOverlap(b, o, 3))) return { x: b.x, y: b.y, clear: true }; }
    const b = box(cands[0]);
    return { x: b.x, y: b.y, clear: false };
  }
  function ensurePerch() {
    if (S.perch && S.perch.isConnected) return;
    const p = document.createElement('div');
    p.className = 'gs-perch';
    p.setAttribute('aria-hidden', 'true');
    p.innerHTML = '<div class="gs-body"></div>';
    document.body.appendChild(p);
    S.perch = p;
    const pos = choosePerch();
    p.style.transform = `translate(${f2(pos.x)}px, ${f2(pos.y)}px)`;
    p.dataset.clear = pos.clear ? '1' : '0';
  }
  function removePerch() { if (S.perch) S.perch.remove(); S.perch = null; }

  // ---------- forms on the active body (home art or perch) ----------
  function setForm(form, animate) {
    if (!S.body) return;
    const g = gsap();
    const body = S.body;
    const swap = () => {
      body.innerHTML = formSvg(form);
      S.form = form;
      if (form === 'praise' && g && !reduced()) {
        const bl = body.querySelector('.gs-blades');
        if (bl) track(g.fromTo(bl, { rotation: 0 }, { rotation: 360, svgOrigin: '50 40', duration: 0.6, ease: 'power2.inOut' }));
      }
      if (form === 'mastery' && g && !reduced()) {
        track(g.from(body.querySelectorAll('.gs-fleck'), { scale: 0, svgOrigin: '50 40', duration: 0.4, ease: 'back.out(2)', stagger: 0.08 }));
      }
    };
    if (!animate || !g || reduced() || (S.form === form && body.querySelector('.gs-svg'))) { g && g.set(body, { scaleX: 1, opacity: 1 }); swap(); return; }
    track(g.timeline()
      .to(body, { scaleX: 0, duration: TIMING.fold, ease: 'power2.in' })
      .add(swap)
      .to(body, { scaleX: 1, opacity: 1, duration: TIMING.unfold, ease: 'back.out(1.7)' }));
  }
  function markSpeaking(on) {
    S.speaking = on;
    if (homeLive()) S.home.classList.toggle('is-speaking', on);
    if (S.perch) S.perch.classList.toggle('is-speaking', on);
  }

  // ---------- voice flex ----------
  function loudnessAt(clip, t) {
    const env = global.AUDIO_ENV && global.AUDIO_ENV[clip];
    if (!env) return 0.5 + 0.25 * Math.sin(t * 9);
    const hop = global.AUDIO_ENV_HOP || 0.02;
    const i = Math.max(0, Math.min(env.length - 1, Math.floor(t / hop)));
    const v = env.charCodeAt(i) - 48; // dB below full scale: 0 loud … 70 silent
    return Math.max(0, Math.min(1, (44 - v) / 24));
  }
  function stopLoop() { if (S.raf) cancelAnimationFrame(S.raf); S.raf = 0; }
  function startLoop() {
    stopLoop();
    if (reduced()) return;
    const tick = () => {
      S.raf = requestAnimationFrame(tick);
      if (!S.audio) return;
      if (homeLive() && !S.perch && S.body !== S.home.firstChild) S.body = S.home.firstChild; // re-rendered screen
      const svg = S.body && S.body.querySelector('.gs-svg');
      if (!svg) return;
      const target = S.audio.paused ? 0 : loudnessAt(S.clip, S.audio.currentTime || 0);
      S.loud += (target - S.loud) * 0.35;
      if (S.form === 'speaking') {
        const f = sheetFacets(37 - 4 * S.loud, true);
        svg.querySelectorAll('.gs-sheet polygon').forEach((pEl, i) => { if (f[i]) pEl.setAttribute('points', pts(f[i][0])); });
        const v = svg.querySelector('.gs-voice');
        if (v) v.setAttribute('opacity', f2(0.3 + 0.7 * S.loud));
      } else {
        svg.style.transform = `scale(${f2(1 + 0.045 * S.loud)})`;
      }
    };
    S.raf = requestAnimationFrame(tick);
  }

  // ---------- pointers: held, sent, nudged ----------
  const PTR_SEL = '#screenCard .guide-hand, #screenCard .hand-cue';
  function visiblePointers() {
    const vw = global.innerWidth, vh = global.innerHeight;
    return Array.from(document.querySelectorAll(PTR_SEL)).filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.right > 0 && r.bottom > 0 && r.left < vw && r.top < vh;
    });
  }
  function ripple(el) {
    if (!el || reduced()) return;
    const r = el.getBoundingClientRect();
    const d = document.createElement('div');
    d.className = 'gs-ripple';
    d.setAttribute('aria-hidden', 'true');
    d.style.left = f2(r.left + r.width / 2) + 'px';
    d.style.top = f2(r.top + r.height / 2) + 'px';
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 800);
  }
  function hold() {
    if (reduced()) return;
    S.holding = true;
    document.body.classList.add('gs-holding');
  }
  function release(arrive) {
    if (!S.holding) return;
    S.holding = false;
    const held = Array.from(document.querySelectorAll(PTR_SEL));
    document.body.classList.remove('gs-holding');
    if (arrive) {
      held.forEach((el) => { el.classList.remove('gs-arrive', 'gs-nudge'); void el.offsetWidth; el.classList.add('gs-arrive'); });
      ripple(visiblePointers()[0]);
    }
    noteActivity();
  }

  let lastActivity = Date.now(), lastNudge = 0, nudges = 0, nudgeScreen = null, nudgeTimer = 0;
  function noteActivity() { lastActivity = Date.now(); }
  function startNudgeWatcher() {
    if (nudgeTimer) return;
    document.addEventListener('pointerdown', noteActivity, true);
    document.addEventListener('keydown', noteActivity, true);
    nudgeTimer = global.setInterval(() => {
      const card = document.getElementById('screenCard');
      const sid = card ? card.dataset.screenId : null;
      if (sid !== nudgeScreen) { nudgeScreen = sid; nudges = 0; noteActivity(); return; }
      if (reduced() || S.holding || S.speaking || S.dart || nudges >= NUDGE.max) return;
      if (Date.now() - Math.max(lastActivity, lastNudge) < NUDGE.idleMs) return;
      const ptrs = visiblePointers();
      if (!ptrs.length) return;
      ptrs.forEach((el) => { el.classList.remove('gs-arrive', 'gs-nudge'); void el.offsetWidth; el.classList.add('gs-nudge'); });
      ripple(ptrs[0]);
      nudges += 1;
      lastNudge = Date.now();
    }, 1000);
  }

  function sendDart(target) {
    const g = gsap();
    const from = (homeLive() && !S.perch ? S.home : S.perch).getBoundingClientRect();
    const tr = target.getBoundingClientRect();
    const P0 = [from.left + from.width / 2, from.top + from.height / 2];
    const P2 = [tr.left + tr.width / 2, tr.top + tr.height / 2];
    const dx = P2[0] - P0[0], dy = P2[1] - P0[1];
    const P1 = [(P0[0] + P2[0]) / 2 + dy * 0.22, (P0[1] + P2[1]) / 2 - dx * 0.22];
    const dart = document.createElement('div');
    dart.className = 'gs-dart';
    dart.setAttribute('aria-hidden', 'true');
    dart.innerHTML = dartSvg();
    dart.style.opacity = '0';
    document.body.appendChild(dart);
    S.dart = dart;
    const W = 46, H = W * 64 / 104;
    const at = (t) => {
      const u = 1 - t;
      const x = u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0];
      const y = u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1];
      const tx = 2 * u * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]);
      const ty = 2 * u * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]);
      dart.style.transform = `translate(${f2(x - W / 2)}px, ${f2(y - H / 2)}px) rotate(${f2(Math.atan2(ty, tx) * 180 / Math.PI)}deg)`;
    };
    at(0);
    const eyes = S.body && S.body.querySelector('.gs-eyes');
    const len = Math.hypot(dx, dy) || 1;
    const prog = { t: 0 };
    const fromPerch = Boolean(S.perch);
    const tl = g.timeline({
      onComplete: () => {
        if (S.dart) S.dart.remove();
        S.dart = null;
        release(true);
        if (fromPerch) removePerch();
      }
    });
    if (eyes) tl.to(eyes, { x: f2(2.6 * dx / len), y: f2(2.6 * dy / len), duration: TIMING.glance, ease: 'power2.out' });
    if (fromPerch) tl.to(S.body, { scaleX: 0, opacity: 0, duration: TIMING.fold, ease: 'power2.in' });
    else tl.add(() => setForm('resting', true)); // home stays: the spark folds a dart off itself and rests
    tl.set(dart, { opacity: 1 });
    tl.to(prog, { t: 1, duration: TIMING.travel, ease: 'power2.inOut', onUpdate: () => at(prog.t) });
    tl.to(dart, { opacity: 0, duration: 0.08, ease: 'none' });
    track(tl);
  }

  // ---------- public ----------
  function say(o) {
    killTweens();
    stopLoop();
    if (S.dart) { S.dart.remove(); S.dart = null; }
    S.audio = o && o.audio ? o.audio : null;
    S.clip = o && o.clipId ? o.clipId : null;
    S.loud = 0;
    const form = (o && o.form) || 'speaking';
    const g = gsap();
    if (homeLive()) {
      removePerch();
      S.body = S.home.firstChild;
      markSpeaking(true);
      setForm(form, true);
    } else {
      const fresh = !(S.perch && S.perch.isConnected);
      ensurePerch();
      S.body = S.perch.firstChild;
      markSpeaking(true);
      if (fresh) {
        setForm(form, false);
        if (g && !reduced()) track(g.fromTo(S.body, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: TIMING.unfold + 0.04, ease: 'back.out(1.7)' }));
      } else setForm(form, true);
    }
    startLoop();
  }

  function rest(keep) {
    const g = gsap();
    if (S.perch) {
      if (!g) { removePerch(); return; }
      const tl = g.timeline({ delay: keep, onComplete: removePerch });
      if (reduced()) tl.to(S.perch, { opacity: 0, duration: TIMING.fade, ease: 'none' });
      else tl.to(S.body, { scaleX: 0, opacity: 0, duration: TIMING.fold + 0.04, ease: 'power2.in' });
      track(tl);
      return;
    }
    if (!homeLive()) return;
    if (!g || keep <= 0) { setForm('resting', false); return; }
    track(g.delayedCall(keep, () => setForm('resting', true)));
  }

  function done() {
    stopLoop();
    markSpeaking(false);
    S.audio = null;
    const target = S.holding ? visiblePointers()[0] : null;
    if (target && gsap() && !reduced() && (homeLive() || S.perch)) { killTweens(); sendDart(target); return; }
    release(false);
    rest(S.form === 'praise' || S.form === 'mastery' ? 1.1 : TIMING.keep);
  }

  function interrupt() {
    stopLoop();
    killTweens();
    if (S.dart) { S.dart.remove(); S.dart = null; }
  }

  function cancel() {
    stopLoop();
    killTweens();
    if (S.dart) { S.dart.remove(); S.dart = null; }
    release(false);
    markSpeaking(false);
    removePerch();
    S.audio = null; S.clip = null;
    if (homeLive()) { S.body = S.home.firstChild; setForm('resting', false); }
  }

  global.addEventListener('resize', () => {
    if (S.perch && !S.dart) { const pos = choosePerch(); S.perch.style.transform = `translate(${f2(pos.x)}px, ${f2(pos.y)}px)`; }
  });

  global.GuideSpark = { VERSION, attachHome, formFor, pointerSvg, dartSvg, demoPointer, formSvg, hold, say, done, interrupt, cancel, _state: S };
})(window);
