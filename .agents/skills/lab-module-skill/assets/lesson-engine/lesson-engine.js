/**
 * @version 1.0.0
 * LessonEngine — the shared player shell for every interactive lesson (ARCHITECTURE §4.21).
 * Source of truth: .agents/skills/lab-module-skill/assets/lesson-engine/lesson-engine.js
 * Copied into each lesson's res/js/ by scripts/sync_shared.py — never edit a lesson copy.
 *
 * The engine owns: the screen queue and navigation, the footer and its next cue, the guide voice
 * and studio audio, the core screen types (mcq, value, ajyal_reader, mastery_gate, mastery_remedial,
 * mastery_recheck, finale), the mastery path, the SCORM final report, the teacher drawer, and the
 * ?test=1 hook (window.__T) that the browser audits use.
 *
 * A lesson keeps only what is its own in res/js/lesson-player.js:
 *   LessonEngine.extend(function (E) {
 *     E.addState(() => ({ myType: {} }));                     // fresh on start and on reset
 *     E.registerScreen('my_type', { render(body, scr) {…}, isReady(scr) {…}, selfGuided: false });
 *     E.addIcons({ bridge: '<svg…>' });                       // option icons (opt.icon)
 *     E.on('stopAudio' | 'clearVisuals' | 'navigate', fn);    // clean up what the lesson started
 *     E.configure({ guideVoice: /_guide$/, progressLabel: 'Mission' });
 *   });
 * The engine starts itself once the page's scripts have run (or call LessonEngine.start()).
 *
 * Rules kept here for every lesson: no live score during the lesson (PEDAGOGY A6); studio MP3 only,
 * never speechSynthesis (A7); celebration at the finale only; full mastery detail in the drawer and SCORM.
 */
