/**
 * Ajyal Interactive Writing Lesson Player v2.0
 * - Canonical Lesson Shell (introF portal + offline Lexend + GSAP + Noro GuideSpark v3.2)
 * - 6-Stage Process-Genre Writing Flow (PB p. 46: The Channel Tunnel)
 * - Grounded SimBoard3D + AjyalReader v1.4 + WritingWorkshop v1.3 + Mixed-Format Mastery Check
 * - PEDAGOGY A4-A9 & ARCHITECTURE §4.12-4.14 compliant (SCORM.report on finale only; ?teacher=1 & ?test=1)
 */
(function (global) {
  'use strict';

  const DATA = global.LESSON_DATA;
  const telemetry = new global.AjyalTelemetry(DATA.meta, DATA.objectives);
  const MOTION = { fast: 0.2, base: 0.28, meaning: 0.7, ease: 'power3.out', pop: 'back.out(1.7)', move: 'power3.inOut' };
  const PROGRESS_KEY = 'ajyal_progress_' + ((DATA.meta && DATA.meta.id) || 'EW5.U3.WRITING.P46');

  const STUDIO_AUDIO_IDS = new Set([
    ...Object.keys(global.AUDIO_ENV || {}),
    ...Object.keys(global.AUDIO_WORDS || {})
  ]);

  const STATE = {
    queue: DATA.screens.filter((s) => !s.dynamicOnly).map((s) => s.id),
    cursor: 0,
    soundEnabled: true,
    introDone: !document.getElementById('introF'),
    audioUnlocked: false,
    drawerOpen: false,
    itemStartMs: {},
    guidedScreens: {},
    hookExplored: {},
    mcq: {},
    reader: {},
    paraArch: {},
    punctLab: {},
    redPen: {},
    wwPublished: false,
    wwPayload: null,
    wwState: null,
    value: { choiceId: null },
    mastOrder: {},
    mastType: {},
    mastery: {
      checked: false,
      initialScore: 0,
      passedInitial: false,
      remedialReviewed: false,
      recheckItems: [],
      recheckIdx: 0,
      recheckResults: [],
      recheckAttempted: false,
      recheckPassed: null,
      finalStatus: null,
      feedback: null
    }
  };

  let currentAudio = null;
  let activeAudioBtn = null;
  let timers = [];
  let celebrateRafId = null;
  let chatToken = 0;
  let lastAnimatedScreenId = null;
  let reportedOnce = false;
  let hookSimApi = null;

  function isReducedMotion() {
    return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getScreenDef(id) {
    return DATA.screens.find((s) => s.id === id) || DATA.screens[0];
  }

  function orderedOptions(key, list, owner) {
    if (!Array.isArray(list)) return [];
    if (global.LessonKit && typeof global.LessonKit.order === 'function') {
      return global.LessonKit.order(key, list, owner);
    }
    return list;
  }

  function startTimer(id) {
    if (!STATE.itemStartMs[id]) STATE.itemStartMs[id] = Date.now();
  }

  function elapsedMs(id) {
    return STATE.itemStartMs[id] ? Math.max(0, Date.now() - STATE.itemStartMs[id]) : 0;
  }

  function clearAsyncVisuals() {
    chatToken += 1;
    timers.forEach((t) => clearTimeout(t));
    timers = [];
    if (global.GuideSpark) global.GuideSpark.cancel();
    if (celebrateRafId) {
      cancelAnimationFrame(celebrateRafId);
      celebrateRafId = null;
    }
    const oldCvs = document.getElementById('finaleCelebrateCanvas');
    if (oldCvs) oldCvs.remove();
    if (hookSimApi && typeof hookSimApi.destroy === 'function') {
      try { hookSimApi.destroy(); } catch (e) {}
      hookSimApi = null;
    }
  }

  function stopAllAudio(keepSpark) {
    if (global.AjyalReader && typeof global.AjyalReader.stopAudio === 'function') {
      try { global.AjyalReader.stopAudio(); } catch (e) {}
    }
    if (currentAudio) {
      try {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      } catch (e) {}
      currentAudio = null;
    }
    if (activeAudioBtn) {
      activeAudioBtn.classList.remove('playing', 'speaking-now');
      activeAudioBtn = null;
    }
    if (global.GuideSpark) {
      if (keepSpark) global.GuideSpark.interrupt();
      else global.GuideSpark.cancel();
    }
  }

  function unlockAudio() {
    STATE.audioUnlocked = true;
    try {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (AC) {
        const ctx = new AC();
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      }
    } catch (e) {}
  }
  global.__ajyalUnlockAudio = unlockAudio;

  function sparkFormFor(audioId, text, scr, override) {
    if (!global.GuideSpark || typeof global.GuideSpark.formFor !== 'function') return 'speaking';
    const forms = (DATA && DATA.guideForms) || {};
    return global.GuideSpark.formFor(audioId, text, {
      screenType: scr && scr.type,
      override: override || forms[audioId]
    });
  }

  const audioCache = {};
  function getCachedAudio(audioId) {
    const src = 'audio/' + encodeURIComponent(audioId) + '.mp3';
    const audio = new Audio(src);
    audio.preload = 'auto';
    audioCache[audioId] = audio;
    return audio;
  }

  function playStudioAudio(audioId, btnEl, optsOrFn) {
    const opts = typeof optsOrFn === 'function' ? { onEnd: optsOrFn } : (optsOrFn || {});
    const onEnd = typeof opts.onEnd === 'function' ? opts.onEnd : null;
    const isGuideVoice = opts.role === 'narrator';
    const hasClip = Boolean(audioId && STUDIO_AUDIO_IDS.has(audioId));
    const scr = getScreenDef(STATE.queue[STATE.cursor]);

    if (!STATE.soundEnabled || !hasClip) {
      if (global.GuideSpark && isGuideVoice) global.GuideSpark.cancel();
      if (onEnd) onEnd();
      return;
    }

    stopAllAudio(isGuideVoice);
    if (isGuideVoice && global.GuideSpark && STATE.introDone) {
      global.GuideSpark.hold();
    }

    let finished = false;
    const done = (ended) => {
      if (finished) return;
      finished = true;
      if (activeAudioBtn) {
        activeAudioBtn.classList.remove('playing', 'speaking-now');
        activeAudioBtn = null;
      }
      if (isGuideVoice && global.GuideSpark) {
        if (ended === true) global.GuideSpark.done();
        else global.GuideSpark.cancel();
      }
      if (onEnd) onEnd();
    };

    try {
      const audio = getCachedAudio(audioId);
      currentAudio = audio;
      activeAudioBtn = btnEl || null;
      if (activeAudioBtn) activeAudioBtn.classList.add('playing', 'speaking-now');
      audio.addEventListener('ended', () => done(true));
      audio.addEventListener('error', () => done(false));
      if (isGuideVoice && global.GuideSpark && STATE.introDone) {
        let said = false;
        const triggerSay = () => {
          if (said || currentAudio !== audio || !STATE.introDone) return;
          said = true;
          const form = sparkFormFor(audioId, opts.text || '', scr, opts.sparkForm);
          global.GuideSpark.say({ form, audio, clipId: audioId });
        };
        audio.addEventListener('playing', triggerSay, { once: true });
        audio.addEventListener('play', triggerSay, { once: true });
      }
      const p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(() => done(false));
    } catch (e) {
      done(false);
    }
  }

  function screenHasGuideLine(scr) {
    return Boolean(scr && !scr.noGuide && scr.guideIntro && scr.guideAudio && STUDIO_AUDIO_IDS.has(scr.guideAudio));
  }

  function triggerScreenGuide(scr, forceReplay) {
    if (!STATE.introDone && !forceReplay) return;
    if (!screenHasGuideLine(scr)) return;
    if (!forceReplay && STATE.guidedScreens[scr.id]) return;
    STATE.guidedScreens[scr.id] = true;
    const tok = chatToken;
    const sparkForm = scr.type === 'finale'
      ? (isMasterySuccess() ? 'mastery' : 'praise')
      : scr.guideForm;
    if (global.GuideSpark && STATE.introDone) global.GuideSpark.hold();
    timers.push(setTimeout(() => {
      if (tok !== chatToken) return;
      const replayBtn = document.getElementById('guideReplayBtn');
      playStudioAudio(scr.guideAudio, replayBtn, {
        mode: forceReplay ? 'user' : 'auto',
        role: 'narrator',
        text: scr.guideIntro,
        sparkForm
      });
    }, forceReplay ? 40 : 260));
  }

  function modernPointerHtml(id, dir, cls) {
    const tf = dir === 'left' ? 'transform:scaleX(-1)' : dir === 'down' ? 'transform:rotate(90deg)' : dir === 'up' ? 'transform:rotate(-90deg)' : 'transform:none';
    const svg = global.GuideSpark && typeof global.GuideSpark.pointerSvg === 'function'
      ? global.GuideSpark.pointerSvg('ptr-img ptr-spark', tf)
      : '';
    return `<span id="${esc(id)}" class="${esc(cls || 'guide-hand')} hand-${esc(dir || 'right')}" aria-hidden="true">${svg}</span>`;
  }

  function getSvgIcon(name) {
    const icons = {
      mag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16v16H4z"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
      chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
      spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/></svg>',
      train: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="14" rx="3"/><path d="M4 11h16M8 18l-2 3M16 18l2 3"/></svg>',
      tunnel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 20V11a9 9 0 0 1 18 0v9"/><path d="M8 20v-7a4 4 0 0 1 8 0v7"/></svg>',
      map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/></svg>',
      check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>',
      warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>'
    };
    return icons[name] || icons.check;
  }

  function isScreenReadyForNext(scr) {
    if (!scr) return true;
    switch (scr.type) {
      case 'hook_tunnel': return Object.keys(STATE.hookExplored).length >= 3;
      case 'mcq': return Boolean(STATE.mcq[scr.id] && (STATE.mcq[scr.id].solved || scr.isMastery && STATE.mcq[scr.id].attempted));
      case 'ajyal_reader': {
        const rs = STATE.reader[scr.id];
        if (!rs || !scr.readerConfig || !scr.readerConfig.sections) return false;
        return scr.readerConfig.sections.every((sec) => (sec.tasks || []).every((t) => rs.solved && rs.solved[t.id]));
      }
      case 'para_architect': return Boolean(STATE.paraArch[scr.id] && STATE.paraArch[scr.id].done);
      case 'clause_combiner': return Boolean(STATE.punctLab[scr.id] && STATE.punctLab[scr.id].done);
      case 'red_pen_clinic': return Boolean(STATE.redPen[scr.id] && STATE.redPen[scr.id].done);
      case 'writing_workshop': return Boolean(STATE.wwPublished);
      case 'value': return Boolean(STATE.value.choiceId);
      case 'mast_order': return Boolean(STATE.mastOrder[scr.id] && STATE.mastOrder[scr.id].attempted);
      case 'mast_type': return Boolean(STATE.mastType[scr.id] && STATE.mastType[scr.id].attempted);
      case 'mastery_gate': return Boolean(STATE.mastery.checked);
      case 'mastery_remedial': return Boolean(STATE.mastery.remedialReviewed);
      case 'mastery_recheck': return Boolean(STATE.mastery.recheckAttempted);
      default: return true;
    }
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

  function saveProgress(obj) {
    const str = JSON.stringify(obj);
    try {
      if (global.SCORM && global.SCORM.saveProgress && !(global.SCORM.done && global.SCORM.done())) {
        if (str.length <= (global.SCORM.limit || 4096)) {
          global.SCORM.saveProgress(str, obj.at || '');
        }
      }
    } catch (e) {}
    try { global.localStorage.setItem(PROGRESS_KEY, str); } catch (e) {}
  }

  function isMasterySuccess() {
    return STATE.mastery.finalStatus === 'mastered_first_try' || STATE.mastery.finalStatus === 'mastered_after_remedial';
  }

  /* ==================== SCREEN RENDERERS ==================== */

  const HOOK_VIDEO_CHECKS = [
    {
      id: 'vc1',
      startAt: 0.0,
      pauseAt: 19.39,
      prompt: 'Which two countries does the Channel Tunnel join under the sea?',
      options: [
        { id: 'ef', text: 'England and France', isCorrect: true, fb: 'Spot on! It joins England and France beneath the English Channel.' },
        { id: 'ns', text: 'Norway and Sweden', isCorrect: false, hint: 'Listen to the opening line about the English Channel.' },
        { id: 'js', text: 'Japan and Spain', isCorrect: false, hint: 'Check the two countries linked in the coastal cutaway.' }
      ],
      note: 'Joins England and France (50.450 km; 38 km under the sea).'
    },
    {
      id: 'vc2',
      startAt: 41.82,
      pauseAt: 60.07,
      prompt: 'How many tunnels run side by side beneath the seabed?',
      options: [
        { id: 'three', text: 'Three tunnels: two rail tunnels and a middle service tunnel', isCorrect: true, fb: 'Exact match! Two large rail tunnels flank a smaller middle service tunnel.' },
        { id: 'one', text: 'One single wide motorway tunnel for cars to drive through', isCorrect: false, hint: 'Cars ride on shuttle trains — count the tunnels in the seabed cutaway.' },
        { id: 'five', text: 'Five separate tunnels built above the water', isCorrect: false, hint: 'Look at the cutaway showing two outer bores and one middle bore.' }
      ],
      note: 'Three tunnels: lorry shuttle, car/bus & passenger rail, and middle service tunnel.'
    },
    {
      id: 'vc3',
      startAt: 81.77,
      pauseAt: 102.53,
      prompt: 'Why did engineers build cross-passages every 375 metres from the middle tunnel?',
      options: [
        { id: 'eng', text: 'So engineers can reach the train tunnels quickly and safely', isCorrect: true, fb: 'Brilliant! Engineers use the middle tunnel and 375 m cross-passages for fresh air, checks, and quick help.' },
        { id: 'lorry', text: 'So heavy lorries can overtake passenger trains', isCorrect: false, hint: 'The middle tunnel is narrower and used by engineers in a yellow service van.' },
        { id: 'ship', text: 'So ferries and cargo ships can sail under the sea', isCorrect: false, hint: 'Ferries stay on top of the sea — think about tunnel safety and fresh air.' }
      ],
      note: 'Service tunnel + 375 m cross-passages help engineers reach trains safely.'
    }
  ];

  function renderHookTunnel(body, scr) {
    startTimer(scr.id);
    if (!STATE.hookVideo) {
      STATE.hookVideo = { idx: 0, attempts: {}, wrongs: {}, fb: {}, pausedFor: null };
    }
    const hv = STATE.hookVideo;

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-core">${esc(scr.badge)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <p class="task-line">${esc(scr.cue)}</p>
      <div class="hook-video-grid">
        <div class="hook-video-wrap" id="hvVideoWrap">
          <video id="hookChannelVideo" class="hook-video-el" controls playsinline preload="metadata">
            <source src="video/channel_tunnel_hook.mp4" type="video/mp4" />
            <track kind="captions" srclang="en" label="English" src="video/channel_tunnel_hook.vtt" />
            Your browser does not support HTML5 video.
          </video>
          <div class="hv-video-overlay" id="hvVideoOverlay" hidden>
            <div class="hv-overlay-card">
              <div class="hv-overlay-pill" id="hvOverlayPill">⏸ Check 1</div>
              <div class="hv-overlay-msg" id="hvOverlayMsg">Answer on the right to keep watching.</div>
              <button type="button" class="hv-replay-btn" id="hvReplaySegBtn">↺ Replay this part</button>
            </div>
          </div>
        </div>
        <div class="hook-video-panel" id="hvPanel"></div>
      </div>
    `;

    const videoEl = body.querySelector('#hookChannelVideo');
    const overlayEl = body.querySelector('#hvVideoOverlay');
    const overlayPill = body.querySelector('#hvOverlayPill');
    const overlayMsg = body.querySelector('#hvOverlayMsg');
    const replayBtn = body.querySelector('#hvReplaySegBtn');
    const panelEl = body.querySelector('#hvPanel');

    function getFirstUnsolvedBefore(ct) {
      for (let ci = 0; ci < HOOK_VIDEO_CHECKS.length; ci += 1) {
        const cp = HOOK_VIDEO_CHECKS[ci];
        if (!STATE.hookExplored[cp.id] && ct >= cp.pauseAt - 0.08) {
          return { cp, ci };
        }
      }
      return null;
    }

    function updateOverlay() {
      if (!overlayEl) return;
      if (hv.pausedFor && !STATE.hookExplored[hv.pausedFor]) {
        const ci = HOOK_VIDEO_CHECKS.findIndex((c) => c.id === hv.pausedFor);
        overlayEl.hidden = false;
        if (overlayPill) overlayPill.textContent = `⏸ Check ${ci + 1}`;
        if (overlayMsg) overlayMsg.textContent = `Answer Check ${ci + 1} on the right to continue.`;
      } else {
        overlayEl.hidden = true;
      }
    }

    function replaySegment(ci) {
      const cp = HOOK_VIDEO_CHECKS[ci];
      if (!cp || !videoEl) return;
      stopAllAudio();
      hv.pausedFor = null;
      updateOverlay();
      try {
        videoEl.currentTime = cp.startAt;
        videoEl.play().catch(() => {});
      } catch (e) {}
    }

    if (replayBtn) {
      replayBtn.onclick = () => {
        const ci = hv.pausedFor
          ? HOOK_VIDEO_CHECKS.findIndex((c) => c.id === hv.pausedFor)
          : (hv.idx || 0);
        replaySegment(ci >= 0 ? ci : 0);
      };
    }

    function enforceCheckpointGate() {
      if (!videoEl) return;
      const hit = getFirstUnsolvedBefore(videoEl.currentTime);
      if (hit) {
        if (videoEl.currentTime > hit.cp.pauseAt + 0.15) {
          try { videoEl.currentTime = hit.cp.pauseAt; } catch (e) {}
        }
        try { videoEl.pause(); } catch (e) {}
        if (hv.pausedFor !== hit.cp.id || hv.idx !== hit.ci) {
          hv.pausedFor = hit.cp.id;
          hv.idx = hit.ci;
          renderPanelOnly();
        } else {
          updateOverlay();
        }
      }
    }

    function renderPanelOnly() {
      const i = hv.idx || 0;
      const item = HOOK_VIDEO_CHECKS[i];
      const solved = Boolean(STATE.hookExplored[item.id]);
      const attempts = hv.attempts[item.id] || 0;
      const wrongs = hv.wrongs[item.id] || [];
      const fb = hv.fb[item.id];

      updateOverlay();

      panelEl.innerHTML = `
        <div class="hv-tabs">
          ${HOOK_VIDEO_CHECKS.map((c, ci) => {
            const isD = Boolean(STATE.hookExplored[c.id]);
            return `<button type="button" class="hv-tab${ci === i ? ' is-active' : ''}${isD ? ' is-done' : ''}" data-ci="${ci}">${isD ? '✓ ' : ''}Check ${ci + 1}</button>`;
          }).join('')}
        </div>
        <p class="hv-prompt">${esc(item.prompt)}</p>
        <div class="hv-opts">
          ${item.options.map((o) => {
            let cls = 'opt-btn hv-opt';
            if (solved && o.isCorrect) cls += ' correct';
            else if (wrongs.includes(o.id)) cls += ' wrong';
            else if (!solved && attempts >= 2 && o.isCorrect) cls += ' is-hint-reveal';
            return `<button type="button" class="${cls}" data-oid="${esc(o.id)}" ${solved ? 'disabled' : ''}>${esc(o.text)}</button>`;
          }).join('')}
        </div>
        ${fb ? `<div class="feedback-box ${esc(fb.kind)}"><span>${fb.kind === 'ok' ? '🌟' : '💡'}</span><div>${esc(fb.text)}</div></div>` : ''}
        <div class="hv-notes">
          ${HOOK_VIDEO_CHECKS.map((c, ci) => {
            const isD = Boolean(STATE.hookExplored[c.id]);
            return `<div class="hv-note${isD ? ' is-logged' : ''}">${isD ? '✓ ' + esc(c.note) : 'Note ' + (ci + 1)}</div>`;
          }).join('')}
        </div>
      `;

      panelEl.querySelectorAll('.hv-tab').forEach((btn) => {
        btn.onclick = () => {
          hv.idx = Number(btn.dataset.ci);
          renderPanelOnly();
        };
      });

      panelEl.querySelectorAll('.hv-opt').forEach((btn) => {
        btn.onclick = () => {
          if (STATE.hookExplored[item.id]) return;
          const oid = btn.dataset.oid;
          const opt = item.options.find((x) => x.id === oid);
          if (!opt) return;
          hv.attempts[item.id] = (hv.attempts[item.id] || 0) + 1;
          if (opt.isCorrect) {
            STATE.hookExplored[item.id] = true;
            const wasPausedHere = hv.pausedFor === item.id;
            hv.pausedFor = null;
            hv.fb[item.id] = { kind: 'ok', text: opt.fb };
            stopAllAudio();
            const allDone = Object.keys(STATE.hookExplored).length >= HOOK_VIDEO_CHECKS.length;
            if (allDone) {
              telemetry.track({
                stage_id: scr.stage_id,
                activity_id: scr.id,
                objective_id: scr.objective_id,
                action_type: 'hook_video_completed',
                is_correct: true,
                duration_ms: elapsedMs(scr.id)
              });
              refreshFooterNextCue(scr);
            } else if (i < HOOK_VIDEO_CHECKS.length - 1 && !STATE.hookExplored[HOOK_VIDEO_CHECKS[i + 1].id]) {
              hv.idx = i + 1;
            }
            renderPanelOnly();
            if (wasPausedHere && videoEl && videoEl.paused) {
              setTimeout(() => {
                try { videoEl.play().catch(() => {}); } catch (e) {}
              }, 700);
            }
          } else {
            if (!hv.wrongs[item.id]) hv.wrongs[item.id] = [];
            if (!hv.wrongs[item.id].includes(oid)) hv.wrongs[item.id].push(oid);
            hv.fb[item.id] = { kind: 'hint', text: opt.hint };
            if (!videoEl || videoEl.paused) playStudioAudio('try_again_clue');
            renderPanelOnly();
          }
        };
      });
    }

    if (videoEl) {
      videoEl.addEventListener('timeupdate', enforceCheckpointGate);
      videoEl.addEventListener('seeking', enforceCheckpointGate);
      videoEl.addEventListener('play', enforceCheckpointGate);
    }

    renderPanelOnly();
    if (Object.keys(STATE.hookExplored).length >= HOOK_VIDEO_CHECKS.length) {
      refreshFooterNextCue(scr);
    }
  }

  function renderMcqScreen(body, scr) {
    startTimer(scr.id);
    if (!STATE.mcq[scr.id]) {
      STATE.mcq[scr.id] = { solved: false, attempted: false, attempts: 0, picked: null, fb: null, fbKind: null };
    }
    const st = STATE.mcq[scr.id];
    const isMast = Boolean(scr.isMastery);
    const locked = isMast ? st.attempted : st.solved;

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-${esc(scr.pathType || 'core')}">${esc(scr.badge)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <p class="task-line">${esc(scr.cue)}</p>
      <div class="mcq-single-wrap">
        <p class="q-prompt-lg">${esc(scr.prompt)}</p>
        <div class="options-col" id="mcqOpts"></div>
        <div id="mcqFb"></div>
      </div>
    `;

    const col = body.querySelector('#mcqOpts');
    orderedOptions(scr.id, scr.options, scr).forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opt-btn';
      if (locked && st.picked === opt.text) {
        btn.classList.add(isMast ? 'is-recorded' : (opt.isCorrect ? 'correct' : 'wrong'));
      } else if (!locked && st.picked === opt.text && !opt.isCorrect) {
        btn.classList.add('wrong');
      }
      if (!isMast && !locked && st.attempts >= 2 && opt.isCorrect) {
        btn.classList.add('is-hint-reveal');
      }
      btn.disabled = locked;
      btn.innerHTML = `<span class="opt-btn-inner"><span class="opt-svg-icon">${getSvgIcon(opt.icon)}</span><span>${esc(opt.text)}</span></span>`;
      btn.onclick = () => {
        if (locked) return;
        st.attempts += 1;
        st.attempted = true;
        st.picked = opt.text;
        const ok = Boolean(opt.isCorrect);
        telemetry.track({
          stage_id: scr.stage_id,
          activity_id: scr.id,
          objective_id: scr.objective_id,
          action_type: 'attempt_submitted',
          attempt_number: st.attempts,
          is_correct: ok,
          misconception_code: opt.misconceptionCode || null,
          duration_ms: elapsedMs(scr.id),
          response_payload: { picked: opt.text }
        });

        if (isMast) {
          st.solved = ok;
          st.fb = 'Response recorded. Tap Continue for your next check.';
          st.fbKind = 'neutral';
        } else if (ok) {
          st.solved = true;
          st.fb = opt.feedback || 'Spot on!';
          st.fbKind = 'ok';
          playStudioAudio('praise_spot_on');
        } else {
          st.fb = opt.hint || 'Check the clue and try again.';
          st.fbKind = 'hint';
          playStudioAudio('try_again_clue');
        }
        renderCurrentScreen();
      };
      col.appendChild(btn);
    });

    if (st.fb) {
      const ico = st.fbKind === 'ok' ? '🌟' : st.fbKind === 'hint' ? '💡' : '📝';
      body.querySelector('#mcqFb').innerHTML = `<div class="feedback-box ${esc(st.fbKind)}"><span>${ico}</span><div>${esc(st.fb)}</div></div>`;
    }
  }

  function renderAjyalReaderScreen(body, scr) {
    startTimer(scr.id);
    if (!STATE.reader[scr.id]) {
      STATE.reader[scr.id] = {
        secIdx: 0, taskIdx: 0, largeText: false, rulerOn: false, focusedSentId: null,
        solved: {}, wrongOpts: {}, wrongSentId: null, fb: null, fbKind: null,
        activeEvidenceId: null, audioPlaying: false, splitPct: 58
      };
    }
    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-${esc(scr.pathType || 'core')}">${esc(scr.badge)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <p class="task-line">${esc(scr.cue)}</p>
      <div id="ajyalReaderHost"></div>
    `;
    const host = body.querySelector('#ajyalReaderHost');
    if (global.AjyalReader && host) {
      global.AjyalReader.mount(host, scr.readerConfig, {
        state: STATE.reader[scr.id],
        orderOptions: (id, list, owner) => orderedOptions(id, list, owner),
        onTaskAttempt: (task, isCorrect) => {
          if (isCorrect) playStudioAudio('praise_spot_on');
          else playStudioAudio('try_again_clue');
          telemetry.track({
            stage_id: scr.stage_id,
            activity_id: `${scr.id}_${task.id}`,
            objective_id: scr.objective_id,
            action_type: 'attempt_submitted',
            attempt_number: 1,
            is_correct: Boolean(isCorrect),
            duration_ms: elapsedMs(scr.id)
          });
          refreshFooterNextCue(scr);
        },
        onAllComplete: () => refreshFooterNextCue(scr)
      });
    }
  }

  function attachPointerDrag(sourceEls, targetEls, onDrop, onTap) {
    sourceEls.forEach((srcEl) => {
      srcEl.style.touchAction = 'none';
      srcEl.addEventListener('pointerdown', (ev) => {
        if (srcEl.disabled || ev.button > 0) return;
        const startX = ev.clientX;
        const startY = ev.clientY;
        const rect = srcEl.getBoundingClientRect();
        let dragging = false;
        let ghost = null;
        let activeTarget = null;

        const clearHover = () => {
          targetEls.forEach((t) => t.classList.remove('is-drop-hover'));
          activeTarget = null;
        };

        const findTarget = (cx, cy) => {
          for (const t of targetEls) {
            if (t.dataset.locked === '1') continue;
            const r = t.getBoundingClientRect();
            const pad = 10;
            if (cx >= r.left - pad && cx <= r.right + pad && cy >= r.top - pad && cy <= r.bottom + pad) {
              return t;
            }
          }
          return null;
        };

        const onMove = (mev) => {
          const dx = mev.clientX - startX;
          const dy = mev.clientY - startY;
          if (!dragging && Math.hypot(dx, dy) > 6) {
            dragging = true;
            ghost = srcEl.cloneNode(true);
            ghost.className = srcEl.className + ' pa-drag-ghost';
            ghost.style.width = rect.width + 'px';
            ghost.style.left = rect.left + 'px';
            ghost.style.top = rect.top + 'px';
            document.body.appendChild(ghost);
            srcEl.classList.add('is-dragging');
          }
          if (dragging && ghost) {
            ghost.style.left = (rect.left + dx) + 'px';
            ghost.style.top = (rect.top + dy) + 'px';
            clearHover();
            const hit = findTarget(mev.clientX, mev.clientY);
            if (hit) {
              hit.classList.add('is-drop-hover');
              activeTarget = hit;
            }
          }
        };

        const cleanup = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onUp);
          if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
          srcEl.classList.remove('is-dragging');
          clearHover();
        };

        const onUp = (uev) => {
          const hit = dragging ? (activeTarget || findTarget(uev.clientX, uev.clientY)) : null;
          const wasDragging = dragging;
          cleanup();
          if (wasDragging) {
            if (hit) onDrop(srcEl, hit);
          } else if (typeof onTap === 'function') {
            onTap(srcEl);
          }
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      });
    });
  }

  function renderParaArchitect(body, scr) {
    startTimer(scr.id);
    if (!STATE.paraArch[scr.id]) {
      STATE.paraArch[scr.id] = {
        step: 'order',
        slotIds: [null, null, null, null],
        lockedSlots: [false, false, false, false],
        rolesPicked: {},
        selectedRole: null,
        attempts: 0,
        done: false,
        fb: null,
        fbKind: null
      };
    }
    const st = STATE.paraArch[scr.id];
    const itemsById = Object.fromEntries(scr.items.map((x) => [x.id, x]));
    const slots = global.LessonKit ? global.LessonKit.slotsHtml((st.step === 'tag' ? 1 : 0) + (st.done ? 1 : 0), 2, 'Paragraph steps') : '';
    const activeCue = st.step === 'order' ? scr.cue : (scr.cueStep2 || 'Drag each job label onto its sentence.');

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-core">${esc(scr.badge)}</span>
        ${slots}
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <p class="task-line">${esc(activeCue)}</p>
      <div id="paraArchHost"></div>
      <div id="paraArchFb"></div>
    `;

    const host = body.querySelector('#paraArchHost');
    if (st.step === 'order') {
      const shuffled = orderedOptions('para_arch_tiles_' + scr.id, scr.items, scr);
      const placedSet = new Set(st.slotIds.filter(Boolean));
      const remaining = shuffled.filter((item) => !placedSet.has(item.id));
      const firstEmptyIdx = st.slotIds.findIndex((id) => !id);
      const allFilled = firstEmptyIdx === -1;

      const renderSlotHtml = (slotIdx) => {
        const pid = st.slotIds[slotIdx];
        const item = pid ? itemsById[pid] : null;
        const isLocked = Boolean(st.lockedSlots[slotIdx]);
        const isNext = !item && slotIdx === firstEmptyIdx;
        const hint = scr.items[slotIdx] ? scr.items[slotIdx].slotHint : `Sentence ${slotIdx + 1}`;
        return `
          <button type="button" class="pa-slot ${item ? 'is-filled' : ''} ${isLocked ? 'is-locked' : ''} ${isNext ? 'is-next' : ''}"
            data-slot="${slotIdx}" data-locked="${isLocked ? '1' : '0'}" ${(!item || isLocked) ? 'aria-disabled="true"' : ''}>
            <span class="pa-slot-num">${isLocked ? '✓' : (slotIdx + 1)}</span>
            <span class="pa-slot-text">${item ? esc(item.text) : esc(hint)}</span>
          </button>
        `;
      };

      host.innerHTML = `
        <div class="pa-grid">
          <div class="pa-col">
            <div class="pa-para-group">
              <div class="pa-para-head">Paragraph 1 — Overview</div>
              <div class="pa-slots">
                ${renderSlotHtml(0)}
                ${renderSlotHtml(1)}
              </div>
            </div>
            <div class="pa-para-group">
              <div class="pa-para-head">Paragraph 2 — Design &amp; Safety</div>
              <div class="pa-slots">
                ${renderSlotHtml(2)}
                ${renderSlotHtml(3)}
              </div>
            </div>
          </div>
          <div class="pa-col">
            <div class="pa-col-title">Sentences</div>
            <div class="pa-pool" id="paPool">
              ${remaining.map((item) => `
                <button type="button" class="pa-tile" data-bid="${esc(item.id)}">${esc(item.text)}</button>
              `).join('')}
              ${allFilled ? `<button type="button" class="btn btn-primary" id="paCheckOrderBtn">Check order</button>` : ''}
            </div>
          </div>
        </div>
      `;

      const placeCardInSlot = (bid, targetIdx) => {
        if (targetIdx < 0 || targetIdx > 3 || st.lockedSlots[targetIdx]) return;
        const prevIdx = st.slotIds.indexOf(bid);
        if (prevIdx !== -1 && !st.lockedSlots[prevIdx]) st.slotIds[prevIdx] = null;
        st.slotIds[targetIdx] = bid;
        st.fb = null;
        renderCurrentScreen();
      };

      attachPointerDrag(
        Array.from(host.querySelectorAll('.pa-tile')),
        Array.from(host.querySelectorAll('.pa-slot')),
        (srcEl, targetEl) => {
          placeCardInSlot(srcEl.dataset.bid, Number(targetEl.dataset.slot));
        },
        (srcEl) => {
          const openIdx = st.slotIds.findIndex((id, idx) => !id && !st.lockedSlots[idx]);
          if (openIdx !== -1) placeCardInSlot(srcEl.dataset.bid, openIdx);
        }
      );

      host.querySelectorAll('.pa-slot.is-filled:not(.is-locked)').forEach((btn) => {
        btn.onclick = () => {
          const idx = Number(btn.dataset.slot);
          if (!st.lockedSlots[idx]) {
            st.slotIds[idx] = null;
            st.fb = null;
            renderCurrentScreen();
          }
        };
      });

      const chk = host.querySelector('#paCheckOrderBtn');
      if (chk) {
        chk.onclick = () => {
          st.attempts += 1;
          const expected = ['b1', 'b2', 'b3', 'b4'];
          let wrongCount = 0;
          expected.forEach((id, i) => {
            if (st.slotIds[i] === id) {
              st.lockedSlots[i] = true;
            } else {
              st.slotIds[i] = null;
              wrongCount += 1;
            }
          });
          const exact = wrongCount === 0;
          telemetry.track({
            stage_id: scr.stage_id,
            activity_id: scr.id + '_order',
            objective_id: scr.objective_id,
            action_type: 'attempt_submitted',
            attempt_number: st.attempts,
            is_correct: exact,
            duration_ms: elapsedMs(scr.id)
          });
          if (exact) {
            st.step = 'tag';
            st.fb = 'Great order! Now match each sentence to its job.';
            st.fbKind = 'ok';
            playStudioAudio('praise_spot_on');
          } else {
            st.fb = 'Green boxes are locked in! Place the remaining cards using the slot clues.';
            st.fbKind = 'hint';
            playStudioAudio('try_again_clue');
          }
          renderCurrentScreen();
        };
      }
    } else {
      const ordered = scr.items.slice().sort((a, b) => a.order - b.order);
      const shuffledRoles = orderedOptions('para_arch_roles_' + scr.id, scr.roleOptions, scr);
      const lockedRoles = new Set(
        ordered.filter((it) => st.rolesPicked[it.id] === it.role).map((it) => it.role)
      );
      const remainingRoles = shuffledRoles.filter((r) => !lockedRoles.has(r));

      const renderRoleRow = (item) => {
        const picked = st.rolesPicked[item.id];
        const isRight = picked === item.role;
        const isWrong = Boolean(picked) && !isRight;
        return `
          <div class="pa-role-drop ${isRight ? 'is-ok' : (isWrong ? 'is-wrong' : '')}"
            data-item="${esc(item.id)}" data-locked="${isRight ? '1' : '0'}">
            <div class="pa-role-sent">${esc(item.text)}</div>
            <div class="pa-role-slot ${isRight ? 'is-ok' : (isWrong ? 'is-wrong' : '')}">
              ${isRight ? '✓ ' + esc(picked) : (isWrong ? esc(picked) + ' — try another' : 'Drop job here')}
            </div>
          </div>
        `;
      };

      host.innerHTML = `
        <div class="pa-grid pa-grid-tags">
          <div class="pa-col">
            <div class="pa-para-group">
              <div class="pa-para-head">Paragraph 1 — Overview</div>
              <div class="pa-role-list">
                ${renderRoleRow(ordered[0])}
                ${renderRoleRow(ordered[1])}
              </div>
            </div>
            <div class="pa-para-group">
              <div class="pa-para-head">Paragraph 2 — Design &amp; Safety</div>
              <div class="pa-role-list">
                ${renderRoleRow(ordered[2])}
                ${renderRoleRow(ordered[3])}
              </div>
            </div>
          </div>
          <div class="pa-col">
            <div class="pa-col-title">Sentence Jobs</div>
            <div class="pa-pool" id="paRolePool">
              ${remainingRoles.map((r) => `
                <button type="button" class="pa-role-chip ${st.selectedRole === r ? 'is-selected' : ''}" data-role="${esc(r)}">${esc(r)}</button>
              `).join('')}
            </div>
          </div>
        </div>
      `;

      const assignRole = (id, role) => {
        const item = itemsById[id];
        if (!item || st.rolesPicked[id] === item.role) return;
        st.rolesPicked[id] = role;
        st.selectedRole = null;
        if (role === item.role) {
          const allTagged = scr.items.every((it) => st.rolesPicked[it.id] === it.role);
          if (allTagged) {
            st.done = true;
            st.fb = 'Spot on! Every sentence now has a clear job in its paragraph.';
            st.fbKind = 'ok';
            playStudioAudio('praise_spot_on');
            telemetry.track({
              stage_id: scr.stage_id,
              activity_id: scr.id,
              objective_id: scr.objective_id,
              action_type: 'attempt_submitted',
              attempt_number: 1,
              is_correct: true,
              duration_ms: elapsedMs(scr.id)
            });
          } else {
            st.fb = null;
          }
        } else {
          st.fb = 'Not quite — check whether this sentence gives location, size, features, or safety value.';
          st.fbKind = 'hint';
          playStudioAudio('try_again_clue');
        }
        renderCurrentScreen();
      };

      attachPointerDrag(
        Array.from(host.querySelectorAll('.pa-role-chip')),
        Array.from(host.querySelectorAll('.pa-role-drop')),
        (srcEl, targetEl) => {
          assignRole(targetEl.dataset.item, srcEl.dataset.role);
        },
        (srcEl) => {
          const r = srcEl.dataset.role;
          st.selectedRole = (st.selectedRole === r) ? null : r;
          renderCurrentScreen();
        }
      );

      host.querySelectorAll('.pa-role-drop').forEach((row) => {
        row.onclick = () => {
          if (row.dataset.locked === '1') return;
          if (st.selectedRole) {
            assignRole(row.dataset.item, st.selectedRole);
          }
        };
      });
    }

    const fbBox = body.querySelector('#paraArchFb');
    if (st.fb) {
      fbBox.innerHTML = `<div class="feedback-box ${st.fbKind === 'ok' ? 'ok' : 'hint'}"><span>${st.fbKind === 'ok' ? '✓' : '💡'}</span><div>${esc(st.fb)}</div></div>`;
    }
  }

  function renderClauseCombiner(body, scr) {
    startTimer(scr.id);
    if (!STATE.punctLab[scr.id]) {
      STATE.punctLab[scr.id] = { rIdx: 0, toggled: {}, pickedLinker: null, solvedRounds: {}, attempts: 0, done: false, fb: null, fbKind: null };
    }
    const st = STATE.punctLab[scr.id];
    const rounds = scr.rounds || [];
    const cur = rounds[st.rIdx] || rounds[0];
    const doneCount = Object.keys(st.solvedRounds).length;
    const slots = global.LessonKit ? global.LessonKit.slotsHtml(doneCount, rounds.length, 'Sentence rounds') : '';

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-core">${esc(scr.badge)}</span>
        ${slots}
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <p class="task-line">${esc(scr.cue)}</p>
      <div class="cc-panel" id="ccPanel"></div>
      <div id="ccFb"></div>
    `;

    const panel = body.querySelector('#ccPanel');
    if (cur.mode === 'repair') {
      const roundSolved = Boolean(st.solvedRounds[cur.id]);
      panel.innerHTML = `
        <p class="q-prompt-lg">${esc(cur.instruction)}</p>
        <div class="cc-tokens">
          ${(cur.tokens || []).map((tok) => {
            const active = Boolean(st.toggled[tok.id]);
            const shown = active ? tok.good : tok.bad;
            const cls = roundSolved ? 'is-ok' : (active ? 'is-edited' : (tok.needsFix ? 'is-warn' : 'is-plain'));
            return `<button type="button" class="cc-tok ${cls}" data-tid="${esc(tok.id)}" ${roundSolved || !tok.needsFix ? 'disabled' : ''}>${esc(shown)}</button>`;
          }).join(' ')}
        </div>
        <div class="cc-actions">
          ${!roundSolved
            ? `<button type="button" class="btn btn-primary" id="ccCheckBtn">Check Repair</button>`
            : st.rIdx < rounds.length - 1
              ? `<button type="button" class="btn btn-primary" id="ccNextBtn">Next Sentence →</button>`
              : ''}
        </div>
      `;
      panel.querySelectorAll('.cc-tok').forEach((btn) => {
        btn.onclick = () => {
          const tid = btn.dataset.tid;
          st.toggled[tid] = !st.toggled[tid];
          st.fb = null;
          renderCurrentScreen();
        };
      });
      const chk = panel.querySelector('#ccCheckBtn');
      if (chk) {
        chk.onclick = () => {
          st.attempts += 1;
          const missed = (cur.tokens || []).find((tok) => tok.needsFix && !st.toggled[tok.id]);
          const ok = !missed;
          telemetry.track({
            stage_id: scr.stage_id,
            activity_id: `${scr.id}_${cur.id}`,
            objective_id: scr.objective_id,
            action_type: 'attempt_submitted',
            attempt_number: st.attempts,
            is_correct: ok,
            duration_ms: elapsedMs(scr.id)
          });
          if (ok) {
            st.solvedRounds[cur.id] = true;
            st.fb = 'Clean punctuation and capitals! Tap Next Sentence.';
            st.fbKind = 'ok';
            playStudioAudio('praise_spot_on');
          } else {
            st.fb = missed.hint || 'Tap each underlined error word to capitalize or add a full stop.';
            st.fbKind = 'hint';
            playStudioAudio('try_again_clue');
          }
          renderCurrentScreen();
        };
      }
      const nxt = panel.querySelector('#ccNextBtn');
      if (nxt) {
        nxt.onclick = () => {
          st.rIdx += 1;
          st.fb = null;
          renderCurrentScreen();
        };
      }
    } else {
      const pickedOpt = (cur.options || []).find((o) => o.linker === st.pickedLinker);
      const preview = pickedOpt ? pickedOpt.preview : `${cur.factA}, [ ___ ] ${cur.factB}`;
      panel.innerHTML = `
        <p class="q-prompt-lg">${esc(cur.instruction)}</p>
        <div class="cc-fact-pair">
          <div class="cc-fact-card">${esc(cur.factA)}</div>
          <span class="cc-plus">+</span>
          <div class="cc-fact-card">${esc(cur.factB)}</div>
        </div>
        <div class="cc-preview-box">${esc(preview)}</div>
        <div class="options-col cc-linker-opts" id="ccLinkerOpts"></div>
      `;
      const lCol = panel.querySelector('#ccLinkerOpts');
      orderedOptions(scr.id + '_' + cur.id, cur.options, cur).forEach((opt) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'opt-btn';
        if (st.pickedLinker === opt.linker) b.classList.add(opt.isCorrect ? 'correct' : 'wrong');
        b.disabled = Boolean(st.solvedRounds[cur.id]);
        b.innerHTML = `<span class="opt-btn-inner"><span class="opt-svg-icon">${getSvgIcon(opt.isCorrect && st.solvedRounds[cur.id] ? 'check' : 'spark')}</span><span>Linker: <strong>${esc(opt.linker)}</strong></span></span>`;
        b.onclick = () => {
          st.attempts += 1;
          st.pickedLinker = opt.linker;
          const ok = Boolean(opt.isCorrect);
          telemetry.track({
            stage_id: scr.stage_id,
            activity_id: `${scr.id}_${cur.id}`,
            objective_id: scr.objective_id,
            action_type: 'attempt_submitted',
            attempt_number: st.attempts,
            is_correct: ok,
            duration_ms: elapsedMs(scr.id)
          });
          if (ok) {
            st.solvedRounds[cur.id] = true;
            st.done = true;
            st.fb = opt.feedback;
            st.fbKind = 'ok';
            playStudioAudio('praise_spot_on');
          } else {
            st.fb = opt.hint;
            st.fbKind = 'hint';
            playStudioAudio('try_again_clue');
          }
          renderCurrentScreen();
        };
        lCol.appendChild(b);
      });
    }

    if (st.fb) {
      body.querySelector('#ccFb').innerHTML = `<div class="feedback-box ${esc(st.fbKind)}"><span>${st.fbKind === 'ok' ? '🌟' : '💡'}</span><div>${esc(st.fb)}</div></div>`;
    }
  }

  function renderRedPenClinic(body, scr) {
    startTimer(scr.id);
    if (!STATE.redPen[scr.id]) {
      STATE.redPen[scr.id] = { activeId: 'e1', stepByBug: {}, codePicked: {}, fixed: {}, fb: null, fbKind: null, done: false };
    }
    const st = STATE.redPen[scr.id];
    const bugs = scr.bugs || [];
    const fixedCount = Object.keys(st.fixed).length;
    const slots = global.LessonKit ? global.LessonKit.slotsHtml(fixedCount, bugs.length, 'Errors repaired') : '';
    const activeBug = bugs.find((b) => b.id === st.activeId) || bugs[0];
    const activeDone = Boolean(st.fixed[activeBug.id]);
    const step = st.stepByBug[activeBug.id] || 'code';

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-core">${esc(scr.badge)}</span>
        ${slots}
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <p class="task-line">${esc(scr.cue)}</p>
      <div class="rp-split">
        <div class="rp-paper">
          <div class="rp-paper-label">Tap a highlighted mistake:</div>
          <div class="rp-draft">
            ${(scr.sentenceParts || []).map((part) => {
              if (part.type === 'text') return `<span>${esc(part.text)}</span>`;
              const bDef = bugs.find((b) => b.id === part.id);
              const isFix = Boolean(st.fixed[part.id]);
              const isAct = st.activeId === part.id;
              const txt = isFix ? st.fixed[part.id] : part.bad;
              return `<button type="button" class="rp-err-chip ${isFix ? 'is-fixed' : 'is-bad'} ${isAct ? 'is-active' : ''}" data-eid="${esc(part.id)}">${esc(txt)}${isFix && bDef ? ` <sup>${esc(bDef.code)}</sup>` : ''}</button>`;
            }).join('')}
          </div>
        </div>
        <div class="rp-clinic-panel" id="rpClinicPanel"></div>
      </div>
      <div id="rpFb"></div>
    `;

    body.querySelectorAll('.rp-err-chip').forEach((btn) => {
      btn.onclick = () => {
        st.activeId = btn.dataset.eid;
        st.fb = null;
        renderCurrentScreen();
      };
    });

    const panel = body.querySelector('#rpClinicPanel');
    if (activeDone) {
      panel.innerHTML = `<div class="feedback-box ok"><span>✓</span><div>Fixed <strong>${esc(activeBug.bad)}</strong> → <strong>${esc(st.fixed[activeBug.id])}</strong> (${esc(activeBug.code)}). Tap another highlighted error!</div></div>`;
    } else if (step === 'code') {
      panel.innerHTML = `
        <div class="rp-step-head">Step 1: What type of error is "<strong>${esc(activeBug.bad)}</strong>"?</div>
        <div class="rp-code-row">
          ${[
            { code: 'P', label: 'P • Punctuation / Capital' },
            { code: 'SP', label: 'SP • Spelling' },
            { code: 'G', label: 'G • Grammar / Plural' }
          ].map((c) => `
            <button type="button" class="rp-code-btn ${st.codePicked[activeBug.id] === c.code ? 'is-picked' : ''}" data-code="${c.code}">${esc(c.label)}</button>
          `).join('')}
        </div>
      `;
      panel.querySelectorAll('.rp-code-btn').forEach((btn) => {
        btn.onclick = () => {
          const picked = btn.dataset.code;
          st.codePicked[activeBug.id] = picked;
          if (picked === activeBug.code) {
            st.stepByBug[activeBug.id] = 'fix';
            st.fb = `Spot on! That is a ${picked} error. Now choose the clean repair.`;
            st.fbKind = 'ok';
            playStudioAudio('praise_spot_on');
          } else {
            st.fb = activeBug.codeHint;
            st.fbKind = 'hint';
            playStudioAudio('try_again_clue');
          }
          renderCurrentScreen();
        };
      });
    } else {
      panel.innerHTML = `<div class="rp-step-head">Step 2 (${esc(activeBug.code)}): Choose the clean replacement for "<strong>${esc(activeBug.bad)}</strong>":</div><div class="options-col" id="rpFixOpts"></div>`;
      const fCol = panel.querySelector('#rpFixOpts');
      orderedOptions('rp_fix_' + activeBug.id, activeBug.options, activeBug).forEach((opt) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'opt-btn';
        b.textContent = opt.text;
        b.onclick = () => {
          const ok = Boolean(opt.isCorrect);
          if (ok) {
            st.fixed[activeBug.id] = opt.text;
            const nextOpen = bugs.find((x) => !st.fixed[x.id]);
            if (nextOpen) {
              st.activeId = nextOpen.id;
              st.fb = opt.feedback + ' Next mistake selected!';
            } else {
              st.done = true;
              st.fb = 'Sharp detective editing! All three errors (P, SP, G) are repaired cleanly.';
              telemetry.track({
                stage_id: scr.stage_id,
                activity_id: scr.id,
                objective_id: scr.objective_id,
                action_type: 'attempt_submitted',
                attempt_number: 1,
                is_correct: true,
                duration_ms: elapsedMs(scr.id)
              });
            }
            st.fbKind = 'ok';
            playStudioAudio('praise_spot_on');
          } else {
            st.fb = opt.hint;
            st.fbKind = 'hint';
            playStudioAudio('try_again_clue');
          }
          renderCurrentScreen();
        };
        fCol.appendChild(b);
      });
    }

    if (st.fb) {
      body.querySelector('#rpFb').innerHTML = `<div class="feedback-box ${esc(st.fbKind)}"><span>${st.fbKind === 'ok' ? '🌟' : '💡'}</span><div>${esc(st.fb)}</div></div>`;
    }
  }

  function renderWritingWorkshopScreen(body, scr) {
    startTimer(scr.id);
    const modelScr = getScreenDef('scr_model_read');
    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-core">${esc(scr.badge)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <p class="task-line">${esc(scr.cue)}</p>
      <div id="writingWorkshopHost"></div>
    `;
    const wwCfg = global.EW5_U3_WRITING_CONFIG || global.WRITING_WORKSHOP_CONFIG;
    if (!STATE.wwState && wwCfg) {
      STATE.wwState = {
        step: 1,
        selectedFactId: null,
        placed: {},
        planFb: null,
        planFbKind: null,
        headline: (wwCfg.headlines && wwCfg.headlines[0]) || wwCfg.title || 'Undersea Highway: The Channel Tunnel',
        authorName: '',
        p1: '',
        p2: '',
        activeIssueKey: null,
        checks: {},
        dismissedWords: [],
        published: false,
        submitStatus: null
      };
    }
    const host = body.querySelector('#writingWorkshopHost');
    if (global.WritingWorkshop && wwCfg && host) {
      global.WritingWorkshop.mount(host, wwCfg, {
        state: STATE.wwState,
        modelReaderCfg: modelScr ? modelScr.readerConfig : null,
        // Revise & Edit: an answer revealed after two tries is logged for the teacher (telemetry hint_requested).
        onSupport: (ev) => {
          telemetry.track({
            stage_id: scr.stage_id,
            activity_id: scr.id,
            objective_id: scr.objective_id,
            action_type: 'hint_requested',
            used_hint: true,
            response_payload: { level: ev.level, paragraph: ev.para, code: ev.code, rule: ev.title, word: ev.word, source: ev.source }
          });
        },
        onPublish: (payload) => {
          STATE.wwPublished = true;
          STATE.wwPayload = payload;
          playStudioAudio('praise_spot_on');
          telemetry.track({
            stage_id: scr.stage_id,
            activity_id: scr.id,
            objective_id: scr.objective_id,
            action_type: 'attempt_submitted',
            attempt_number: 1,
            is_correct: true,
            duration_ms: elapsedMs(scr.id),
            response_payload: {
              words: payload.analytics ? payload.analytics.words : 0,
              topicPct: payload.analytics ? payload.analytics.topicPct : 0,
              answersRevealed: payload.revisionSupport ? payload.revisionSupport.answersRevealed : 0,
              hintsOpened: payload.revisionSupport ? payload.revisionSupport.hintsOpened : 0
            }
          });
          refreshFooterNextCue(scr);
        }
      });
    }
  }

  function renderValueScreen(body, scr) {
    startTimer(scr.id);
    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-core">${esc(scr.badge)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <p class="task-line">${esc(scr.cue)}</p>
      <div class="value-wrap">
        <blockquote class="value-quote">${esc(scr.quote)}</blockquote>
        <div class="value-grid" id="valChoices"></div>
        <div id="valFb"></div>
      </div>
    `;
    const vc = body.querySelector('#valChoices');
    orderedOptions(scr.id, scr.choices, scr).forEach((ch) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'val-card' + (STATE.value.choiceId === ch.id ? ' is-selected' : '');
      b.innerHTML = `<div class="val-tag">${esc(ch.tag)}</div><div class="val-title">${esc(ch.title)}</div>`;
      b.onclick = () => {
        STATE.value.choiceId = ch.id;
        playStudioAudio('praise_spot_on');
        telemetry.track({
          stage_id: scr.stage_id,
          activity_id: scr.id,
          objective_id: scr.objective_id,
          objective_type: 'affective',
          action_type: 'affective_reflection_submitted',
          is_correct: true,
          response_payload: { choice_id: ch.id, tag: ch.tag },
          duration_ms: elapsedMs(scr.id)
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

  function renderMastOrder(body, scr) {
    startTimer(scr.id);
    if (!STATE.mastOrder[scr.id]) {
      STATE.mastOrder[scr.id] = { placed: [], attempted: false, solved: false };
    }
    const st = STATE.mastOrder[scr.id];
    const tiles = orderedOptions('mast_tiles_' + scr.id, scr.tokens, scr);

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-mastery">${esc(scr.badge)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <p class="task-line">${esc(scr.cue)}</p>
      <div class="mcq-single-wrap">
        <p class="q-prompt-lg">${esc(scr.prompt)}</p>
        <div class="mo-tray" id="moTray">
          ${st.placed.length
            ? st.placed.map((t, i) => `<button type="button" class="mo-chip is-placed" data-i="${i}" ${st.attempted ? 'disabled' : ''}>${esc(t)}</button>`).join('')
            : '<span class="mo-placeholder">Tap the word tiles below in order...</span>'}
        </div>
        <div class="mo-pool" id="moPool">
          ${tiles.map((t) => {
            const used = st.placed.includes(t);
            return `<button type="button" class="mo-chip" data-tok="${esc(t)}" ${st.attempted || used ? 'disabled' : ''}>${esc(t)}</button>`;
          }).join('')}
        </div>
        <div style="margin-top:14px;">
          <button type="button" class="btn btn-primary" id="moSubmitBtn" ${st.attempted || st.placed.length < tiles.length ? 'disabled' : ''}>Submit Sentence</button>
        </div>
        <div id="moFb"></div>
      </div>
    `;

    body.querySelectorAll('#moPool .mo-chip').forEach((btn) => {
      btn.onclick = () => {
        if (st.attempted) return;
        st.placed.push(btn.dataset.tok);
        renderCurrentScreen();
      };
    });
    body.querySelectorAll('#moTray .mo-chip').forEach((btn) => {
      btn.onclick = () => {
        if (st.attempted) return;
        st.placed.splice(Number(btn.dataset.i), 1);
        renderCurrentScreen();
      };
    });
    const sub = body.querySelector('#moSubmitBtn');
    if (sub) {
      sub.onclick = () => {
        if (st.attempted || st.placed.length < tiles.length) return;
        const built = st.placed.join(' ').trim();
        const ok = built === scr.answer;
        st.attempted = true;
        st.solved = ok;
        telemetry.track({
          stage_id: scr.stage_id,
          activity_id: scr.id,
          objective_id: scr.objective_id,
          action_type: 'attempt_submitted',
          attempt_number: 1,
          is_correct: ok,
          duration_ms: elapsedMs(scr.id),
          response_payload: { built }
        });
        renderCurrentScreen();
      };
    }
    if (st.attempted) {
      body.querySelector('#moFb').innerHTML = `<div class="feedback-box neutral"><span>📝</span><div>Response recorded. Tap Continue for your next check.</div></div>`;
    }
  }

  function validateMastType(val) {
    const raw = String(val || '').trim();
    if (!raw) return false;
    const startsCapOr38 = /^([A-Z]|38\b)/.test(raw);
    const endsPunct = /[.!]$/.test(raw);
    const low = raw.toLowerCase();
    const hasPluralUnits = /\bkilometres\b|\bkm\b/.test(low) && !/\bkilometre\b/.test(low);
    const hasNumber = /\b(thirty-eight|38)\b/.test(low);
    const hasUnderSea = /\bunder\s+the\s+sea\b/.test(low);
    const hasVerb = /\b(go|goes|run|runs|are|is|lie|lies|travel|travels|stretch|stretches)\b/.test(low);
    return startsCapOr38 && endsPunct && hasPluralUnits && hasNumber && hasUnderSea && hasVerb;
  }

  function renderMastType(body, scr) {
    startTimer(scr.id);
    if (!STATE.mastType[scr.id]) {
      STATE.mastType[scr.id] = { text: '', attempted: false, solved: false };
    }
    const st = STATE.mastType[scr.id];
    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-mastery">${esc(scr.badge)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <p class="task-line">${esc(scr.cue)}</p>
      <div class="mcq-single-wrap">
        <p class="q-prompt-lg">${esc(scr.prompt)}</p>
        <div class="mt-note-card">Diagram note: <strong>${esc(scr.roughNote)}</strong></div>
        <div class="mt-input-row">
          <input id="mtInput" type="text" class="mt-input" value="${esc(st.text)}" placeholder="${esc(scr.examplePlaceholder || '')}" ${st.attempted ? 'disabled' : ''} aria-label="Corrected sentence input" />
          <button type="button" class="btn btn-primary" id="mtSubmitBtn" ${st.attempted ? 'disabled' : ''}>Submit Sentence</button>
        </div>
        <div id="mtFb"></div>
      </div>
    `;
    const inp = body.querySelector('#mtInput');
    if (inp) {
      inp.oninput = () => { st.text = inp.value; };
    }
    const sub = body.querySelector('#mtSubmitBtn');
    if (sub) {
      sub.onclick = () => {
        if (st.attempted) return;
        const val = (inp ? inp.value : st.text).trim();
        if (!val) return;
        st.text = val;
        const ok = validateMastType(val);
        st.attempted = true;
        st.solved = ok;
        telemetry.track({
          stage_id: scr.stage_id,
          activity_id: scr.id,
          objective_id: scr.objective_id,
          action_type: 'attempt_submitted',
          attempt_number: 1,
          is_correct: ok,
          duration_ms: elapsedMs(scr.id),
          response_payload: { typed: val }
        });
        renderCurrentScreen();
      };
    }
    if (st.attempted) {
      body.querySelector('#mtFb').innerHTML = `<div class="feedback-box neutral"><span>📝</span><div>Response recorded. Tap Continue for your next check.</div></div>`;
    }
  }

  function masteryResultsList() {
    return [
      { id: 'scr_mast_1', objective_id: 'EW5.U3.WRIT.O1', ok: Boolean(STATE.mcq.scr_mast_1 && STATE.mcq.scr_mast_1.solved) },
      { id: 'scr_mast_2', objective_id: 'EW5.U3.WRIT.O2', ok: Boolean(STATE.mastOrder.scr_mast_2 && STATE.mastOrder.scr_mast_2.solved) },
      { id: 'scr_mast_3', objective_id: 'EW5.U3.WRIT.O3', ok: Boolean(STATE.mcq.scr_mast_3 && STATE.mcq.scr_mast_3.solved) },
      { id: 'scr_mast_4', objective_id: 'EW5.U3.WRIT.O4', ok: Boolean(STATE.mastType.scr_mast_4 && STATE.mastType.scr_mast_4.solved) }
    ];
  }

  function renderMasteryGate(body, scr) {
    startTimer(scr.id);
    const ms = STATE.mastery;
    const threshold = scr.passThreshold || 4;
    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-mastery">${esc(scr.badge)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <p class="task-line">${esc(scr.cue)}</p>
      <div class="mastery-gate-card">
        <p class="mg-lead">
          You finished all four independent writing checks. Tap below to unlock your next step.
        </p>
        ${
          !ms.checked
            ? `<button type="button" class="btn btn-accent mg-btn" id="checkMasteryBtn">Verify Writing Check</button>`
            : ms.passedInitial
              ? `<div class="feedback-box ok"><span>🏆</span><div><strong>Mastery Verified!</strong> Tap Continue for your celebration and Workbook step.</div></div>`
              : `<div class="feedback-box hint"><span>🧭</span><div><strong>Review Ready!</strong> Let us check four quick writing keys together and try a rematch.</div></div>`
        }
      </div>
    `;

    const chkBtn = body.querySelector('#checkMasteryBtn');
    if (chkBtn) {
      chkBtn.onclick = () => {
        const res = masteryResultsList();
        const s = res.filter((r) => r.ok).length;
        ms.checked = true;
        ms.initialScore = s;
        ms.passedInitial = s >= threshold;
        saveProgress({ at: scr.id, checked: true, savedAt: new Date().toISOString() });

        if (ms.passedInitial) {
          ms.finalStatus = 'mastered_first_try';
          telemetry.setFinalMasteryResult({
            status: 'mastered_first_try',
            initial_score: s,
            initial_total: res.length,
            remedial_completed: false,
            recheck_passed: null
          });
          playStudioAudio(scr.passAudio, null, { mode: 'user' });
        } else {
          const missedObjs = res.filter((r) => !r.ok).map((r) => r.objective_id);
          ms.recheckItems = DATA.recheckBank ? missedObjs.map((oid) => DATA.recheckBank[oid]).filter(Boolean) : [];
          ms.recheckIdx = 0;
          ms.recheckResults = [];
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
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <p class="task-line">${esc(scr.cue)}</p>
      <div class="remedial-steps-grid">
        ${(scr.steps || []).map((st) => `
          <div class="remedial-step-item">
            <div class="rem-head"><span class="rem-key ${esc(st.cls)}">Key ${st.num}</span> <span class="rem-title">${esc(st.title)}</span></div>
            <div class="rem-detail">${esc(st.detail)}</div>
          </div>
        `).join('')}
      </div>
      <div style="margin-top:16px;text-align:center;">
        <button type="button" class="btn btn-primary" id="remedialReadyBtn">
          ${ms.remedialReviewed ? '✓ Ready! Tap Continue for Rematch →' : '✓ I Reviewed All 4 Keys — Start Rematch'}
        </button>
      </div>
    `;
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
    const bankItems = Array.isArray(ms.recheckItems) && ms.recheckItems.length ? ms.recheckItems : [scr];
    const curIdx = Math.min(ms.recheckIdx || 0, bankItems.length - 1);
    const curItem = bankItems[curIdx];
    const slots = global.LessonKit && bankItems.length > 1
      ? global.LessonKit.slotsHtml((ms.recheckResults || []).length, bankItems.length, 'Rematch checks')
      : '';

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-remedial">${esc(scr.badge)}</span>
        ${slots}
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <p class="task-line">${esc(scr.cue)}</p>
      <div class="mcq-single-wrap">
        <p class="q-prompt-lg">${esc(curItem.prompt)}</p>
        <div class="options-col" id="recheckOpts"></div>
        <div id="recheckFb"></div>
      </div>
    `;

    const col = body.querySelector('#recheckOpts');
    const alreadyDone = Boolean(ms.recheckAttempted);
    orderedOptions('recheck_' + curIdx + '_' + (curItem.objective_id || 'x'), curItem.options, curItem).forEach((opt) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt-btn';
      if (alreadyDone && ms.recheckPicked === opt.text) {
        b.classList.add(opt.isCorrect ? 'correct' : 'wrong');
      }
      b.disabled = alreadyDone;
      b.innerHTML = `<span class="opt-btn-inner"><span class="opt-svg-icon">${getSvgIcon(opt.icon)}</span><span>${esc(opt.text)}</span></span>`;
      b.onclick = () => {
        if (ms.recheckAttempted) return;
        ms.recheckResults = ms.recheckResults || [];
        ms.recheckResults.push({ objective_id: curItem.objective_id || scr.objective_id, passed: Boolean(opt.isCorrect) });
        telemetry.track({
          stage_id: scr.stage_id,
          activity_id: 'recheck_' + (curItem.objective_id || curIdx),
          objective_id: curItem.objective_id || scr.objective_id,
          action_type: 'attempt_submitted',
          attempt_number: 1,
          is_correct: Boolean(opt.isCorrect),
          response_payload: { picked: opt.text }
        });
        if (curIdx + 1 < bankItems.length) {
          ms.recheckIdx = curIdx + 1;
          renderCurrentScreen();
          return;
        }
        ms.recheckAttempted = true;
        ms.recheckPicked = opt.text;
        ms.recheckPassed = ms.recheckResults.every((r) => r.passed);
        ms.finalStatus = ms.recheckPassed ? 'mastered_after_remedial' : 'not_mastered';
        ms.feedback = ms.recheckPassed
          ? 'Well done! Reviewing the four writing keys helped you master every skill.'
          : 'Great effort today! Keep practising the four keys on the Unit 3 writing page in your Workbook.';
        telemetry.setFinalMasteryResult({
          status: ms.finalStatus,
          initial_score: ms.initialScore,
          initial_total: 4,
          remedial_completed: true,
          recheck_passed: ms.recheckPassed
        });
        playStudioAudio(ms.recheckPassed ? 'praise_spot_on' : 'finale_celebrate', null, { mode: 'user' });
        renderCurrentScreen();
      };
      col.appendChild(b);
    });
    if (ms.recheckAttempted && ms.feedback) {
      body.querySelector('#recheckFb').innerHTML = `<div class="feedback-box ${ms.recheckPassed ? 'ok' : 'hint'}"><span>${ms.recheckPassed ? '🌟' : '🧭'}</span><div>${esc(ms.feedback)}</div></div>`;
    }
  }

  function startFinaleCelebration() {
    if (isReducedMotion()) return;
    const old = document.getElementById('finaleCelebrateCanvas');
    if (old) old.remove();
    const cvs = document.createElement('canvas');
    cvs.id = 'finaleCelebrateCanvas';
    cvs.className = 'finale-celebrate-canvas';
    cvs.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cvs);
    const ctx = cvs.getContext('2d');
    if (!ctx) return;
    const palette = ['#f2dc00', '#03a07d', '#1d5bd6', '#eb3c0b', '#fbbf24'];
    const parts = Array.from({ length: 34 }, (_, i) => ({
      x: ((i * 71) % 100) / 100,
      y: -0.06 - ((i % 7) * 0.08),
      vy: 0.16 + (i % 5) * 0.04,
      vx: ((i % 2 === 0 ? 1 : -1) * (0.02 + (i % 3) * 0.01)),
      r: 5 + (i % 4) * 2,
      col: palette[i % palette.length]
    }));
    const t0 = performance.now();
    function tick(now) {
      const dt = Math.min(0.05, (now - t0) / 1000);
      cvs.width = global.innerWidth;
      cvs.height = global.innerHeight;
      ctx.clearRect(0, 0, cvs.width, cvs.height);
      if (now - t0 > 5500) {
        cvs.remove();
        celebrateRafId = null;
        return;
      }
      parts.forEach((p, idx) => {
        const px = ((p.x + p.vx * dt * 2.5 + 1) % 1) * cvs.width;
        const py = ((p.y + p.vy * (now - t0) / 1000) % 1.15) * cvs.height;
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.arc(px + Math.sin(now / 260 + idx) * 14, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      celebrateRafId = requestAnimationFrame(tick);
    }
    celebrateRafId = requestAnimationFrame(tick);
  }

  function renderFinale(body, scr) {
    startTimer(scr.id);
    const mastered = isMasterySuccess();
    const payload = STATE.wwPayload;
    if (mastered) startFinaleCelebration();

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-${mastered ? 'mastery' : 'core'}">${esc(scr.badge)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <p class="task-line">${esc(scr.cue)}</p>
      <div class="finale-hero-box ${mastered ? 'is-mastered' : 'is-effort'}">
        <div class="finale-stars">${mastered ? '★★★' : '🧭'}</div>
        <h3>${mastered ? 'Channel Tunnel Writer Mastered!' : 'Good Writing Effort Today!'}</h3>
        <p>${mastered
          ? 'You planned, drafted, revised, and verified every skill for your Science Magazine feature.'
          : 'Review the four writing keys and try the Unit 3 writing page in your Workbook for extra practice.'}</p>
        ${payload && payload.paragraph1 ? `
          <div class="finale-feature-card">
            <div class="finale-feature-head">${esc(payload.headline || 'Undersea Highway: The Channel Tunnel')}</div>
            <p>${esc(payload.paragraph1)}</p>
            ${payload.paragraph2 ? `<p>${esc(payload.paragraph2)}</p>` : ''}
          </div>
        ` : ''}
        <div class="finale-can-do-list">
          ${(scr.canDoSummary || []).map((line) => `<div class="finale-can-do-item">✓ ${esc(line)}</div>`).join('')}
        </div>
      </div>
    `;
  }

  /* ==================== NAVIGATION, TELEMETRY DRAWER & SHELL ==================== */

  function renderTelemetryDrawer() {
    const body = document.getElementById('tdBody');
    const metaInfo = document.getElementById('tdMetaInfo');
    const badge = document.getElementById('evtCountBadge');
    const snap = telemetry.getSnapshot();
    if (badge) badge.textContent = String(telemetry.events.length);
    if (!body) return;
    const masteryStatus = (snap.final_mastery_report && snap.final_mastery_report.status) || STATE.mastery.finalStatus || 'in_progress';
    if (metaInfo) metaInfo.textContent = `${snap.lesson_id || DATA.meta.id} • Events: ${snap.event_count || 0} • Mastery: ${masteryStatus}`;

    const rows = (snap.objectives || []).map((o) => {
      const pctVal = typeof o.mastery_pct === 'number' ? o.mastery_pct : null;
      const band = global.SCORM && global.SCORM.band ? global.SCORM.band(pctVal) : (o.status || 'n/a');
      return `<div class="td-obj-row"><strong>${esc(o.code || o.objective_id)}</strong> (${esc(o.objective_id)}) [${esc(band)}]: ${esc(o.title_en || o.objective_id)} (${pctVal != null && o.attempts_total > 0 ? pctVal + '%' : 'pending'})</div>`;
    }).join('');

    body.innerHTML = `
      <div class="td-actions">
        <button id="tdExportJsonBtn" class="td-btn" type="button">Export JSON</button>
        <button id="tdExportCsvBtn" class="td-btn" type="button">Export CSV</button>
        <button id="tdResetBtn" class="td-btn td-danger" type="button">Reset Lesson</button>
      </div>
      <div class="td-section"><h3>Objective Performance</h3>${rows}</div>
      <div class="td-section"><h3>LMS Report Snapshot</h3><pre class="td-json">${esc(JSON.stringify(global.SCORM && global.SCORM.buildReport ? global.SCORM.buildReport(snap) : snap, null, 2))}</pre></div>
    `;

    const jBtn = body.querySelector('#tdExportJsonBtn');
    const cBtn = body.querySelector('#tdExportCsvBtn');
    const rBtn = body.querySelector('#tdResetBtn');
    if (jBtn) {
      jBtn.onclick = () => {
        const blob = new Blob([JSON.stringify(telemetry.getSnapshot(), null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'ew5_u3_writing_telemetry.json';
        a.click();
      };
    }
    if (cBtn) {
      cBtn.onclick = () => {
        const lines = ['event_id,stage_id,activity_id,objective_id,action_type,attempt_number,is_correct'];
        telemetry.events.forEach((ev) => lines.push([ev.event_id, ev.stage_id, ev.activity_id, ev.objective_id, ev.action_type, ev.attempt_number, ev.is_correct].join(',')));
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
        a.download = 'ew5_u3_writing_telemetry.csv';
        a.click();
      };
    }
    if (rBtn) {
      rBtn.onclick = () => {
        telemetry.reset();
        try { global.localStorage.removeItem(PROGRESS_KEY); } catch (e) {}
        global.location.reload();
      };
    }
  }

  function navigate(delta) {
    stopAllAudio(false);
    clearAsyncVisuals();
    STATE.cursor = Math.max(0, Math.min(STATE.queue.length - 1, STATE.cursor + delta));
    const scr = getScreenDef(STATE.queue[STATE.cursor]);
    if (!isScreenReadyForNext(scr)) delete STATE.guidedScreens[scr.id];

    telemetry.track({
      stage_id: scr.stage_id,
      activity_id: scr.id,
      objective_id: scr.objective_id || null,
      action_type: 'screen_entered',
      response_payload: { index: STATE.cursor + 1, total: STATE.queue.length }
    });

    if (scr.type === 'finale' && !reportedOnce) {
      reportedOnce = true;
      if (global.SCORM && global.SCORM.report && global.SCORM.buildReport) {
        global.SCORM.report(global.SCORM.buildReport(telemetry.getSnapshot()));
      }
      telemetry.track({
        stage_id: scr.stage_id,
        activity_id: 'lesson_complete',
        action_type: 'lesson_completed',
        response_payload: telemetry.getSnapshot()
      });
    }
    renderCurrentScreen();
  }

  function renderCurrentScreen() {
    clearAsyncVisuals();
    const idx = STATE.cursor;
    const total = STATE.queue.length;
    const scr = getScreenDef(STATE.queue[idx]);
    const pct = Math.max(5, Math.min(100, Math.round(((idx + 1) / total) * 100)));
    const progLbl = document.getElementById('progressLabel');
    const progFill = document.getElementById('progressFill');
    if (progLbl) progLbl.textContent = scr.badge || 'Writing Studio';
    if (progFill) progFill.style.width = pct + '%';

    const card = document.getElementById('screenCard');
    const pathType = scr.pathType || (scr.isMastery ? 'mastery' : 'core');
    card.className = 'screen-card theme-' + pathType;
    card.dataset.screenId = scr.id;
    card.dataset.screenType = scr.type;
    card.dataset.pathType = pathType;
    card.innerHTML = '';

    const body = document.createElement('div');
    body.className = 'screen-body';
    card.appendChild(body);

    if (scr.type === 'hook_tunnel') renderHookTunnel(body, scr);
    else if (scr.type === 'mcq') renderMcqScreen(body, scr);
    else if (scr.type === 'ajyal_reader') renderAjyalReaderScreen(body, scr);
    else if (scr.type === 'para_architect') renderParaArchitect(body, scr);
    else if (scr.type === 'clause_combiner') renderClauseCombiner(body, scr);
    else if (scr.type === 'red_pen_clinic') renderRedPenClinic(body, scr);
    else if (scr.type === 'writing_workshop') renderWritingWorkshopScreen(body, scr);
    else if (scr.type === 'value') renderValueScreen(body, scr);
    else if (scr.type === 'mast_order') renderMastOrder(body, scr);
    else if (scr.type === 'mast_type') renderMastType(body, scr);
    else if (scr.type === 'mastery_gate') renderMasteryGate(body, scr);
    else if (scr.type === 'mastery_remedial') renderMasteryRemedial(body, scr);
    else if (scr.type === 'mastery_recheck') renderMasteryRecheck(body, scr);
    else if (scr.type === 'finale') renderFinale(body, scr);

    if (global.LessonKit) {
      global.LessonKit.placeTaskLine(body);
      global.LessonKit.watchTaskLines(card);
    }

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
      leftWrap.appendChild(gBtn);
      if (global.GuideSpark) global.GuideSpark.attachHome(gBtn);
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

    const slideNo = DATA.screens.findIndex((d) => d.id === scr.id) + 1;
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
      fin.textContent = '↺ Practice Again';
      fin.onclick = () => {
        telemetry.reset();
        global.location.reload();
      };
      footer.appendChild(fin);
    }
    card.appendChild(footer);

    renderTelemetryDrawer();
    if (global.gsap && !isReducedMotion() && lastAnimatedScreenId !== scr.id) {
      lastAnimatedScreenId = scr.id;
      global.gsap.fromTo(card, { y: 10, opacity: 0.92 }, { y: 0, opacity: 1, duration: MOTION.fast, ease: MOTION.ease, clearProps: 'transform' });
    }
    triggerScreenGuide(scr, false);
  }

  function wirePortalAndShell() {
    const fsBtn = document.getElementById('fsToggleBtn');
    const introF = document.getElementById('introF');
    const hudGroup = document.querySelector('.top-bar .hud-group');
    const replayHud = document.getElementById('replayIntroHudBtn');

    function placeFsInHud() {
      if (fsBtn && hudGroup && !hudGroup.contains(fsBtn)) {
        fsBtn.classList.add('in-hud');
        fsBtn.hidden = false;
        hudGroup.insertBefore(fsBtn, hudGroup.firstChild);
      }
    }

    function dismissIntro() {
      const wasDone = STATE.introDone;
      STATE.introDone = true;
      unlockAudio();
      if (introF) {
        introF.classList.add('fade-out');
        setTimeout(() => { introF.hidden = true; }, 440);
      }
      placeFsInHud();
      const curScr = getScreenDef(STATE.queue[STATE.cursor]);
      if (!wasDone && curScr && curScr.type === 'hook_tunnel' && !hookSimApi) {
        renderCurrentScreen();
      } else {
        triggerScreenGuide(curScr, false);
      }
    }

    if (fsBtn) {
      fsBtn.hidden = false;
      fsBtn.onclick = () => {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {});
        } else {
          document.exitFullscreen && document.exitFullscreen().catch(() => {});
        }
      };
    }

    global.addEventListener('message', (ev) => {
      if (ev && ev.data && ev.data.ajyalIntro === 'start') dismissIntro();
    });

    if (replayHud && introF) {
      replayHud.onclick = () => {
        stopAllAudio(false);
        introF.hidden = false;
        introF.classList.remove('fade-out');
        try { introF.contentWindow.postMessage({ ajyalIntroCmd: 'replay' }, '*'); } catch (e) {}
      };
    }

    if (/[?&]test=1\b/.test(global.location.search)) {
      dismissIntro();
    }
  }

  function init() {
    try {
      if (new URLSearchParams(global.location.search).get('teacher') === '1') {
        document.body.classList.add('teacher-mode');
      }
    } catch (e) {}

    const sndBtn = document.getElementById('soundToggleBtn');
    if (sndBtn) {
      sndBtn.onclick = () => {
        STATE.soundEnabled = !STATE.soundEnabled;
        if (!STATE.soundEnabled) stopAllAudio(false);
        sndBtn.textContent = STATE.soundEnabled ? '🔊 Sound' : '🔇 Muted';
      };
    }

    const tToggle = document.getElementById('telemetryToggleBtn');
    const drawer = document.getElementById('telemetryDrawer');
    const tClose = document.getElementById('tdCloseBtn');
    const toggleDrawer = (open) => {
      STATE.drawerOpen = Boolean(open);
      if (drawer) {
        drawer.classList.toggle('open', STATE.drawerOpen);
        drawer.setAttribute('aria-hidden', String(!STATE.drawerOpen));
      }
      if (tToggle) tToggle.setAttribute('aria-expanded', String(STATE.drawerOpen));
    };
    if (tToggle) tToggle.onclick = () => toggleDrawer(!STATE.drawerOpen);
    if (tClose) tClose.onclick = () => toggleDrawer(false);

    telemetry.subscribe(() => renderTelemetryDrawer());
    wirePortalAndShell();
    renderCurrentScreen();
  }

  if (/[?&]test=1\b/.test(global.location.search)) {
    global.__T = { STATE, DATA, renderCurrentScreen };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
