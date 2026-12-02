/**
 * Ajyal Interactive Lesson Player — EW5 Unit 3 Reading & Vocabulary ("Building for Travel")
 * - Complies strictly with PEDAGOGY.md v1.4.0 & ARCHITECTURE.md §4:
 *   - No live numeric score, percentage, or star counter during the lesson (A6)
 *   - Pre-recorded studio MP3 audio + authentic Track 25 read-along slices only (zero speechSynthesis, zero buzzers) (A7)
 *   - Before -> While (task first, text visible, read-along audio, text order) -> After (B3)
 *   - Theme paths: theme-core (#1d5bd6), theme-remedial (#e68a1e), theme-challenge (#6b21a8), theme-mastery (#138a5b)
 *   - Celebration stars at scr_finale only; full mastery & remediation metrics in Teacher Report Drawer + SCORM 1.2
 */
(function (global) {
  'use strict';

  const DATA = global.LESSON_DATA;
  const telemetry = new global.AjyalTelemetry(DATA.meta, DATA.objectives);

  const AUDIO_IDS = new Set([
    'boost_scan_intro', 'bridges_guide', 'challenge_intro', 'diagram_lab',
    'finale_celebrate', 'fluency_guide', 'gate_pass', 'gate_remedial',
    'gist_task', 'hook_predict', 'hook_welcome', 'hots_guide',
    'icq_diagram', 'mastery_intro', 'praise_great_job', 'praise_spot_on',
    'read_bridges_arch', 'read_bridges_beam', 'read_bridges_susp',
    'read_cut_cover', 'read_norway_fact', 'read_part2_tbm', 'read_tunnels_why',
    'recheck_guide', 'recheck_pass', 'tbm_guide', 'try_again_clue',
    'tunnels_guide', 'value_guide', 'voc_arch', 'voc_bore',
    'voc_cables', 'voc_ccq1', 'voc_ccq2', 'voc_enormous', 'voc_piers'
  ]);

  const STATE = {
    queue: DATA.screens.filter((s) => !s.dynamicOnly).map((s) => s.id),
    cursor: 0,
    soundEnabled: true,
    introDone: !document.getElementById('introF'),
    drawerOpen: false,
    guidedScreens: {},
    itemStartMs: {},
    hookPlayed: false,
    prediction: null,
    vocab: {},         // cardId -> { tab: 'meaning'|'form'|'use', heard: bool }
    mcq: {},           // scrId -> { attempts, wrongTexts, solved, locked, fb, kind }
    gist: { peekOpen: false, attempts: 0, wrongTexts: [], solved: false, locked: false, fb: null, kind: null },
    readLab: {},       // scrId -> { qIdx, activeTabId, activeHotspotId, simMode, solvedQs, wrongTexts, fb, kind }
    diagram: { activeSlot: 0, placed: {}, usedWords: {}, wrongMsg: null, okMsg: null },
    fluency: { picked: {}, peeked: {}, solved: {}, attempts: 0, wrongCount: 0, hintUsedCount: 0 },
    scanner: {},       // itemId -> { solved, wrongTokens, fb }
    challenge: {},     // scrId -> { activeIdx, solved, wrongTexts, fb, kind }
    hots: {},          // scrId -> { activeIdx, solved, wrongTexts, fb, kind }
    value: { choiceId: null },
    mastery: { checked: false, initialScore: 0, passedInitial: false, remedialReviewed: false, recheckAttempted: false, recheckPicked: null, recheckPassed: null, finalStatus: null, feedback: null },
    branchInjected: null
  };

  let currentAudio = null;
  let activeAudioBtn = null;
  let machineTimers = [];
  let audioQueueTimer = null;
  let animRafId = null;
  let celebrateRafId = null;
  let lastAnimatedScreenId = null;
  let onSituationIntroDone = null;

  function isReducedMotion() {
    return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function startTimer(id) {
    if (!STATE.itemStartMs[id]) STATE.itemStartMs[id] = Date.now();
  }

  function elapsedMs(id) {
    const t0 = STATE.itemStartMs[id];
    STATE.itemStartMs[id] = Date.now();
    return t0 ? Math.max(0, Date.now() - t0) : 0;
  }

  function getScreenDef(id) {
    return DATA.screens.find((s) => s.id === id) || DATA.adaptiveBoosters[id] || null;
  }

  function getSvgIcon(key) {
    const svgs = {
      tunnelBridge: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 18h20M4 18v-5a4 4 0 0 1 8 0v5M12 18v-7a5 5 0 0 1 10 0v7"/></svg>',
      tunnel: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 19h18M5 19v-7a7 7 0 0 1 14 0v7"/><path d="M9 19v-5a3 3 0 0 1 6 0v5"/></svg>',
      bridge: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 15h20M5 15V7m14 8V7M5 9c3.5 3.5 10.5 3.5 14 0"/></svg>',
      cables: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 20V5m12 15V5M2 15h20M6 6c4 6 8 6 12 0M10 10v5M14 10v5"/></svg>',
      arch: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 19h18M4 19v-6a8 8 0 0 1 16 0v6"/></svg>',
      arches2: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 19h20M3 19v-5a4.5 4.5 0 0 1 9 0v5M12 19v-5a4.5 4.5 0 0 1 9 0v5"/></svg>',
      beam: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 10h20v3H2zM5 13v7M19 13v7"/></svg>',
      tbm: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 5v4m0 6v4M5 12h4m6 0h4"/></svg>',
      workers: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="7" r="3"/><path d="M3 20v-2a5 5 0 0 1 10 0v2"/><circle cx="17" cy="9" r="2.5"/><path d="M15 20v-1.5a4 4 0 0 1 6 0V20"/></svg>',
      boat: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 16l3 4h12l3-4H3zM12 4v12M12 5l6 7h-6"/></svg>',
      log: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="10" width="18" height="4" rx="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
      map: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6zM9 4v14M15 6v14"/></svg>',
      book: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2V5z"/><path d="M8 7h7"/></svg>',
      speed: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="13" r="8"/><path d="M12 13l4-4M9 3h6"/></svg>',
      gear: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M4.9 4.9l2.1 2.1m10 10l2.1 2.1M2 12h3m14 0h3M4.9 19.1l2.1-2.1m10-10l2.1-2.1"/></svg>',
      caption: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M5 20h14"/></svg>',
      label: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h8l5 5-5 5H4V7z"/></svg>'
    };
    return svgs[key] || svgs.gear;
  }

  function modernPointerHtml(id, dir = 'right', cls = 'guide-hand', styleAttr = '') {
    const tf = dir === 'left' ? 'scaleX(-1)' : dir === 'down' ? 'rotate(90deg)' : dir === 'up' ? 'rotate(-90deg)' : 'none';
    const st = styleAttr ? ` style="${esc(styleAttr)}"` : '';
    return `<span class="${esc(cls)}" id="${esc(id)}"${st} aria-hidden="true"><img class="ptr-img" style="transform:${tf}" src="assets/pointing_hand.png" alt="" /></span>`;
  }

  // --- Audio & Intro Integration (A7: Studio MP3 Only) ---
  function clearSpeakerGlow() {
    if (activeAudioBtn) {
      activeAudioBtn.classList.remove('playing', 'speaking-now');
      activeAudioBtn = null;
    }
  }

  function stopAllAudio() {
    if (audioQueueTimer) { clearTimeout(audioQueueTimer); audioQueueTimer = null; }
    if (currentAudio) {
      try { currentAudio.pause(); currentAudio.currentTime = 0; } catch (e) {}
      currentAudio = null;
    }
    clearSpeakerGlow();
  }

  function playStudioAudio(audioId, btnEl, optsOrMode = 'user') {
    const opts = typeof optsOrMode === 'string' ? { mode: optsOrMode } : (optsOrMode || {});
    const onEnd = typeof opts.onEnd === 'function' ? opts.onEnd : null;
    if (!STATE.soundEnabled || !audioId || !AUDIO_IDS.has(audioId)) {
      if (onEnd) onEnd();
      return;
    }
    const run = () => {
      stopAllAudio();
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearSpeakerGlow();
        if (onEnd) onEnd();
      };
      try {
        const audio = new Audio('audio/' + encodeURIComponent(audioId) + '.mp3');
        currentAudio = audio;
        activeAudioBtn = btnEl || null;
        if (activeAudioBtn) activeAudioBtn.classList.add('playing', 'speaking-now');
        audio.addEventListener('ended', finish);
        audio.addEventListener('error', finish);
        const p = audio.play();
        if (p && typeof p.catch === 'function') p.catch(finish);
      } catch (e) {
        finish();
      }
    };
    if (opts.mode === 'auto') {
      if (audioQueueTimer) clearTimeout(audioQueueTimer);
      audioQueueTimer = setTimeout(run, 260);
    } else {
      run();
    }
  }

  // Spoken encouragement toast ONLY — zero live stars, likes, streaks, or percentages (PEDAGOGY.md A6)
  function showPraise(msg, playGreatSound = true) {
    const old = document.querySelector('.praise-toast');
    if (old) old.remove();
    const toast = document.createElement('div');
    toast.className = 'praise-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.textContent = msg || 'Well done!';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 1450);
    if (playGreatSound) {
      // Optionally plays when no specific audio already triggered
    }
  }

  function triggerScreenGuide(scr, force = false) {
    if (!scr || scr.id === 'scr_hook_trip' || !STATE.introDone) return;
    if (!force && STATE.guidedScreens[scr.id]) return;
    STATE.guidedScreens[scr.id] = true;
    const btn = document.getElementById('guideReplayBtn');
    if (scr.guideAudio && AUDIO_IDS.has(scr.guideAudio)) {
      playStudioAudio(scr.guideAudio, btn, { mode: force ? 'user' : 'auto' });
    }
  }

  // --- Shared Layered Construction & TBM Canvas Assets ---
  const ANIM_SRCS = {
    tunClean: 'assets/anim/tunnel_bg_clean.jpg',
    tunOrig: 'assets/tunnel_construction.jpg',
    exArm: 'assets/anim/excavator_arm.png',
    spreader: 'assets/anim/crane_spreader.png',
    tubeHero: 'assets/anim/tube_hero.png',
    workerFront: 'assets/anim/worker_front.png',
    dozer: 'assets/anim/bulldozer_hero.png',
    tbmImg: 'assets/tbm_machine.jpg'
  };
  const ANIM_IMG = {};
  const PT = { dirt: [], dust: [], rock: [], lastSpawn: 0, lastT: 0 };

  function ensureAnimAssets() {
    Object.keys(ANIM_SRCS).forEach((k) => {
      if (ANIM_IMG[k]) return;
      const im = new Image();
      im.ready = false;
      im.onload = () => { im.ready = true; };
      im.src = ANIM_SRCS[k];
      ANIM_IMG[k] = im;
    });
  }

  function clearAsyncVisuals() {
    machineTimers.forEach((t) => clearTimeout(t));
    machineTimers = [];
    if (animRafId) {
      cancelAnimationFrame(animRafId);
      animRafId = null;
    }
    stopFinaleCelebration();
  }

  function stopFinaleCelebration() {
    if (celebrateRafId) {
      cancelAnimationFrame(celebrateRafId);
      celebrateRafId = null;
    }
    const oldCvs = document.getElementById('finaleCelebrateCanvas');
    if (oldCvs) oldCvs.remove();
    const oldVid = document.getElementById('finaleSparkSrcVid');
    if (oldVid) oldVid.remove();
  }

  function drawDriftingClouds(ctx, tSec) {
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const cx = ((tSec * (8 + i * 2.5) + i * 330) % 1480) - 100;
      const cy = 50 + i * 24;
      const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 74);
      grad.addColorStop(0, 'rgba(255,255,255,0.2)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 82, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function updateParticles(ctx, dt) {
    [PT.dirt, PT.rock].forEach((arr, isRock) => {
      for (let i = arr.length - 1; i >= 0; i--) {
        const p = arr[i];
        p.life += dt;
        if (p.life >= p.max) { arr.splice(i, 1); continue; }
        p.vy += (isRock ? 260 : 400) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - p.life / p.max) * 0.9;
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    });
    for (let i = PT.dust.length - 1; i >= 0; i--) {
      const p = PT.dust[i];
      p.life += dt;
      if (p.life >= p.max) { PT.dust.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += 12 * dt;
      ctx.save();
      ctx.globalAlpha = Math.sin(Math.min(1, p.life / p.max) * Math.PI) * 0.34;
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawTunnelCutAndCoverCanvas(ctx, nowMs, tabId) {
    const W = 1280, H = 714;
    const base = ANIM_IMG.tunClean && ANIM_IMG.tunClean.ready ? ANIM_IMG.tunClean : ANIM_IMG.tunOrig;
    if (!base || !base.ready) return;

    const tSec = nowMs / 1000;
    const dt = PT.lastT ? Math.min(0.05, (nowMs - PT.lastT) / 1000) : 0.016;
    PT.lastT = nowMs;

    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(base, 0, 0, W, H);
    drawDriftingClouds(ctx, tSec);

    const reduced = isReducedMotion();
    const cyc = (tSec * 0.35) % 1;
    const isMethod2 = tabId === 'method_2';

    // Excavator arm pivot (Method 1 trench dig)
    const armAngle = reduced ? 0 : (tabId === 'method_1' ? -0.22 + 0.42 * (0.5 - 0.5 * Math.cos(cyc * Math.PI * 2)) : 0.04 * Math.sin(tSec * 1.4));
    if (ANIM_IMG.exArm && ANIM_IMG.exArm.ready) {
      ctx.save();
      ctx.translate(258, 286);
      ctx.rotate(armAngle);
      ctx.drawImage(ANIM_IMG.exArm, -14, -16);
      ctx.restore();
    }

    // Method 2 shows concrete trench side walls & earth-covered roof slab visually
    if (isMethod2) {
      ctx.save();
      ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(435, 515); ctx.lineTo(820, 392); ctx.lineTo(840, 412); ctx.lineTo(455, 542);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Method 2 concrete slab + earth roof badge
      ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
      ctx.beginPath();
      ctx.roundRect(450, 345, 360, 42, 12);
      ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 20px "Segoe UI", sans-serif';
      ctx.fillText('Method 2: Concrete Walls + Roof First, Then Dig!', 468, 372);
      ctx.restore();
    } else {
      // Method 1: animated crane lowering tube + bulldozer pushing soil
      const cp = reduced ? 0.5 : (tSec * 0.25) % 1;
      const ease = cp < 0.15 ? 0 : cp > 0.85 ? 1 : (cp - 0.15) / 0.7;
      const smooth = ease * ease * (3 - 2 * ease);
      const tubeOffY = -98 * (1 - smooth);
      const swayX = reduced ? 0 : Math.sin(tSec * 2.2) * (2.6 * (1 - smooth));

      ctx.save();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(550, 72); ctx.lineTo(553 + swayX * 0.5, 258 + tubeOffY);
      ctx.stroke();
      ctx.restore();

      if (ANIM_IMG.tubeHero && ANIM_IMG.tubeHero.ready) {
        ctx.drawImage(ANIM_IMG.tubeHero, 462 + swayX, 420 + tubeOffY);
      }
      if (ANIM_IMG.spreader && ANIM_IMG.spreader.ready) {
        ctx.drawImage(ANIM_IMG.spreader, 502 + swayX * 0.6, 250 + tubeOffY);
      }
    }

    if (ANIM_IMG.workerFront && ANIM_IMG.workerFront.ready) {
      ctx.drawImage(ANIM_IMG.workerFront, 460, 505);
    }
    if (ANIM_IMG.dozer && ANIM_IMG.dozer.ready) {
      const dozShift = reduced ? 0 : (tabId === 'method_1' ? Math.sin(tSec * 2.1) * 14 : 0);
      ctx.drawImage(ANIM_IMG.dozer, 748 + dozShift, 296);
    }

    if (!reduced && tabId === 'method_1' && nowMs - PT.lastSpawn > 90) {
      PT.lastSpawn = nowMs;
      if (PT.dirt.length < 40) {
        PT.dirt.push({
          x: 315 + (Math.random() - 0.5) * 18,
          y: 410,
          vx: (Math.random() - 0.4) * 35,
          vy: 30 + Math.random() * 40,
          r: 2.5 + Math.random() * 3.5,
          life: 0, max: 0.7,
          c: '#6e4220'
        });
      }
    }
    updateParticles(ctx, dt);
  }

  function drawTbmPhysicsCanvas(ctx, nowMs, activeHotspotId) {
    const W = 1280, H = 720;
    const base = ANIM_IMG.tbmImg;
    if (!base || !base.ready) return;

    const tSec = nowMs / 1000;
    const dt = PT.lastT ? Math.min(0.05, (nowMs - PT.lastT) / 1000) : 0.016;
    PT.lastT = nowMs;
    const reduced = isReducedMotion();

    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(base, 0, 0, W, H);

    // 1. Highlight ring on selected component
    ctx.save();
    if (!reduced) {
      // Moving rock chunks along the conveyor belt path
      for (let i = 0; i < 6; i++) {
        const u = ((tSec * 0.32) + i / 6) % 1;
        const bx = 815 - u * 450;
        const by = 465 - u * 120;
        ctx.fillStyle = '#94a3b8';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(bx, by, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Subtle forward force chevrons along push rods
      for (let k = 0; k < 3; k++) {
        const px = 265 + ((tSec * 70 + k * 42) % 130);
        const py = 268 + k * 48;
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.9)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(px - 10, py - 8); ctx.lineTo(px + 4, py); ctx.lineTo(px - 10, py + 8);
        ctx.stroke();
      }
      // Rotating indicator arcs on front cutter head
      const cx = 1045, cy = 355;
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
      ctx.lineWidth = 4;
      const rot = tSec * 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, 130, rot, rot + 1.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 130, rot + Math.PI, rot + Math.PI + 1.1);
      ctx.stroke();

      if (nowMs - PT.lastSpawn > 75 && PT.rock.length < 36) {
        PT.lastSpawn = nowMs;
        PT.rock.push({
          x: 1125 + (Math.random() - 0.5) * 28,
          y: 260 + Math.random() * 170,
          vx: -25 - Math.random() * 45,
          vy: 15 + Math.random() * 45,
          r: 3 + Math.random() * 4,
          life: 0, max: 0.75,
          c: Math.random() > 0.5 ? '#a8a29e' : '#fbbf24'
        });
      }
    }

    if (activeHotspotId) {
      const spots = { hs_cut: [1045, 355, 118], hs_rods: [340, 325, 92], hs_belt: [635, 415, 102] };
      const s = spots[activeHotspotId];
      if (s) {
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 5;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.arc(s[0], s[1], s[2], 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.restore();
    updateParticles(ctx, dt);
  }

  // --- Navigation & Shell ---
  function isScreenReadyForNext(scr) {
    if (!scr) return false;
    if (scr.type === 'hook_valley') return true;
    if (scr.type === 'hook_sign_predict') return Boolean(STATE.prediction);
    if (scr.type === 'vocab_showcase') {
      return (scr.cards || []).every((c) => STATE.vocab[c.id] && STATE.vocab[c.id].heard);
    }
    if (scr.type === 'mcq') return Boolean(STATE.mcq[scr.id] && STATE.mcq[scr.id].locked);
    if (scr.type === 'gist_scan') return Boolean(STATE.gist.locked);
    if (scr.type === 'reading_lab') {
      const st = STATE.readLab[scr.id];
      return Boolean(st && (scr.questions || []).every((q) => st.solvedQs[q.id]));
    }
    if (scr.type === 'diagram_matcher') {
      return Object.keys(STATE.diagram.placed).length === (scr.slots || []).length;
    }
    if (scr.type === 'fluency_tf') {
      return Object.keys(STATE.fluency.picked).length === (scr.items || []).length;
    }
    if (scr.type === 'adaptive_scanner') {
      return (scr.items || []).every((it) => STATE.scanner[it.id] && STATE.scanner[it.id].solved);
    }
    if (scr.type === 'adaptive_challenge') {
      const ch = STATE.challenge[scr.id];
      return Boolean(ch && (scr.tasks || []).every((t) => ch.solved[t.id]));
    }
    if (scr.type === 'hots_decision') {
      const hs = STATE.hots[scr.id];
      return Boolean(hs && (scr.tasks || []).every((t) => hs.solved[t.id]));
    }
    if (scr.type === 'value') return Boolean(STATE.value.choiceId);
    if (scr.type === 'mastery_gate') return Boolean(STATE.mastery.checked);
    if (scr.type === 'mastery_remedial') return Boolean(STATE.mastery.remedialReviewed);
    if (scr.type === 'mastery_recheck') return Boolean(STATE.mastery.recheckAttempted);
    return false;
  }

  function refreshFooterNextCue(scr) {
    const footer = document.querySelector('#screenCard .card-footer');
    if (!footer) return;
    const nextWrap = footer.querySelector('.next-wrap');
    if (!nextWrap) return;
    const nextBtn = nextWrap.querySelector('.btn-primary');
    const ready = isScreenReadyForNext(scr);
    const hand = nextWrap.querySelector('#footerNextHand');
    if (ready && !hand && nextBtn) {
      nextBtn.insertAdjacentHTML('beforebegin', modernPointerHtml('footerNextHand', 'right', 'guide-hand'));
    } else if (!ready && hand) {
      hand.remove();
    }
    if (nextBtn) nextBtn.classList.toggle('btn-next-ready', ready);
  }

  function maybeEvaluateBranchAfterFluency(scr) {
    if (!scr || scr.id !== 'scr_fluency_tf' || STATE.branchInjected) return;
    const fIdx = STATE.queue.indexOf('scr_fluency_tf');
    if (fIdx < 0) return;

    // Count mistakes/struggles across pre-reading vocab CCQ, reading labs, diagram, and fluency
    const mcqMistakes = Object.values(STATE.mcq).reduce((n, r) => n + Math.max(0, (r.wrongTexts || []).length), 0);
    const readWrong = Object.values(STATE.readLab).reduce((n, r) => n + Object.keys(r.wrongTexts || {}).length, 0);
    const fluencyErrors = STATE.fluency.wrongCount + STATE.fluency.hintUsedCount;
    const struggleTotal = mcqMistakes + readWrong + fluencyErrors;

    if (struggleTotal >= 2) {
      STATE.branchInjected = 'boost_scan';
      STATE.queue.splice(fIdx + 1, 0, 'boost_scan');
      telemetry.track({
        stage_id: 'stage_5_adaptive',
        activity_id: scr.id,
        objective_id: scr.objective_id,
        action_type: 'adaptive_scaffold_triggered',
        response_payload: { branch: 'boost_scan', path_color: 'remedial_amber', struggle_signals: struggleTotal }
      });
    } else {
      STATE.branchInjected = 'challenge_crossing';
      STATE.queue.splice(fIdx + 1, 0, 'challenge_crossing');
      telemetry.track({
        stage_id: 'stage_5_adaptive',
        activity_id: scr.id,
        objective_id: scr.objective_id,
        action_type: 'adaptive_challenge_unlocked',
        response_payload: { branch: 'challenge_crossing', path_color: 'challenge_purple', struggle_signals: struggleTotal }
      });
    }
  }

  function navigate(delta) {
    stopAllAudio();
    clearAsyncVisuals();
    STATE.cursor = Math.max(0, Math.min(STATE.queue.length - 1, STATE.cursor + delta));
    const scr = getScreenDef(STATE.queue[STATE.cursor]);
    if (!isScreenReadyForNext(scr)) delete STATE.guidedScreens[scr.id];
    telemetry.track({
      stage_id: scr.stage_id,
      activity_id: scr.id,
      objective_id: scr.objective_id || null,
      action_type: 'screen_entered',
      response_payload: { screen_index: STATE.cursor + 1, total_screens: STATE.queue.length }
    });
    if (scr.type === 'finale') {
      if (global.SCORM) global.SCORM.ev('cert');
      telemetry.track({
        stage_id: scr.stage_id,
        activity_id: 'lesson_complete',
        action_type: 'lesson_completed',
        response_payload: telemetry.getSnapshot()
      });
    }
    renderCurrentScreen();
  }

  // --- Screen Renderers ---

  // 1. Story Hook (Full Slide + Smooth Zoom into TRAVEL GUIDE Sign)
  function renderHookValley(body, scr) {
    startTimer(scr.id);
    let zooming = false;

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-core">${esc(scr.badge)}</span>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="cue-pill">${esc(scr.cue)}</span>
          <button type="button" class="mini-step-btn" id="replayHookBtn">🔊 Hear Welcome</button>
        </div>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="situation-full-stage">
        <div class="scene-frame" id="tripSceneFrame">
          <img src="${esc(scr.image)}" id="tripSceneImg" alt="Mountain valley with road, boat, tunnel, bridge, and TRAVEL GUIDE sign" class="scene-img" />
          <button type="button" class="sign-hotspot sign-spotlight" id="tapSignBtn" title="Tap the TRAVEL GUIDE sign">
            <span>🔍 Read Guide Sign</span>
          </button>
          ${modernPointerHtml('tripHandCue', 'right', 'hand-cue cue-spotlight', 'left:57%;top:53%;')}
          <div class="situation-float-bar action-ready" id="signActionBanner">
            <div>
              <div class="situation-float-speaker">Ajyal Guide</div>
              <div class="situation-float-line">${esc(scr.welcomeLine)}</div>
            </div>
            <span style="font-size:1.3rem;flex-shrink:0;">🧭</span>
          </div>
        </div>
      </div>
    `;

    const playWelcome = () => playStudioAudio(scr.guideAudio, body.querySelector('#replayHookBtn'), { mode: 'user' });
    body.querySelector('#replayHookBtn').onclick = playWelcome;

    onSituationIntroDone = () => {
      if (STATE.queue[STATE.cursor] === scr.id && !STATE.hookPlayed) {
        STATE.hookPlayed = true;
        playWelcome();
      }
    };
    if (STATE.introDone && !STATE.hookPlayed) {
      STATE.hookPlayed = true;
      machineTimers.push(setTimeout(playWelcome, 200));
    }

    const signBtn = body.querySelector('#tapSignBtn');
    signBtn.onclick = () => {
      if (zooming) return;
      zooming = true;
      stopAllAudio();
      const img = body.querySelector('#tripSceneImg');
      const hc = body.querySelector('#tripHandCue');
      if (hc) hc.style.display = 'none';
      signBtn.style.opacity = '0';
      if (img) img.classList.add('zooming-to-sign');
      machineTimers.push(setTimeout(() => navigate(1), isReducedMotion() ? 200 : 1050));
    };
  }

  // 2. Eye-Level Travel Guide Signboard + Before-Reading Prediction
  function renderHookSignPredict(body, scr) {
    startTimer(scr.id);
    const chosen = STATE.prediction;

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-core">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="predict-split">
        <div class="sign-monument-stage">
          <img src="${esc(scr.image)}" alt="Eye-level view in front of TRAVEL GUIDE board" class="sign-monument-img" />
          <div class="sign-board-mounted sign-predict-panel">
            <div class="sign-plaque-hdr">
              <span>🌍 ${esc(scr.factBadge)}</span>
              <button type="button" class="audio-btn" id="factListenBtn" style="padding:3px 9px;font-size:0.74rem;">🔊 Listen</button>
            </div>
            <div style="font-size:clamp(0.84rem, 1.05vw, 1.02rem);font-weight:800;line-height:1.35;color:#fff;">
              “${esc(scr.factText)}”
            </div>
            <div class="sign-fact-pill">
              <span>🧭 Today’s Question:</span>
              <span>Why build tunnels &amp; bridges?</span>
            </div>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <p class="q-prompt-lg" style="margin:0;">${esc(scr.prompt)}</p>
          <div class="options-col" id="predOpts"></div>
          <div id="predFb"></div>
        </div>
      </div>
    `;

    body.querySelector('#factListenBtn').onclick = (e) => {
      playStudioAudio(scr.factAudio, e.currentTarget, { mode: 'user' });
    };

    const optCol = body.querySelector('#predOpts');
    scr.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opt-btn' + (chosen === opt.id ? ' correct' : '');
      btn.innerHTML = `<span class="opt-btn-inner"><span class="opt-svg-icon">${getSvgIcon(opt.icon)}</span><span>${esc(opt.label)}</span></span>`;
      btn.onclick = () => {
        STATE.prediction = opt.id;
        telemetry.setInitialPrediction(opt.label);
        telemetry.track({
          stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id,
          action_type: 'prediction_saved', is_correct: true,
          response_payload: { prediction_id: opt.id, text: opt.label }, duration_ms: elapsedMs(scr.id)
        });
        showPraise('Prediction saved!', false);
        playStudioAudio('praise_spot_on', null, { mode: 'user' });
        renderCurrentScreen();
      };
      optCol.appendChild(btn);
    });

    if (chosen) {
      const found = scr.options.find((o) => o.id === chosen);
      if (found) {
        body.querySelector('#predFb').innerHTML = `<div class="feedback-box ok"><span>🧭</span><div>${esc(found.feedback)}</div></div>`;
      }
    }
  }

  // 3. Blocking Vocabulary Pre-Teach (Meaning -> Form -> Use)
  function renderVocabShowcase(body, scr) {
    startTimer(scr.id);
    const cardsHtml = scr.cards.map((c) => {
      if (!STATE.vocab[c.id]) STATE.vocab[c.id] = { tab: 'meaning', heard: false };
      const st = STATE.vocab[c.id];
      const panelText =
        st.tab === 'meaning'
          ? `Meaning: ${c.meaning}`
          : st.tab === 'form'
            ? `Form: ${c.pos} • ${c.syllables}`
            : `Example: "${c.useSentence}"`;
      return `
        <div class="vocab-card${st.heard ? ' vocab-heard' : ''}" data-card-id="${esc(c.id)}">
          <div class="vocab-img-wrap">
            <img src="${esc(c.image)}" alt="${esc(c.word)} illustration" />
            <span class="vocab-word-tag">${esc(c.word)}</span>
            <span class="vocab-pos-tag">${esc(c.pos)}</span>
          </div>
          <div class="vocab-body">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <strong style="color:var(--navy);font-size:1rem;">${esc(c.word)}</strong>
              <button type="button" class="audio-btn voc-hear-btn" data-hear="${esc(c.id)}">🔊 ${st.heard ? 'Replay' : 'Listen'}</button>
            </div>
            <div class="mfu-strip">
              <button type="button" class="mfu-btn${st.tab === 'meaning' ? ' active' : ''}" data-card="${esc(c.id)}" data-tab="meaning">1. Meaning</button>
              <button type="button" class="mfu-btn${st.tab === 'form' ? ' active' : ''}" data-card="${esc(c.id)}" data-tab="form">2. Form</button>
              <button type="button" class="mfu-btn${st.tab === 'use' ? ' active' : ''}" data-card="${esc(c.id)}" data-tab="use">3. Use</button>
            </div>
            <div class="mfu-panel">${esc(panelText)}</div>
          </div>
        </div>
      `;
    }).join('');

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-core">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="vocab-grid">${cardsHtml}</div>
    `;

    body.querySelectorAll('.mfu-btn').forEach((btn) => {
      btn.onclick = () => {
        const cid = btn.dataset.card;
        const tab = btn.dataset.tab;
        STATE.vocab[cid].tab = tab;
        STATE.vocab[cid].heard = true;
        renderCurrentScreen();
      };
    });

    body.querySelectorAll('.voc-hear-btn').forEach((btn) => {
      btn.onclick = () => {
        const cid = btn.dataset.hear;
        const card = scr.cards.find((x) => x.id === cid);
        STATE.vocab[cid].heard = true;
        telemetry.track({
          stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id,
          action_type: 'vocab_card_explored', is_correct: true,
          response_payload: { word: card.word }, duration_ms: elapsedMs(scr.id)
        });
        playStudioAudio(card.audio, btn, { mode: 'user' });
        refreshFooterNextCue(scr);
        btn.textContent = '🔊 Replay';
        btn.closest('.vocab-card').classList.add('vocab-heard');
      };
    });
  }

  // 4. Shared Diagnostic Single-Question MCQ (CCQs, ICQ, Independent Mastery)
  function renderMcqScreen(body, scr) {
    startTimer(scr.id);
    if (!STATE.mcq[scr.id]) {
      STATE.mcq[scr.id] = { attempts: 0, wrongTexts: [], solved: false, locked: false, fb: null, kind: null };
    }
    const st = STATE.mcq[scr.id];
    const maxAttempts = scr.maxAttempts || 2;
    const isMast = Boolean(scr.isMastery);

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-${esc(scr.pathType || 'core')}">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue || '')}</span>
      </div>
    `;

    let host = body;
    if (scr.image) {
      const split = document.createElement('div');
      split.className = 'mcq-split';
      split.innerHTML = `
        <div class="mcq-stage-frame">
          <img src="${esc(scr.image)}" alt="${esc(scr.title)}" class="mcq-stage-img" />
        </div>
        <div class="mcq-q-col" id="mcqQCol"></div>
      `;
      body.appendChild(split);
      host = split.querySelector('#mcqQCol');
    }

    const qRow = document.createElement('div');
    qRow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;';
    qRow.innerHTML = `<p class="q-prompt-lg" style="margin:0;flex:1;">${esc(scr.prompt)}</p>`;
    if (scr.guideAudio) {
      const hb = document.createElement('button');
      hb.type = 'button';
      hb.className = 'audio-btn';
      hb.textContent = '🔊 Hear Question';
      hb.onclick = () => playStudioAudio(scr.guideAudio, hb, { mode: 'user' });
      qRow.appendChild(hb);
    }
    host.appendChild(qRow);

    const optCol = document.createElement('div');
    optCol.className = 'options-col';
    optCol.style.marginTop = '10px';
    host.appendChild(optCol);

    const fbHost = document.createElement('div');
    host.appendChild(fbHost);

    scr.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opt-btn';
      if (st.locked && opt.isCorrect && !isMast) btn.classList.add('correct');
      if (st.locked && isMast && st.wrongTexts.includes(opt.text)) btn.classList.add('wrong');
      if (st.locked && isMast && st.solved && opt.isCorrect) btn.classList.add('correct');
      if (st.wrongTexts.includes(opt.text)) btn.classList.add('wrong');
      btn.disabled = st.locked || st.wrongTexts.includes(opt.text);
      btn.innerHTML = `<span class="opt-btn-inner"><span class="opt-svg-icon">${getSvgIcon(opt.icon)}</span><span>${esc(opt.text)}</span></span>`;

      btn.onclick = () => {
        if (st.locked) return;
        st.attempts += 1;
        if (opt.isCorrect) {
          st.solved = true;
          st.locked = true;
          st.kind = 'ok';
          st.fb = isMast ? 'Answer saved. Click Continue when ready!' : (opt.feedback || 'Spot on!');
          if (!isMast) {
            showPraise('Great work!', false);
            playStudioAudio('praise_spot_on', null, { mode: 'user' });
          } else {
            playStudioAudio('praise_great_job', null, { mode: 'user' });
          }
        } else {
          st.wrongTexts.push(opt.text);
          if (isMast || st.attempts >= maxAttempts) {
            st.locked = true;
            st.kind = isMast ? 'ok' : 'hint';
            st.fb = isMast
              ? 'Answer saved. Click Continue when ready!'
              : (opt.hint || 'Check the key clue above before moving on!');
          } else {
            st.kind = 'hint';
            st.fb = opt.hint || 'Look closely at the clues and try again!';
            playStudioAudio('try_again_clue', null, { mode: 'user' });
          }
        }
        telemetry.track({
          stage_id: scr.stage_id,
          activity_id: scr.id,
          objective_id: scr.objective_id,
          action_type: 'attempt_submitted',
          attempt_number: st.attempts,
          used_hint: st.attempts > 1,
          is_correct: Boolean(opt.isCorrect),
          misconception_code: opt.misconceptionCode || null,
          response_payload: { choice: opt.text },
          duration_ms: elapsedMs(scr.id)
        });
        renderCurrentScreen();
      };
      optCol.appendChild(btn);
    });

    if (st.fb) {
      fbHost.innerHTML = `<div class="feedback-box ${st.kind === 'ok' ? 'ok' : 'hint'}"><span>${st.kind === 'ok' ? '🌟' : '💡'}</span><div>${esc(st.fb)}</div></div>`;
    }
  }

  // 5. Gist Scan Screen (Task Before Text + Skim Headings Peek)
  function renderGistScan(body, scr) {
    startTimer(scr.id);
    const gs = STATE.gist;

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-core">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <h2 class="screen-title" style="margin:0;">${esc(scr.title)}</h2>
        <button type="button" class="mini-step-btn" id="gistPeekBtn">
          ${gs.peekOpen ? '👁 Hide Headings Skim' : '👁 Skim Headings & Photos'}
        </button>
      </div>
      <div class="gist-skim-card" ${gs.peekOpen ? '' : 'hidden'}>
        <strong style="color:var(--navy);font-size:0.86rem;">Quick Skim — Headings &amp; Labels Preview (PB pp. 40–41):</strong>
        <div class="gist-headings-row">
          ${scr.skimTiles.map((t) => `<div class="gist-pill-tile"><div>${esc(t.head)}</div><div style="font-size:0.76rem;color:var(--muted);font-weight:600;margin-top:3px;">${esc(t.note)}</div></div>`).join('')}
        </div>
      </div>
      <p class="q-prompt-lg" style="margin-top:10px;">${esc(scr.prompt)}</p>
      <div class="options-col" id="gistOpts"></div>
      <div id="gistFb"></div>
    `;

    body.querySelector('#gistPeekBtn').onclick = () => {
      gs.peekOpen = !gs.peekOpen;
      renderCurrentScreen();
    };

    const col = body.querySelector('#gistOpts');
    scr.options.forEach((opt) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt-btn';
      if (gs.locked && opt.isCorrect) b.classList.add('correct');
      if (gs.wrongTexts.includes(opt.text)) b.classList.add('wrong');
      b.disabled = gs.locked || gs.wrongTexts.includes(opt.text);
      b.innerHTML = `<span class="opt-btn-inner"><span class="opt-svg-icon">${getSvgIcon(opt.icon)}</span><span>${esc(opt.text)}</span></span>`;
      b.onclick = () => {
        if (gs.locked) return;
        gs.attempts += 1;
        if (opt.isCorrect) {
          gs.solved = true;
          gs.locked = true;
          gs.kind = 'ok';
          gs.fb = opt.feedback;
          showPraise('Great gist reading!', false);
          playStudioAudio('praise_spot_on', null, { mode: 'user' });
        } else {
          gs.wrongTexts.push(opt.text);
          gs.kind = 'hint';
          gs.fb = opt.hint;
          playStudioAudio('try_again_clue', null, { mode: 'user' });
        }
        telemetry.track({
          stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id,
          action_type: 'attempt_submitted', attempt_number: gs.attempts,
          is_correct: Boolean(opt.isCorrect), misconception_code: opt.misconceptionCode || null,
          response_payload: { choice: opt.text }, duration_ms: elapsedMs(scr.id)
        });
        renderCurrentScreen();
      };
      col.appendChild(b);
    });
    if (gs.fb) {
      body.querySelector('#gistFb').innerHTML = `<div class="feedback-box ${gs.kind === 'ok' ? 'ok' : 'hint'}"><span>${gs.kind === 'ok' ? '🌟' : '💡'}</span><div>${esc(gs.fb)}</div></div>`;
    }
  }

  // 6. While-Reading Split Lab (Text & Visual Sim Always Visible Alongside Sequenced Questions)
  function renderReadingLab(body, scr) {
    startTimer(scr.id);
    ensureAnimAssets();

    if (!STATE.readLab[scr.id]) {
      STATE.readLab[scr.id] = {
        qIdx: 0,
        activeTabId: scr.tabs ? scr.tabs[0].id : null,
        activeHotspotId: scr.hotspots ? scr.hotspots[0].id : null,
        solvedQs: {},
        wrongTexts: {},
        fb: null,
        kind: null
      };
    }
    const st = STATE.readLab[scr.id];
    const qs = scr.questions || [];
    const curQ = qs[st.qIdx] || qs[0];
    if (curQ && curQ.tabId && !st.tabManuallyPicked) {
      st.activeTabId = curQ.tabId;
    }
    const activeTab = scr.tabs ? (scr.tabs.find((t) => t.id === st.activeTabId) || scr.tabs[0]) : null;
    const passageLines = activeTab ? activeTab.lines : scr.lines;
    const readAlongAudio = activeTab ? activeTab.audio : scr.audio;
    const readAlongLabel = activeTab ? activeTab.audioLabel : scr.audioLabel;
    const isSolved = Boolean(st.solvedQs[curQ.id]);

    // Determine which line highlights as evidence clue when question solved or hint shown
    const clueIdx = curQ && typeof curQ.clueIdx === 'number' && (!curQ.tabId || curQ.tabId === activeTab.id)
      ? (st.solvedQs[curQ.id] || (st.wrongTexts[curQ.id] && st.wrongTexts[curQ.id].length > 0) ? curQ.clueIdx : -1)
      : -1;

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-core">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="reading-split">
        <div class="passage-pane">
          <div class="sim-toolbar">
            ${
              scr.tabs
                ? `<div class="sim-tab-group">${scr.tabs.map((t) => `<button type="button" class="sim-tab-btn${t.id === activeTab.id ? ' active' : ''}" data-rtab="${esc(t.id)}">${esc(t.label)}</button>`).join('')}</div>`
                : `<strong style="color:var(--navy);font-size:0.86rem;">Interactive TBM Cutaway Simulation</strong>`
            }
            <button type="button" class="audio-btn" id="readAlongBtn">${esc(readAlongLabel)}</button>
          </div>
          <div class="passage-visual-box" id="readVisualBox">
            ${
              scr.mode === 'bridges'
                ? `<img src="${esc(activeTab.image)}" alt="${esc(activeTab.label)}" />`
                : `<canvas id="readSimCanvas" width="1280" height="714"></canvas>`
            }
            ${
              scr.mode === 'tbm' && scr.hotspots
                ? `<div class="tbm-hotspot-overlay">${scr.hotspots.map((h) => `<button type="button" class="tbm-hot-btn${st.activeHotspotId === h.id ? ' active' : ''}" data-hs="${esc(h.id)}" style="left:${h.left}%;top:${h.top}%;">${esc(h.label)}</button>`).join('')}</div>`
                : ''
            }
          </div>
          ${
            scr.mode === 'bridges' && activeTab
              ? `<div class="bridge-strength-meter">
                   <span>Span &amp; Weight Capacity:</span>
                   <div class="span-bar-wrap"><div class="span-bar-fill" style="width:${activeTab.spanPct}%;background:${activeTab.spanColor};"></div></div>
                   <span style="color:${activeTab.spanColor};">${esc(activeTab.spanLabel)}</span>
                 </div>`
              : ''
          }
          <div class="passage-text-box" aria-label="Pupil's Book Passage">
            ${passageLines.map((ln, idx) => `<div class="read-line${idx === clueIdx ? ' clue-highlight' : ''}">${esc(ln)}</div>`).join('')}
          </div>
        </div>

        <div class="seq-q-pane">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <strong style="color:var(--navy);font-size:0.86rem;">Comprehension Check (Text Order)</strong>
            <div class="seq-dots-row">
              ${qs.map((q, qi) => `<button type="button" class="seq-dot${qi === st.qIdx ? ' active' : ''}${st.solvedQs[q.id] ? ' done' : ''}" data-qidx="${qi}">Q${qi + 1}${st.solvedQs[q.id] ? ' ✓' : ''}</button>`).join('')}
            </div>
          </div>
          <p class="q-prompt-lg" style="margin:2px 0;">${esc(curQ.prompt)}</p>
          <div class="options-col" id="readQOpts"></div>
          <div id="readQFb"></div>
        </div>
      </div>
    `;

    // Wire tabs
    body.querySelectorAll('.sim-tab-btn').forEach((b) => {
      b.onclick = () => {
        st.activeTabId = b.dataset.rtab;
        st.tabManuallyPicked = true;
        renderCurrentScreen();
      };
    });

    // Wire read-along button
    body.querySelector('#readAlongBtn').onclick = (e) => {
      playStudioAudio(readAlongAudio, e.currentTarget, { mode: 'user' });
    };

    // Wire TBM hotspots
    body.querySelectorAll('.tbm-hot-btn').forEach((b) => {
      b.onclick = () => {
        st.activeHotspotId = b.dataset.hs;
        const h = scr.hotspots.find((x) => x.id === st.activeHotspotId);
        if (h) {
          st.fb = `${h.partTitle}: ${h.detail}`;
          st.kind = 'hint';
        }
        renderCurrentScreen();
      };
    });

    // Wire sequenced question selector dots
    body.querySelectorAll('.seq-dot').forEach((d) => {
      d.onclick = () => {
        st.qIdx = Number(d.dataset.qidx);
        st.tabManuallyPicked = false;
        st.fb = null;
        renderCurrentScreen();
      };
    });

    // Wire MCQ options for active question
    const optCol = body.querySelector('#readQOpts');
    const qWrongs = st.wrongTexts[curQ.id] || [];
    curQ.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opt-btn';
      if (isSolved && opt.isCorrect) btn.classList.add('correct');
      if (qWrongs.includes(opt.text)) btn.classList.add('wrong');
      btn.disabled = isSolved || qWrongs.includes(opt.text);
      btn.innerHTML = `<span class="opt-btn-inner"><span class="opt-svg-icon">${getSvgIcon(opt.icon)}</span><span>${esc(opt.text)}</span></span>`;
      btn.onclick = () => {
        if (isSolved) return;
        const attemptNum = qWrongs.length + 1;
        if (opt.isCorrect) {
          st.solvedQs[curQ.id] = true;
          st.fb = opt.feedback;
          st.kind = 'ok';
          showPraise('Great reading!', false);
          playStudioAudio('praise_spot_on', null, { mode: 'user' });
          // Auto-advance to next unsolved Q after brief delay
          const nextIdx = qs.findIndex((q) => !st.solvedQs[q.id]);
          if (nextIdx >= 0 && nextIdx !== st.qIdx) {
            machineTimers.push(setTimeout(() => {
              st.qIdx = nextIdx;
              st.tabManuallyPicked = false;
              st.fb = null;
              renderCurrentScreen();
            }, 950));
          }
        } else {
          if (!st.wrongTexts[curQ.id]) st.wrongTexts[curQ.id] = [];
          st.wrongTexts[curQ.id].push(opt.text);
          st.fb = opt.hint;
          st.kind = 'hint';
          playStudioAudio('try_again_clue', null, { mode: 'user' });
        }
        telemetry.track({
          stage_id: scr.stage_id,
          activity_id: `${scr.id}_${curQ.id}`,
          objective_id: scr.objective_id,
          action_type: 'attempt_submitted',
          attempt_number: attemptNum,
          used_hint: attemptNum > 1,
          is_correct: Boolean(opt.isCorrect),
          misconception_code: opt.misconceptionCode || null,
          response_payload: { choice: opt.text },
          duration_ms: elapsedMs(scr.id)
        });
        renderCurrentScreen();
      };
      optCol.appendChild(btn);
    });

    if (st.fb) {
      body.querySelector('#readQFb').innerHTML = `<div class="feedback-box ${st.kind === 'ok' ? 'ok' : 'hint'}"><span>${st.kind === 'ok' ? '🌟' : '💡'}</span><div>${esc(st.fb)}</div></div>`;
    }

    // Start live Canvas loop for Tunnels or TBM
    const cvs = body.querySelector('#readSimCanvas');
    if (cvs) {
      const ctx = cvs.getContext('2d');
      PT.lastT = 0;
      const loop = (now) => {
        if (!document.body.contains(cvs)) { animRafId = null; return; }
        if (scr.mode === 'tunnels') drawTunnelCutAndCoverCanvas(ctx, now, activeTab.id);
        else if (scr.mode === 'tbm') drawTbmPhysicsCanvas(ctx, now, st.activeHotspotId);
        animRafId = requestAnimationFrame(loop);
      };
      animRafId = requestAnimationFrame(loop);
    }
  }

  // 7. Diagram Literacy Matcher (PB p. 42 Ex. 3: diagram, labels, caption)
  function renderDiagramMatcher(body, scr) {
    startTimer(scr.id);
    const dm = STATE.diagram;
    const allSolved = Object.keys(dm.placed).length === scr.slots.length;

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-core">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="diagram-match-split">
        <div class="diagram-svg-card">
          <svg viewBox="0 0 420 250" width="100%" style="max-width:420px;display:block;margin:0 auto;" aria-label="Explanation diagram showing crane lowering a concrete tube with labels and caption">
            <rect x="0" y="0" width="420" height="250" rx="14" fill="#f0f7ff"/>
            <!-- Trench ground -->
            <rect x="18" y="168" width="135" height="36" rx="4" fill="#b4834e"/>
            <rect x="275" y="168" width="127" height="36" rx="4" fill="#b4834e"/>
            <path d="M153 168 L153 204 L275 204 L275 168" fill="#e5d5be" stroke="#855b2f" stroke-width="2"/>
            <!-- Crane silhouette -->
            <rect x="52" y="142" width="54" height="26" rx="6" fill="#f59e0b" stroke="#0f172a" stroke-width="2"/>
            <path d="M78 142 L195 36 L204 42 L95 142 Z" fill="#fbbf24" stroke="#0f172a" stroke-width="2"/>
            <line x1="198" y1="40" x2="198" y2="122" stroke="#1e293b" stroke-width="2.5"/>
            <!-- Tube -->
            <ellipse cx="198" cy="144" rx="44" ry="18" fill="#cbd5e1" stroke="#334155" stroke-width="2.5"/>
            <ellipse cx="240" cy="144" rx="12" ry="18" fill="#94a3b8" stroke="#334155" stroke-width="2.5"/>
            <!-- Number 1 Callout (Diagram) -->
            <circle cx="36" cy="84" r="14" fill="#1d5bd6"/>
            <text x="36" y="89" text-anchor="middle" fill="#fff" font-size="13" font-weight="bold">1</text>
            <line x1="50" y1="84" x2="108" y2="105" stroke="#1d5bd6" stroke-width="2" stroke-dasharray="4 3"/>
            <!-- Number 2 Tags (Labels) -->
            <rect x="284" y="34" width="66" height="24" rx="5" fill="#475569"/>
            <text x="317" y="51" text-anchor="middle" fill="#fff" font-size="12" font-style="italic">crane</text>
            <rect x="284" y="96" width="66" height="24" rx="5" fill="#475569"/>
            <text x="317" y="113" text-anchor="middle" fill="#fff" font-size="12" font-style="italic">tube</text>
            <circle cx="384" cy="75" r="14" fill="#c81e3d"/>
            <text x="384" y="80" text-anchor="middle" fill="#fff" font-size="13" font-weight="bold">2</text>
            <line x1="284" y1="46" x2="175" y2="66" stroke="#334155" stroke-width="1.8"/>
            <line x1="284" y1="108" x2="236" y2="132" stroke="#334155" stroke-width="1.8"/>
            <!-- Number 3 Caption -->
            <text x="195" y="230" text-anchor="middle" fill="#0f172a" font-size="12.5" font-style="italic" font-weight="600">The tubes are carefully lowered by crane.</text>
            <circle cx="378" cy="226" r="14" fill="#138a5b"/>
            <text x="378" y="231" text-anchor="middle" fill="#fff" font-size="13" font-weight="bold">3</text>
          </svg>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${scr.slots.map((sl, i) => {
              const placed = dm.placed[sl.num];
              const cls = 'diag-slot-btn' + (placed ? ' solved' : i === dm.activeSlot ? ' active' : '');
              return `<button type="button" class="${cls}" data-slot-idx="${i}"><span><strong>${sl.num}.</strong> ${esc(sl.desc)}</span><span style="padding:3px 10px;border-radius:999px;background:#fff;border:1px solid #cbd5e1;">${esc(placed || 'Tap & match')}</span></button>`;
            }).join('')}
          </div>
          <div class="diag-chip-row">
            ${scr.words.map((w) => `<button type="button" class="diag-word-chip${dm.usedWords[w] ? ' used' : ''}" data-dword="${esc(w)}" ${dm.usedWords[w] || allSolved ? 'disabled' : ''}>${esc(w)}</button>`).join('')}
          </div>
          ${dm.okMsg ? `<div class="feedback-box ok"><span>🌟</span><div>${esc(dm.okMsg)}</div></div>` : ''}
          ${dm.wrongMsg ? `<div class="feedback-box hint"><span>💡</span><div>${esc(dm.wrongMsg)}</div></div>` : ''}
        </div>
      </div>
    `;

    body.querySelectorAll('.diag-slot-btn').forEach((b) => {
      b.onclick = () => {
        dm.activeSlot = Number(b.dataset.slotIdx);
        dm.wrongMsg = null;
        renderCurrentScreen();
      };
    });

    body.querySelectorAll('.diag-word-chip').forEach((b) => {
      b.onclick = () => {
        const w = b.dataset.dword;
        const sl = scr.slots[dm.activeSlot];
        if (!sl || dm.placed[sl.num]) return;
        const isOk = w === sl.answer;
        if (isOk) {
          dm.placed[sl.num] = w;
          dm.usedWords[w] = true;
          dm.wrongMsg = null;
          dm.okMsg = sl.feedback;
          const nextOpen = scr.slots.findIndex((s) => !dm.placed[s.num]);
          if (nextOpen >= 0) dm.activeSlot = nextOpen;
          if (Object.keys(dm.placed).length === scr.slots.length) {
            showPraise('All 3 diagram parts matched!', false);
          }
          playStudioAudio('praise_spot_on', null, { mode: 'user' });
        } else {
          dm.wrongMsg = `Careful! Look at arrow ${sl.num} on the diagram — match what that arrow points to.`;
          dm.okMsg = null;
          playStudioAudio('try_again_clue', null, { mode: 'user' });
        }
        telemetry.track({
          stage_id: scr.stage_id, activity_id: `${scr.id}_${sl.num}`, objective_id: scr.objective_id,
          action_type: 'attempt_submitted', attempt_number: 1,
          is_correct: isOk, misconception_code: isOk ? null : 'DIAGRAM_PART_SWAP',
          response_payload: { slot: sl.num, picked: w }, duration_ms: elapsedMs(scr.id)
        });
        renderCurrentScreen();
      };
    });
  }

  // 8. Quick Fluency Round (True / False + Peek Text Clue + Adaptive Branch Trigger)
  function renderFluencyTf(body, scr) {
    startTimer(scr.id);
    const fl = STATE.fluency;
    const items = scr.items || [];
    const doneAll = Object.keys(fl.picked).length === items.length;
    if (doneAll) maybeEvaluateBranchAfterFluency(scr);

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-core">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="fluency-list">
        ${items.map((it) => {
          const picked = fl.picked[it.id];
          const hasPicked = picked !== undefined;
          const isOk = hasPicked && picked === it.answer;
          const isPeek = Boolean(fl.peeked[it.id]);
          const cls = 'fluency-card' + (hasPicked ? (isOk ? ' ok' : ' hint') : '');
          return `
            <div class="${cls}">
              <div style="font-weight:700;font-size:0.9rem;color:var(--navy);">${esc(it.statement)}</div>
              <div class="tf-btn-row">
                <button type="button" class="tf-pill${hasPicked && picked === true ? (it.answer === true ? ' picked-ok' : ' picked-wrong') : ''}" data-tf="${esc(it.id)}" data-val="true" ${hasPicked ? 'disabled' : ''}>True</button>
                <button type="button" class="tf-pill${hasPicked && picked === false ? (it.answer === false ? ' picked-ok' : ' picked-wrong') : ''}" data-tf="${esc(it.id)}" data-val="false" ${hasPicked ? 'disabled' : ''}>False</button>
                <button type="button" class="mini-step-btn" data-peek="${esc(it.id)}" style="margin-left:auto;">👁 Clue</button>
              </div>
              ${isPeek || (hasPicked && !isOk) ? `<div style="font-size:0.78rem;color:#7c3f00;font-weight:700;">📖 ${esc(it.clue)}</div>` : ''}
            </div>
          `;
        }).join('')}
      </div>
      ${
        doneAll
          ? `<div class="feedback-box ok" style="margin-top:10px;">
               <span>${STATE.branchInjected === 'challenge_crossing' ? '🟣' : '🟡'}</span>
               <div>${STATE.branchInjected === 'challenge_crossing' ? 'Smooth reading fluency! You unlocked the Master Engineer Challenge next!' : 'Great effort! Let us do a quick number & keyword scanning boost next!'}</div>
             </div>`
          : ''
      }
    `;

    body.querySelectorAll('[data-peek]').forEach((b) => {
      b.onclick = () => {
        if (!fl.peeked[b.dataset.peek]) {
          fl.peeked[b.dataset.peek] = true;
          fl.hintUsedCount += 1;
        }
        renderCurrentScreen();
      };
    });

    body.querySelectorAll('[data-tf]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.tf;
        const val = b.dataset.val === 'true';
        const item = items.find((x) => x.id === id);
        if (!item || fl.picked[id] !== undefined) return;
        fl.picked[id] = val;
        fl.attempts += 1;
        const isOk = val === item.answer;
        if (!isOk) fl.wrongCount += 1;
        telemetry.track({
          stage_id: scr.stage_id, activity_id: id, objective_id: scr.objective_id,
          action_type: 'attempt_submitted', attempt_number: 1,
          used_hint: Boolean(fl.peeked[id]), is_correct: isOk,
          misconception_code: isOk ? null : 'FLUENCY_TF_MISS',
          response_payload: { statement: item.statement, picked: val }, duration_ms: elapsedMs(scr.id)
        });
        if (Object.keys(fl.picked).length === items.length) {
          maybeEvaluateBranchAfterFluency(scr);
          playStudioAudio('praise_great_job', null, { mode: 'user' });
        }
        renderCurrentScreen();
      };
    });
  }

  // 9. Adaptive Remedial Scanner (Amber Path)
  function renderAdaptiveScanner(body, scr) {
    startTimer(scr.id);
    const items = scr.items || [];
    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-remedial">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div style="display:flex;flex-direction:column;gap:10px;">
        ${items.map((it) => {
          if (!STATE.scanner[it.id]) STATE.scanner[it.id] = { solved: false, wrongTokens: [], fb: null };
          const ss = STATE.scanner[it.id];
          return `
            <div class="scan-sentence-row">
              <strong style="color:var(--navy);font-size:0.92rem;">${esc(it.question)}</strong>
              <div style="display:flex;gap:7px;flex-wrap:wrap;">
                ${it.clueTokens.map((tk) => {
                  const cls = 'scan-token-btn' + (ss.solved && tk.isTarget ? ' ok' : ss.wrongTokens.includes(tk.text) ? ' wrong' : '');
                  return `<button type="button" class="${cls}" data-sitem="${esc(it.id)}" data-stext="${esc(tk.text)}" ${ss.solved ? 'disabled' : ''}>${esc(tk.text)}</button>`;
                }).join('')}
              </div>
              ${ss.fb ? `<div style="font-size:0.82rem;font-weight:700;color:${ss.solved ? '#0b5134' : '#91132a'};">${esc(ss.fb)}</div>` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;

    body.querySelectorAll('.scan-token-btn').forEach((b) => {
      b.onclick = () => {
        const it = items.find((x) => x.id === b.dataset.sitem);
        const ss = STATE.scanner[it.id];
        if (!it || ss.solved) return;
        const picked = b.dataset.stext;
        const tok = it.clueTokens.find((t) => t.text === picked);
        const isOk = Boolean(tok && tok.isTarget);
        if (isOk) {
          ss.solved = true;
          ss.fb = `✓ ${it.why}`;
          playStudioAudio('praise_spot_on', null, { mode: 'user' });
        } else {
          if (!ss.wrongTokens.includes(picked)) ss.wrongTokens.push(picked);
          ss.fb = 'Not that phrase — scan carefully for the exact number or location!';
          playStudioAudio('try_again_clue', null, { mode: 'user' });
        }
        telemetry.track({
          stage_id: scr.stage_id, activity_id: it.id, objective_id: scr.objective_id,
          action_type: 'attempt_submitted', attempt_number: 1,
          is_correct: isOk, response_payload: { picked }, duration_ms: elapsedMs(scr.id)
        });
        renderCurrentScreen();
      };
    });
  }

  // 10. Multi-Task Decision Renderer (Shared between Master Challenge [Purple] & HOTS Decision [After-Reading])
  function renderMultiTaskDecision(body, scr, stateMap, opts = {}) {
    startTimer(scr.id);
    if (!stateMap[scr.id]) stateMap[scr.id] = { activeIdx: 0, solved: {}, wrongTexts: {}, fb: null, kind: null };
    const st = stateMap[scr.id];
    const tasks = scr.tasks || [];
    const cur = tasks[st.activeIdx] || tasks[0];
    const isSolved = Boolean(st.solved[cur.id]);
    const wrongs = st.wrongTexts[cur.id] || [];

    let recallHtml = '';
    if (opts.showPredictionRecall && STATE.prediction) {
      const hookScr = getScreenDef('scr_hook_predict');
      const predObj = hookScr && hookScr.options.find((o) => o.id === STATE.prediction);
      if (predObj) {
        recallHtml = `<div class="prediction-recall-strip">🧭 <strong>Your Prediction at the Start:</strong> “${esc(predObj.label)}” — How does real text evidence compare?</div>`;
      }
    }

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-${esc(scr.pathType || 'challenge')}">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      ${recallHtml}
      <div style="display:flex;gap:8px;margin:8px 0;flex-wrap:wrap;">
        ${tasks.map((t, ti) => `<button type="button" class="seq-dot${ti === st.activeIdx ? ' active' : ''}${st.solved[t.id] ? ' done' : ''}" data-tidx="${ti}">Task ${ti + 1}${st.solved[t.id] ? ' ✓' : ''}</button>`).join('')}
      </div>
      <p class="q-prompt-lg">${esc(cur.prompt)}</p>
      <div class="options-col" id="mtOpts"></div>
      <div id="mtFb"></div>
    `;

    body.querySelectorAll('.seq-dot').forEach((d) => {
      d.onclick = () => { st.activeIdx = Number(d.dataset.tidx); st.fb = null; renderCurrentScreen(); };
    });

    const col = body.querySelector('#mtOpts');
    cur.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opt-btn';
      if (isSolved && opt.isCorrect) btn.classList.add('correct');
      if (wrongs.includes(opt.text)) btn.classList.add('wrong');
      btn.disabled = isSolved || wrongs.includes(opt.text);
      btn.innerHTML = `<span class="opt-btn-inner"><span class="opt-svg-icon">${getSvgIcon(opt.icon)}</span><span>${esc(opt.text)}</span></span>`;
      btn.onclick = () => {
        if (isSolved) return;
        if (opt.isCorrect) {
          st.solved[cur.id] = true;
          st.kind = 'ok';
          st.fb = opt.feedback;
          showPraise('Great engineering thinking!', false);
          playStudioAudio('praise_spot_on', null, { mode: 'user' });
          const nextOpen = tasks.findIndex((t) => !st.solved[t.id]);
          if (nextOpen >= 0 && nextOpen !== st.activeIdx) {
            machineTimers.push(setTimeout(() => { st.activeIdx = nextOpen; st.fb = null; renderCurrentScreen(); }, 950));
          }
        } else {
          if (!st.wrongTexts[cur.id]) st.wrongTexts[cur.id] = [];
          st.wrongTexts[cur.id].push(opt.text);
          st.kind = 'hint';
          st.fb = opt.hint;
          playStudioAudio('try_again_clue', null, { mode: 'user' });
        }
        telemetry.track({
          stage_id: scr.stage_id, activity_id: `${scr.id}_${cur.id}`, objective_id: scr.objective_id,
          action_type: 'attempt_submitted', attempt_number: wrongs.length + 1,
          is_correct: Boolean(opt.isCorrect), response_payload: { choice: opt.text }, duration_ms: elapsedMs(scr.id)
        });
        renderCurrentScreen();
      };
      col.appendChild(btn);
    });
    if (st.fb) {
      body.querySelector('#mtFb').innerHTML = `<div class="feedback-box ${st.kind === 'ok' ? 'ok' : 'hint'}"><span>${st.kind === 'ok' ? '🌟' : '💡'}</span><div>${esc(st.fb)}</div></div>`;
    }
  }

  // 11. Values Screen (Affective A1)
  function renderValueScreen(body, scr) {
    startTimer(scr.id);
    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-core">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="predict-split">
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div class="passage-visual-box">
            <img src="${esc(scr.image)}" alt="Historic 33-arch stone bridge across sunlit shallow river" />
          </div>
          <div class="context-banner" style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <span>${esc(scr.quote)}</span>
            <button type="button" class="audio-btn" id="valQuoteBtn">🔊 Listen</button>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div class="options-col" id="valOpts"></div>
          <div id="valFb"></div>
        </div>
      </div>
    `;
    body.querySelector('#valQuoteBtn').onclick = (e) => playStudioAudio(scr.guideAudio, e.currentTarget, { mode: 'user' });
    const vc = body.querySelector('#valOpts');
    scr.choices.forEach((ch) => {
      const sel = STATE.value.choiceId === ch.id;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt-btn' + (sel ? ' correct' : '');
      b.textContent = ch.title;
      b.onclick = () => {
        STATE.value.choiceId = ch.id;
        showPraise('Heart of a Careful Engineer!', false);
        playStudioAudio('praise_spot_on', null, { mode: 'user' });
        telemetry.track({
          stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id,
          objective_type: 'affective', action_type: 'affective_reflection_submitted', is_correct: true,
          response_payload: { choice_id: ch.id, tag: ch.tag }, duration_ms: elapsedMs(scr.id)
        });
        renderCurrentScreen();
      };
      vc.appendChild(b);
    });
    if (STATE.value.choiceId) {
      const picked = scr.choices.find((x) => x.id === STATE.value.choiceId);
      if (picked) {
        body.querySelector('#valFb').innerHTML = `<div class="feedback-box ok"><span>🏅</span><div><strong>${esc(picked.tag)}:</strong> ${esc(picked.response)}</div></div>`;
      }
    }
  }

  // 12. Mastery Action Gate + Conditional Remedial + Recheck (A3, A4, A6 — ZERO raw scores on student UI!)
  function computeInitialMasteryScore() {
    return ['scr_mast_1', 'scr_mast_2', 'scr_mast_3'].filter((id) => STATE.mcq[id] && STATE.mcq[id].solved).length;
  }

  function renderMasteryGate(body, scr) {
    startTimer(scr.id);
    const ms = STATE.mastery;
    const threshold = scr.passThreshold || 3;

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-mastery">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="mastery-gate-card">
        <p style="font-size:1.04rem;font-weight:700;color:var(--navy);margin:0 0 14px;">
          You finished all three independent reading checks! Tap below to verify your mission and unlock your next step.
        </p>
        ${
          !ms.checked
            ? `<button type="button" class="btn btn-accent" id="checkMasteryBtn" style="font-size:1.06rem;padding:12px 24px;">🎯 Verify My Reading Mission</button>`
            : ms.passedInitial
              ? `<div class="feedback-box ok" style="justify-content:center;font-size:1rem;">
                   <span>🏆</span>
                   <div><strong>Fantastic Mastery!</strong> You nailed every reading skill today — click Continue for your celebration!</div>
                 </div>`
              : `<div class="feedback-box hint" style="justify-content:center;font-size:0.98rem;">
                   <span>💛</span>
                   <div><strong>Almost there!</strong> Let us review three quick reading keys together, then try one rematch check!</div>
                 </div>`
        }
      </div>
    `;

    const chkBtn = body.querySelector('#checkMasteryBtn');
    if (chkBtn) {
      chkBtn.onclick = () => {
        const s = computeInitialMasteryScore();
        ms.checked = true;
        ms.initialScore = s;
        ms.passedInitial = s >= threshold;

        if (ms.passedInitial) {
          ms.finalStatus = 'mastered_first_try';
          telemetry.setFinalMasteryResult({
            status: 'mastered_first_try',
            initial_score: s,
            initial_total: 3,
            remedial_completed: false,
            recheck_passed: null
          });
          showPraise('Mastery Verified!', false);
          playStudioAudio(scr.passAudio, null, { mode: 'user' });
        } else {
          const gateIdx = STATE.queue.indexOf('scr_mastery_gate');
          if (gateIdx >= 0 && !STATE.queue.includes('scr_mastery_remedial')) {
            STATE.queue.splice(gateIdx + 1, 0, 'scr_mastery_remedial', 'scr_mastery_recheck');
          }
          playStudioAudio(scr.remedialAudio, null, { mode: 'user' });
        }
        renderCurrentScreen();
      };
    }
  }

  function renderMasteryRemedial(body, scr) {
    startTimer(scr.id);
    const ms = STATE.mastery;
    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-remedial">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="remedial-split">
        <div>
          <div class="machine-media-frame" style="min-height:200px;">
            <video id="remedialGuideVid" class="machine-media-el" src="${esc(scr.videoSrc)}" autoplay loop muted playsinline controls></video>
            <span class="machine-media-tag">Unit 3 Crossing Blueprint</span>
          </div>
          <div style="margin-top:8px;text-align:center;">
            <button type="button" class="audio-btn" id="remedialHearGuideBtn">🔊 Hear Blueprint Guide</button>
          </div>
        </div>
        <div class="remedial-steps-list">
          ${(scr.steps || []).map((st) => `
            <div class="remedial-step-item active-step" data-rstep="${st.num}">
              <span class="m-block ${esc(st.cls)}" style="padding:2px 8px;font-size:0.78rem;margin-right:6px;">Key ${st.num}</span>
              <strong style="color:var(--navy);font-size:0.94rem;">${esc(st.title)}</strong>
              <div style="font-size:0.82rem;color:var(--muted);margin-top:2px;">${esc(st.detail)}</div>
            </div>
          `).join('')}
          <button type="button" class="btn btn-primary" id="remedialReadyBtn" style="margin-top:4px;">
            ${ms.remedialReviewed ? '✓ Ready! Click Continue for Rematch →' : '✓ I Reviewed All 3 Keys — Ready for Rematch!'}
          </button>
        </div>
      </div>
    `;
    body.querySelector('#remedialHearGuideBtn').onclick = (e) => {
      ms.remedialReviewed = true;
      playStudioAudio(scr.guideAudio, e.currentTarget, { mode: 'user' });
      refreshFooterNextCue(scr);
    };
    body.querySelectorAll('.remedial-step-item').forEach((el) => {
      el.onclick = () => { ms.remedialReviewed = true; refreshFooterNextCue(scr); };
    });
    body.querySelector('#remedialReadyBtn').onclick = () => {
      ms.remedialReviewed = true;
      renderCurrentScreen();
    };
  }

  function renderMasteryRecheck(body, scr) {
    startTimer(scr.id);
    const ms = STATE.mastery;
    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-remedial">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div style="max-width:740px;margin:0 auto;">
        <p class="q-prompt-lg">${esc(scr.prompt)}</p>
        <div class="options-col" id="recheckOpts"></div>
        <div id="recheckFb"></div>
      </div>
    `;
    const col = body.querySelector('#recheckOpts');
    scr.options.forEach((opt) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt-btn';
      if (ms.recheckAttempted && ms.recheckPicked === opt.text) {
        b.classList.add(opt.isCorrect ? 'correct' : 'wrong');
      }
      b.disabled = ms.recheckAttempted;
      b.innerHTML = `<span class="opt-btn-inner"><span class="opt-svg-icon">${getSvgIcon(opt.icon)}</span><span>${esc(opt.text)}</span></span>`;
      b.onclick = () => {
        if (ms.recheckAttempted) return;
        ms.recheckAttempted = true;
        ms.recheckPicked = opt.text;
        ms.recheckPassed = Boolean(opt.isCorrect);
        ms.finalStatus = ms.recheckPassed ? 'mastered_after_remedial' : 'not_mastered';
        ms.feedback = opt.isCorrect
          ? opt.feedback
          : 'Great effort today! Keep practising with the 3 blueprint keys — let us finish with your Workbook mission.';

        telemetry.setFinalMasteryResult({
          status: ms.finalStatus,
          initial_score: ms.initialScore,
          initial_total: 3,
          remedial_completed: true,
          recheck_passed: ms.recheckPassed
        });
        if (ms.recheckPassed) {
          showPraise('Mastered After Review!', false);
          playStudioAudio('recheck_pass', null, { mode: 'user' });
        } else {
          playStudioAudio('finale_celebrate', null, { mode: 'user' });
        }
        renderCurrentScreen();
      };
      col.appendChild(b);
    });
    if (ms.recheckAttempted && ms.feedback) {
      // Gentle encouraging student feedback ONLY (zero failure/red badge per PEDAGOGY.md A6 — teacher report captures not_mastered)
      body.querySelector('#recheckFb').innerHTML = `<div class="feedback-box ${ms.recheckPassed ? 'ok' : 'hint'}"><span>${ms.recheckPassed ? '🌟' : '🧭'}</span><div>${esc(ms.feedback)}</div></div>`;
    }
  }

  // 13. Finale Celebration (Celebration Stars Here ONLY per A6 + Workbook pp. 22-23 Invitation + Teacher Report Access)
  function startFinaleCelebration() {
    stopFinaleCelebration();
    if (isReducedMotion()) return;

    const cvs = document.createElement('canvas');
    cvs.id = 'finaleCelebrateCanvas';
    cvs.className = 'finale-celebrate-canvas';
    cvs.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cvs);

    const vid = document.createElement('video');
    vid.id = 'finaleSparkSrcVid';
    vid.className = 'finale-spark-src';
    vid.src = 'assets/video/star_burst.mp4';
    vid.autoplay = true; vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = 'auto';
    vid.setAttribute('aria-hidden', 'true');
    document.body.appendChild(vid);
    vid.play().catch(() => {});

    const sparkPalette = ['#f2dc00', '#ffb81c', '#ffe66d', '#38bdf8', '#c81e3d', '#138a5b'];
    const particles = Array.from({ length: 38 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 37) % 100) / 100,
      vy: 0.0011 + (i % 5) * 0.0004,
      vx: ((i % 7) - 3) * 0.0003,
      size: 5 + (i % 6) * 2.1,
      phase: i * 0.55,
      color: sparkPalette[i % sparkPalette.length]
    }));

    const drawStar = (ctx, x, y, r, rot, color, alpha) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = color;
      ctx.beginPath();
      const inner = r * 0.32;
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : inner;
        const a = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const tick = (now) => {
      if (!document.getElementById('finaleCelebrateCanvas')) { celebrateRafId = null; return; }
      const w = Math.max(320, window.innerWidth || 1280);
      const h = Math.max(240, window.innerHeight || 800);
      if (cvs.width !== w || cvs.height !== h) { cvs.width = w; cvs.height = h; }
      const ctx = cvs.getContext('2d');
      ctx.clearRect(0, 0, w, h);
      const tSec = now * 0.001;
      particles.forEach((p, idx) => {
        p.x = (p.x + p.vx + 1) % 1;
        p.y = (p.y - p.vy + 1) % 1;
        const pulse = 0.45 + 0.55 * Math.sin(tSec * 2.4 + p.phase);
        drawStar(ctx, p.x * w, p.y * h, p.size * (0.8 + 0.35 * pulse), tSec * 0.7 + idx, p.color, 0.72 * (0.45 + 0.55 * pulse));
      });
      celebrateRafId = requestAnimationFrame(tick);
    };
    celebrateRafId = requestAnimationFrame(tick);
  }

  function renderFinale(body, scr) {
    const lmsName = global.SCORM && global.SCORM.name ? global.SCORM.name() : '';
    const titleText = lmsName ? `Well Done, ${lmsName}!` : scr.title;

    // Student screen shows ONLY celebratory qualitative Can-Do achievement + Celebration Stars + Workbook invitation (PEDAGOGY.md A6)
    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-mastery">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <div class="finale-hero-box">
        <div style="font-size:2.4rem;line-height:1;">🌟🏆🌟</div>
        <h2 class="screen-title" style="margin:8px 0 4px;">${esc(titleText)}</h2>
        <p style="margin:0;color:var(--muted);font-weight:700;font-size:0.96rem;">
          You completed every step of <em>Building for Travel</em> (Pupil’s Book pp. 40–42)!
        </p>
        <div class="finale-can-do-list">
          ${(scr.canDoSummary || []).map((line) => `<div class="finale-can-do-item">✓ ${esc(line)}</div>`).join('')}
        </div>
        <div class="wb-invite" style="margin-top:14px;">
          <span>📘</span>
          <span><strong>Next Practice Mission:</strong> Open <em>English World 5 Workbook pp. 22 &amp; 23</em> to apply your reading &amp; diagram skills independently!</span>
        </div>
        <div style="margin-top:12px;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;">
          ${modernPointerHtml('finaleReportHand', 'right', 'guide-hand inline-hand')}
          <button type="button" class="btn btn-accent" id="openTeacherReportBtn">📊 Teacher &amp; SCORM Report</button>
        </div>
      </div>
    `;
    body.querySelector('#openTeacherReportBtn').onclick = () => {
      STATE.drawerOpen = true;
      renderTelemetryDrawer();
    };
    startFinaleCelebration();
  }

  // --- Teacher-Only Report Drawer (Detailed Mastery Stats & not_mastered Flag Strictly Here) ---
  function renderTelemetryDrawer() {
    const drawer = document.getElementById('telemetryDrawer');
    drawer.classList.toggle('open', STATE.drawerOpen);
    const snap = telemetry.getSnapshot();
    const events = telemetry.events;
    const mr = snap.final_mastery_report;

    const mrSec = document.getElementById('tdMasterySummarySection');
    const mrHost = document.getElementById('tdMasteryBannerHost');
    if (mr && mrSec && mrHost) {
      mrSec.hidden = false;
      if (mr.status === 'mastered_first_try') {
        mrHost.innerHTML = `<div class="report-status-banner mastered"><span>Mastered (${mr.initial_score}/3 first check)</span><span>✓ Verified</span></div>`;
      } else if (mr.status === 'mastered_after_remedial') {
        mrHost.innerHTML = `<div class="report-status-banner mastered"><span>Mastered After Review (Initial ${mr.initial_score}/3 → Rematch Passed)</span><span>✓ Verified</span></div>`;
      } else {
        mrHost.innerHTML = `<div class="report-status-banner not-mastered"><span>not_mastered (Initial ${mr.initial_score}/3 • Rematch Unmet)</span><span>Needs Follow-Up</span></div>`;
      }
    } else if (mrSec) {
      mrSec.hidden = true;
    }

    const statusLabel = { mastered: 'Mastered', developing: 'With Support', needs_support: 'Needs Support', internalized: 'Reflected ✓', not_started: 'Pending' };
    document.getElementById('tdObjectivesList').innerHTML = snap.objectives.map((o) => `
      <div class="td-obj-row">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <strong>${esc(o.code)}: ${esc(o.title_en)}</strong>
          <span class="status-badge st-${esc(o.status)}">${esc(statusLabel[o.status] || o.status)} (${o.mastery_pct}%)</span>
        </div>
        <div style="font-size:0.73rem;color:#b8c7e4;margin-top:2px;">
          Attempts: ${o.attempts_total} | Hints: ${o.hints_used}
          ${o.misconceptions.length ? ' | Flags: ' + o.misconceptions.map((m) => `${m.code}(×${m.count})`).join(', ') : ''}
        </div>
      </div>
    `).join('');

    const lastEvt = events[events.length - 1] || null;
    document.getElementById('tdLastEventJson').textContent = lastEvt ? JSON.stringify(lastEvt, null, 2) : '// No events recorded yet';
    document.getElementById('tdSnapshotJson').textContent = JSON.stringify(snap, null, 2);
  }

  // --- Screen Dispatcher ---
  function renderCurrentScreen() {
    const total = STATE.queue.length;
    const idx = STATE.cursor;
    const scr = getScreenDef(STATE.queue[idx]);
    const pct = Math.round(((idx + 1) / total) * 100);

    // Subtle non-test step label & progress bar (no score/stars shown during lesson per A6)
    document.getElementById('progressLabel').textContent = `Mission ${idx + 1} / ${total}`;
    document.getElementById('progressFill').style.width = pct + '%';

    const card = document.getElementById('screenCard');
    const pathType = scr.pathType || (scr.isHots ? 'challenge' : scr.isMastery ? 'mastery' : 'core');
    card.className = 'screen-card theme-' + pathType;
    card.dataset.screenId = scr.id;
    card.dataset.screenType = scr.type;
    card.dataset.pathType = pathType;
    card.innerHTML = '';

    const body = document.createElement('div');
    body.className = 'screen-body';
    card.appendChild(body);

    if (scr.type === 'hook_valley') renderHookValley(body, scr);
    else if (scr.type === 'hook_sign_predict') renderHookSignPredict(body, scr);
    else if (scr.type === 'vocab_showcase') renderVocabShowcase(body, scr);
    else if (scr.type === 'mcq') renderMcqScreen(body, scr);
    else if (scr.type === 'gist_scan') renderGistScan(body, scr);
    else if (scr.type === 'reading_lab') renderReadingLab(body, scr);
    else if (scr.type === 'diagram_matcher') renderDiagramMatcher(body, scr);
    else if (scr.type === 'fluency_tf') renderFluencyTf(body, scr);
    else if (scr.type === 'adaptive_scanner') renderAdaptiveScanner(body, scr);
    else if (scr.type === 'adaptive_challenge') renderMultiTaskDecision(body, scr, STATE.challenge);
    else if (scr.type === 'hots_decision') renderMultiTaskDecision(body, scr, STATE.hots, { showPredictionRecall: true });
    else if (scr.type === 'value') renderValueScreen(body, scr);
    else if (scr.type === 'mastery_gate') renderMasteryGate(body, scr);
    else if (scr.type === 'mastery_remedial') renderMasteryRemedial(body, scr);
    else if (scr.type === 'mastery_recheck') renderMasteryRecheck(body, scr);
    else if (scr.type === 'finale') renderFinale(body, scr);

    const headBadge = body.querySelector('.screen-head .stage-badge');
    if (headBadge) headBadge.classList.add('badge-' + pathType);

    if (scr.id !== 'scr_hook_trip') {
      const head = body.querySelector('.screen-head');
      const badgeEl = head && head.querySelector('.stage-badge');
      if (head && badgeEl) {
        const leftWrap = document.createElement('div');
        leftWrap.style.cssText = 'display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;';
        head.insertBefore(leftWrap, badgeEl);
        leftWrap.appendChild(badgeEl);
        const gBtn = document.createElement('button');
        gBtn.type = 'button';
        gBtn.className = 'guide-pill-btn';
        gBtn.id = 'guideReplayBtn';
        gBtn.title = 'Hear teacher instructions';
        gBtn.setAttribute('aria-label', 'Hear teacher instructions');
        gBtn.innerHTML = `
          <span class="guide-avatar-wrap" aria-hidden="true">
            <img class="guide-avatar-img" src="assets/guide_character.png" alt="" />
          </span>
          <span class="guide-char-label">
            <span class="guide-eq" aria-hidden="true"><i></i><i></i><i></i></span>
            <span class="guide-char-idle">Listen</span>
            <span class="guide-char-live">Speaking…</span>
          </span>
        `;
        gBtn.onclick = () => triggerScreenGuide(scr, true);
        leftWrap.appendChild(gBtn);
      }
    }

    const footer = document.createElement('div');
    footer.className = 'card-footer';
    const prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'btn btn-secondary';
    prev.textContent = '← Back';
    prev.disabled = idx === 0;
    prev.onclick = () => navigate(-1);
    footer.appendChild(prev);

    if (idx < total - 1) {
      const readyNext = isScreenReadyForNext(scr);
      const nextWrap = document.createElement('div');
      nextWrap.className = 'next-wrap';
      if (readyNext) nextWrap.insertAdjacentHTML('beforeend', modernPointerHtml('footerNextHand', 'right', 'guide-hand'));
      const next = document.createElement('button');
      next.type = 'button';
      next.className = 'btn btn-primary' + (readyNext ? ' btn-next-ready' : '');
      next.textContent = 'Continue →';
      next.onclick = () => navigate(1);
      nextWrap.appendChild(next);
      footer.appendChild(nextWrap);
    } else {
      const fin = document.createElement('button');
      fin.type = 'button';
      fin.className = 'btn btn-accent';
      fin.textContent = '↺ Explore Again';
      fin.onclick = () => document.getElementById('tdResetBtn').click();
      footer.appendChild(fin);
    }
    card.appendChild(footer);

    if (global.gsap && !isReducedMotion() && lastAnimatedScreenId !== scr.id) {
      lastAnimatedScreenId = scr.id;
      global.gsap.from(card.querySelector('.screen-title'), { y: 6, opacity: 0.4, duration: 0.22, ease: 'power2.out', clearProps: 'transform,opacity' });
    }

    renderTelemetryDrawer();
    triggerScreenGuide(scr, false);
  }

  function dismissIntro() {
    const f = document.getElementById('introF');
    STATE.introDone = true;
    if (f) {
      f.classList.add('fade-out');
      setTimeout(() => { f.hidden = true; }, 290);
    }
    if (typeof onSituationIntroDone === 'function') onSituationIntroDone();
    else triggerScreenGuide(getScreenDef(STATE.queue[STATE.cursor]), false);
  }

  function init() {
    global.addEventListener('message', (e) => {
      if (e && e.data && e.data.ajyalIntro === 'start') dismissIntro();
    });
    const replayIntroBtn = document.getElementById('replayIntroHudBtn');
    if (replayIntroBtn) {
      replayIntroBtn.onclick = () => {
        const f = document.getElementById('introF');
        if (!f) return;
        stopAllAudio();
        f.hidden = false;
        f.classList.remove('fade-out');
        try { f.contentWindow.postMessage({ ajyalIntroCmd: 'replay' }, '*'); } catch (e) {}
      };
    }

    document.getElementById('soundToggleBtn').onclick = () => {
      STATE.soundEnabled = !STATE.soundEnabled;
      if (!STATE.soundEnabled) stopAllAudio();
      document.getElementById('soundToggleBtn').textContent = STATE.soundEnabled ? '🔊 Sound' : '🔇 Muted';
    };
    document.getElementById('telemetryToggleBtn').onclick = () => {
      STATE.drawerOpen = !STATE.drawerOpen;
      renderTelemetryDrawer();
    };
    document.getElementById('tdCloseBtn').onclick = () => {
      STATE.drawerOpen = false;
      renderTelemetryDrawer();
    };
    document.getElementById('tdResetBtn').onclick = () => {
      stopAllAudio();
      clearAsyncVisuals();
      telemetry.reset();
      STATE.queue = DATA.screens.filter((s) => !s.dynamicOnly).map((s) => s.id);
      STATE.cursor = 0;
      STATE.guidedScreens = {};
      STATE.hookPlayed = false;
      STATE.prediction = null;
      STATE.vocab = {};
      STATE.mcq = {};
      STATE.gist = { peekOpen: false, attempts: 0, wrongTexts: [], solved: false, locked: false, fb: null, kind: null };
      STATE.readLab = {};
      STATE.diagram = { activeSlot: 0, placed: {}, usedWords: {}, wrongMsg: null, okMsg: null };
      STATE.fluency = { picked: {}, peeked: {}, solved: {}, attempts: 0, wrongCount: 0, hintUsedCount: 0 };
      STATE.scanner = {};
      STATE.challenge = {};
      STATE.hots = {};
      STATE.value = { choiceId: null };
      STATE.mastery = { checked: false, initialScore: 0, passedInitial: false, remedialReviewed: false, recheckAttempted: false, recheckPicked: null, recheckPassed: null, finalStatus: null, feedback: null };
      STATE.branchInjected = null;
      renderCurrentScreen();
    };
    document.getElementById('tdDownloadBtn').onclick = () => {
      const payload = JSON.stringify({ events: telemetry.events, snapshot: telemetry.getSnapshot() }, null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ajyal_telemetry_${DATA.meta.id}_${Date.now()}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    telemetry.track({
      stage_id: 'stage_1_hook',
      activity_id: 'lesson_session_started',
      action_type: 'session_started',
      response_payload: { lesson_id: DATA.meta.id }
    });
    renderCurrentScreen();
  }

  init();
})(window);
