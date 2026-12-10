/**
 * Ajyal Interactive Lesson Player v3.0
 * - Fluid Widescreen 1-Focus / 1-Question Viewport (zero vertical scroll on desktop)
 * - Rich 3D Pixar-style Scenes + Interactive Hotspots
 * - True Coordinate-Tracked Flying + Letter-Morphing Active -> Passive Simulation
 * - Embedded Situational Interactive Documentary Video (Authentic British Studio Audio + Checkpoints)
 * - Studio MP3 teacher voice + Adaptive Scaffolding + HOTS (no on-screen scores; celebration stars only on mastery)
 * - v1.5: two missions with a save point, typed/built production items, sentence factory, fluency + retrieval
 *   rounds, statement→question discovery, final check covering every objective, step-by-step machine with spotlight
 */
(function (global) {
  'use strict';

  const DATA = global.LESSON_DATA;
  // v1.5: explicit two-mission order (lesson-data.js → screenOrder). Unlisted screens keep their relative order at the end.
  if (Array.isArray(DATA.screenOrder)) {
    const ord = DATA.screenOrder;
    const rank = (id) => { const i = ord.indexOf(id); return i < 0 ? 1e6 : i; };
    DATA.screens.sort((a, b) => rank(a.id) - rank(b.id));
  }
  // v1.5: one motion system (ARCHITECTURE §4.3) — fast UI moves, slower "meaning" moves, one pop ease.
  const MOTION = { fast: 0.2, base: 0.28, meaning: 0.7, ease: 'power3.out', pop: 'back.out(1.7)', move: 'power3.inOut' };
  const MASTERY_IDS = DATA.screens.filter((s) => s.isMastery).map((s) => s.id);
  const telemetry = new global.AjyalTelemetry(DATA.meta, DATA.objectives);

  const STATE = {
    queue: DATA.screens.filter((s) => !s.dynamicOnly).map((s) => s.id),
    cursor: 0,
    soundEnabled: true,
    introDone: !document.getElementById('introF'),
    audioUnlocked: false,
    sitAutoPlayed: false,
    sitActiveSpeaker: null,
    guidedScreens: {},
    signHeard: false,
    v3Heard: false,
    drawerOpen: false,
    itemStartMs: {},
    heroPin: null,
    mcq: {},
    machine: {},     // id -> { step: 0..4, running: bool, hideAgent: bool, slowMode: bool }
    ruleFormula: {
      slots: [null, null, null, null],
      poolOrder: [2, 0, 3, 1],
      attempts: 0,
      solved: false,
      demoing: false,
      activeSlotIdx: -1,
      msg: null,
      kind: null
    },
    videoMode: 'documentary',
    ytSpot: { solved: false, wrongTexts: [], fb: null, kind: null },
    video: { sceneIdx: 0, playing: false, pausedAtCp: false, progress: 0, solvedCps: {}, cpMsg: null, cpKind: null, sceneStartMs: 0 },
    sorter: {},
    v3match: {},
    challenge: {},
    tunnel: { selectedLeft: null, matched: {}, msg: null, kind: null, pulseStage: null, pulseUntil: 0 },
    tiles: {},
    qa: {},
    create: { missionIdx: 0, solvedMissions: {}, stepData: {}, msg: null, kind: null },
    value: { choiceId: null },
    mastery: { checked: false, initialScore: 0, passedInitial: false, remedialReviewed: false, recheckAttempted: false, recheckPassed: null, finalStatus: null, feedback: null },
    boostersInjected: new Set(),
    groupMisses: {},
    quick: {},
    gamesDone: {},
    qmorph: {},
    factory: null,
    recheck: null
  };

  let currentAudio = null;
  let activeAudioBtn = null;
  let machineTimers = [];
  let videoTimer = null;
  let animRafId = null;
  let celebrateRafId = null;
  let activeMachineTl = null;
  let activeFlightTl = null;
  let lastAnimatedScreenId = null;
  let lastHudSnapshot = { stars: 0, likes: 0, streak: 0 };
  let chatToken = 0;
  let onSituationIntroDone = null;

  // v1.5 performance: ambient canvas scenes run at ≤30 fps (≤4 fps and frozen under reduced motion)
  // so school tablets keep their frame budget for the learning animations.
  let lastSceneFrameMs = 0;
  function sceneFrameDue(now) {
    const gap = isReducedMotion() ? 250 : 33;
    if (now - lastSceneFrameMs < gap) return false;
    lastSceneFrameMs = now;
    return true;
  }
  function sceneClock(now) {
    return isReducedMotion() ? 0 : now;
  }

  function isReducedMotion() {
    return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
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

  let activeAnimators = [];
  function clearAsyncVisuals() {
    chatToken += 1;
    if (global.GuideSpark) global.GuideSpark.cancel();
    stopKaraoke();
    activeAnimators.forEach((a) => { try { a.kill(); } catch (e) {} });
    activeAnimators = [];
    machineTimers.forEach((t) => clearTimeout(t));
    machineTimers = [];
    if (activeMachineTl) {
      try { activeMachineTl.kill(); } catch (e) {}
      activeMachineTl = null;
    }
    if (activeFlightTl) {
      try { activeFlightTl.kill(); } catch (e) {}
      activeFlightTl = null;
    }
    if (videoTimer) {
      clearInterval(videoTimer);
      videoTimer = null;
    }
    if (animRafId) {
      cancelAnimationFrame(animRafId);
      animRafId = null;
    }
    stopFinaleCelebration();
    document.querySelectorAll('.flying-capsule').forEach((el) => {
      if (global.gsap) global.gsap.killTweensOf(el);
      el.remove();
    });
  }

  // --- Offline 60fps Multi-Layer 3D Animation Engine (Tunnel Site + Bridge Train) ---
  const ANIM_SRCS = {
    tunOrig: 'assets/tunnel_construction.jpg',
    tunClean: 'assets/anim/tunnel_bg_clean.jpg',
    briClean: 'assets/anim/bridge_bg_clean.jpg',
    briOrig: 'assets/hero_bridge_tunnel.jpg',
    exArm: 'assets/anim/excavator_arm.png',
    spreader: 'assets/anim/crane_spreader.png',
    tubeHero: 'assets/anim/tube_hero.png',
    workerFront: 'assets/anim/worker_front.png',
    dozer: 'assets/anim/bulldozer_hero.png',
    train: 'assets/anim/train_hero.png',
    tLeft: 'assets/anim/bridge_tower_left.png',
    tRight: 'assets/anim/bridge_tower_right.png',
    planeSkyClean: 'assets/anim/plane_sky_clean.jpg',
    planeHero: 'assets/anim/plane_hero.png'
  };
  const ANIM_IMG = {};
  const STAGE_IMG_CACHE = {};
  const ANIM_PT = { dirt: [], dust: [], smoke: [], lastSpawn: 0, lastT: 0 };

  function ensureStageImage(src) {
    if (!src) return null;
    if (STAGE_IMG_CACHE[src]) return STAGE_IMG_CACHE[src];
    const im = new Image();
    im.ready = false;
    im.onload = () => { im.ready = true; };
    im.src = src;
    STAGE_IMG_CACHE[src] = im;
    return im;
  }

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

  function resetAnimParticles() {
    ANIM_PT.dirt.length = 0;
    ANIM_PT.dust.length = 0;
    ANIM_PT.smoke.length = 0;
    ANIM_PT.lastSpawn = 0;
    ANIM_PT.lastT = 0;
  }

  function spawnParticle(arr, p) {
    if (arr.length > 90) arr.shift();
    arr.push(p);
  }

  function updateAndDrawParticles(ctx, dt) {
    // 1. Tumbling 3D-shaded brown soil clods
    for (let i = ANIM_PT.dirt.length - 1; i >= 0; i--) {
      const p = ANIM_PT.dirt[i];
      p.life += dt;
      if (p.life >= p.max) { ANIM_PT.dirt.splice(i, 1); continue; }
      p.vy += 420 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const a = Math.max(0, 1 - p.life / p.max);
      ctx.save();
      ctx.globalAlpha = a * 0.92;
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // 2. Warm sunlit construction dust clouds
    for (let i = ANIM_PT.dust.length - 1; i >= 0; i--) {
      const p = ANIM_PT.dust[i];
      p.life += dt;
      if (p.life >= p.max) { ANIM_PT.dust.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += 14 * dt;
      const t = p.life / p.max;
      const a = Math.sin(Math.min(1, t) * Math.PI) * 0.36;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // 3. Soft bulldozer exhaust plumes
    for (let i = ANIM_PT.smoke.length - 1; i >= 0; i--) {
      const p = ANIM_PT.smoke[i];
      p.life += dt;
      if (p.life >= p.max) { ANIM_PT.smoke.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += 9 * dt;
      const a = (1 - p.life / p.max) * 0.32;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function applyStageCamera(ctx, W, H, zoom, fx, fy) {
    if (zoom <= 1.001) return;
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(zoom, zoom);
    const maxShiftX = (W * (zoom - 1)) / (2 * zoom);
    const maxShiftY = (H * (zoom - 1)) / (2 * zoom);
    const dx = Math.max(-maxShiftX, Math.min(maxShiftX, W * 0.5 - fx));
    const dy = Math.max(-maxShiftY, Math.min(maxShiftY, H * 0.5 - fy));
    ctx.translate(dx - W * 0.5, dy - H * 0.5);
  }

  function drawDriftingSkyClouds(ctx, tSec, maxY) {
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const cx = ((tSec * (9 + i * 3) + i * 330) % 1480) - 100;
      const cy = 54 + i * 26;
      if (cy > maxY) continue;
      const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 78);
      grad.addColorStop(0, 'rgba(255,255,255,0.22)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 85, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawWaterSparkles(ctx, tSec, pts) {
    ctx.save();
    pts.forEach((pt, idx) => {
      const tw = Math.max(0, Math.sin(tSec * pt.spd + idx * 1.7));
      if (tw < 0.25) return;
      const a = Math.pow(tw, 3) * 0.85;
      const r = pt.s * (0.6 + 0.65 * tw);
      ctx.globalAlpha = a;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(pt.x - r, pt.y);
      ctx.lineTo(pt.x, pt.y - r * 0.35);
      ctx.lineTo(pt.x + r, pt.y);
      ctx.lineTo(pt.x, pt.y + r * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y - r);
      ctx.lineTo(pt.x + r * 0.35, pt.y);
      ctx.lineTo(pt.x, pt.y + r);
      ctx.lineTo(pt.x - r * 0.35, pt.y);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();
  }

  const TUNNEL_GLINTS = [
    { x: 400, y: 306, s: 7, spd: 3.1 }, { x: 372, y: 318, s: 6, spd: 2.5 },
    { x: 356, y: 325, s: 7, spd: 3.6 }, { x: 432, y: 294, s: 6, spd: 2.8 }
  ];
  const BRIDGE_GLINTS = [
    { x: 645, y: 505, s: 11, spd: 3.4 }, { x: 690, y: 535, s: 13, spd: 2.9 },
    { x: 755, y: 492, s: 10, spd: 4.1 }, { x: 825, y: 565, s: 14, spd: 3.2 },
    { x: 890, y: 615, s: 15, spd: 2.7 }, { x: 965, y: 585, s: 12, spd: 3.8 },
    { x: 1030, y: 635, s: 14, spd: 3.0 }, { x: 740, y: 600, s: 12, spd: 3.5 },
    { x: 345, y: 372, s: 8, spd: 2.6 }, { x: 292, y: 425, s: 9, spd: 3.1 }
  ];

  function drawTunnelConstructionStage(ctx, nowMs, opts) {
    const W = 1280, H = 714;
    const base = ANIM_IMG.tunClean && ANIM_IMG.tunClean.ready ? ANIM_IMG.tunClean : ANIM_IMG.tunOrig;
    if (!base || !base.ready) return;

    const tSec = nowMs / 1000;
    const dt = ANIM_PT.lastT ? Math.min(0.05, (nowMs - ANIM_PT.lastT) / 1000) : 0.016;
    ANIM_PT.lastT = nowMs;

    const p = Math.max(0, Math.min(1, opts.progress || 0));
    const activeScene = opts.sceneIdx; // 0: digger, 1: crane, 2: dozer
    const playing = Boolean(opts.playing);
    const isPulse = Boolean(opts.pulseStage);

    // Camera choreography for documentary playback
    let zoom = 1, fx = W * 0.5, fy = H * 0.5;
    if (opts.zoomEnabled) {
      if (activeScene === 0) {
        const zt = playing ? Math.min(1, p * 2.2) : 0.45;
        zoom = 1.06 + 0.34 * zt;
        fx = 410 - 115 * zt;
        fy = 360 + 35 * zt;
      } else if (activeScene === 1) {
        const zt = playing ? Math.min(1, p * 2.2) : 0.45;
        zoom = 1.04 + 0.20 * zt;
        fx = 585;
        fy = 295 + 70 * Math.min(1, p * 1.1);
      } else if (activeScene === 2) {
        const zt = playing ? Math.min(1, p * 2.2) : 0.45;
        zoom = 1.08 + 0.36 * zt;
        fx = 795 + 45 * zt;
        fy = 415;
      } else if (activeScene === 3) {
        const zt = playing ? Math.min(1, p * 1.4) : 0.4;
        zoom = 1.15 + 0.28 * zt;
        fx = 920 + 165 * zt;
        fy = 335 - 12 * zt;
      }
    }

    ctx.clearRect(0, 0, W, H);
    ctx.save();
    applyStageCamera(ctx, W, H, zoom, fx, fy);

    // 1. Clean base plate + atmospheric sky/river sheen
    ctx.drawImage(base, 0, 0, W, H);
    drawDriftingSkyClouds(ctx, tSec, 220);
    drawWaterSparkles(ctx, tSec, TUNNEL_GLINTS);

    // 2. Mechanical state per actor
    // -- Excavator arm pivot around (258, 286)
    let armAngle = 0.04 * Math.sin(tSec * 1.4);
    const digActive = (playing && activeScene === 0) || opts.pulseStage === 2;
    if (digActive) {
      const cycle = ((playing ? tSec : opts.pulseElapsed || tSec) * 0.52) % 1;
      // Dip down into trench (-0.24 rad), curl/lift (+0.26 rad), toss dirt!
      armAngle = -0.22 + 0.44 * (0.5 - 0.5 * Math.cos(cycle * Math.PI * 2));
      if (cycle > 0.38 && cycle < 0.78 && nowMs - ANIM_PT.lastSpawn > 55) {
        ANIM_PT.lastSpawn = nowMs;
        const rdx = 66, rdy = 138;
        const tipX = 258 + rdx * Math.cos(armAngle) - rdy * Math.sin(armAngle);
        const tipY = 286 + rdx * Math.sin(armAngle) + rdy * Math.cos(armAngle);
        for (let j = 0; j < 2; j++) {
          spawnParticle(ANIM_PT.dirt, {
            x: tipX + (Math.random() - 0.5) * 18,
            y: tipY + 6,
            vx: (Math.random() - 0.4) * 42,
            vy: 35 + Math.random() * 55,
            r: 2.5 + Math.random() * 4.2,
            life: 0, max: 0.72 + Math.random() * 0.25,
            c: Math.random() > 0.45 ? '#5c361a' : '#7c4b26'
          });
        }
        spawnParticle(ANIM_PT.dust, {
          x: tipX + (Math.random() - 0.5) * 20,
          y: tipY + 26,
          vx: (Math.random() - 0.3) * 18,
          vy: -14 - Math.random() * 14,
          r: 12 + Math.random() * 10,
          life: 0, max: 1.05,
          c: '#c89b66'
        });
      }
    }
    if (ANIM_IMG.exArm && ANIM_IMG.exArm.ready) {
      ctx.save();
      const vibY = digActive ? Math.sin(tSec * 12) * 0.45 : 0;
      ctx.translate(258, 286 + vibY);
      ctx.rotate(armAngle);
      ctx.drawImage(ANIM_IMG.exArm, -14, -16);
      ctx.restore();
    }

    // -- Concrete tube + crane spreader lowering
    let tubeOffY = 0;
    let tubeSwayX = Math.sin(tSec * 1.3) * 1.1;
    const craneActive = (playing && activeScene === 1) || opts.pulseStage === 3;
    if (craneActive) {
      const cp = playing ? p : (opts.pulseRatio || 0);
      // Lower smoothly from suspended high (-118px) down into trench (0px)
      const ease = cp < 0.12 ? 0 : cp > 0.84 ? 1 : (cp - 0.12) / 0.72;
      const smooth = ease * ease * (3 - 2 * ease);
      const bounce = cp >= 0.84 && cp < 0.96 ? Math.sin((cp - 0.84) * 38) * 3 * (1 - (cp - 0.84) / 0.12) : 0;
      tubeOffY = -118 * (1 - smooth) + bounce;
      tubeSwayX = Math.sin(tSec * 2.6) * (3.2 * (1 - smooth));
      // Touchdown dust burst
      if (cp > 0.80 && cp < 0.90 && nowMs - ANIM_PT.lastSpawn > 65) {
        ANIM_PT.lastSpawn = nowMs;
        for (let k = 0; k < 3; k++) {
          spawnParticle(ANIM_PT.dust, {
            x: 495 + k * 90 + (Math.random() - 0.5) * 40,
            y: 552 - k * 16,
            vx: (Math.random() - 0.5) * 44,
            vy: -12 - Math.random() * 14,
            r: 13 + Math.random() * 9,
            life: 0, max: 0.95,
            c: '#d9b584'
          });
        }
      }
    }

    // Soft trench drop shadow beneath descending tube
    ctx.save();
    const shadowAlpha = craneActive ? (0.18 + 0.34 * (1 - Math.abs(tubeOffY) / 120)) : 0.42;
    ctx.fillStyle = `rgba(18, 9, 4, ${shadowAlpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(605 + tubeSwayX * 0.4, 534, 128 - Math.abs(tubeOffY) * 0.2, 22, -0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Dynamic upper crane cables from pulley (552, 68) down to hook block (553 + sway, 256 + offY)
    const hookX = 553 + tubeSwayX * 0.5;
    const hookY = 258 + tubeOffY;
    ctx.save();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(549, 72); ctx.lineTo(hookX - 3, hookY);
    ctx.moveTo(555, 72); ctx.lineTo(hookX + 3, hookY);
    ctx.stroke();
    // Slings from spreader to tube shell
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(514 + tubeSwayX * 0.65, 368 + tubeOffY);
    ctx.lineTo(520 + tubeSwayX, 466 + tubeOffY);
    ctx.moveTo(595 + tubeSwayX * 0.65, 365 + tubeOffY);
    ctx.lineTo(585 + tubeSwayX, 444 + tubeOffY);
    ctx.stroke();
    ctx.restore();

    if (ANIM_IMG.tubeHero && ANIM_IMG.tubeHero.ready) {
      ctx.drawImage(ANIM_IMG.tubeHero, 462 + tubeSwayX, 420 + tubeOffY);
    }
    if (ANIM_IMG.spreader && ANIM_IMG.spreader.ready) {
      ctx.drawImage(ANIM_IMG.spreader, 502 + tubeSwayX * 0.6, 250 + tubeOffY);
    }
    if (ANIM_IMG.workerFront && ANIM_IMG.workerFront.ready) {
      ctx.drawImage(ANIM_IMG.workerFront, 460, 505);
    }

    // -- Bulldozer pushing earth mound over pipe gap (or fully buried when Scene 4 tunnel completes)
    let dozDx = 0, dozDy = 0, earthCover = activeScene === 3 ? 1 : 0;
    const dozActive = (playing && activeScene === 2) || opts.pulseStage === 4;
    if (dozActive) {
      const dp = playing ? p : (opts.pulseRatio || 0);
      const easeDp = dp * dp * (3 - 2 * dp);
      // Smooth forward grade-push glide instead of harsh rapid jitter
      const thrust = Math.sin(easeDp * Math.PI * 2.0);
      dozDx = 30 * (1 - easeDp) - 20 * easeDp + thrust * 8;
      dozDy = -2 * (1 - easeDp) + Math.sin(tSec * 11) * 0.4;
      earthCover = Math.min(1, easeDp * 1.12);

      if (nowMs - ANIM_PT.lastSpawn > 65) {
        ANIM_PT.lastSpawn = nowMs;
        // Rolling dirt spilling from blade front (796 + dx, 405) into trench seam
        spawnParticle(ANIM_PT.dirt, {
          x: 786 + dozDx + (Math.random() - 0.6) * 20,
          y: 412 + (Math.random() - 0.5) * 14,
          vx: -28 - Math.random() * 26,
          vy: 18 + Math.random() * 40,
          r: 2.5 + Math.random() * 4.5,
          life: 0, max: 0.68,
          c: Math.random() > 0.5 ? '#5c361a' : '#784824'
        });
        spawnParticle(ANIM_PT.dust, {
          x: 782 + dozDx,
          y: 418,
          vx: -18 + (Math.random() - 0.5) * 18,
          vy: -15 - Math.random() * 14,
          r: 11 + Math.random() * 8,
          life: 0, max: 0.9,
          c: '#d1a46f'
        });
        // Diesel exhaust smoke off cab chimney
        spawnParticle(ANIM_PT.smoke, {
          x: 896 + dozDx,
          y: 335 + dozDy,
          vx: 8 + Math.random() * 10,
          vy: -24 - Math.random() * 14,
          r: 5,
          life: 0, max: 1.0,
          c: '#64748b'
        });
      }
    }

    // Dynamic progressive earth mound filling over exposed concrete pipe gap (x: 725..810, y: 405..495)
    if (earthCover > 0.02) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.95, earthCover * 1.1);
      const exCenterX = 788 - earthCover * 48;
      const mGrad = ctx.createRadialGradient(exCenterX, 428, 12, exCenterX, 444, 78);
      mGrad.addColorStop(0, '#6a3e1e');
      mGrad.addColorStop(0.55, '#4b2a13');
      mGrad.addColorStop(1, 'rgba(54, 28, 11, 0)');
      ctx.fillStyle = mGrad;
      ctx.beginPath();
      ctx.ellipse(exCenterX, 444, 34 + earthCover * 44, 22 + earthCover * 24, -0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (ANIM_IMG.dozer && ANIM_IMG.dozer.ready) {
      ctx.save();
      ctx.translate(794 + dozDx, 330 + dozDy);
      if (dozActive) ctx.rotate(-0.015 * Math.sin(tSec * 6));
      ctx.drawImage(ANIM_IMG.dozer, 0, 0);
      ctx.restore();
    }

    // Completed Mountain Tunnel Portal highlight in Scene 4 & Tunnel Site Lab pulses
    if (activeScene === 3 || (isPulse && opts.pulseStage === 5)) {
      const portalAlpha = activeScene === 3
        ? (0.42 + 0.18 * Math.sin(tSec * 3.2))
        : (Math.sin((opts.pulseRatio || 0.5) * Math.PI) * 0.45);
      const tg = ctx.createRadialGradient(1135, 315, 10, 1135, 315, 105);
      tg.addColorStop(0, `rgba(255, 224, 130, ${portalAlpha.toFixed(2)})`);
      tg.addColorStop(1, 'rgba(255, 224, 130, 0)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(1135, 315, 105, 0, Math.PI * 2);
      ctx.fill();
    }
    if (isPulse && opts.pulseStage === 6) {
      // Cut rock retaining wall shimmer
      const pulseAlpha = Math.sin((opts.pulseRatio || 0.5) * Math.PI) * 0.45;
      const rg = ctx.createLinearGradient(280, 620, 780, 480);
      rg.addColorStop(0, 'rgba(255,212,82,0)');
      rg.addColorStop(0.5, `rgba(255,212,82,${pulseAlpha.toFixed(2)})`);
      rg.addColorStop(1, 'rgba(255,212,82,0)');
      ctx.strokeStyle = rg;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(285, 675);
      ctx.lineTo(1065, 425);
      ctx.stroke();
    }

    updateAndDrawParticles(ctx, dt);
    ctx.restore();
  }

  function drawBridgeTrainStage(ctx, nowMs, opts) {
    const W = 1280, H = 714;
    const base = ANIM_IMG.briClean && ANIM_IMG.briClean.ready ? ANIM_IMG.briClean : ANIM_IMG.briOrig;
    if (!base || !base.ready) return;

    const tSec = nowMs / 1000;
    const p = Math.max(0, Math.min(1, opts.progress || 0));
    const playing = Boolean(opts.playing);

    // Sweeping scenic dolly camera across river, bridge towers & tunnel portal
    const zoom = opts.zoomEnabled ? (playing ? 1.14 + 0.08 * Math.sin(p * Math.PI) : 1.06) : 1;
    const fx = playing ? 780 - 210 * p : 680;
    const fy = 385;

    ctx.clearRect(0, 0, W, H);
    ctx.save();
    applyStageCamera(ctx, W, H, zoom, fx, fy);

    ctx.drawImage(base, 0, 0, W, H);
    drawDriftingSkyClouds(ctx, tSec, 220);
    drawWaterSparkles(ctx, tSec, BRIDGE_GLINTS);

    // Express train emerges nose-first smoothly out of mountain tunnel (s: +245 -> -440) along exact deck slope!
    const travel = playing ? (245 - 685 * p) : 10 * Math.sin(tSec * 1.1);
    const tx = 832 + travel;
    const ty = 340 + travel * (-0.073) + (playing ? Math.sin(tSec * 24) * 0.45 : 0);

    // Clip cleanly left of mountain stone tunnel arch (x <= 1104)
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 1105, H);
    ctx.clip();

    // Warm locomotive headlight beam cast forward along bridge track
    if (tx < 1105) {
      const noseX = tx + 6;
      const noseY = ty + 48;
      const beam = ctx.createLinearGradient(noseX, noseY, noseX - 180, noseY + 13);
      beam.addColorStop(0, 'rgba(255, 240, 175, 0.52)');
      beam.addColorStop(1, 'rgba(255, 240, 175, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(noseX, noseY - 6);
      ctx.lineTo(noseX - 180, noseY - 2);
      ctx.lineTo(noseX - 180, noseY + 26);
      ctx.lineTo(noseX, noseY + 8);
      ctx.closePath();
      ctx.fill();
    }

    if (ANIM_IMG.train && ANIM_IMG.train.ready) {
      ctx.drawImage(ANIM_IMG.train, tx, ty);
    }
    ctx.restore();

    // Occlude near red tower columns ON TOP of train for genuine 3D depth!
    if (ANIM_IMG.tRight && ANIM_IMG.tRight.ready) ctx.drawImage(ANIM_IMG.tRight, 912, 320);
    if (ANIM_IMG.tLeft && ANIM_IMG.tLeft.ready) ctx.drawImage(ANIM_IMG.tLeft, 513, 338);

    ctx.restore();
  }

  function startTheaterAnimator(scr) {
    ensureAnimAssets();
    resetAnimParticles();
    if (animRafId) cancelAnimationFrame(animRafId);
    const loop = (now) => {
      const cvs = document.getElementById('vtAnimCanvas');
      if (!cvs) { animRafId = null; return; }
      if (!sceneFrameDue(now)) { animRafId = requestAnimationFrame(loop); return; }
      const ctx = cvs.getContext('2d');
      const vs = STATE.video;
      const sc = scr.scenes[vs.sceneIdx] || scr.scenes[0];
      if (vs.playing && vs.sceneStartMs) {
        const totalMs = (sc.durationSec || 7) * 1000;
        vs.progress = Math.min(1, Math.max(0, (now - vs.sceneStartMs) / totalMs));
      }
      if (sc.animType === 'video') {
        const vidEl = document.getElementById('vtClipVideo');
        if (vidEl && vidEl.readyState >= 2) {
          ctx.clearRect(0, 0, 1280, 714);
          ctx.drawImage(vidEl, 0, 0, 1280, 714);
        } else {
          const fallbackImg = ensureStageImage(sc.image);
          drawAmbientSceneStage(ctx, now, fallbackImg, 'stone_bridge', scr, { playing: vs.playing, progress: vs.progress });
        }
      } else if (sc.animType === 'bridge_train') {
        drawBridgeTrainStage(ctx, now, { progress: vs.progress, playing: vs.playing, zoomEnabled: true });
      } else {
        const img = ensureStageImage(sc.image);
        drawAmbientSceneStage(ctx, now, img, sc.animType || 'stone_bridge', scr, { playing: vs.playing, progress: vs.progress });
      }
      animRafId = requestAnimationFrame(loop);
    };
    animRafId = requestAnimationFrame(loop);
  }

  function startTunnelLabAnimator() {
    ensureAnimAssets();
    resetAnimParticles();
    if (animRafId) cancelAnimationFrame(animRafId);
    const loop = (now) => {
      const cvs = document.getElementById('tunAnimCanvas');
      if (!cvs) { animRafId = null; return; }
      if (!sceneFrameDue(now)) { animRafId = requestAnimationFrame(loop); return; }
      const ctx = cvs.getContext('2d');
      const tun = STATE.tunnel;
      const pulseActive = Boolean(tun.pulseStage && now < tun.pulseUntil);
      const pulseTotal = 3400;
      const pulseElapsed = pulseActive ? (pulseTotal - (tun.pulseUntil - now)) / 1000 : 0;
      const pulseRatio = pulseActive ? Math.min(1, Math.max(0, (pulseElapsed * 1000) / pulseTotal)) : 0;
      drawTunnelConstructionStage(ctx, now, {
        sceneIdx: -1,
        progress: 0,
        playing: false,
        zoomEnabled: false,
        pulseStage: pulseActive ? tun.pulseStage : null,
        pulseElapsed,
        pulseRatio
      });
      animRafId = requestAnimationFrame(loop);
    };
    animRafId = requestAnimationFrame(loop);
  }

  // --- Animated Sentence Activity Stage Renderers (Planes, Real Site Sign, Bridges, Habitat, Market, Farm) ---
  let signCacheCanvas = null;
  let signCacheKey = '';

  function buildSignTextPlate(scr, solved) {
    const key = (scr.id || '') + '|' + (solved ? '1' : '0');
    if (signCacheCanvas && signCacheKey === key) return signCacheCanvas;
    const W = 800, H = 460;
    const c = signCacheCanvas || document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.clearRect(0, 0, W, H);

    // Top industrial plate bar
    g.fillStyle = solved ? '#0c5e3c' : '#122952';
    g.fillRect(0, 0, W, 68);
    g.fillStyle = solved ? '#34d399' : '#f59e0b';
    g.fillRect(0, 68, W, 8);

    g.font = '800 24px "Segoe UI", system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#ffffff';
    g.fillText(solved ? '✓  VERIFIED CONSTRUCTION SITE SIGN' : '⚠  SITE SAFETY NOTICE • CHECK SIGN', W / 2, 34);

    // Crisp wrapped text cleanly centered on the metal signboard face
    const sentence = solved ? (scr.signFixedText || scr.signBrokenText) : scr.signBrokenText;
    const words = String(sentence || '').split(' ');
    const lines = [];
    let cur = '';
    g.font = '800 44px "Segoe UI", system-ui, sans-serif';
    words.forEach((w) => {
      const test = cur ? cur + ' ' + w : w;
      if (g.measureText(test).width > W - 92) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    });
    if (cur) lines.push(cur);

    const startY = 235 - ((lines.length - 1) * 58) / 2;
    lines.forEach((line, li) => {
      const y = startY + li * 58;
      if (!solved) {
        g.fillStyle = '#122952';
        g.fillText(line, W / 2, y);
      } else {
        // Highlight repaired passive words cleanly ONLY after solving!
        const lWords = line.split(' ');
        const totalW = g.measureText(line).width;
        let curX = (W - totalW) / 2;
        lWords.forEach((lw, wi) => {
          const wSpace = wi < lWords.length - 1 ? lw + ' ' : lw;
          const cleanToken = lw.replace(/[^a-z]/gi, '').toLowerCase();
          const isFixedToken = cleanToken === 'are' || cleanToken === 'lowered';
          g.textAlign = 'left';
          if (isFixedToken) {
            const tw = g.measureText(lw).width;
            g.fillStyle = '#d1fae5';
            g.fillRect(curX - 6, y - 28, tw + 12, 54);
            g.fillStyle = '#047857';
          } else {
            g.fillStyle = '#122952';
          }
          g.fillText(wSpace, curX, y);
          curX += g.measureText(wSpace).width;
        });
        g.textAlign = 'center';
      }
    });

    // Subtle metallic bevel/plate patina
    const pat = g.createLinearGradient(0, 76, W, H);
    pat.addColorStop(0, 'rgba(255,255,255,0.12)');
    pat.addColorStop(0.5, 'rgba(255,255,255,0)');
    pat.addColorStop(1, 'rgba(15,23,42,0.08)');
    g.fillStyle = pat;
    g.fillRect(0, 76, W, H - 76);

    signCacheCanvas = c;
    signCacheKey = key;
    return c;
  }

  function drawSiteSignStage(ctx, nowMs, baseImg, scr, st) {
    const W = 1280, H = 714;
    if (!baseImg || !baseImg.ready) return;
    const tSec = nowMs / 1000;
    const solved = Boolean(st && st.solved);

    ctx.clearRect(0, 0, W, H);
    ctx.save();
    // Gentle micro-camera breathing on construction site background
    applyStageCamera(ctx, W, H, 1.02 + 0.015 * Math.sin(tSec * 0.7), 620, 355);
    ctx.drawImage(baseImg, 0, 0, W, H);

    // Animated warning / green strobe lamp atop sign post (456, 78)
    const flash = solved ? 0.75 + 0.2 * Math.sin(tSec * 2.5) : 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(tSec * 5.6));
    const lampCol = solved ? '52, 211, 153' : '245, 158, 11';
    const halo = ctx.createRadialGradient(456, 78, 6, 456, 78, solved ? 88 : 115);
    halo.addColorStop(0, `rgba(${lampCol}, ${(flash * 0.85).toFixed(2)})`);
    halo.addColorStop(0.4, `rgba(${lampCol}, ${(flash * 0.35).toFixed(2)})`);
    halo.addColorStop(1, `rgba(${lampCol}, 0)`);
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(456, 78, solved ? 88 : 115, 0, Math.PI * 2);
    ctx.fill();

    // 24-strip perspective transform locked onto the real bolted metal signboard quad!
    // Exact pixels from grid_site_sign_real.jpg: TL(164, 156), TR(720, 200), BR(720, 492), BL(164, 522)
    const plate = buildSignTextPlate(scr, solved);
    const tl = { x: 166, y: 158 }, tr = { x: 718, y: 201 }, br = { x: 718, y: 492 }, bl = { x: 166, y: 522 };
    const strips = 24;
    const sw = plate.width / strips;
    for (let s = 0; s < strips; s++) {
      const u0 = s / strips;
      const u1 = (s + 1.04) / strips;
      const x0 = tl.x + (tr.x - tl.x) * u0;
      const x1 = tl.x + (tr.x - tl.x) * Math.min(1, u1);
      const topY = tl.y + (tr.y - tl.y) * u0;
      const botY = bl.y + (br.y - bl.y) * u0;
      ctx.drawImage(plate, s * sw, 0, Math.min(plate.width - s * sw, sw * 1.08), plate.height, x0, topY, Math.max(1, x1 - x0), botY - topY);
    }

    ctx.restore();
  }

  function drawPlaneFlightStage(ctx, nowMs, scr, st) {
    const W = 1280, H = 714;
    const sky = ANIM_IMG.planeSkyClean && ANIM_IMG.planeSkyClean.ready ? ANIM_IMG.planeSkyClean : ensureStageImage(scr.image);
    if (!sky || !sky.ready) return;
    const tSec = nowMs / 1000;
    const solved = Boolean(st && st.solved);

    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(sky, 0, 0, W, H);

    // Moving sunlit puffy cloud clusters drifting right-to-left behind plane!
    const drawCloudCluster = (x, y, s, a) => {
      ctx.save();
      ctx.globalAlpha = a;
      [[0, 0, 42], [-34, 12, 30], [36, 10, 32], [12, -16, 30]].forEach(([dx, dy, r]) => {
        const g = ctx.createRadialGradient(x + dx * s, y + dy * s - r * s * 0.25, 2, x + dx * s, y + dy * s, r * s);
        g.addColorStop(0, 'rgba(255,255,255,0.92)');
        g.addColorStop(0.65, 'rgba(241,248,255,0.68)');
        g.addColorStop(1, 'rgba(241,248,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    };
    for (let i = 0; i < 4; i++) {
      const spd = 24 + i * 9;
      const cx = W + 160 - ((tSec * spd + i * 360) % (W + 340));
      drawCloudCluster(cx, 105 + (i % 3) * 85, 0.85 + (i % 2) * 0.35, 0.55);
    }

    const bobX = Math.sin(tSec * 1.35) * 14 + (solved ? 16 : 0);
    const bobY = Math.cos(tSec * 1.9) * 10 - (solved ? 16 : 0);
    const pitch = Math.sin(tSec * 1.35) * 0.022 - (solved ? 0.025 : 0);

    // White aerodynamic contrails streaming off turbines/wingtips
    const px = 155 + bobX, py = 145 + bobY;
    ctx.save();
    ctx.translate(px + 467, py + 195);
    ctx.rotate(pitch);
    ctx.translate(-(px + 467), -(py + 195));

    [
      { x: px + 44, y: py + 310, w: 185 },
      { x: px + 455, y: py + 315, w: 220 },
      { x: px + 735, y: py + 245, w: 195 }
    ].forEach((tr) => {
      const tg = ctx.createLinearGradient(tr.x, tr.y, tr.x - tr.w, tr.y + 44);
      tg.addColorStop(0, 'rgba(255,255,255,0.52)');
      tg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = tg;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tr.x, tr.y);
      ctx.lineTo(tr.x - tr.w, tr.y + 42 + Math.sin(tSec * 6) * 4);
      ctx.stroke();
    });

    if (ANIM_IMG.planeHero && ANIM_IMG.planeHero.ready) {
      ctx.drawImage(ANIM_IMG.planeHero, px, py);
    }
    ctx.restore();

    // Foreground soft wisps rushing past beneath
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const fx = W + 180 - ((tSec * (72 + i * 20) + i * 440) % (W + 360));
      const fy = 585 + i * 32;
      const fg = ctx.createRadialGradient(fx, fy, 12, fx, fy, 145);
      fg.addColorStop(0, 'rgba(255,255,255,0.45)');
      fg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.ellipse(fx, fy, 145, 36, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  const AMBIENT_FX_CFG = {
    harbor_bridge: { clouds: 210, water: [{ x: 350, y: 540, s: 12, spd: 3.1 }, { x: 560, y: 490, s: 11, spd: 2.6 }, { x: 760, y: 580, s: 14, spd: 3.5 }, { x: 960, y: 520, s: 12, spd: 2.9 }, { x: 480, y: 635, s: 13, spd: 3.3 }], dust: null },
    stream_bridge: { clouds: 0, water: [{ x: 460, y: 495, s: 10, spd: 3.4 }, { x: 640, y: 450, s: 9, spd: 2.8 }, { x: 530, y: 560, s: 11, spd: 3.8 }, { x: 720, y: 410, s: 9, spd: 3.1 }, { x: 380, y: 615, s: 10, spd: 3.6 }], dust: 'leaves' },
    wood_bridge: { clouds: 165, water: [{ x: 720, y: 495, s: 10, spd: 3.2 }, { x: 830, y: 575, s: 12, spd: 2.8 }, { x: 950, y: 635, s: 12, spd: 3.5 }, { x: 660, y: 455, s: 9, spd: 3.0 }], dust: 'gold' },
    stone_bridge: { clouds: 175, water: [{ x: 860, y: 490, s: 11, spd: 3.1 }, { x: 960, y: 550, s: 12, spd: 2.7 }, { x: 1050, y: 430, s: 10, spd: 3.4 }, { x: 340, y: 365, s: 9, spd: 2.9 }], dust: null },
    bread_basket: { clouds: 0, water: null, dust: 'flour', warmSpot: { x: 890, y: 375, r: 220 } },
    museum_frame: { clouds: 190, water: BRIDGE_GLINTS, dust: 'spotlight' },
    india_tigers: { clouds: 0, water: null, dust: 'gold', sunRays: true },
    milk_market: { clouds: 0, water: [{ x: 520, y: 280, s: 10, spd: 2.6 }, { x: 780, y: 240, s: 12, spd: 3.1 }, { x: 950, y: 310, s: 11, spd: 2.4 }, { x: 1110, y: 220, s: 13, spd: 3.3 }, { x: 660, y: 430, s: 10, spd: 2.9 }], dust: 'mist' },
    farm_crops: { clouds: 205, water: [{ x: 820, y: 475, s: 9, spd: 3.0 }, { x: 940, y: 515, s: 10, spd: 2.7 }], dust: 'smoke' }
  };

  function drawAmbientSceneStage(ctx, nowMs, baseImg, preset, scr, st) {
    const W = 1280, H = 714;
    if (!baseImg || !baseImg.ready) return;
    const tSec = nowMs / 1000;
    const cfg = AMBIENT_FX_CFG[preset] || AMBIENT_FX_CFG.harbor_bridge;

    ctx.clearRect(0, 0, W, H);
    ctx.save();
    let zoom = 1.025 + 0.02 * Math.sin(tSec * 0.55);
    let fx = W * 0.5 + Math.sin(tSec * 0.38) * 18;
    let fy = H * 0.5 + Math.cos(tSec * 0.42) * 10;
    if (st && st.playing && typeof st.progress === 'number') {
      const sp = Math.max(0, Math.min(1, st.progress));
      const easeSp = sp * sp * (3 - 2 * sp);
      zoom = 1.04 + 0.16 * easeSp;
      fx = W * (0.44 + 0.12 * easeSp);
      fy = H * (0.52 - 0.05 * easeSp);
    }
    applyStageCamera(ctx, W, H, zoom, fx, fy);

    if (preset === 'museum_frame') {
      // Rich dark gallery wall + wooden/gold picture frame around hero bridge poster!
      ctx.fillStyle = '#1b263b';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#5c3c1e';
      ctx.fillRect(145, 42, 990, 540);
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 10;
      ctx.strokeRect(156, 53, 968, 518);
      ctx.save();
      ctx.beginPath();
      ctx.rect(172, 69, 936, 486);
      ctx.clip();
      ctx.drawImage(baseImg, 172, 69, 936, 486);
      // Shimmer on river inside museum print
      ctx.save();
      ctx.translate(172, 69);
      ctx.scale(936 / W, 486 / H);
      drawWaterSparkles(ctx, tSec, BRIDGE_GLINTS);
      ctx.restore();
      ctx.restore();

      // Traveling gallery overhead spotlight
      const sx = 640 + Math.sin(tSec * 0.8) * 165;
      const sg = ctx.createRadialGradient(sx, 250, 30, sx, 250, 420);
      sg.addColorStop(0, 'rgba(255, 244, 196, 0.19)');
      sg.addColorStop(1, 'rgba(255, 244, 196, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(172, 69, 936, 486);

      // Brass Museum Caption Plaque below the photo!
      ctx.fillStyle = st && st.solved ? '#ecfdf5' : '#fef3c7';
      ctx.fillRect(280, 606, 720, 72);
      ctx.strokeStyle = st && st.solved ? '#10b981' : '#d97706';
      ctx.lineWidth = 4;
      ctx.strokeRect(280, 606, 720, 72);
      ctx.font = '800 23px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = st && st.solved ? '#065f46' : '#78350f';
      ctx.fillText(st && st.solved ? '✓ The bridge is supported by strong steel cables.' : '🪧  Museum Exhibit Plaque — Choose the Best Caption!', 640, 642);
      ctx.restore();
      return;
    }

    ctx.drawImage(baseImg, 0, 0, W, H);
    if (cfg.clouds > 0) drawDriftingSkyClouds(ctx, tSec, cfg.clouds);
    if (cfg.water) drawWaterSparkles(ctx, tSec, cfg.water);

    if (cfg.warmSpot) {
      const pulse = 0.24 + 0.14 * Math.sin(tSec * 3.4);
      const wg = ctx.createRadialGradient(cfg.warmSpot.x, cfg.warmSpot.y, 12, cfg.warmSpot.x, cfg.warmSpot.y, cfg.warmSpot.r);
      wg.addColorStop(0, `rgba(255, 196, 86, ${pulse.toFixed(2)})`);
      wg.addColorStop(1, 'rgba(255, 196, 86, 0)');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(cfg.warmSpot.x, cfg.warmSpot.y, cfg.warmSpot.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (cfg.sunRays) {
      ctx.save();
      const rayAlpha = 0.08 + 0.05 * Math.sin(tSec * 1.4);
      const rg = ctx.createLinearGradient(520, 0, 880, 560);
      rg.addColorStop(0, `rgba(255, 245, 175, ${rayAlpha.toFixed(2)})`);
      rg.addColorStop(1, 'rgba(255, 245, 175, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(460, 0); ctx.lineTo(740, 0); ctx.lineTo(1060, 640); ctx.lineTo(710, 640);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    if (cfg.dust === 'gold' || cfg.dust === 'flour') {
      ctx.save();
      for (let i = 0; i < 16; i++) {
        const mx = (120 + i * 74 + Math.sin(tSec * 0.9 + i) * 28) % W;
        const my = H - ((tSec * (24 + (i % 4) * 6) + i * 52) % 520);
        const r = 2 + (i % 3) * 1.3;
        ctx.globalAlpha = 0.35 + 0.35 * Math.sin(tSec * 2.4 + i);
        ctx.fillStyle = cfg.dust === 'flour' ? '#fffbeb' : '#fde68a';
        ctx.beginPath();
        ctx.arc(mx, my, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (cfg.dust === 'leaves') {
      ctx.save();
      for (let i = 0; i < 8; i++) {
        const lx = ((tSec * (32 + i * 4) + i * 165) % (W + 80)) - 40;
        const ly = 210 + ((tSec * 22 + i * 70) % 420) + Math.sin(tSec * 2.5 + i) * 18;
        ctx.translate(lx, ly);
        ctx.rotate(tSec * 1.6 + i);
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = i % 2 === 0 ? '#84cc16' : '#f59e0b';
        ctx.beginPath();
        ctx.ellipse(0, 0, 7, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      }
      ctx.restore();
    } else if (cfg.dust === 'smoke') {
      ctx.save();
      for (let i = 0; i < 5; i++) {
        const phase = (tSec * 0.45 + i * 0.2) % 1;
        const sx = 682 + phase * 38 + Math.sin(phase * 6 + i) * 6;
        const sy = 212 - phase * 95;
        ctx.globalAlpha = (1 - phase) * 0.45;
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(sx, sy, 8 + phase * 18, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (cfg.dust === 'mist') {
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const mx = 420 + ((tSec * 45 + i * 210) % 820);
        const my = 220 + i * 110;
        const mg = ctx.createLinearGradient(mx - 80, my, mx + 80, my);
        mg.addColorStop(0, 'rgba(224,242,254,0)');
        mg.addColorStop(0.5, 'rgba(224,242,254,0.22)');
        mg.addColorStop(1, 'rgba(224,242,254,0)');
        ctx.fillStyle = mg;
        ctx.fillRect(mx - 80, my - 10, 160, 20);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  function startMcqAnimator(scr) {
    ensureAnimAssets();
    const baseImg = ensureStageImage(scr.image);
    if (animRafId) cancelAnimationFrame(animRafId);
    const loop = (now) => {
      const cvs = document.getElementById('mcqStageCanvas');
      if (!cvs) { animRafId = null; return; }
      if (!sceneFrameDue(now)) { animRafId = requestAnimationFrame(loop); return; }
      const ctx = cvs.getContext('2d');
      const st = STATE.mcq[scr.id] || {};
      const t = sceneClock(now);
      if (scr.animPreset === 'site_sign') {
        drawSiteSignStage(ctx, t, baseImg, scr, st);
      } else if (scr.animPreset === 'plane_flight') {
        drawPlaneFlightStage(ctx, t, scr, st);
      } else {
        drawAmbientSceneStage(ctx, t, baseImg, scr.animPreset || 'harbor_bridge', scr, st);
      }
      animRafId = requestAnimationFrame(loop);
    };
    animRafId = requestAnimationFrame(loop);
  }

  // --- Studio Teacher Audio & Character Dialogue Engine (Zero Browser TTS, Zero Synth SFX) ---
  function initStudioBadge() {
    const badge = document.getElementById('voiceBadge');
    if (badge) badge.textContent = '🎙 Studio: Omar, Dad & Teacher';
  }
  initStudioBadge();

  function stopAllAudio(keepSpark) {
    if (global.GuideSpark) {
      if (keepSpark) global.GuideSpark.interrupt();
      else global.GuideSpark.cancel();
    }
    if (audioQueueTimer) { clearTimeout(audioQueueTimer); audioQueueTimer = null; }
    if (currentAudio) {
      try { currentAudio.pause(); currentAudio.currentTime = 0; } catch (e) {}
      currentAudio = null;
    }
    clearSpeakerGlow();
  }

  let audioQueueTimer = null;
  let sharedAudioCtx = null;

  function ensureAudioCtx() {
    if (!sharedAudioCtx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (AC) sharedAudioCtx = new AC();
    }
    if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    STATE.audioUnlocked = true;
    return sharedAudioCtx;
  }

  function unlockParentAudioFromGesture() {
    ensureAudioCtx();
    initStudioBadge();
  }

  global.__ajyalUnlockAudio = unlockParentAudioFromGesture;

  // ---- v2 full screen: default after Start, with an exit / re-enter control ----
  function fsElement() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function fsSupported() {
    const d = document.documentElement;
    const can = Boolean(d.requestFullscreen || d.webkitRequestFullscreen);
    const enabled = document.fullscreenEnabled !== undefined ? document.fullscreenEnabled : Boolean(document.webkitFullscreenEnabled);
    return can && enabled !== false;
  }
  function enterFullscreen() {
    const d = document.documentElement;
    try {
      const p = d.requestFullscreen ? d.requestFullscreen({ navigationUI: 'hide' }) : (d.webkitRequestFullscreen ? d.webkitRequestFullscreen() : null);
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (e) { /* blocked (e.g. LMS frame without allow="fullscreen"): stay in the window */ }
  }
  function exitFullscreen() {
    try {
      const p = document.exitFullscreen ? document.exitFullscreen() : (document.webkitExitFullscreen ? document.webkitExitFullscreen() : null);
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (e) {}
  }
  function syncFsToggle() {
    const b = document.getElementById('fsToggleBtn');
    if (!b) return;
    if (!fsSupported() || !STATE.fsOffered) { b.hidden = true; return; }
    const on = Boolean(fsElement());
    b.hidden = false;
    b.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
    const lbl = document.getElementById('fsToggleLabel');
    if (lbl) lbl.textContent = on ? 'Exit full screen' : 'Full screen';
    b.querySelector('path').setAttribute('d', on
      ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5'
      : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5');
  }
  global.__ajyalEnterFullscreen = () => {
    STATE.fsOffered = true;
    if (fsSupported()) enterFullscreen();
    syncFsToggle();
  };
  document.addEventListener('fullscreenchange', syncFsToggle);
  document.addEventListener('webkitfullscreenchange', syncFsToggle);
  document.addEventListener('pointerdown', ensureAudioCtx, { once: true, passive: true });

  function getSvgIcon(key) {
    const svgs = {
      bridge: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 16h20M4 16V10a8 8 0 0 1 16 0v6M8 16a4 4 0 0 1 8 0"/></svg>',
      workers: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="7" r="3"/><path d="M3 20v-2a5 5 0 0 1 10 0v2"/><circle cx="17" cy="9" r="2.5"/><path d="M15 20v-1.5a4 4 0 0 1 6 0V20"/></svg>',
      arch1: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 19h18M5 19v-7a7 7 0 0 1 14 0v7"/></svg>',
      arches2: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 19h20M3 19v-5a4.5 4.5 0 0 1 9 0v5M12 19v-5a4.5 4.5 0 0 1 9 0v5"/></svg>',
      gear: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M4.9 4.9l2.1 2.1m10 10l2.1 2.1M2 12h3m14 0h3M4.9 19.1l2.1-2.1m10-10l2.1-2.1"/></svg>'
    };
    const big = {
      star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
      one: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="7" y="8" width="10" height="9" rx="4"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
      many: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2.5" y="11" width="7" height="7" rx="3"/><rect x="8.5" y="5" width="7" height="7" rx="3"/><rect x="14.5" y="11" width="7" height="7" rx="3"/></svg>',
      check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5l4.5 4.5 10.5-10.5"/></svg>',
      cross: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
    };
    return svgs[key] || big[key] || '';
  }

  function modernPointerHtml(id, dir = 'right', cls = 'guide-hand', styleAttr = '') {
    const tf =
      dir === 'left' ? 'scaleX(-1)' : dir === 'down' ? 'rotate(90deg)' : dir === 'up' ? 'rotate(-90deg)' : 'none';
    const styleStr = styleAttr ? ` style="${esc(styleAttr)}"` : '';
    // v2.2: the Guide Spark pointer (folded aqua sheet, ARCHITECTURE §4.12) replaces pointing_hand.png.
    const ptr = global.GuideSpark
      ? global.GuideSpark.pointerSvg('ptr-img ptr-spark', `transform:${tf}`)
      : `<img class="ptr-img" style="transform:${tf}" src="assets/pointing_hand.png" alt="" />`;
    return `<span class="${esc(cls)}" id="${esc(id)}"${styleStr} aria-hidden="true">${ptr}</span>`;
  }

  const STUDIO_AUDIO_IDS = new Set([
    'bridge_b1_line', 'bridge_b2_line', 'bridge_b3_line', 'bridge_b4_line',
    'formula_arrange_instr', 'formula_arrange_demo', 'hots_create_instr',
    'challenge_unlock_praise', 'mast_gate_prompt', 'mast_pass_praise',
    'ccq_1', 'ccq_2', 'ccq_3', 'hots_eval', 'hots_fixed',
    'lab_act_1', 'lab_act_2', 'lab_act_3', 'lab_pas_1', 'lab_pas_2', 'lab_pas_3',
    'mast_1', 'mast_3', 'mast_5', 'off_bridge_designed',
    'off_tunnel_step1', 'off_tunnel_step2', 'off_tunnel_step3', 'ord_1',
    'pb_model_1', 'pb_model_3', 'pb_stone_cut', 'prac_1', 'prac_2', 'prac_3', 'prac_4',
    'qa_a1', 'qa_a3', 'qa_q1', 'qa_q3',
    'sit_dad_1', 'sit_dad_2', 'sit_instr', 'sit_omar_1', 'sit_omar_2',
    'tun_1', 'tun_5', 'tun_6',
    'v3_build', 'v3_design', 'v3_dig', 'v3_fly', 'v3_grow', 'v3_make',
    'val_quote', 'yt_bridges_q',
    'guide_boost_o1', 'guide_boost_o2', 'guide_scr_ccq_1', 'guide_scr_ccq_2', 'guide_scr_ccq_3',
    'guide_scr_finale', 'guide_scr_hots_create', 'guide_scr_hots_eval', 'guide_scr_hots_fix',
    'guide_scr_interactive_video', 'guide_scr_machine_1', 'guide_scr_machine_2', 'guide_scr_machine_3',
    'guide_scr_mast_1', 'guide_scr_mast_2', 'guide_scr_mast_3',
    'guide_scr_p1', 'guide_scr_p2', 'guide_scr_p3', 'guide_scr_p4',
    'guide_scr_qa_1', 'guide_scr_qa_2', 'guide_scr_rule_anchor', 'guide_scr_situation_2',
    'guide_scr_tile_builder', 'guide_scr_tunnel_seq', 'guide_scr_value', 'guide_scr_warmup_ccq',
    'hint_check_be_v3', 'hint_uncountable', 'hint_passive_focus', 'hint_word_order',
    'hint_find_v3', 'hint_not_v3', 'praise_v3_spotted', 'hint_question_order',
    'hint_tun_ending', 'praise_great_job',
    'finale_keep_practising', 'guide_recheck_intro', 'guide_scr_factory', 'guide_scr_fluency', 'guide_scr_mast_build', 'guide_scr_mast_v3', 'guide_scr_mastery_remedial', 'guide_scr_mission_break',
    'guide_scr_q_morph', 'guide_scr_retrieval', 'guide_scr_speak', 'guide_scr_stage_1', 'guide_scr_stage_2', 'guide_scr_stage_3', 'qm_bread_q', 'qm_stones_q'
  ]);

  // v1.5 clips still to record (see subjects/english/lessons/ew5-u3-grammar/VOICE_SCRIPT.md). Until a clip exists the
  // screen stays silent and the on-screen text carries the instruction. After recording, move the id
  // into STUDIO_AUDIO_IDS above and add <file href="res/audio/<id>.mp3"/> to imsmanifest.xml.
  const PENDING_STUDIO_AUDIO = [
    'guide_scr_stage_1', 'guide_scr_stage_2', 'guide_scr_stage_3', 'guide_scr_speak',
    'guide_scr_mission_break', 'guide_scr_retrieval', 'guide_scr_q_morph', 'qm_bread_q', 'qm_stones_q',
    'guide_scr_factory', 'guide_scr_fluency', 'guide_scr_mast_v3', 'guide_scr_mast_build',
    'guide_recheck_intro', 'finale_keep_practising', 'guide_scr_mastery_remedial',
    'guide_scr_say_marker', 'hint_say_again'
  ];
  void PENDING_STUDIO_AUDIO;

  function clearSpeakerGlow() {
    if (activeAudioBtn) {
      activeAudioBtn.classList.remove('playing', 'speaking-now');
      activeAudioBtn = null;
    }
  }

  function playMp3(audioId, btnEl, onEnded, onStart, spark) {
    if (!audioId) {
      if (onEnded) onEnded();
      return;
    }
    const GS = spark && global.GuideSpark && STATE.introDone ? global.GuideSpark : null;
    stopAllAudio(Boolean(GS));
    if (GS) GS.hold();
    let done = false;
    const finish = (ended) => {
      if (done) return;
      done = true;
      clearSpeakerGlow();
      if (GS) { if (ended === true) GS.done(); else GS.cancel(); }
      if (onEnded) onEnded();
    };
    try {
      const audio = new Audio('audio/' + encodeURIComponent(audioId) + '.mp3');
      currentAudio = audio;
      activeAudioBtn = btnEl || null;
      if (activeAudioBtn) activeAudioBtn.classList.add('playing', 'speaking-now');
      audio.addEventListener('ended', () => finish(true));
      audio.addEventListener('error', () => finish(false));
      if (GS) audio.addEventListener('playing', () => { if (currentAudio === audio) GS.say({ form: spark.form, audio, clipId: audioId }); }, { once: true });
      if (typeof onStart === 'function') audio.addEventListener('playing', () => onStart(audio), { once: true });
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => finish());
      }
    } catch (e) {
      finish();
    }
  }

  // Guide Spark: one form, one job (ARCHITECTURE §4.12). Rules live in the shared module; lesson data can
  // override a line (`guideForm` on a screen, or LESSON_DATA.guideForms = { clipId: form }).
  function sparkFormFor(audioId, text, override) {
    const scr = getScreenDef(STATE.queue[STATE.cursor]);
    const forms = (DATA && DATA.guideForms) || {};
    return global.GuideSpark.formFor(audioId, text, { screenType: scr && scr.type, override: override || forms[audioId] });
  }

  function speakText(text, studioAudioId, btnEl, optsOrMode = 'user') {
    const opts = typeof optsOrMode === 'string' ? { mode: optsOrMode } : (optsOrMode || {});
    const mode = opts.mode || 'user';
    const onEnd = typeof opts.onEnd === 'function' ? opts.onEnd : null;
    const token = opts.token;
    const isStale = () => token !== undefined && token !== chatToken;

    if (!STATE.soundEnabled) {
      if (onEnd && !isStale()) {
        const est = Math.min(2600, Math.max(700, (text || '').split(/\s+/).length * 140));
        machineTimers.push(setTimeout(() => { if (!isStale()) onEnd(); }, est));
      }
      return;
    }
    if (audioQueueTimer) { clearTimeout(audioQueueTimer); audioQueueTimer = null; }

    const willPlay = Boolean(studioAudioId && (STUDIO_AUDIO_IDS.has(studioAudioId) || studioAudioId.startsWith('off_')));
    const spark = willPlay && opts.role === 'narrator' && global.GuideSpark ? { form: sparkFormFor(studioAudioId, text, opts.sparkForm) } : null;
    const run = () => {
      if (isStale()) return;
      if (willPlay) {
        playMp3(studioAudioId, btnEl, onEnd, opts.onStart, spark);
      } else if (onEnd && !isStale()) {
        onEnd();
      }
    };

    if (mode === 'auto') {
      // Hold the screen's pointers now (same frame as the render) so they do not flash before the spark brings them.
      if (spark && global.GuideSpark && STATE.introDone) global.GuideSpark.hold();
      audioQueueTimer = setTimeout(run, 320);
    } else {
      run();
    }
  }

  function showPraise(msg, starsEarned, likesEarned) {
    telemetry.awardMotivation({ stars: starsEarned, likes: likesEarned, incrementStreak: true });
    updateHud();

    const old = document.querySelector('.praise-toast');
    if (old) old.remove();
    const toast = document.createElement('div');
    toast.className = 'praise-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 1450);
  }

  function getPerformanceTier() {
    if (STATE.boostersInjected.has('boost_o1') || STATE.boostersInjected.has('boost_o2')) return 'support';
    const practiceIds = ['scr_p1', 'scr_p2', 'scr_p3', 'scr_p4'];
    const solvedPractice = practiceIds.filter((id) => STATE.mcq[id] && STATE.mcq[id].solved);
    const failedPractice = practiceIds.filter((id) => STATE.mcq[id] && STATE.mcq[id].attempts > 1);
    if (failedPractice.length >= 2) return 'support';
    if (solvedPractice.length === practiceIds.length && failedPractice.length === 0) return 'challenge';
    return 'standard';
  }

  function maybeInjectAdaptiveBooster(screenObj) {
    if (!screenObj || !screenObj.adaptiveGroup) return false;
    const boosterId = 'boost_' + screenObj.adaptiveGroup;
    if (!DATA.adaptiveBoosters[boosterId] || STATE.boostersInjected.has(boosterId)) return false;
    // PEDAGOGY A5: open the remedial booster on the 2nd miss within the same objective group
    STATE.groupMisses[screenObj.adaptiveGroup] = (STATE.groupMisses[screenObj.adaptiveGroup] || 0) + 1;
    if (STATE.groupMisses[screenObj.adaptiveGroup] < 2) return false;

    STATE.boostersInjected.add(boosterId);
    STATE.queue.splice(STATE.cursor + 1, 0, boosterId);
    telemetry.track({
      stage_id: screenObj.stage_id,
      activity_id: screenObj.id,
      objective_id: screenObj.objective_id,
      action_type: 'adaptive_scaffold_triggered',
      response_payload: { inserted_booster: boosterId, after_screen: screenObj.id, path_color: 'remedial_amber' }
    });
    return true;
  }

  function maybeInjectChallengePath(screenObj) {
    if (!screenObj || screenObj.id !== 'scr_p4') return false;
    if (getPerformanceTier() !== 'challenge') return false;
    if (!DATA.adaptiveBoosters.challenge_o3 || STATE.boostersInjected.has('challenge_o3')) return false;

    STATE.boostersInjected.add('challenge_o3');
    STATE.queue.splice(STATE.cursor + 1, 0, 'challenge_o3');
    telemetry.track({
      stage_id: screenObj.stage_id,
      activity_id: screenObj.id,
      objective_id: screenObj.objective_id,
      action_type: 'adaptive_challenge_unlocked',
      response_payload: { inserted_challenge: 'challenge_o3', after_screen: screenObj.id, path_color: 'challenge_purple' }
    });
    return true;
  }

  function getScreenDef(id) {
    return DATA.adaptiveBoosters[id] || DATA.screens.find((s) => s.id === id);
  }

  function startTimer(id) {
    if (!STATE.itemStartMs[id]) STATE.itemStartMs[id] = Date.now();
  }

  function elapsedMs(id) {
    const t0 = STATE.itemStartMs[id];
    return t0 ? Math.max(250, Date.now() - t0) : 900;
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // --- Flying Capsule Helper (GPU-Composited GSAP Curved Arc Coordinate Flight) ---
  // --- 1. Rich Interactive Hero ---
  function renderHero(body, scr) {
    body.innerHTML = `
      <div class="hero-layout">
        <div class="scene-frame">
          <img src="${esc(scr.image)}" alt="Tunnels and bridges 3D scene" class="scene-img hero-kenburns" />
          <div id="heroPins"></div>
          <div id="heroTipSlot"></div>
        </div>
        <div class="hero-copy">
          <span class="stage-badge">${esc(scr.cue)}</span>
          <h2 class="hero-title">${esc(scr.title)}</h2>
          <p class="hero-sub">${esc(scr.subtitle)}</p>
          <p style="margin:0;color:var(--muted);font-weight:600;font-size:0.96rem;">
            Tap the glowing pins on the picture to explore, or jump straight into your mission!
          </p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
            <button type="button" id="startAdventureBtn" class="btn btn-primary btn-lg">Start Adventure ▶</button>
            <button type="button" id="replayIntroBtn" class="btn btn-secondary">🎬 Replay Intro</button>
          </div>
        </div>
      </div>
    `;

    const pinsEl = body.querySelector('#heroPins');
    scr.hotspots.forEach((h, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hotspot-pin' + (STATE.heroPin === i ? ' lit' : '');
      btn.style.left = h.x + '%';
      btn.style.top = h.y + '%';
      btn.textContent = h.label;
      btn.onclick = () => {
        STATE.heroPin = i;
        speakText(h.tip);
        renderCurrentScreen();
      };
      pinsEl.appendChild(btn);
    });

    if (STATE.heroPin !== null) {
      const active = scr.hotspots[STATE.heroPin];
      body.querySelector('#heroTipSlot').innerHTML = `
        <div class="hotspot-tooltip">
          <span>✨ ${esc(active.tip)}</span>
          <button type="button" class="audio-btn" id="heroTipAudio">🔊</button>
        </div>
      `;
      body.querySelector('#heroTipAudio').onclick = () => speakText(active.tip);
    }

    body.querySelector('#startAdventureBtn').onclick = () => {
      navigate(1);
    };
    const rIntro = body.querySelector('#replayIntroBtn');
    if (rIntro) {
      rIntro.onclick = () => {
        const f = document.getElementById('introF');
        if (!f) return;
        stopAllAudio();
        f.hidden = false;
        f.classList.remove('fade-out');
        try { f.contentWindow.postMessage({ ajyalIntroCmd: 'replay' }, '*'); } catch (e) {}
      };
    }
  }

  // --- 2. Situation Trip: Full-Slide Visual Scene -> Sign Hotspot -> Smooth Gradual Zoom ---
  function renderSituationTrip(body, scr) {
    startTimer(scr.id);
    let zooming = false;
    let isZoomed = Boolean(STATE.signZoomed);
    if (!STATE.signLinesHeard) STATE.signLinesHeard = {};
    const heard = STATE.signLinesHeard;
    const models = scr.models || [];
    const allHeard = models.length > 0 && models.every((_, i) => heard[i]);

    const turns = scr.dialogue && scr.dialogue.length
      ? scr.dialogue
      : [
          { id: 'turn_1', speaker: 'omar', role: 'kid', label: '👦 Omar (Grade 5)', line: scr.omarLine, audio: scr.omarAudio },
          { id: 'turn_2', speaker: 'dad', role: 'dad', label: '👨 Dad', line: scr.dadLine, audio: scr.dadAudio }
        ];

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-core" id="tripBadge">${esc(isZoomed ? (scr.signBadge || 'Roadside Discovery • Look Closer') : scr.badge)}</span>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="cue-pill" id="tripCue">${esc(isZoomed ? (scr.signCue || 'Tap a line to hear it.') : scr.cue)}</span>
          <button type="button" class="mini-step-btn" id="replayChatBtn">${isZoomed ? '🚗 Back to Car' : '🔊 Replay Story'}</button>
        </div>
      </div>
      <h2 class="screen-title" id="tripTitle">${esc(isZoomed ? (scr.signTitle || 'Which words come first?') : scr.title)}</h2>
      <div class="situation-full-stage">
        <div class="scene-frame" id="tripSceneFrame">
          <div class="trip-camera-rig" id="tripCameraRig" data-intro-target>
            <div class="trip-suspension" id="tripSuspension">
              <img src="assets/story_omar_dad.jpg" id="tripSceneImg" alt="Omar and Dad approaching the stone bridge and green roadside sign" class="scene-img" />
              <div class="trip-sun-sweep" aria-hidden="true"></div>
              <span class="trip-river-glint" aria-hidden="true" style="left:36.5%;top:41.5%;animation-delay:0s;"></span>
              <span class="trip-river-glint" aria-hidden="true" style="left:41.8%;top:43.2%;animation-delay:0.75s;"></span>
              <span class="trip-river-glint" aria-hidden="true" style="left:38.8%;top:45.6%;animation-delay:1.45s;"></span>
              <span class="trip-gps-dot" aria-hidden="true"></span>

              <!-- Animated Character Layers (Dad head, Omar pointing arm, Omar head) -->
              <div class="char-rig-layer char-dad-head" id="dadHeadRig" aria-hidden="true">
                <img src="assets/anim/story_dad_head.png" alt="" />
                <span class="char-eye-lid char-dad-lid"></span>
                <span class="char-mouth-fx char-dad-mouth" id="dadMouthFx"></span>
              </div>
              <div class="char-rig-layer char-omar-arm" id="omarArmRig" aria-hidden="true">
                <img src="assets/anim/story_omar_arm.png" alt="" />
              </div>
              <div class="char-rig-layer char-omar-head" id="omarHeadRig" aria-hidden="true">
                <img src="assets/anim/story_omar_head.png" alt="" />
                <span class="char-eye-lid char-omar-lid"></span>
                <span class="char-mouth-fx char-omar-mouth" id="omarMouthFx"></span>
              </div>

              <button type="button" class="sign-hotspot" id="tapSignBtn" title="Click the green Stone Bridge sign ahead">
                <span>🔍 Read Sign</span>
              </button>
              ${modernPointerHtml('tripHandCue', 'right', 'hand-cue', 'left:74.5%;top:37.5%;')}
            </div>
          </div>

          <div class="situation-float-bar" id="signActionBanner" ${isZoomed ? 'hidden' : ''}>
            <div>
              <div class="situation-float-speaker" id="signFloatSpeaker">🎧 Story Audio</div>
              <div class="situation-float-line" id="signBannerText">Listen to Omar &amp; Dad as they drive toward the stone bridge...</div>
            </div>
            <span id="signBannerIcon" style="font-size:1.35rem;flex-shrink:0;">🎧</span>
          </div>

          <!-- Unified Single-Image Zoomed Visitor Notice Board -->
          <div class="trip-sign-overlay ${isZoomed ? 'is-open' : ''}" id="tripSignOverlay" ${isZoomed ? '' : 'hidden aria-hidden="true"'}>
            <div class="trip-sign-board" id="tripSignBoard">
              <div class="trip-sign-crest">STONE BRIDGE</div>
              <div class="trip-sign-subhead ${allHeard ? 'is-found' : ''}" id="tripSignHead">${allHeard ? 'In every line, the <b>thing</b> comes first.' : 'Visitor Notice — Tap each line to hear it'}</div>
              <div class="trip-sign-lines" id="tripSignLines"></div>
              <div style="text-align:center;">
                <button type="button" class="trip-back-car-btn" id="tripBackCarBtn">← Back to Omar &amp; Dad</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const camRig = body.querySelector('#tripCameraRig');
    const suspension = body.querySelector('#tripSuspension');
    const dadHead = body.querySelector('#dadHeadRig');
    const omarHead = body.querySelector('#omarHeadRig');
    const omarArm = body.querySelector('#omarArmRig');
    const dadMouth = body.querySelector('#dadMouthFx');
    const omarMouth = body.querySelector('#omarMouthFx');
    const signBtn = body.querySelector('#tapSignBtn');
    const handCue = body.querySelector('#tripHandCue');
    const banner = body.querySelector('#signActionBanner');
    const speakerEl = body.querySelector('#signFloatSpeaker');
    const bannerIcon = body.querySelector('#signBannerIcon');
    const bannerText = body.querySelector('#signBannerText');
    const replayBtn = body.querySelector('#replayChatBtn');
    const signOverlay = body.querySelector('#tripSignOverlay');
    const signLines = body.querySelector('#tripSignLines');
    const signHead = body.querySelector('#tripSignHead');
    const backCarBtn = body.querySelector('#tripBackCarBtn');
    const sceneImg = body.querySelector('#tripSceneImg');
    const signBoardEl = body.querySelector('#tripSignBoard');

    // Atomically preload & decode the inpainted base + 3 character PNGs before swapping,
    // so the headless inpainted background is NEVER visible for even a single frame.
    let rigDisposed = false;
    (function preloadCharacterRig() {
      const urls = [
        'assets/anim/story_omar_dad_bg.jpg',
        'assets/anim/story_dad_head.png',
        'assets/anim/story_omar_head.png',
        'assets/anim/story_omar_arm.png'
      ];
      const loaders = urls.map((u) => new Promise((resolve) => {
        const im = new Image();
        im.src = u;
        const done = () => resolve(true);
        if (im.decode) im.decode().then(done, done);
        else { im.onload = done; im.onerror = done; }
      }));
      Promise.all(loaders).then(() => {
        if (rigDisposed || !suspension || !sceneImg || !suspension.isConnected) return;
        requestAnimationFrame(() => {
          if (rigDisposed || !suspension.isConnected) return;
          sceneImg.src = 'assets/anim/story_omar_dad_bg.jpg';
          suspension.classList.add('trip-rig-ready');
        });
      });
    })();
    activeAnimators.push({ kill() { rigDisposed = true; } });

    // --- Live Character Voice-Sync & Expressive Acting ---
    let charRaf = 0;
    let activeSpeaker = null;
    let activeClip = null;
    let activeAudio = null;
    let activeActTween = null;

    function stopCharActing() {
      if (charRaf) { cancelAnimationFrame(charRaf); charRaf = 0; }
      if (activeActTween) { try { activeActTween.kill(); } catch (e) {} activeActTween = null; }
      activeSpeaker = null;
      activeClip = null;
      activeAudio = null;
      if (dadMouth) { dadMouth.style.opacity = '0'; dadMouth.style.transform = 'scaleY(0.15)'; }
      if (omarMouth) { omarMouth.style.opacity = '0'; omarMouth.style.transform = 'scaleY(0.15)'; }
      if (global.gsap && !isReducedMotion()) {
        if (dadHead) global.gsap.to(dadHead, { rotation: 0, y: 0, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
        if (omarHead) global.gsap.to(omarHead, { rotation: 0, y: 0, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
        if (omarArm) global.gsap.to(omarArm, { rotation: 0, y: 0, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
      }
    }

    function envLoudness(clipId, tSec) {
      const env = global.AUDIO_ENV && global.AUDIO_ENV[clipId];
      if (!env) return 0.45 + 0.3 * Math.sin(tSec * 12);
      const hop = global.AUDIO_ENV_HOP || 0.02;
      const idx = Math.max(0, Math.min(env.length - 1, Math.floor(tSec / hop)));
      const db = env.charCodeAt(idx) - 48;
      return Math.max(0, Math.min(1, (44 - db) / 22));
    }

    function startCharSpeaking(speaker, clipId, audioEl) {
      stopCharActing();
      if (isReducedMotion()) return;
      activeSpeaker = speaker;
      activeClip = clipId;
      activeAudio = audioEl || null;

      if (global.gsap) {
        if (speaker === 'omar') {
          const tl = global.gsap.timeline({ repeat: -1, yoyo: true });
          tl.to(omarHead, { rotation: -4.2, y: -2.2, duration: 0.42, ease: 'sine.inOut' }, 0)
            .to(omarHead, { rotation: 2.4, y: 0.8, duration: 0.46, ease: 'sine.inOut' })
            .to(omarArm, { rotation: 5.5, y: -2.5, duration: 0.48, ease: 'sine.inOut' }, 0)
            .to(omarArm, { rotation: -2.2, y: 0.5, duration: 0.44, ease: 'sine.inOut' })
            .to(dadHead, { rotation: 1.8, duration: 0.75, ease: 'sine.inOut' }, 0.15);
          activeActTween = tl;
        } else if (speaker === 'dad') {
          const tl = global.gsap.timeline({ repeat: -1, yoyo: true });
          tl.to(dadHead, { rotation: 4.0, y: -1.8, duration: 0.48, ease: 'sine.inOut' }, 0)
            .to(dadHead, { rotation: -1.6, y: 0.9, duration: 0.52, ease: 'sine.inOut' })
            .to(omarHead, { rotation: -2.0, duration: 0.72, ease: 'sine.inOut' }, 0.1)
            .to(omarArm, { rotation: 2.0, duration: 0.8, ease: 'sine.inOut' }, 0.1);
          activeActTween = tl;
        }
      }

      const tick = () => {
        charRaf = requestAnimationFrame(tick);
        const tSec = activeAudio && !activeAudio.paused ? (activeAudio.currentTime || 0) : (performance.now() / 1000);
        const loud = activeAudio && activeAudio.paused ? 0 : envLoudness(activeClip, tSec);
        const mEl = activeSpeaker === 'dad' ? dadMouth : omarMouth;
        if (mEl) {
          mEl.style.opacity = String((loud * 0.88).toFixed(2));
          mEl.style.transform = `scaleY(${(0.18 + loud * 1.12).toFixed(2)})`;
        }
      };
      charRaf = requestAnimationFrame(tick);
    }

    activeAnimators.push({ kill: stopCharActing });

    // Subtle idle breathing on characters
    if (global.gsap && !isReducedMotion()) {
      const idleTl = global.gsap.timeline({ repeat: -1, yoyo: true });
      idleTl.to(dadHead, { y: -1.2, duration: 2.3, ease: 'sine.inOut' }, 0)
            .to(omarHead, { y: -1.4, duration: 2.0, ease: 'sine.inOut' }, 0.4)
            .to(omarArm, { rotation: 1.6, duration: 2.2, ease: 'sine.inOut' }, 0.2);
      activeAnimators.push(idleTl);
    }

    // Build the 3 interactive karaoke sentences inside the unified sign board
    models.forEach((m, i) => {
      const row = document.createElement('div');
      row.className = 'sz-line' + (heard[i] ? ' is-heard' : '');
      row.innerHTML = `
        <span class="sz-text">${roleSentenceHtml(m.parts)}</span>
        <button type="button" class="sz-play" aria-label="Listen: ${esc(m.plain)}">${speakerSvg()}</button>`;
      row.onclick = () => {
        if (!isZoomed) return;
        STATE.signHeard = true;
        heard[i] = true;
        row.classList.add('is-heard');
        signLines.querySelectorAll('.sz-line').forEach((r) => r.classList.toggle('is-playing', r === row));
        refreshFooterNextCue(scr);
        speakWithWords(m.plain, m.audio, Array.from(row.querySelectorAll('.kw')), row.querySelector('.sz-play'), () => {
          row.classList.remove('is-playing');
          if (models.every((_, j) => heard[j])) {
            if (signHead && !signHead.classList.contains('is-found')) {
              signHead.classList.add('is-found');
              signHead.innerHTML = 'In every line, the <b>thing</b> comes first.';
              if (global.gsap && !isReducedMotion()) {
                global.gsap.from(signHead, { y: -8, autoAlpha: 0, duration: MOTION.base, ease: MOTION.ease, clearProps: 'transform,opacity,visibility' });
                global.gsap.fromTo(signLines.querySelectorAll('.rp-obj'), { scale: 1 }, { scale: 1.06, duration: 0.18, yoyo: true, repeat: 1, stagger: 0.12, ease: MOTION.ease });
              }
              telemetry.track({ stage_id: scr.stage_id, activity_id: 'scr_situation_2', action_type: 'discovery_pattern_revealed', response_payload: { pattern: 'receiver_first' }, duration_ms: elapsedMs(scr.id) });
            }
          }
        });
      };
      signLines.appendChild(row);
    });

    function revealInstruction() {
      stopCharActing();
      if (banner) banner.classList.add('action-ready');
      if (speakerEl) speakerEl.textContent = '👉 Your Turn';
      if (bannerIcon) bannerIcon.textContent = '👉';
      if (bannerText) bannerText.textContent = scr.signInstructionShort || scr.signInstruction || 'Tap the green STONE BRIDGE sign ahead!';
      if (signBtn) signBtn.classList.add('sign-spotlight');
      if (handCue) handCue.classList.add('cue-spotlight');
      if (omarArm && global.gsap && !isReducedMotion()) {
        global.gsap.to(omarArm, { rotation: 4.5, duration: 0.55, yoyo: true, repeat: 3, ease: 'sine.inOut' });
      }
    }

    function playDialogueSequence() {
      clearAsyncVisuals();
      stopAllAudio();
      stopCharActing();
      const myToken = chatToken;
      if (banner) banner.classList.remove('action-ready');
      if (signBtn) signBtn.classList.remove('sign-spotlight');
      if (handCue) handCue.classList.remove('cue-spotlight');
      if (speakerEl) speakerEl.textContent = '🎧 Story Audio';
      if (bannerIcon) bannerIcon.textContent = '🎧';
      if (bannerText) bannerText.textContent = "Listen to Omar & Dad's conversation...";

      function nextTurn(i) {
        if (myToken !== chatToken) return;
        if (i >= turns.length) {
          revealInstruction();
          if (scr.signInstruction) {
            speakText(scr.signInstruction, scr.signInstructionAudio, banner, {
              mode: 'auto',
              role: 'narrator',
              token: myToken
            });
          }
          return;
        }
        const t = turns[i];
        if (speakerEl) speakerEl.textContent = t.label;
        if (bannerIcon) bannerIcon.textContent = '🔊';
        if (bannerText) bannerText.textContent = `"${t.line}"`;
        if (camRig && global.gsap && !isReducedMotion()) {
          const poses = [
            { scale: 1.055, xPercent: -0.8, yPercent: 0.2, duration: 2.1 },
            { scale: 1.07, xPercent: 1.0, yPercent: 0.1, duration: 2.1 },
            { scale: 1.09, xPercent: -1.1, yPercent: -0.2, duration: 2.1 },
            { scale: 1.12, xPercent: -2.4, yPercent: -0.5, duration: 2.2 }
          ];
          const pose = poses[Math.min(i, poses.length - 1)];
          global.gsap.to(camRig, Object.assign({}, pose, { ease: 'power2.inOut', overwrite: 'auto' }));
        }
        speakText(t.line, t.audio, banner, {
          mode: i === 0 ? 'user' : 'auto',
          role: t.role,
          token: myToken,
          onStart: (audioEl) => startCharSpeaking(t.speaker, t.audio, audioEl),
          onEnd: () => {
            stopCharActing();
            nextTurn(i + 1);
          }
        });
      }
      nextTurn(0);
    }

    // --- ONE Natural Zoom Straight Into the Green Sign on the EXACT SAME IMAGE ---
    function zoomIntoSign() {
      if (zooming || isZoomed) return;
      zooming = true;
      isZoomed = true;
      STATE.signZoomed = true;
      clearAsyncVisuals();
      stopAllAudio();
      stopCharActing();
      if (banner) banner.hidden = true;
      if (signBtn) signBtn.style.opacity = '0';
      if (handCue) handCue.style.opacity = '0';
      if (suspension) suspension.style.animationPlayState = 'paused';

      const badgeEl = body.querySelector('#tripBadge');
      const cueEl = body.querySelector('#tripCue');
      const titleEl = body.querySelector('#tripTitle');
      if (badgeEl) badgeEl.textContent = scr.signBadge || 'Roadside Discovery • Look Closer';
      if (cueEl) cueEl.textContent = scr.signCue || 'Tap a line to hear it.';
      if (titleEl) titleEl.textContent = scr.signTitle || 'Which words come first?';
      if (replayBtn) replayBtn.textContent = '🚗 Back to Car';

      telemetry.track({ stage_id: scr.stage_id, activity_id: 'scr_situation_2', action_type: 'sign_zoomed', duration_ms: elapsedMs(scr.id) });

      const finishZoom = () => {
        zooming = false;
        if (signOverlay) {
          signOverlay.hidden = false;
          signOverlay.classList.add('is-open');
          signOverlay.removeAttribute('aria-hidden');
          signOverlay.style.opacity = '1';
        }
        refreshFooterNextCue(scr);
        if (scr.signGuideIntro && scr.signGuideAudio) {
          speakText(scr.signGuideIntro, scr.signGuideAudio, document.getElementById('guideReplayBtn'), { mode: 'auto', role: 'narrator' });
        }
      };

      if (!global.gsap || isReducedMotion() || !camRig) {
        if (camRig) camRig.style.transform = 'scale(5.8)';
        finishZoom();
        return;
      }

      // Zoom directly into the exact green STONE BRIDGE sign center (89.4%, 39.8%) on this single image
      global.gsap.set(camRig, { transformOrigin: '89.4% 39.8%' });
      const tl = global.gsap.timeline({ onComplete: finishZoom });
      tl.to(camRig, {
        scale: 5.9,
        xPercent: 0,
        yPercent: 0,
        duration: 1.35,
        ease: 'power3.inOut'
      }, 0);
      if (signOverlay && signBoardEl) {
        tl.call(() => {
          signOverlay.hidden = false;
          signOverlay.classList.add('is-open');
          signOverlay.removeAttribute('aria-hidden');
        }, null, 0.72);
        tl.fromTo(signOverlay, { opacity: 0 }, { opacity: 1, duration: 0.48, ease: 'power2.out' }, 0.72);
        tl.fromTo(signBoardEl, { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.52, ease: 'power3.out', clearProps: 'transform,opacity' }, 0.74);
      }
      activeAnimators.push(tl);
    }

    function zoomBackToCar() {
      if (zooming || !isZoomed) return;
      zooming = true;
      isZoomed = false;
      STATE.signZoomed = false;
      stopAllAudio();
      if (signOverlay) {
        signOverlay.classList.remove('is-open');
        signOverlay.setAttribute('aria-hidden', 'true');
        if (global.gsap && !isReducedMotion()) {
          global.gsap.to(signOverlay, { opacity: 0, duration: 0.24, ease: 'power2.out', onComplete: () => { signOverlay.hidden = true; } });
        } else {
          signOverlay.hidden = true;
        }
      }

      const badgeEl = body.querySelector('#tripBadge');
      const cueEl = body.querySelector('#tripCue');
      const titleEl = body.querySelector('#tripTitle');
      if (badgeEl) badgeEl.textContent = scr.badge;
      if (cueEl) cueEl.textContent = scr.cue;
      if (titleEl) titleEl.textContent = scr.title;
      if (replayBtn) replayBtn.textContent = '🔊 Replay Story';

      const finishBack = () => {
        zooming = false;
        if (banner) banner.hidden = false;
        if (signBtn) signBtn.style.opacity = '';
        if (handCue) handCue.style.opacity = '';
        if (suspension) suspension.style.animationPlayState = 'running';
        revealInstruction();
      };

      if (!global.gsap || isReducedMotion() || !camRig) {
        if (camRig) camRig.style.transform = '';
        finishBack();
        return;
      }

      const tl = global.gsap.timeline({ onComplete: finishBack });
      tl.to(camRig, {
        scale: 1.035,
        xPercent: 0,
        yPercent: 0,
        duration: 1.15,
        ease: 'power3.inOut'
      }, 0);
      activeAnimators.push(tl);
    }

    // Initial camera state
    if (camRig && global.gsap && !isReducedMotion()) {
      if (isZoomed) {
        global.gsap.set(camRig, { transformOrigin: '89.4% 39.8%', scale: 5.9, xPercent: 0, yPercent: 0 });
        if (suspension) suspension.style.animationPlayState = 'paused';
        if (signBtn) signBtn.style.opacity = '0';
        if (handCue) handCue.style.opacity = '0';
      } else {
        global.gsap.set(camRig, { transformOrigin: '50% 50%', scale: 1.035, xPercent: 0, yPercent: 0 });
      }
    }

    signBtn.onclick = zoomIntoSign;
    if (backCarBtn) backCarBtn.onclick = zoomBackToCar;
    STATE.launchTripToSign = zoomIntoSign;

    replayBtn.onclick = () => {
      if (isZoomed) {
        zoomBackToCar();
      } else {
        STATE.sitAutoPlayed = true;
        playDialogueSequence();
      }
    };

    onSituationIntroDone = () => {
      if (STATE.queue[STATE.cursor] === scr.id && !isZoomed) {
        STATE.sitAutoPlayed = true;
        playDialogueSequence();
      }
    };

    if (!isZoomed) {
      if (STATE.introDone && !STATE.sitAutoPlayed) {
        STATE.sitAutoPlayed = true;
        machineTimers.push(setTimeout(() => playDialogueSequence(), 220));
      } else if (STATE.sitAutoPlayed) {
        revealInstruction();
      }
    }
  }

  // --- 3. Straight-On Stone Bridge Visitor Signboard Showcase ---
  // =====================================================================
  // v2 — Words light up as they are spoken (shared by sign, stage, speaking, concept cards)
  // =====================================================================
  let activeKaraoke = null;

  function syllableWeight(word) {
    const w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
    if (!w) return 0.4;
    const groups = w.replace(/e$/, '').match(/[aeiouy]+/g);
    return Math.max(1, groups ? groups.length : 1);
  }

  // Word start times (s) for a clip: split the voiced span by syllables, then snap each boundary
  // to the quietest 20 ms frame within ±120 ms (the natural gap between spoken words).
  function wordStartTimes(clipId, words, duration) {
    // Exact spoken word starts (scripts/audio_timings.py, Parakeet) when they match the words on screen.
    const aligned = global.AUDIO_WORDS && global.AUDIO_WORDS[clipId];
    if (aligned && aligned.length === words.length) return aligned.map((w) => w.s);
    const env = global.AUDIO_ENV && global.AUDIO_ENV[clipId];
    const hop = global.AUDIO_ENV_HOP || 0.02;
    const weights = words.map(syllableWeight);
    const total = weights.reduce((a, b) => a + b, 0) || 1;
    if (!env) {
      const d = duration || words.length * 0.35;
      let acc = 0;
      return weights.map((w) => { const t = (acc / total) * d; acc += w; return t; });
    }
    const db = Array.from(env, (c) => c.charCodeAt(0) - 48);
    let a = 0;
    while (a < db.length - 1 && db[a] > 45) a++;
    let b = db.length - 1;
    while (b > a && db[b] > 45) b--;
    const starts = [a];
    let acc = 0;
    for (let i = 0; i < words.length - 1; i++) {
      acc += weights[i];
      const k = Math.round(a + (b - a) * (acc / total));
      let best = k;
      for (let j = Math.max(a + 1, k - 6); j <= Math.min(b - 1, k + 6); j++) if (db[j] > db[best]) best = j;
      starts.push(Math.max(best, starts[starts.length - 1] + 2));
    }
    return starts.map((f) => f * hop);
  }

  function stopKaraoke() {
    if (activeKaraoke) { activeKaraoke.stop(); activeKaraoke = null; }
  }

  // Play a clip and light its words. `wordEls` are the word spans in reading order.
  function speakWithWords(text, clipId, wordEls, btnEl, onEnd) {
    stopKaraoke();
    const words = wordEls.map((el) => el.textContent);
    let raf = null;
    let audioRef = null;
    let times = null;
    const clear = () => wordEls.forEach((el) => el.classList.remove('word-on', 'word-done'));
    const tick = () => {
      if (!audioRef) return;
      if (!times) times = wordStartTimes(clipId, words, audioRef.duration);
      const t = audioRef.currentTime;
      let idx = -1;
      for (let i = 0; i < times.length; i++) if (t >= times[i] - 0.03) idx = i;
      wordEls.forEach((el, i) => {
        el.classList.toggle('word-on', i === idx);
        el.classList.toggle('word-done', i < idx);
      });
      raf = requestAnimationFrame(tick);
    };
    const session = {
      stop() {
        if (raf) cancelAnimationFrame(raf);
        raf = null;
        clear();
      }
    };
    activeKaraoke = session;
    speakText(text, clipId, btnEl, {
      mode: 'user',
      onStart: (audio) => {
        if (activeKaraoke !== session) return;
        audioRef = audio;
        raf = requestAnimationFrame(tick);
      },
      onEnd: () => {
        if (activeKaraoke === session) { session.stop(); activeKaraoke = null; }
        if (onEnd) onEnd();
      }
    });
  }

  // HTML for a sentence split into role parts, each part split into word spans.
  function roleSentenceHtml(parts, extraClass) {
    return parts.map((p) => {
      const words = String(p.text).split(/\s+/).filter(Boolean)
        .map((w) => `<span class="kw">${esc(w)}</span>`).join(' ');
      return `<span class="rp rp-${esc(p.role || 'rest')}${p.filled ? ' is-filled' : ''} ${extraClass || ''}" data-role="${esc(p.role || 'rest')}">${words}</span>`;
    }).join(' ');
  }

  // Largest font size (max → min px) at which `el` stays on one line inside `box`.
  // If even `min` does not fit, the sentence wraps onto two lines at `wrapSize` px (never smaller).
  function fitOneLine(el, box, max, min, wrapSize) {
    if (!el || !box) return;
    let fs = max;
    el.style.whiteSpace = 'nowrap';
    el.style.fontSize = fs + 'px';
    const room = () => {
      const cs = getComputedStyle(box);
      const others = Array.from(box.children).filter((c) => c !== el).reduce((a, c) => a + c.getBoundingClientRect().width, 0);
      const gap = parseFloat(cs.columnGap || cs.gap || '0') * Math.max(0, box.children.length - 1);
      return box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - others - gap;
    };
    const avail = room();
    const width = () => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width; };
    while (fs > min && width() > avail + 1) { fs -= 1; el.style.fontSize = fs + 'px'; }
    if (width() > avail + 1 && wrapSize) {
      el.style.whiteSpace = 'normal';
      el.style.fontSize = wrapSize + 'px';
      el.style.flex = '1 1 auto';
      el.style.minWidth = '0';
    }
  }

  function speakerSvg() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.6L12 18.6V5.4L7.6 9.5H4z" fill="currentColor"/><path d="M15.5 8.6a4.6 4.6 0 0 1 0 6.8M18 6.2a8 8 0 0 1 0 11.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  }

  // =====================================================================
  // v2 — Sign slide: the camera keeps walking toward the sign until the lines are easy to read
  // =====================================================================
  const SIGN_IMG = { w: 1376, h: 768, panel: { x: 472, y: 238, w: 450, h: 224 }, board: { x: 440, y: 72, w: 516, h: 420 } };

  function signGeometry(stage) {
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const k = Math.max(W / SIGN_IMG.w, H / SIGN_IMG.h);
    const offX = (W - SIGN_IMG.w * k) / 2;
    const offY = (H - SIGN_IMG.h * k) / 2;
    const P0 = { x: offX + SIGN_IMG.panel.x * k, y: offY + SIGN_IMG.panel.y * k, w: SIGN_IMG.panel.w * k, h: SIGN_IMG.panel.h * k };
    const B0 = { x: offX + SIGN_IMG.board.x * k, y: offY + SIGN_IMG.board.y * k, w: SIGN_IMG.board.w * k, h: SIGN_IMG.board.h * k };
    const Z = Math.min((0.94 * W) / P0.w, (0.9 * H) / P0.h);
    const c0 = { x: P0.x + P0.w / 2, y: P0.y + P0.h / 2 };
    const T = { x: W / 2 - Z * c0.x, y: H / 2 - Z * c0.y };
    const P1 = { x: W / 2 - (Z * P0.w) / 2, y: H / 2 - (Z * P0.h) / 2, w: Z * P0.w, h: Z * P0.h };
    return { W, H, P0, B0, P1, Z, T };
  }

  function renderSituationSign(body, scr) {
    startTimer(scr.id);
    const zoomed = Boolean(STATE.signZoomed);
    if (!STATE.signLinesHeard) STATE.signLinesHeard = {};
    const heard = STATE.signLinesHeard;
    const allHeard = scr.models.every((_, i) => heard[i]);

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-core">${esc(scr.badge)}</span>
        <span class="cue-pill" id="szCue">${zoomed ? 'Tap a line to hear it.' : 'Tap the sign to walk closer.'}</span>
      </div>
      <h2 class="screen-title" id="szTitle">${zoomed ? 'Which words come first?' : esc(scr.title)}</h2>
      <div class="sz-stage" id="szStage">
        <div class="sz-zoom" id="szZoom"><img src="${esc(scr.image)}" alt="A green Stone Bridge visitor sign beside a river and a stone bridge" class="sz-img" /></div>
        <button type="button" class="sz-hot" id="szHot" aria-label="Walk closer to read the sign" ${zoomed ? 'hidden' : ''}>
          ${modernPointerHtml('szHand', 'down', 'guide-hand')}
        </button>
        <div class="sz-board" id="szBoard" ${zoomed ? '' : 'aria-hidden="true"'}>
          <div class="sz-head ${allHeard ? 'is-found' : ''}" id="szHead">${allHeard ? 'In every line, the <b>thing</b> comes first.' : 'Visitor Notice'}</div>
          <div class="sz-lines" id="szLines"></div>
        </div>
      </div>
    `;

    const stage = body.querySelector('#szStage');
    const zoomEl = body.querySelector('#szZoom');
    const board = body.querySelector('#szBoard');
    const lines = body.querySelector('#szLines');

    scr.models.forEach((m, i) => {
      const row = document.createElement('div');
      row.className = 'sz-line' + (heard[i] ? ' is-heard' : '');
      row.innerHTML = `
        <span class="sz-text">${roleSentenceHtml(m.parts)}</span>
        <button type="button" class="sz-play" aria-label="Listen: ${esc(m.plain)}">${speakerSvg()}</button>`;
      const play = () => {
        if (!STATE.signZoomed) return;
        STATE.signHeard = true;
        heard[i] = true;
        row.classList.add('is-heard');
        lines.querySelectorAll('.sz-line').forEach((r) => r.classList.toggle('is-playing', r === row));
        refreshFooterNextCue(scr);
        speakWithWords(m.plain, m.audio, Array.from(row.querySelectorAll('.kw')), row.querySelector('.sz-play'), () => {
          row.classList.remove('is-playing');
          if (scr.models.every((_, j) => heard[j])) {
            const head = body.querySelector('#szHead');
            if (head && !head.classList.contains('is-found')) {
              head.classList.add('is-found');
              head.innerHTML = 'In every line, the <b>thing</b> comes first.';
              if (global.gsap && !isReducedMotion()) {
                global.gsap.from(head, { y: -8, autoAlpha: 0, duration: MOTION.base, ease: MOTION.ease, clearProps: 'transform,opacity,visibility' });
                global.gsap.fromTo(lines.querySelectorAll('.rp-obj'), { scale: 1 }, { scale: 1.06, duration: 0.18, yoyo: true, repeat: 1, stagger: 0.12, ease: MOTION.ease });
              }
              telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, action_type: 'discovery_pattern_revealed', response_payload: { pattern: 'receiver_first' }, duration_ms: elapsedMs(scr.id) });
            }
          }
        });
      };
      row.onclick = play;
      lines.appendChild(row);
    });

    // Lay out the crisp board at its final (zoomed) rectangle and fit the text to it.
    const layout = () => {
      const g = signGeometry(stage);
      Object.assign(board.style, { left: g.P1.x + 'px', top: g.P1.y + 'px', width: g.P1.w + 'px', height: g.P1.h + 'px' });
      const hot = body.querySelector('#szHot');
      if (hot) Object.assign(hot.style, { left: g.B0.x + 'px', top: g.B0.y + 'px', width: g.B0.w + 'px', height: g.B0.h + 'px' });
      // largest font (40 → 26px) at which every line fits on one row
      let fs = 40;
      board.style.setProperty('--sz-font', fs + 'px');
      const fits = () => Array.from(lines.querySelectorAll('.sz-text')).every((t) => t.scrollWidth <= t.clientWidth + 1);
      while (fs > 26 && !fits()) { fs -= 1; board.style.setProperty('--sz-font', fs + 'px'); }
      return g;
    };

    const g = layout();
    if (zoomed) {
      global.gsap ? global.gsap.set(zoomEl, { x: g.T.x, y: g.T.y, scale: g.Z, transformOrigin: '0 0' })
        : (zoomEl.style.transform = `translate(${g.T.x}px, ${g.T.y}px) scale(${g.Z})`);
      board.classList.add('is-live');
    } else {
      board.style.opacity = '0';
    }

    const walkCloser = () => {
      if (STATE.signZoomed) return;
      STATE.signZoomed = true;
      const hot = body.querySelector('#szHot');
      if (hot) hot.hidden = true;
      const gg = layout();
      telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, action_type: 'sign_zoomed', duration_ms: elapsedMs(scr.id) });
      const finish = () => {
        board.classList.add('is-live');
        board.removeAttribute('aria-hidden');
        body.querySelector('#szTitle').textContent = 'Which words come first?';
        body.querySelector('#szCue').textContent = 'Tap a line to hear it.';
        refreshFooterNextCue(scr);
        if (global.gsap && !isReducedMotion()) {
          global.gsap.from(lines.querySelectorAll('.sz-play'), { scale: 0.85, autoAlpha: 0, duration: MOTION.fast, stagger: 0.05, ease: MOTION.ease, clearProps: 'transform,opacity,visibility' });
        }
      };
      if (!global.gsap || isReducedMotion()) {
        if (global.gsap) global.gsap.set(zoomEl, { x: gg.T.x, y: gg.T.y, scale: gg.Z, transformOrigin: '0 0' });
        board.style.transition = 'opacity 220ms ease';
        board.style.opacity = '1';
        finish();
        return;
      }
      // One camera move: the photo and the crisp board share the same affine path, so they stay locked.
      const D = 1.5;
      const tl = global.gsap.timeline({ onComplete: finish });
      tl.fromTo(zoomEl, { x: 0, y: 0, scale: 1, transformOrigin: '0 0' },
        { x: gg.T.x, y: gg.T.y, scale: gg.Z, duration: D, ease: 'power3.inOut' }, 0);
      tl.fromTo(board, { x: gg.P0.x - gg.P1.x, y: gg.P0.y - gg.P1.y, scale: 1 / gg.Z, transformOrigin: '0 0' },
        { x: 0, y: 0, scale: 1, duration: D, ease: 'power3.inOut' }, 0);
      tl.fromTo(board, { opacity: 0 }, { opacity: 1, duration: D * 0.4, ease: 'none' }, D * 0.45);
      tl.fromTo(zoomEl.querySelector('.sz-img'), { filter: 'blur(0px)' }, { filter: 'blur(1.2px)', duration: D * 0.5, ease: 'none' }, D * 0.5);
      tl.call(() => { global.gsap.set(board, { clearProps: 'transform' }); }, null, D);
      activeAnimators.push(tl);
    };
    const hot = body.querySelector('#szHot');
    if (hot && !zoomed) hot.onclick = walkCloser;
    if (zoomed && global.gsap) global.gsap.set(zoomEl.querySelector('.sz-img'), { filter: 'blur(1.2px)' });

    // v2.1 — arriving from the car with one tap: continue the same camera move without a second tap.
    const fly = STATE.signFly;
    STATE.signFly = null;
    if (fly && !zoomed) signFlyIn(fly);
    else if (fly && fly.ov) fly.ov.remove();

    function signFlyIn(f) {
      STATE.signZoomed = true;
      if (hot) hot.hidden = true;
      telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, action_type: 'sign_zoomed', duration_ms: elapsedMs(scr.id) });
      body.querySelector('#szTitle').textContent = 'Which words come first?';
      body.querySelector('#szCue').textContent = 'Tap a line to hear it.';
      const gg = layout();
      const sr = stage.getBoundingClientRect();
      const F2 = { x: sr.left, y: sr.top, w: sr.width, h: sr.height };
      const B0c = { x: gg.B0.x + gg.B0.w / 2, y: gg.B0.y + gg.B0.h / 2 };
      const S1c = { x: f.S1.x + f.S1.w / 2, y: f.S1.y + f.S1.h / 2 };
      const endC = { x: F2.x + gg.T.x + gg.Z * B0c.x, y: F2.y + gg.T.y + gg.Z * B0c.y };
      const endW = gg.Z * gg.B0.w;
      const imgRect = f.I1 || f.F1;
      const s1c = { x: S1c.x - imgRect.x, y: S1c.y - imgRect.y };
      const r2 = parseFloat(getComputedStyle(stage).borderTopLeftRadius) || 20;
      const lerp = (a, b, t) => a + (b - a) * t;
      const ramp = (e, a, b) => Math.min(1, Math.max(0, (e - a) / (b - a)));
      const smooth = (x) => x * x * (3 - 2 * x);
      const img2 = zoomEl.querySelector('.sz-img');
      const apply = (e) => {
        // one "camera": the sign's centre and width follow a single path from the car photo to the board
        const c = { x: lerp(S1c.x, endC.x, e), y: lerp(S1c.y, endC.y, e) };
        const w = f.S1.w * Math.pow(endW / f.S1.w, e);
        // frame: from the car picture's rectangle to the sign stage
        const fe = smooth(ramp(e, 0, 0.55));
        const C = { x: lerp(f.F1.x, F2.x, fe), y: lerp(f.F1.y, F2.y, fe), w: lerp(f.F1.w, F2.w, fe), h: lerp(f.F1.h, F2.h, fe) };
        Object.assign(f.ov.style, { left: C.x + 'px', top: C.y + 'px', width: C.w + 'px', height: C.h + 'px', borderRadius: lerp(f.radius, r2, fe) + 'px' });
        const k = w / f.S1.w;
        // keep the car photo covering its frame (no empty edges while the frame widens)
        let ix = c.x - k * s1c.x - C.x;
        let iy = c.y - k * s1c.y - C.y;
        const iw = k * imgRect.w, ih = k * imgRect.h;
        if (iw >= C.w) ix = Math.min(0, Math.max(C.w - iw, ix));
        if (ih >= C.h) iy = Math.min(0, Math.max(C.h - ih, iy));
        f.im.style.transform = `translate(${ix.toFixed(2)}px, ${iy.toFixed(2)}px) scale(${k.toFixed(4)})`;
        f.ov.style.opacity = String(1 - smooth(ramp(e, 0.36, 0.6)));
        // close photo of the same sign, locked to the same path
        const z = w / gg.B0.w;
        const T = { x: c.x - F2.x - z * B0c.x, y: c.y - F2.y - z * B0c.y };
        global.gsap.set(zoomEl, { x: T.x, y: T.y, scale: z, transformOrigin: '0 0' });
        zoomEl.style.opacity = String(smooth(ramp(e, 0.28, 0.52)));
        img2.style.filter = `blur(${(1.2 * ramp(e, 0.55, 1)).toFixed(2)}px)`;
        // the stage shows only inside the moving frame until the frame has arrived
        const ins = [Math.max(0, C.y - F2.y), Math.max(0, F2.x + F2.w - C.x - C.w), Math.max(0, F2.y + F2.h - C.y - C.h), Math.max(0, C.x - F2.x)];
        stage.style.clipPath = fe < 1 ? `inset(${ins.map((v) => v.toFixed(1) + 'px').join(' ')} round ${lerp(f.radius, r2, fe).toFixed(1)}px)` : '';
        // crisp board rides on the photo's panel
        const P = { x: T.x + z * gg.P0.x, y: T.y + z * gg.P0.y };
        global.gsap.set(board, { x: P.x - gg.P1.x, y: P.y - gg.P1.y, scale: z / gg.Z, transformOrigin: '0 0' });
        board.style.opacity = String(smooth(ramp(e, 0.62, 0.86)));
      };
      const done = () => {
        if (f.ov) f.ov.remove();
        stage.style.clipPath = '';
        zoomEl.style.opacity = '';
        board.style.opacity = '1';
        global.gsap.set(board, { clearProps: 'transform' });
        global.gsap.set(zoomEl, { x: gg.T.x, y: gg.T.y, scale: gg.Z, transformOrigin: '0 0' });
        board.classList.add('is-live');
        board.removeAttribute('aria-hidden');
        refreshFooterNextCue(scr);
        global.gsap.from(lines.querySelectorAll('.sz-play'), { scale: 0.85, autoAlpha: 0, duration: MOTION.fast, stagger: 0.05, ease: MOTION.ease, clearProps: 'transform,opacity,visibility' });
      };
      apply(0);
      const prog = { e: 0 };
      const tw = global.gsap.to(prog, { e: 1, duration: 1.85, ease: 'power3.inOut', onUpdate: () => apply(prog.e), onComplete: done });
      activeAnimators.push({ kill() { tw.kill(); if (f.ov) f.ov.remove(); stage.style.clipPath = ''; } });
    }
  }

  // =====================================================================
  // v2 — Concept card: sentence strip → short question → big picture cards → feedback on the card
  // =====================================================================
  const MISCONCEPTION_TAGS = {
    ERR_SINGULAR_ARE_INSTEAD_OF_IS: 'one thing → is',
    ERR_PLURAL_IS_INSTEAD_OF_ARE: 'more than one → are',
    ERR_UNCOUNTABLE_ARE: 'uncountable → is',
    ERR_MISSING_BE_VERB: 'needs is / are',
    ERR_V1_INSTEAD_OF_V3: 'needs the V3',
    ERR_V2_INSTEAD_OF_V3: 'needs the V3',
    ERR_WORD_ORDER: 'check the order',
    ERR_PASSIVE_FOCUS_MISCONCEPTION: 'look at the first words'
  };

  function renderConceptCard(body, scr) {
    startTimer(scr.id);
    if (!STATE.mcq[scr.id]) STATE.mcq[scr.id] = { attempts: 0, wrongTexts: [], solved: false, locked: false, fb: null, kind: null, lastPick: null };
    const st = STATE.mcq[scr.id];
    const maxAttempts = scr.maxAttempts || 2;
    const right = scr.options.find((o) => o.isCorrect);
    const blankFill = st.solved ? right.blankText : (st.lastPick && !st.solved ? st.lastPick.blankText : null);
    const sentenceParts = scr.sentence.map((p) => (p.role === 'blank'
      ? { role: blankFill ? (st.solved ? 'be' : 'blank-err') : 'blank', text: blankFill || '___', filled: Boolean(blankFill) }
      : p));

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue || '')}</span>
      </div>
      <div class="cc-wrap${scr.image ? ' has-photo' : ''}">
        ${scr.image ? `<figure class="cc-photo"><img src="${esc(scr.image)}" alt="" /></figure>` : ''}
        <div class="cc-main">
          ${scr.contextLine ? `<div class="cc-context"><span class="cc-context-tag">${esc(scr.contextLine.tag)}</span> ${roleSentenceHtml(scr.contextLine.parts)}</div>` : ''}
          <div class="cc-strip" id="ccStrip">
            <span class="cc-sentence" id="ccSentence">${roleSentenceHtml(sentenceParts)}</span>
            ${scr.sentenceAudio && (st.solved || !scr.sentence.some((p) => p.role === 'blank')) ? `<button type="button" class="cc-play" id="ccPlay" aria-label="Listen to the sentence">${speakerSvg()}</button>` : ''}
          </div>
          <h2 class="cc-question">${esc(scr.question)}</h2>
          <div class="cc-options" style="grid-template-columns: repeat(${scr.options.length}, minmax(0, 1fr));" id="ccOptions"></div>
        </div>
      </div>
    `;
    fitOneLine(body.querySelector('#ccSentence'), body.querySelector('#ccStrip'), 40, 30, 30);

    const playBtn = body.querySelector('#ccPlay');
    if (playBtn) {
      playBtn.onclick = (e) => {
        const words = Array.from(body.querySelectorAll('#ccSentence .kw'));
        speakWithWords(scr.sentencePlain || '', scr.sentenceAudio, words, e.currentTarget);
      };
    }

    const host = body.querySelector('#ccOptions');
    orderedOptions(scr.id, scr.options, scr).forEach((opt) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'cc-card';
      const wasWrong = st.wrongTexts.includes(opt.text);
      const isRightShown = st.locked && opt.isCorrect;
      if (isRightShown) card.classList.add(st.solved ? 'is-right' : 'is-reveal');
      if (wasWrong) card.classList.add('is-wrong');
      if (!st.locked && st.attempts >= 2 && opt.isCorrect) card.classList.add('opt-glow');
      card.disabled = st.locked || wasWrong;
      const note = isRightShown ? (st.solved ? opt.feedback : (right.feedback || '')) : (wasWrong && st.lastPick && st.lastPick.text === opt.text ? opt.hint : '');
      card.innerHTML = `
        ${opt.iconKey ? `<span class="cc-icon" aria-hidden="true">${getSvgIcon(opt.iconKey)}</span>` : ''}
        <span class="cc-label">${esc(opt.text)}</span>
        ${note ? `<span class="cc-note">${esc(note)}</span>` : ''}`;
      card.onclick = () => {
        if (st.locked) return;
        st.attempts += 1;
        st.lastPick = opt;
        if (opt.isCorrect) {
          st.solved = true;
          st.locked = true;
          sfx('right');
          showPraise('Yes!', 0, 0);
          machineTimers.push(setTimeout(() => {
            const words = Array.from(document.querySelectorAll('#ccSentence .kw'));
            if (words.length && scr.sentenceAudio) speakWithWords(scr.sentencePlain || '', scr.sentenceAudio, words, document.getElementById('ccPlay'));
          }, 60));
        } else {
          st.wrongTexts.push(opt.text);
          sfx('try');
          if (st.attempts >= maxAttempts) st.locked = true;
          const hintAudioMap = { ERR_UNCOUNTABLE_ARE: 'hint_uncountable', ERR_PASSIVE_FOCUS_MISCONCEPTION: 'hint_passive_focus', ERR_WORD_ORDER: 'hint_word_order' };
          if (opt.hint) speakText(opt.hint, hintAudioMap[opt.misconception] || 'hint_check_be_v3', null, { mode: 'user', role: 'narrator' });
        }
        telemetry.track({
          stage_id: scr.stage_id,
          activity_id: scr.id,
          objective_id: scr.objective_id,
          action_type: 'attempt_submitted',
          attempt_number: st.attempts,
          used_hint: !opt.isCorrect || st.attempts > 1,
          is_correct: opt.isCorrect,
          misconception_code: opt.isCorrect ? null : (opt.misconception || 'ERR_GENERAL'),
          response_payload: { selected: opt.text, layout: 'concept' },
          duration_ms: elapsedMs(scr.id)
        });
        renderCurrentScreen();
        animateSentenceFeedback(opt.isCorrect);
      };
      host.appendChild(card);
    });
  }

  // Feedback shown IN the sentence: the chosen words drop into the gap; a wrong pick shakes with a short tag.
  function animateSentenceFeedback(ok) {
    if (!global.gsap || isReducedMotion()) return;
    const target = document.querySelector('#screenCard .is-filled, #screenCard .gap-ok, #screenCard .gap-err');
    if (!target) return;
    if (ok) {
      global.gsap.fromTo(target, { y: -14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: MOTION.base, ease: MOTION.pop, clearProps: 'transform,opacity,visibility' });
    } else {
      global.gsap.fromTo(target, { x: -8 }, { x: 0, duration: 0.45, ease: 'elastic.out(1, 0.3)', clearProps: 'transform' });
    }
  }

  // Blank-gap sentences in practice MCQs: show the learner's pick inside the sentence.
  // v2.4 (PEDAGOGY A9): answer options appear in a per-learner order with the anti-streak rule (LessonKit.order).
  // The order is fixed for the page, so a re-render never moves an option. `fixedOrder: true` keeps the data order.
  function orderedOptions(prefix, list, owner, isCorrect) {
    if (!Array.isArray(list)) return [];
    if (!global.LessonKit) return list.slice();
    const key = prefix + '|' + list.map((o) => (o && typeof o === 'object' ? o.text : o)).join('|');
    return global.LessonKit.order(key, list, { fixed: Boolean(owner && owner.fixedOrder), isCorrect });
  }

  function blankSentenceHtml(prompt, st, options) {
    const m = String(prompt).match(/^(.*?)(_{3,})(.*)$/);
    if (!m) return null;
    const right = options.find((o) => o.isCorrect);
    let gap = `<span class="gap-slot">&nbsp;</span>`;
    if (st.solved) {
      gap = `<span class="gap-slot gap-ok blank-filled">${esc(right.text)}</span>`;
    } else if (st.lastPick && !st.lastPick.isCorrect) {
      const tag = MISCONCEPTION_TAGS[st.lastPick.misconception] || 'try again';
      gap = `<span class="gap-slot gap-err rp-blank-err">${esc(st.lastPick.text)}<span class="gap-tag">${esc(tag)}</span></span>`;
    }
    return `${esc(m[1])}${gap}${esc(m[3])}`;
  }

  // =====================================================================
  // v2 — Gentle sound design (suggestion 6): synthesized in the browser, no files, no buzzers
  // =====================================================================
  function sfx(kind) {
    if (!STATE.soundEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const out = ctx.createGain();
      out.gain.value = 0.0001;
      out.connect(ctx.destination);
      const note = (freq, start, dur, peak, type) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = type || 'sine';
        o.frequency.setValueAtTime(freq, now + start);
        g.gain.setValueAtTime(0.0001, now + start);
        g.gain.exponentialRampToValueAtTime(peak, now + start + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(now + start);
        o.stop(now + start + dur + 0.02);
      };
      if (kind === 'tap') note(880, 0, 0.06, 0.025, 'triangle');
      else if (kind === 'place') note(660, 0, 0.08, 0.035, 'triangle');
      else if (kind === 'right') { note(1046.5, 0, 0.22, 0.05); note(1318.5, 0.09, 0.3, 0.045); }
      else if (kind === 'try') note(392, 0, 0.16, 0.03);
      else if (kind === 'step') note(740, 0, 0.07, 0.025, 'triangle');
      else if (kind === 'done') { note(784, 0, 0.18, 0.04); note(1046.5, 0.1, 0.22, 0.04); note(1318.5, 0.2, 0.34, 0.04); }
    } catch (e) { /* audio not available: stay silent */ }
  }

  // =====================================================================
  // v2 — Drag tiles into the sentence (suggestion 3). Tapping still works.
  // =====================================================================
  let dragActive = false;
  function enableTileDrag(chip, dropZone, onDrop) {
    chip.addEventListener('pointerdown', (e) => {
      if (chip.disabled || dragActive || (e.pointerType === 'mouse' && e.button !== 0)) return;
      const start = { x: e.clientX, y: e.clientY };
      let ghost = null;
      let dragging = false;
      const overDrop = (ev) => {
        const r = dropZone.getBoundingClientRect();
        return ev.clientX >= r.left - 12 && ev.clientX <= r.right + 12 && ev.clientY >= r.top - 18 && ev.clientY <= r.bottom + 18;
      };
      const move = (ev) => {
        const dx = ev.clientX - start.x;
        const dy = ev.clientY - start.y;
        if (!dragging && Math.hypot(dx, dy) > 8) {
          dragging = true;
          dragActive = true;
          const r = chip.getBoundingClientRect();
          ghost = chip.cloneNode(true);
          ghost.classList.add('drag-ghost');
          Object.assign(ghost.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', margin: '0', zIndex: '90', pointerEvents: 'none' });
          document.body.appendChild(ghost);
          chip.classList.add('is-lifted');
          try { chip.setPointerCapture(e.pointerId); } catch (err) {}
        }
        if (dragging) {
          ghost.style.transform = `translate(${dx}px, ${dy}px) scale(1.05)`;
          dropZone.classList.toggle('drop-hover', overDrop(ev));
        }
      };
      const up = (ev) => {
        chip.removeEventListener('pointermove', move);
        chip.removeEventListener('pointerup', up);
        chip.removeEventListener('pointercancel', up);
        if (!dragging) return;
        chip.__dragged = true;
        dropZone.classList.remove('drop-hover');
        const ok = ev.type === 'pointerup' && overDrop(ev);
        const cleanup = () => { if (ghost) ghost.remove(); chip.classList.remove('is-lifted'); dragActive = false; };
        if (ok) { cleanup(); onDrop(); return; }
        if (global.gsap && !isReducedMotion()) {
          global.gsap.to(ghost, { x: 0, y: 0, transform: 'translate(0px, 0px) scale(1)', duration: 0.28, ease: MOTION.ease, onComplete: cleanup });
        } else cleanup();
      };
      chip.addEventListener('pointermove', move);
      chip.addEventListener('pointerup', up);
      chip.addEventListener('pointercancel', up);
    });
  }

  // =====================================================================
  // v2 — "Watch me" demos (suggestion 4): the hand shows HOW once, never WHAT the answer is
  // =====================================================================
  function demoSeen(key) {
    if (!STATE.demosSeen) {
      STATE.demosSeen = {};
      try { STATE.demosSeen = JSON.parse(global.localStorage.getItem('ajyal_demos_seen') || '{}'); } catch (e) {}
    }
    return Boolean(STATE.demosSeen[key]);
  }
  function markDemo(key) {
    STATE.demosSeen[key] = true;
    try { global.localStorage.setItem('ajyal_demos_seen', JSON.stringify(STATE.demosSeen)); } catch (e) {}
  }

  // steps: [{ el, action: 'tap' }] or [{ el, action: 'drag', to }]
  function playDemoOnce(key, buildSteps) {
    if (demoSeen(key) || isReducedMotion() || !global.gsap) return;
    machineTimers.push(setTimeout(() => {
      const steps = buildSteps().filter((s) => s && s.el && s.el.isConnected);
      if (!steps.length) return;
      markDemo(key);
      let hand;
      let tip = { x: 6, y: 4 };
      if (global.GuideSpark) {
        const dp = global.GuideSpark.demoPointer();
        hand = dp.el;
        tip = dp.tip;
      } else {
        hand = document.createElement('img');
        hand.src = 'assets/pointing_hand.png';
        hand.alt = '';
        hand.className = 'demo-hand';
      }
      document.body.appendChild(hand);
      const ghosts = [];
      const center = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
      const first = center(steps[0].el);
      const tl = global.gsap.timeline({
        onComplete: () => { hand.remove(); ghosts.forEach((g) => g.remove()); }
      });
      activeAnimators.push(tl);
      tl.set(hand, { x: first.x + 70, y: first.y + 80, autoAlpha: 0 });
      tl.to(hand, { autoAlpha: 1, duration: 0.25, ease: 'none' });
      steps.forEach((st) => {
        const c = center(st.el);
        tl.to(hand, { x: c.x - tip.x, y: c.y - tip.y, duration: 0.6, ease: 'power2.inOut' });
        tl.to(hand, { scale: 0.88, duration: 0.12, ease: MOTION.ease, transformOrigin: `${tip.x}px ${tip.y}px` });
        if (st.action === 'drag' && st.to) {
          const ghost = document.createElement('span');
          ghost.className = 'demo-ghost-tile';
          ghost.textContent = '…';
          document.body.appendChild(ghost);
          ghosts.push(ghost);
          const t = center(st.to);
          tl.set(ghost, { x: c.x - 34, y: c.y - 22, autoAlpha: 0.9 });
          tl.to([hand], { x: t.x - tip.x, y: t.y - tip.y, duration: 0.75, ease: 'power2.inOut' });
          tl.to(ghost, { x: t.x - 34, y: t.y - 22, duration: 0.75, ease: 'power2.inOut' }, '<');
          tl.to(ghost, { autoAlpha: 0, duration: 0.25, ease: 'none' });
        }
        tl.to(hand, { scale: 1, duration: 0.16, ease: MOTION.ease });
      });
      tl.to(hand, { autoAlpha: 0, duration: 0.3, ease: 'none' }, '+=0.15');
      const cancel = () => { tl.progress(1); document.removeEventListener('pointerdown', cancel, true); };
      document.addEventListener('pointerdown', cancel, true);
    }, 900));
  }

  // =====================================================================
  // v2 — Speaking practice (suggestion 7): record → compare with the teacher → self-check.
  // Nothing is saved or sent. Optional "I heard…" word check only with ON-DEVICE recognition.
  // =====================================================================
  const speakState = { stream: null, recorder: null, chunks: [], url: null, buffers: {}, recognizer: null };

  function releaseSpeaking() {
    try { if (speakState.recorder && speakState.recorder.state !== 'inactive') speakState.recorder.stop(); } catch (e) {}
    if (speakState.stream) speakState.stream.getTracks().forEach((t) => t.stop());
    if (speakState.url) URL.revokeObjectURL(speakState.url);
    try { if (speakState.recognizer) speakState.recognizer.abort(); } catch (e) {}
    try { if (typeof speechEngine !== 'undefined' && speechEngine.router) speechEngine.router.stop(); } catch (e) {}
    speakState.stream = null; speakState.recorder = null; speakState.url = null; speakState.recognizer = null;
  }

  function drawWave(canvas, buffer, color) {
    if (!canvas || !buffer) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const data = buffer.getChannelData(0);
    // trim leading/trailing silence so both shapes line up at the first sound
    let a = 0;
    let b = data.length - 1;
    const thr = 0.02;
    while (a < data.length && Math.abs(data[a]) < thr) a++;
    while (b > a && Math.abs(data[b]) < thr) b--;
    const span = Math.max(1, b - a);
    const bars = 64;
    const step = span / bars;
    const bw = w / bars;
    ctx.fillStyle = color;
    for (let i = 0; i < bars; i++) {
      let peak = 0;
      const s0 = Math.floor(a + i * step);
      const s1 = Math.floor(a + (i + 1) * step);
      for (let j = s0; j < s1; j += 4) peak = Math.max(peak, Math.abs(data[j] || 0));
      const bh = Math.max(3, Math.min(h, peak * h * 1.6));
      const x = i * bw + bw * 0.2;
      const y = (h - bh) / 2;
      const rr = Math.min(bw * 0.3, bh / 2);
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, bw * 0.6, bh, rr); else ctx.rect(x, y, bw * 0.6, bh);
      ctx.fill();
    }
  }

  async function decodeClip(url) {
    const ctx = ensureAudioCtx();
    if (!ctx) return null;
    try {
      const res = await fetch(url);
      const buf = await res.arrayBuffer();
      return await ctx.decodeAudioData(buf);
    } catch (e) { return null; }
  }

  // v2.6 — pronunciation matching through the shared SpeechEngineRouter (assets/speech-engine, ARCHITECTURE §4.15).
  // On-device only (PEDAGOGY B5): built-in recognition when it runs locally, otherwise the local Whisper model
  // after the learner agrees to a one-time download, otherwise the self-check path. Audio never leaves the device.
  const speechEngine = { router: null, engine: null, pending: null };

  function speechRouter() {
    if (!global.SpeechEngineRouter) return null;
    if (!speechEngine.router) {
      speechEngine.router = new global.SpeechEngineRouter({
        lang: 'en-GB',
        privacy: 'on-device',
        passThreshold: 75,
        maxRecordMs: 7000,
        onConsentRequest: ({ sizeLabel }) => askVoiceCheckConsent(sizeLabel),
        onStatusChange: (s) => { speechEngine.status = s && s.code; },
        onDownloadProgress: (pct) => {
          const el = document.getElementById('spConsentProgress');
          if (el) el.style.setProperty('--p', Math.max(0, Math.min(100, pct)) + '%');
        },
        onFallback: ({ reason }) => {
          telemetry.track({ stage_id: 'speech_engine', activity_id: 'speech_engine', action_type: 'speech_engine_fallback', response_payload: { reason } });
        }
      });
    }
    return speechEngine.router;
  }

  // English-only consent card (one language per lesson, A8). Resolves true / false.
  function askVoiceCheckConsent(sizeLabel) {
    return new Promise((resolve) => {
      const old = document.getElementById('spConsent');
      if (old) old.remove();
      const card = document.createElement('div');
      card.id = 'spConsent';
      card.className = 'sp-consent';
      card.setAttribute('role', 'dialog');
      card.setAttribute('aria-modal', 'true');
      card.setAttribute('aria-labelledby', 'spConsentTitle');
      const mb = String(sizeLabel || '').replace(/[^\d~]/g, '') || '40';
      card.innerHTML = `
        <div class="sp-consent-box">
          <h3 id="spConsentTitle">Turn on the voice checker?</h3>
          <p>It listens to your voice on this computer only. It downloads once (about ${esc(mb.replace('~', ''))} MB) and then works in every lesson.</p>
          <div class="sp-consent-bar" id="spConsentProgress" aria-hidden="true"></div>
          <div class="sp-consent-actions">
            <button type="button" class="btn btn-secondary" data-ans="no">Not now</button>
            <button type="button" class="btn btn-accent" data-ans="yes">Download</button>
          </div>
        </div>`;
      const done = (ans) => {
        if (!ans) { card.remove(); resolve(false); return; }
        card.classList.add('is-loading');
        card.querySelectorAll('button').forEach((b) => { b.disabled = true; });
        resolve(true);
      };
      card.querySelector('[data-ans="yes"]').onclick = () => done(true);
      card.querySelector('[data-ans="no"]').onclick = () => done(false);
      document.body.appendChild(card);
      card.querySelector('[data-ans="yes"]').focus();
    });
  }

  async function ensureSpeechEngine() {
    const r = speechRouter();
    if (!r) return 'fallback';
    if (speechEngine.engine) return speechEngine.engine;
    if (!speechEngine.pending) {
      speechEngine.pending = r.init().then((eng) => {
        speechEngine.engine = eng;
        const c = document.getElementById('spConsent');
        if (c) c.remove();
        return eng;
      }).catch(() => { speechEngine.engine = 'fallback'; return 'fallback'; });
    }
    return speechEngine.pending;
  }

  // Word chips after a match: green = clear, amber = nearly, grey = not heard. No numbers on screen (A6).
  function matchChipsHtml(item, res) {
    const shown = String(item.text).split(/\s+/).filter(Boolean);
    const words = (res && res.words) || [];
    return shown.map((w, i) => {
      const m = words[i] || { status: 'miss' };
      return `<span class="sp-chip is-${esc(m.status)}${m.key ? ' is-key' : ''}">${esc(w)}</span>`;
    }).join(' ');
  }

  function matchMessage(item, res) {
    if (!res) return '';
    if (res.passed) return 'Clear and correct.';
    const shown = String(item.text).split(/\s+/);
    const badKey = (res.words || []).findIndex((w) => w.key && w.status !== 'ok');
    if (badKey !== -1) return `Listen to the end of ${shown[badKey].replace(/[^A-Za-z'-]/g, '')}, then say it again.`;
    if (!res.spokenText) return 'I didn’t hear you. Tap Record me and say the sentence.';
    return 'Listen to the grey words, then record again.';
  }

  function renderSpeak(body, scr) {
    startTimer(scr.id);
    if (!STATE.speak) STATE.speak = {};
    if (!STATE.speak[scr.id]) STATE.speak[scr.id] = { idx: 0, recorded: {}, selfChecks: {}, heard: {}, listens: {}, match: {}, tries: {} };
    const sp = STATE.speak[scr.id];
    ['listens', 'match', 'tries'].forEach((k) => { if (!sp[k]) sp[k] = {}; });
    const item = scr.items[sp.idx];
    const micSupported = Boolean(global.navigator && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && global.MediaRecorder);
    const hasRec = Boolean(sp.recorded[sp.idx] && speakState.url);
    const listenNeed = scr.listenTimes || 0;
    const listened = Math.min(listenNeed, sp.listens[sp.idx] || 0);
    const micLocked = listened < listenNeed;
    const autoCheck = scr.autoCheck !== false && Boolean(global.SpeechEngineRouter) && micSupported;
    const res = sp.match[sp.idx] || null;
    const tries = sp.tries[sp.idx] || 0;
    const engineOff = speechEngine.engine === 'fallback';
    const last = sp.idx >= scr.items.length - 1;
    const nextLabel = last ? 'Finish' : 'Next sentence';

    // what the check row offers (never a dead end: after two misses the learner may move on)
    let checkHtml = '';
    if (sp.micBlocked || !micSupported) {
      checkHtml = `<span class="sp-check-q">Say it aloud with the teacher.</span><button type="button" class="btn btn-accent" id="spGood">I said it aloud</button>`;
    } else if (sp.checking) {
      checkHtml = '<span class="sp-check-q">Checking your sentence…</span>';
    } else if (autoCheck && !engineOff && res) {
      checkHtml = `<span class="sp-check-q">${esc(matchMessage(item, res))}</span>`
        + (res.passed ? `<button type="button" class="btn btn-accent" id="spGood">${nextLabel}</button>`
          : `<button type="button" class="btn btn-secondary" id="spAgain">↺ Try again</button>${tries >= 2 ? `<button type="button" class="btn btn-accent" id="spGood">${nextLabel}</button>` : ''}`);
    } else if (hasRec) {
      checkHtml = `<span class="sp-check-q">Did yours sound like the teacher's?</span><button type="button" class="btn btn-secondary" id="spAgain">↺ Try again</button><button type="button" class="btn btn-accent" id="spGood">Yes, it did!</button>`;
    }

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="sp-wrap">
        ${scr.items.length > 1 ? `<div class="sp-tabs">${scr.items.map((_, i) => `<span class="qm-tab ${i === sp.idx ? 'now' : sp.selfChecks[i] ? 'past' : ''}">Sentence ${i + 1}</span>`).join('')}</div>` : ''}
        <div class="cc-strip sp-strip">
          <img class="cc-thumb" src="${esc(item.image)}" alt="" />
          <span class="cc-sentence" id="spSentence">${roleSentenceHtml(item.parts)}</span>
        </div>
        ${res && autoCheck && !engineOff ? `<div class="sp-heard" id="spHeard" aria-live="polite">${matchChipsHtml(item, res)}</div>` : Array.isArray(item.stressWords) ? `
          <div class="sp-stress-bar" role="img" aria-label="Sentence rhythm and stress guide${item.stressTip ? '. ' + esc(item.stressTip) : ''}">
            <div class="sp-stress-tokens">
              ${item.stressWords.map((w) => `<span class="sp-st-tok ${w.strong ? 'is-strong' : 'is-weak'}"><span class="sp-st-dot" aria-hidden="true">${w.strong ? '●' : '•'}</span>${esc(w.text)}</span>`).join('')}
            </div>
          </div>
        ` : ''}
        <div class="sp-grid">
          <div class="sp-voice">
            <button type="button" class="sp-btn sp-teacher" id="spTeacher">${speakerSvg()}<span>Teacher</span></button>
            <canvas class="sp-wave" id="spWaveT" width="480" height="64" aria-hidden="true"></canvas>
            ${listenNeed && global.LessonKit ? `<span class="sp-listen" id="spListen">${global.LessonKit.slotsHtml(listened, listenNeed, 'Times you listened')}</span>` : ''}
          </div>
          <div class="sp-voice">
            ${micSupported && !sp.micBlocked
              ? `<button type="button" class="sp-btn sp-mic ${sp.recording ? 'is-rec' : ''}" id="spMic" ${micLocked ? 'disabled aria-disabled="true"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3" fill="currentColor"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>${sp.recording ? 'Stop' : hasRec ? 'Record again' : 'Record me'}</span></button>`
              : '<div class="sp-nomic">Say it aloud with the teacher!</div>'}
            <canvas class="sp-wave" id="spWaveS" width="480" height="64" aria-hidden="true"></canvas>
            ${hasRec ? `<button type="button" class="sp-btn sp-me" id="spMe">${speakerSvg()}<span>Me</span></button>` : ''}
          </div>
        </div>
        <div class="sp-check ${checkHtml ? '' : 'is-hidden'}" id="spCheck">${checkHtml}</div>
        <p class="sp-privacy">Your voice stays on this device. Nothing is saved or sent.</p>
      </div>
    `;

    fitOneLine(body.querySelector('#spSentence'), body.querySelector('.sp-strip'), 40, 30, 30);
    const words = () => Array.from(body.querySelectorAll('#spSentence .kw'));
    body.querySelector('#spTeacher').onclick = (e) => {
      speakWithWords(item.text, item.audio, words(), e.currentTarget, () => {
        if (!listenNeed || (sp.listens[sp.idx] || 0) >= listenNeed) return;
        sp.listens[sp.idx] = (sp.listens[sp.idx] || 0) + 1;
        const slots = document.getElementById('spListen');
        if (slots && global.LessonKit) slots.innerHTML = global.LessonKit.slotsHtml(sp.listens[sp.idx], listenNeed, 'Times you listened');
        const micBtn = document.getElementById('spMic');
        if (micBtn && sp.listens[sp.idx] >= listenNeed) {
          micBtn.disabled = false;
          micBtn.removeAttribute('aria-disabled');
          telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, action_type: 'listen_gate_open', response_payload: { sentence: item.text, listens: listenNeed }, duration_ms: elapsedMs(scr.id) });
        }
      });
    };

    // teacher's sound shape
    const tKey = item.audio;
    const drawTeacher = () => drawWave(body.querySelector('#spWaveT'), speakState.buffers[tKey], '#2a5bd7');
    if (speakState.buffers[tKey]) drawTeacher();
    else decodeClip('audio/' + encodeURIComponent(tKey) + '.mp3').then((b) => { if (b) { speakState.buffers[tKey] = b; drawTeacher(); } });
    if (hasRec && speakState.buffers.__me) drawWave(body.querySelector('#spWaveS'), speakState.buffers.__me, '#e07a12');

    const me = body.querySelector('#spMe');
    if (me) me.onclick = () => { stopAllAudio(); const au = new Audio(speakState.url); au.play().catch(() => {}); sfx('tap'); };

    const finishMatch = (result) => {
      sp.checking = false;
      if (!result || result.fallback) { renderCurrentScreen(); return; }
      sp.match[sp.idx] = result;
      sp.tries[sp.idx] = (sp.tries[sp.idx] || 0) + 1;
      telemetry.track({
        stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id, action_type: 'pronunciation_match',
        response_payload: { sentence: item.text, engine: result.engine, passed: result.passed, match_score: result.score, key_words_ok: result.keysOk !== false, words: (result.words || []).map((w) => w.word + ':' + w.status), try: sp.tries[sp.idx], stored: false },
        duration_ms: elapsedMs(scr.id)
      });
      if (result.passed) { sfx('right'); speakText('Great job!', 'praise_great_job', null, { mode: 'user', role: 'narrator' }); }
      else speakText(matchMessage(item, result), scr.retryAudio || 'hint_say_again', null, { mode: 'user', role: 'narrator' });
      renderCurrentScreen();
    };

    const mic = body.querySelector('#spMic');
    if (mic) {
      mic.onclick = async () => {
        if (mic.disabled) return;
        if (sp.recording) { try { speakState.recorder.stop(); } catch (e) {} try { if (speechEngine.router) speechEngine.router.stop(); } catch (e) {} return; }
        stopAllAudio();
        // choose the matching engine first (may show the one-time download card)
        const engine = autoCheck ? await ensureSpeechEngine() : 'fallback';
        try {
          if (!speakState.stream) speakState.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
        } catch (e) {
          sp.micBlocked = true;
          telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, action_type: 'speaking_mic_blocked', response_payload: { sentence: item.text } });
          renderCurrentScreen();
          return;
        }
        speakState.chunks = [];
        sp.match[sp.idx] = null;
        const rec = new MediaRecorder(speakState.stream);
        speakState.recorder = rec;
        rec.ondataavailable = (ev) => { if (ev.data && ev.data.size) speakState.chunks.push(ev.data); };
        rec.onstop = async () => {
          sp.recording = false;
          const blob = new Blob(speakState.chunks, { type: rec.mimeType || 'audio/webm' });
          if (speakState.url) URL.revokeObjectURL(speakState.url);
          speakState.url = URL.createObjectURL(blob);
          sp.recorded[sp.idx] = true;
          try {
            const ctx = ensureAudioCtx();
            speakState.buffers.__me = await ctx.decodeAudioData(await blob.arrayBuffer());
          } catch (e) { speakState.buffers.__me = null; }
          telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, action_type: 'speaking_attempt', response_payload: { sentence: item.text, stored: false }, duration_ms: elapsedMs(scr.id) });
          if (engine === 'whisper' && speakState.buffers.__me) {
            sp.checking = true;
            renderCurrentScreen();
            const b = speakState.buffers.__me;
            speechEngine.router.evaluateAudio(item.text, b.getChannelData(0), b.sampleRate, { keyWords: item.keyWords })
              .then(finishMatch).catch(() => finishMatch(null));
            return;
          }
          if (engine === 'webspeech' && sp.webPending) { sp.checking = true; }
          renderCurrentScreen();
        };
        rec.start();
        sp.recording = true;
        sfx('tap');
        renderCurrentScreen();
        machineTimers.push(setTimeout(() => { try { if (rec.state === 'recording') rec.stop(); } catch (e) {} }, 7000));
        if (engine === 'webspeech') {
          sp.webPending = true;
          speechEngine.router.listenAndEvaluate(item.text, { keyWords: item.keyWords })
            .then((r) => {
              sp.webPending = false;
              try { if (rec.state === 'recording') rec.stop(); } catch (e) {}
              // wait for the recorder to finish so "Me" playback exists, then show the match
              const show = () => (sp.recording ? machineTimers.push(setTimeout(show, 80)) : finishMatch(r));
              show();
            })
            .catch(() => { sp.webPending = false; finishMatch(null); });
        }
      };
    }

    const again = body.querySelector('#spAgain');
    if (again) again.onclick = () => {
      sp.recorded[sp.idx] = false;
      sp.match[sp.idx] = null;
      speakState.buffers.__me = null;
      renderCurrentScreen();
    };
    const good = body.querySelector('#spGood');
    if (good) good.onclick = () => {
      sp.selfChecks[sp.idx] = true;
      sfx('right');
      const auto = sp.match[sp.idx];
      telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, action_type: 'speaking_self_check', response_payload: { sentence: item.text, self_rating: auto ? (auto.passed ? 'matched' : 'moved_on_after_tries') : (sp.micBlocked ? 'said_aloud' : 'similar') }, duration_ms: elapsedMs(scr.id) });
      if (sp.idx < scr.items.length - 1) {
        sp.idx += 1;
        speakState.buffers.__me = null;
        if (speakState.url) { URL.revokeObjectURL(speakState.url); speakState.url = null; }
      } else {
        sp.done = true;
        showPraise('Great speaking!', 0, 0);
      }
      renderCurrentScreen();
    };

    playDemoOnce('speak_mic', () => [{ el: body.querySelector('#spTeacher'), action: 'tap' }, { el: body.querySelector('#spMic'), action: 'tap' }]);
  }

  // --- 4. Shared Diagnostic Single-Question MCQ ---
  function renderMcqScreen(body, scr) {
    startTimer(scr.id);
    if (!STATE.mcq[scr.id]) {
      STATE.mcq[scr.id] = { attempts: 0, wrongTexts: [], solved: false, locked: false, fb: null, kind: null };
    }
    const st = STATE.mcq[scr.id];
    const maxAttempts = scr.maxAttempts || 2;
    const badgeCls = scr.isHots ? 'stage-badge hots' : 'stage-badge';

    body.innerHTML = `
      <div class="screen-head">
        <span class="${badgeCls}">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue || '')}</span>
      </div>
    `;

    let qHost = body;
    if (scr.image) {
      const split = document.createElement('div');
      split.className = 'mcq-split';

      const stage = document.createElement('div');
      stage.className = 'mcq-stage-frame';
      stage.id = 'mcqStageFrame';

      const img = document.createElement('img');
      img.src = scr.image;
      img.alt = scr.animPreset === 'site_sign' ? 'Construction site signboard' : 'Animated grammar scene';
      img.className = 'mcq-stage-img';
      stage.appendChild(img);

      const cvs = document.createElement('canvas');
      cvs.id = 'mcqStageCanvas';
      cvs.className = 'mcq-stage-canvas';
      cvs.width = 1280;
      cvs.height = 714;
      cvs.setAttribute('aria-hidden', 'true');
      stage.appendChild(cvs);

      const livePill = document.createElement('span');
      livePill.className = 'mcq-live-pill';
      const solvedLabel = scr.animPreset === 'site_sign' ? (st.solved ? 'FIXED SITE SIGN' : 'SITE SIGN') : 'LIVE SCENE';
      livePill.innerHTML = `<span class="vt-live-dot"></span>${solvedLabel}`;
      stage.appendChild(livePill);

      const qCol = document.createElement('div');
      qCol.className = 'mcq-q-col';
      split.appendChild(stage);
      split.appendChild(qCol);
      body.appendChild(split);
      qHost = qCol;
    }

    if (scr.contextBox) {
      const ctx = document.createElement('div');
      ctx.className = 'context-banner';
      ctx.textContent = scr.contextBox;
      qHost.appendChild(ctx);
    }

    const promptRow = document.createElement('div');
    promptRow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;';
    const pEl = document.createElement('p');
    pEl.className = 'q-prompt-lg';
    const gapHtml = blankSentenceHtml(scr.prompt, st, scr.options);
    if (gapHtml) { pEl.innerHTML = gapHtml; pEl.classList.add('has-gap'); } else { pEl.textContent = scr.prompt; }
    promptRow.appendChild(pEl);

    if (scr.guideIntro || scr.audio) {
      const abtn = document.createElement('button');
      abtn.type = 'button';
      abtn.className = 'audio-btn';
      abtn.innerHTML = st.locked && scr.audio ? '🔊 Hear Full Sentence' : '🔊 Ask Again';
      abtn.onclick = () => {
        const useSolvedAudio = st.locked && scr.audio;
        const audioKey = useSolvedAudio ? scr.audio : (STUDIO_AUDIO_IDS.has('guide_' + scr.id) ? ('guide_' + scr.id) : scr.audio);
        speakText(scr.guideIntro || cleanSpeechPrompt(scr), audioKey, abtn, { mode: 'user', role: 'narrator' });
      };
      promptRow.appendChild(abtn);
    }
    qHost.appendChild(promptRow);

    const col = document.createElement('div');
    col.className = 'options-col';
    orderedOptions(scr.id, scr.options, scr).forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opt-btn';
      const iconSvg = opt.iconKey ? getSvgIcon(opt.iconKey) : '';
      if (iconSvg) {
        btn.innerHTML = `<span class="opt-icon-wrap" aria-hidden="true">${iconSvg}</span><span>${esc(opt.text)}</span>`;
      } else {
        btn.textContent = opt.text;
      }
      const wasWrong = st.wrongTexts.includes(opt.text);
      if (st.locked && opt.isCorrect) btn.classList.add('correct');
      else if (wasWrong) btn.classList.add('wrong');
      else if (st.attempts >= 2 && !st.solved && opt.isCorrect) btn.classList.add('opt-glow');
      btn.disabled = st.locked || wasWrong;

      btn.onclick = () => {
        if (st.locked) return;
        st.attempts += 1;
        st.lastPick = opt;
        const usedHint = st.attempts > 1;
        if (!scr.isMastery) sfx(opt.isCorrect ? 'right' : 'try');
        else sfx('tap');

        if (opt.isCorrect) {
          st.solved = true;
          st.locked = true;
          st.kind = 'ok';
          const challengeUnlocked = maybeInjectChallengePath(scr);
          st.fb = (opt.feedback || (scr.isMastery ? 'Recorded cleanly!' : 'Great job!')) + (challengeUnlocked ? ' 🌟 Gold Challenge Mission unlocked next!' : '');
          const stars = scr.isHots ? 3 : st.attempts === 1 ? 2 : 1;
          showPraise(scr.isHots ? 'Brilliant Thinking!' : 'Awesome!', stars, 1);

          const praiseAudio = scr.isMastery ? 'praise_great_job' : (scr.audio || 'praise_great_job');
          speakText(scr.isMastery ? 'Well done! Answer recorded.' : (opt.feedback || 'Great job!'), praiseAudio, null, { mode: 'user', role: 'narrator' });
        } else {
          st.wrongTexts.push(opt.text);
          telemetry.awardMotivation({ resetStreak: true });
          const triggeredBoost = maybeInjectAdaptiveBooster(scr);
          const hasBoosterNext = triggeredBoost || (scr.adaptiveGroup && STATE.queue[STATE.cursor + 1] === 'boost_' + scr.adaptiveGroup);
          const hintAudioMap = {
            ERR_UNCOUNTABLE_ARE: 'hint_uncountable',
            ERR_PASSIVE_FOCUS_MISCONCEPTION: 'hint_passive_focus',
            ERR_WORD_ORDER: 'hint_word_order'
          };
          const hintAudioId = hintAudioMap[opt.misconception] || 'hint_check_be_v3';
          if (st.attempts >= maxAttempts) {
            st.locked = true;
            st.kind = 'err';
            const rightText = scr.options.find((x) => x.isCorrect).text;
            st.fb = (opt.hint ? opt.hint + ' ' : '') + `Target answer: "${rightText}".` + (hasBoosterNext ? ' ⚡ Power-Up unlocked next!' : '');
            if (opt.hint) speakText(opt.hint, hintAudioId, null, { mode: 'user', role: 'narrator' });
          } else {
            st.kind = 'hint';
            st.fb = (opt.hint || 'Check singular/plural and V3, then try again!') + (hasBoosterNext ? ' ⚡ Power-Up unlocked next!' : '');
            speakText(opt.hint || 'Check singular or plural and V3, then try again!', hintAudioId, null, { mode: 'user', role: 'narrator' });
          }
        }

        telemetry.track({
          stage_id: scr.stage_id,
          activity_id: scr.id,
          objective_id: scr.objective_id,
          action_type: 'attempt_submitted',
          attempt_number: st.attempts,
          used_hint: !opt.isCorrect || usedHint,
          is_correct: opt.isCorrect,
          misconception_code: opt.isCorrect ? null : opt.misconception || 'ERR_GENERAL',
          response_payload: { selected: opt.text, is_hots: Boolean(scr.isHots) },
          duration_ms: elapsedMs(scr.id)
        });
        renderCurrentScreen();
        if (!scr.isMastery) animateSentenceFeedback(opt.isCorrect);
      };
      col.appendChild(btn);
    });
    qHost.appendChild(col);

    if (st.fb) {
      const fb = document.createElement('div');
      fb.className = 'feedback-box ' + st.kind;
      fb.innerHTML = `<span>${st.kind === 'ok' ? '✅' : st.kind === 'hint' ? '💡' : '📌'}</span><div>${esc(st.fb)}</div>`;
      qHost.appendChild(fb);
    }

    if (scr.image) startMcqAnimator(scr);
  }

  // =====================================================================
  // v2 — Sentence Stage (replaces the transformation machine)
  // Two lines only. Each tap on "Next step" makes ONE grammar move, everything else dims.
  // 1 the thing moves to the front · 2 is/are drops in · 3 the verb becomes V3 · 4 by + doer
  // =====================================================================
  function letterSwapHtml(oldText, newText) {
    return `<span class="ls"><span class="ls-old" aria-hidden="true">${esc(oldText)}</span><span class="ls-new">${esc(newText)}</span></span>`;
  }

  function stageV3Html(morph) {
    if (!morph) return '';
    if (morph.kind === 'append') {
      return `${esc(morph.baseLetters.join(''))}<span class="ls-add">${esc(morph.added.join(''))}</span>`;
    }
    return `${esc(morph.prefix.join(''))}${letterSwapHtml(morph.oldEnd.join(''), morph.newEnd.join(''))}`;
  }

  function stageCaption(scr, step) {
    const p = scr.passive;
    const a = scr.active;
    if (step === 0) return 'Here is the active sentence.';
    if (step === 1) return `The thing moves to the front: ${p.object}.`;
    if (step === 2) return scr.beTag || p.beReason;
    if (step === 3) return `${a.verb} → ${p.v3}  (${scr.v3Tag || 'the third form'})`;
    return 'Add “by” + who did it — only if we need to say who.';
  }

  function renderSentenceStage(body, scr) {
    startTimer(scr.id);
    if (!STATE.machine[scr.id]) STATE.machine[scr.id] = { step: 0, running: false };
    const ms = STATE.machine[scr.id];
    const step = ms.step;
    const p = scr.passive;
    const a = scr.active;
    const focus = { 1: ['obj'], 2: ['be'], 3: ['verb'], 4: ['subj'] }[step] || [];
    const dim = (key) => (step > 0 && step < 4 && !focus.includes(key) ? ' ss-dim' : '');
    const moved = (key) => step < 4 && ({ obj: 1, verb: 3, subj: 4 }[key] <= step);
    // letter swaps exist only while that move is animating; afterwards the final word is plain text
    const animKey = { 1: 'obj', 2: 'be', 3: 'verb', 4: 'subj' }[ms.justMoved] || '';
    const swapOrFinal = (key, oldT, newT) => (animKey === key && !isReducedMotion() ? letterSwapHtml(oldT, newT) : esc(newT));
    const v3Html = animKey === 'verb' && !isReducedMotion() ? stageV3Html(p.morph) : esc(p.v3);

    const objActive = a.object.replace(/\.$/, '');
    const capFrom = p.capFrom || objActive.charAt(0);
    const capTo = p.capTo || p.object.charAt(0);
    const subjLowerFrom = a.subject.charAt(0);
    const subjLowerTo = subjLowerFrom.toLowerCase();

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge">${esc(scr.badge)}</span>
        <span class="cue-pill">${step >= 4 ? 'Listen to both sentences.' : esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.stageTitle || scr.title)}</h2>
      <div class="ss-stage ${step >= 4 ? 'is-done' : ''}" id="ssStage">
        <div class="ss-row" id="ssActive">
          <span class="ss-label">Active</span>
          <div class="ss-line">
            <span class="ss-tok rp-agent ${moved('subj') ? 'ss-ghost' : ''}${dim('subj')}" data-k="subj">${roleWordsHtml(a.subject)}</span>
            <span class="ss-tok ss-verb ${moved('verb') ? 'ss-ghost' : ''}${dim('verb')}" data-k="verb">${roleWordsHtml(a.verb)}</span>
            <span class="ss-tok rp-obj ${moved('obj') ? 'ss-ghost' : ''}${dim('obj')}" data-k="obj">${roleWordsHtml(a.object)}</span>
          </div>
          <button type="button" class="cc-play ss-play" id="ssHearActive" aria-label="Listen to the active sentence">${speakerSvg()}</button>
        </div>
        <div class="ss-arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 4v14m0 0l-5-5m5 5l5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
        <div class="ss-row ss-row-passive" id="ssPassive">
          <span class="ss-label">Passive</span>
          <div class="ss-line" id="ssPassiveLine">
            ${step >= 1 ? `<span class="ss-tok rp-obj${dim('obj')}" data-k="obj"><span class="kw">${swapOrFinal('obj', capFrom, capTo)}${esc(objActive.slice(1).split(' ')[0])}</span>${objActive.includes(' ') ? ' ' + roleWordsHtml(objActive.split(' ').slice(1).join(' ')) : ''}</span>` : ''}
            ${step >= 2 ? `<span class="ss-tok rp-be${dim('be')}" data-k="be">${roleWordsHtml(p.be)}</span>` : ''}
            ${step >= 3 ? `<span class="ss-tok rp-v3${dim('verb')}" data-k="verb"><span class="kw">${v3Html}</span></span>` : ''}
            ${step >= 4 ? `<span class="ss-tok rp-agent" data-k="subj"><span class="kw ss-by">by</span> <span class="kw">${swapOrFinal('subj', subjLowerFrom, subjLowerTo)}${esc(a.subject.slice(1))}</span></span><span class="ss-tok ss-dot" data-k="dot">.</span>` : ''}
            ${step === 0 ? '<span class="ss-empty">The passive sentence will appear here.</span>' : ''}
          </div>
          <button type="button" class="cc-play ss-play" id="ssHearPassive" aria-label="Listen to the passive sentence" ${step >= 4 ? '' : 'disabled'}>${speakerSvg()}</button>
        </div>
        <div class="ss-foot">
          <p class="ss-caption" id="ssCaption">${esc(stageCaption(scr, step))}</p>
          <div class="ss-controls">
            <div class="ss-dots" aria-label="Step ${step} of 4">${[1, 2, 3, 4].map((n) => `<span class="ss-dot-i ${n <= step ? 'on' : ''}"></span>`).join('')}</div>
            ${step >= 4
              ? '<button type="button" class="btn btn-secondary" id="ssReplay">↺ Watch again</button>'
              : `<button type="button" class="btn btn-accent btn-next-ready" id="ssNext">▶ Next step</button>`}
          </div>
        </div>
      </div>
    `;

    const stageEl = body.querySelector('#ssStage');
    const fitLines = () => {
      const canvasW = global.LessonFrame ? global.LessonFrame.width : global.innerWidth;
      let fs = Math.min(42, Math.max(28, Math.round(canvasW * 0.031)));
      const lineEls = Array.from(body.querySelectorAll('.ss-line'));
      const over = () => lineEls.some((l) => l.scrollWidth > l.clientWidth + 1);
      stageEl.style.setProperty('--ss-font', fs + 'px');
      while (fs > 24 && over()) { fs -= 1; stageEl.style.setProperty('--ss-font', fs + 'px'); }
    };
    // measure the finished passive sentence width so the size never jumps between steps
    fitLines();
    if (step < 4) {
      const probe = document.createElement('div');
      probe.className = 'ss-line';
      probe.style.cssText = 'position:absolute;visibility:hidden;left:-9999px;top:0;width:auto;';
      probe.style.fontSize = getComputedStyle(body.querySelector('.ss-line')).fontSize;
      probe.textContent = `${p.object} ${p.be} ${p.v3} by ${a.subject.toLowerCase()}.`;
      body.querySelector('#ssPassiveLine').parentElement.appendChild(probe);
      const avail = body.querySelector('#ssPassiveLine').clientWidth;
      let fs2 = parseFloat(probe.style.fontSize);
      while (fs2 > 24 && probe.scrollWidth > avail - 2) { fs2 -= 1; probe.style.fontSize = fs2 + 'px'; }
      probe.remove();
      const cur = parseFloat(getComputedStyle(body.querySelector('.ss-line')).fontSize);
      if (fs2 < cur) stageEl.style.setProperty('--ss-font', fs2 + 'px');
    }
    const activeWords = Array.from(body.querySelectorAll('#ssActive .kw'));
    body.querySelector('#ssHearActive').onclick = (e) => speakWithWords(`${a.subject} ${a.verb} ${a.object}`, a.audio, activeWords, e.currentTarget);
    const hp = body.querySelector('#ssHearPassive');
    hp.onclick = (e) => {
      if (step < 4) return;
      speakWithWords(p.full, p.audio, Array.from(body.querySelectorAll('#ssPassive .kw')), e.currentTarget);
    };

    const next = body.querySelector('#ssNext');
    if (next) {
      next.onclick = () => {
        sfx('step');
        ms.step = Math.min(4, ms.step + 1);
        ms.justMoved = ms.step;
        telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id, action_type: 'discovery_step_viewed', response_payload: { step: ms.step }, duration_ms: elapsedMs(scr.id) });
        renderCurrentScreen();
      };
    }
    if (step === 0) playDemoOnce('stage_next', () => [{ el: body.querySelector('#ssNext'), action: 'tap' }]);
    const replay = body.querySelector('#ssReplay');
    if (replay) replay.onclick = () => { ms.step = 0; ms.justMoved = 0; renderCurrentScreen(); };

    // Animate only the move that just happened.
    const k = ms.justMoved;
    ms.justMoved = 0;
    if (!k) return;
    const key = { 1: 'obj', 2: 'be', 3: 'verb', 4: 'subj' }[k];
    const landed = body.querySelector(`#ssPassiveLine .ss-tok[data-k="${key}"]`);
    if (!landed) return;
    const done = () => {
      // collapse the letter-swap scaffolding so the finished word has natural spacing
      landed.querySelectorAll('.ls').forEach((ls) => ls.replaceWith(document.createTextNode(ls.querySelector('.ls-new').textContent)));
      landed.querySelectorAll('.ls-add').forEach((el) => el.replaceWith(document.createTextNode(el.textContent)));
      landed.querySelectorAll('.kw').forEach((el) => el.normalize());
      sfx(k === 4 ? 'done' : 'place');
      if (k === 4) {
        if (global.gsap && !isReducedMotion()) {
          global.gsap.fromTo(body.querySelector('#ssPassiveLine'), { scale: 1 }, { scale: 1.03, duration: 0.18, yoyo: true, repeat: 1, ease: MOTION.ease, transformOrigin: '0% 50%' });
        }
        machineTimers.push(setTimeout(() => hp.click(), 380));
      }
    };
    if (!global.gsap || isReducedMotion()) {
      body.querySelectorAll('.ls-old').forEach((el) => { el.style.display = 'none'; });
      done();
      return;
    }
    const tl = global.gsap.timeline({ onComplete: done });
    activeAnimators.push(tl);
    if (key === 'be') {
      tl.fromTo(landed, { y: -38, autoAlpha: 0, scale: 0.92 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.55, ease: MOTION.pop });
    } else {
      const source = body.querySelector(`#ssActive .ss-tok[data-k="${key}"]`);
      const r0 = source.getBoundingClientRect();
      const r1 = landed.getBoundingClientRect();
      const dx = r0.left - r1.left;
      const dy = r0.top - r1.top;
      // x and y use different curves, so the word travels on a gentle arc instead of a straight line
      tl.fromTo(landed, { x: dx }, { x: 0, duration: 0.75, ease: 'power2.inOut' }, 0);
      tl.fromTo(landed, { y: dy }, { y: 0, duration: 0.75, ease: 'power3.inOut' }, 0);
      tl.fromTo(source, { autoAlpha: 1 }, { autoAlpha: 0.22, duration: 0.3, ease: 'none' }, 0);
      tl.set(source, { clearProps: 'opacity,visibility' }, 0.76);
    }
    if (key === 'subj') {
      tl.fromTo(landed.querySelector('.ss-by'), { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: MOTION.base, ease: MOTION.ease }, 0.75);
      tl.fromTo(body.querySelector('#ssPassiveLine .ss-dot'), { autoAlpha: 0 }, { autoAlpha: 1, duration: MOTION.fast, ease: 'none' }, 0.95);
    }
    // letter changes happen after the word has landed
    const swaps = landed.querySelectorAll('.ls');
    swaps.forEach((ls) => {
      tl.set(ls.querySelector('.ls-old'), { autoAlpha: 1, y: 0 }, 0);
      tl.set(ls.querySelector('.ls-new'), { autoAlpha: 0, y: 12 }, 0);
      tl.to(ls.querySelector('.ls-old'), { autoAlpha: 0, y: -12, duration: 0.28, ease: MOTION.ease }, key === 'be' ? 0.3 : 0.8);
      tl.to(ls.querySelector('.ls-new'), { autoAlpha: 1, y: 0, duration: 0.32, ease: MOTION.pop }, key === 'be' ? 0.36 : 0.86);
    });
    const add = landed.querySelector('.ls-add');
    if (add) {
      tl.set(add, { autoAlpha: 0, x: 14 }, 0);
      tl.to(add, { autoAlpha: 1, x: 0, duration: 0.34, ease: MOTION.pop }, 0.82);
    }
  }

  function roleWordsHtml(text) {
    return String(text).split(/\s+/).filter(Boolean).map((w) => `<span class="kw">${esc(w)}</span>`).join(' ');
  }

  // --- 6. Interactive Rule Anchor (Order 4 Building Blocks + Synced Demo + 6 Verbs) ---
  function renderRuleAnchor(body, scr) {
    startTimer(scr.id);
    const rf = STATE.ruleFormula;
    const byId = {};
    (scr.formula || []).forEach((f) => { byId[f.id] = f; });
    const usedIds = new Set(rf.slots.filter(Boolean));
    const allFilled = rf.slots.every(Boolean);
    const demoWords = (scr.demoSentence && scr.demoSentence.words) || ['Bridges', 'are', 'designed', 'by engineers.'];

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-core">${esc(scr.badge)}</span>
        <span class="cue-pill">${rf.solved && !STATE.v3Heard ? modernPointerHtml('v3CardHand', 'down', 'guide-hand inline-hand') + ' ' : ''}${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="formula-arrange-wrap">
        <div class="formula-slots-row" id="formulaSlotsRow">
          ${[0, 1, 2, 3].map((i) => {
            const f = rf.slots[i] ? byId[rf.slots[i]] : null;
            const glow = rf.demoing && rf.activeSlotIdx === i ? 'demo-glow' : '';
            return `
              <button type="button" class="formula-slot-box ${f ? 'filled' : ''} ${glow}" id="fSlot_${i}" data-slot="${i}" ${rf.solved || rf.demoing ? 'disabled' : ''}>
                ${
                  f
                    ? `<span class="m-block fslot-block ${esc(f.cls)}">${esc(f.part)}<small>${esc(f.role)}</small></span>`
                    : `<span class="fslot-ph">${i + 1}</span>`
                }
              </button>`;
          }).join('')}
        </div>
        ${
          !rf.solved
            ? `<div class="formula-tray" id="formulaTray">
                 ${(rf.poolOrder || [0, 1, 2, 3]).map((idx) => {
                   const item = scr.formula[idx];
                   if (!item) return '';
                   const picked = usedIds.has(item.id);
                   return `<button type="button" class="formula-pick-btn" data-pick-id="${esc(item.id)}" ${picked || rf.demoing ? 'disabled' : ''}>${esc(item.part)}</button>`;
                 }).join('')}
               </div>
               <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:6px;">
                 <button type="button" class="btn btn-primary" id="checkFormulaBtn" ${!allFilled || rf.demoing ? 'disabled' : ''}>✓ Check My Recipe</button>
                 <button type="button" class="btn btn-secondary" id="clearFormulaBtn" ${!usedIds.size || rf.demoing ? 'disabled' : ''}>↺ Reset</button>
               </div>`
            : ''
        }
        <div class="formula-live-demo">
          <span class="fmodel-label"><span class="fmodel-tag">Active</span> <span class="fmodel-en">${esc((scr.demoSentence && scr.demoSentence.active) || 'Engineers design bridges.')}</span> <span aria-hidden="true">&rarr;</span></span>
          <div class="formula-demo-words">
            ${[0, 1, 2, 3].map((i) => {
              const fid = rf.slots[i];
              const lit = rf.solved || (rf.demoing && rf.activeSlotIdx >= i);
              const f = fid ? byId[fid] : scr.formula[i];
              return `<span id="fDemoWord_${i}" class="fdemo-w ${lit ? esc(f.cls) : ''}" style="opacity:${lit ? '1' : '0.32'};">${esc(demoWords[i] || f.sample)}</span>`;
            }).join('')}
          </div>
        </div>
        ${rf.msg && !rf.solved ? `<div class="feedback-box ${esc(rf.kind || 'hint')}" style="margin-top:8px;"><span>${rf.kind === 'ok' ? '✅' : '💡'}</span><div>${esc(rf.msg)}</div></div>` : ''}
      </div>
      <div class="v3-grid-6" id="v3Grid" ${rf.solved ? '' : 'hidden'}></div>
    `;

    body.querySelectorAll('#formulaTray .formula-pick-btn').forEach((btn) => {
      btn.onclick = () => {
        if (rf.solved || rf.demoing) return;
        const nextOpen = rf.slots.indexOf(null);
        if (nextOpen < 0) return;
        rf.slots[nextOpen] = btn.dataset.pickId;
        rf.msg = null;
        renderCurrentScreen();
      };
    });

    body.querySelectorAll('#formulaSlotsRow .formula-slot-box').forEach((slotEl) => {
      slotEl.onclick = () => {
        if (rf.solved || rf.demoing) return;
        const si = Number(slotEl.dataset.slot);
        if (!rf.slots[si]) return;
        rf.slots[si] = null;
        rf.msg = null;
        renderCurrentScreen();
      };
    });

    const clearBtn = body.querySelector('#clearFormulaBtn');
    if (clearBtn) {
      clearBtn.onclick = () => {
        if (rf.demoing || rf.solved) return;
        rf.slots = [null, null, null, null];
        rf.msg = null;
        renderCurrentScreen();
      };
    }

    const checkBtn = body.querySelector('#checkFormulaBtn');
    if (checkBtn) {
      checkBtn.onclick = () => {
        if (!rf.slots.every(Boolean) || rf.demoing || rf.solved) return;
        rf.attempts += 1;
        const expected = scr.formula.map((f) => f.id);
        const ok = rf.slots.every((id, i) => id === expected[i]);
        telemetry.track({
          stage_id: scr.stage_id,
          activity_id: 'rule_formula_sort',
          objective_id: 'EW5.U3.GRAM.O3',
          action_type: 'attempt_submitted',
          attempt_number: rf.attempts,
          used_hint: !ok,
          is_correct: ok,
          misconception_code: ok ? null : 'ERR_WORD_ORDER',
          response_payload: { submitted_order: [...rf.slots] },
          duration_ms: elapsedMs(scr.id)
        });
        if (ok) {
          rf.solved = true;
          rf.kind = 'ok';
          rf.msg = 'Exact recipe! Receiver + is/are + V3 + (by ...). Now tap any verb card below!';
          showPraise('Formula Master!', 2, 1);
          speakText('Great job! You built the exact passive recipe! Now tap any verb card below.', 'praise_great_job', null, { mode: 'user', role: 'narrator' });
          renderCurrentScreen();
          return;
        }

        // Wrong arrangement: animate synchronized step-by-step correction on slots AND live model sentence!
        rf.demoing = true;
        rf.activeSlotIdx = -1;
        rf.slots = [null, null, null, null];
        rf.kind = 'hint';
        rf.msg = 'Not quite! Watch the simulation arrange all 4 blocks into "Bridges are designed by engineers."!';
        speakText(rf.msg, scr.demoAudio || 'formula_arrange_demo', null, { mode: 'user', role: 'narrator' });
        renderCurrentScreen();

        const stepInterval = isReducedMotion() ? 180 : 620;
        expected.forEach((fid, stepIdx) => {
          machineTimers.push(setTimeout(() => {
            rf.slots[stepIdx] = fid;
            rf.activeSlotIdx = stepIdx;
            renderCurrentScreen();
            if (global.gsap && !isReducedMotion()) {
              const sEl = document.getElementById('fSlot_' + stepIdx);
              const wEl = document.getElementById('fDemoWord_' + stepIdx);
              if (sEl) global.gsap.fromTo(sEl, { scale: 0.9, y: -10 }, { scale: 1, y: 0, duration: 0.28, ease: MOTION.pop, clearProps: 'transform' });
              if (wEl) global.gsap.fromTo(wEl, { scale: 0.88, y: 6 }, { scale: 1, y: 0, duration: 0.28, ease: MOTION.pop, clearProps: 'transform' });
            }
          }, stepIdx * stepInterval + 220));
        });

        machineTimers.push(setTimeout(() => {
          rf.demoing = false;
          rf.activeSlotIdx = 3;
          rf.solved = true;
          rf.kind = 'ok';
          rf.msg = 'Look! Thing first + is/are + V3 + (by ...). Now tap any verb card below to hear its V3!';
          renderCurrentScreen();
          refreshFooterNextCue(scr);
        }, expected.length * stepInterval + 480));
      };
    }

    const vg = body.querySelector('#v3Grid');
    scr.verbs.forEach((v) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'v3-tile';
      btn.disabled = !rf.solved;
      btn.innerHTML = `${esc(v.v1)} → ${esc(v.v2)} → <span class="hl-v3">${esc(v.v3)}</span> <span style="float:right;">🔊</span>`;
      btn.onclick = () => {
        if (!rf.solved) return;
        const firstV3 = !STATE.v3Heard;
        STATE.v3Heard = true;
        if (firstV3) {
          renderCurrentScreen();
          const b2 = document.querySelectorAll('#v3Grid .v3-tile')[scr.verbs.indexOf(v)];
          speakText(`${v.v1}, ${v.v2}, ${v.v3}`, v.audio, b2 || btn);
        } else {
          speakText(`${v.v1}, ${v.v2}, ${v.v3}`, v.audio, btn);
        }
      };
      vg.appendChild(btn);
    });
  }

  // --- 7. EMBEDDED INTERACTIVE SITUATIONAL VIDEO THEATER ---
  function renderInteractiveVideo(body, scr) {
    startTimer(scr.id);
    const hasYt = Boolean(scr.youtube && scr.youtube.videoId);
    const mode = hasYt ? STATE.videoMode : 'documentary';
    const yt = scr.youtube;

    const modeTabsHtml = hasYt
      ? `<div class="video-mode-bar">
           <button type="button" id="vtTabDoc" class="video-tab-btn ${mode === 'documentary' ? 'active' : ''}">🌉 Real Bridges Film (Interactive)</button>
           <button type="button" id="vtTabYoutube" class="video-tab-btn ${mode === 'youtube' ? 'active' : ''}">🎬 YouTube Clip</button>
         </div>`
      : '';

    if (mode === 'youtube' && yt) {
      const yst = STATE.ytSpot;
      body.innerHTML = `
        <div class="screen-head">
          <span class="stage-badge">${esc(scr.badge)}</span>
          ${modeTabsHtml}<span class="cue-pill">${esc(scr.cue)}</span>
        </div>
        <h2 class="screen-title">${esc(scr.title)}</h2>
        <div class="yt-split">
          <div>
            <div class="yt-player-wrap">
              <iframe id="ytIframe"
                src="https://www.youtube.com/embed/${encodeURIComponent(yt.videoId)}?rel=0&modestbranding=1"
                title="${esc(yt.videoTitle)}"
                referrerpolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowfullscreen></iframe>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:0.8rem;color:var(--muted);font-weight:700;">
              <span>${!yst.solved ? modernPointerHtml('ytWatchHand', 'up', 'guide-hand inline-hand') + ' ' : ''}🎬 ${esc(yt.videoTitle)}</span>
              <a href="https://www.youtube.com/watch?v=${encodeURIComponent(yt.videoId)}" target="_blank" rel="noopener noreferrer" style="color:var(--blue);">Open in YouTube ↗</a>
            </div>
          </div>
          <div>
            <div class="yt-phrases-box">
              <div style="margin-bottom:4px;color:var(--blue);font-size:0.76rem;text-transform:uppercase;">Passive Examples Heard Naturally:</div>
              ${yt.phrases.map((ph) => `<div style="margin:3px 0;">• ${esc(ph)}</div>`).join('')}
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
              <strong style="font-size:0.96rem;color:var(--navy);">${esc(yt.question)}</strong>
              <button type="button" class="audio-btn" id="ytHearBtn">🔊</button>
            </div>
            <p class="q-prompt-lg" style="font-size:1.14rem;margin-bottom:10px;">${esc(yt.prompt)}</p>
            <div class="options-col" id="ytSpotOpts"></div>
            <div id="ytSpotFb"></div>
          </div>
        </div>
      `;

      body.querySelector('#vtTabYoutube').onclick = () => { STATE.videoMode = 'youtube'; renderCurrentScreen(); };
      body.querySelector('#vtTabDoc').onclick = () => { STATE.videoMode = 'documentary'; renderCurrentScreen(); };
      body.querySelector('#ytHearBtn').onclick = (e) => speakText(yt.question + ' ' + yt.prompt.replace(/_+/g, 'blank'), yt.audio || null, e.currentTarget, { mode: 'user', role: 'narrator' });

      const col = body.querySelector('#ytSpotOpts');
      orderedOptions(scr.id + ':yt', yt.options, yt).forEach((opt) => {
        const b = document.createElement('button');
        b.type = 'button';
        const wrong = yst.wrongTexts.includes(opt.text);
        b.className = 'opt-btn' + (yst.solved && opt.isCorrect ? ' correct' : wrong ? ' wrong' : '');
        const ic = opt.iconKey ? getSvgIcon(opt.iconKey) : '';
        b.innerHTML = ic ? `<span class="opt-icon-wrap" aria-hidden="true">${ic}</span><span>${esc(opt.text)}</span>` : esc(opt.text);
        b.disabled = yst.solved || wrong;
        b.onclick = () => {
          telemetry.track({
            stage_id: scr.stage_id,
            activity_id: 'yt_bridges_spot',
            objective_id: scr.objective_id,
            action_type: 'attempt_submitted',
            attempt_number: yst.wrongTexts.length + 1,
            used_hint: !opt.isCorrect,
            is_correct: opt.isCorrect,
            misconception_code: opt.isCorrect ? null : 'ERR_VIDEO_SPOT_CHECK',
            response_payload: { selected: opt.text },
            duration_ms: elapsedMs(scr.id)
          });
          if (opt.isCorrect) {
            yst.solved = true;
            yst.kind = 'ok';
            yst.fb = opt.feedback;
            showPraise('Sharp Listener!', 2, 1);
            speakText(opt.feedback || 'Great listening! Now tap Continue!', 'praise_great_job', null, { mode: 'user', role: 'narrator' });
          } else {
            yst.wrongTexts.push(opt.text);
            yst.kind = 'hint';
            yst.fb = opt.hint;
            speakText(opt.hint || 'Listen closely for plural cables and third form verb!', 'hint_check_be_v3', null, { mode: 'user', role: 'narrator' });
          }
          renderCurrentScreen();
        };
        col.appendChild(b);
      });
      if (yst.fb) {
        body.querySelector('#ytSpotFb').innerHTML = `<div class="feedback-box ${yst.kind}"><span>${yst.kind === 'ok' ? '✅' : '💡'}</span><div>${esc(yst.fb)}</div></div>`;
      }
      return;
    }

    const vs = STATE.video;
    const sc = scr.scenes[vs.sceneIdx] || scr.scenes[0];
    const totalScenes = scr.scenes.length;
    const overallPct = Math.round(((vs.sceneIdx + vs.progress) / totalScenes) * 100);
    const showCpOverlay = vs.pausedAtCp && sc.checkpoint && !vs.solvedCps[sc.checkpoint.id];
    const vidSrc = sc.videoSrc || sc.video;

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-core">${esc(scr.badge)}</span>
        ${modeTabsHtml}<span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="video-theater" id="videoTheater" data-anim-scene="${vs.sceneIdx}" data-anim-playing="${vs.playing ? '1' : '0'}">
        ${
          vidSrc
            ? `<video id="vtClipVideo" src="${esc(vidSrc)}" class="vt-img" ${vs.playing ? 'autoplay' : ''} muted loop playsinline></video>`
            : `<img src="${esc(sc.image)}" alt="Real bridge engineering scene" class="vt-img" />`
        }
        <canvas id="vtAnimCanvas" class="vt-anim-canvas" width="1280" height="714" aria-hidden="true"></canvas>
        ${vs.playing ? '<span class="vt-live-pill"><span class="vt-live-dot"></span>LIVE BRIDGE FILM</span>' : ''}
        <div class="vt-caption-bar">${esc(sc.caption)}</div>
        ${
          showCpOverlay
            ? `<div class="vt-overlay-quiz">
                <div class="vt-overlay-card">
                  <div style="font-size:0.78rem;font-weight:800;color:var(--blue);margin-bottom:4px;">INTERACTIVE VIDEO CHECKPOINT</div>
                  <p style="font-size:1.1rem;font-weight:800;color:var(--navy);margin:0 0 10px;">${esc(sc.checkpoint.question)}</p>
                  <div class="options-col" id="vtCpOpts"></div>
                  <div id="vtCpFb"></div>
                </div>
              </div>`
            : ''
        }
        <div class="vt-controls">
          ${!vs.playing && !showCpOverlay && !(vs.sceneIdx >= totalScenes - 1 && vs.progress >= 0.99) ? modernPointerHtml('vtPlayHand', 'right', 'guide-hand inline-hand') : ''}
          <button type="button" class="hud-btn" id="vtPlayBtn" style="padding:4px 12px;">
            ${vs.playing ? '⏸ Pause' : vs.sceneIdx >= totalScenes - 1 && vs.progress >= 0.99 ? '↺ Replay' : '▶ Play'}
          </button>
          <span class="vt-meta">Scene ${vs.sceneIdx + 1}/${totalScenes}</span>
          <div class="vt-timeline">
            <div class="vt-timeline-fill" style="width:${Math.min(100, overallPct)}%;"></div>
            ${scr.scenes
              .map((s, idx) =>
                s.checkpoint
                  ? `<span class="vt-cp-dot ${vs.solvedCps[s.checkpoint.id] ? 'done' : ''}" style="left:${Math.round(((idx + 0.95) / totalScenes) * 100)}%"></span>`
                  : ''
              )
              .join('')}
          </div>
          <span class="vt-meta" style="color:#a7e4bd;">🎧 British Book Audio</span>
        </div>
      </div>
    `;

    if (showCpOverlay) {
      const optsEl = body.querySelector('#vtCpOpts');
      orderedOptions(scr.id + ':cp', sc.checkpoint.options, sc.checkpoint).forEach((opt) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'opt-btn';
        b.textContent = opt.text;
        b.onclick = () => {
          telemetry.track({
            stage_id: scr.stage_id,
            activity_id: sc.checkpoint.id,
            objective_id: sc.checkpoint.objective_id,
            action_type: 'attempt_submitted',
            attempt_number: 1,
            used_hint: !opt.isCorrect,
            is_correct: opt.isCorrect,
            misconception_code: opt.isCorrect ? null : 'ERR_VIDEO_CHECKPOINT',
            response_payload: { selected: opt.text },
            duration_ms: elapsedMs(scr.id)
          });
          if (opt.isCorrect) {
            vs.solvedCps[sc.checkpoint.id] = true;
            vs.pausedAtCp = false;
            vs.cpMsg = null;
            showPraise('Great Catch!', 2, 1);
            if (vs.sceneIdx < totalScenes - 1) {
              startVideoScene(scr, vs.sceneIdx + 1);
            } else {
              vs.playing = false;
              speakText('Awesome documentary mission completed! Tap Continue!', 'praise_great_job', null, { mode: 'user', role: 'narrator' });
              renderCurrentScreen();
            }
          } else {
            vs.cpKind = 'hint';
            vs.cpMsg = opt.hint;
            speakText(opt.hint || 'Think carefully and try again!', 'hint_passive_focus', null, { mode: 'user', role: 'narrator' });
            renderCurrentScreen();
          }
        };
        optsEl.appendChild(b);
      });
      if (vs.cpMsg) {
        body.querySelector('#vtCpFb').innerHTML = `<div class="feedback-box hint"><span>💡</span><div>${esc(vs.cpMsg)}</div></div>`;
      }
    }

    if (hasYt) {
      const ty = body.querySelector('#vtTabYoutube');
      const td = body.querySelector('#vtTabDoc');
      if (ty) ty.onclick = () => { clearAsyncVisuals(); stopAllAudio(); vs.playing = false; STATE.videoMode = 'youtube'; renderCurrentScreen(); };
      if (td) td.onclick = () => { clearAsyncVisuals(); stopAllAudio(); STATE.videoMode = 'documentary'; renderCurrentScreen(); };
    }

    body.querySelector('#vtPlayBtn').onclick = () => {
      if (vs.playing) {
        clearAsyncVisuals();
        stopAllAudio();
        vs.playing = false;
        renderCurrentScreen();
      } else {
        if (vs.sceneIdx >= totalScenes - 1 && vs.progress >= 0.99) {
          vs.sceneIdx = 0;
          vs.progress = 0;
        }
        vs.pausedAtCp = false;
        startVideoScene(scr, vs.sceneIdx);
      }
    };

    startTheaterAnimator(scr);
  }

  function startVideoScene(scr, idx) {
    clearAsyncVisuals();
    const vs = STATE.video;
    vs.sceneIdx = idx;
    vs.progress = 0;
    vs.playing = true;
    vs.pausedAtCp = false;
    vs.sceneStartMs = performance.now();
    renderCurrentScreen();

    const sc = scr.scenes[idx];
    const clipVid = document.getElementById('vtClipVideo');
    if (clipVid) {
      try {
        clipVid.currentTime = 0;
        clipVid.play().catch(() => {});
      } catch (e) {}
    }
    if (STATE.soundEnabled && sc.audio) {
      playMp3(sc.audio);
    }

    const stepMs = 150;
    const totalMs = sc.durationSec * 1000;
    let elapsed = 0;

    videoTimer = setInterval(() => {
      elapsed += stepMs;
      vs.progress = Math.min(1, elapsed / totalMs);
      const fill = document.querySelector('.vt-timeline-fill');
      if (fill) {
        const pct = Math.round(((vs.sceneIdx + vs.progress) / scr.scenes.length) * 100);
        fill.style.width = Math.min(100, pct) + '%';
      }
      if (elapsed >= totalMs) {
        clearInterval(videoTimer);
        videoTimer = null;
        if (sc.checkpoint && !vs.solvedCps[sc.checkpoint.id]) {
          vs.playing = false;
          vs.pausedAtCp = true;
          renderCurrentScreen();
        } else if (idx < scr.scenes.length - 1) {
          startVideoScene(scr, idx + 1);
        } else {
          vs.playing = false;
          renderCurrentScreen();
        }
      }
    }, stepMs);
  }

  // --- 8. Adaptive Boosters ---
  function renderAdaptiveSorter(body, scr) {
    startTimer(scr.id);
    if (!STATE.sorter[scr.id]) STATE.sorter[scr.id] = { idx: 0, msg: null, kind: null, done: false };
    const ss = STATE.sorter[scr.id];
    const current = scr.items[ss.idx];

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge adaptive">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)} (${Math.min(ss.idx + 1, scr.items.length)} / ${scr.items.length})</h2>
      <div id="sorterStage"></div>
    `;
    const stEl = body.querySelector('#sorterStage');
    if (ss.done) {
      stEl.innerHTML = `<div class="feedback-box ok"><span>⚡</span><div>Power-Up Complete! You sorted all 4 nouns cleanly! Tap Continue →</div></div>`;
      return;
    }

    stEl.innerHTML = `
      <div style="text-align:center;margin:14px 0;">
        <span class="m-block m-obj" style="font-size:1.5rem;padding:12px 28px;">${esc(current.label)}</span>
      </div>
      <div class="sorter-buckets">
        <button type="button" class="bucket-box" data-pick="is"><h4>IS</h4><span class="bucket-note">1 singular OR uncountable</span></button>
        <button type="button" class="bucket-box" data-pick="are"><h4>ARE</h4><span class="bucket-note">2 or more (plural)</span></button>
      </div>
      <div id="sorterFb"></div>
    `;

    stEl.querySelectorAll('.bucket-box').forEach((b) => {
      b.onclick = () => {
        const pick = b.dataset.pick;
        const ok = pick === current.answer;
        telemetry.track({
          stage_id: 'stage_4_adaptive',
          activity_id: current.id,
          objective_id: scr.objective_id,
          action_type: 'attempt_submitted',
          attempt_number: 1,
          used_hint: !ok,
          is_correct: ok,
          misconception_code: ok ? null : 'ERR_ADAPTIVE_BE_SORT',
          response_payload: { item: current.label, picked: pick },
          duration_ms: elapsedMs(scr.id)
        });
        if (ok) {
          ss.kind = 'ok';
          ss.msg = `Yes! ${current.why}`;
          ss.idx += 1;
          if (ss.idx >= scr.items.length) {
            ss.done = true;
            showPraise('Power-Up Cleared!', 2, 1);
            speakText('Power-up complete! You sorted all four nouns cleanly! Tap Continue!', 'praise_great_job', null, { mode: 'user', role: 'narrator' });
          }
        } else {
          ss.kind = 'hint';
          ss.msg = `Careful! Look at "${current.label}": ${current.why}`;
          const sorterHintAudio = current.answer === 'is' ? 'hint_uncountable' : 'hint_check_be_v3';
          speakText('Careful! Look at ' + current.label + '. ' + current.why.split('→')[0], sorterHintAudio, null, { mode: 'user', role: 'narrator' });
        }
        renderCurrentScreen();
      };
    });

    if (ss.msg) {
      stEl.querySelector('#sorterFb').innerHTML = `<div class="feedback-box ${ss.kind}"><span>${ss.kind === 'ok' ? '✅' : '💡'}</span><div>${esc(ss.msg)}</div></div>`;
    }
  }

  function renderAdaptiveV3Match(body, scr) {
    startTimer(scr.id);
    if (!STATE.v3match[scr.id]) STATE.v3match[scr.id] = { selV1: null, matched: [], msg: null, kind: null };
    const vm = STATE.v3match[scr.id];
    const done = vm.matched.length === scr.pairs.length;

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge adaptive">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)} (${vm.matched.length}/${scr.pairs.length})</h2>
      <div class="match-grid"><div class="match-col" id="vmLeft"></div><div class="match-col" id="vmRight"></div></div>
      <div id="vmFb"></div>
    `;
    const leftCol = body.querySelector('#vmLeft');
    const rightCol = body.querySelector('#vmRight');
    const rightSorted = [...scr.pairs].sort((a, b) => a.v3.localeCompare(b.v3));

    scr.pairs.forEach((p) => {
      const m = vm.matched.includes(p.v1);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'match-item' + (m ? ' matched' : vm.selV1 === p.v1 ? ' selected' : '');
      b.textContent = m ? `${p.v1} → ${p.v3} ✓` : p.v1;
      b.disabled = m;
      b.onclick = () => { vm.selV1 = p.v1; vm.msg = null; renderCurrentScreen(); };
      leftCol.appendChild(b);
    });

    rightSorted.forEach((rp) => {
      const m = vm.matched.includes(rp.v1);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'match-item' + (m ? ' matched' : '');
      b.textContent = rp.v3;
      b.disabled = m;
      b.onclick = () => {
        if (!vm.selV1) {
          vm.kind = 'hint';
          vm.msg = 'Tap a base verb on the left first!';
          speakText('Tap a green base verb on the left first!', 'hint_not_v3', null, { mode: 'user', role: 'narrator' });
          renderCurrentScreen();
          return;
        }
        const ok = vm.selV1 === rp.v1;
        telemetry.track({
          stage_id: 'stage_4_adaptive',
          activity_id: 'vm_' + vm.selV1,
          objective_id: scr.objective_id,
          action_type: 'attempt_submitted',
          attempt_number: 1,
          used_hint: !ok,
          is_correct: ok,
          misconception_code: ok ? null : 'ERR_V2_INSTEAD_OF_V3',
          response_payload: { v1: vm.selV1, picked_v3: rp.v3 },
          duration_ms: elapsedMs(scr.id)
        });
        if (ok) {
          vm.matched.push(rp.v1);
          vm.selV1 = null;
          vm.kind = 'ok';
          vm.msg = `${rp.v1} → ${rp.v3}!`;
          if (vm.matched.length === scr.pairs.length) {
            showPraise('V3 Mastered!', 2, 1);
            speakText('Awesome! All four third forms mastered! Tap Continue!', 'praise_great_job', null, { mode: 'user', role: 'narrator' });
          }
        } else {
          vm.kind = 'hint';
          vm.msg = `Not quite — think carefully of the 3rd form of "${vm.selV1}".`;
          speakText('Not quite! Think carefully of the third form of ' + vm.selV1, 'hint_not_v3', null, { mode: 'user', role: 'narrator' });
        }
        renderCurrentScreen();
      };
      rightCol.appendChild(b);
    });

    if (vm.msg || done) {
      body.querySelector('#vmFb').innerHTML = `<div class="feedback-box ${done ? 'ok' : vm.kind}"><span>${
        done || vm.kind === 'ok' ? '✅' : '💡'
      }</span><div>${esc(done ? 'Power-Up Complete! You unlocked all 4 irregular V3 forms!' : vm.msg)}</div></div>`;
    }
  }

  // --- 9. Rich 3D Tunnel Site Lab ---
  function renderTunnelMatch(body, scr) {
    startTimer(scr.id);
    const lit = (n) => Object.values(STATE.tunnel.matched).includes(n);
    const count = Object.keys(STATE.tunnel.matched).length;
    // v2.1: two parts of three pairs, so every sentence can be shown at a readable size (≥ 24 px)
    const PER = 3;
    const rounds = Math.ceil(scr.items.length / PER);
    const firstOpen = scr.items.findIndex((it) => !STATE.tunnel.matched[it.id]);
    const round = firstOpen < 0 ? rounds - 1 : Math.floor(firstOpen / PER);
    const roundItems = scr.items.slice(round * PER, round * PER + PER);

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
        ${global.LessonKit ? global.LessonKit.slotsHtml(count, scr.items.length, 'Tunnel steps built') : ''}
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="tunnel-lab-grid">
        <div class="scene-frame">
          <img src="${esc(scr.image)}" alt="3D cut-and-cover tunnel construction site" class="scene-img" />
          <canvas id="tunAnimCanvas" class="scene-anim-canvas" width="1280" height="714" aria-hidden="true"></canvas>
          ${scr.pins
            .map(
              (p) =>
                `<span class="hotspot-pin ${lit(p.stage) ? 'lit' : ''}" style="left:${p.x}%;top:${p.y}%;pointer-events:none;opacity:${
                  lit(p.stage) ? 1 : 0.65
                };">${esc(p.label)} ${lit(p.stage) ? '✓' : ''}</span>`
            )
            .join('')}
        </div>
        <div>
          ${count < scr.items.length ? `
          <div class="tun-round">Part ${round + 1} of ${rounds}</div>
          <div class="tun-col-hdr">
            <div class="tun-col-label"><span>Beginning</span>${!STATE.tunnel.selectedLeft ? modernPointerHtml('tunHandLeft', 'down', 'guide-hand inline-hand') : ''}</div>
            <div class="tun-col-label"><span>Ending</span>${STATE.tunnel.selectedLeft ? modernPointerHtml('tunHandRight', 'down', 'guide-hand inline-hand') : ''}</div>
          </div>
          <div class="match-grid">
            <div class="match-col" id="tunLeft"></div>
            <div class="match-col" id="tunRight"></div>
          </div>` : `
          <ol class="tun-done-list">${scr.items.map((it) => `<li>${esc(it.full)}</li>`).join('')}</ol>`}
          <div id="tunFb"></div>
        </div>
      </div>
    `;

    const lCol = body.querySelector('#tunLeft');
    const rCol = body.querySelector('#tunRight');
    const rSorted = [...roundItems].sort((a, b) => a.rightId.localeCompare(b.rightId));

    if (lCol) roundItems.forEach((it) => {
      const m = Boolean(STATE.tunnel.matched[it.id]);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'match-item' + (m ? ' matched' : STATE.tunnel.selectedLeft === it.id ? ' selected' : '');
      b.textContent = m ? it.full + ' ✓' : it.left;
      b.disabled = m;
      b.onclick = () => { STATE.tunnel.selectedLeft = it.id; STATE.tunnel.msg = null; renderCurrentScreen(); };
      lCol.appendChild(b);
    });

    if (rCol) rSorted.forEach((rit) => {
      const m = Boolean(STATE.tunnel.matched[rit.id]);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'match-item' + (m ? ' matched' : '');
      b.textContent = rit.rightText;
      b.disabled = m;
      b.onclick = () => {
        const selId = STATE.tunnel.selectedLeft;
        if (!selId) {
          STATE.tunnel.kind = 'hint';
          STATE.tunnel.msg = 'First tap a numbered beginning on the left!';
          speakText('First tap a numbered beginning on the left!', 'hint_tun_ending', null, { mode: 'user', role: 'narrator' });
          renderCurrentScreen();
          return;
        }
        const leftItem = scr.items.find((x) => x.id === selId);
        const ok = leftItem.rightId === rit.rightId;
        telemetry.track({
          stage_id: scr.stage_id,
          activity_id: leftItem.id,
          objective_id: scr.objective_id,
          action_type: 'attempt_submitted',
          attempt_number: 1,
          used_hint: !ok,
          is_correct: ok,
          misconception_code: ok ? null : 'ERR_MEANING_MISMATCH',
          response_payload: { selected: rit.rightId, expected: leftItem.rightId },
          duration_ms: elapsedMs(scr.id)
        });
        if (ok) {
          STATE.tunnel.matched[leftItem.id] = leftItem.svgStage;
          STATE.tunnel.pulseStage = leftItem.svgStage;
          STATE.tunnel.pulseUntil = performance.now() + 3400;
          STATE.tunnel.selectedLeft = null;
          STATE.tunnel.kind = 'ok';
          STATE.tunnel.msg = leftItem.full;
          if (Object.keys(STATE.tunnel.matched).length === scr.items.length) {
            showPraise('Tunnel Complete!', 3, 2);
            speakText('Tunnel complete! Every construction step is ready! Tap Continue!', 'praise_great_job', null, { mode: 'user', role: 'narrator' });
          } else {
            showPraise('Nice Match!', 1, 1);
          }
        } else {
          STATE.tunnel.kind = 'hint';
          STATE.tunnel.msg = `Re-read "${leftItem.left}" — does it need a verb, a machine ("by ..."), or a place?`;
          speakText('Check the meaning! Does that sentence need a verb, a machine, or a place?', 'hint_tun_ending', null, { mode: 'user', role: 'narrator' });
        }
        renderCurrentScreen();
      };
      rCol.appendChild(b);
    });

    if (STATE.tunnel.msg && Object.keys(STATE.tunnel.matched).length < scr.items.length) {
      body.querySelector('#tunFb').innerHTML = `<div class="feedback-box ${STATE.tunnel.kind}"><span>${
        STATE.tunnel.kind === 'ok' ? '✅' : '💡'
      }</span><div class="${STATE.tunnel.kind === 'ok' ? 'fb-en' : ''}">${esc(STATE.tunnel.msg)}</div></div>`;
    }

    startTunnelLabAnimator();
  }

  // --- 10. Tile Builder, Q&A, HOTS Create, Value, Finale ---
  function renderTileBuilder(body, scr) {
    startTimer(scr.id);
    if (!STATE.tiles[scr.id]) STATE.tiles[scr.id] = { chosen: [], attempts: 0, solved: false, v3Found: false, v3Wrong: [], fb: null, kind: null };
    const ts = STATE.tiles[scr.id];
    const hasV3Step = Boolean(scr.v3Word);
    const v3Done = !hasV3Step || ts.v3Found;

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge">${esc(scr.badge)}</span>
        <span class="cue-pill">${ts.solved && hasV3Step ? (ts.v3Found ? 'Tap Continue to go on.' : 'Tap the V3 verb in your sentence.') : esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="tile-slot-guide" aria-label="Passive sentence structure guide">
        <span class="tile-slot-pill">1. Thing</span>
        <span class="tile-slot-pill">2. is / are</span>
        <span class="tile-slot-pill">3. Past Participle (V3)</span>
        <span class="tile-slot-pill">4. by + Doer</span>
      </div>
      <div class="drop-zone" id="tileDrop"></div>
      ${
        !ts.solved || !hasV3Step
          ? `<div class="tile-bank-hdr">
               <span>Word Tiles</span>
               ${!ts.solved && ts.chosen.length < scr.shuffled.length ? modernPointerHtml('tileBankHand', 'down', 'guide-hand inline-hand') : ''}
             </div>
             <div class="word-bank" id="tileBank"></div>`
          : `<div class="tile-v3-stage" id="tileV3Stage">
               <div class="tile-v3-prompt">
                 ${!ts.v3Found ? modernPointerHtml('tileV3Hand', 'right', 'guide-hand inline-hand') : ''}
                 <span>Step 2: Click the <strong>Past Participle (V3)</strong> word inside your sentence:</span>
               </div>
               <div class="tile-v3-row" id="tileV3Row"></div>
             </div>`
      }
      <div id="tileBtns" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;"></div>
      <div id="tileFb"></div>
    `;
    const dz = body.querySelector('#tileDrop');
    if (ts.chosen.length === 0) dz.innerHTML = '<span class="tile-placeholder">Tap the tiles in order…</span>';
    else {
      ts.chosen.forEach((idx, pos) => {
        const ch = document.createElement('button');
        ch.type = 'button';
        ch.className = 'word-chip placed';
        ch.textContent = scr.shuffled[idx];
        ch.disabled = ts.solved;
        ch.onclick = () => { ts.chosen.splice(pos, 1); ts.fb = null; renderCurrentScreen(); };
        dz.appendChild(ch);
      });
    }

    if (!ts.solved || !hasV3Step) {
      const bk = body.querySelector('#tileBank');
      scr.shuffled.forEach((w, idx) => {
        const ch = document.createElement('button');
        ch.type = 'button';
        ch.className = 'word-chip';
        ch.textContent = w;
        ch.disabled = ts.solved || ts.chosen.includes(idx);
        ch.onclick = () => { ts.chosen.push(idx); ts.fb = null; renderCurrentScreen(); };
        bk.appendChild(ch);
      });
    } else {
      const v3Row = body.querySelector('#tileV3Row');
      scr.target.split(' ').forEach((word) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.v3Word = word;
        const isHit = ts.v3Found && word === scr.v3Word;
        const isMiss = (ts.v3Wrong || []).includes(word);
        b.className = 'tile-v3-btn' + (isHit ? ' v3-hit' : isMiss ? ' v3-miss' : '');
        b.textContent = word;
        b.disabled = ts.v3Found;
        b.onclick = () => {
          const ok = word === scr.v3Word;
          telemetry.track({
            stage_id: scr.stage_id,
            activity_id: scr.id + '_v3',
            objective_id: scr.objective_id,
            action_type: 'attempt_submitted',
            attempt_number: (ts.v3Wrong || []).length + 1,
            used_hint: !ok,
            is_correct: ok,
            misconception_code: ok ? null : 'ERR_IDENTIFY_V3',
            response_payload: { clicked: word, expected_v3: scr.v3Word },
            duration_ms: elapsedMs(scr.id)
          });
          if (ok) {
            ts.v3Found = true;
            ts.kind = 'ok';
            ts.fb = scr.v3Rule || `Spot on! "${word}" is the Past Participle (V3).`;
            showPraise('V3 Spotted!', 2, 1);
            speakText(ts.fb, 'praise_v3_spotted', null, { mode: 'user', role: 'narrator' });
            refreshFooterNextCue(scr);
          } else {
            if (!ts.v3Wrong) ts.v3Wrong = [];
            if (!ts.v3Wrong.includes(word)) ts.v3Wrong.push(word);
            ts.kind = 'hint';
            const lower = word.toLowerCase();
            if (lower === 'is' || lower === 'are') {
              ts.fb = `"${word}" is the helper verb be — look right after it for the Past Participle (V3)!`;
            } else if (lower === 'by' || lower === 'people') {
              ts.fb = `"${word}" belongs to "by + doer" — look right after "is" for the V3 verb!`;
            } else {
              ts.fb = `"${word}" is the Thing receiving the action — look after "is" for the Past Participle (V3)!`;
            }
            telemetry.awardMotivation({ resetStreak: true });
            speakText(ts.fb, 'hint_not_v3', null, { mode: 'user', role: 'narrator' });
          }
          renderCurrentScreen();
        };
        v3Row.appendChild(b);
      });
    }

    const btns = body.querySelector('#tileBtns');
    if (!ts.solved) {
      const chk = document.createElement('button');
      chk.type = 'button';
      chk.className = 'btn btn-primary';
      chk.textContent = 'Check sentence';
      chk.disabled = ts.chosen.length !== scr.shuffled.length;
      chk.onclick = () => {
        ts.attempts += 1;
        const built = ts.chosen.map((i) => scr.shuffled[i]).join(' ');
        const ok = built === scr.target;
        if (ok) {
          ts.solved = true;
          ts.kind = 'ok';
          if (hasV3Step) {
            ts.v3Found = false;
            ts.fb = `"${scr.target}." — Great structure! Now spot the Past Participle (V3) below.`;
            showPraise('Structure Built!', ts.attempts === 1 ? 2 : 1, 1);
            speakText('Great structure! Now find and tap the Past Participle!', 'hint_find_v3', null, { mode: 'user', role: 'narrator' });
          } else {
            ts.v3Found = true;
            ts.fb = `"${scr.target}."`;
            showPraise('Great Sentence!', ts.attempts === 1 ? 2 : 1, 1);
            speakText('Great sentence! ' + scr.target + '.', scr.audio || 'praise_great_job', null, { mode: 'user', role: 'narrator' });
          }
        } else {
          ts.kind = 'hint';
          ts.fb = scr.hint;
          telemetry.awardMotivation({ resetStreak: true });
          speakText(scr.hint || 'Check the word order: Thing, is or are, Past Participle, then by people!', 'hint_word_order', null, { mode: 'user', role: 'narrator' });
        }
        telemetry.track({
          stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id,
          action_type: 'attempt_submitted', attempt_number: ts.attempts, used_hint: !ok || ts.attempts > 1,
          is_correct: ok, misconception_code: ok ? null : 'ERR_WORD_ORDER',
          response_payload: { built, expected: scr.target }, duration_ms: elapsedMs(scr.id)
        });
        renderCurrentScreen();
      };
      const clr = document.createElement('button');
      clr.type = 'button'; clr.className = 'btn btn-secondary'; clr.textContent = 'Clear';
      clr.onclick = () => { ts.chosen = []; ts.fb = null; renderCurrentScreen(); };
      if (ts.chosen.length === scr.shuffled.length) {
        btns.insertAdjacentHTML('beforeend', modernPointerHtml('tileCheckHand', 'right', 'guide-hand inline-hand'));
      }
      btns.appendChild(chk); btns.appendChild(clr);
    } else {
      const lb = document.createElement('button');
      lb.type = 'button'; lb.className = 'audio-btn'; lb.innerHTML = v3Done ? '🔊 Listen Sentence' : '🔊 Hear Sentence';
      lb.onclick = () => speakText(scr.target + '.', scr.audio, lb);
      btns.appendChild(lb);
    }
    if (ts.fb) {
      body.querySelector('#tileFb').innerHTML = `<div class="feedback-box ${ts.kind}"><span>${ts.kind === 'ok' ? '✅' : '💡'}</span><div>${esc(ts.fb)}</div></div>`;
    }
  }

  function renderQaWorkshop(body, scr) {
    startTimer(scr.id);
    if (!STATE.qa[scr.id]) STATE.qa[scr.id] = { qAttempts: 0, qWrong: [], qSolved: false, aAttempts: 0, aWrong: [], aSolved: false, fb: null, kind: null };
    const qs = STATE.qa[scr.id];
    const qText = scr.questionOptions.find((x) => x.isCorrect).text;

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge">${esc(scr.badge)}</span>
        <span class="cue-pill">${qs.aSolved ? 'Tap each bubble to hear the dialogue.' : qs.qSolved ? 'Choose the answer that matches the question.' : esc(scr.cue)}</span>
      </div>
      <div class="q-clue-box"><span class="q-clue-label">Clue</span> <span class="q-clue">${esc(scr.clue)}</span></div>
      <div id="qaBody"></div>
    `;
    const qBody = body.querySelector('#qaBody');
    if (!qs.qSolved) {
      if (Array.isArray(scr.questionTiles) && Array.isArray(scr.questionTarget)) {
        if (!Array.isArray(qs.built)) qs.built = [];
        qBody.innerHTML = `
          <div class="qa-build-tray" id="qaTray">
            ${qs.built.length
              ? qs.built.map((tok, i) => `<button type="button" class="word-chip qa-tray-chip" data-rm="${i}">${esc(tok)}</button>`).join('')
              : '<span class="qa-tray-placeholder">Tap the tiles below in order to build the question…</span>'}
          </div>
          <div class="word-bank" id="qaTileBank"></div>
          <div class="qa-build-actions">
            <button type="button" class="btn btn-secondary" id="qaClearBtn" ${qs.built.length ? '' : 'disabled'}>Clear</button>
            <button type="button" class="btn btn-primary" id="qaCheckBtn" ${qs.built.length ? '' : 'disabled'}>Check question</button>
          </div>
        `;
        const bank = qBody.querySelector('#qaTileBank');
        scr.questionTiles.forEach((tok) => {
          const used = qs.built.includes(tok);
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'word-chip' + (used ? ' is-used' : '');
          b.textContent = tok;
          b.disabled = used;
          b.onclick = () => {
            qs.built.push(tok);
            qs.fb = null;
            renderCurrentScreen();
          };
          bank.appendChild(b);
        });
        qBody.querySelectorAll('.qa-tray-chip').forEach((btn) => {
          btn.onclick = () => {
            qs.built.splice(Number(btn.dataset.rm), 1);
            qs.fb = null;
            renderCurrentScreen();
          };
        });
        qBody.querySelector('#qaClearBtn').onclick = () => { qs.built = []; qs.fb = null; renderCurrentScreen(); };
        qBody.querySelector('#qaCheckBtn').onclick = () => {
          qs.qAttempts += 1;
          const ok = qs.built.length === scr.questionTarget.length && qs.built.every((t, i) => t === scr.questionTarget[i]);
          let misc = null, hintMsg = null, hintAudio = 'hint_question_order';
          if (ok) {
            qs.qSolved = true; qs.kind = 'ok'; qs.fb = 'Great question! Now pick the matching answer phrase.';
            speakText('Nice question! Now pick the matching answer phrase below!', 'praise_great_job', null, { mode: 'user', role: 'narrator' });
          } else {
            const trapKey = scr.questionTraps && Object.keys(scr.questionTraps).find((k) => qs.built.includes(k));
            if (trapKey) {
              const tr = scr.questionTraps[trapKey];
              misc = tr.misconception; hintMsg = tr.hint; hintAudio = tr.hintAudio || 'hint_check_be_v3';
            } else if (scr.questionTarget.includes('for?') && !qs.built.includes('for?')) {
              misc = 'ERR_MISSING_PREPOSITION_BY_FOR';
              hintMsg = 'Keep "for?" at the end — "used for" asks about the purpose of a crane.';
            } else {
              misc = 'ERR_Q_AUX_ORDER';
              hintMsg = 'Follow the question order: Question word + is / are + thing + third form?';
            }
            qs.kind = 'hint'; qs.fb = hintMsg;
            telemetry.awardMotivation({ resetStreak: true });
            speakText(hintMsg, hintAudio, null, { mode: 'user', role: 'narrator' });
          }
          telemetry.track({
            stage_id: scr.stage_id, activity_id: scr.id + '_q', objective_id: scr.objective_id,
            action_type: 'attempt_submitted', attempt_number: qs.qAttempts, used_hint: !ok || qs.qAttempts > 1,
            is_correct: ok, misconception_code: ok ? null : misc,
            response_payload: { built: qs.built.join(' ') }, duration_ms: elapsedMs(scr.id)
          });
          renderCurrentScreen();
        };
      } else {
        qBody.innerHTML = `<div class="options-col" id="qaOpts"></div>`;
        const col = qBody.querySelector('#qaOpts');
        orderedOptions(scr.id + ':q', scr.questionOptions, scr).forEach((opt) => {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'opt-btn' + (qs.qWrong.includes(opt.text) ? ' wrong' : '');
          b.textContent = opt.text; b.disabled = qs.qWrong.includes(opt.text);
          b.onclick = () => {
            qs.qAttempts += 1;
            if (opt.isCorrect) {
              qs.qSolved = true; qs.kind = 'ok'; qs.fb = 'Great question! Now pick the matching answer phrase.';
              speakText('Nice question! Now pick the matching answer phrase below!', 'praise_great_job', null, { mode: 'user', role: 'narrator' });
            } else {
              qs.qWrong.push(opt.text); qs.kind = 'hint'; qs.fb = opt.hint; telemetry.awardMotivation({ resetStreak: true });
              const qaHintAudio = opt.hintAudio || (opt.misconception === 'ERR_Q_AUX_ORDER' ? 'hint_question_order' : 'hint_check_be_v3');
              speakText(opt.hint || 'Check the word order and helper verb!', qaHintAudio, null, { mode: 'user', role: 'narrator' });
            }
            telemetry.track({
              stage_id: scr.stage_id, activity_id: scr.id + '_q', objective_id: scr.objective_id,
              action_type: 'attempt_submitted', attempt_number: qs.qAttempts, used_hint: !opt.isCorrect || qs.qAttempts > 1,
              is_correct: opt.isCorrect, misconception_code: opt.isCorrect ? null : opt.misconception,
              response_payload: { selected: opt.text }, duration_ms: elapsedMs(scr.id)
            });
            renderCurrentScreen();
          };
          col.appendChild(b);
        });
      }
    } else if (!qs.aSolved) {
      qBody.innerHTML = `<p class="q-prompt-lg">${esc(qText)}</p><div class="word-bank" id="qaBox"></div>`;
      const box = qBody.querySelector('#qaBox');
      scr.answerBox.forEach((ph) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'word-chip' + (qs.aWrong.includes(ph) ? ' wrong' : '');
        b.textContent = ph; b.disabled = qs.aWrong.includes(ph);
        b.onclick = () => {
          qs.aAttempts += 1;
          const ok = ph === scr.correctPhrase;
          if (ok) {
            qs.aSolved = true; qs.kind = 'ok'; qs.fb = `Dialogue complete: "${scr.fullAnswer}"`; showPraise('Dialogue Mastered!', 2, 1);
            speakText('Dialogue complete! Tap any bubble to replay, or tap Continue!', 'praise_great_job', null, { mode: 'user', role: 'narrator' });
          } else {
            const aHint = (scr.answerHints && scr.answerHints[ph]) || `Look at the question "${qText}" — "${ph}" doesn't answer it.`;
            qs.aWrong.push(ph); qs.kind = 'hint'; qs.fb = aHint; telemetry.awardMotivation({ resetStreak: true });
            if (global.GuideSpark) { global.GuideSpark.say({ form: 'encourage', clipId: 'hint_qa_answer' }); global.GuideSpark.done(); }
          }
          telemetry.track({
            stage_id: scr.stage_id, activity_id: scr.id + '_a', objective_id: scr.objective_id,
            action_type: 'attempt_submitted', attempt_number: qs.aAttempts, used_hint: !ok || qs.aAttempts > 1,
            is_correct: ok, misconception_code: ok ? null : 'ERR_Q_WORD_CHOICE',
            response_payload: { selected: ph, expected: scr.correctPhrase }, duration_ms: elapsedMs(scr.id)
          });
          renderCurrentScreen();
        };
        box.appendChild(b);
      });
    } else {
      qBody.innerHTML = `
        <div class="situation-split" style="grid-template-columns:1fr 1fr;">
          <div class="speech-card" id="qaPlayQ"><strong>🗣️ Question • 🔊</strong><p>${esc(qText)}</p></div>
          <div class="speech-card" id="qaPlayA"><strong>💬 Answer • 🔊</strong><p>${esc(scr.fullAnswer)}</p></div>
        </div>
      `;
      qBody.querySelector('#qaPlayQ').onclick = (e) => speakText(qText, scr.questionAudio, e.currentTarget);
      qBody.querySelector('#qaPlayA').onclick = (e) => speakText(scr.fullAnswer, scr.answerAudio, e.currentTarget);
    }
    if (qs.fb) {
      const fb = document.createElement('div');
      fb.className = 'feedback-box ' + qs.kind;
      fb.innerHTML = `<span>${qs.kind === 'ok' ? '✅' : '💡'}</span><div>${esc(qs.fb)}</div>`;
      qBody.appendChild(fb);
    }
  }

  function renderAdaptiveChallenge(body, scr) {
    startTimer(scr.id);
    if (!STATE.challenge[scr.id]) {
      STATE.challenge[scr.id] = { idx: 0, solved: {}, wrong: {}, msg: null, kind: null };
    }
    const ch = STATE.challenge[scr.id];
    const tasks = scr.tasks || [];
    const cur = tasks[ch.idx] || tasks[0];
    const doneCount = Object.keys(ch.solved).length;

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-challenge">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)} (${Math.min(ch.idx + 1, tasks.length)}/${tasks.length})</h2>
      <div class="context-banner" style="border-left-color:var(--purple);background:var(--purple-soft);">
        🌟 Unlocked by your great work! Solve both editor puzzles to continue.
      </div>
      <p class="q-prompt-lg">${esc(cur.prompt)}</p>
      <div class="options-col" id="chOpts"></div>
      <div id="chFb"></div>
    `;

    const optsEl = body.querySelector('#chOpts');
    orderedOptions(scr.id + ':' + cur.id, cur.options, cur).forEach((opt) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt-btn';
      const wasWrong = (ch.wrong[cur.id] || []).includes(opt.text);
      if (ch.solved[cur.id] && opt.isCorrect) b.classList.add('correct');
      else if (wasWrong) b.classList.add('wrong');
      b.disabled = Boolean(ch.solved[cur.id]) || wasWrong;
      b.textContent = opt.text;
      b.onclick = () => {
        if (ch.solved[cur.id]) return;
        telemetry.track({
          stage_id: scr.stage_id,
          activity_id: cur.id,
          objective_id: scr.objective_id,
          action_type: 'attempt_submitted',
          attempt_number: (ch.wrong[cur.id] || []).length + 1,
          used_hint: !opt.isCorrect,
          is_correct: Boolean(opt.isCorrect),
          misconception_code: opt.isCorrect ? null : 'ERR_CHALLENGE_STRETCH',
          response_payload: { selected: opt.text },
          duration_ms: elapsedMs(scr.id)
        });
        if (opt.isCorrect) {
          ch.solved[cur.id] = true;
          ch.kind = 'ok';
          ch.msg = opt.feedback;
          showPraise('Gold Editor!', 3, 2);
          speakText(opt.feedback, 'praise_great_job', null, { mode: 'user', role: 'narrator' });
          if (ch.idx < tasks.length - 1) {
            machineTimers.push(setTimeout(() => { ch.idx += 1; ch.msg = null; renderCurrentScreen(); }, 750));
          }
        } else {
          if (!ch.wrong[cur.id]) ch.wrong[cur.id] = [];
          ch.wrong[cur.id].push(opt.text);
          ch.kind = 'hint';
          ch.msg = opt.hint;
          speakText(opt.hint, 'hint_check_be_v3', null, { mode: 'user', role: 'narrator' });
        }
        renderCurrentScreen();
      };
      optsEl.appendChild(b);
    });

    if (ch.msg) {
      body.querySelector('#chFb').innerHTML = `<div class="feedback-box ${esc(ch.kind || 'hint')}"><span>${ch.kind === 'ok' ? '🌟' : '💡'}</span><div>${esc(ch.msg)}</div></div>`;
    } else if (doneCount === tasks.length) {
      body.querySelector('#chFb').innerHTML = `<div class="feedback-box ok"><span>🏆</span><div>Stretch Challenge Complete! Continue →</div></div>`;
    }
  }

  function renderCreateSentence(body, scr) {
    startTimer(scr.id);
    const cs = STATE.create;
    const missions = scr.missions || [];
    const m = missions[cs.missionIdx] || missions[0];
    if (!cs.stepData[m.id]) {
      cs.stepData[m.id] = { recv: null, be: null, v3: null, agent: null, wrong: {} };
    }
    const sd = cs.stepData[m.id];
    const perfTier = getPerformanceTier();
    const isSolved = Boolean(cs.solvedMissions[m.id]);

    // v2.1: one step at a time, so every choice can be large (≥ 24 px)
    const STEP_TITLES = ['Which thing comes first?', 'is or are?', 'Which verb form (V3)?', 'Keep "by …" or leave it out?'];
    const stepNow = !sd.recv ? 0 : !sd.be ? 1 : !sd.v3 ? 2 : !sd.agent ? 3 : 4;
    const previewRecv = sd.recv || '___';
    const previewBe = sd.be || '___';
    const previewV3 = sd.v3 || '___';
    const previewEnd = sd.agent ? sd.agent.shortEnding : '___';

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-challenge">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="hots-studio-wrap">
        <div class="create-cards" id="crMissionTabs"></div>
        ${
          perfTier === 'support'
            ? `<div class="hots-scaffold-strip">💡 Adaptive Scaffold: Build <strong>Receiver + is/are + V3</strong> first, then decide whether naming <strong>"by..."</strong> helps the reader!</div>`
            : ''
        }
        <div class="hots-active-card">
          <div class="hots-active-line">
            <span class="hots-active-tag">Active</span>
            <strong class="hots-active-en">${esc(m.activeSentence)}</strong>
          </div>
          <button type="button" class="audio-btn" id="crHearInstrBtn">🔊 Instructions</button>
        </div>

        <div class="create-preview">
          <div class="create-preview-en">
            <span class="hl-obj">${esc(previewRecv)}</span>
            <span class="hl-be" style="margin:0 4px;">${esc(previewBe)}</span>
            <span class="hl-v3">${esc(previewV3)}</span>
            <span class="hl-agent" style="margin-left:4px;">${esc(previewEnd)}</span>
          </div>
          ${isSolved ? `<button type="button" class="audio-btn" id="crSpeakBuiltBtn">🔊 Read Sentence</button>` : ''}
        </div>

        ${stepNow < 4 ? `
        <div class="hots-step-box hots-step-now" id="hotsStep${stepNow + 1}">
          <div class="hots-step-title"><span class="hots-step-no">Step ${stepNow + 1} of 4</span> ${esc(STEP_TITLES[stepNow])}</div>
          <div class="hots-choices-row" id="hotsChoices${stepNow + 1}"></div>
        </div>` : ''}
        <div id="crFb"></div>
      </div>
    `;

    body.querySelector('#crHearInstrBtn').onclick = (e) => speakText(scr.guideIntro, scr.audio || 'hots_create_instr', e.currentTarget, { mode: 'user', role: 'narrator' });
    const speakBuilt = body.querySelector('#crSpeakBuiltBtn');
    if (speakBuilt) speakBuilt.onclick = (e) => speakText(m.full, 'praise_great_job', e.currentTarget);

    const tabs = body.querySelector('#crMissionTabs');
    missions.forEach((mi, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt-btn' + (idx === cs.missionIdx ? ' correct' : '');
      b.textContent = mi.label + (cs.solvedMissions[mi.id] ? ' ✓' : '');
      b.onclick = () => { cs.missionIdx = idx; cs.msg = null; renderCurrentScreen(); };
      tabs.appendChild(b);
    });

    function mountChoices(hostId, stepKey, choices, misconception, onSuccess) {
      const host = body.querySelector(hostId);
      if (!host) return;
      const doneVal = sd[stepKey];
      const wrongList = sd.wrong[stepKey] || [];
      choices.forEach((ch) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'hots-chip-btn';
        if (doneVal && ch.isCorrect) b.classList.add('chosen-ok');
        else if (wrongList.includes(ch.text)) b.classList.add('chosen-wrong');
        b.textContent = stepKey === 'agent' && ch.shortEnding ? ch.shortEnding : ch.text;
        b.disabled = Boolean(doneVal);
        b.onclick = () => {
          telemetry.track({
            stage_id: scr.stage_id,
            activity_id: `${m.id}_${stepKey}`,
            objective_id: scr.objective_id,
            action_type: 'attempt_submitted',
            attempt_number: wrongList.length + 1,
            used_hint: !ch.isCorrect,
            is_correct: Boolean(ch.isCorrect),
            misconception_code: ch.isCorrect ? null : misconception,
            response_payload: { choice: ch.text },
            duration_ms: elapsedMs(scr.id)
          });
          if (ch.isCorrect) {
            sd[stepKey] = stepKey === 'agent' ? ch : ch.text;
            cs.kind = 'ok';
            cs.msg = onSuccess(ch);
            renderCurrentScreen();
          } else {
            if (!sd.wrong[stepKey]) sd.wrong[stepKey] = [];
            if (!sd.wrong[stepKey].includes(ch.text)) sd.wrong[stepKey].push(ch.text);
            cs.kind = 'hint';
            cs.msg = ch.hint || 'Check the grammar clue and try again!';
            const audioMap = { recv: 'hint_passive_focus', be: 'hint_uncountable', v3: 'hint_check_be_v3', agent: 'hint_passive_focus' };
            speakText(cs.msg, audioMap[stepKey] || 'hint_check_be_v3', null, { mode: 'user', role: 'narrator' });
            renderCurrentScreen();
          }
        };
        host.appendChild(b);
      });
    }

    mountChoices('#hotsChoices1', 'recv', m.receiverChoices, 'ERR_PASSIVE_FOCUS_MISCONCEPTION', () => 'Nice! The receiver moves to position #1!');
    mountChoices('#hotsChoices2', 'be', m.beChoices, 'ERR_SINGULAR_ARE_INSTEAD_OF_IS', () => 'Exact helper verb selected!');
    mountChoices('#hotsChoices3', 'v3', m.v3Choices, 'ERR_V2_INSTEAD_OF_V3', () => 'Spot on! True Past Participle (V3) selected!');
    mountChoices('#hotsChoices4', 'agent', m.agentChoices, 'ERR_AGENT_CHOICE', (ch) => {
      cs.solvedMissions[m.id] = true;
      showPraise('Master Writer!', 3, 2);
      speakText(ch.reason, 'praise_great_job', null, { mode: 'user', role: 'narrator' });
      return `🎉 "${m.full}" — ${ch.reason}`;
    });

    if (cs.msg) {
      body.querySelector('#crFb').innerHTML = `<div class="feedback-box ${esc(cs.kind || 'hint')}"><span>${cs.kind === 'ok' ? '🌟' : '💡'}</span><div>${esc(cs.msg)}</div></div>`;
    }
  }

  function renderValueScreen(body, scr) {
    startTimer(scr.id);
    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="sign-split">
        <div class="scene-frame">
          <img src="${esc(scr.image)}" alt="Engineers checking bridge cables safely" class="scene-img" />
        </div>
        <div>
          <div class="context-banner" style="border-left-color:var(--amber);background:#fffaf0;">
            ${scr.sign ? `<div class="value-sign">🪧 ${esc(scr.sign)}</div>` : ''}
            <p style="margin:0 0 8px;">${esc(scr.scenario)}</p>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span class="hl-obj">"${esc(scr.quote)}"</span>
              <button type="button" class="audio-btn" id="vQuoteBtn">🔊 Listen</button>
            </div>
          </div>
          <div class="options-col" id="valChoices"></div>
          <div id="valFb"></div>
        </div>
      </div>
    `;
    body.querySelector('#vQuoteBtn').onclick = (e) => speakText(scr.quote, scr.quoteAudio, e.currentTarget);

    const vc = body.querySelector('#valChoices');
    scr.choices.forEach((ch) => {
      const sel = STATE.value.choiceId === ch.id;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt-btn' + (sel ? ' correct' : '');
      b.textContent = ch.title;
      b.onclick = () => {
        STATE.value.choiceId = ch.id;
        showPraise('Heart of an Engineer!', 2, 2);
        speakText('Wonderful choice! ' + ch.response, 'praise_great_job', null, { mode: 'user', role: 'narrator' });
        telemetry.track({
          stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id, objective_type: 'affective',
          action_type: 'affective_reflection_submitted', is_correct: true,
          response_payload: { choice_id: ch.id, tag: ch.tag }, duration_ms: elapsedMs(scr.id)
        });
        renderCurrentScreen();
      };
      vc.appendChild(b);
    });

    if (STATE.value.choiceId) {
      const picked = scr.choices.find((x) => x.id === STATE.value.choiceId);
      body.querySelector('#valFb').innerHTML = `<div class="feedback-box ok"><span>🏅</span><div><strong>${esc(picked.tag)}:</strong> ${esc(picked.response)}</div></div>`;
    }
  }

  function startFinaleCelebration() {
    stopFinaleCelebration();

    const cvs = document.createElement('canvas');
    cvs.id = 'finaleCelebrateCanvas';
    cvs.className = 'finale-celebrate-canvas';
    cvs.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cvs);

    const vid = document.createElement('video');
    vid.id = 'finaleSparkSrcVid';
    vid.className = 'finale-spark-src';
    vid.src = 'assets/video/star_burst.mp4';
    vid.autoplay = true;
    vid.muted = true;
    vid.loop = true;
    vid.playsInline = true;
    vid.preload = 'auto';
    vid.setAttribute('aria-hidden', 'true');
    document.body.appendChild(vid);
    vid.play().catch(() => {});

    const offCvs = document.createElement('canvas');
    const offW = 480;
    const offH = 270;
    offCvs.width = offW;
    offCvs.height = offH;
    const offCtx = offCvs.getContext('2d', { willReadFrequently: true });
    let videoTainted = false;

    const sparkPalette = ['#f2dc00', '#ffb81c', '#ffe66d', '#38bdf8', '#c81e3d', '#138a5b'];
    const particles = Array.from({ length: 42 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 37) % 100) / 100,
      vy: 0.0012 + (i % 5) * 0.00045,
      vx: ((i % 7) - 3) * 0.00035,
      size: 5 + (i % 6) * 2.2,
      phase: i * 0.55,
      color: sparkPalette[i % sparkPalette.length]
    }));

    const drawFourPointStar = (ctx, x, y, r, rot, color, alpha) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = color;
      ctx.beginPath();
      const inner = r * 0.32;
      for (let i = 0; i < 8; i += 1) {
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
      if (!document.getElementById('finaleCelebrateCanvas')) {
        celebrateRafId = null;
        return;
      }
      const w = Math.max(320, window.innerWidth || 1280);
      const h = Math.max(240, window.innerHeight || 800);
      if (cvs.width !== w || cvs.height !== h) {
        cvs.width = w;
        cvs.height = h;
      }
      const ctx = cvs.getContext('2d');
      ctx.clearRect(0, 0, w, h);

      let drewKeyedVideo = false;
      if (!videoTainted && vid.readyState >= 2 && vid.videoWidth > 0) {
        try {
          offCtx.drawImage(vid, 0, 0, offW, offH);
          const frame = offCtx.getImageData(0, 0, offW, offH);
          const data = frame.data;
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const maxC = r > g ? (r > b ? r : b) : (g > b ? g : b);
            const lum = r * 0.299 + g * 0.587 + b * 0.114;
            if (maxC < 105 || lum < 92) {
              data[i + 3] = 0;
            } else {
              const px = (i >> 2) % offW;
              const py = Math.floor((i >> 2) / offW);
              const dx = (px / offW - 0.5) * 2;
              const dy = (py / offH - 0.5) * 2;
              const centerDist = Math.min(1, Math.hypot(dx, dy));
              const edgeBoost = 0.28 + 0.72 * centerDist;
              const rawAlpha = Math.min(220, Math.round((lum - 90) * 1.45));
              data[i] = Math.min(255, Math.max(240, r));
              data[i + 1] = Math.min(255, Math.max(200, g));
              data[i + 2] = Math.min(255, Math.max(80, b));
              data[i + 3] = Math.round(rawAlpha * edgeBoost);
            }
          }
          offCtx.putImageData(frame, 0, 0);
          ctx.drawImage(offCvs, 0, 0, w, h);
          drewKeyedVideo = true;
        } catch (err) {
          videoTainted = true;
        }
      }

      const tSec = now * 0.001;
      particles.forEach((p, idx) => {
        p.x = (p.x + p.vx + 1) % 1;
        p.y = (p.y - p.vy + 1) % 1;
        const pulse = 0.45 + 0.55 * Math.sin(tSec * 2.4 + p.phase);
        const alpha = (drewKeyedVideo ? 0.38 : 0.72) * (0.45 + 0.55 * pulse);
        drawFourPointStar(ctx, p.x * w, p.y * h, p.size * (0.8 + 0.35 * pulse), tSec * 0.7 + idx, p.color, alpha);
      });

      celebrateRafId = requestAnimationFrame(tick);
    };
    celebrateRafId = requestAnimationFrame(tick);
  }

  function computeInitialMasteryScore() {
    return MASTERY_IDS.filter((id) => STATE.mcq[id] && STATE.mcq[id].solved).length;
  }

  function renderMasteryGate(body, scr) {
    startTimer(scr.id);
    const ms = STATE.mastery;
    const threshold = MASTERY_IDS.length; // every final-check item, so every objective is shown

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-mastery">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="mastery-gate-card">
        <p style="font-weight:700;color:var(--navy);margin:0 0 14px;">
          You answered all the mastery questions! Press the button below to see your next step.
        </p>
        ${
          !ms.checked
            ? `<button type="button" class="btn btn-accent" id="checkMasteryBtn" style="font-size:1.08rem;padding:12px 24px;">🎯 Check my mastery</button>`
            : ms.passedInitial
              ? `<div class="feedback-box ok" style="justify-content:center;font-size:1rem;">
                   <span>🏆</span>
                   <div><strong>Mastered!</strong> Fantastic work! Click Continue to celebrate.</div>
                 </div>`
              : `<div class="feedback-box hint" style="justify-content:center;font-size:0.98rem;">
                   <span>💛</span>
                   <div><strong>Almost there!</strong> Let's review a short video and 4 easy steps together, then try one more check.</div>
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
          ms.missedObjectives = [];
          telemetry.setFinalMasteryResult({
            status: 'mastered_first_try',
            initial_score: s,
            initial_total: MASTERY_IDS.length,
            missed_objectives: [],
            remedial_completed: false,
            recheck_passed: null
          });
          showPraise('Mastery Verified!', 3, 2);
          speakText('Fantastic work! You have mastered the Present Simple Passive!', scr.passAudio || 'mast_pass_praise', null, { mode: 'user', role: 'narrator' });
        } else {
          // Route to remedial guide + second check (only the objectives that were missed)
          ms.missedObjectives = missedMasteryObjectives();
          STATE.recheck = null;
          telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, action_type: 'mastery_gap_found', response_payload: { initial_score: s, initial_total: MASTERY_IDS.length, missed_objectives: ms.missedObjectives } });
          const gateIdx = STATE.queue.indexOf('scr_mastery_gate');
          if (gateIdx >= 0 && !STATE.queue.includes('scr_mastery_remedial')) {
            STATE.queue.splice(gateIdx + 1, 0, 'scr_mastery_remedial', 'scr_mastery_recheck');
          }
          speakText('Let us review the simple steps together, then try a quick second check!', 'hint_check_be_v3', null, { mode: 'user', role: 'narrator' });
        }
        renderCurrentScreen();
      };
    }
  }

  function renderMasteryRemedial(body, scr) {
    startTimer(scr.id);
    const ms = STATE.mastery;
    // v1.5: highlight only the steps behind the objectives the learner missed
    const missed = ms.missedObjectives || [];
    const remedialFocus = [];
    if (missed.includes('EW5.U3.GRAM.O3')) remedialFocus.push(1, 4);
    if (missed.includes('EW5.U3.GRAM.O1')) remedialFocus.push(2);
    if (missed.includes('EW5.U3.GRAM.O2')) remedialFocus.push(3);
    if (!remedialFocus.length && !missed.includes('EW5.U3.GRAM.O4')) remedialFocus.push(1, 2, 3, 4);
    const qTip = missed.includes('EW5.U3.GRAM.O4')
      ? `<div class="remedial-step-item active-step focus-step" data-rstep="5">
           <span class="m-block m-be rs-tag">Questions</span>
           <strong class="rs-title">Question word + is / are + thing + V3 ?</strong>
           <div class="rs-detail">Where is bread baked? &bull; Who are bridges designed by?</div>
         </div>`
      : '';
    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-remedial">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="remedial-split">
        <div>
          <div class="machine-media-frame" style="min-height:210px;">
            <video id="remedialGuideVid" class="machine-media-el" src="${esc(scr.videoSrc)}" autoplay loop muted playsinline controls></video>
            <span class="machine-media-tag">Step-by-Step Passive Machine</span>
          </div>
          <div style="margin-top:8px;text-align:center;">
            <button type="button" class="audio-btn" id="remedialHearGuideBtn">🔊 Hear 4-Step Coaching</button>
          </div>
        </div>
        <div class="remedial-steps-list">
          ${(scr.steps || []).map((st) => `
            <div class="remedial-step-item ${remedialFocus.includes(st.num) ? 'active-step focus-step' : 'calm-step'}" data-rstep="${st.num}">
              <span class="m-block ${esc(st.cls)} rs-tag">Step ${st.num}</span>
              <strong class="rs-title">${esc(st.title)}</strong>
              <div class="rs-detail">${esc(st.detail)}</div>
            </div>
          `).join('')}
          ${qTip}
          <button type="button" class="btn btn-primary" id="remedialReadyBtn" style="margin-top:4px;">
            ${ms.remedialReviewed ? '✓ Ready' : '✓ I\'m ready'}
          </button>
        </div>
      </div>
    `;

    body.querySelector('#remedialHearGuideBtn').onclick = (e) => {
      ms.remedialReviewed = true;
      speakText(scr.guideIntro, scr.audio || 'formula_arrange_demo', e.currentTarget, { mode: 'user', role: 'narrator' });
      refreshFooterNextCue(scr);
    };
    body.querySelectorAll('.remedial-step-item').forEach((el) => {
      el.onclick = () => {
        ms.remedialReviewed = true;
        refreshFooterNextCue(scr);
      };
    });
    body.querySelector('#remedialReadyBtn').onclick = () => {
      ms.remedialReviewed = true;
      renderCurrentScreen();
    };
  }

  // =====================================================================
  // v1.5 — Production, fluency, question discovery, factory, missions,
  //        and a final check that covers every objective (PEDAGOGY A3–A6, B1)
  // =====================================================================

  const OBJ_SHORT = {
    'EW5.U3.GRAM.O1': 'is / are',
    'EW5.U3.GRAM.O2': 'the third form (V3)',
    'EW5.U3.GRAM.O3': 'building the sentence in order',
    'EW5.U3.GRAM.O4': 'passive questions'
  };

  function normWord(v) {
    return String(v || '').trim().toLowerCase().replace(/[^a-z]/g, '');
  }

  // --- Typed-V3 evaluation with misconception codes ---
  function evaluateTyped(item, raw) {
    const v = normWord(raw);
    const base = normWord(item.base);
    const ans = normWord(item.answer);
    const v2 = normWord(item.v2);
    if (!v) return { ok: false, code: 'ERR_EMPTY', hint: 'Type one word in the box.' };
    if (v === ans) return { ok: true };
    if (v === base) return { ok: false, code: 'ERR_V1_INSTEAD_OF_V3', hint: `"${item.base}" is the base form (V1). Passive needs the third form: ${item.base} → ${item.v2} → ___ ?` };
    if (v2 && v === v2 && v2 !== ans) return { ok: false, code: 'ERR_V2_INSTEAD_OF_V3', hint: `"${item.v2}" is the past form (V2). We need the third form (V3).` };
    if (/ing$/.test(v)) return { ok: false, code: 'ERR_ING_FORM', hint: 'Passive never uses -ing. Use the third form (V3).' };
    if (v === base + 'ed' || v === base + 'd' || v === base.replace(/y$/, 'ied')) {
      return { ok: false, code: 'ERR_REGULARIZED_V3', hint: `"${item.base}" is irregular — no -ed. Think: ${item.base} → ${item.v2} → ___ ?` };
    }
    return { ok: false, code: 'ERR_V3_SPELLING', hint: `Check the spelling. Say it: ${item.base} → ${item.v2} → ___ ?` };
  }

  // --- Built-sentence evaluation with misconception codes ---
  function evaluateBuilt(item, chosen) {
    const target = item.target;
    const traps = item.traps || {};
    const trap = chosen.find((t) => traps[t]);
    if (trap) {
      const code = traps[trap];
      const hint = code === 'ERR_V1_INSTEAD_OF_V3'
        ? `"${trap}" is V1. Passive needs the third form (V3).`
        : code === 'ERR_SINGULAR_ARE_INSTEAD_OF_IS'
          ? `"${target[0]}" is one thing → use "is", not "are".`
          : code === 'ERR_PLURAL_IS_INSTEAD_OF_ARE'
            ? `"${target[0]}" is more than one → use "are".`
            : 'One of these tiles does not belong in the sentence.';
      return { ok: false, code, hint };
    }
    if (chosen.length < target.length) return { ok: false, code: 'ERR_INCOMPLETE', hint: 'The sentence is not finished yet — add the missing words.' };
    if (chosen.join(' ') === target.join(' ')) return { ok: true };
    return { ok: false, code: 'ERR_WORD_ORDER', hint: 'Check the order: the thing first, then is / are, then the V3, then the rest.' };
  }

  // --- One item widget used by practice, final check and second check ---
  // kinds: 'type' (type the V3), 'build' (tap tiles in order, with trap tiles), 'choose' (options)
  function mountItem(host, item, st, opts) {
    const mastery = Boolean(opts.mastery);
    const maxAttempts = opts.maxAttempts || (mastery ? 1 : 3);
    const wrap = document.createElement('div');
    wrap.className = 'item-widget item-' + item.kind;
    host.appendChild(wrap);

    const finishAttempt = (res, payload) => {
      st.attempts += 1;
      if (res.ok) {
        st.solved = true;
        st.locked = true;
        st.kind = 'ok';
        st.fb = mastery ? 'Answer saved ✓' : (opts.praise || 'Great job! ') + (item.full ? `"${item.full}"` : '');
      } else if (mastery || st.attempts >= maxAttempts) {
        st.locked = true;
        st.kind = mastery ? 'neutral' : 'err';
        st.fb = mastery ? `Answer saved. The correct sentence is: "${item.full}"` : `${res.hint} Target: "${item.full}".`;
      } else {
        st.kind = 'hint';
        st.fb = res.hint;
      }
      opts.onAttempt(res, payload);
    };

    if (item.kind === 'type') {
      const showLetter = !mastery && !st.solved && st.attempts >= 2;
      wrap.innerHTML = `
        <div class="type-line">
          <span class="type-before">${esc(item.before)}</span>
          <input type="text" class="type-input ${st.locked ? (st.solved ? 'is-ok' : 'is-err') : ''}" id="typeInput"
                 autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="14"
                 aria-label="Type the third form of ${esc(item.base)}" value="${esc(st.typed || '')}" ${st.locked ? 'disabled' : ''} />
          <span class="type-after">${esc(item.after)}</span>
        </div>
        <div class="type-base-row">
          <span class="type-base-chip">${esc(item.base)}</span>
          <span class="type-base-arrow">→ V3</span>
          ${showLetter ? `<span class="type-letter-hint">Starts with: <strong>${esc(item.answer.charAt(0))}…</strong></span>` : ''}
        </div>
        ${st.locked ? '' : '<button type="button" class="btn btn-accent" id="typeCheckBtn">Check ✓</button>'}
      `;
      const input = wrap.querySelector('#typeInput');
      const btn = wrap.querySelector('#typeCheckBtn');
      if (input && !st.locked) {
        input.addEventListener('input', () => { st.typed = input.value; });
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && btn) btn.click(); });
        setTimeout(() => { try { input.focus({ preventScroll: true }); } catch (e) {} }, 60);
      }
      if (btn) {
        btn.onclick = () => {
          st.typed = input.value;
          if (!normWord(st.typed)) {
            st.kind = 'hint';
            st.fb = 'Type one word in the box.';
            opts.rerender();
            return;
          }
          const res = evaluateTyped(item, st.typed);
          finishAttempt(res, { typed: st.typed });
        };
      }
    } else if (item.kind === 'build') {
      st.chosen = st.chosen || [];
      const nextCorrect = !mastery && !st.solved && st.attempts >= 2 ? item.target[st.chosen.length] : null;
      wrap.innerHTML = `
        <div class="build-drop ${st.locked ? (st.solved ? 'is-ok' : 'is-err') : ''}" id="buildDrop" aria-live="polite">
          ${st.chosen.length ? '' : '<span class="build-placeholder">Tap the tiles in order…</span>'}
        </div>
        <div class="build-bank" id="buildBank"></div>
        ${st.locked ? '' : `<div class="build-actions">
            <button type="button" class="btn btn-secondary" id="buildClearBtn" ${st.chosen.length ? '' : 'disabled'}>↺ Clear</button>
            <button type="button" class="btn btn-accent" id="buildCheckBtn" ${st.chosen.length ? '' : 'disabled'}>Check ✓</button>
          </div>`}
      `;
      const drop = wrap.querySelector('#buildDrop');
      st.chosen.forEach((t, i) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'build-tile placed';
        chip.textContent = t;
        chip.disabled = st.locked;
        chip.onclick = () => { st.chosen.splice(i, 1); opts.rerender(); };
        drop.appendChild(chip);
      });
      const bank = wrap.querySelector('#buildBank');
      item.tiles.forEach((t) => {
        const used = st.chosen.includes(t);
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'build-tile' + (used ? ' used' : '') + (nextCorrect === t && !used ? ' opt-glow' : '');
        chip.textContent = t;
        chip.disabled = used || st.locked;
        if (!used && !st.locked) enableTileDrag(chip, drop, () => { st.chosen.push(t); sfx('place'); opts.rerender(); });
        chip.onclick = () => {
          if (chip.__dragged) { chip.__dragged = false; return; }
          st.chosen.push(t);
          sfx('place');
          opts.rerender();
          const placed = document.querySelectorAll('#buildDrop .build-tile');
          const last = placed[placed.length - 1];
          if (last && global.gsap && !isReducedMotion()) {
            global.gsap.from(last, { y: 18, scale: 0.85, autoAlpha: 0, duration: MOTION.fast, ease: MOTION.pop, clearProps: 'transform,opacity,visibility' });
          }
        };
        bank.appendChild(chip);
      });
      const clr = wrap.querySelector('#buildClearBtn');
      if (clr) clr.onclick = () => { st.chosen = []; opts.rerender(); };
      if (!st.locked && !st.chosen.length) {
        playDemoOnce('build_tiles', () => [{ el: bank.querySelector('.build-tile:not(:disabled)'), action: 'drag', to: drop }]);
      }
      const chk = wrap.querySelector('#buildCheckBtn');
      if (chk) {
        chk.onclick = () => {
          const res = evaluateBuilt(item, st.chosen);
          finishAttempt(res, { built: st.chosen.join(' ') });
          if (!res.ok && !st.locked) st.chosen = [];
        };
      }
    } else {
      // 'choose'
      wrap.innerHTML = `<p class="q-prompt-lg">${esc(item.prompt)}</p><div class="options-col"></div>`;
      const col = wrap.querySelector('.options-col');
      st.wrongTexts = st.wrongTexts || [];
      orderedOptions('item:' + (item.objective_id || ''), item.options, item).forEach((opt) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'opt-btn';
        b.textContent = opt.text;
        const wasWrong = st.wrongTexts.includes(opt.text);
        if (st.locked && opt.isCorrect) b.classList.add('correct');
        else if (wasWrong) b.classList.add('wrong');
        b.disabled = st.locked || wasWrong;
        b.onclick = () => {
          if (st.locked) return;
          if (!opt.isCorrect) st.wrongTexts.push(opt.text);
          finishAttempt(
            opt.isCorrect ? { ok: true } : { ok: false, code: opt.misconception || 'ERR_GENERAL', hint: opt.hint || 'Look again at is / are and the V3.' },
            { selected: opt.text }
          );
        };
        col.appendChild(b);
      });
    }

    if (st.fb) {
      const fb = document.createElement('div');
      fb.className = 'feedback-box ' + (st.kind === 'neutral' ? 'ok' : st.kind);
      const icon = st.kind === 'ok' ? '✅' : st.kind === 'hint' ? '💡' : st.kind === 'neutral' ? '📝' : '📌';
      fb.innerHTML = `<span>${icon}</span><div>${esc(st.fb)}</div>`;
      wrap.appendChild(fb);
    }
  }

  // --- 'check' screen: practice or final-check item with the scene picture ---
  function renderCheckScreen(body, scr) {
    startTimer(scr.id);
    if (!STATE.mcq[scr.id]) STATE.mcq[scr.id] = { attempts: 0, wrongTexts: [], solved: false, locked: false, fb: null, kind: null, typed: '', chosen: [] };
    const st = STATE.mcq[scr.id];
    const animated = Boolean(scr.animPreset && (scr.animPreset === 'plane_flight' || scr.animPreset === 'site_sign' || AMBIENT_FX_CFG[scr.animPreset]));
    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue || '')}</span>
      </div>
      <div class="mcq-split">
        <div class="mcq-stage-frame" id="mcqStageFrame">
          <img src="${esc(scr.image)}" alt="" class="mcq-stage-img" />
          ${animated ? '<canvas id="mcqStageCanvas" class="mcq-stage-canvas" width="1280" height="714" aria-hidden="true"></canvas>' : ''}
        </div>
        <div class="mcq-q-col" id="checkCol"></div>
      </div>
    `;
    const col = body.querySelector('#checkCol');
    if (st.locked && scr.audio) {
      const hb = document.createElement('button');
      hb.type = 'button';
      hb.className = 'audio-btn';
      hb.textContent = '🔊 Hear Full Sentence';
      hb.onclick = (e) => speakText(scr.item.full, scr.audio, e.currentTarget);
      col.appendChild(hb);
    }
    mountItem(col, scr.item, st, {
      mastery: Boolean(scr.isMastery),
      maxAttempts: scr.maxAttempts,
      rerender: renderCurrentScreen,
      onAttempt: (res, payload) => {
        if (res.ok) {
          if (!scr.isMastery) maybeInjectChallengePath(scr);
          showPraise(scr.isMastery ? 'Saved!' : 'Brilliant!', 0, 0);
          speakText(scr.isMastery ? 'Well done! Answer recorded.' : scr.item.full, scr.isMastery ? 'praise_great_job' : (scr.audio || 'praise_great_job'), null, { mode: 'user', role: 'narrator' });
        } else if (!scr.isMastery) {
          maybeInjectAdaptiveBooster(scr);
        }
        telemetry.track({
          stage_id: scr.stage_id,
          activity_id: scr.id,
          objective_id: scr.objective_id,
          action_type: 'attempt_submitted',
          attempt_number: st.attempts,
          used_hint: !res.ok || st.attempts > 1,
          is_correct: res.ok,
          misconception_code: res.ok ? null : res.code,
          response_payload: Object.assign({ kind: scr.item.kind, is_mastery: Boolean(scr.isMastery) }, payload),
          duration_ms: elapsedMs(scr.id)
        });
        renderCurrentScreen();
      }
    });
    if (animated) startMcqAnimator(scr);
  }

  // --- 'quick_round': retrieval (Mission 2 opener) and fluency (speed round) ---
  function renderQuickRound(body, scr) {
    startTimer(scr.id);
    if (!STATE.quick[scr.id]) STATE.quick[scr.id] = { idx: 0, done: false, rounds: 0, answered: null, t0: 0 };
    const q = STATE.quick[scr.id];
    const isFluency = scr.mode === 'fluency';
    const item = scr.items[q.idx];
    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title" style="text-align:center;">${esc(scr.title)}</h2>
      <div class="quick-dots" aria-hidden="true">
        ${scr.items.map((_, i) => `<span class="quick-dot ${q.done || i < q.idx ? 'past' : i === q.idx ? 'now' : ''}"></span>`).join('')}
      </div>
      <div class="quick-stage" id="quickStage"></div>
    `;
    const stage = body.querySelector('#quickStage');
    if (q.done) {
      stage.innerHTML = `
        <div class="quick-card quick-end">
          <div class="quick-end-icon">${isFluency ? '⚡' : '🧠'}</div>
          <p class="finale-message" style="margin:6px auto;">${isFluency ? 'Great speed! Your brain is getting faster with passive sentences.' : 'Nice remembering! You are ready for Mission 2.'}</p>
          ${isFluency ? '<button type="button" class="btn btn-secondary" id="quickAgainBtn">↺ Go again — even faster!</button>' : ''}
        </div>`;
      const again = stage.querySelector('#quickAgainBtn');
      if (again) again.onclick = () => { q.idx = 0; q.done = false; q.answered = null; q.rounds += 1; renderCurrentScreen(); };
      return;
    }
    if (!q.t0) q.t0 = Date.now();
    stage.innerHTML = `
      <div class="quick-card" id="quickCard">
        <p class="quick-prompt">${esc(item.prompt)}</p>
        <div class="quick-opts">
          ${orderedOptions('quick:' + item.prompt, item.options, item, (o) => o === item.answer).map((o) => `<button type="button" class="quick-opt" data-opt="${esc(o)}">${esc(o)}</button>`).join('')}
        </div>
      </div>`;
    const card = stage.querySelector('#quickCard');
    if (global.gsap && !isReducedMotion()) {
      global.gsap.from(card, { x: 40, autoAlpha: 0, duration: MOTION.fast, ease: MOTION.ease, clearProps: 'transform,opacity,visibility' });
    }
    stage.querySelectorAll('.quick-opt').forEach((b) => {
      b.onclick = () => {
        if (q.answered) return;
        const picked = b.dataset.opt;
        const ok = picked === item.answer;
        q.answered = picked;
        stage.querySelectorAll('.quick-opt').forEach((x) => {
          x.disabled = true;
          if (x.dataset.opt === item.answer) x.classList.add('is-ok');
          else if (x === b) x.classList.add('is-err');
        });
        telemetry.track({
          stage_id: scr.stage_id,
          activity_id: scr.id + '_' + (q.idx + 1),
          objective_id: item.objective_id,
          action_type: isFluency ? 'fluency_response' : 'retrieval_response',
          is_correct: ok,
          response_payload: { prompt: item.prompt, selected: picked, round: q.rounds + 1 },
          duration_ms: Date.now() - q.t0
        });
        if (global.gsap && !isReducedMotion()) {
          if (ok) global.gsap.fromTo(b, { scale: 1 }, { scale: 1.08, duration: MOTION.fast / 2, yoyo: true, repeat: 1, ease: MOTION.ease });
          else global.gsap.fromTo(b, { x: -6 }, { x: 0, duration: 0.35, ease: 'elastic.out(1, 0.3)', clearProps: 'transform' });
        }
        sfx(ok ? (isFluency ? 'place' : 'right') : 'try');
        const wait = ok ? (isFluency ? 520 : 750) : (isFluency ? 1000 : 1400);
        machineTimers.push(setTimeout(() => {
          q.answered = null;
          q.t0 = 0;
          if (q.idx >= scr.items.length - 1) {
            q.done = true;
            showPraise(isFluency ? 'Speedy!' : 'Well remembered!', 0, 0);
          } else {
            q.idx += 1;
          }
          renderCurrentScreen();
        }, wait));
      };
    });
  }

  // --- 'question_morph': O4 discovery — a statement visibly becomes a question ---
  function qmTokens(ex, step) {
    const obj = ex.statement[0];
    const be = ex.statement[1];
    const v3 = ex.statement[2];
    const ans = ex.statement[ex.answerIdx];
    const objLower = obj.charAt(0).toLowerCase() + obj.slice(1);
    const T = (key, text, role) => ({ key, text, role });
    if (step <= 1) {
      return [T('obj', obj, 'obj'), T('be', be, 'be'), T('v3', v3, 'v3'), T('ans', ans, step === 1 ? 'answer' : 'rest'), T('punct', '.', 'punct')];
    }
    const tail = ex.keepBy ? [T('by', 'by', 'agent')] : [];
    if (step === 2) return [T('ans', ex.qWord, 'qword'), T('obj', obj, 'obj'), T('be', be, 'be'), T('v3', v3, 'v3'), ...tail, T('punct', '.', 'punct')];
    if (step === 3) return [T('ans', ex.qWord, 'qword'), T('be', be, 'be'), T('obj', obj, 'obj'), T('v3', v3, 'v3'), ...tail, T('punct', '.', 'punct')];
    return [T('ans', ex.qWord, 'qword'), T('be', be, 'be'), T('obj', objLower, 'obj'), T('v3', v3, 'v3'), ...tail, T('punct', '?', 'punct')];
  }

  const QM_FOCUS = { 1: ['ans'], 2: ['ans'], 3: ['be'], 4: ['obj', 'punct'] };

  function renderQuestionMorph(body, scr) {
    startTimer(scr.id);
    if (!STATE.qmorph[scr.id]) STATE.qmorph[scr.id] = { ex: 0, step: 0, seen: {}, ccq: { attempts: 0, wrongTexts: [], solved: false, locked: false, fb: null, kind: null } };
    const qm = STATE.qmorph[scr.id];
    const ex = scr.examples[qm.ex];
    const lastEx = qm.ex === scr.examples.length - 1;
    const showCcq = lastEx && qm.step === 4;

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="qm-stage">
        <div class="qm-tabs">${scr.examples.map((e, i) => `<span class="qm-tab ${i === qm.ex ? 'now' : i < qm.ex ? 'past' : ''}">Example ${i + 1}</span>`).join('')}</div>
        <div class="qm-row" id="qmRow"></div>
        <div class="qm-caption" id="qmCaption">${qm.step === 0 ? 'Here is a passive sentence. Let’s turn it into a question!' : esc(scr.stepCaptions[qm.step - 1])}${qm.step >= 1 && qm.step <= 2 ? ` <span class="qm-why">${esc(ex.qWhy)}</span>` : ''}</div>
        <div class="qm-controls">
          ${qm.step === 0 && ex.statementAudio ? '<button type="button" class="audio-btn" id="qmHearStmt">🔊 Hear Sentence</button>' : ''}
          ${qm.step === 4 && ex.questionAudio ? '<button type="button" class="audio-btn" id="qmHearQ">🔊 Hear Question</button>' : ''}
          ${qm.step < 4 ? '<button type="button" class="btn btn-accent btn-next-ready" id="qmNextBtn">▶ Next step</button>' : ''}
          ${qm.step === 4 ? '<button type="button" class="btn btn-secondary" id="qmReplayBtn">↺ Replay</button>' : ''}
          ${qm.step === 4 && !lastEx ? '<button type="button" class="btn btn-accent btn-next-ready" id="qmNextExBtn">Next Example →</button>' : ''}
        </div>
      </div>
      <div id="qmCcqHost" class="qm-ccq"></div>
    `;

    const row = body.querySelector('#qmRow');
    const toks = qmTokens(ex, qm.step);
    const focus = QM_FOCUS[qm.step] || [];
    toks.forEach((t) => {
      const el = document.createElement('span');
      el.className = `qm-tok qm-${t.role}` + (focus.length && !focus.includes(t.key) ? ' qm-dim' : '') + (focus.includes(t.key) ? ' qm-focus' : '');
      el.dataset.key = t.key;
      el.textContent = t.text;
      row.appendChild(el);
    });

    // FLIP: animate from the previous token positions (stored before the step changed)
    const prev = qm.prevRects;
    qm.prevRects = null;
    if (prev && global.gsap && !isReducedMotion()) {
      row.querySelectorAll('.qm-tok').forEach((el) => {
        const r = el.getBoundingClientRect();
        const p = prev[el.dataset.key];
        if (!p) {
          global.gsap.from(el, { scale: 0.85, autoAlpha: 0, duration: MOTION.base, ease: MOTION.pop, clearProps: 'transform,opacity,visibility' });
          return;
        }
        const dx = p.left - r.left;
        const dy = p.top - r.top;
        if (Math.abs(dx) < 3 && Math.abs(dy) < 3) {
          if (p.text !== el.textContent) global.gsap.fromTo(el, { scale: 1.25 }, { scale: 1, duration: MOTION.base, ease: MOTION.pop, clearProps: 'transform' });
          return;
        }
        const lift = el.dataset.key === 'be' ? -34 : el.dataset.key === 'ans' ? -46 : 0;
        global.gsap.set(el, { x: dx, y: dy, zIndex: 3 });
        global.gsap.to(el, {
          keyframes: [
            { x: dx / 2, y: dy / 2 + lift, duration: MOTION.meaning / 2, ease: 'power1.out' },
            { x: 0, y: 0, duration: MOTION.meaning / 2, ease: 'power2.out' }
          ],
          clearProps: 'transform,zIndex'
        });
      });
    }

    const capture = () => {
      const rects = {};
      row.querySelectorAll('.qm-tok').forEach((el) => {
        const r = el.getBoundingClientRect();
        rects[el.dataset.key] = { left: r.left, top: r.top, text: el.textContent };
      });
      qm.prevRects = rects;
    };
    const stmtBtn = body.querySelector('#qmHearStmt');
    if (stmtBtn) stmtBtn.onclick = (e) => speakText(ex.statement.join(' ').replace(' .', '.'), ex.statementAudio, e.currentTarget);
    const qBtn = body.querySelector('#qmHearQ');
    if (qBtn) qBtn.onclick = (e) => speakText(ex.question, ex.questionAudio, e.currentTarget);
    const nextBtn = body.querySelector('#qmNextBtn');
    if (nextBtn) {
      nextBtn.onclick = () => {
        capture();
        qm.step += 1;
        if (qm.step === 4) {
          qm.seen[qm.ex] = true;
          speakText(ex.question, ex.questionAudio, null, { mode: 'user', role: 'narrator' });
          telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id, action_type: 'discovery_question_morph_viewed', response_payload: { example: qm.ex + 1, question: ex.question }, duration_ms: elapsedMs(scr.id) });
        }
        renderCurrentScreen();
      };
    }
    const replay = body.querySelector('#qmReplayBtn');
    if (replay) replay.onclick = () => { qm.step = 0; qm.prevRects = null; renderCurrentScreen(); };
    const nextEx = body.querySelector('#qmNextExBtn');
    if (nextEx) nextEx.onclick = () => { qm.ex += 1; qm.step = 0; qm.prevRects = null; renderCurrentScreen(); };

    if (showCcq) {
      const host = body.querySelector('#qmCcqHost');
      const c = qm.ccq;
      mountItem(host, { kind: 'choose', prompt: scr.ccq.prompt, options: scr.ccq.options, full: scr.ccq.options.find((o) => o.isCorrect).text }, c, {
        mastery: false,
        maxAttempts: 2,
        praise: 'Yes! ',
        rerender: renderCurrentScreen,
        onAttempt: (res, payload) => {
          if (res.ok) {
            c.fb = scr.ccq.options.find((o) => o.isCorrect).feedback;
            showPraise('Question Master!', 0, 0);
          }
          telemetry.track({
            stage_id: scr.stage_id, activity_id: scr.id + '_ccq', objective_id: scr.objective_id,
            action_type: 'attempt_submitted', attempt_number: c.attempts, used_hint: !res.ok || c.attempts > 1,
            is_correct: res.ok, misconception_code: res.ok ? null : res.code, response_payload: payload, duration_ms: elapsedMs(scr.id)
          });
          renderCurrentScreen();
        }
      });
    }
  }

  // --- 'factory': freer production — build sentences that are correct AND make sense ---
  function renderFactory(body, scr) {
    startTimer(scr.id);
    if (!STATE.factory) STATE.factory = { pick: {}, built: [], fb: null, kind: null, misses: 0, attempts: 0 };
    const f = STATE.factory;
    const lowerFirst = (t) => t.charAt(0).toLowerCase() + t.slice(1);
    const recv = scr.receivers.find((r) => r.text === f.pick.r);
    const verb = scr.verbs.find((v) => v.text === f.pick.v);
    const sentence = recv && f.pick.b && verb && f.pick.e ? `${recv.text} ${f.pick.b} ${verb.text} ${f.pick.e}` : '';
    const done = f.built.length >= scr.goal;

    const col = (title, cls, items, key) => `
      <div class="fac-col">
        <div class="fac-col-title ${cls}">${title}</div>
        ${items.map((t) => `<button type="button" class="fac-chip ${cls} ${f.pick[key] === t ? 'picked' : ''}" data-key="${key}" data-val="${esc(t)}">${esc(t)}</button>`).join('')}
      </div>`;

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="fac-layout">
        <div class="fac-machine">
          <div class="fac-cols">
            ${col('1. Thing', 'm-obj', scr.receivers.map((r) => r.text), 'r')}
            ${col('2. is / are', 'm-be', ['is', 'are'], 'b')}
            ${col('3. V3', 'm-v3', scr.verbs.map((v) => v.text), 'v')}
            ${col('4. Ending', 'm-rest', scr.endings, 'e')}
          </div>
        </div>
        <div class="fac-bottom">
        <div class="fac-build">
          <div class="fac-preview" id="facPreview">
            ${['r', 'b', 'v', 'e'].map((k, i) => `<span class="fac-slot ${['m-obj', 'm-be', 'm-v3', 'm-rest'][i]} ${f.pick[k] ? 'filled' : ''}">${f.pick[k] ? esc(f.pick[k]) : '…'}</span>`).join('')}
          </div>
          <div class="fac-actions">
            <button type="button" class="btn btn-secondary" id="facClearBtn" ${Object.keys(f.pick).length ? '' : 'disabled'}>↺ Clear</button>
            <button type="button" class="btn btn-accent ${sentence ? 'btn-next-ready' : ''}" id="facCheckBtn" ${sentence && !done ? '' : 'disabled'}>🏭 Build It!</button>
          </div>
          <div id="facFb"></div>
        </div>
        <aside class="fac-board">
          <div class="fac-board-title">📋 Notice Board</div>
          <ol class="fac-list" id="facList">
            ${f.built.map((b) => `<li>${esc(b)}</li>`).join('')}
            ${Array.from({ length: Math.max(0, scr.goal - f.built.length) }).map(() => '<li class="empty">…</li>').join('')}
          </ol>
          ${done ? '<p class="fac-done">Brilliant writing! 🎉</p>' : ''}
        </aside>
        </div>
      </div>
    `;
    if (f.fb) {
      body.querySelector('#facFb').innerHTML = `<div class="feedback-box ${f.kind}"><span>${f.kind === 'ok' ? '✅' : '💡'}</span><div>${esc(f.fb)}</div></div>`;
    }
    body.querySelectorAll('.fac-chip').forEach((b) => {
      b.disabled = done;
      b.onclick = () => {
        f.pick[b.dataset.key] = b.dataset.val;
        sfx('tap');
        f.fb = null;
        renderCurrentScreen();
      };
    });
    body.querySelector('#facClearBtn').onclick = () => { f.pick = {}; f.fb = null; renderCurrentScreen(); };
    if (!f.built.length && !Object.keys(f.pick).length) {
      playDemoOnce('factory_columns', () => Array.from(body.querySelectorAll('.fac-col')).map((c) => ({ el: c.querySelector('.fac-col-title'), action: 'tap' })));
    }
    body.querySelector('#facCheckBtn').onclick = () => {
      const rule = scr.valid[recv.text];
      const needs = recv.number === 'plural' ? 'are' : 'is';
      let res = { ok: true };
      if (f.pick.b !== needs) {
        res = recv.number === 'uncountable'
          ? { ok: false, code: 'ERR_UNCOUNTABLE_ARE', hint: `"${recv.text}" is uncountable → use "is".` }
          : recv.number === 'singular'
            ? { ok: false, code: 'ERR_SINGULAR_ARE_INSTEAD_OF_IS', hint: `"${recv.text}" is one thing → use "is".` }
            : { ok: false, code: 'ERR_PLURAL_IS_INSTEAD_OF_ARE', hint: `"${recv.text}" means more than one → use "are".` };
      } else if (verb.isV1) {
        res = { ok: false, code: 'ERR_V1_INSTEAD_OF_V3', hint: `"${verb.text}" is V1. Passive needs V3: ${verb.text} → ${verb.v3}.` };
      } else if (!rule.verbs.includes(verb.text)) {
        res = { ok: false, code: 'ERR_MEANING_VERB', hint: `Can ${lowerFirst(recv.text)} be ${verb.text}? Choose a verb that makes sense.` };
      } else if (!(rule.endings[verb.text] || []).includes(f.pick.e)) {
        res = { ok: false, code: 'ERR_MEANING_ENDING', hint: `Hmm — ${lowerFirst(recv.text)} ${f.pick.b} ${verb.text} ${f.pick.e} Does that make sense? Choose another ending.` };
      } else if (f.built.includes(sentence)) {
        res = { ok: false, code: 'ERR_DUPLICATE', hint: 'You already built that one! Try a different sentence.' };
      }
      f.attempts += 1;
      if (res.ok) {
        f.built.push(sentence);
        f.pick = {};
        f.misses = 0;
        f.kind = 'ok';
        f.fb = f.built.length >= scr.goal ? 'Three great sentences — correct AND meaningful!' : `Great sentence! Now build a different one (${scr.goal - f.built.length} more).`;
        showPraise('Built!', 0, 0);
      } else {
        f.misses += res.code === 'ERR_DUPLICATE' ? 0 : 1;
        f.kind = 'hint';
        f.fb = res.hint;
        if (f.misses >= 2) {
          const idea = factoryIdea(scr, f.built);
          if (idea) f.fb += ` Need an idea? Try: "${idea}"`;
        }
      }
      telemetry.track({
        stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id, action_type: 'attempt_submitted',
        attempt_number: f.attempts, used_hint: !res.ok, is_correct: res.ok,
        misconception_code: res.ok ? null : res.code, response_payload: { sentence, built_count: f.built.length }, duration_ms: elapsedMs(scr.id)
      });
      renderCurrentScreen();
      if (res.ok && global.gsap && !isReducedMotion()) {
        const items = document.querySelectorAll('#facList li:not(.empty)');
        const last = items[items.length - 1];
        if (last) global.gsap.from(last, { x: -30, scale: 0.9, autoAlpha: 0, duration: MOTION.base, ease: MOTION.pop, clearProps: 'transform,opacity,visibility' });
      }
    };
  }

  function factoryIdea(scr, built) {
    for (const r of scr.receivers) {
      const rule = scr.valid[r.text];
      for (const v of rule.verbs) {
        for (const e of rule.endings[v] || []) {
          const s = `${r.text} ${r.number === 'plural' ? 'are' : 'is'} ${v} ${e}`;
          if (!built.includes(s)) return s;
        }
      }
    }
    return null;
  }

  // --- Mission save point (SCORM suspend_data, localStorage fallback) ---
  const PROGRESS_KEY = 'ajyal_progress_' + (DATA.meta && DATA.meta.id ? DATA.meta.id : 'lesson');
  // v2.4 (ARCHITECTURE §4.14): the save point also carries each objective's best item scores, so the final
  // report covers both missions. The bridge refuses (never cuts) text over 4,096 characters; then the smaller form is saved.
  function saveProgress(obj) {
    if (obj.mission === 2 && !obj.completed && telemetry.itemScores) obj = Object.assign({}, obj, { best: telemetry.itemScores() });
    let str = JSON.stringify(obj);
    try {
      // once the report is sent the lesson is finished: later saves stay on the device (four LMS contact points)
      if (global.SCORM && global.SCORM.saveProgress && !(global.SCORM.done && global.SCORM.done())) {
        const ok = global.SCORM.saveProgress(str, obj.at || '');
        if (ok === false && obj.best && global.SCORM.active && global.SCORM.active()) {
          const small = Object.assign({}, obj); delete small.best;
          str = JSON.stringify(small);
          global.SCORM.saveProgress(str, obj.at || '');
        }
      }
    } catch (e) {}
    try { global.localStorage.setItem(PROGRESS_KEY, str); } catch (e) {}
  }
  function loadProgress() {
    let raw = '';
    try { if (global.SCORM && global.SCORM.loadProgress) raw = global.SCORM.loadProgress(); } catch (e) {}
    if (!raw) { try { raw = global.localStorage.getItem(PROGRESS_KEY) || ''; } catch (e) {} }
    try { return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }
  function jumpToScreen(id) {
    const i = STATE.queue.indexOf(id);
    if (i < 0) return;
    STATE.cursor = Math.max(0, i - 1);
    navigate(1);
  }

  function renderGameEmbed(body, scr) {
    startTimer(scr.id);
    stopAllAudio();
    const done = Boolean(STATE.gamesDone && STATE.gamesDone[scr.id]);
    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-core">${esc(scr.badge)}</span>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          ${done ? '<span class="game-embed-status">✓ Mission Cleared</span>' : ''}
          <span class="cue-pill">${esc(scr.cue)}</span>
          <button type="button" class="mini-step-btn" id="gameFsBtn">⛶ Full Screen</button>
        </div>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="game-embed-wrap" id="gameEmbedWrap">
        <iframe
          class="game-embed-iframe"
          id="gameEmbedFrame"
          src="${esc(scr.gameSrc)}"
          title="${esc(scr.title)}"
          allow="autoplay; fullscreen"
          allowfullscreen
        ></iframe>
      </div>
    `;
    const fsBtn = body.querySelector('#gameFsBtn');
    const wrap = body.querySelector('#gameEmbedWrap');
    if (fsBtn && wrap) {
      fsBtn.onclick = () => {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        } else if (wrap.requestFullscreen) {
          wrap.requestFullscreen().catch(() => {});
        }
      };
    }
    const onMsg = (e) => {
      if (!e || !e.data) return;
      if (e.data.bayanSim === 'done' || e.data.bayanGame === 'complete') {
        if (STATE.gamesDone[scr.id]) return;
        STATE.gamesDone[scr.id] = true;
        telemetry.track({
          stage_id: scr.stage_id,
          activity_id: scr.id,
          objective_id: scr.objective_id,
          action_type: 'game_completed',
          is_correct: true,
          response_payload: { gameId: scr.gameId },
          duration_ms: elapsedMs(scr.id)
        });
        showPraise('Game Mission Cleared!', 3, 2);
        refreshFooterNextCue(scr);
        const headRight = body.querySelector('.screen-head > div');
        if (headRight && !headRight.querySelector('.game-embed-status')) {
          const pill = document.createElement('span');
          pill.className = 'game-embed-status';
          pill.textContent = '✓ Mission Cleared';
          headRight.insertBefore(pill, headRight.firstChild);
        }
      }
    };
    global.addEventListener('message', onMsg);
    activeAnimators.push({ kill() { global.removeEventListener('message', onMsg); } });
  }

  function renderMissionBreak(body, scr) {
    startTimer(scr.id);
    saveProgress({ mission: 2, at: DATA.mission2Start, savedAt: new Date().toISOString() });
    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge">${esc(scr.badge)}</span>
      </div>
      <div class="mission-break">
        <div class="mission-trophy" aria-hidden="true">🏅</div>
        <h2 class="screen-title" style="text-align:center;margin:0;">${esc(scr.title)}</h2>
        <p class="finale-message" style="margin:4px auto 10px;">Here is what you discovered:</p>
        <ul class="mission-recap">
          ${scr.recap.map((r) => `<li><span class="m-block ${esc(r.cls)}" style="padding:2px 10px;font-size:0.8rem;">✓</span> ${esc(r.text)}</li>`).join('')}
        </ul>
        <div class="mission-save-note">💾 Need a break? Your place is saved — next time you can jump straight to <strong>Mission 2: Apply &amp; Master</strong>.</div>
      </div>
    `;
    if (global.gsap && !isReducedMotion()) {
      global.gsap.from(body.querySelectorAll('.mission-recap li'), { x: -20, autoAlpha: 0, duration: MOTION.base, stagger: 0.12, ease: MOTION.ease, clearProps: 'transform,opacity,visibility' });
      global.gsap.from(body.querySelector('.mission-trophy'), { scale: 0.6, autoAlpha: 0, rotation: -20, duration: 0.5, ease: MOTION.pop, clearProps: 'transform' });
    }
    telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, action_type: 'mission_completed', response_payload: { mission: 1 }, duration_ms: elapsedMs(scr.id) });
  }

  function maybeOfferResume() {
    const pr = loadProgress();
    if (!pr || pr.mission !== 2 || pr.completed || STATE.cursor !== 0) return;
    if (global.SCORM && global.SCORM.done && global.SCORM.done()) return;
    if (document.getElementById('resumeBanner')) return;
    const bar = document.createElement('div');
    bar.id = 'resumeBanner';
    bar.className = 'resume-banner';
    bar.setAttribute('role', 'dialog');
    bar.innerHTML = `<span>👋 Welcome back! Your place is saved.</span>
      <button type="button" class="btn btn-accent" id="resumeGoBtn">▶ Continue Mission 2</button>
      <button type="button" class="btn btn-secondary" id="resumeStartBtn">Start from the beginning</button>`;
    document.body.appendChild(bar);
    bar.querySelector('#resumeGoBtn').onclick = () => {
      bar.remove();
      if (pr.best && telemetry.restoreItemScores) telemetry.restoreItemScores(pr.best);
      telemetry.track({ stage_id: 'stage_4_practice', activity_id: 'mission_resume', action_type: 'mission_resumed', response_payload: { mission: 2 } });
      jumpToScreen(DATA.mission2Start);
    };
    bar.querySelector('#resumeStartBtn').onclick = () => bar.remove();
  }

  // --- Final check (all objectives) → remedial for missed parts → second check of missed parts only ---
  function missedMasteryObjectives() {
    const missed = [];
    MASTERY_IDS.forEach((id) => {
      const scr = getScreenDef(id);
      const ok = STATE.mcq[id] && STATE.mcq[id].solved;
      if (!ok && scr && scr.objective_id && !missed.includes(scr.objective_id)) missed.push(scr.objective_id);
    });
    return missed;
  }

  function renderMasteryRecheck(body, scr) {
    startTimer(scr.id);
    const ms = STATE.mastery;
    const missed = (ms.missedObjectives && ms.missedObjectives.length) ? ms.missedObjectives : ['EW5.U3.GRAM.O3'];
    if (!STATE.recheck) {
      STATE.recheck = { idx: 0, items: missed.map((o) => DATA.recheckBank[o]).filter(Boolean), states: {}, results: {} };
    }
    const rc = STATE.recheck;
    const total = rc.items.length;
    const item = rc.items[Math.min(rc.idx, total - 1)];
    if (!rc.states[rc.idx]) rc.states[rc.idx] = { attempts: 0, wrongTexts: [], solved: false, locked: false, fb: null, kind: null, typed: '', chosen: [] };
    const st = rc.states[rc.idx];
    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-remedial">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="mcq-split">
        <div class="mcq-stage-frame"><img src="${esc(item.image)}" alt="" class="mcq-stage-img" /></div>
        <div class="mcq-q-col" id="recheckCol">
          <div class="recheck-topic">Part ${rc.idx + 1} of ${total}: <strong>${esc(OBJ_SHORT[item.objective_id] || '')}</strong></div>
        </div>
      </div>
      <div id="recheckFb"></div>
    `;
    const col = body.querySelector('#recheckCol');
    const itemForWidget = item.kind === 'type' ? item : item.kind === 'build' ? item : Object.assign({}, item);
    mountItem(col, itemForWidget, st, {
      mastery: true,
      maxAttempts: 1,
      rerender: renderCurrentScreen,
      onAttempt: (res, payload) => {
        rc.results[item.objective_id] = res.ok;
        telemetry.track({
          stage_id: scr.stage_id, activity_id: scr.id + '_' + item.objective_id.split('.').pop(), objective_id: item.objective_id,
          action_type: 'attempt_submitted', attempt_number: 1, used_hint: false, is_correct: res.ok,
          misconception_code: res.ok ? null : res.code, response_payload: Object.assign({ recheck: true }, payload), duration_ms: elapsedMs(scr.id)
        });
        if (rc.idx < total - 1) {
          machineTimers.push(setTimeout(() => { rc.idx += 1; renderCurrentScreen(); }, 1100));
        } else {
          const passed = rc.items.every((it) => rc.results[it.objective_id]);
          ms.recheckAttempted = true;
          ms.recheckPassed = passed;
          ms.finalStatus = passed ? 'mastered_after_remedial' : 'not_mastered';
          ms.feedback = passed ? 'Yes! You fixed every part. Mastery achieved!' : 'Good try! Your teacher will practise this with you. Keep going!';
          telemetry.setFinalMasteryResult({
            status: ms.finalStatus,
            initial_score: ms.initialScore,
            initial_total: MASTERY_IDS.length,
            remedial_completed: true,
            recheck_passed: passed,
            missed_objectives: missed
          });
          if (passed) {
            showPraise('Mastered After Review!', 0, 0);
            speakText(ms.feedback, 'mast_pass_praise', null, { mode: 'user', role: 'narrator' });
          } else {
            speakText(ms.feedback, null, null, { mode: 'user', role: 'narrator' });
          }
        }
        renderCurrentScreen();
      }
    });
    if (ms.recheckAttempted && ms.feedback) {
      body.querySelector('#recheckFb').innerHTML = `<div class="feedback-box ${ms.recheckPassed ? 'ok' : 'hint'}" style="margin-top:10px;"><span>${ms.recheckPassed ? '🌟' : '💛'}</span><div>${esc(ms.feedback)}</div></div>`;
    }
  }

  function renderFinale(body, scr) {
    saveProgress({ mission: 1, completed: true, savedAt: new Date().toISOString() });
    // PEDAGOGY A6: no scores, percentages or status flags on the student screen.
    // Celebration stars appear only when mastery is reached (first try or after the remedial loop).
    // The full report stays in telemetry / SCORM and the teacher-only drawer (?teacher=1).
    const snap = telemetry.getSnapshot();
    const mr = snap.final_mastery_report;
    const mastered = Boolean(mr && (mr.status === 'mastered_first_try' || mr.status === 'mastered_after_remedial'));
    const lmsName = global.SCORM && global.SCORM.name ? global.SCORM.name() : '';
    const who = lmsName || 'Junior Site Engineer';
    const finaleTitle = mastered ? `Congratulations, ${who}!` : `Keep Practising, ${who}!`;
    const message = mastered
      ? 'You mastered the Present Simple Passive. You should be proud of yourself!'
      : 'You worked hard today. Your teacher will practise this with you, and you will get there!';

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-mastery">${esc(scr.badge)}</span>
      </div>
      <h2 class="screen-title" style="text-align:center;">${mastered ? '🏆' : '💪'} ${esc(finaleTitle)}</h2>
      ${mastered ? '<div class="finale-stars" aria-label="Celebration stars"><span>⭐</span><span>⭐</span><span>⭐</span></div>' : ''}
      <p class="finale-message">${esc(message)}</p>
      <div class="wb-invite">
        <span>📘</span>
        <span><strong>Next Engineering Mission:</strong> Now apply what you discovered in <em>English World 5 Workbook pp. 24 &amp; 30</em>!</span>
      </div>
      <div class="teacher-only" style="margin-top:12px;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;">
        <button type="button" class="btn btn-accent" id="openDbBtn">📡 Teacher Report</button>
      </div>
    `;
    body.querySelector('#openDbBtn').onclick = () => { STATE.drawerOpen = true; renderTelemetryDrawer(); };
    if (mastered) {
      startFinaleCelebration();
      const stars = body.querySelectorAll('.finale-stars span');
      if (global.gsap && !isReducedMotion() && stars.length) {
        global.gsap.from(stars, { scale: 0.6, rotation: -30, opacity: 0, duration: 0.5, stagger: 0.18, ease: MOTION.pop, clearProps: 'transform,opacity' });
      }
    }
  }

  function isScreenReadyForNext(scr) {
    if (!scr) return false;
    if (scr.type === 'situation_sign' || scr.type === 'situation_trip') return Boolean(STATE.signHeard);
    if (scr.type === 'machine') return Boolean(STATE.machine[scr.id] && STATE.machine[scr.id].step >= 4);
    if (scr.type === 'mcq') return Boolean(STATE.mcq[scr.id] && STATE.mcq[scr.id].locked);
    if (scr.type === 'rule_anchor') return Boolean(STATE.ruleFormula.solved && STATE.v3Heard);
    if (scr.type === 'interactive_video') return Boolean(STATE.ytSpot.solved || Object.keys(STATE.video.solvedCps).length >= 3);
    if (scr.type === 'adaptive_sorter') return Boolean(STATE.sorter[scr.id] && STATE.sorter[scr.id].done);
    if (scr.type === 'adaptive_v3_match') return Boolean(STATE.v3match[scr.id] && STATE.v3match[scr.id].matched.length === (scr.pairs || []).length);
    if (scr.type === 'adaptive_challenge') return Boolean(STATE.challenge[scr.id] && (scr.tasks || []).every((t) => STATE.challenge[scr.id].solved[t.id]));
    if (scr.type === 'tunnel_match') return Object.keys(STATE.tunnel.matched).length === (scr.items || []).length;
    if (scr.type === 'tile_builder') return Boolean(STATE.tiles[scr.id] && STATE.tiles[scr.id].solved && (!scr.v3Word || STATE.tiles[scr.id].v3Found));
    if (scr.type === 'qa_workshop') return Boolean(STATE.qa[scr.id] && STATE.qa[scr.id].aSolved);
    if (scr.type === 'create_sentence') return Object.keys(STATE.create.solvedMissions).length >= 1;
    if (scr.type === 'value') return Boolean(STATE.value.choiceId);
    if (scr.type === 'mastery_gate') return Boolean(STATE.mastery.checked);
    if (scr.type === 'mastery_remedial') return Boolean(STATE.mastery.remedialReviewed);
    if (scr.type === 'mastery_recheck') return Boolean(STATE.mastery.recheckAttempted);
    if (scr.type === 'check') return Boolean(STATE.mcq[scr.id] && STATE.mcq[scr.id].locked);
    if (scr.type === 'concept') return Boolean(STATE.mcq[scr.id] && STATE.mcq[scr.id].locked);
    if (scr.type === 'speak') return Boolean(STATE.speak && STATE.speak[scr.id] && STATE.speak[scr.id].done);
    if (scr.type === 'quick_round') return Boolean(STATE.quick[scr.id] && STATE.quick[scr.id].done);
    if (scr.type === 'question_morph') return Boolean(STATE.qmorph[scr.id] && STATE.qmorph[scr.id].ccq.locked);
    if (scr.type === 'factory') return Boolean(STATE.factory && STATE.factory.built.length >= scr.goal);
    if (scr.type === 'mission_break') return true;
    return false;
  }

  function cleanSpeechPrompt(scr) {
    const raw = scr.guideIntro || (scr.contextBox ? `${scr.contextBox}. ${scr.prompt || ''}` : scr.prompt || scr.title || '');
    return String(raw).replace(/_+/g, 'blank').replace(/⚠️|🧠|🎬/g, '').trim();
  }

  function triggerScreenGuide(scr, force = false) {
    if (!scr || !STATE.introDone) return;
    if (scr.id === 'scr_situation_1') {
      if (force && STATE.signZoomed && scr.signGuideIntro && scr.signGuideAudio) {
        speakText(scr.signGuideIntro, scr.signGuideAudio, document.getElementById('guideReplayBtn'), { mode: 'user', role: 'narrator' });
      }
      return;
    }
    if (!force && STATE.guidedScreens[scr.id]) return;
    STATE.guidedScreens[scr.id] = true;
    const btn = document.getElementById('guideReplayBtn');
    if (scr.type === 'finale') {
      // The recorded guide_scr_finale clip mentions stars/report; until it is re-recorded,
      // praise mastery with mast_pass_praise and stay silent (text encouragement only) otherwise.
      const mr = telemetry.getSnapshot().final_mastery_report;
      const mastered = Boolean(mr && (mr.status === 'mastered_first_try' || mr.status === 'mastered_after_remedial'));
      if (mastered) speakText('Fantastic work! You have mastered the Present Simple Passive!', 'mast_pass_praise', btn, { mode: force ? 'user' : 'auto', role: 'narrator' });
      else speakText('You worked hard today. Your teacher will practise this with you, and you will get there!', 'finale_keep_practising', btn, { mode: force ? 'user' : 'auto', role: 'narrator' });
      return;
    }
    const msg = cleanSpeechPrompt(scr);
    if (!msg) return;
    const guideAudioId = scr.guideAudio || (STUDIO_AUDIO_IDS.has('guide_' + scr.id) ? ('guide_' + scr.id) : null);
    speakText(msg, guideAudioId, btn, { mode: force ? 'user' : 'auto', role: 'narrator', sparkForm: scr.guideForm });
  }

  // v2.3: the Guide Spark home button appears only where the screen has a recorded guide line.
  function screenHasGuideLine(scr) {
    if (!scr || scr.id === 'scr_situation_1') return false;
    if (scr.type === 'finale') {
      const mr = telemetry.getSnapshot().final_mastery_report;
      const mastered = Boolean(mr && (mr.status === 'mastered_first_try' || mr.status === 'mastered_after_remedial'));
      return STUDIO_AUDIO_IDS.has(mastered ? 'mast_pass_praise' : 'finale_keep_practising');
    }
    const id = scr.guideAudio || ('guide_' + scr.id);
    return Boolean(cleanSpeechPrompt(scr)) && (STUDIO_AUDIO_IDS.has(id) || id.startsWith('off_'));
  }

  // --- Navigation & Shell ---
  function navigate(delta) {
    stopAllAudio();
    clearAsyncVisuals();
    releaseSpeaking();
    STATE.video.playing = false;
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
      // v2.4 (PEDAGOGY A6, ARCHITECTURE §4.14): the teacher report goes to the LMS once, here.
      if (global.SCORM) {
        if (global.SCORM.report && global.SCORM.buildReport) global.SCORM.report(global.SCORM.buildReport(telemetry.getSnapshot()));
        else global.SCORM.ev('cert');
      }
      telemetry.track({ stage_id: scr.stage_id, activity_id: 'lesson_complete', action_type: 'lesson_completed', response_payload: telemetry.getSnapshot() });
    }
    renderCurrentScreen();
  }

  function pulseHudCounter(elId) {
    if (!global.gsap || isReducedMotion()) return;
    const el = document.getElementById(elId);
    const pill = el && el.closest('.reward-pill');
    if (!pill) return;
    global.gsap.fromTo(pill, { scale: 1.12 }, { scale: 1, duration: 0.2, ease: MOTION.pop, overwrite: 'auto', clearProps: 'transform' });
  }

  function updateHud() {
    // PEDAGOGY A6: no stars/likes/streak counters on screen; only the teacher-only event badge updates.
    const badge = document.getElementById('evtCountBadge');
    if (badge) badge.textContent = String(telemetry.events.length);
  }

  function choreographFirstEntrance(scr, body) {
    if (!scr || lastAnimatedScreenId === scr.id) return;
    lastAnimatedScreenId = scr.id;
    if (!global.gsap || isReducedMotion()) return;

    const gsap = global.gsap;
    if (scr.type === 'hero') {
      const tl = gsap.timeline({ defaults: { ease: 'power2.out', clearProps: 'transform,opacity' } });
      const title = body.querySelector('.hero-title');
      const sub = body.querySelector('.hero-sub');
      const actions = body.querySelectorAll('.hero-copy .btn');
      const pins = body.querySelectorAll('#heroPins .hotspot-pin');
      if (title) tl.from(title, { y: 10, opacity: 0, duration: 0.24 }, 0);
      if (sub) tl.from(sub, { y: 8, opacity: 0, duration: 0.22 }, 0.05);
      if (actions.length) tl.from(actions, { y: 6, opacity: 0, duration: 0.2, stagger: { amount: 0.06, ease: 'power2.out' } }, 0.1);
      if (pins.length) tl.from(pins, { opacity: 0, scale: 0.92, duration: 0.2, stagger: { amount: 0.1, ease: 'power2.out' } }, 0.08);
    } else if (scr.type === 'rule_anchor') {
      const blocks = body.querySelectorAll('#formulaStrip .m-block');
      const tiles = body.querySelectorAll('#v3Grid .v3-tile');
      const tl = gsap.timeline({ defaults: { ease: 'power2.out', clearProps: 'transform,opacity' } });
      if (blocks.length) tl.from(blocks, { y: 8, scale: 0.96, opacity: 0, duration: 0.2, stagger: { amount: 0.12, ease: 'power2.out' } }, 0);
      if (tiles.length) tl.from(tiles, { y: 6, opacity: 0, duration: 0.2, stagger: { amount: 0.14, ease: 'power2.out' } }, 0.08);
    } else if (scr.type === 'finale') {
      const cards = body.querySelectorAll('.finale-message, .wb-invite');
      if (cards.length) {
        gsap.from(cards, { y: 8, scale: 0.97, opacity: 0, duration: 0.22, stagger: { amount: 0.16, ease: 'power2.out' }, ease: 'power2.out', clearProps: 'transform,opacity' });
      }
    }
  }

  function renderTelemetryDrawer() {
    const drawer = document.getElementById('telemetryDrawer');
    drawer.classList.toggle('open', STATE.drawerOpen);
    const snap = telemetry.getSnapshot();
    const events = telemetry.events;
    const statusAr = { mastered: 'متقن باستقلالية', developing: 'تحقق بمساندة', needs_support: 'يحتاج دعماً', internalized: 'تفاعل وجداني ✓', not_started: 'لم يبدأ' };

    document.getElementById('tdObjectivesList').innerHTML = snap.objectives
      .map(
        (o) => `
      <div class="td-obj-row">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <strong>${esc(o.code)}: ${esc(o.title || o.title_en)}</strong>
          <span class="status-badge st-${esc(o.status)}">${esc(statusAr[o.status] || o.status)} (${o.mastery_pct}%)</span>
        </div>
        <div style="font-size:0.73rem;color:#b8c7e4;margin-top:2px;">
          محاولات: ${o.attempts_total} | تلميحات: ${o.hints_used}
          ${o.misconceptions.length ? ' | أخطاء: ' + o.misconceptions.map((m) => `${m.code}(×${m.count})`).join(', ') : ''}
        </div>
      </div>
    `
      )
      .join('');

    const lastEvt = events[events.length - 1] || null;
    document.getElementById('tdLastEventJson').textContent = lastEvt ? JSON.stringify(lastEvt, null, 2) : '// لم يُسجل حدث بعد';
    document.getElementById('tdSnapshotJson').textContent = JSON.stringify(snap, null, 2);
  }

  // v2 mission map (suggestion 5): four stops instead of "Step x / N" — progress without numbers.
  const MAP_STOPS = [
    { label: 'Discover', start: 'scr_situation_1' },
    { label: 'Practise', start: 'scr_rule_anchor' },
    { label: 'Use', start: 'scr_factory' },
    { label: 'Check', start: 'scr_mast_1' }
  ];
  function updateMissionMap(idx, pct) {
    const strip = document.querySelector('.progress-inner');
    if (!strip) return;
    let map = document.getElementById('missionMap');
    if (!map) {
      strip.querySelectorAll('.progress-bar-bg').forEach((el) => { el.hidden = true; });
      map = document.createElement('div');
      map.id = 'missionMap';
      map.className = 'mmap';
      map.innerHTML = `<div class="mmap-track"><div class="mmap-fill" id="mmapFill"></div></div>` +
        MAP_STOPS.map((st, i) => `<div class="mmap-stop" data-i="${i}" style="left:${(i / (MAP_STOPS.length - 1)) * 100}%"><span class="mmap-dot"></span><span class="mmap-label">${esc(st.label)}</span></div>`).join('');
      const label = document.getElementById('progressLabel');
      label.insertAdjacentElement('afterend', map);
    }
    const starts = MAP_STOPS.map((st) => STATE.queue.indexOf(st.start));
    let cur = 0;
    starts.forEach((sIdx, i) => { if (sIdx >= 0 && idx >= sIdx) cur = i; });
    const segStart = starts[cur];
    const segEnd = cur < starts.length - 1 ? starts[cur + 1] : STATE.queue.length - 1;
    const within = segEnd > segStart ? Math.min(1, (idx - segStart) / (segEnd - segStart)) : 1;
    const frac = (cur + within) / (MAP_STOPS.length - 1);
    document.getElementById('mmapFill').style.transform = `scaleX(${Math.min(1, frac).toFixed(4)})`;
    map.querySelectorAll('.mmap-stop').forEach((el, i) => {
      el.classList.toggle('is-done', i < cur || (i === cur && idx === STATE.queue.length - 1));
      el.classList.toggle('is-now', i === cur);
    });
    const breakIdx = STATE.queue.indexOf('scr_mission_break');
    document.getElementById('progressLabel').textContent = breakIdx >= 0 && idx > breakIdx ? 'Mission 2' : 'Mission 1';
    map.setAttribute('aria-label', `${document.getElementById('progressLabel').textContent}: ${MAP_STOPS[cur].label}`);
    void pct;
  }

  // v2.1 intro handoff: while the portal plays, everything around the first picture waits (opacity 0).
  // The portal reveals the picture in its own place, then fades away, and the rest of the screen settles in.
  let introHidden = [];
  function introSurroundings() {
    const img = document.querySelector('[data-intro-target]');
    const els = [];
    let node = img;
    while (node && node !== document.body) {
      const parent = node.parentElement;
      if (!parent) break;
      Array.from(parent.children).forEach((sib) => {
        if (sib === node || /^(SCRIPT|STYLE|IFRAME|TEMPLATE)$/.test(sib.tagName) || sib.id === 'fsToggleBtn' || sib.classList.contains('char-rig-layer')) return;
        els.push(sib);
      });
      node = parent;
    }
    return els.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  }
  function holdForIntro() {
    const f = document.getElementById('introF');
    if (STATE.introDone || !f || f.hidden) return;
    introHidden.forEach((el) => { el.style.opacity = ''; });
    introHidden = introSurroundings();
    introHidden.forEach((el) => { el.style.opacity = '0'; });
  }
  function releaseIntroHold(delaySec) {
    const els = introHidden.filter((el) => el.isConnected);
    introHidden = [];
    if (!els.length) return;
    if (!global.gsap || isReducedMotion()) {
      setTimeout(() => els.forEach((el) => { el.style.transition = 'opacity 240ms ease'; el.style.opacity = ''; }), delaySec * 1000);
      setTimeout(() => els.forEach((el) => { el.style.transition = ''; }), delaySec * 1000 + 300);
      return;
    }
    global.gsap.fromTo(els, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out', stagger: 0.06, delay: delaySec, clearProps: 'opacity' });
  }

  function renderCurrentScreen() {
    updateHud();
    const total = STATE.queue.length;
    const idx = STATE.cursor;
    const scr = getScreenDef(STATE.queue[idx]);
    const pct = Math.round(((idx + 1) / total) * 100);

    updateMissionMap(idx, pct);

    const card = document.getElementById('screenCard');
    const pathType = scr.pathType || (scr.isHots ? 'challenge' : scr.isMastery ? 'mastery' : 'core');
    card.className = 'screen-card theme-' + pathType + (STATE.signFly ? ' is-continuous-scene' : '');
    card.dataset.screenId = scr.id;
    card.dataset.screenType = scr.type;
    card.dataset.pathType = pathType;
    // Lesson Frame (ARCHITECTURE §4.19): every screen is a slide of one registered template; a screen may name its own (`template:`).
    if (global.LessonFrame) global.LessonFrame.apply(card, global.LessonFrame.templateFor(scr.type, scr.template), { animate: false });
    card.innerHTML = '';
    const body = document.createElement('div');
    body.className = 'screen-body';
    card.appendChild(body);

    if (scr.type === 'hero') renderHero(body, scr);
    else if (scr.type === 'situation_trip') renderSituationTrip(body, scr);
    else if (scr.type === 'situation_sign') renderSituationSign(body, scr);
    else if (scr.type === 'machine') renderSentenceStage(body, scr);
    else if (scr.type === 'mcq') renderMcqScreen(body, scr);
    else if (scr.type === 'rule_anchor') renderRuleAnchor(body, scr);
    else if (scr.type === 'interactive_video') renderInteractiveVideo(body, scr);
    else if (scr.type === 'adaptive_sorter') renderAdaptiveSorter(body, scr);
    else if (scr.type === 'adaptive_v3_match') renderAdaptiveV3Match(body, scr);
    else if (scr.type === 'adaptive_challenge') renderAdaptiveChallenge(body, scr);
    else if (scr.type === 'tunnel_match') renderTunnelMatch(body, scr);
    else if (scr.type === 'tile_builder') renderTileBuilder(body, scr);
    else if (scr.type === 'qa_workshop') renderQaWorkshop(body, scr);
    else if (scr.type === 'create_sentence') renderCreateSentence(body, scr);
    else if (scr.type === 'value') renderValueScreen(body, scr);
    else if (scr.type === 'mastery_gate') renderMasteryGate(body, scr);
    else if (scr.type === 'mastery_remedial') renderMasteryRemedial(body, scr);
    else if (scr.type === 'mastery_recheck') renderMasteryRecheck(body, scr);
    else if (scr.type === 'finale') renderFinale(body, scr);
    else if (scr.type === 'check') renderCheckScreen(body, scr);
    else if (scr.type === 'concept') renderConceptCard(body, scr);
    else if (scr.type === 'speak') renderSpeak(body, scr);
    else if (scr.type === 'quick_round') renderQuickRound(body, scr);
    else if (scr.type === 'question_morph') renderQuestionMorph(body, scr);
    else if (scr.type === 'factory') renderFactory(body, scr);
    else if (scr.type === 'mission_break') renderMissionBreak(body, scr);
    else if (scr.type === 'game_embed') renderGameEmbed(body, scr);

    // v2.4 (PEDAGOGY A8): the one written instruction sits directly under the title (LessonKit moves it after every render).
    if (global.LessonKit) { global.LessonKit.placeTaskLine(body); global.LessonKit.watchTaskLines(card); }

    const headBadge = body.querySelector('.screen-head .stage-badge');
    if (headBadge) {
      headBadge.classList.add('badge-' + pathType);
    }

    {
      const head = body.querySelector('.screen-head');
      const badgeEl = head && head.querySelector('.stage-badge');
      if (head && badgeEl) {
        const leftWrap = document.createElement('div');
        leftWrap.style.cssText = 'display:inline-flex;align-items:center;gap:10px;flex-wrap:wrap;';
        head.insertBefore(leftWrap, badgeEl);
        leftWrap.appendChild(badgeEl);
        const hasGuide = screenHasGuideLine(scr);
        const gBtn = document.createElement('button');
        gBtn.type = 'button';
        gBtn.id = 'guideReplayBtn';
        if (hasGuide) {
          gBtn.onclick = () => triggerScreenGuide(scr, true);
        } else {
          gBtn.classList.add('gs-home-quiet');
          gBtn.setAttribute('aria-label', 'Noro lesson companion');
          gBtn.title = 'Noro lesson companion';
        }
        if (global.GuideSpark) {
          leftWrap.appendChild(gBtn);
          global.GuideSpark.attachHome(gBtn);
        } else if (hasGuide) {
          gBtn.className = 'guide-pill-btn';
          gBtn.title = 'Hear tutor instructions & question';
          gBtn.innerHTML = '🧑‍🏫 Guide';
          leftWrap.appendChild(gBtn);
        }
      }
    }

    if (scr.type !== 'hero') {
      const footer = document.createElement('div');
      footer.className = 'card-footer';
      const prev = document.createElement('button');
      prev.type = 'button';
      prev.className = 'btn btn-secondary';
      prev.textContent = '← Back';
      prev.disabled = idx === 0;
      prev.onclick = () => navigate(-1);
      footer.appendChild(prev);

      // v2.1: a fixed slide number (its place in the lesson file), for teachers to point to a slide.
      const boosterIds = Object.keys(DATA.adaptiveBoosters || {});
      const baseNo = DATA.screens.findIndex((d) => d.id === scr.id) + 1;
      const slideNo = baseNo > 0 ? baseNo : (boosterIds.indexOf(scr.id) >= 0 ? DATA.screens.length + boosterIds.indexOf(scr.id) + 1 : 0);
      if (slideNo > 0) {
        const no = document.createElement('span');
        no.className = 'slide-no';
        no.textContent = String(slideNo);
        no.title = 'Slide ' + slideNo;
        no.setAttribute('aria-label', 'Slide ' + slideNo);
        footer.appendChild(no);
      }

      if (idx < total - 1) {
        const readyNext = isScreenReadyForNext(scr);
        const nextWrap = document.createElement('div');
        nextWrap.className = 'next-wrap';
        if (readyNext) {
          nextWrap.insertAdjacentHTML('beforeend', modernPointerHtml('footerNextHand', 'right', 'guide-hand'));
        }
        const next = document.createElement('button');
        next.type = 'button';
        next.className = 'btn btn-primary' + (readyNext ? ' btn-next-ready' : '');
        next.textContent = 'Continue →';
        next.onclick = () => {
        if (scr.id === 'scr_situation_1' && !STATE.signZoomed && typeof STATE.launchTripToSign === 'function') {
          STATE.launchTripToSign();
          return;
        }
        navigate(1);
      };
        nextWrap.appendChild(next);
        footer.appendChild(nextWrap);
      } else {
        const fin = document.createElement('button');
        fin.type = 'button';
        fin.className = 'btn btn-accent';
        fin.textContent = '↺ Practice Again';
        fin.onclick = () => document.getElementById('tdResetBtn').click();
        footer.appendChild(fin);
      }
      card.appendChild(footer);
    }

    renderTelemetryDrawer();
    if (global.LessonFrame && global.LessonFrame.autoFit) global.LessonFrame.autoFit(body);
    choreographFirstEntrance(scr, body);
    holdForIntro();
    triggerScreenGuide(scr, false);
  }

  function refreshFooterNextCue(scr) {
    const footer = document.querySelector('#screenCard .card-footer');
    if (!footer) return;
    const nextWrap = footer.querySelector('.next-wrap');
    if (!nextWrap) return;
    const nextBtn = nextWrap.querySelector('.btn-primary');
    const readyNext = isScreenReadyForNext(scr);
    const hand = nextWrap.querySelector('#footerNextHand');
    if (readyNext && !hand && nextBtn) {
      nextBtn.insertAdjacentHTML('beforebegin', modernPointerHtml('footerNextHand', 'right', 'guide-hand'));
    } else if (!readyNext && hand) {
      hand.remove();
    }
    if (nextBtn) nextBtn.classList.toggle('btn-next-ready', readyNext);
  }

  function init() {
    if (global.LessonFrame) global.LessonFrame.mount({ stage: '#lfStage' });
    const fsBtnInit = document.getElementById('fsToggleBtn');
    if (fsBtnInit) fsBtnInit.onclick = () => { if (fsElement()) exitFullscreen(); else enterFullscreen(); };
    // PEDAGOGY A6: results, telemetry drawer and DB report are for the teacher only (open with ?teacher=1).
    try {
      if (new URLSearchParams(global.location.search).get('teacher') === '1') document.body.classList.add('teacher-mode');
    } catch (e) { /* standalone file:// or sandboxed frame: stay in student mode */ }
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
    const rHud = document.getElementById('replayIntroHudBtn');
    if (rHud) {
      rHud.onclick = () => {
        const f = document.getElementById('introF');
        if (!f) return;
        stopAllAudio();
        clearAsyncVisuals();
        STATE.introDone = false;
        STATE.sitAutoPlayed = false;
        f.hidden = false;
        f.classList.remove('fade-out');
        holdForIntro();
        try { f.contentWindow.postMessage({ ajyalIntroCmd: 'replay' }, '*'); } catch (e) {}
      };
    }
    document.getElementById('tdResetBtn').onclick = () => {
      stopAllAudio();
      clearAsyncVisuals();
      telemetry.reset();
      STATE.queue = DATA.screens.filter((s) => !s.dynamicOnly).map((s) => s.id);
      STATE.cursor = 0;
      STATE.sitAutoPlayed = false;
      STATE.guidedScreens = {};
      STATE.signHeard = false;
      STATE.signZoomed = false;
      STATE.signLinesHeard = {};
      STATE.v3Heard = false;
      STATE.heroPin = null;
      STATE.mcq = {};
      STATE.machine = {};
      STATE.ruleFormula = { slots: [null, null, null, null], poolOrder: [2, 0, 3, 1], attempts: 0, solved: false, demoing: false, activeSlotIdx: -1, msg: null, kind: null };
      STATE.ytSpot = { solved: false, wrongTexts: [], fb: null, kind: null };
      STATE.video = { sceneIdx: 0, playing: false, pausedAtCp: false, progress: 0, solvedCps: {}, cpMsg: null, cpKind: null, sceneStartMs: 0 };
      STATE.sorter = {};
      STATE.v3match = {};
      STATE.challenge = {};
      STATE.tunnel = { selectedLeft: null, matched: {}, msg: null, kind: null, pulseStage: null, pulseUntil: 0 };
      STATE.tiles = {};
      STATE.qa = {};
      STATE.create = { missionIdx: 0, solvedMissions: {}, stepData: {}, msg: null, kind: null };
      STATE.value = { choiceId: null };
      STATE.mastery = { checked: false, initialScore: 0, passedInitial: false, remedialReviewed: false, recheckAttempted: false, recheckPassed: null, finalStatus: null, feedback: null };
      STATE.boostersInjected = new Set();
      STATE.groupMisses = {};
      STATE.quick = {};
      STATE.qmorph = {};
      STATE.factory = null;
      STATE.recheck = null;
      lastAnimatedScreenId = null;
      lastHudSnapshot = { stars: 0, likes: 0, streak: 0 };
      telemetry.track({ stage_id: 'stage_1_hook', activity_id: 'session_reset', action_type: 'lesson_started' });
      renderCurrentScreen();
    };
    document.getElementById('tdDownloadBtn').onclick = () => {
      const blob = new Blob([JSON.stringify({ snapshot: telemetry.getSnapshot(), events: telemetry.events }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ajyal_student_telemetry_EW5_U3_GRAM.json';
      a.click();
      URL.revokeObjectURL(url);
    };

    telemetry.subscribe(() => { updateHud(); renderTelemetryDrawer(); });
    global.addEventListener('message', (e) => {
      if (!e || !e.data || e.data.ajyalIntro !== 'start') return;
      STATE.introDone = true;
      const fsBtn = document.getElementById('fsToggleBtn');
      const hudGroup = document.querySelector('.hud-group');
      if (fsBtn && hudGroup && !fsBtn.classList.contains('in-hud')) {
        fsBtn.classList.add('hud-btn', 'in-hud');
        hudGroup.insertBefore(fsBtn, hudGroup.firstChild);
      }
      syncFsToggle();
      const f = document.getElementById('introF');
      if (f && !f.hidden) {
        f.classList.add('fade-out');
        setTimeout(() => { f.hidden = true; }, 540);
        releaseIntroHold(0.36);
      } else {
        releaseIntroHold(0);
      }
      telemetry.track({ stage_id: 'stage_1_hook', activity_id: 'portal_intro', action_type: 'intro_completed' });
      maybeOfferResume();
      if (typeof onSituationIntroDone === 'function') {
        machineTimers.push(setTimeout(() => {
          if (typeof onSituationIntroDone === 'function') onSituationIntroDone();
        }, 420));
      }
    });
    if (telemetry.events.length === 0) {
      telemetry.track({ stage_id: 'stage_1_hook', activity_id: 'lesson_entry', action_type: 'lesson_started' });
    }
    renderCurrentScreen();
    if (STATE.introDone) maybeOfferResume();
  }

  // v2.4 (ARCHITECTURE §4.13): test hook for the audits, only with ?test=1 in the address.
  if (/[?&]test=1\b/.test(global.location.search)) global.__T = { STATE, DATA, renderCurrentScreen };

  document.addEventListener('DOMContentLoaded', init);
})(window);
