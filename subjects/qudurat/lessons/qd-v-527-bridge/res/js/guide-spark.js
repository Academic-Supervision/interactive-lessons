/**
 * Guide Spark — "The Luminous Sprite" (Ajyal Al-Mawaheb lesson companion). @version 2.0.0
 * SHARED FILE. Source: .agents/skills/lab-module-skill/assets/guide-spark/guide-spark.js
 * Do not edit the copy inside a lesson: edit the source, then run `python scripts/sync_shared.py`.
 * Design: The Luminous Sprite 10-State Design Kit (1:1 BAYAN leaf silhouette) · ARCHITECTURE.md §4.12 · PEDAGOGY.md A7.
 *
 * Rig states & GuideSpark forms:
 *   resting   (02_idle)         — floating gently at home, blinking every 3.2–5.4s ("Hear the guide again")
 *   parked    (01_parked)       — calm reading mode, sleep eyes, leaves folded gently in front
 *   speaking  (07_listening)    — guide voice playing; wide attentive eyes + audio-reactive leaf flutter (AUDIO_ENV)
 *   question  (04_thinking)     — guide asks (CCQs, predictions, "?"); tilted -8°, golden spark accent
 *   insight   (08_insight)      — "notice this" at a discovery reveal; elevated, overhead golden spark accent
 *   encourage (06_gentle_nudge) — after a miss, with the guiding hint; empathetic tilt +11°, gentle nudge eyes
 *   praise    (10_welcome)      — spoken / written praise; happy arc eyes, waving gold leaf
 *   mastery   (05_mastery)      — final screen after mastery only (PEDAGOGY A6); high float, celebratory leaves + sparkles
 *   directing (03_directing)    — brief directional glance when sending a dart toward the next target
 *   loading   (09_loading)      — three pulsing turquoise visor dots
 *   pointer / dart              — turquoise + gold BAYAN dual-leaf pointer & flying dart
 *
 * API (100% compatible with v1.x):
 *   attachHome(button)            mounts the Sprite in the screen-header replay button; call after every render
 *   formFor(clipId, text, ctx)    → form; ctx = { screenType, override }
 *   hold()                        hide the screen's pointers until the Sprite sends them (same frame as render)
 *   say({ form, audio, clipId })  the guide line started playing
 *   done()                        the line ended: glance & send a dart to the first pointer, or settle to idle
 *   interrupt()                   the next guide line follows at once (keep pointers held)
 *   cancel()                      stop now (navigation, another clip, error); pointers shown again
 *   react(form, durationMs)       brief non-audio micro-reaction (e.g., 'praise' or 'encourage') when idle
 *   pointerSvg(cls, style) · dartSvg() · formSvg(form) · demoPointer()
 */