(function (global) {
  'use strict';

  const DATA = global.LESSON_DATA;
  const telemetry = new global.AjyalTelemetry(DATA.meta, DATA.objectives);

  // --- Lesson extension points ---
  const SCREENS = {};            // type -> { render(body, scr), isReady(scr), selfGuided }
  const ICONS = {
    gear: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M4.9 4.9l2.1 2.1m10 10l2.1 2.1M2 12h3m14 0h3M4.9 19.1l2.1-2.1m10-10l2.1-2.1"/></svg>'
  };
  const HOOKS = { stopAudio: [], clearVisuals: [], navigate: [] };
  const STATE_MAKERS = [];
  const CONFIG = {
    // Clips that wake the Guide Spark (Noro speaks them). Every screen's guideAudio is a guide clip too.
    guideVoice: /_guide$|_intro$|^hook_|^gate_|^recheck_guide$|^finale_celebrate$/,
    progressLabel: 'Mission',
    audioIds: null               // null: every clip that has timings in js/audio-timings.js (AUDIO_ENV)
  };
  const GUIDE_CLIPS = new Set();
  (DATA.screens || []).concat(Object.values(DATA.adaptiveBoosters || {})).forEach((s) => { if (s && s.guideAudio) GUIDE_CLIPS.add(s.guideAudio); });

  // Mastery path, read from the data: the mastery checks, the gate, and the two dynamic screens after it
  const MASTERY_IDS = (DATA.screens || []).filter((s) => s.isMastery && s.type === 'mcq').map((s) => s.id);
  const MASTERY_TOTAL = MASTERY_IDS.length;
  const typeId = (t) => ((DATA.screens || []).find((s) => s.type === t) || {}).id || null;
  const REMEDIAL_ID = typeId('mastery_remedial');
  const RECHECK_ID = typeId('mastery_recheck');

  // A clip plays only when it was recorded and timed (js/audio-timings.js); anything else stays silent, never a 404
  let AUDIO_IDS = new Set(Object.keys(global.AUDIO_ENV || {}));

  const STATE = {
    queue: [],
    cursor: 0,
    soundEnabled: true,
    introDone: !document.getElementById('introF'),
    drawerOpen: false,
    guidedScreens: {},
    itemStartMs: {}
  };

  // Everything a run of the lesson changes; built fresh at start and on reset
  function resetState() {
    Object.assign(STATE, {
      queue: DATA.screens.filter((s) => !s.dynamicOnly).map((s) => s.id),
      cursor: 0,
      guidedScreens: {},
      ajyalReader: {},   // scrId -> AjyalReader state
      mcq: {},           // scrId -> { attempts, wrongTexts, solved, locked, fb, kind }
      value: { choiceId: null },
      mastery: { checked: false, initialScore: 0, passedInitial: false, remedialReviewed: false, recheckAttempted: false, recheckPicked: null, recheckPassed: null, finalStatus: null, feedback: null }
    });
    STATE_MAKERS.forEach((fn) => Object.assign(STATE, fn()));
  }

  let currentAudio = null;
  let activeAudioBtn = null;
  const machineTimers = [];
  let audioQueueTimer = null;
  let celebrateRafId = null;
  let lastAnimatedScreenId = null;
  let onSituationIntroDone = null;   // a lesson screen may take over the first guide line (E.setIntroDone)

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
    return ICONS[key] || ICONS.gear;
  }

  function modernPointerHtml(id, dir = 'right', cls = 'guide-hand', styleAttr = '') {
    const tf = dir === 'left' ? 'scaleX(-1)' : dir === 'down' ? 'rotate(90deg)' : dir === 'up' ? 'rotate(-90deg)' : 'none';
    const st = styleAttr ? ` style="${esc(styleAttr)}"` : '';
    const inner = global.GuideSpark && typeof global.GuideSpark.pointerSvg === 'function'
      ? global.GuideSpark.pointerSvg('ptr-img ptr-spark', `transform:${tf}`)
      : `<img class="ptr-img" style="transform:${tf}" src="assets/pointing_hand.png" alt="" />`;
    return `<span class="${esc(cls)}" id="${esc(id)}"${st} aria-hidden="true">${inner}</span>`;
  }

  // Step 2 Parity: Anti-streak option ordering via LessonKit (PEDAGOGY A9)
  function orderedOptions(key, list, owner) {
    if (!Array.isArray(list)) return [];
    if (!global.LessonKit || typeof global.LessonKit.order !== 'function') return list.slice();
    return global.LessonKit.order(key, list, { fixed: Boolean(owner && owner.fixedOrder) });
  }

  // Step 2 Parity: SCORM v2 final report builder (PEDAGOGY A6, ARCHITECTURE §4.14)
  function sendScormFinalReport() {
    if (!global.SCORM || typeof global.SCORM.report !== 'function') {
      if (global.SCORM && global.SCORM.ev) global.SCORM.ev('cert');
      return;
    }
    if (global.SCORM.done && global.SCORM.done()) return;
    const snap = telemetry.getSnapshot ? telemetry.getSnapshot() : { objectives: {} };
    const ms = STATE.mastery;
    const firstTryPct = MASTERY_TOTAL ? Math.round(((ms.initialScore || 0) / MASTERY_TOTAL) * 100) : 0;
    const mastered = ms.finalStatus === 'mastered_first_try' || ms.finalStatus === 'mastered_after_remedial';
    const objs = (DATA.objectives || []).map((o) => {
      const st = (snap.objectives && snap.objectives[o.id]) || {};
      const isAff = o.type === 'affective';
      const attempted = isAff ? Boolean(STATE.value && STATE.value.choiceId) : Boolean(st.attempts > 0);
      const score = isAff ? null : (attempted ? Math.round((st.accuracy || 0) * 100) : null);
      return { id: o.code || o.id, score, attempted, affective: isAff };
    });
    global.SCORM.report({ score: firstTryPct, mastered, objectives: objs });
  }

  // --- Audio & Intro Integration (A7: Studio MP3 Only) ---
  function clearSpeakerGlow() {
    if (activeAudioBtn) {
      activeAudioBtn.classList.remove('playing', 'speaking-now');
      activeAudioBtn = null;
    }
  }

  let wordSyncRaf = null;
  function stopWordSync() {
    if (wordSyncRaf) { cancelAnimationFrame(wordSyncRaf); wordSyncRaf = null; }
    document.querySelectorAll('.spoken-word.is-active').forEach((el) => el.classList.remove('is-active'));
  }

  function startWordSync(audio, clipId) {
    stopWordSync();
    const words = global.AUDIO_WORDS && global.AUDIO_WORDS[clipId];
    if (!audio || !Array.isArray(words) || !words.length) return;
    const spans = Array.from(document.querySelectorAll(`[data-clip-words="${clipId}"] .spoken-word`));
    if (!spans.length) return;
    const tick = () => {
      if (!audio || audio.paused || audio.ended) return;
      const t = audio.currentTime;
      for (let i = 0; i < spans.length && i < words.length; i++) {
        const w = words[i];
        const active = t >= (w.start || 0) && t <= (w.end || 0);
        spans[i].classList.toggle('is-active', active);
      }
      wordSyncRaf = requestAnimationFrame(tick);
    };
    wordSyncRaf = requestAnimationFrame(tick);
  }

  function stopAllAudio(keepSpark) {
    HOOKS.stopAudio.forEach((fn) => fn());
    if (global.AjyalReader && typeof global.AjyalReader.stopAudio === "function") global.AjyalReader.stopAudio();
    stopWordSync();
    if (audioQueueTimer) { clearTimeout(audioQueueTimer); audioQueueTimer = null; }
    if (currentAudio) {
      try { currentAudio.pause(); currentAudio.currentTime = 0; } catch (e) {}
      currentAudio = null;
    }
    clearSpeakerGlow();
    if (global.GuideSpark) {
      if (keepSpark) global.GuideSpark.interrupt();
      else global.GuideSpark.cancel();
    }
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
        const isGuideVoice = opts.isGuide || (btnEl && btnEl.id === 'guideReplayBtn') || GUIDE_CLIPS.has(audioId) || CONFIG.guideVoice.test(audioId);
        if (isGuideVoice && global.GuideSpark && typeof global.GuideSpark.say === 'function') {
          global.GuideSpark.say({ audio, clipId: audioId, form: opts.sparkForm || 'speaking' });
        }
        startWordSync(audio, audioId);
        audio.addEventListener('ended', () => {
          stopWordSync();
          if (isGuideVoice && global.GuideSpark && typeof global.GuideSpark.done === 'function') global.GuideSpark.done();
          finish();
        });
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
    if (!scr || !STATE.introDone || (SCREENS[scr.type] && SCREENS[scr.type].selfGuided)) return;
    if (!force && STATE.guidedScreens[scr.id]) return;
    STATE.guidedScreens[scr.id] = true;
    const btn = document.getElementById('guideReplayBtn');
    if (scr.guideAudio && AUDIO_IDS.has(scr.guideAudio)) {
      playStudioAudio(scr.guideAudio, btn, { mode: force ? 'user' : 'auto' });
    }
  }

  function clearAsyncVisuals() {
    machineTimers.forEach((t) => clearTimeout(t));
    machineTimers.length = 0;
    HOOKS.clearVisuals.forEach((fn) => fn());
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

  function isScreenReadyForNext(scr) {
    if (!scr) return false;
    const own = SCREENS[scr.type];
    if (own) return Boolean(own.isReady && own.isReady(scr));
    if (scr.type === 'mcq') return Boolean(STATE.mcq[scr.id] && STATE.mcq[scr.id].locked);
    if (scr.type === 'ajyal_reader') {
      const ar = STATE.ajyalReader[scr.id];
      return Boolean(ar && (scr.readerConfig.sections || []).every((s) => (s.tasks || []).every((t) => ar.solved[t.id])));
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

  function navigate(delta) {
    HOOKS.navigate.forEach((fn) => fn());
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
      sendScormFinalReport();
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
    // Until the learner answers, a task pointer shows what to tap next (Noro darts to it and nudges it when idle)
    qRow.innerHTML = `${!st.locked ? modernPointerHtml('mcqTaskHand', 'down', 'guide-hand inline-hand') : ''}<p class="q-prompt-lg" style="margin:0;flex:1;">${esc(scr.prompt)}</p>`;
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

    orderedOptions(scr.id, scr.options, scr).forEach((opt) => {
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
  function renderAjyalReaderScreen(body, scr) {
    startTimer(scr.id);
    if (!STATE.ajyalReader[scr.id]) {
      STATE.ajyalReader[scr.id] = {
        secIdx: 0, taskIdx: 0, largeText: false, rulerOn: false, focusedSentId: null,
        solved: {}, wrongOpts: {}, wrongSentId: null, fb: null, fbKind: null,
        activeEvidenceId: null, audioPlaying: false, splitPct: 59
      };
    }
    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-${esc(scr.pathType || 'core')}">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue || '')}</span>
      </div>
      <div id="ajyalReaderHost"></div>
    `;
    const host = body.querySelector('#ajyalReaderHost');
    if (global.AjyalReader && host) {
      global.AjyalReader.mount(host, scr.readerConfig, {
        state: STATE.ajyalReader[scr.id],
        orderOptions: (id, list, owner) => orderedOptions(id, list, owner),
        onTaskAttempt: (task, isCorrect) => {
          if (isCorrect && typeof showPraise === 'function') showPraise('Spot on!', false);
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
            <img src="${esc(scr.image)}" alt="${esc(scr.imageAlt || scr.title)}" />
          </div>
          <div class="context-banner" style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <span>${esc(scr.quote)}</span>
            ${scr.guideAudio ? '<button type="button" class="audio-btn" id="valQuoteBtn">🔊 Listen</button>' : ''}
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div class="options-col" id="valOpts"></div>
          <div id="valFb"></div>
        </div>
      </div>
    `;
    const quoteBtn = body.querySelector('#valQuoteBtn');
    if (quoteBtn) quoteBtn.onclick = (e) => playStudioAudio(scr.guideAudio, e.currentTarget, { mode: 'user' });
    const vc = body.querySelector('#valOpts');
    scr.choices.forEach((ch) => {
      const sel = STATE.value.choiceId === ch.id;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt-btn' + (sel ? ' correct' : '');
      b.textContent = ch.title;
      b.onclick = () => {
        STATE.value.choiceId = ch.id;
        showPraise(scr.praise || ch.tag || 'Thank you!', false);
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
    return MASTERY_IDS.filter((id) => STATE.mcq[id] && STATE.mcq[id].solved).length;
  }

  function renderMasteryGate(body, scr) {
    startTimer(scr.id);
    const ms = STATE.mastery;
    const threshold = scr.passThreshold === 'all' || !scr.passThreshold ? MASTERY_TOTAL : scr.passThreshold;
    const tx = scr.text || {};

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-mastery">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="mastery-gate-card">
        <p style="font-size:1.04rem;font-weight:700;color:var(--navy);margin:0 0 14px;">
          ${esc(tx.intro || 'You finished every mastery check! Tap below to check your mission and unlock your next step.')}
        </p>
        ${
          !ms.checked
            ? `<button type="button" class="btn btn-accent" id="checkMasteryBtn" style="font-size:1.06rem;padding:12px 24px;">🎯 ${esc(tx.checkLabel || 'Check My Mission')}</button>`
            : ms.passedInitial
              ? `<div class="feedback-box ok" style="justify-content:center;font-size:1rem;">
                   <span>🏆</span>
                   <div><strong>${esc(tx.passTitle || 'Fantastic Mastery!')}</strong> ${esc(tx.passBody || 'You showed every skill of today — click Continue for your celebration!')}</div>
                 </div>`
              : `<div class="feedback-box hint" style="justify-content:center;font-size:0.98rem;">
                   <span>💛</span>
                   <div><strong>${esc(tx.almostTitle || 'Almost there!')}</strong> ${esc(tx.almostBody || "Let's review the key ideas together, then try one more check!")}</div>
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
            initial_total: MASTERY_TOTAL,
            remedial_completed: false,
            recheck_passed: null
          });
          showPraise('Mastery Verified!', false);
          playStudioAudio(scr.passAudio, null, { mode: 'user' });
        } else {
          const missedObjs = [];
          MASTERY_IDS.forEach((mid) => {
            const mDef = getScreenDef(mid);
            const mSt = STATE.mcq[mid];
            if (mDef && mDef.objective_id && !(mSt && mSt.solved) && !missedObjs.includes(mDef.objective_id)) {
              missedObjs.push(mDef.objective_id);
            }
          });
          ms.recheckItems = (DATA.recheckBank ? missedObjs.map((oid) => DATA.recheckBank[oid]).filter(Boolean) : []);
          ms.recheckIdx = 0;
          ms.recheckResults = [];
          const gateIdx = STATE.queue.indexOf(scr.id);
          const after = [REMEDIAL_ID, RECHECK_ID].filter((id) => id && !STATE.queue.includes(id));
          if (gateIdx >= 0 && after.length) STATE.queue.splice(gateIdx + 1, 0, ...after);
          playStudioAudio(scr.remedialAudio, null, { mode: 'user' });
        }
        renderCurrentScreen();
      };
    }
  }

  function renderMasteryRemedial(body, scr) {
    startTimer(scr.id);
    const ms = STATE.mastery;
    const tx = scr.text || {};
    const nKeys = (scr.steps || []).length;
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
            ${tx.videoTag ? `<span class="machine-media-tag">${esc(tx.videoTag)}</span>` : ''}
          </div>
          <div style="margin-top:8px;text-align:center;">
            <button type="button" class="audio-btn" id="remedialHearGuideBtn">🔊 ${esc(tx.hearLabel || 'Hear the Guide')}</button>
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
            ${ms.remedialReviewed ? '✓ ' + esc(tx.readyDone || 'Ready! Click Continue for one more check →') : '✓ ' + esc(tx.ready || `I Reviewed All ${nKeys} Keys — Ready to Check Again!`)}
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
    const bankItems = Array.isArray(ms.recheckItems) && ms.recheckItems.length ? ms.recheckItems : [scr];
    const curIdx = Math.min(ms.recheckIdx || 0, bankItems.length - 1);
    const curItem = bankItems[curIdx];
    const slots = global.LessonKit && bankItems.length > 1
      ? `<div style="margin-bottom:10px;">${global.LessonKit.slotsHtml((ms.recheckResults || []).length, bankItems.length, 'Second check')}</div>`
      : '';

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-remedial">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div style="max-width:740px;margin:0 auto;">
        ${slots}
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
          action_type: 'mastery_recheck_answered',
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
          ? ((scr.text && scr.text.pass) || 'Well done! Reviewing the keys helped you master every missed skill.')
          : ((scr.text && scr.text.notYet) || 'Great effort today! Keep practising with the keys and your Workbook.');

        telemetry.setFinalMasteryResult({
          status: ms.finalStatus,
          initial_score: ms.initialScore,
          initial_total: MASTERY_TOTAL,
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
    const wb = scr.workbook || null;

    // Student screen shows ONLY celebratory qualitative Can-Do achievement + Celebration Stars + Workbook invitation (PEDAGOGY.md A6)
    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-mastery">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <div class="finale-hero-box">
        <div style="font-size:2.4rem;line-height:1;">🌟🏆🌟</div>
        <h2 class="screen-title" style="margin:8px 0 4px;">${esc(titleText)}</h2>
        <p class="finale-message" style="margin:0;color:var(--muted);font-weight:700;font-size:0.96rem;">
          You completed every step of <em>${esc(DATA.meta.title)}</em>${scr.sourceNote ? ` (${esc(scr.sourceNote)})` : ''}!
        </p>
        <div class="finale-can-do-list">
          ${(scr.canDoSummary || []).map((line) => `<div class="finale-can-do-item">✓ ${esc(line)}</div>`).join('')}
        </div>
        ${wb ? `<div class="wb-invite" style="margin-top:14px;">
          <span>📘</span>
          <span><strong>${esc(wb.label || 'Next Practice Mission:')}</strong> Open <em>${esc(wb.book)}</em> ${esc(wb.task || '')}</span>
        </div>` : ''}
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
        mrHost.innerHTML = `<div class="report-status-banner mastered"><span>Mastered (${mr.initial_score}/${MASTERY_TOTAL} first check)</span><span>✓ Verified</span></div>`;
      } else if (mr.status === 'mastered_after_remedial') {
        mrHost.innerHTML = `<div class="report-status-banner mastered"><span>Mastered After Review (Initial ${mr.initial_score}/${MASTERY_TOTAL} → Rematch Passed)</span><span>✓ Verified</span></div>`;
      } else {
        mrHost.innerHTML = `<div class="report-status-banner not-mastered"><span>not_mastered (Initial ${mr.initial_score}/${MASTERY_TOTAL} • Rematch Unmet)</span><span>Needs Follow-Up</span></div>`;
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

  // Step 3 Mechanic A: Hadfield Stages 2 & 3 — Personalise My Card + Calm Word-Job Match
  function renderCurrentScreen() {
    const total = STATE.queue.length;
    const idx = STATE.cursor;
    const scr = getScreenDef(STATE.queue[idx]);
    const pct = Math.round(((idx + 1) / total) * 100);

    // Subtle non-test step label & progress bar (no score/stars shown during lesson per A6)
    document.getElementById('progressLabel').textContent = `${CONFIG.progressLabel} ${idx + 1} / ${total}`;
    document.getElementById('progressFill').style.width = pct + '%';

    const card = document.getElementById('screenCard');
    const pathType = scr.pathType || (scr.isHots ? 'challenge' : scr.isMastery ? 'mastery' : 'core');
    card.className = 'screen-card theme-' + pathType;
    card.dataset.screenId = scr.id;
    card.dataset.screenType = scr.type;
    card.dataset.pathType = pathType;
    // Lesson Frame (§4.19), when the lesson loads it: each screen is a slide of one template (`template:` on a screen wins)
    if (global.LessonFrame) global.LessonFrame.apply(card, global.LessonFrame.templateFor(scr.type, scr.template), { animate: false });
    card.innerHTML = '';

    const body = document.createElement('div');
    body.className = 'screen-body';
    card.appendChild(body);

    const own = SCREENS[scr.type];
    const core = CORE_RENDERERS[scr.type];
    if (own) own.render(body, scr);
    else if (core) core(body, scr);
    else body.innerHTML = `<div class="feedback-box hint"><span>⚠️</span><div>No renderer for screen type <code>${esc(scr.type)}</code> (${esc(scr.id)}).</div></div>`;

    const headBadge = body.querySelector('.screen-head .stage-badge');
    if (headBadge) headBadge.classList.add('badge-' + pathType);

    {
      const head = body.querySelector('.screen-head');
      const badgeEl = head && head.querySelector('.stage-badge');
      if (head && badgeEl) {
        const leftWrap = document.createElement('div');
        leftWrap.style.cssText = 'display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;';
        head.insertBefore(leftWrap, badgeEl);
        leftWrap.appendChild(badgeEl);
        const hasGuide = Boolean(scr.guideAudio && AUDIO_IDS.has(scr.guideAudio)) || Boolean(SCREENS[scr.type] && SCREENS[scr.type].selfGuided);
        const gBtn = document.createElement('button');
        gBtn.type = 'button';
        gBtn.id = 'guideReplayBtn';
        if (hasGuide) {
          gBtn.onclick = () => triggerScreenGuide(scr, true);
        } else {
          // No guide line on this screen: Noro stays as a quiet companion, not a replay button
          gBtn.classList.add('gs-home-quiet');
          gBtn.setAttribute('aria-label', 'Noro lesson companion');
          gBtn.title = 'Noro lesson companion';
        }
        if (global.GuideSpark && typeof global.GuideSpark.attachHome === 'function') {
          leftWrap.appendChild(gBtn);
          global.GuideSpark.attachHome(gBtn);   // labels it "Hear Noro again"
        } else if (hasGuide) {
          gBtn.className = 'guide-pill-btn';
          gBtn.title = 'Hear the guide again';
          gBtn.setAttribute('aria-label', 'Hear the guide again');
          gBtn.innerHTML = '<span class="guide-char-label"><span class="guide-char-idle">🔊 Listen</span></span>';
          leftWrap.appendChild(gBtn);
        }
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

    if (global.LessonKit) {
      global.LessonKit.placeTaskLine(body);
      global.LessonKit.watchTaskLines(card);
    }
    if (global.gsap && !isReducedMotion() && lastAnimatedScreenId !== scr.id) {
      lastAnimatedScreenId = scr.id;
      global.gsap.from(card.querySelector('.screen-title'), { y: 6, opacity: 0.4, duration: 0.22, ease: 'power2.out', clearProps: 'transform,opacity' });
    }

    renderTelemetryDrawer();
    if (global.LessonFrame && global.LessonFrame.autoFit) {
      global.LessonFrame.autoFit(body);
      // Fit again once late images and web fonts arrive (a slow machine can get them after the frame's last measure)
      // (once each: a refit resets the scale, so refitting on every image load would keep the slide moving)
      const refit = () => { if (body.isConnected) global.LessonFrame.autoFit(body); };
      if (document.fonts && document.fonts.status !== 'loaded' && document.fonts.ready) document.fonts.ready.then(refit);
      setTimeout(refit, 1200);
    }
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
    if (global.LessonFrame) global.LessonFrame.mount({ stage: '#lfStage' });
    if (CONFIG.audioIds) AUDIO_IDS = new Set(CONFIG.audioIds);
    resetState();
    if (/[?&]teacher=1(?:&|$)/.test(global.location.search || '')) {
      document.body.classList.add('teacher-mode');
    }
    const fsBtn = document.getElementById('fsToggleBtn');
    if (fsBtn) {
      const syncFs = () => {
        const active = Boolean(document.fullscreenElement);
        fsBtn.hidden = !active;
      };
      document.addEventListener('fullscreenchange', syncFs);
      fsBtn.onclick = () => {
        if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
      };
      syncFs();
    }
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
      resetState();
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

  const CORE_RENDERERS = {
    mcq: renderMcqScreen,
    ajyal_reader: renderAjyalReaderScreen,
    value: renderValueScreen,
    mastery_gate: renderMasteryGate,
    mastery_remedial: renderMasteryRemedial,
    mastery_recheck: renderMasteryRecheck,
    finale: renderFinale
  };

  // --- What a lesson's own code may use (LessonEngine.extend) ---
  const E = {
    version: '1.0.0',
    STATE, DATA, telemetry, machineTimers,
    esc, isReducedMotion, startTimer, elapsedMs, getScreenDef, getSvgIcon, modernPointerHtml, orderedOptions,
    playStudioAudio, stopAllAudio, showPraise, triggerScreenGuide, refreshFooterNextCue, isScreenReadyForNext,
    renderCurrentScreen, navigate,
    registerScreen(type, def) {
      if (!type || !def || typeof def.render !== 'function') throw new Error('LessonEngine.registerScreen needs a type and render(body, scr)');
      SCREENS[type] = def;
    },
    addState(fn) { if (typeof fn === 'function') STATE_MAKERS.push(fn); },
    addIcons(map) { Object.assign(ICONS, map || {}); },
    on(name, fn) {
      if (!HOOKS[name]) throw new Error('LessonEngine.on: unknown hook ' + name + ' (stopAudio, clearVisuals, navigate)');
      HOOKS[name].push(fn);
    },
    configure(opts) { Object.assign(CONFIG, opts || {}); },
    setIntroDone(fn) { onSituationIntroDone = fn; }
  };

  let started = false;
  function start() {
    if (started) return;
    started = true;
    init();
    if (/[?&]test=1\b/.test(global.location.search || '')) global.__T = { STATE, DATA, renderCurrentScreen };
  }

  global.LessonEngine = {
    version: E.version,
    extend(fn) { fn(E); },
    start
  };
  // Start after every script on the page has run, so the lesson's own screens are registered first
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else setTimeout(start, 0);
})(window);
