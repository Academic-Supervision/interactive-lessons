/**
 * Guide Spark v3.3.0 — Noro ("The Luminous Sprite") Companion Bridge
 * Powered by @bayan-edu/compa (res/js/vendor/compa.scorm.js — shared source: assets/guide-spark/vendor/)
 *
 * v3.3.0 (2026-12-09): praise after a right answer is a varied gesture (star, like, thumbs up, applause,
 * high five), never the same one twice in a row (PEDAGOGY A6–A7). Noro is borderless (no medallion).
 */
(function (global) {
  'use strict';

  const VERSION = '3.3.0-noro';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const HOME_SIZE = 74;
  const PERCH_SIZE = 76;
  const TIMING = { fold: 0.14, unfold: 0.2, travel: 0.62, glance: 0.16, keep: 0.65, fade: 0.2 };
  const NUDGE = { idleMs: 8000, max: 2 };

  const f2 = (n) => Math.round(n * 100) / 100;
  const gsap = () => global.gsap || null;
  const reduced = () => Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // ---------- Noro Dual-Leaf Luminous Pointer & Dart (BAYAN Turquoise + Gold) ----------
  function pointerSvg(cls, style) {
    return (
      `<svg class="${cls || 'ptr-img'}"${style ? ` style="${style}"` : ''} viewBox="0 0 96 64" aria-hidden="true" focusable="false" xmlns="${SVG_NS}">` +
      '<defs>' +
      '<linearGradient id="noroPtrTeal" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="#5EF2DF"/><stop offset="55%" stop-color="#40B4B4"/><stop offset="100%" stop-color="#184478"/>' +
      '</linearGradient>' +
      '<linearGradient id="noroPtrGold" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="#F6DF98"/><stop offset="100%" stop-color="#D4B46C"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<path d="M12 18 C34 8, 66 12, 88 32 C64 34, 34 32, 12 18 Z" fill="url(#noroPtrTeal)" stroke="#184478" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M12 46 C34 56, 66 52, 88 32 C64 30, 34 32, 12 46 Z" fill="url(#noroPtrGold)" stroke="#184478" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="84" cy="32" r="4.2" fill="#5EF2DF" opacity="0.92"/>' +
      '</svg>'
    );
  }

  function dartSvg() {
    return (
      `<svg viewBox="0 0 104 64" aria-hidden="true" focusable="false" xmlns="${SVG_NS}">` +
      '<defs>' +
      '<linearGradient id="noroDartTeal" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="#5EF2DF"/><stop offset="65%" stop-color="#40B4B4"/><stop offset="100%" stop-color="#184478"/>' +
      '</linearGradient>' +
      '<linearGradient id="noroDartGold" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="#F6DF98"/><stop offset="100%" stop-color="#D4B46C"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<path d="M8 14 C36 6, 72 14, 98 32 C68 33, 38 29, 8 14 Z" fill="url(#noroDartTeal)" stroke="#184478" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M8 50 C36 58, 72 50, 98 32 C68 31, 38 35, 8 50 Z" fill="url(#noroDartGold)" stroke="#184478" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="94" cy="32" r="4.8" fill="#5EF2DF"/>' +
      '</svg>'
    );
  }

  function formSvg(form) {
    return `<luminous-sprite class="gs-noro" data-form="${form || 'resting'}" size="${HOME_SIZE}" state="${mapFormToNoroState(form)}" motion-style="${reduced() ? 'minimal' : 'playful'}" theme="light"></luminous-sprite>`;
  }

  function demoPointer() {
    const el = document.createElement('div');
    el.className = 'demo-hand gs-demo';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = pointerSvg('gs-demo-svg', 'transform:rotate(-135deg)');
    return { el, tip: { x: 7.4, y: 7.4 } };
  }

  // ---------- Form & Noro 24-State Mapping ----------
  const FORMS = ['speaking', 'question', 'insight', 'encourage', 'praise', 'mastery', 'resting', 'directing'];
  // PEDAGOGY A6–A7 (2026-12-09): varied positive reinforcement after a right answer; never the same gesture twice in a row.
  const PRAISE_GESTURES = ['14_giving_star', '13_giving_like', '12_thumbs_up', '15_applause', '16_high_five'];
  let lastPraise = null;
  function nextPraise() {
    const pool = PRAISE_GESTURES.filter((g) => g !== lastPraise);
    lastPraise = pool[Math.floor(Math.random() * pool.length)];
    return lastPraise;
  }

  function formFor(clipId, text, ctx) {
    const c = ctx || {};
    const id = String(clipId || '');
    const line = String(text || '').trim();
    if (c.override && FORMS.includes(c.override)) {
      return c.override === 'mastery' && c.screenType !== 'finale' ? 'praise' : c.override;
    }
    if (c.screenType === 'finale' && id === 'mast_pass_praise') return 'mastery';
    if (/^hint_/.test(id) || id === 'formula_arrange_demo') return 'encourage';
    if (
      /praise/.test(id) ||
      id === 'hots_fixed' ||
      /^(great|well done|fantastic|awesome|wonderful|nice|excellent|brilliant|perfect|yes|right|exactly|spot on|smart|correct|good|super|master engineer)\b/i.test(line) ||
      /\bcomplete!/i.test(line)
    ) return 'praise';
    if (/ccq|_q\d*$|^qm_/.test(id) || /\?\s*$/.test(line)) return 'question';
    if (/stage_\d|q_morph|machine_\d/.test(id) || /\b(notice|look closely|watch how|watch out)\b/i.test(line)) return 'insight';
    return 'speaking';
  }

  function mapFormToNoroState(form, clipId) {
    const id = String(clipId || '');
    switch (form) {
      case 'speaking':  return '11_speaking';
      case 'question':  return '04_thinking';
      case 'insight':   return '08_insight';
      case 'encourage':
        if (/trap|not_v3|question_order|word_order|uncountable|check_be/.test(id)) return '18_misconception';
        return '06_gentle_nudge';
      case 'praise': {
        return nextPraise();
      }
      case 'mastery':   return '05_mastery';
      case 'directing': return '03_directing';
      case 'resting':
      default:          return '02_idle';
    }
  }

  // ---------- Internal State ----------
  const S = {
    home: null,
    perch: null,
    body: null,
    sprite: null,
    form: 'resting',
    audio: null,
    clip: null,
    raf: 0,
    loud: 0,
    holding: false,
    speaking: false,
    tweens: [],
    dart: null
  };

  function track(t) { if (t) S.tweens.push(t); return t; }
  function killTweens() {
    S.tweens.forEach((t) => { try { t.kill(); } catch (e) {} });
    S.tweens = [];
  }
  const homeLive = () => Boolean(S.home && S.home.isConnected);

  function detectSurfaceTheme(el) {
    if (!el || !el.closest) return 'light';
    return el.closest('[data-surface="dark"], .sz-board, .top-bar') ? 'dark' : 'light';
  }

  function createNoroEl(size, theme, form, clipId) {
    const el = document.createElement('luminous-sprite');
    el.className = 'gs-noro';
    el.setAttribute('size', String(size || HOME_SIZE));
    el.setAttribute('state', mapFormToNoroState(form || 'resting', clipId));
    el.setAttribute('motion-style', reduced() ? 'minimal' : 'playful');
    el.setAttribute('theme', theme || 'light');
    el.setAttribute('data-form', form || 'resting');
    return el;
  }

  const REPLAY_PIP_SVG =
    '<span class="gs-home-pip" aria-hidden="true">' +
    '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
    '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"/>' +
    '<path d="M15.5 8.5a5 5 0 0 1 0 7"/>' +
    '<path d="M18.8 5.8a9 9 0 0 1 0 12.4"/>' +
    '</svg></span>';

  // ---------- Home Button ----------
  function attachHome(btn) {
    if (!btn) return;
    S.home = btn;
    btn.classList.add('gs-home', 'gs-home-noro');
    if (!btn.getAttribute('aria-label')) btn.setAttribute('aria-label', 'Hear Noro again');
    if (!btn.title) btn.title = 'Hear Noro again';

    const theme = detectSurfaceTheme(btn);
    const form = S.speaking && S.form ? S.form : 'resting';

    btn.innerHTML = '<span class="gs-home-art" aria-hidden="true"></span>' + REPLAY_PIP_SVG;
    const art = btn.querySelector('.gs-home-art');
    const sprite = createNoroEl(HOME_SIZE, theme, form, S.clip);
    art.appendChild(sprite);

    btn.classList.toggle('is-speaking', S.speaking);
    if (!S.perch) {
      S.body = art;
      S.sprite = sprite;
      S.form = form;
    }
    startNudgeWatcher();
  }

  // ---------- Perch Fallback (screens without a header button) ----------
  function choosePerch() {
    const card = document.getElementById('screenCard');
    const vw = global.innerWidth;
    if (card) {
      const r = card.getBoundingClientRect();
      const x = Math.max(12, Math.min(vw - 98, r.right - 94));
      const y = Math.max(12, r.top + 10);
      return { x, y };
    }
    return { x: vw - 98, y: 14 };
  }

  function ensurePerch() {
    if (S.perch && S.perch.isConnected) return;
    const p = document.createElement('div');
    p.className = 'gs-perch gs-perch-noro';
    p.setAttribute('aria-hidden', 'true');
    const body = document.createElement('div');
    body.className = 'gs-body';
    const sprite = createNoroEl(PERCH_SIZE, 'light', S.form || 'speaking', S.clip);
    body.appendChild(sprite);
    p.appendChild(body);
    const pos = choosePerch();
    p.style.transform = `translate(${f2(pos.x)}px, ${f2(pos.y)}px)`;
    document.body.appendChild(p);
    S.perch = p;
    S.body = body;
    S.sprite = sprite;
  }

  function removePerch() {
    if (S.perch) S.perch.remove();
    S.perch = null;
    if (homeLive()) {
      S.body = S.home.querySelector('.gs-home-art');
      S.sprite = S.body ? S.body.querySelector('luminous-sprite') : null;
    } else {
      S.body = null;
      S.sprite = null;
    }
  }

  // ---------- State Updates ----------
  function setForm(form, animate, clipId) {
    S.form = form || 'resting';
    if (homeLive() && !S.perch) {
      S.body = S.home.querySelector('.gs-home-art');
      S.sprite = S.body ? S.body.querySelector('luminous-sprite') : null;
    }
    const sprite = S.sprite;
    if (!sprite) return;
    const noroState = mapFormToNoroState(S.form, clipId || S.clip);
    sprite.setAttribute('data-form', S.form);
    if (typeof sprite.setState === 'function') {
      sprite.setState(noroState);
    } else {
      sprite.setAttribute('state', noroState);
    }
    if (animate && gsap() && !reduced() && S.body) {
      track(gsap().fromTo(
        S.body,
        { scale: 0.94 },
        { scale: 1, duration: 0.24, ease: 'back.out(1.7)', clearProps: 'transform' }
      ));
    }
  }

  function markSpeaking(on) {
    S.speaking = Boolean(on);
    if (homeLive()) S.home.classList.toggle('is-speaking', S.speaking);
  }

  // ---------- Audio Envelope Sync ----------
  function loudnessAt(clip, t) {
    const env = global.AUDIO_ENV && global.AUDIO_ENV[clip];
    if (!env) return 0.45 + 0.25 * Math.sin(t * 8.5);
    const hop = global.AUDIO_ENV_HOP || 0.02;
    const i = Math.max(0, Math.min(env.length - 1, Math.floor(t / hop)));
    const v = env.charCodeAt(i) - 48;
    return Math.max(0, Math.min(1, (44 - v) / 24));
  }

  function stopLoop() {
    if (S.raf) cancelAnimationFrame(S.raf);
    S.raf = 0;
    if (S.sprite) S.sprite.style.transform = '';
  }

  function startLoop() {
    stopLoop();
    if (reduced()) return;
    const tick = () => {
      S.raf = requestAnimationFrame(tick);
      if (!S.audio) return;
      if (homeLive() && !S.perch && S.body !== S.home.querySelector('.gs-home-art')) {
        S.body = S.home.querySelector('.gs-home-art');
        S.sprite = S.body ? S.body.querySelector('luminous-sprite') : null;
      }
      if (!S.sprite) return;
      const target = S.audio.paused ? 0 : loudnessAt(S.clip, S.audio.currentTime || 0);
      S.loud += (target - S.loud) * 0.32;
      S.sprite.style.transform = `scale(${f2(1 + 0.045 * S.loud)})`;
    };
    S.raf = requestAnimationFrame(tick);
  }

  // ---------- Pointers: Held, Sent, Nudged ----------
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
      held.forEach((el) => {
        el.classList.remove('gs-arrive', 'gs-nudge');
        void el.offsetWidth;
        el.classList.add('gs-arrive');
      });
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
      ptrs.forEach((el) => {
        el.classList.remove('gs-arrive', 'gs-nudge');
        void el.offsetWidth;
        el.classList.add('gs-nudge');
      });
      ripple(ptrs[0]);
      if (S.sprite && !S.speaking) {
        setForm('encourage', true, 'idle_nudge');
        if (gsap()) track(gsap().delayedCall(1.6, () => { if (!S.speaking) setForm('resting', false); }));
      }
      nudges += 1;
      lastNudge = Date.now();
    }, 1000);
  }

  function sendDart(target) {
    const g = gsap();
    const fromEl = homeLive() && !S.perch ? S.home : S.perch;
    if (!fromEl) { release(true); return; }
    const from = fromEl.getBoundingClientRect();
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

    const W = 44, H = W * 64 / 104;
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
        else if (!S.speaking) setForm('resting', false);
      }
    });

    tl.add(() => setForm('directing', false));
    tl.set(dart, { opacity: 1 }, 0.08);
    tl.to(prog, { t: 1, duration: TIMING.travel, ease: 'power2.inOut', onUpdate: () => at(prog.t) }, 0.08);
    tl.to(dart, { opacity: 0, duration: 0.08, ease: 'none' });
    if (fromPerch) tl.to(S.body, { scale: 0.9, opacity: 0, duration: TIMING.fold, ease: 'power3.out' }, '<');
    track(tl);
  }

  // ---------- Public Lifecycle ----------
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
      S.body = S.home.querySelector('.gs-home-art');
      S.sprite = S.body ? S.body.querySelector('luminous-sprite') : null;
      markSpeaking(true);
      setForm(form, true, S.clip);
    } else {
      const fresh = !(S.perch && S.perch.isConnected);
      ensurePerch();
      markSpeaking(true);
      setForm(form, !fresh, S.clip);
      if (fresh && g && !reduced() && S.body) {
        track(g.fromTo(
          S.body,
          { scale: 0.88, opacity: 0 },
          { scale: 1, opacity: 1, duration: TIMING.unfold, ease: 'back.out(1.7)', clearProps: 'transform' }
        ));
      }
    }
    startLoop();
  }

  function rest(keep) {
    const g = gsap();
    if (S.perch) {
      if (!g) { removePerch(); return; }
      const tl = g.timeline({ delay: keep, onComplete: removePerch });
      if (reduced()) tl.to(S.perch, { opacity: 0, duration: TIMING.fade, ease: 'none' });
      else tl.to(S.body, { scale: 0.9, opacity: 0, duration: TIMING.fold, ease: 'power3.out' });
      track(tl);
      return;
    }
    if (!homeLive()) return;
    if (!g || keep <= 0) { setForm('resting', false); return; }
    track(g.delayedCall(keep, () => setForm('resting', false)));
  }

  function done() {
    stopLoop();
    markSpeaking(false);
    S.audio = null;
    const target = S.holding ? visiblePointers()[0] : null;
    if (target && gsap() && !reduced() && (homeLive() || S.perch)) {
      killTweens();
      sendDart(target);
      return;
    }
    release(false);
    rest(S.form === 'praise' || S.form === 'mastery' ? 1.35 : TIMING.keep);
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
    S.audio = null;
    S.clip = null;
    if (homeLive()) {
      S.body = S.home.querySelector('.gs-home-art');
      S.sprite = S.body ? S.body.querySelector('luminous-sprite') : null;
      setForm('resting', false);
    }
  }

  global.addEventListener('resize', () => {
    if (S.perch && !S.dart) {
      const pos = choosePerch();
      S.perch.style.transform = `translate(${f2(pos.x)}px, ${f2(pos.y)}px)`;
    }
  });

  global.GuideSpark = {
    VERSION,
    attachHome,
    formFor,
    pointerSvg,
    dartSvg,
    demoPointer,
    formSvg,
    hold,
    say,
    done,
    interrupt,
    cancel,
    _state: S
  };
})(window);