(function (global) {
  'use strict';

  const VERSION = '2.0.0';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PERCH_W = 64;
  const PERCH_H = 52;
  const TIMING = {
    morph: 0.26,
    leafLag: 0.06,      // +60ms leaf follow-through lag from luminous_sprite_rig_spec.json
    travel: 0.62,
    glance: 0.16,
    keep: 0.55,
    fade: 0.18
  };
  const NUDGE = { idleMs: 8000, max: 2 };
  const BLINK_MIN = 3200;
  const BLINK_MAX = 5400;

  // Exact 1:1 traced BAYAN leaf silhouette from The_Luminous_Sprite_Full_Design_Kit
  const LEAF_PATH = 'M -37.4,-100.0 L -39.0,-87.9 L -39.0,-75.3 L -39.0,-62.6 L -36.3,-50.0 L -31.9,-37.9 L -24.7,-25.3 L -14.8,-12.6 L -0.5,0.0 L 0.5,0.0 L 0.5,-12.6 L -1.1,-25.3 L -3.8,-37.9 L -7.1,-50.0 L -12.1,-62.6 L -18.1,-75.3 L -25.8,-87.9 L -35.2,-100.0 Z';
  const BODY_PATH = 'M 0,-74 C 46,-74 62,-32 54,18 C 46,66 20,96 0,96 C -20,96 -46,66 -54,18 C -62,-32 -46,-74 0,-74 Z';
  const VISOR_PATH = 'M 0,-54 C 33,-54 44,-34 42,-8 C 40,12 24,18 0,18 C -24,18 -40,12 -42,-8 C -44,-34 -33,-54 0,-54 Z';
  const VISOR_SPECULAR = 'M -28,-38 C -12,-48 12,-48 28,-38 C 14,-42 -14,-42 -28,-38 Z';

  // Exact 10-state rig table from luminous_sprite_rig_spec.json, keyed by GuideSpark form names
  const RIG = {
    parked:    { tx: 200, ty: 214, rot: 0,   l: [-44, 72, -16, 0.88],  r: [44, 72, 16, 0.88],   eyes: 'sleep',   edx: 0,  edy: 0,  sh: 1.08, front: true,  spark: null },
    resting:   { tx: 200, ty: 198, rot: 0,   l: [-56, 26, -34, 0.92],  r: [56, 26, 34, 0.92],   eyes: 'normal',  edx: 0,  edy: 0,  sh: 0.95, front: false, spark: null },
    directing: { tx: 196, ty: 196, rot: 14,  l: [-48, 36, -68, 0.88],  r: [54, 18, 72, 0.95],   eyes: 'normal',  edx: 10, edy: 0,  sh: 0.94, front: true,  spark: null },
    question:  { tx: 200, ty: 194, rot: -8,  l: [-52, 54, -142, 0.9],  r: [56, 24, 58, 0.9],    eyes: 'normal',  edx: 5,  edy: -5, sh: 0.92, front: false, spark: [48, -64] },
    mastery:   { tx: 200, ty: 172, rot: 0,   l: [-58, 12, -24, 1.05],  r: [58, 12, 24, 1.05],   eyes: 'happy',   edx: 0,  edy: 0,  sh: 0.78, front: false, spark: [0, -96], sparkles: true },
    encourage: { tx: 200, ty: 202, rot: 11,  l: [-54, 48, -120, 0.88], r: [54, 48, 120, 0.88],  eyes: 'nudge',   edx: 2,  edy: 2,  sh: 0.98, front: false, spark: null },
    speaking:  { tx: 200, ty: 194, rot: -4,  l: [-54, 10, -14, 0.94],  r: [54, 10, 14, 0.94],   eyes: 'wide',    edx: 0,  edy: -2, sh: 0.92, front: false, spark: null },
    insight:   { tx: 200, ty: 178, rot: 0,   l: [-56, 14, -18, 0.98],  r: [56, 14, 18, 0.98],   eyes: 'wide',    edx: 0,  edy: -3, sh: 0.82, front: false, spark: [0, -96] },
    loading:   { tx: 200, ty: 196, rot: 0,   l: [-60, 22, -46, 0.9],   r: [60, 22, 46, 0.9],    eyes: 'loading', edx: 0,  edy: 0,  sh: 0.94, front: false, spark: null },
    praise:    { tx: 200, ty: 188, rot: -6,  l: [-54, 34, -42, 0.92],  r: [56, -4, 18, 1.0],    eyes: 'happy',   edx: 0,  edy: 0,  sh: 0.88, front: false, spark: null }
  };

  let uidN = 0;
  const uid = () => 'ls' + (++uidN) + '_' + Math.floor(Math.random() * 1e6).toString(36);
  const f2 = (n) => Math.round(n * 100) / 100;
  const gsap = () => global.gsap || null;
  const reduced = () => Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const isTeen = () => document.documentElement.dataset.ageGroup === 'teen';

  function eyesMarkup(kind) {
    switch (kind) {
      case 'sleep':
        return '<path d="M -28,2 Q -18,11 -8,2" fill="none" stroke="var(--ls-glow, #5EF2DF)" stroke-width="4.5" stroke-linecap="round"/>' +
          '<path d="M 8,2 Q 18,11 28,2" fill="none" stroke="var(--ls-glow, #5EF2DF)" stroke-width="4.5" stroke-linecap="round"/>';
      case 'happy':
        return '<path d="M -28,5 Q -18,-8 -8,5" fill="none" stroke="var(--ls-glow, #5EF2DF)" stroke-width="4.8" stroke-linecap="round"/>' +
          '<path d="M 8,5 Q 18,-8 28,5" fill="none" stroke="var(--ls-glow, #5EF2DF)" stroke-width="4.8" stroke-linecap="round"/>';
      case 'nudge':
        return '<ellipse cx="-18" cy="1" rx="8.5" ry="7" transform="rotate(-10 -18 1)" fill="var(--ls-glow, #5EF2DF)"/>' +
          '<ellipse cx="18" cy="1" rx="8.5" ry="7" transform="rotate(10 18 1)" fill="var(--ls-glow, #5EF2DF)"/>';
      case 'wide':
        return '<ellipse cx="-18" cy="0" rx="9" ry="11.5" fill="var(--ls-glow, #5EF2DF)"/>' +
          '<ellipse cx="18" cy="0" rx="9" ry="11.5" fill="var(--ls-glow, #5EF2DF)"/>';
      case 'loading':
        return '<circle class="ls-dot ls-dot-1" cx="-22" cy="1" r="5" fill="var(--ls-glow, #5EF2DF)" opacity="0.5"/>' +
          '<circle class="ls-dot ls-dot-2" cx="0" cy="1" r="6" fill="var(--ls-glow, #5EF2DF)"/>' +
          '<circle class="ls-dot ls-dot-3" cx="22" cy="1" r="5" fill="var(--ls-glow, #5EF2DF)" opacity="0.5"/>';
      case 'normal':
      default:
        return '<ellipse cx="-18" cy="0" rx="8" ry="9.5" fill="var(--ls-glow, #5EF2DF)"/>' +
          '<ellipse cx="18" cy="0" rx="8" ry="9.5" fill="var(--ls-glow, #5EF2DF)"/>';
    }
  }

  function formSvg(form) {
    const key = RIG[form] ? form : 'resting';
    const st = RIG[key];
    const id = uid();
    const lLeaf = `<g class="ls-leaf ls-leaf-l" transform="translate(${st.l[0]},${st.l[1]}) rotate(${st.l[2]}) scale(${st.l[3]})">` +
      `<path d="${LEAF_PATH}" fill="var(--ls-turquoise, #40B4B4)"/></g>`;
    const rLeaf = `<g class="ls-leaf ls-leaf-r" transform="translate(${st.r[0]},${st.r[1]}) rotate(${st.r[2]}) scale(${-st.r[3]},${st.r[3]})">` +
      `<path d="${LEAF_PATH}" fill="var(--ls-gold, #D4B46C)"/></g>`;
    const body = `<g class="ls-body-ceramic"><path d="${BODY_PATH}" fill="url(#${id}_cer)" stroke="#DCE2EA" stroke-width="1.5"/></g>` +
      `<g class="ls-visor"><path d="${VISOR_PATH}" fill="url(#${id}_vis)"/>` +
      `<path d="${VISOR_SPECULAR}" fill="#FFFFFF" opacity="0.22"/></g>` +
      `<g class="gs-eyes ls-eyes" transform="translate(${st.edx},${-18 + st.edy})" filter="url(#${id}_glow)">` +
      `<g class="ls-eyes-blink">${eyesMarkup(st.eyes)}</g></g>`;
    const spark = st.spark
      ? `<g class="ls-spark" transform="translate(${st.spark[0]},${st.spark[1]})">` +
        `<circle class="ls-spark-halo" r="14" fill="var(--ls-gold-glow, #F5D076)" opacity="0.38"/>` +
        `<circle class="ls-spark-core" r="6.5" fill="var(--ls-gold, #D4B46C)"/></g>`
      : '';
    const flecks = st.sparkles
      ? `<g class="ls-flecks">` +
        `<polygon class="gs-fleck" points="-78,-62 -72,-56 -78,-50 -84,-56" fill="#F5D076" stroke="#D4B46C" stroke-width="1.2"/>` +
        `<polygon class="gs-fleck" points="78,-54 83,-49 78,-44 73,-49" fill="#5EF2DF" stroke="#40B4B4" stroke-width="1.2"/>` +
        `<polygon class="gs-fleck" points="64,34 69,39 64,44 59,39" fill="#F5D076" stroke="#D4B46C" stroke-width="1.2"/>` +
        `</g>`
      : '';
    const layers = st.front ? (body + lLeaf + rLeaf) : (lLeaf + rLeaf + body);

    // Tight crop viewBox (65 55 270 290) gives the Sprite crisp legibility inside 64x52 home button
    return `<svg class="gs-svg ls-svg" data-form="${key}" viewBox="65 55 270 290" aria-hidden="true" focusable="false" xmlns="${SVG_NS}">` +
      `<defs>` +
        `<radialGradient id="${id}_cer" cx="38%" cy="28%" r="70%">` +
          `<stop offset="0%" stop-color="#FFFFFF"/><stop offset="62%" stop-color="#F1F3F6"/><stop offset="100%" stop-color="#D7DDE6"/>` +
        `</radialGradient>` +
        `<linearGradient id="${id}_vis" x1="0%" y1="0%" x2="0%" y2="100%">` +
          `<stop offset="0%" stop-color="#204D84"/><stop offset="48%" stop-color="#14355E"/><stop offset="100%" stop-color="#0B203B"/>` +
        `</linearGradient>` +
        `<filter id="${id}_glow" x="-40%" y="-40%" width="180%" height="180%">` +
          `<feGaussianBlur stdDeviation="3.2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>` +
        `</filter>` +
        `<radialGradient id="${id}_flr" cx="50%" cy="50%" r="50%">` +
          `<stop offset="0%" stop-color="#184478" stop-opacity="0.22"/><stop offset="100%" stop-color="#184478" stop-opacity="0"/>` +
        `</radialGradient>` +
      `</defs>` +
      `<g class="ls-ground-shadow" transform="translate(200,328) scale(${st.sh},1)">` +
        `<ellipse cx="0" cy="0" rx="58" ry="9" fill="url(#${id}_flr)"/>` +
      `</g>` +
      `<g class="ls-rig" transform="translate(${st.tx},${st.ty}) rotate(${st.rot})">` +
        layers + spark + flecks +
      `</g></svg>`;
  }

  // Luminous Sprite dual-leaf pointer (turquoise + gold BAYAN wings, high-contrast navy rim)
  function pointerSvg(cls, style) {
    return `<svg class="${cls || 'ptr-img'}"${style ? ` style="${style}"` : ''} viewBox="0 0 96 64" aria-hidden="true" focusable="false" xmlns="${SVG_NS}">` +
      `<path d="M 8,8 Q 48,14 90,32 L 28,32 Z" fill="var(--ls-turquoise, #40B4B4)" stroke="var(--ls-navy-deep, #0D2747)" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<path d="M 8,56 Q 48,50 90,32 L 28,32 Z" fill="var(--ls-gold, #D4B46C)" stroke="var(--ls-navy-deep, #0D2747)" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<circle cx="28" cy="32" r="5" fill="var(--ls-glow, #5EF2DF)" stroke="var(--ls-navy-deep, #0D2747)" stroke-width="1.8"/>` +
    `</svg>`;
  }

  // Luminous Sprite flying dart (streamlined turquoise & gold chevron dart)
  function dartSvg() {
    return `<svg viewBox="0 0 104 64" aria-hidden="true" focusable="false" xmlns="${SVG_NS}">` +
      `<path d="M 6,12 Q 52,18 98,32 L 36,34 Z" fill="var(--ls-turquoise, #40B4B4)" stroke="var(--ls-navy-deep, #0D2747)" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M 22,52 Q 58,46 98,32 L 36,34 Z" fill="var(--ls-gold, #D4B46C)" stroke="var(--ls-navy-deep, #0D2747)" stroke-width="2" stroke-linejoin="round"/>` +
      `<circle cx="44" cy="33" r="4" fill="var(--ls-glow, #5EF2DF)"/>` +
    `</svg>`;
  }

  // Pointer for tap / drag demos: points up-left; tip at (7.4, 7.4) in 42x42 box (preserves v1 geometry)
  function demoPointer() {
    const el = document.createElement('div');
    el.className = 'demo-hand gs-demo';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = pointerSvg('gs-demo-svg', 'transform:rotate(-135deg)');
    return { el, tip: { x: 7.4, y: 7.4 } };
  }

  // ---------- form routing ----------
  const FORMS = Object.keys(RIG);
  function formFor(clipId, text, ctx) {
    const c = ctx || {};
    const id = String(clipId || '');
    const line = String(text || '').trim();
    if (c.override && FORMS.includes(c.override)) {
      return c.override === 'mastery' && c.screenType !== 'finale' ? 'praise' : c.override;
    }
    if (c.screenType === 'finale' && id === 'mast_pass_praise') return 'mastery';
    if (/^hint_/.test(id) || id === 'formula_arrange_demo') return 'encourage';
    if (/praise/.test(id) || id === 'hots_fixed' || /^(great|well done|fantastic|awesome|wonderful|nice|excellent|brilliant|perfect|yes|right|exactly|spot on|smart|correct|good|super|master engineer)\b/i.test(line) || /\bcomplete!/i.test(line)) return 'praise';
    if (/ccq|_q\d*$|^qm_/.test(id) || /\?\s*$/.test(line)) return 'question';
    if (/stage_\d|q_morph|machine_\d/.test(id) || /\b(notice|look closely|watch how|watch out)\b/i.test(line)) return 'insight';
    return 'speaking';
  }

  // ---------- state ----------
  const S = {
    home: null, perch: null, body: null, form: null,
    audio: null, clip: null, raf: 0, loud: 0,
    holding: false, speaking: false, tweens: [], dart: null,
    blinkTimer: 0, reactTimer: 0
  };
  function track(t) { if (t) S.tweens.push(t); return t; }
  function killTweens() { S.tweens.forEach((t) => { try { t.kill(); } catch (e) {} }); S.tweens = []; }
  const homeLive = () => Boolean(S.home && S.home.isConnected);

  // ---------- organic blinking (3.2–5.4s interval from rig spec) ----------
  function scheduleBlink() {
    if (S.blinkTimer) clearTimeout(S.blinkTimer);
    if (reduced()) return;
    const delay = BLINK_MIN + Math.random() * (BLINK_MAX - BLINK_MIN);
    S.blinkTimer = global.setTimeout(() => {
      const container = homeLive() && !S.perch ? S.home : S.perch;
      const eyes = container && container.querySelector('.ls-eyes-blink');
      const form = S.form || 'resting';
      if (eyes && (form === 'resting' || form === 'speaking' || form === 'question' || form === 'insight' || form === 'directing')) {
        const g = gsap();
        if (g) {
          g.timeline()
            .to(eyes, { scaleY: 0.08, transformOrigin: '50% 50%', duration: 0.06, ease: 'power2.in' })
            .to(eyes, { scaleY: 1, transformOrigin: '50% 50%', duration: 0.09, ease: 'power2.out' });
        }
      }
      scheduleBlink();
    }, delay);
  }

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
    else { S.body = art; S.form = form; }
    startNudgeWatcher();
    scheduleBlink();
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
      card.querySelectorAll('button, a, input, select, textarea, [role="button"], img, video, canvas, label, .stage-badge, .cue-pill, .task-line').forEach(take);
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

  // ---------- state transitions with +60ms leaf follow-through ----------
  function setForm(form, animate) {
    if (!S.body) return;
    const key = RIG[form] ? form : 'resting';
    const g = gsap();
    const body = S.body;
    const overshoot = isTeen() ? 1.0 : 1.08;

    const mount = () => {
      body.innerHTML = formSvg(key);
      S.form = key;
      if (!animate || !g || reduced()) return;
      const rig = body.querySelector('.ls-rig');
      const leaves = body.querySelectorAll('.ls-leaf');
      const spark = body.querySelector('.ls-spark');
      const flecks = body.querySelectorAll('.gs-fleck');
      const tl = g.timeline();
      if (rig) {
        tl.fromTo(rig,
          { scale: 0.92, opacity: 0.85 },
          { scale: 1, opacity: 1, duration: TIMING.morph, ease: overshoot > 1 ? 'back.out(1.6)' : 'power3.out', transformOrigin: '50% 50%' },
          0
        );
      }
      if (leaves.length) {
        tl.fromTo(leaves,
          { scale: 0.9, opacity: 0.9 },
          { scale: 1, opacity: 1, duration: TIMING.morph, ease: 'power3.out', stagger: 0.02 },
          TIMING.leafLag
        );
      }
      if (spark) {
        tl.fromTo(spark, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(1.8)', transformOrigin: '50% 50%' }, 0.08);
      }
      if (key === 'mastery' && flecks.length) {
        tl.fromTo(flecks, { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.36, ease: 'back.out(1.9)', stagger: 0.07, transformOrigin: '50% 50%' }, 0.1);
      }
      track(tl);
    };

    if (!animate || !g || reduced() || (S.form === key && body.querySelector('.gs-svg'))) {
      if (g) g.set(body, { scale: 1, opacity: 1 });
      mount();
      return;
    }
    mount();
  }

  function markSpeaking(on) {
    S.speaking = on;
    if (homeLive()) S.home.classList.toggle('is-speaking', on);
    if (S.perch) S.perch.classList.toggle('is-speaking', on);
  }

  // ---------- audio-reactive voice modulation (AUDIO_ENV) ----------
  function loudnessAt(clip, t) {
    const env = global.AUDIO_ENV && global.AUDIO_ENV[clip];
    if (!env) return 0.45 + 0.25 * Math.sin(t * 9);
    const hop = global.AUDIO_ENV_HOP || 0.02;
    const i = Math.max(0, Math.min(env.length - 1, Math.floor(t / hop)));
    const v = env.charCodeAt(i) - 48; // 0 loud ... 70 silent
    return Math.max(0, Math.min(1, (44 - v) / 24));
  }
  function stopLoop() { if (S.raf) cancelAnimationFrame(S.raf); S.raf = 0; }
  function startLoop() {
    stopLoop();
    if (reduced()) return;
    const tick = () => {
      S.raf = requestAnimationFrame(tick);
      if (!S.audio) return;
      if (homeLive() && !S.perch && S.body !== S.home.firstChild) S.body = S.home.firstChild;
      const svg = S.body && S.body.querySelector('.gs-svg');
      if (!svg) return;
      const target = S.audio.paused ? 0 : loudnessAt(S.clip, S.audio.currentTime || 0);
      S.loud += (target - S.loud) * 0.32;
      const st = RIG[S.form] || RIG.speaking;
      const rig = svg.querySelector('.ls-rig');
      const lLeaf = svg.querySelector('.ls-leaf-l');
      const rLeaf = svg.querySelector('.ls-leaf-r');
      const lift = f2(-5.5 * S.loud);
      const scale = f2(1 + 0.032 * S.loud);
      if (rig) rig.setAttribute('transform', `translate(${st.tx},${f2(st.ty + lift)}) rotate(${st.rot}) scale(${scale})`);
      if (lLeaf) lLeaf.setAttribute('transform', `translate(${st.l[0]},${st.l[1]}) rotate(${f2(st.l[2] - 8 * S.loud)}) scale(${st.l[3]})`);
      if (rLeaf) rLeaf.setAttribute('transform', `translate(${st.r[0]},${st.r[1]}) rotate(${f2(st.r[2] + 8 * S.loud)}) scale(${-st.r[3]},${st.r[3]})`);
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
    setTimeout(() => d.remove(), 750);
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
    const anchor = homeLive() && !S.perch ? S.home : S.perch;
    if (!anchor) { release(true); return; }
    const from = anchor.getBoundingClientRect();
    const tr = target.getBoundingClientRect();
    const P0 = [from.left + from.width / 2, from.top + from.height / 2];
    const P2 = [tr.left + tr.width / 2, tr.top + tr.height / 2];
    const dx = P2[0] - P0[0], dy = P2[1] - P0[1];
    const P1 = [(P0[0] + P2[0]) / 2 + dy * 0.2, (P0[1] + P2[1]) / 2 - dx * 0.2];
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
    const prog = { t: 0 };
    const fromPerch = Boolean(S.perch);
    const tl = g.timeline({
      onComplete: () => {
        if (S.dart) S.dart.remove();
        S.dart = null;
        release(true);
        if (fromPerch) removePerch();
        else setForm('resting', true);
      }
    });
    if (!fromPerch) tl.add(() => setForm('directing', true));
    tl.to({}, { duration: TIMING.glance });
    if (fromPerch) tl.to(S.body, { scale: 0.88, opacity: 0, duration: 0.14, ease: 'power2.out' });
    tl.set(dart, { opacity: 1 });
    tl.to(prog, { t: 1, duration: TIMING.travel, ease: 'power2.inOut', onUpdate: () => at(prog.t) });
    tl.to(dart, { opacity: 0, duration: 0.08, ease: 'none' });
    track(tl);
  }

  // ---------- public API ----------
  function say(o) {
    if (S.reactTimer) { clearTimeout(S.reactTimer); S.reactTimer = 0; }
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
        if (g && !reduced()) track(g.fromTo(S.body, { scale: 0.88, opacity: 0 }, { scale: 1, opacity: 1, duration: TIMING.morph, ease: 'back.out(1.6)' }));
      } else setForm(form, true);
    }
    startLoop();
  }

  function rest(keep) {
    const g = gsap();
    if (S.perch) {
      if (!g) { removePerch(); return; }
      const tl = g.timeline({ delay: keep, onComplete: removePerch });
      tl.to(S.perch, { opacity: 0, duration: TIMING.fade, ease: 'power2.out' });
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
    rest(S.form === 'praise' || S.form === 'mastery' ? 1.15 : TIMING.keep);
  }

  function interrupt() {
    stopLoop();
    killTweens();
    if (S.dart) { S.dart.remove(); S.dart = null; }
  }

  function cancel() {
    if (S.reactTimer) { clearTimeout(S.reactTimer); S.reactTimer = 0; }
    stopLoop();
    killTweens();
    if (S.dart) { S.dart.remove(); S.dart = null; }
    release(false);
    markSpeaking(false);
    removePerch();
    S.audio = null; S.clip = null;
    if (homeLive()) { S.body = S.home.firstChild; setForm('resting', false); }
  }

  // Non-audio micro-reaction (e.g. instant 'praise' or 'encourage' on tap when silent)
  function react(form, durationMs) {
    if (S.speaking || !homeLive()) return;
    if (S.reactTimer) clearTimeout(S.reactTimer);
    S.body = S.home.firstChild;
    setForm(form, true);
    S.reactTimer = global.setTimeout(() => {
      S.reactTimer = 0;
      if (!S.speaking && homeLive()) {
        S.body = S.home.firstChild;
        setForm('resting', true);
      }
    }, durationMs || 1400);
  }

  global.addEventListener('resize', () => {
    if (S.perch && !S.dart) { const pos = choosePerch(); S.perch.style.transform = `translate(${f2(pos.x)}px, ${f2(pos.y)}px)`; }
  });

  global.GuideSpark = {
    VERSION, attachHome, formFor, pointerSvg, dartSvg, demoPointer, formSvg,
    hold, say, done, interrupt, cancel, react, _state: S
  };
})(window);
