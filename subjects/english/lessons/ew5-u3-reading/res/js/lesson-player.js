/**
 * EW5 Unit 3 Reading & Vocabulary ("Building for Travel") — this lesson's own screens.
 * The shell, navigation, audio, core screens (mcq, value, ajyal_reader, mastery path, finale),
 * SCORM report and teacher drawer come from js/lesson-engine.js (shared; ARCHITECTURE §4.21).
 * Here: the 3D route hook, the prediction, the MPF vocabulary cards, gist scan, reading lab,
 * diagram matcher, fluency, bluff detector, matrix classifier, the adaptive branch and its boosters.
 */
(function (global) {
  'use strict';

  global.LessonEngine.extend(function (E) {
    const {
      STATE, telemetry, machineTimers,
      esc, isReducedMotion, startTimer, elapsedMs, getScreenDef, getSvgIcon, orderedOptions,
      playStudioAudio, showPraise, refreshFooterNextCue, renderCurrentScreen
    } = E;

    E.configure({
      // Noro speaks these clips (the lesson's guide lines and its own intros)
      guideVoice: /_guide$|_intro$|^hook_|^gist_task$|^icq_|^diagram_lab$|^gate_|^recheck_guide$|^finale_celebrate$/
    });

    E.addIcons({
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
    });

    E.addState(() => ({
      hookPlayed: false,
      prediction: null,
      routeHook: { tested: {}, activeRoute: null },
      vocab: {},
      vocabCard: {},
      gist: { peekOpen: false, attempts: 0, wrongTexts: [], solved: false, locked: false, fb: null, kind: null },
      readLab: {},       // scrId -> { qIdx, activeTabId, activeHotspotId, simMode, solvedQs, wrongTexts, fb, kind }
      diagram: { activeSlot: 0, placed: {}, usedWords: {}, wrongMsg: null, okMsg: null },
      fluency: { picked: {}, peeked: {}, solved: {}, attempts: 0, wrongCount: 0, hintUsedCount: 0 },
      vocabPersonalise: { choices: {}, activeWord: null, matched: {}, fb: null },
      bluff: { solved: {}, peeked: {}, wrongCount: 0, hintUsedCount: 0, fb: {} },
      matrix: { activeCard: null, placed: {}, fb: null, fbKind: null },
      scanner: {},       // itemId -> { solved, wrongTokens, fb }
      challenge: {},     // scrId -> { activeIdx, solved, wrongTexts, fb, kind }
      hots: {},          // scrId -> { activeIdx, solved, wrongTexts, fb, kind }
      branchInjected: null
    }));

    let animRafId = null;
    E.on('clearVisuals', () => {
      if (animRafId) { cancelAnimationFrame(animRafId); animRafId = null; }
    });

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
    function maybeEvaluateBranchAfterFluency(scr) {
      if (!scr || scr.id !== 'scr_fluency_tf' || STATE.branchInjected) return;
      const fIdx = STATE.queue.indexOf('scr_fluency_tf');
      if (fIdx < 0) return;

      // Count mistakes/struggles across pre-reading vocab CCQ, reading labs, diagram, and fluency
      const mcqMistakes = Object.values(STATE.mcq).reduce((n, r) => n + Math.max(0, (r.wrongTexts || []).length), 0);
      const readWrong = Object.values(STATE.readLab).reduce((n, r) => n + Object.keys(r.wrongTexts || {}).length, 0);
      const fluencyErrors = STATE.fluency.wrongCount + STATE.fluency.hintUsedCount + STATE.bluff.wrongCount + STATE.bluff.hintUsedCount;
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

    // 1. Creative Reading Hook — Embedded Ajyal SimBoard 3D (v2.4)
    let hookSimInstance = null;
    let diagramSimInstance = null;
    function destroyHookSim3D() {
      if (hookSimInstance) {
        try { hookSimInstance.destroy(); } catch (e) {}
        hookSimInstance = null;
      }
      if (diagramSimInstance) {
        try { diagramSimInstance.destroy(); } catch (e) {}
        diagramSimInstance = null;
      }
    }

    function renderHookValley(body, scr) {
      startTimer(scr.id);
      destroyHookSim3D();

      body.innerHTML = `
        <div class="screen-head">
          <span class="stage-badge badge-core">${esc(scr.badge)}</span>
          <span class="cue-pill">${esc(scr.cue)}</span>
        </div>
        <h2 class="screen-title">${esc(scr.title)}</h2>
        <div id="hookSim3DMount"></div>
      `;

      const mountEl = body.querySelector('#hookSim3DMount');
      if (global.SimBoard3D && global.SIM_SCENARIO_U3_READING) {
        hookSimInstance = global.SimBoard3D.mount(mountEl, global.SIM_SCENARIO_U3_READING, {
          onRun: (ev) => {
            telemetry.track({
              stage_id: scr.stage_id,
              activity_id: scr.id,
              objective_id: scr.objective_id,
              action_type: 'sim_route_tested',
              is_correct: ev.outcome.status === 'success',
              response_payload: { selection: ev.selection, status: ev.outcome.status, totalMins: ev.outcome.totalMins },
              duration_ms: elapsedMs(scr.id)
            });
          },
          onGoalReached: () => {
            STATE.routeHook.tested.shortcut = true;
            showPraise('45 Minutes — Goal Reached!', true);
            refreshFooterNextCue(scr);
          }
        });
      }

      // Bind Noro header replay medallion directly to SimBoard3D voice-synced intro highlights!
      setTimeout(() => {
        const gBtn = document.getElementById('guideReplayBtn');
        if (gBtn && hookSimInstance) {
          gBtn.onclick = () => hookSimInstance.playIntro();
        }
      }, 0);

      E.setIntroDone(() => {
        if (STATE.queue[STATE.cursor] === scr.id && !STATE.hookPlayed && hookSimInstance) {
          STATE.hookPlayed = true;
          hookSimInstance.playIntro();
        }
      });
      if (STATE.introDone && !STATE.hookPlayed && hookSimInstance) {
        STATE.hookPlayed = true;
        hookSimInstance.playIntro();
      }
    }

    // 2. Before Reading — Blueprint Prediction (no roadside sign)
    function renderHookSignPredict(body, scr) {
      startTimer(scr.id);
      const chosen = (scr.options || []).find((o) => o.id === STATE.prediction);

      body.innerHTML = `
        <div class="screen-head">
          <span class="stage-badge badge-core">${esc(scr.badge)}</span>
          <span class="cue-pill">${esc(scr.cue)}</span>
        </div>
        <h2 class="screen-title">${esc(scr.title)}</h2>
        <div class="predict-split">
          <div class="blueprint-fact-panel">
            <div class="blueprint-kicker">📐 Unit 3 Reading Blueprint</div>
            <h3 class="blueprint-book-title">Building for travel</h3>
            <div class="blueprint-stat-box">
              ${scr.factImage ? `
                <figure class="blueprint-fact-figure">
                  <img src="${esc(scr.factImage)}" alt="${esc(scr.factImageCaption || 'World record photo')}" class="blueprint-fact-img" />
                  ${scr.factImageCaption ? `<figcaption class="blueprint-fact-cap">${esc(scr.factImageCaption)}</figcaption>` : ''}
                </figure>
              ` : ''}
              <span class="norway-badge">🌍 ${esc(scr.factBadge)}</span>
              <p class="blueprint-fact-text">“${esc(scr.factText)}”</p>
              <button type="button" class="audio-btn" id="predictFactBtn">🔊 Hear World Record Fact</button>
            </div>
            <div class="blueprint-preview-chips">
              <span>🚇 Tunnels under mountains &amp; sea</span>
              <span>🌉 Three types of bridges</span>
            </div>
          </div>
          <div class="predict-right">
            <p class="q-prompt-lg">${esc(scr.prompt)}</p>
            <div class="options-col" id="predictOpts"></div>
            ${chosen ? `<div class="feedback-box ok" style="margin-top:10px;"><span>🧭</span><div>${esc(chosen.feedback)}</div></div>` : ''}
          </div>
        </div>
      `;

      body.querySelector('#predictFactBtn').onclick = (e) => playStudioAudio(scr.factAudio, e.currentTarget, { mode: 'user' });

      const col = body.querySelector('#predictOpts');
      orderedOptions(scr.id, scr.options, scr).forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'opt-btn' + (STATE.prediction === opt.id ? ' correct' : '');
        btn.innerHTML = `<span class="opt-btn-inner"><span class="opt-svg-icon">${getSvgIcon(opt.icon)}</span><span>${esc(opt.label)}</span></span>`;
        btn.onclick = () => {
          STATE.prediction = opt.id;
          telemetry.track({
            stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id,
            action_type: 'prediction_selected', is_correct: true,
            response_payload: { prediction_id: opt.id, label: opt.label }, duration_ms: elapsedMs(scr.id)
          });
          renderCurrentScreen();
        };
        col.appendChild(btn);
      });
    }

    // 3a. Single Clean MPF Flip-Card per Slide (Global v4 Standard)
    // Beat 1: Meaning + Noro Visual Cues | Beat 2: 3 Color Squares | Beat 3: Listen 3x + Record & Compare | Beat 4: Back Form + Syllable Sweep + 1-Tap CCQ
    let mpfSeqToken = 0;
    let mpfSeqAudio = null;
    let mpfCueTimers = [];
    let mpfRecorder = null;
    let mpfRecStream = null;
    let mpfRecStopTimer = null;
    let mpfRecCountdownTimer = null;

    function cancelMpfSequence() {
      mpfSeqToken += 1;
      mpfCueTimers.forEach((tid) => clearTimeout(tid));
      mpfCueTimers = [];
      const _hg = document.getElementById('guideReplayBtn'); if (_hg) _hg.classList.remove('is-noro-out');
      const _nf = document.getElementById('mpfNoroFlyer'); if (_nf) _nf.classList.remove('is-flying');
      if (mpfSeqAudio) {
        try { mpfSeqAudio.pause(); mpfSeqAudio.currentTime = 0; } catch (e) {}
        mpfSeqAudio = null;
      }
      if (mpfRecStopTimer) { clearTimeout(mpfRecStopTimer); mpfRecStopTimer = null; }
      if (mpfRecCountdownTimer) { clearInterval(mpfRecCountdownTimer); mpfRecCountdownTimer = null; }
      if (mpfRecorder && mpfRecorder.state === 'recording') {
        try { mpfRecorder.stop(); } catch (e) {}
      }
      if (mpfRecStream) {
        try { mpfRecStream.getTracks().forEach((t) => t.stop()); } catch (e) {}
        mpfRecStream = null;
      }
    }

    function playMpfClipUrl(key) {
      return new Promise((resolve) => {
        if (mpfSeqAudio) {
          try { mpfSeqAudio.pause(); mpfSeqAudio.currentTime = 0; } catch (e) {}
        }
        const a = new Audio(`audio/${key}.mp3`);
        mpfSeqAudio = a;
        a.onended = () => resolve();
        a.onerror = () => resolve();
        a.play().catch(() => resolve());
      });
    }

    function playBlobUrl(url) {
      return new Promise((resolve) => {
        if (mpfSeqAudio) {
          try { mpfSeqAudio.pause(); mpfSeqAudio.currentTime = 0; } catch (e) {}
        }
        const a = new Audio(url);
        mpfSeqAudio = a;
        a.onended = () => resolve();
        a.onerror = () => resolve();
        a.play().catch(() => resolve());
      });
    }

    function renderVocabMpfCard(body, scr) {
      startTimer(scr.id);
      cancelMpfSequence();
      const c = scr.card;
      const sq = c.soundQuiz;
      if (!STATE.vocabCard[scr.id]) {
        STATE.vocabCard[scr.id] = {
          autoPlayedStep1: false,
          meaningSolved: false,
          meaningHint: null,
          meaningWrongText: null,
          soundPicked: null,
          soundRevealed: false,
          autoPlayedSeq: false,
          listenCount: 0,
          isRecording: false,
          recordedUrl: null,
          micFallback: false,
          voiceDone: false,
          flipped: false,
          ccqSolved: false,
          misses: 0,
          wrongHint: null,
          selectedText: null,
          feedback: null
        };
      }
      const st = STATE.vocabCard[scr.id];
      const parts = c.syllableParts || [{ text: c.word, strong: true }];

      // Single dynamic bit-by-bit instruction at top (zero repetition inside card)
      let dynamicCue = 'Look closely at the picture and choose the meaning.';
      if (st.flipped) dynamicCue = 'Read the word and answer the quick check.';
      else if (st.soundRevealed && st.voiceDone) dynamicCue = 'Compare your voice with the teacher, then flip to see the word.';
      else if (st.soundRevealed && st.listenCount >= 3) dynamicCue = 'Now record your voice saying the word.';
      else if (st.soundRevealed) dynamicCue = 'Tap the glowing square to listen 3 times before recording.';
      else if (st.meaningSolved) dynamicCue = 'Listen to the three words and tap the matching square.';

      const stressDotsHtml = parts.map((sp, i) => `
        <span class="mpf-s-dot ${sp.strong ? 'is-strong' : 'is-weak'}" data-dot-idx="${i}" aria-hidden="true"></span>
      `).join('');

      const formChipsHtml = parts.map((sp, i) => `
        <span class="mpf-s-syl ${sp.strong ? 'is-strong' : 'is-weak'}">${esc(sp.text)}</span>${i < parts.length - 1 ? '<span class="mpf-s-sep" aria-hidden="true">·</span>' : ''}
      `).join('');

      const clineHtml = c.cline ? `
        <div class="mpf-s-cline-inline" aria-label="Size scale">
          ${c.cline.map((step) => `
            <div class="mpf-s-cline-step ${step.active ? 'is-target' : ''}">
              <span class="mpf-s-cline-bar lvl-${step.level}"></span>
              <span class="mpf-s-cline-lbl">${esc(step.label)}</span>
            </div>
          `).join('')}
        </div>
      ` : '';

      const rawMOpts = c.meaningChoices || [];
      const orderedMOpts = orderedOptions(scr.id + '_m', rawMOpts, scr);
      const meaningChoicesHtml = orderedMOpts.map((opt) => {
        const cls = 'mpf-s-m-btn' + (st.meaningWrongText === opt.text ? ' is-wrong' : '');
        return `<button type="button" class="${cls}" data-m-text="${esc(opt.text)}">${esc(opt.text)}</button>`;
      }).join('');

      const squaresHtml = (sq.options || []).map((opt, idx) => {
        const isWinner = st.soundRevealed && idx === sq.correctIdx;
        const isDimmed = st.soundRevealed && idx !== sq.correctIdx;
        const isWrongTap = st.soundRevealed && st.soundPicked === idx && idx !== sq.correctIdx;
        const cls = `mpf-sq mpf-sq-${opt.color}${isWinner ? ' is-winner' : ''}${isDimmed ? ' is-dimmed' : ''}${isWrongTap ? ' is-wrong-pick' : ''}`;
        return `
          <button type="button" class="${cls}" data-sq-idx="${idx}" aria-label="${isWinner ? 'Tap to hear word again' : esc(opt.label)}" ${isDimmed ? 'disabled' : ''}>
            <span class="mpf-sq-shape" aria-hidden="true">${esc(opt.shape)}</span>
            ${isWinner ? `<span class="mpf-sq-dots" id="mpfWinDots">${stressDotsHtml}</span><span class="mpf-sq-tap-hint">🔊 Tap</span>` : '<span class="mpf-sq-wave" aria-hidden="true">🔊</span>'}
          </button>
        `;
      }).join('');

      const listenPipsHtml = [1, 2, 3].map((n) =>
        `<span class="mpf-listen-pip${st.listenCount >= n ? ' is-done' : ''}" aria-hidden="true"></span>`
      ).join('');

      let studioHtml = '';
      if (st.soundRevealed) {
        if (st.listenCount < 3) {
          studioHtml = `
            <div class="mpf-studio-box">
              <div class="mpf-listen-row">
                <span class="mpf-listen-lbl">Listen ${st.listenCount} / 3</span>
                <div class="mpf-listen-pips">${listenPipsHtml}</div>
              </div>
              <p class="mpf-studio-note">Tap the glowing square to hear it ${3 - st.listenCount} more time${3 - st.listenCount === 1 ? '' : 's'}.</p>
            </div>
          `;
        } else if (!st.voiceDone) {
          studioHtml = st.micFallback ? `
            <div class="mpf-studio-box is-ready">
              <p class="mpf-studio-note">No microphone detected — say the word aloud with the teacher!</p>
              <button type="button" class="mpf-rec-btn is-fallback" id="mpfSaidAloudBtn">🗣️ I said it aloud!</button>
            </div>
          ` : `
            <div class="mpf-studio-box is-ready">
              <div class="mpf-listen-row">
                <span class="mpf-listen-lbl">✓ 3 / 3 Listens</span>
                <div class="mpf-listen-pips">${listenPipsHtml}</div>
              </div>
              <button type="button" class="mpf-rec-btn${st.isRecording ? ' is-recording' : ''}" id="mpfRecBtn">
                <span>${st.isRecording ? '⏹ Stop Recording…' : '🎙️ Record My Voice'}</span>
              </button>
            </div>
          `;
        } else {
          studioHtml = `
            <div class="mpf-compare-row">
              <button type="button" class="mpf-cmp-btn is-teacher" id="mpfCmpTeacher">🔊 Teacher</button>
              ${st.recordedUrl ? '<button type="button" class="mpf-cmp-btn is-mine" id="mpfCmpMine">🎙️ You</button>' : '<span class="mpf-cmp-done">✓ Spoken aloud</span>'}
              ${st.recordedUrl ? '<button type="button" class="mpf-cmp-retry" id="mpfRecBtn" title="Record again">↻</button>' : ''}
            </div>
            <button type="button" class="mpf-s-flip-btn is-ready" id="mpfFlipToBack">
              <span>Flip to See Word</span>
              <span aria-hidden="true">↻</span>
            </button>
          `;
        }
      }

      const rawOpts = (c.ccq && c.ccq.options) || [];
      const orderedOpts = orderedOptions(scr.id + '_ccq', rawOpts, scr);
      const ccqBtnsHtml = orderedOpts.map((opt) => {
        let cls = 'mpf-s-ccq-btn';
        if (st.ccqSolved && opt.isCorrect) cls += ' is-correct';
        else if (st.misses >= 2 && opt.isCorrect) cls += ' is-guided';
        else if (st.selectedText === opt.text && !opt.isCorrect) cls += ' is-wrong';
        return `<button type="button" class="${cls}" data-ccq-text="${esc(opt.text)}" ${st.ccqSolved ? 'disabled' : ''}>${esc(opt.text)}</button>`;
      }).join('');

      const step2PromptHtml = sq.meaningPhrase
        ? esc(sq.question).replace(
            new RegExp('(' + esc(sq.meaningPhrase).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'i'),
            '<mark class="mpf-m-hl" id="mpfMeaningMark" title="Tap to hear meaning">$1</mark>'
          )
        : esc(sq.question);

      const frontActionHtml = !st.meaningSolved ? `
        <p class="mpf-s-clue">${esc(c.meaningQuestion)}</p>
        ${clineHtml}
        <div class="mpf-s-m-row">${meaningChoicesHtml}</div>
        ${st.meaningHint ? `<div class="mpf-s-fb is-hint">💡 ${esc(st.meaningHint)}</div>` : ''}
      ` : `
        <div class="mpf-s-step2-head">
          <p class="mpf-s-clue is-compact" id="mpfStep2Prompt">${step2PromptHtml}</p>
          ${st.soundRevealed ? '<button type="button" class="mpf-m-replay-chip" id="mpfHearMeaningBtn" title="Hear meaning again">🔊 Meaning</button>' : ''}
        </div>
        <div class="mpf-sq-row" id="mpfSqRow">${squaresHtml}</div>
        ${!st.soundRevealed ? `
          <div class="mpf-sq-tools">
            <button type="button" class="mpf-sq-replay" id="mpfReplayAllBtn">🔊 Hear all 3 again</button>
          </div>
        ` : `<div class="mpf-voice-zone" id="mpfVoiceZone">${studioHtml}</div>`}
      `;

      body.innerHTML = `
        <div class="screen-head">
          <span class="stage-badge badge-${esc(scr.pathType || 'core')}">${esc(scr.badge)}</span>
          <span class="cue-pill" id="mpfDynamicCue">${esc(dynamicCue)}</span>
        </div>
        <div class="mpf-s-stage">
          <div class="mpf-s-scene">
            <div class="mpf-s-inner${st.flipped ? ' is-flipped' : ''}" id="mpfSingleInner">
              <div class="mpf-s-face mpf-s-front">
                <div class="mpf-s-media" id="mpfMediaStage">
                  <img src="${esc(c.image)}" alt="Visual clue" />
                  <div class="mpf-cue-ring" id="mpfCueRing" aria-hidden="true"></div>
                  <div class="mpf-noro-flyer" id="mpfNoroFlyer" aria-hidden="true">
                    <luminous-sprite id="mpfNoroSprite" class="gs-noro" size="74" state="speaking" motion-style="playful" theme="light"></luminous-sprite>
                  </div>
                
                </div>
                <div class="mpf-s-front-panel">
                  ${frontActionHtml}
                </div>
              </div>
              <div class="mpf-s-face mpf-s-back">
                <div class="mpf-s-back-top">
                  <button type="button" class="mpf-s-back-link" id="mpfFlipToFront">↺ Picture</button>
                  <button type="button" class="mpf-s-replay-btn" id="mpfReplayBtn">🔊 Replay</button>
                </div>
                <button type="button" class="mpf-s-word-hero" id="mpfWordHeroBtn" aria-label="Tap to hear ${esc(c.word)} by syllable">
                  <span class="mpf-s-hero-syls">${formChipsHtml}</span>
                  <span class="mpf-s-hero-spk" aria-hidden="true">🔊</span>
                </button>
                <div class="mpf-s-ccq-box">
                  <p class="mpf-s-ccq-q">${esc(c.ccq.question).replace(new RegExp('\\b(' + esc(c.word) + '(?:s|es|ed|ing)?)\\b', 'i'), '<mark class="mpf-ccq-hl">$1</mark>')}</p>
                  <div class="mpf-s-ccq-row">${ccqBtnsHtml}</div>
                  ${st.wrongHint && !st.ccqSolved ? `<div class="mpf-s-fb is-hint">💡 ${esc(st.wrongHint)}</div>` : ''}
                  ${st.ccqSolved && st.feedback ? `<div class="mpf-s-fb is-ok">✓ ${esc(st.feedback)}</div>` : ''}
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      // Sync LessonKit dynamic task line if it hoisted .cue-pill
      const hoistedTaskLine = document.querySelector('.task-line');
      if (hoistedTaskLine) hoistedTaskLine.textContent = dynamicCue;

      function runStep1GuideCues() {
        cancelMpfSequence();
        const tok = mpfSeqToken;
        const ring = body.querySelector('#mpfCueRing');
        const noro = body.querySelector('#mpfNoroFlyer');
        const headerHome = document.getElementById('guideReplayBtn');
        const cues = c.visualCues || [];
        const noroSp = body.querySelector('#mpfNoroSprite');
        if (headerHome) headerHome.classList.add('is-noro-out');
        if (noro) {
          noro.style.left = '14%';
          noro.style.top = '14%';
          noro.classList.add('is-flying');
          if (noroSp) noroSp.setAttribute('state', 'speaking');
        }
        if (ring && cues.length) {
          cues.forEach((cue) => {
            const tid = setTimeout(() => {
              if (tok !== mpfSeqToken) return;
              ring.style.left = cue.x + '%';
              ring.style.top = cue.y + '%';
              ring.style.width = cue.size + 'px';
              ring.style.height = cue.size + 'px';
              ring.classList.add('is-active');
              if (noro) {
                const nx = Math.max(12, Math.min(86, cue.x - 10));
                const ny = Math.max(12, Math.min(82, cue.y - 14));
                noro.style.left = nx + '%';
                noro.style.top = ny + '%';
              }
            }, cue.t);
            mpfCueTimers.push(tid);
          });
        }
        if (c.step1Audio) {
          playMpfClipUrl(c.step1Audio).then(() => {
            if (tok === mpfSeqToken) {
              if (ring) ring.classList.remove('is-active');
              if (noro) noro.classList.remove('is-flying');
              if (headerHome) headerHome.classList.remove('is-noro-out');
              if (noroSp) noroSp.setAttribute('state', 'idle');
            }
          });
        }
      }

      async function runThreeSquareSequence(includePrompt) {
        cancelMpfSequence();
        const tok = mpfSeqToken;
        if (includePrompt && sq.promptAudio) {
          await playMpfClipUrl(sq.promptAudio);
          if (tok !== mpfSeqToken) return;
        }
        for (let i = 0; i < sq.options.length; i++) {
          if (tok !== mpfSeqToken) return;
          const btn = body.querySelector(`.mpf-sq[data-sq-idx="${i}"]`);
          if (btn) btn.classList.add('is-speaking');
          await playMpfClipUrl(sq.options[i].audio);
          if (btn) btn.classList.remove('is-speaking');
          if (tok !== mpfSeqToken) return;
          await new Promise((r) => setTimeout(r, 240));
        }
      }

      function pulseWinningDots() {
        const dots = body.querySelectorAll('#mpfWinDots .mpf-s-dot');
        dots.forEach((d, idx) => {
          d.classList.remove('is-pulse');
          setTimeout(() => d.classList.add('is-pulse'), idx * 200 + 80);
          setTimeout(() => d.classList.remove('is-pulse'), idx * 200 + 620);
        });
      }

      function playMeaningExplanation() {
        cancelMpfSequence();
        const mark = body.querySelector('#mpfMeaningMark');
        if (mark) mark.classList.add('is-speaking-m');
        const hb = document.getElementById('guideReplayBtn'); if (hb) hb.classList.add('is-speaking');
        playMpfClipUrl(sq.revealAudio).then(() => {
          if (mark) mark.classList.remove('is-speaking-m');
          if (hb) hb.classList.remove('is-speaking');
        });
      }

      function playWordWithSyllableSweep() {
        cancelMpfSequence();
        const targetKey = (sq.options[sq.correctIdx] && sq.options[sq.correctIdx].audio) || c.audio;
        playMpfClipUrl(targetKey);
        const syls = body.querySelectorAll('#mpfWordHeroBtn .mpf-s-syl');
        const stepMs = syls.length >= 3 ? 210 : (syls.length === 2 ? 260 : 420);
        syls.forEach((el, i) => {
          el.classList.remove('is-active-syl');
          setTimeout(() => el.classList.add('is-active-syl'), i * stepMs + 60);
          setTimeout(() => el.classList.remove('is-active-syl'), (i + 1) * stepMs + 160);
        });
      }

      // Auto-run Step 1 Noro visual-pointing + Sulafat voice on entry
      if (!st.meaningSolved && !st.autoPlayedStep1) {
        st.autoPlayedStep1 = true;
        setTimeout(() => runStep1GuideCues(), 260);
      }
      setTimeout(() => {
        const headerBtn = document.getElementById('guideReplayBtn');
        if (headerBtn) {
          headerBtn.title = 'Tap Noro to hear again';
          headerBtn.onclick = () => {
            if (!st.meaningSolved) runStep1GuideCues();
            else if (!st.soundRevealed) runThreeSquareSequence(true);
            else if (!st.flipped) playMeaningExplanation();
            else playWordWithSyllableSweep();
          };
        }
      }, 0);

      // Beat 1: Meaning Discovery handlers
      body.querySelectorAll('.mpf-s-m-btn').forEach((btn) => {
        btn.onclick = () => {
          const chosen = rawMOpts.find((o) => o.text === btn.dataset.mText);
          if (!chosen) return;
          if (chosen.isCorrect) {
            cancelMpfSequence();
            st.meaningSolved = true;
            st.meaningHint = null;
            st.meaningWrongText = null;
            st.autoPlayedSeq = false;
            if (typeof showPraise === 'function') showPraise('Spot on!', false);
            renderCurrentScreen();
          } else {
            st.meaningWrongText = chosen.text;
            st.meaningHint = chosen.hint || 'Look closely at the picture and try again.';
            renderCurrentScreen();
          }
        };
      });

      // Beat 2: Auto-run 3-square voice sequence once right when Step 2 opens
      if (st.meaningSolved && !st.soundRevealed && !st.autoPlayedSeq) {
        st.autoPlayedSeq = true;
        setTimeout(() => runThreeSquareSequence(true), 240);
      }

      const hearMeaningBtn = body.querySelector('#mpfHearMeaningBtn');
      if (hearMeaningBtn) hearMeaningBtn.onclick = () => playMeaningExplanation();
      const meaningMark = body.querySelector('#mpfMeaningMark');
      if (meaningMark && st.soundRevealed) {
        meaningMark.classList.add('is-clickable');
        meaningMark.onclick = () => playMeaningExplanation();
      }
      const replayAll = body.querySelector('#mpfReplayAllBtn');
      if (replayAll) replayAll.onclick = () => runThreeSquareSequence(false);

      // Beat 2 & 3: Color-Square Tap -> Reveal (listen 1/3), then Winner Tap increments to 3/3
      body.querySelectorAll('.mpf-sq').forEach((btn) => {
        btn.onclick = () => {
          const picked = Number(btn.dataset.sqIdx);
          if (st.soundRevealed) {
            if (picked === sq.correctIdx) {
              cancelMpfSequence();
              const needRerender = st.listenCount < 3;
              if (st.listenCount < 3) st.listenCount += 1;
              if (needRerender) {
                renderCurrentScreen();
                setTimeout(() => {
                  playMpfClipUrl(sq.options[sq.correctIdx].audio);
                  const dts = document.querySelectorAll('#mpfWinDots .mpf-s-dot');
                  dts.forEach((d, idx) => {
                    setTimeout(() => d.classList.add('is-pulse'), idx * 200 + 80);
                    setTimeout(() => d.classList.remove('is-pulse'), idx * 200 + 620);
                  });
                }, 80);
              } else {
                playMpfClipUrl(sq.options[sq.correctIdx].audio);
                pulseWinningDots();
              }
            }
            return;
          }
          cancelMpfSequence();
          st.soundPicked = picked;
          st.soundRevealed = true;
          st.listenCount = 1;
          renderCurrentScreen();
          setTimeout(() => {
            const mark = document.querySelector('#mpfMeaningMark');
            if (mark) mark.classList.add('is-speaking-m');
            playMpfClipUrl(sq.revealAudio).then(() => {
              if (mark) mark.classList.remove('is-speaking-m');
            });
            const winDots = document.querySelectorAll('#mpfWinDots .mpf-s-dot');
            winDots.forEach((d, idx) => {
              setTimeout(() => d.classList.add('is-pulse'), idx * 200 + 120);
              setTimeout(() => d.classList.remove('is-pulse'), idx * 200 + 700);
            });
          }, 120);
        };
      });

      // Beat 3: Mandatory Record & Compare (with automatic graceful LMS fallback)
      const recBtn = body.querySelector('#mpfRecBtn');
      if (recBtn) {
        recBtn.onclick = async () => {
          if (st.isRecording && mpfRecorder && mpfRecorder.state === 'recording') {
            try { mpfRecorder.stop(); } catch (e) {}
            return;
          }
          cancelMpfSequence();
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
            st.micFallback = true;
            renderCurrentScreen();
            return;
          }
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mpfRecStream = stream;
            const chunks = [];
            const mr = new MediaRecorder(stream);
            mpfRecorder = mr;
            st.isRecording = true;
            let secsLeft = 5;
            const voiceZone = body.querySelector('#mpfVoiceZone');
            if (voiceZone) {
              voiceZone.innerHTML = `
                <div class="mpf-studio-box is-recording-box">
                  <button type="button" class="mpf-rec-btn is-recording" id="mpfStopRecBtn">
                    <span>⏹ Recording… 5s (tap to finish)</span>
                  </button>
                </div>
              `;
              const stopBtn = voiceZone.querySelector('#mpfStopRecBtn');
              if (stopBtn) stopBtn.onclick = () => { if (mr.state === 'recording') try { mr.stop(); } catch (e) {} };
            }
            mpfRecCountdownTimer = setInterval(() => {
              secsLeft -= 1;
              const sb = body.querySelector('#mpfStopRecBtn');
              if (secsLeft > 0 && sb) {
                sb.innerHTML = `<span>⏹ Recording… ${secsLeft}s (tap to finish)</span>`;
              }
            }, 1000);
            mr.ondataavailable = (ev) => { if (ev.data && ev.data.size) chunks.push(ev.data); };
            mr.onstop = () => {
              st.isRecording = false;
              if (mpfRecStopTimer) { clearTimeout(mpfRecStopTimer); mpfRecStopTimer = null; }
              if (mpfRecCountdownTimer) { clearInterval(mpfRecCountdownTimer); mpfRecCountdownTimer = null; }
              try { stream.getTracks().forEach((t) => t.stop()); } catch (e) {}
              mpfRecStream = null;
              if (chunks.length) {
                const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
                if (st.recordedUrl) try { URL.revokeObjectURL(st.recordedUrl); } catch (e) {}
                st.recordedUrl = URL.createObjectURL(blob);
              }
              st.voiceDone = true;
              renderCurrentScreen();
            };
            mr.start();
            mpfRecStopTimer = setTimeout(() => {
              if (mr.state === 'recording') try { mr.stop(); } catch (e) {}
            }, 5000);
          } catch (err) {
            st.isRecording = false;
            st.micFallback = true;
            renderCurrentScreen();
          }
        };
      }

      const saidAloudBtn = body.querySelector('#mpfSaidAloudBtn');
      if (saidAloudBtn) {
        saidAloudBtn.onclick = () => {
          st.voiceDone = true;
          renderCurrentScreen();
          setTimeout(() => playMpfClipUrl(sq.options[sq.correctIdx].audio), 100);
        };
      }

      const cmpTeacher = body.querySelector('#mpfCmpTeacher');
      if (cmpTeacher) {
        cmpTeacher.onclick = () => {
          cancelMpfSequence();
          playMpfClipUrl(sq.options[sq.correctIdx].audio);
          pulseWinningDots();
        };
      }
      const cmpMine = body.querySelector('#mpfCmpMine');
      if (cmpMine && st.recordedUrl) {
        cmpMine.onclick = () => {
          cancelMpfSequence();
          playBlobUrl(st.recordedUrl);
        };
      }

      // Beat 4: Flip to Back (Written Form + Syllable Sweep + 1-Tap CCQ)
      const flipToBack = body.querySelector('#mpfFlipToBack');
      if (flipToBack) {
        flipToBack.onclick = () => {
          cancelMpfSequence();
          st.flipped = true;
          renderCurrentScreen();
          setTimeout(() => playWordWithSyllableSweep(), 420);
        };
      }
      const flipToFront = body.querySelector('#mpfFlipToFront');
      if (flipToFront) {
        flipToFront.onclick = () => {
          st.flipped = false;
          renderCurrentScreen();
        };
      }
      const wordHeroBtn = body.querySelector('#mpfWordHeroBtn');
      if (wordHeroBtn) wordHeroBtn.onclick = () => playWordWithSyllableSweep();
      const replayBtn = body.querySelector('#mpfReplayBtn');
      if (replayBtn) replayBtn.onclick = () => playWordWithSyllableSweep();

      body.querySelectorAll('.mpf-s-ccq-btn').forEach((btn) => {
        btn.onclick = () => {
          if (st.ccqSolved) return;
          const chosenText = btn.dataset.ccqText;
          const opt = rawOpts.find((o) => o.text === chosenText);
          if (!opt) return;
          st.selectedText = chosenText;
          if (opt.isCorrect) {
            st.ccqSolved = true;
            st.wrongHint = null;
            st.feedback = opt.feedback || 'Correct!';
            if (typeof showPraise === 'function') showPraise('Spot on!', false);
            telemetry.track({
              stage_id: scr.stage_id,
              activity_id: scr.id,
              objective_id: scr.objective_id,
              action_type: 'attempt_submitted',
              attempt_number: st.misses + 1,
              used_hint: st.misses > 0,
              is_correct: true,
              duration_ms: elapsedMs(scr.id)
            });
            renderCurrentScreen();
          } else {
            st.misses += 1;
            st.wrongHint = opt.hint || 'Check the picture on the front and try again.';
            telemetry.track({
              stage_id: scr.stage_id,
              activity_id: scr.id,
              objective_id: scr.objective_id,
              action_type: 'attempt_submitted',
              attempt_number: st.misses,
              used_hint: st.misses > 1,
              is_correct: false,
              duration_ms: elapsedMs(scr.id)
            });
            renderCurrentScreen();
          }
        };
      });
    }

    // 3. Interactive MPF (Meaning -> Pronunciation -> Form) 3D Flip-Cards
    function renderVocabShowcase(body, scr) {
      startTimer(scr.id);
      const cards = scr.cards || [];
      const flippedCount = cards.filter((c) => STATE.vocab[c.id] && STATE.vocab[c.id].flipped).length;
      const slots = global.LessonKit ? global.LessonKit.slotsHtml(flippedCount, cards.length, 'Words discovered') : '';

      const cardsHtml = cards.map((c) => {
        if (!STATE.vocab[c.id]) STATE.vocab[c.id] = { flipped: false, heard: false, wrongHint: null };
        const st = STATE.vocab[c.id];
        const highlightedEx = c.useSentence.replace(
          new RegExp(`\\b(${c.word})\\b`, 'gi'),
          '<mark class="mpf-hl">$1</mark>'
        );
        const sylBubbles = (c.syllableParts || [{ text: c.word, strong: true }]).map((sp) => `
          <button type="button" class="mpf-syl-pill ${sp.strong ? 'is-strong' : 'is-weak'}" data-hear="${esc(c.id)}" title="Tap to hear stress">
            <span class="mpf-syl-dot" aria-hidden="true">${sp.strong ? '●' : '•'}</span>
            <span>${esc(sp.text)}</span>
          </button>
        `).join('');

        return `
          <div class="mpf-card-scene" data-card-id="${esc(c.id)}">
            <div class="mpf-card-inner${st.flipped ? ' is-flipped' : ''}">
              <!-- FRONT: M (Meaning Hook — Predict Before Reveal) -->
              <div class="mpf-face mpf-front">
                <div class="mpf-img-wrap">
                  <img src="${esc(c.image)}" alt="Vocabulary clue illustration" />
                  <span class="mpf-mystery-pill">🔍 Discover the Word</span>
                </div>
                <div class="mpf-front-body">
                  <p class="mpf-hook-q">${esc(c.hookQuestion || c.meaning)}</p>
                  <div class="mpf-guess-row">
                    ${(c.hookChoices || [{ text: 'Flip to discover', isCorrect: true }]).map((ch, idx) => `
                      <button type="button" class="mpf-guess-btn" data-card="${esc(c.id)}" data-idx="${idx}">${esc(ch.text)}</button>
                    `).join('')}
                  </div>
                  ${st.wrongHint ? `<div class="mpf-mini-hint">💡 ${esc(st.wrongHint)}</div>` : ''}
                </div>
              </div>

              <!-- BACK: P (Pronunciation + Stress) -> F (Form + Spelling + Use) -->
              <div class="mpf-face mpf-back">
                <div class="mpf-back-head">
                  <div>
                    <span class="mpf-word-title">${esc(c.word)}</span>
                    <span class="mpf-pos-pill">${esc(c.pos)}</span>
                  </div>
                  <div style="display:flex;gap:6px;">
                    <button type="button" class="audio-btn mpf-hear-btn" data-hear="${esc(c.id)}">🔊 Listen</button>
                    <button type="button" class="mini-step-btn mpf-unflip-btn" data-unflip="${esc(c.id)}" title="See picture clue">↺</button>
                  </div>
                </div>

                <div class="mpf-section">
                  <div class="mpf-sec-tag">1. Pronunciation &amp; Stress</div>
                  <div class="mpf-syl-row">${sylBubbles}</div>
                </div>

                <div class="mpf-section">
                  <div class="mpf-sec-tag">2. Meaning &amp; Spelling</div>
                  <div class="mpf-meaning-txt">${esc(c.meaning)}</div>
                  ${c.spellingTip ? `<div class="mpf-spell-tip">✏️ ${esc(c.spellingTip)}</div>` : ''}
                </div>

                <div class="mpf-section mpf-use-box">
                  <div class="mpf-sec-tag">3. In the Text</div>
                  <div class="mpf-example-txt">“${highlightedEx}”</div>
                </div>
              </div>
            </div>
          </div>
        `;
      }).join('');

      body.innerHTML = `
        <div class="screen-head">
          <span class="stage-badge badge-core">${esc(scr.badge)}</span>
          <span class="cue-pill">${esc(scr.cue)}</span>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
          <h2 class="screen-title" style="margin-bottom:4px;">${esc(scr.title)}</h2>
          ${slots}
        </div>
        <div class="mpf-grid mpf-count-${cards.length}">${cardsHtml}</div>
      `;

      body.querySelectorAll('.mpf-guess-btn').forEach((btn) => {
        btn.onclick = () => {
          const cid = btn.dataset.card;
          const idx = Number(btn.dataset.idx);
          const card = cards.find((x) => x.id === cid);
          const ch = card && card.hookChoices ? card.hookChoices[idx] : { isCorrect: true };
          if (ch.isCorrect) {
            STATE.vocab[cid].flipped = true;
            STATE.vocab[cid].heard = true;
            STATE.vocab[cid].wrongHint = null;
            telemetry.track({
              stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id,
              action_type: 'vocab_mpf_flipped', is_correct: true,
              response_payload: { word: card.word }, duration_ms: elapsedMs(scr.id)
            });
            renderCurrentScreen();
            setTimeout(() => playStudioAudio(card.audio, null, { mode: 'user' }), 180);
          } else {
            STATE.vocab[cid].wrongHint = ch.hint || 'Look closely at the picture and try the other clue!';
            renderCurrentScreen();
          }
        };
      });

      body.querySelectorAll('[data-hear]').forEach((btn) => {
        btn.onclick = (e) => {
          const cid = btn.dataset.hear;
          const card = cards.find((x) => x.id === cid);
          if (!card) return;
          STATE.vocab[cid].heard = true;
          playStudioAudio(card.audio, e.currentTarget, { mode: 'user' });
        };
      });

      body.querySelectorAll('[data-unflip]').forEach((btn) => {
        btn.onclick = () => {
          const cid = btn.dataset.unflip;
          STATE.vocab[cid].flipped = false;
          renderCurrentScreen();
        };
      });
    }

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

      body.innerHTML = `
        <div class="screen-head">
          <span class="stage-badge badge-core">${esc(scr.badge)}</span>
          <span class="cue-pill">${esc(scr.cue)}</span>
        </div>
        <h2 class="screen-title">${esc(scr.title)}</h2>
        <div class="diagram-match-split">
          <div class="diagram-svg-card" style="padding:8px;">
            <div id="diagSimMount"></div>
          </div>
          <div id="diagRightCol" style="display:flex;flex-direction:column;gap:10px;"></div>
        </div>
      `;

      const rightCol = body.querySelector('#diagRightCol');
      const simMount = body.querySelector('#diagSimMount');

      function syncSim() {
        const sl = scr.slots[dm.activeSlot];
        const allSolved = Object.keys(dm.placed).length === scr.slots.length;
        if (diagramSimInstance && typeof diagramSimInstance.setState === 'function') {
          diagramSimInstance.setState({
            activeNum: sl ? sl.num : 1,
            placed: dm.placed,
            allSolved
          });
        }
      }

      function renderRightPanel() {
        const allSolved = Object.keys(dm.placed).length === scr.slots.length;
        rightCol.innerHTML = `
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${scr.slots.map((sl, i) => {
              const placed = dm.placed[sl.num];
              const cls = 'diag-slot-btn' + (placed ? ' solved' : i === dm.activeSlot ? ' active' : '');
              return `<button type="button" class="${cls}" data-slot-idx="${i}"><span><strong>${sl.num}.</strong> ${esc(sl.desc)}</span><span style="padding:3px 10px;border-radius:999px;background:#fff;border:1px solid #cbd5e1;white-space:nowrap;">${esc(placed || 'Tap & match')}</span></button>`;
            }).join('')}
          </div>
          <div class="diag-chip-row">
            ${scr.words.map((w) => `<button type="button" class="diag-word-chip${dm.usedWords[w] ? ' used' : ''}" data-dword="${esc(w)}" ${dm.usedWords[w] || allSolved ? 'disabled' : ''}>${esc(w)}</button>`).join('')}
          </div>
          ${dm.okMsg ? `<div class="feedback-box ok"><span>🌟</span><div>${esc(dm.okMsg)}</div></div>` : ''}
          ${dm.wrongMsg ? `<div class="feedback-box hint"><span>💡</span><div>${esc(dm.wrongMsg)}</div></div>` : ''}
        `;

        rightCol.querySelectorAll('.diag-slot-btn').forEach((b) => {
          b.onclick = () => {
            dm.activeSlot = Number(b.dataset.slotIdx);
            dm.wrongMsg = null;
            renderRightPanel();
            syncSim();
          };
        });

        rightCol.querySelectorAll('.diag-word-chip').forEach((b) => {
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
              dm.wrongMsg = `Careful! Look at part ${sl.num} highlighted on the 3D diagram — match what it points to.`;
              dm.okMsg = null;
              playStudioAudio('try_again_clue', null, { mode: 'user' });
            }
            telemetry.track({
              stage_id: scr.stage_id,
              activity_id: scr.id,
              objective_id: scr.objective_id,
              action_type: 'diagram_match',
              selected_answer: `${sl.num}:${w}`,
              is_correct: isOk,
              duration_ms: elapsedMs(scr.id)
            });
            renderRightPanel();
            syncSim();
            refreshFooterNextCue(scr);
          };
        });
      }

      if (global.SimBoard3D && typeof global.SimBoard3D.mountDiagram === 'function') {
        const activeSl = scr.slots[dm.activeSlot];
        diagramSimInstance = global.SimBoard3D.mountDiagram(simMount, {
          activeNum: activeSl ? activeSl.num : 1,
          placed: dm.placed,
          allSolved: Object.keys(dm.placed).length === scr.slots.length,
          caption: 'The tubes are carefully lowered by crane.',
          onSelectSlot: (num) => {
            const idx = scr.slots.findIndex((s) => s.num === num);
            if (idx >= 0) {
              dm.activeSlot = idx;
              dm.wrongMsg = null;
              renderRightPanel();
              syncSim();
            }
          }
        });
      }

      renderRightPanel();
    }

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
      if (!cur) return;
      const isSolved = Boolean(st.solved[cur.id]);
      const wrongs = st.wrongTexts[cur.id] || [];

      let recallHtml = '';
      if (opts.showPredictionRecall && STATE.prediction) {
        const hookScr = getScreenDef('scr_hook_predict');
        const predObj = hookScr && Array.isArray(hookScr.options) && hookScr.options.find((o) => o.id === STATE.prediction);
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
    function renderVocabPersonalise(body, scr) {
      startTimer(scr.id);
      const vp = STATE.vocabPersonalise;
      const pairs = scr.matchPairs || [];
      const matchedCount = Object.keys(vp.matched).length;
      const slots = global.LessonKit ? global.LessonKit.slotsHtml(matchedCount, pairs.length, 'Words matched') : '';
      const shuffledClues = orderedOptions(scr.id + '_clues', pairs.map((p) => ({ text: p.clue, word: p.word, isCorrect: false })), { fixedOrder: false });

      body.innerHTML = `
        <div class="screen-head">
          <span class="stage-badge badge-core">${esc(scr.badge)}</span>
          <span class="cue-pill">${esc(scr.cue)}</span>
        </div>
        <h2 class="screen-title">${esc(scr.title)}</h2>
        <div class="s3-two-col">
          <div class="s3-panel">
            <div class="s3-panel-label">1. Personalise your card</div>
            ${(scr.frames || []).map((fr) => `
              <div class="s3-frame-block">
                <div class="s3-frame-q">${esc(fr.prompt)}</div>
                <div class="s3-chip-row">
                  ${fr.options.map((opt) => `
                    <button type="button" class="s3-chip${vp.choices[fr.id] === opt ? ' is-selected' : ''}" data-frame="${esc(fr.id)}" data-val="${esc(opt)}">${esc(opt)}</button>
                  `).join('')}
                </div>
              </div>
            `).join('')}
            ${(scr.frames || []).every((fr) => vp.choices[fr.id]) ? `
              <div class="feedback-box ok" style="margin-top:8px;">
                <span>🧭</span>
                <div><strong>My Explorer Plan:</strong> I would choose ${esc(vp.choices.pf_1)}, and I love ${esc(vp.choices.pf_2)}.</div>
              </div>
            ` : ''}
          </div>
          <div class="s3-panel">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
              <span class="s3-panel-label" style="margin:0;">2. Match each word to its job</span>
              ${slots}
            </div>
            <div class="s3-match-grid">
              <div class="s3-match-col">
                ${pairs.map((p) => `
                  <button type="button" class="s3-word-btn${vp.activeWord === p.word ? ' is-active' : ''}${vp.matched[p.word] ? ' is-done' : ''}" data-word="${esc(p.word)}" ${vp.matched[p.word] ? 'disabled' : ''}>${esc(p.word)}</button>
                `).join('')}
              </div>
              <div class="s3-match-col">
                ${shuffledClues.map((c) => `
                  <button type="button" class="s3-clue-btn${vp.matched[c.word] ? ' is-done' : ''}" data-clue-word="${esc(c.word)}" ${vp.matched[c.word] ? 'disabled' : ''}>${esc(c.text)}</button>
                `).join('')}
              </div>
            </div>
            ${vp.fb ? `<div class="feedback-box ${vp.fb.kind}" style="margin-top:8px;"><span>${vp.fb.kind === 'ok' ? '✓' : '💡'}</span><div>${esc(vp.fb.text)}</div></div>` : ''}
          </div>
        </div>
      `;

      body.querySelectorAll('.s3-chip').forEach((btn) => {
        btn.onclick = () => {
          vp.choices[btn.dataset.frame] = btn.dataset.val;
          renderCurrentScreen();
        };
      });
      body.querySelectorAll('.s3-word-btn').forEach((btn) => {
        btn.onclick = () => {
          vp.activeWord = btn.dataset.word;
          vp.fb = null;
          renderCurrentScreen();
        };
      });
      body.querySelectorAll('.s3-clue-btn').forEach((btn) => {
        btn.onclick = () => {
          if (!vp.activeWord) {
            vp.fb = { kind: 'hint', text: 'Tap a word on the left first, then tap its matching job.' };
            renderCurrentScreen();
            return;
          }
          const ok = vp.activeWord === btn.dataset.clueWord;
          telemetry.track({
            stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id,
            action_type: 'vocab_match_attempt', is_correct: ok,
            response_payload: { word: vp.activeWord, picked: btn.dataset.clueWord }
          });
          if (ok) {
            vp.matched[vp.activeWord] = true;
            vp.fb = { kind: 'ok', text: `Spot on! "${vp.activeWord}" matches that job.` };
            vp.activeWord = null;
            if (Object.keys(vp.matched).length === pairs.length) showPraise('All 5 Words Matched!', true);
          } else {
            vp.fb = { kind: 'hint', text: `Not quite for "${vp.activeWord}" — check the meaning and try another clue.` };
          }
          renderCurrentScreen();
        };
      });
    }

    // Step 3 Mechanic B: Two Truths & a Bluff (32-bluff-and-two-truths.md)
    function renderBluffDetector(body, scr) {
      startTimer(scr.id);
      const bl = STATE.bluff;
      const rounds = scr.rounds || [];
      const doneCount = rounds.filter((r) => bl.solved[r.id]).length;
      const slots = global.LessonKit ? global.LessonKit.slotsHtml(doneCount, rounds.length, 'Bluffs spotted') : '';

      body.innerHTML = `
        <div class="screen-head">
          <span class="stage-badge badge-core">${esc(scr.badge)}</span>
          <span class="cue-pill">${esc(scr.cue)}</span>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
          <h2 class="screen-title" style="margin-bottom:4px;">${esc(scr.title)}</h2>
          ${slots}
        </div>
        <div class="s3-bluff-grid">
          ${rounds.map((r) => {
            const solved = Boolean(bl.solved[r.id]);
            const fb = bl.fb[r.id];
            const ordered = orderedOptions(scr.id + '_' + r.id, r.statements.map((s) => ({ ...s, isCorrect: s.isBluff })), r);
            return `
              <div class="s3-panel">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
                  <span class="s3-panel-label" style="margin:0;">${esc(r.label)}</span>
                  <button type="button" class="mini-step-btn s3-peek-btn" data-round="${esc(r.id)}">🔍 Peek Clue</button>
                </div>
                ${bl.peeked[r.id] ? `<div class="s3-clue-banner">${esc(r.clue)}</div>` : ''}
                <div class="options-col">
                  ${ordered.map((st) => `
                    <button type="button" class="opt-btn s3-bluff-opt${solved && st.isBluff ? ' correct' : ''}" data-round="${esc(r.id)}" data-bluff="${st.isBluff ? '1' : '0'}" data-why="${esc(st.why || '')}" ${solved ? 'disabled' : ''}>
                      <span class="opt-btn-inner"><span>${esc(st.text)}</span></span>
                    </button>
                  `).join('')}
                </div>
                ${fb ? `<div class="feedback-box ${fb.kind}" style="margin-top:8px;"><span>${fb.kind === 'ok' ? '🕵️' : '💡'}</span><div>${esc(fb.text)}</div></div>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;

      body.querySelectorAll('.s3-peek-btn').forEach((btn) => {
        btn.onclick = () => {
          const rid = btn.dataset.round;
          if (!bl.peeked[rid]) { bl.peeked[rid] = true; bl.hintUsedCount += 1; }
          renderCurrentScreen();
        };
      });
      body.querySelectorAll('.s3-bluff-opt').forEach((btn) => {
        btn.onclick = () => {
          const rid = btn.dataset.round;
          if (bl.solved[rid]) return;
          const isBluff = btn.dataset.bluff === '1';
          telemetry.track({
            stage_id: scr.stage_id, activity_id: rid, objective_id: scr.objective_id,
            action_type: 'bluff_detector_answered', is_correct: isBluff
          });
          if (isBluff) {
            bl.solved[rid] = true;
            bl.fb[rid] = { kind: 'ok', text: btn.dataset.why || 'Bluff caught!' };
            const allDone = rounds.every((r) => bl.solved[r.id]);
            if (allDone) {
              maybeEvaluateBranchAfterFluency(scr);
              showPraise('Both Bluffs Caught!', true);
            }
          } else {
            bl.wrongCount += 1;
            bl.fb[rid] = { kind: 'hint', text: 'That statement is actually true! Tap Peek Clue if you want to check.' };
          }
          renderCurrentScreen();
        };
      });
    }

    // Step 3 Mechanic C: 2x2 Engineering Terrain Matrix (36-two-by-two-matrix-classifier.md)
    function renderMatrixClassifier(body, scr) {
      startTimer(scr.id);
      const mx = STATE.matrix;
      const cards = scr.cards || [];
      const placedCount = Object.keys(mx.placed).length;
      const slots = global.LessonKit ? global.LessonKit.slotsHtml(placedCount, cards.length, 'Terrains classified') : '';
      const remaining = cards.filter((c) => !mx.placed[c.id]);

      body.innerHTML = `
        <div class="screen-head">
          <span class="stage-badge badge-challenge">${esc(scr.badge)}</span>
          <span class="cue-pill">${esc(scr.cue)}</span>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
          <h2 class="screen-title" style="margin-bottom:4px;">${esc(scr.title)}</h2>
          ${slots}
        </div>
        <div class="s3-matrix-cards">
          ${remaining.length ? remaining.map((c) => `
            <button type="button" class="s3-chip${mx.activeCard === c.id ? ' is-selected' : ''}" data-card="${esc(c.id)}">${esc(c.text)}</button>
          `).join('') : '<span class="s3-all-done">✓ All 4 terrains matched to the smartest crossing!</span>'}
        </div>
        <div class="s3-matrix-grid">
          ${(scr.quadrants || []).map((q) => {
            const placedHere = cards.filter((c) => mx.placed[c.id] === q.id);
            return `
              <button type="button" class="s3-quad-box" data-quad="${esc(q.id)}">
                <div class="s3-quad-head">${getSvgIcon(q.icon)} <strong>${esc(q.title)}</strong></div>
                <div class="s3-quad-design">${esc(q.design)}</div>
                <div class="s3-quad-items">
                  ${placedHere.map((c) => `<span class="s3-placed-pill">✓ ${esc(c.text)}</span>`).join('')}
                </div>
              </button>
            `;
          }).join('')}
        </div>
        ${mx.fb ? `<div class="feedback-box ${mx.fbKind || 'hint'}" style="margin-top:8px;"><span>${mx.fbKind === 'ok' ? '🌟' : '💡'}</span><div>${esc(mx.fb)}</div></div>` : ''}
      `;

      body.querySelectorAll('[data-card]').forEach((btn) => {
        btn.onclick = () => {
          mx.activeCard = btn.dataset.card;
          mx.fb = null;
          renderCurrentScreen();
        };
      });
      body.querySelectorAll('.s3-quad-box').forEach((btn) => {
        btn.onclick = () => {
          if (!mx.activeCard) {
            mx.fb = 'Tap a terrain card at the top first, then tap its matching box.';
            mx.fbKind = 'hint';
            renderCurrentScreen();
            return;
          }
          const card = cards.find((c) => c.id === mx.activeCard);
          if (!card) return;
          const ok = card.target === btn.dataset.quad;
          telemetry.track({
            stage_id: scr.stage_id, activity_id: card.id, objective_id: scr.objective_id,
            action_type: 'matrix_classify_attempt', is_correct: ok,
            response_payload: { card: card.id, picked: btn.dataset.quad }
          });
          if (ok) {
            mx.placed[card.id] = btn.dataset.quad;
            mx.activeCard = null;
            mx.fb = `Spot on! "${card.text}" fits that crossing design.`;
            mx.fbKind = 'ok';
            if (Object.keys(mx.placed).length === cards.length) showPraise('Engineering Matrix Complete!', true);
          } else {
            mx.fb = card.hint || 'Check whether the crossing is underground or over water, and shallow or deep.';
            mx.fbKind = 'hint';
          }
          renderCurrentScreen();
        };
      });
    }

    // --- This lesson's screen types ---
    E.on('stopAudio', () => cancelMpfSequence());
    E.on('navigate', () => destroyHookSim3D());

    E.registerScreen('hook_valley', {
      render: renderHookValley,
      isReady: () => Boolean(STATE.routeHook && STATE.routeHook.tested.shortcut),
      selfGuided: true   // the 3D board plays its own voice-synced intro
    });
    E.registerScreen('hook_sign_predict', { render: renderHookSignPredict, isReady: () => Boolean(STATE.prediction) });
    E.registerScreen('vocab_mpf_card', {
      render: renderVocabMpfCard,
      isReady: (scr) => Boolean(STATE.vocabCard[scr.id] && STATE.vocabCard[scr.id].ccqSolved)
    });
    E.registerScreen('vocab_showcase', {
      render: renderVocabShowcase,
      isReady: (scr) => (scr.cards || []).every((c) => STATE.vocab[c.id] && STATE.vocab[c.id].flipped)
    });
    E.registerScreen('gist_scan', { render: renderGistScan, isReady: () => Boolean(STATE.gist.locked) });
    E.registerScreen('reading_lab', {
      render: renderReadingLab,
      isReady: (scr) => {
        const st = STATE.readLab[scr.id];
        return Boolean(st && (scr.questions || []).every((q) => st.solvedQs[q.id]));
      }
    });
    E.registerScreen('diagram_matcher', {
      render: renderDiagramMatcher,
      isReady: (scr) => Object.keys(STATE.diagram.placed).length === (scr.slots || []).length
    });
    E.registerScreen('vocab_personalise', {
      render: renderVocabPersonalise,
      isReady: (scr) => {
        const vp = STATE.vocabPersonalise;
        const framesDone = (scr.frames || []).every((fr) => Boolean(vp.choices[fr.id]));
        const pairsDone = Object.keys(vp.matched).length === (scr.matchPairs || []).length;
        return framesDone && pairsDone;
      }
    });
    E.registerScreen('bluff_detector', {
      render: renderBluffDetector,
      isReady: (scr) => (scr.rounds || []).every((r) => Boolean(STATE.bluff.solved[r.id]))
    });
    E.registerScreen('matrix_classifier', {
      render: renderMatrixClassifier,
      isReady: (scr) => Object.keys(STATE.matrix.placed).length === (scr.cards || []).length
    });
    E.registerScreen('fluency_tf', {
      render: renderFluencyTf,
      isReady: (scr) => Object.keys(STATE.fluency.picked).length === (scr.items || []).length
    });
    E.registerScreen('adaptive_scanner', {
      render: renderAdaptiveScanner,
      isReady: (scr) => (scr.items || []).every((it) => STATE.scanner[it.id] && STATE.scanner[it.id].solved)
    });
    E.registerScreen('adaptive_challenge', {
      render: (body, scr) => renderMultiTaskDecision(body, scr, STATE.challenge),
      isReady: (scr) => {
        const ch = STATE.challenge[scr.id];
        return Boolean(ch && (scr.tasks || []).every((t) => ch.solved[t.id]));
      }
    });
    E.registerScreen('hots_decision', {
      render: (body, scr) => renderMultiTaskDecision(body, scr, STATE.hots, { showPredictionRecall: true }),
      isReady: (scr) => {
        const hs = STATE.hots[scr.id];
        return Boolean(hs && (scr.tasks || []).every((t) => hs.solved[t.id]));
      }
    });
  });
})(window);
