/**
 * Ajyal Interactive Lesson Player — EG10 Unit 1 Lesson 1 Reading ("Taking Pride in Our Beloved Egypt")
 * Built on Lesson Frame v1.0.0 (1366x768 fixed canvas), AjyalReader v1.5, GuideSpark v3.3 (Noro),
 * LessonKit v1.0.0, SpeechEngineRouter v1.1.0, AjyalTelemetry, and SCORM 1.2 v2.0.1.
 */
(function (global) {
  'use strict';

  const DATA = global.LESSON_DATA;
  const telemetry = new global.AjyalTelemetry(DATA.meta, DATA.objectives);

  // Every attempt carries its number: the objective bands give full marks only to attempt 1 (telemetry.js).
  const rawTrack = telemetry.track.bind(telemetry);
  telemetry.track = function (p) {
    if (p.action_type === 'attempt_submitted' && p.attempt_number == null) {
      const before = telemetry.events.filter((e) => e.action_type === 'attempt_submitted' && e.activity_id === p.activity_id).length;
      p = Object.assign({}, p, { attempt_number: before + 1 });
    }
    return rawTrack(p);
  };

  // All 83 Sulafat (en-GB) clips present in res/audio/
  const STUDIO_AUDIO_IDS = new Set([
    'fb_gp01_h1', 'fb_gp01_h2', 'fb_gp01_ok', 'fb_gp03_1h', 'fb_gp03_2h',
    'fb_gp03_3h', 'fb_gp05a_h1', 'fb_gp05a_h2', 'fb_gp05a_ok', 'fb_gp05b_h1',
    'fb_gp05b_h2', 'fb_gp05b_ok', 'fb_gp06_h', 'fb_gp06_ok', 'fb_gp07_h',
    'fb_gp07_ok', 'fb_gp08_h', 'fb_gp08_ok', 'g_s01_hook', 'g_s02_v1',
    'g_s03_v2', 'g_s04_v3', 'g_s05_v4', 'g_s06_v5', 'g_s07_gist',
    'g_s08_match', 'g_s09_tf', 'g_s10_scan', 'g_s11_infer', 'g_s12_ctx',
    'g_s13_map', 'g_s14_model', 'g_s14_speak', 'g_s15_val', 'g_s16_mc',
    'g_s17_rem', 'g_s18_win', 'noro_praise_1', 'noro_praise_2', 'noro_praise_3',
    'noro_praise_4', 'p_anc_mean', 'p_anc_word', 'p_neigh_mean', 'p_neigh_word',
    'p_pride_mean', 'p_pride_word', 'p_trade_mean', 'p_trade_word', 'pass_p1',
    'pass_p2', 'pass_p3', 'pass_p4', 'pass_p5', 'pass_title',
    'v_civ_ccq', 'v_civ_mean', 'v_civ_snd_a', 'v_civ_snd_b', 'v_civ_word',
    'v_cross_ccq', 'v_cross_mean', 'v_cross_snd_a', 'v_cross_snd_b', 'v_cross_word',
    'v_her_ccq', 'v_her_mean', 'v_her_snd_a', 'v_her_snd_b', 'v_her_word',
    'v_merch_ccq', 'v_merch_mean', 'v_merch_snd_a', 'v_merch_snd_b', 'v_merch_word',
    'v_mon_ccq', 'v_mon_mean', 'v_mon_snd_a', 'v_mon_snd_b', 'v_mon_word',
    'vid_scene1', 'vid_scene2', 'vid_scene3',
  ]);

  const OBJ_ID_MAP = {
    O1: 'EG10.U1.L1.O1',
    O2: 'EG10.U1.L1.O2',
    O3: 'EG10.U1.L1.O3',
    O4: 'EG10.U1.L1.O4',
    A1: 'EG10.U1.L1.A1'
  };

  const STATE = {
    queue: DATA.screens.filter((s) => !s.dynamicOnly).map((s) => s.id),
    cursor: 0,
    soundEnabled: true,
    introDone: !document.getElementById('introF'),
    audioUnlocked: false,
    drawerOpen: false,
    guidedScreens: {},
    itemStartMs: {},
    scormReported: false,
    hookPicks: [],
    vocab: {}, // blockerIdx -> { meaningLocked, wonSound, firstTryRight, listens, recorded, recUrl, micBlocked, speechNote, flipped, ccqDone, ccqWrong, ccqMisses, fb, fbKind }
    gp01: { solved: false, wrong: [], fb: null, kind: null },
    gp02: { activePara: 1, matched: {}, misses: {}, fb: null, kind: null },
    video: { cp1: false, cp2: false, activeCp: null, paused: {}, misses: {}, t: 0, fb: null, kind: null },
    gp03: { solved: {}, readerState: null },
    gp04: { idx: 0, activePara: 2, placed: {}, misses: {}, fb: null, kind: null },
    gp05: { idx: 0, solved: {}, misses: {}, fb: null, kind: null },
    gp06: { idx: 0, solved: {}, misses: {}, fb: null, kind: null },
    gp07: { idx: 0, solved: {}, misses: {}, fb: null, kind: null },
    speak: { listens: 0, recorded: false, recUrl: null, micBlocked: false },
    gp08: { picked: null, solved: false, misses: 0, fb: null, kind: null },
    mastery: { idx: 0, answers: {}, score: 0, done: false, status: null, missedObjs: [], remedialKey: null },
    remedial: { warmupDone: false, warmupMisses: 0, recheckDone: false, recheckPassed: false, fb: null, kind: null }
  };

  let currentAudio = null;
  let currentIsGuide = false;
  let currentStartedAt = 0;
  let shownScreenId = null;
  let activeRecorder = null;
  let recTimer = null;
  let sweepTimers = [];
  let lastPraiseIdx = -1;

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function getScreenDef(id) {
    return DATA.screens.find((s) => s.id === id) || null;
  }

  function clearAsync(sameScreen) {
    sweepTimers.forEach((t) => clearTimeout(t));
    sweepTimers = [];
    if (recTimer) { clearInterval(recTimer); recTimer = null; }
    if (activeRecorder && activeRecorder.state === 'recording') {
      try { activeRecorder.stop(); } catch (e) {}
    }
    activeRecorder = null;
    // An answer starts its feedback/praise clip and then redraws the same screen: keep that clip playing.
    if (sameScreen && currentAudio && performance.now() - currentStartedAt < 120) return;
    if (global.GuideSpark) { try { global.GuideSpark.cancel(); } catch (e) {} }
    if (global.AjyalReader && typeof global.AjyalReader.stopAudio === 'function') {
      try { global.AjyalReader.stopAudio(); } catch (e) {}
    }
    stopAudio();
  }

  function stopAudio() {
    if (typeof cancelMpfSequence === 'function') cancelMpfSequence();
    if (currentAudio) {
      try { currentAudio.onended = null; currentAudio.pause(); } catch (e) {}
      currentAudio = null;
      if (currentIsGuide && global.GuideSpark) { try { global.GuideSpark.cancel(); } catch (e) {} }
      currentIsGuide = false;
    }
  }

  function playClip(clipId, opts) {
    opts = opts || {};
    if (!STATE.soundEnabled || !clipId) {
      if (opts.onEnd) opts.onEnd();
      return;
    }
    if (!STUDIO_AUDIO_IDS.has(clipId)) {
      if (opts.onEnd) opts.onEnd();
      return;
    }
    stopAudio();
    const a = new Audio('audio/' + clipId + '.mp3');
    currentAudio = a;
    currentIsGuide = Boolean(opts.asGuide);
    currentStartedAt = performance.now();
    const home = document.querySelector('#guideReplayBtn.gs-home');
    if (opts.asGuide && global.GuideSpark && typeof global.GuideSpark.say === 'function') {
      const scr = getScreenDef(STATE.queue[STATE.cursor]) || {};
      const resolvedForm = opts.form
        ? global.GuideSpark.formFor(clipId, scr.guideIntro || '', { screenType: scr.type, override: opts.form })
        : global.GuideSpark.formFor(clipId, scr.guideIntro || '', { screenType: scr.type });
      try {
        if (opts.holdPointers !== false) global.GuideSpark.hold();
        global.GuideSpark.say({ audio: a, clipId, form: resolvedForm });
      } catch (e) {}
    } else if (home && opts.asGuide) {
      home.classList.add('is-speaking');
    }
    a.onended = () => {
      if (opts.asGuide && global.GuideSpark && typeof global.GuideSpark.done === 'function') {
        try { global.GuideSpark.done(); } catch (e) {}
      }
      if (home) home.classList.remove('is-speaking');
      if (currentAudio === a) currentAudio = null;
      if (opts.onEnd) opts.onEnd();
    };
    a.onerror = () => {
      if (opts.asGuide && global.GuideSpark && typeof global.GuideSpark.done === 'function') {
        try { global.GuideSpark.done(); } catch (e) {}
      }
      if (home) home.classList.remove('is-speaking');
      if (currentAudio === a) currentAudio = null;
      if (opts.onEnd) opts.onEnd();
    };
    a.play().catch(() => {
      if (currentAudio !== a) return;
      stopAudio();
      if (opts.onEnd) opts.onEnd();
    });
  }

  function playPraise(onEnd) {
    const list = DATA.noroPraise || ['noro_praise_1'];
    let idx = Math.floor(Math.random() * list.length);
    if (idx === lastPraiseIdx) idx = (idx + 1) % list.length;
    lastPraiseIdx = idx;
    playClip(list[idx], { asGuide: true, form: 'praise', holdPointers: false, onEnd });
  }

  function playEncourage(clipId, onEnd) {
    if (clipId) {
      playClip(clipId, { asGuide: true, form: 'encourage', holdPointers: false, onEnd });
    } else if (global.GuideSpark && typeof global.GuideSpark.say === 'function') {
      try {
        global.GuideSpark.say({ audio: null, clipId: 'hint_nudge', form: 'encourage' });
        sweepTimers.push(setTimeout(() => {
          try { global.GuideSpark.done(); } catch (e) {}
        }, 1100));
      } catch (e) {}
    }
  }

  function playSequence(ids, onEach, onDone) {
    let i = 0;
    function next() {
      if (i >= ids.length) { if (onDone) onDone(); return; }
      const idx = i;
      if (onEach) onEach(idx);
      playClip(ids[i], {
        onEnd: () => {
          i += 1;
          sweepTimers.push(setTimeout(next, 240));
        }
      });
    }
    next();
  }

  // Audio unlock & Fullscreen helpers called by intro.html
  global.__ajyalUnlockAudio = function () {
    STATE.audioUnlocked = true;
    try {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (AC) {
        const ctx = new AC();
        if (ctx.state === 'suspended') ctx.resume();
      }
    } catch (e) {}
  };

  global.__ajyalEnterFullscreen = function () {
    const el = document.documentElement;
    try {
      if (!document.fullscreenElement && el.requestFullscreen) {
        el.requestFullscreen().catch(() => {});
      }
    } catch (e) {}
  };

  function finishIntro() {
    if (STATE.introDone) return;
    STATE.introDone = true;
    const f = document.getElementById('introF');
    if (f) {
      f.classList.add('fade-out');
      setTimeout(() => { f.hidden = true; }, 440);
    }
    const scr = getScreenDef(STATE.queue[STATE.cursor]);
    if (scr && scr.guideAudio && !STATE.guidedScreens[scr.id]) {
      STATE.guidedScreens[scr.id] = true;
      playClip(scr.guideAudio, { asGuide: true });
    }
  }

  window.addEventListener('message', (ev) => {
    if (ev && ev.data && ev.data.ajyalIntro === 'start') {
      STATE.audioUnlocked = true;
      finishIntro();
    }
  });

  function highlightTarget(sentence, word) {
    if (!word) return esc(sentence);
    const re = new RegExp('(' + word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + 's?)', 'gi');
    return esc(sentence).replace(re, '<span class="hl-word">$1</span>');
  }

  function buildReaderSections(sharedTasks) {
    return DATA.passage.paragraphs.map((p) => ({
      id: 'p' + p.num,
      tabLabel: 'P' + p.num,
      title: 'Paragraph ' + p.num,
      audio: 'audio/' + p.audio + '.mp3',
      audioId: p.audio,
      sentences: p.sentences.map((s, si) => ({
        id: 'p' + p.num + '_s' + si,
        text: s
      })),
      tasks: sharedTasks || []
    }));
  }

  // PEDAGOGY B2 & Global Guardrails: Two-Tier Text Vocabulary Triage
  // Pre-taught syllabus targets (isBlocker: true in data) -> tier: 'target' (amber highlight .ar-kw)
  // Non-target comprehension blockers (isBlocker: false in data) -> tier: 'blocker' (quiet dotted underline .ar-kw-blocker)
  function buildReaderGlossary() {
    const g = {};
    Object.keys(DATA.glossary || {}).forEach((k) => {
      const item = DATA.glossary[k];
      g[k] = {
        word: item.word || k,
        gloss: item.meaning || '',
        image: item.img || '',
        audio: item.wordAudio ? 'audio/' + item.wordAudio + '.mp3' : '',
        tier: item.isBlocker ? 'target' : 'blocker'
      };
      (item.forms || []).forEach((f) => { g[f] = g[k]; });
    });
    return g;
  }

  function renderHeader(scr, extraBadgeHtml, overrideCue) {
    const badgeCls = scr.pathType === 'remedial' ? 'stage-badge badge-remedial'
      : scr.pathType === 'mastery' ? 'stage-badge badge-mastery'
      : 'stage-badge';
    const guideBtn = scr.guideAudio
      ? `<button type="button" id="guideReplayBtn" class="gs-home" aria-label="Hear Noro again"><span class="gs-home-art"><luminous-sprite class="gs-noro" data-form="resting" size="70" state="idle" motion-style="calm" theme="light"></luminous-sprite></span></button>`
      : '';
    const slideNum = DATA.screens.findIndex((x) => x.id === scr.id) + 1;
    const cueText = overrideCue !== undefined ? overrideCue : scr.cue;
    return `
      <div class="screen-head">
        <div class="head-left">
          <div class="badge-row">
            <span class="${badgeCls}">${esc(scr.badge)}</span>
            <span class="slide-no" aria-label="Slide ${slideNum}">${slideNum}</span>
            ${extraBadgeHtml || ''}
          </div>
          <h2 class="screen-title">${esc(scr.title)}</h2>
          ${cueText ? `<span class="cue-pill" id="activeTaskLine">${esc(cueText)}</span>` : ''}
        </div>
        ${guideBtn}
      </div>
    `;
  }

  function renderFooter(canNext, nextLabel) {
    const isFirst = STATE.cursor === 0;
    const isLast = STATE.cursor >= STATE.queue.length - 1;
    return `
      <footer class="card-footer">
        <div class="footer-left">
          ${!isFirst ? `<button type="button" class="btn btn-secondary btn-sm" id="prevBtn">← Back</button>` : ''}
        </div>
        <div class="next-wrap">
          ${!isLast ? `<button type="button" class="btn btn-primary" id="nextBtn" ${canNext ? '' : 'disabled'}>${esc(nextLabel || 'Continue →')}</button>` : ''}
        </div>
      </footer>
    `;
  }

  // ==================== SCREEN RENDERERS ====================

  function renderS01(scr) {
    const picks = [
      'Ancient history and monuments',
      'Modern buildings and bridges',
      'A rich culture and shared values',
      'Science, writing, and learning'
    ];
    const done = STATE.hookPicks.length >= 2;
    return {
      canNext: done,
      body: `
        <div class="two-col">
          <div class="media-frame">
            <img src="img/img_gem_pyramids.jpg" alt="The Grand Egyptian Museum beside the Pyramids of Giza" />
            <div class="media-caption ss-caption">The Grand Egyptian Museum near the Pyramids of Giza</div>
          </div>
          <div>
            <p class="q-stem">What makes people proud of their country? <span class="hand-cue" aria-hidden="true">👇</span></p>
            <div class="opt-list">
              ${picks.map((p, i) => `
                <button type="button" class="opt-btn ${STATE.hookPicks.includes(i) ? 'is-selected' : ''}" data-hook="${i}">
                  ${esc(p)}
                </button>
              `).join('')}
            </div>
            ${done ? `<div class="feedback-box ok">Great choices! Let's unlock five key words before reading.</div>` : ''}
          </div>
        </div>
      `,
      bind: (card) => {
        card.querySelectorAll('[data-hook]').forEach((btn) => {
          btn.onclick = () => {
            const i = Number(btn.dataset.hook);
            if (STATE.hookPicks.includes(i)) STATE.hookPicks = STATE.hookPicks.filter((x) => x !== i);
            else if (STATE.hookPicks.length < 2) STATE.hookPicks.push(i);
            if (STATE.hookPicks.length === 2) playPraise();
            renderCurrentScreen();
          };
        });
      }
    };
  }

  // B2 VOCABULARY: FULL 4-BEAT GATED M -> P -> ORAL -> F (PEDAGOGY.md B2 & ARCHITECTURE.md §4.15, §4.17)
  // ==================== STAGE 2: GLOBAL v4 4-BEAT MPF FLIP-CARD (Matches ew5-u3-reading) ====================
  // Beat 1: Picture + Flying Noro + Visual Cue Rings + Meaning Discovery (zero target word, zero spelling)
  // Beat 2: Highlighted Meaning Question + 3 Pulsing Color Squares (auto-play prompt -> 3 words)
  // Beat 3: Immediate Reveal on First Tap (counts as Listen 1) + Pulsing Stress Dots + 3-Pip Listen Gate -> 5s Record & Compare -> Flip
  // Beat 4: 3D Flip + Hero Syllable Sweep + Warm-Amber Highlighted CCQ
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
    const _hg = document.getElementById('guideReplayBtn');
    if (_hg) _hg.classList.remove('is-noro-out');
    const _nf = document.getElementById('mpfNoroFlyer');
    if (_nf) _nf.classList.remove('is-flying');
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
      if (STATE.muted || !key) { resolve(); return; }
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

  function playMpfBlobUrl(url) {
    return new Promise((resolve) => {
      if (STATE.muted || !url) { resolve(); return; }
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

  function renderVocabFlip(scr) {
    cancelMpfSequence();
    const bi = scr.blockerIdx;
    const b = DATA.blockers[bi];
    if (!STATE.vocab[bi]) {
      STATE.vocab[bi] = {
        autoPlayedStep1: false,
        meaningSolved: false,
        meaningHint: null,
        meaningWrongText: null,
        meaningMisses: 0,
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
        ccqMisses: 0,
        wrongHint: null,
        selectedText: null,
        feedback: null
      };
    }
    const st = STATE.vocab[bi];

    const orderedSounds = global.LessonKit
      ? global.LessonKit.order('voc_snd_' + bi, b.sounds, { isCorrect: (x) => x.isCorrect })
      : b.sounds;
    const correctIdx = orderedSounds.findIndex((s) => s.isCorrect);

    const rawMOpts = b.meaningChoices || [];
    const orderedMOpts = global.LessonKit
      ? global.LessonKit.order('voc_m_' + bi, rawMOpts, { isCorrect: (x) => x.isCorrect })
      : rawMOpts;

    const rawCcqOpts = b.ccqOptions || [];
    const orderedCcq = global.LessonKit
      ? global.LessonKit.order('voc_ccq_' + bi, rawCcqOpts, { isCorrect: (x) => x.isCorrect })
      : rawCcqOpts;

    const squareMeta = [
      { color: 'blue',  shape: '●', label: 'Blue square' },
      { color: 'teal',  shape: '▲', label: 'Teal square' },
      { color: 'coral', shape: '◆', label: 'Coral square' }
    ];

    // Single dynamic bit-by-bit instruction at top (zero repetition inside card)
    let dynamicCue = scr.cue || 'Look closely at the picture and choose the meaning.';
    if (st.flipped) dynamicCue = 'Read the word and answer the quick check.';
    else if (st.soundRevealed && st.voiceDone) dynamicCue = 'Compare your voice with the teacher, then flip to see the word.';
    else if (st.soundRevealed && st.listenCount >= 3) dynamicCue = 'Now record your voice saying the word.';
    else if (st.soundRevealed) dynamicCue = st.listenCount === 1
      ? 'Tap the glowing shape twice more, then record your voice.'
      : 'Tap the glowing shape once more, then record your voice.';
    else if (st.meaningSolved) dynamicCue = 'Listen carefully and tap the colour shape of the word that has this meaning.';

    const sylParts = (b.syllables || [b.word]).map((seg, i) => ({
      text: i === b.stressIdx ? seg.toUpperCase() : seg,
      strong: i === b.stressIdx
    }));

    const stressDotsHtml = sylParts.map((sp, i) =>
      `<span class="mpf-s-dot ${sp.strong ? 'is-strong' : 'is-weak'}" data-dot-idx="${i}" aria-hidden="true"></span>`
    ).join('');

    const formChipsHtml = sylParts.map((sp, i) =>
      `<span class="mpf-s-syl ${sp.strong ? 'is-strong' : 'is-weak'}">${esc(sp.text)}</span>${i < sylParts.length - 1 ? '<span class="mpf-s-sep" aria-hidden="true">·</span>' : ''}`
    ).join('');

    const meaningChoicesHtml = orderedMOpts.map((opt) => {
      const isWrong = st.meaningWrongText === opt.text;
      const isGuided = st.meaningMisses >= 2 && opt.isCorrect;
      const cls = 'mpf-s-m-btn' + (isWrong ? ' is-wrong' : '') + (isGuided ? ' is-hint-highlight' : '');
      return `<button type="button" class="${cls}" data-m-text="${esc(opt.text)}">${esc(opt.text)}</button>`;
    }).join('');

    const squaresHtml = orderedSounds.map((snd, idx) => {
      const meta = squareMeta[idx] || squareMeta[0];
      const isWinner = st.soundRevealed && idx === correctIdx;
      const isDimmed = st.soundRevealed && idx !== correctIdx;
      const isWrongTap = st.soundRevealed && st.soundPicked === idx && idx !== correctIdx;
      const cls = `mpf-sq mpf-sq-${meta.color}${isWinner ? ' is-winner' : ''}${isDimmed ? ' is-dimmed' : ''}${isWrongTap ? ' is-wrong-pick' : ''}`;
      return `
        <button type="button" class="${cls}" data-sq-idx="${idx}" aria-label="${isWinner ? 'Tap to hear word again' : esc(meta.label)}" ${isDimmed ? 'disabled' : ''}>
          <span class="mpf-sq-shape" aria-hidden="true">${esc(meta.shape)}</span>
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
        const left = 3 - st.listenCount;
        studioHtml = `
          <div class="mpf-studio-box">
            <div class="mpf-listen-row">
              <span class="mpf-listen-lbl">Listen carefully</span>
              <div class="mpf-listen-pips">${listenPipsHtml}</div>
            </div>
            <p class="mpf-studio-note">Tap the glowing square to hear it ${left} more time${left === 1 ? '' : 's'}.</p>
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
              <span class="mpf-listen-lbl">✓ Ready to speak</span>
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

    const step2Q = b.soundQuestion || `Which word means ${b.meaningPhrase || 'this'}?`;
    const step2PromptHtml = b.meaningPhrase
      ? esc(step2Q).replace(
          new RegExp('(' + esc(b.meaningPhrase).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'i'),
          '<mark class="mpf-m-hl" id="mpfMeaningMark" title="Tap to hear meaning">$1</mark>'
        )
      : esc(step2Q);

    const frontActionHtml = !st.meaningSolved ? `
      <p class="mpf-s-clue">${esc(b.meaningQuestion || 'What does this picture show?')}</p>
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

    const ccqBtnsHtml = orderedCcq.map((opt) => {
      let cls = 'mpf-s-ccq-btn';
      if (st.ccqSolved && opt.isCorrect) cls += ' is-correct';
      else if (st.ccqMisses >= 2 && opt.isCorrect) cls += ' is-guided';
      else if (st.selectedText === opt.label && !opt.isCorrect) cls += ' is-wrong';
      return `<button type="button" class="${cls}" data-ccq-text="${esc(opt.label)}" ${st.ccqSolved ? 'disabled' : ''}>${esc(opt.label)}</button>`;
    }).join('');

    const ccqPromptHtml = esc(b.ccq).replace(
      new RegExp('\\b(' + esc(b.word).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:s|es|ed|ing)?)\\b', 'i'),
      '<mark class="mpf-ccq-hl">$1</mark>'
    );

    return {
      canNext: st.ccqSolved,
      overrideCue: dynamicCue,
      suppressAutoGuide: true,
      body: `
        <div class="mpf-s-stage">
          <div class="mpf-s-scene">
            <div class="mpf-s-inner${st.flipped ? ' is-flipped' : ''}" id="mpfSingleInner">
              <div class="mpf-s-face mpf-s-front">
                <div class="mpf-s-media" id="mpfMediaStage">
                  <img src="${esc(b.img)}" alt="${esc(b.imgAlt || 'Visual clue')}" />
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
                  <span class="pos-pill cue-pill">${esc(b.pos)}</span>
                  <button type="button" class="mpf-s-replay-btn" id="mpfReplayBtn">🔊 Replay</button>
                </div>
                <button type="button" class="mpf-s-word-hero" id="mpfWordHeroBtn" aria-label="Tap to hear ${esc(b.word)} by syllable">
                  <span class="mpf-s-hero-syls">${formChipsHtml}</span>
                  <span class="mpf-s-hero-spk" aria-hidden="true">🔊</span>
                </button>
                <div class="mpf-s-ccq-box">
                  <p class="mpf-s-ccq-q">${ccqPromptHtml}</p>
                  <div class="mpf-s-ccq-row">${ccqBtnsHtml}</div>
                  ${st.wrongHint && !st.ccqSolved ? `<div class="mpf-s-fb is-hint">💡 ${esc(st.wrongHint)}</div>` : ''}
                  ${st.ccqSolved && st.feedback ? `<div class="mpf-s-fb is-ok">✓ ${esc(st.feedback)}</div>` : ''}
                </div>
              </div>
            </div>
          </div>
        </div>
      `,
      bind: (card) => {
        function runStep1GuideCues() {
          cancelMpfSequence();
          const tok = mpfSeqToken;
          const ring = card.querySelector('#mpfCueRing');
          const noro = card.querySelector('#mpfNoroFlyer');
          const headerHome = document.getElementById('guideReplayBtn');
          const cues = b.visualCues || [];
          const noroSp = card.querySelector('#mpfNoroSprite');
          if (headerHome) headerHome.classList.add('is-noro-out');
          if (noro) {
            noro.style.left = '16%';
            noro.style.top = '16%';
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
                  noro.style.left = Math.max(12, Math.min(86, cue.x - 10)) + '%';
                  noro.style.top = Math.max(12, Math.min(82, cue.y - 14)) + '%';
                }
              }, cue.t);
              mpfCueTimers.push(tid);
            });
          }
          playMpfClipUrl(scr.guideAudio || b.meanAudio).then(() => {
            if (tok === mpfSeqToken) {
              if (ring) ring.classList.remove('is-active');
              if (noro) noro.classList.remove('is-flying');
              if (headerHome) headerHome.classList.remove('is-noro-out');
              if (noroSp) noroSp.setAttribute('state', 'idle');
            }
          });
        }

        async function runThreeSquareSequence(includePrompt) {
          cancelMpfSequence();
          const tok = mpfSeqToken;
          const bridgeClip = b.bridgeAudio || scr.guideAudio;
          if (includePrompt && bridgeClip) {
            await playMpfClipUrl(bridgeClip);
            if (tok !== mpfSeqToken) return;
          }
          for (let i = 0; i < orderedSounds.length; i++) {
            if (tok !== mpfSeqToken) return;
            const btn = card.querySelector(`.mpf-sq[data-sq-idx="${i}"]`);
            if (btn) btn.classList.add('is-speaking');
            await playMpfClipUrl(orderedSounds[i].audio);
            if (btn) btn.classList.remove('is-speaking');
            if (tok !== mpfSeqToken) return;
            await new Promise((r) => setTimeout(r, 240));
          }
        }

        function pulseWinningDots() {
          const dots = card.querySelectorAll('#mpfWinDots .mpf-s-dot');
          dots.forEach((d, idx) => {
            d.classList.remove('is-pulse');
            setTimeout(() => d.classList.add('is-pulse'), idx * 200 + 80);
            setTimeout(() => d.classList.remove('is-pulse'), idx * 200 + 620);
          });
        }

        function playMeaningExplanation() {
          cancelMpfSequence();
          const mark = card.querySelector('#mpfMeaningMark');
          if (mark) mark.classList.add('is-speaking-m');
          playMpfClipUrl(b.meanAudio).then(() => {
            if (mark) mark.classList.remove('is-speaking-m');
          });
        }

        function playWordWithSyllableSweep() {
          cancelMpfSequence();
          playMpfClipUrl(b.wordAudio);
          const syls = card.querySelectorAll('#mpfWordHeroBtn .mpf-s-syl');
          const stepMs = syls.length >= 4 ? 190 : (syls.length === 3 ? 220 : 280);
          syls.forEach((el, i) => {
            el.classList.remove('is-active-syl');
            setTimeout(() => el.classList.add('is-active-syl'), i * stepMs + 60);
            setTimeout(() => el.classList.remove('is-active-syl'), (i + 1) * stepMs + 160);
          });
        }

        // Auto-run Step 1 Noro visual-pointing + meaning voice once on entry
        if (STATE.introDone && !st.meaningSolved && !st.autoPlayedStep1) {
          st.autoPlayedStep1 = true;
          const tid = setTimeout(() => runStep1GuideCues(), 260);
          mpfCueTimers.push(tid);
        }

        // Header Noro button always replays the active beat
        const headerBtn = card.querySelector('#guideReplayBtn');
        if (headerBtn) {
          headerBtn.title = 'Tap Noro to hear again';
          headerBtn.onclick = () => {
            if (!st.meaningSolved) runStep1GuideCues();
            else if (!st.soundRevealed) runThreeSquareSequence(true);
            else if (!st.flipped) playMeaningExplanation();
            else playWordWithSyllableSweep();
          };
        }

        // Beat 1: Meaning Discovery handlers
        card.querySelectorAll('.mpf-s-m-btn').forEach((btn) => {
          btn.onclick = () => {
            const chosen = rawMOpts.find((o) => o.text === btn.dataset.mText);
            if (!chosen) return;
            if (chosen.isCorrect) {
              cancelMpfSequence();
              st.meaningSolved = true;
              st.meaningHint = null;
              st.meaningWrongText = null;
              st.autoPlayedSeq = false;
              renderCurrentScreen();
            } else {
              st.meaningMisses += 1;
              st.meaningWrongText = chosen.text;
              st.meaningHint = chosen.hint || 'Look closely at the picture and try again.';
              playEncourage();
              renderCurrentScreen();
            }
          };
        });

        // Beat 2: Auto-run 3-square voice sequence once right when Beat 2 opens
        if (st.meaningSolved && !st.soundRevealed && !st.autoPlayedSeq) {
          st.autoPlayedSeq = true;
          const tid = setTimeout(() => runThreeSquareSequence(true), 240);
          mpfCueTimers.push(tid);
        }

        const hearMeaningBtn = card.querySelector('#mpfHearMeaningBtn');
        if (hearMeaningBtn) hearMeaningBtn.onclick = () => playMeaningExplanation();
        const meaningMark = card.querySelector('#mpfMeaningMark');
        if (meaningMark && st.soundRevealed) {
          meaningMark.classList.add('is-clickable');
          meaningMark.onclick = () => playMeaningExplanation();
        }
        const replayAll = card.querySelector('#mpfReplayAllBtn');
        if (replayAll) replayAll.onclick = () => runThreeSquareSequence(false);

        // Beat 2 & 3: Color-Square Tap -> Immediate Reveal (counts as listen 1), then Winner Tap increments to 3
        card.querySelectorAll('.mpf-sq').forEach((btn) => {
          btn.onclick = () => {
            const picked = Number(btn.dataset.sqIdx);
            if (st.soundRevealed) {
              if (picked === correctIdx) {
                cancelMpfSequence();
                const needRerender = st.listenCount < 3;
                if (st.listenCount < 3) st.listenCount += 1;
                if (needRerender) {
                  renderCurrentScreen();
                  setTimeout(() => {
                    playMpfClipUrl(b.wordAudio);
                    const dts = document.querySelectorAll('#mpfWinDots .mpf-s-dot');
                    dts.forEach((d, idx) => {
                      setTimeout(() => d.classList.add('is-pulse'), idx * 200 + 80);
                      setTimeout(() => d.classList.remove('is-pulse'), idx * 200 + 620);
                    });
                  }, 80);
                } else {
                  playMpfClipUrl(b.wordAudio);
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
              playMpfClipUrl(b.wordAudio).then(() => playMpfClipUrl(b.meanAudio)).then(() => {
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

        // Beat 3: Mandatory Record & Compare (in-place 5s countdown + graceful LMS fallback)
        const recBtn = card.querySelector('#mpfRecBtn');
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
              const voiceZone = card.querySelector('#mpfVoiceZone');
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
                const sb = card.querySelector('#mpfStopRecBtn');
                if (secsLeft > 0 && sb) sb.innerHTML = `<span>⏹ Recording… ${secsLeft}s (tap to finish)</span>`;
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

        const saidAloudBtn = card.querySelector('#mpfSaidAloudBtn');
        if (saidAloudBtn) {
          saidAloudBtn.onclick = () => {
            st.voiceDone = true;
            renderCurrentScreen();
            setTimeout(() => playMpfClipUrl(b.wordAudio), 100);
          };
        }

        const cmpTeacher = card.querySelector('#mpfCmpTeacher');
        if (cmpTeacher) {
          cmpTeacher.onclick = () => {
            cancelMpfSequence();
            playMpfClipUrl(b.wordAudio);
            pulseWinningDots();
          };
        }
        const cmpMine = card.querySelector('#mpfCmpMine');
        if (cmpMine && st.recordedUrl) {
          cmpMine.onclick = () => {
            cancelMpfSequence();
            playMpfBlobUrl(st.recordedUrl);
          };
        }

        // Beat 4: Flip to Back (Written Form + Syllable Sweep + 1-Tap CCQ)
        const flipToBack = card.querySelector('#mpfFlipToBack');
        if (flipToBack) {
          flipToBack.onclick = () => {
            cancelMpfSequence();
            st.flipped = true;
            renderCurrentScreen();
            setTimeout(() => playWordWithSyllableSweep(), 420);
          };
        }
        const flipToFront = card.querySelector('#mpfFlipToFront');
        if (flipToFront) {
          flipToFront.onclick = () => {
            st.flipped = false;
            renderCurrentScreen();
          };
        }
        const wordHeroBtn = card.querySelector('#mpfWordHeroBtn');
        if (wordHeroBtn) wordHeroBtn.onclick = () => playWordWithSyllableSweep();
        const replayBtn = card.querySelector('#mpfReplayBtn');
        if (replayBtn) replayBtn.onclick = () => playWordWithSyllableSweep();

        card.querySelectorAll('.mpf-s-ccq-btn').forEach((btn) => {
          btn.onclick = () => {
            if (st.ccqSolved) return;
            const chosenText = btn.dataset.ccqText;
            const opt = rawCcqOpts.find((o) => o.label === chosenText);
            if (!opt) return;
            st.selectedText = chosenText;
            if (opt.isCorrect) {
              st.ccqSolved = true;
              st.wrongHint = null;
              st.feedback = 'Spot on!';
              playPraise();
              telemetry.track({
                stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id,
                action_type: 'attempt_submitted', attempt_number: st.ccqMisses + 1,
                used_hint: st.ccqMisses > 0, is_correct: true, duration_ms: elapsedMs(scr.id)
              });
              renderCurrentScreen();
            } else {
              st.ccqMisses += 1;
              st.wrongHint = opt.hint || 'Check the picture and meaning on the front, then try again.';
              playEncourage();
              telemetry.track({
                stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id,
                action_type: 'attempt_submitted', attempt_number: st.ccqMisses,
                used_hint: st.ccqMisses > 1, is_correct: false, duration_ms: elapsedMs(scr.id)
              });
              renderCurrentScreen();
            }
          };
        });
      }
    };
  }

  // S07: AjyalReader First Read (Gist, silent-first)
  function renderS07(scr) {
    const st = STATE.gp01;
    const opts = global.LessonKit ? global.LessonKit.order('gp01', DATA.gp01.options) : DATA.gp01.options;
    return {
      canNext: st.solved,
      body: `<div id="ajyalReaderHostS07" style="width:100%;"></div>`,
      bind: (card) => {
        const host = card.querySelector('#ajyalReaderHostS07');
        if (!host) return;
        let pickedOpt = null;
        host.addEventListener('click', (ev) => {
          stopAudio();
          const b = ev.target.closest('.ar-opt');
          pickedOpt = b ? opts.find((o) => o.text === b.dataset.opt) : null;
        }, true);
        if (global.AjyalReader && typeof global.AjyalReader.mount === 'function') {
          const gistTask = {
            id: 'GP-01',
            kind: 'mcq',
            prompt: DATA.gp01.stem,
            evidenceId: 'p1_s0',
            options: opts.map((o) => ({
              text: o.text,
              isCorrect: o.isCorrect,
              feedback: o.feedback || 'Correct! That captures the full arc of the passage.',
              hint: o.hint || 'Check paragraphs 1 through 5 for the whole picture.'
            }))
          };
          global.AjyalReader.mount(host, {
            title: DATA.passage.title,
            pbBadge: 'U1.PRIDE • SB p. 12',
            sections: buildReaderSections([gistTask]),
            glossary: buildReaderGlossary(),
            wordBank: global.AJYAL_WORDBANK,
            initialSolved: st.solved ? { 'GP-01': true } : {}
          }, {
            onTaskAttempt: (_task, isCorrect) => {
              telemetry.track({
                stage_id: scr.stage_id, activity_id: 'GP-01',
                objective_id: OBJ_ID_MAP.O1, action_type: 'attempt_submitted',
                is_correct: Boolean(isCorrect)
              });
              if (isCorrect) {
                st.solved = true;
                playClip('fb_gp01_ok', { asGuide: true, form: 'praise', holdPointers: false });
                const nb = document.getElementById('nextBtn');
                if (nb) nb.disabled = false;
              } else {
                playEncourage((pickedOpt && pickedOpt.audio) || 'fb_gp01_h1');
              }
            },
            onAllComplete: () => {
              st.solved = true;
              const nb = document.getElementById('nextBtn');
              if (nb) nb.disabled = false;
            }
          });
        } else {
          host.innerHTML = `<p class="q-stem">${esc(DATA.gp01.stem)}</p>`;
        }
      }
    };
  }

  // S08: Match Paragraphs to Headings (Drag-First + Tap-Fallback + Lock-Correct + 2-Miss Highlight)
  function renderS08(scr) {
    const st = STATE.gp02;
    const paras = [1, 2, 3, 4, 5];
    const done = paras.every((p) => st.matched[p] === DATA.gp02.answers[String(p)]);
    const activeMisses = st.misses[st.activePara] || 0;
    const hintHeadId = activeMisses >= 2 ? DATA.gp02.answers[String(st.activePara)] : null;
    const orderedHeadings = global.LessonKit
      ? global.LessonKit.order('gp02_heads', DATA.gp02.headings, { fixed: false, isCorrect: () => false })
      : DATA.gp02.headings;

    return {
      canNext: done,
      extraBadge: global.LessonKit ? global.LessonKit.slotsHtml(Object.keys(st.matched).length, paras.length, 'Matches') : '',
      body: `
        <div class="match-grid">
          <div class="match-col">
            ${paras.map((p) => {
              const matchedId = st.matched[p];
              const isAct = st.activePara === p;
              return `
                <button type="button" class="match-btn ${matchedId ? 'is-matched' : isAct ? 'is-active' : ''}" data-para="${p}">
                  Paragraph ${p}${matchedId ? ' ✓' : ''}
                </button>
              `;
            }).join('')}
          </div>
          <div class="match-col">
            ${orderedHeadings.map((h) => {
              const used = Object.values(st.matched).includes(h.id);
              const isHint = !used && hintHeadId === h.id;
              return `
                <button type="button" class="match-btn ${used ? 'is-matched' : ''} ${isHint ? 'is-hint-highlight' : ''}" data-head="${esc(h.id)}" draggable="${used ? 'false' : 'true'}" ${used ? 'disabled' : ''}>
                  ${!used ? '<span class="grab-grip" aria-hidden="true">⋮⋮</span>' : ''}${esc(h.text)}
                </button>
              `;
            }).join('')}
          </div>
        </div>
        ${st.fb ? `<div class="feedback-box ${st.kind}">${esc(st.fb)}</div>` : ''}
      `,
      bind: (card) => {
        function attemptMatch(p, hid) {
          if (st.matched[p]) return;
          const right = DATA.gp02.answers[String(p)];
          const ok = hid === right;
          telemetry.track({
            stage_id: scr.stage_id, activity_id: 'GP-02_p' + p,
            objective_id: OBJ_ID_MAP.O1, action_type: 'attempt_submitted',
            is_correct: ok
          });
          if (ok) {
            st.matched[p] = hid;
            st.fb = 'Correct match for Paragraph ' + p + '!';
            st.kind = 'ok';
            const nextP = paras.find((x) => !st.matched[x]);
            if (nextP) st.activePara = nextP;
            playPraise();
          } else {
            st.misses[p] = (st.misses[p] || 0) + 1;
            st.activePara = p;
            st.fb = hid === 'hd' ? DATA.gp02.distractorHint : 'Check the main focus of Paragraph ' + p + ' and try again.';
            st.kind = 'retry';
            playEncourage();
          }
          renderCurrentScreen();
        }

        card.querySelectorAll('[data-para]').forEach((b) => {
          b.onclick = () => {
            const p = Number(b.dataset.para);
            if (!st.matched[p]) {
              st.activePara = p;
              renderCurrentScreen();
            }
          };
          b.addEventListener('dragover', (e) => {
            const p = Number(b.dataset.para);
            if (st.matched[p]) return;
            e.preventDefault();
            b.classList.add('is-drag-over');
          });
          b.addEventListener('dragleave', () => b.classList.remove('is-drag-over'));
          b.addEventListener('drop', (e) => {
            e.preventDefault();
            b.classList.remove('is-drag-over');
            const hid = e.dataTransfer && e.dataTransfer.getData('text/plain');
            if (hid) attemptMatch(Number(b.dataset.para), hid);
          });
        });

        card.querySelectorAll('[data-head]').forEach((b) => {
          b.addEventListener('dragstart', (e) => {
            if (e.dataTransfer) {
              e.dataTransfer.setData('text/plain', b.dataset.head);
              e.dataTransfer.effectAllowed = 'move';
            }
          });
          b.onclick = () => attemptMatch(st.activePara, b.dataset.head);
        });
      }
    };
  }

  // S08b: Crossroads Documentary Video with 2 Checkpoints (PEDAGOGY A4: Replay this part + no overlapping praise on resume)
  function renderS08b(scr) {
    const st = STATE.video;
    const cps = DATA.videoDoc.checkpoints;
    const done = st.cp1 && st.cp2;
    const activeCpObj = st.activeCp ? cps.find((c) => c.id === st.activeCp) : cps.find((c) => !st[c.id]) || cps[1];
    const cpOpts = global.LessonKit
      ? global.LessonKit.order('vcp_' + activeCpObj.id, activeCpObj.options)
      : activeCpObj.options;
    const cpMisses = st.misses[activeCpObj.id] || 0;

    return {
      canNext: done,
      extraBadge: global.LessonKit ? global.LessonKit.slotsHtml((st.cp1 ? 1 : 0) + (st.cp2 ? 1 : 0), 2, 'Checkpoints') : '',
      body: `
        <div class="video-split">
          <div class="video-box">
            <video id="docVideo" controls playsinline preload="metadata">
              <source src="${esc(DATA.videoDoc.src)}" type="video/mp4" />
              <track kind="captions" src="${esc(DATA.videoDoc.vtt)}" srclang="en" label="English" default />
            </video>
          </div>
          <div>
            <p class="q-stem">${esc(activeCpObj.question)}</p>
            <div class="opt-list">
              ${cpOpts.map((o, oi) => {
                const isHint = !st[activeCpObj.id] && cpMisses >= 2 && o.isCorrect;
                return `
                  <button type="button" class="opt-btn ${st[activeCpObj.id] && o.isCorrect ? 'is-correct' : ''} ${isHint ? 'is-hint-highlight' : ''}" data-vcp="${activeCpObj.id}" data-oi="${oi}" ${st[activeCpObj.id] ? 'disabled' : ''}>
                    ${esc(o.text)}
                  </button>
                `;
              }).join('')}
            </div>
            <div class="video-ctrl-row">
              <button type="button" class="btn btn-secondary btn-sm" id="replayPartBtn">↺ Replay this part</button>
            </div>
            ${st.fb ? `<div class="feedback-box ${st.kind}">${esc(st.fb)}</div>` : ''}
          </div>
        </div>
      `,
      bind: (card) => {
        const vid = card.querySelector('#docVideo');
        if (vid) {
          const resumeAt = st.t;
          let ready = !resumeAt;
          const restore = () => { if (!ready) { vid.currentTime = resumeAt; ready = true; } };
          if (vid.readyState >= 1) restore(); else vid.addEventListener('loadedmetadata', restore, { once: true });
          vid.onplay = () => stopAudio();
          vid.ontimeupdate = () => {
            if (!ready || !vid.isConnected || vid.seeking) return;
            st.t = vid.currentTime;
            const cp = cps.find((c) => !st[c.id]);
            if (cp && !st.paused[cp.id] && vid.currentTime >= cp.pauseAt) {
              vid.pause();
              st.paused[cp.id] = true;
              st.activeCp = cp.id;
              st.fb = null;
              renderCurrentScreen();
            }
          };
        }

        const repBtn = card.querySelector('#replayPartBtn');
        if (repBtn && vid) {
          repBtn.onclick = () => {
            stopAudio();
            const from = activeCpObj.replayFrom || 0;
            st.t = from;
            st.paused[activeCpObj.id] = false;
            vid.currentTime = from;
            vid.play().catch(() => {});
          };
        }

        card.querySelectorAll('[data-vcp]').forEach((btn) => {
          btn.onclick = () => {
            const cid = btn.dataset.vcp;
            const oi = Number(btn.dataset.oi);
            const opt = cpOpts[oi];
            telemetry.track({
              stage_id: scr.stage_id, activity_id: 'video_' + cid,
              objective_id: OBJ_ID_MAP.O2, action_type: 'attempt_submitted',
              is_correct: Boolean(opt.isCorrect)
            });
            if (opt.isCorrect) {
              st[cid] = true;
              st.activeCp = cid === 'cp1' ? 'cp2' : null;
              st.fb = cid === 'cp1' ? 'Correct! Continue watching for Checkpoint 2.' : 'Both checkpoints complete! Continue to the second read.';
              st.kind = 'ok';
              // PEDAGOGY A4: Never play overlapping spoken praise while the video resumes on CP1
              if (cid === 'cp2') {
                playPraise();
              } else {
                renderCurrentScreen();
                const freshVid = document.getElementById('docVideo');
                if (freshVid) freshVid.play().catch(() => {});
                return;
              }
            } else {
              st.misses[cid] = (st.misses[cid] || 0) + 1;
              st.fb = activeCpObj.hint || 'Replay this part and check the exact details.';
              st.kind = 'retry';
              playEncourage();
            }
            renderCurrentScreen();
          };
        });
      }
    };
  }

  // S09: Second Read T/F with Full AjyalReader v1.5 (Evidence Spotlight + Word-Synced Listen + Two-Tier Glossary)
  function renderS09(scr) {
    const st = STATE.gp03;
    const items = DATA.gp03.items;
    const allDone = items.every((it) => st.solved[it.id]);

    const sections = items.map((it) => {
      const pObj = DATA.passage.paragraphs[it.para - 1];
      return {
        id: 'p' + pObj.num,
        tabLabel: 'P' + pObj.num,
        title: 'Paragraph ' + pObj.num,
        audio: 'audio/' + pObj.audio + '.mp3',
        audioId: pObj.audio,
        sentences: pObj.sentences.map((s, si) => ({
          id: 'p' + pObj.num + '_s' + si,
          text: s
        })),
        tasks: [{
          id: it.id,
          kind: 'mcq',
          prompt: it.statement,
          evidenceId: 'p' + pObj.num + '_s' + it.evidenceIdx,
          options: [
            {
              text: 'True',
              isCorrect: it.answer === true,
              feedback: 'Correct! Proof highlighted in green.',
              hint: it.hint || 'Check the paragraph carefully.'
            },
            {
              text: 'False',
              isCorrect: it.answer === false,
              feedback: 'Correct! Proof highlighted in green.',
              hint: it.hint || 'Check the paragraph carefully.'
            }
          ]
        }]
      };
    });

    return {
      canNext: allDone,
      extraBadge: global.LessonKit ? global.LessonKit.slotsHtml(Object.keys(st.solved).length, items.length, 'Checks') : '',
      body: `<div id="ajyalReaderHostS09" style="width:100%;"></div>`,
      bind: (card) => {
        const host = card.querySelector('#ajyalReaderHostS09');
        if (!host) return;
        host.addEventListener('click', () => stopAudio(), true);
        if (!st.readerState) {
          st.readerState = {
            secIdx: 0, taskIdx: 0, largeText: false, rulerOn: false, focusedSentId: null,
            solved: Object.assign({}, st.solved), wrongOpts: {}, wrongSentId: null,
            fb: null, fbKind: null, activeEvidenceId: null, audioPlaying: false, splitPct: 54
          };
        }
        if (global.AjyalReader && typeof global.AjyalReader.mount === 'function') {
          global.AjyalReader.mount(host, {
            title: DATA.passage.title,
            pbBadge: 'Second Read • SB p. 12',
            sections,
            glossary: buildReaderGlossary(),
            wordBank: global.AJYAL_WORDBANK
          }, {
            state: st.readerState,
            onTaskAttempt: (task, isCorrect) => {
              const item = items.find((x) => x.id === task.id) || items[0];
              telemetry.track({
                stage_id: scr.stage_id, activity_id: item.id,
                objective_id: OBJ_ID_MAP.O2, action_type: 'attempt_submitted',
                is_correct: Boolean(isCorrect)
              });
              if (isCorrect) {
                st.solved[item.id] = true;
                playPraise();
                if (items.every((it) => st.solved[it.id])) {
                  const nb = document.getElementById('nextBtn');
                  if (nb) nb.disabled = false;
                }
              } else {
                playEncourage(item.hintAudio || 'fb_gp03_1h');
              }
            },
            onAllComplete: () => {
              items.forEach((it) => { st.solved[it.id] = true; });
              const nb = document.getElementById('nextBtn');
              if (nb) nb.disabled = false;
            }
          });
        }
      }
    };
  }

  // S10: Scan & Sort (Passage Visible While Answering + Drag-First & Tap-Fallback + 2-Miss Highlight)
  function renderS10(scr) {
    const st = STATE.gp04;
    const cards = DATA.gp04.cards;
    const allDone = Object.keys(st.placed).length >= cards.length;
    const cur = cards[Math.min(st.idx, cards.length - 1)];
    const curMisses = cur ? (st.misses[cur.id] || 0) : 0;
    const scanPara = DATA.passage.paragraphs[(st.activePara || 2) - 1];

    return {
      canNext: allDone,
      extraBadge: global.LessonKit ? global.LessonKit.slotsHtml(Object.keys(st.placed).length, cards.length, 'Facts') : '',
      body: allDone ? `
        <div class="feedback-box ok" style="font-size:24px;text-align:center;padding:24px;">
          All facts sorted accurately across paragraphs 2, 3, and 4!
        </div>
      ` : `
        <div class="scan-split">
          <div class="scan-passage-box">
            <div class="scan-tabs">
              ${[2, 3, 4].map((pn) => `
                <button type="button" class="scan-tab ${st.activePara === pn ? 'is-active' : ''}" data-scanp="${pn}">Paragraph ${pn}</button>
              `).join('')}
            </div>
            <p class="scan-passage-text">${esc(scanPara.sentences.join(' '))}</p>
          </div>
          <div>
            <div class="scan-fact-card drag-card" id="scanFactCard" draggable="true">
              <span class="grab-grip" aria-hidden="true">⋮⋮</span>${esc(cur.text)}
            </div>
            <div class="opt-grid-2">
              ${DATA.gp04.buckets.map((bk) => {
                const isHint = curMisses >= 2 && bk.id === cur.bucket;
                return `<button type="button" class="opt-btn ${isHint ? 'is-hint-highlight' : ''}" data-bucket="${esc(bk.id)}">${esc(bk.title)}</button>`;
              }).join('')}
            </div>
            ${st.fb ? `<div class="feedback-box ${st.kind}">${esc(st.fb)}</div>` : ''}
          </div>
        </div>
      `,
      bind: (card) => {
        card.querySelectorAll('[data-scanp]').forEach((tab) => {
          tab.onclick = () => {
            st.activePara = Number(tab.dataset.scanp);
            renderCurrentScreen();
          };
        });

        function handleSort(bid) {
          const ok = bid === cur.bucket;
          telemetry.track({
            stage_id: scr.stage_id, activity_id: 'GP-04_' + cur.id,
            objective_id: OBJ_ID_MAP.O2, action_type: 'attempt_submitted',
            is_correct: ok
          });
          if (ok) {
            st.placed[cur.id] = bid;
            st.idx += 1;
            st.fb = 'Correct category!';
            st.kind = 'ok';
            playPraise();
          } else {
            st.misses[cur.id] = (st.misses[cur.id] || 0) + 1;
            st.fb = cur.hint || 'Scan paragraphs 2, 3, and 4 to check where this fact belongs.';
            st.kind = 'retry';
            playEncourage();
          }
          renderCurrentScreen();
        }

        const dragCard = card.querySelector('#scanFactCard');
        if (dragCard) {
          dragCard.addEventListener('dragstart', (e) => {
            if (e.dataTransfer) {
              e.dataTransfer.setData('text/plain', cur.id);
              e.dataTransfer.effectAllowed = 'move';
            }
          });
        }

        card.querySelectorAll('[data-bucket]').forEach((btn) => {
          btn.onclick = () => handleSort(btn.dataset.bucket);
          btn.addEventListener('dragover', (e) => {
            e.preventDefault();
            btn.classList.add('is-drag-over');
          });
          btn.addEventListener('dragleave', () => btn.classList.remove('is-drag-over'));
          btn.addEventListener('drop', (e) => {
            e.preventDefault();
            btn.classList.remove('is-drag-over');
            handleSort(btn.dataset.bucket);
          });
        });
      }
    };
  }

  // Generic Stepped Choice Renderer for S11 (GP-05), S12 (GP-06), S13 (GP-07) with 2-Miss Highlight + Noro Praise/Nudge
  function renderSteppedChoice(scr, st, items, objCode, okClip, hintClip, formatCtx) {
    const cur = items[st.idx];
    const allDone = items.every((it) => st.solved[it.id]);
    const opts = global.LessonKit ? global.LessonKit.order(cur.id, cur.options) : cur.options;
    const curMisses = (st.misses && st.misses[cur.id]) || 0;
    return {
      canNext: allDone,
      extraBadge: global.LessonKit ? global.LessonKit.slotsHtml(Object.keys(st.solved).length, items.length, 'Items') : '',
      body: `
        <div>
          ${formatCtx ? formatCtx(cur) : ''}
          <p class="q-stem">${esc(cur.stem || cur.sentence || '')}</p>
          <div class="opt-list">
            ${opts.map((o, oi) => {
              const isHint = !st.solved[cur.id] && curMisses >= 2 && o.isCorrect;
              return `
                <button type="button" class="opt-btn ${st.solved[cur.id] && o.isCorrect ? 'is-correct' : ''} ${isHint ? 'is-hint-highlight' : ''}" data-sc="${oi}" ${st.solved[cur.id] ? 'disabled' : ''}>
                  ${esc(o.text)}
                </button>
              `;
            }).join('')}
          </div>
          ${st.fb ? `<div class="feedback-box ${st.kind}">${esc(st.fb)}</div>` : ''}
          ${st.solved[cur.id] && st.idx < items.length - 1 ? `<div style="margin-top:10px;"><button type="button" class="btn btn-accent" id="nextStepBtn">Next item →</button></div>` : ''}
        </div>
      `,
      bind: (card) => {
        card.querySelectorAll('[data-sc]').forEach((btn) => {
          btn.onclick = () => {
            const o = opts[Number(btn.dataset.sc)];
            telemetry.track({
              stage_id: scr.stage_id, activity_id: cur.id,
              objective_id: OBJ_ID_MAP[objCode], action_type: 'attempt_submitted',
              is_correct: Boolean(o.isCorrect)
            });
            if (o.isCorrect) {
              st.solved[cur.id] = true;
              st.fb = o.feedback || 'Correct!';
              st.kind = 'ok';
              const isLast = items.every((it) => st.solved[it.id]);
              if (okClip === 'fb_gp07_ok' && !isLast) {
                playPraise();
              } else {
                playClip(o.audio || okClip, { asGuide: true, form: 'praise', holdPointers: false });
              }
            } else {
              st.misses = st.misses || {};
              st.misses[cur.id] = (st.misses[cur.id] || 0) + 1;
              st.fb = o.hint || 'Re-read the clue carefully and try again.';
              st.kind = 'retry';
              playEncourage(o.audio || hintClip);
            }
            renderCurrentScreen();
          };
        });
        const nb = card.querySelector('#nextStepBtn');
        if (nb) nb.onclick = () => { st.idx += 1; st.fb = null; renderCurrentScreen(); };
      }
    };
  }

  // S14: Grammar Bridge & Speaking (Real Recording + Model Comparison)
  function renderS14(scr) {
    const st = STATE.speak;
    return {
      canNext: st.recorded,
      body: `
        <div class="two-col">
          <div class="q-context">
            <p style="margin:0 0 8px;"><strong>Past Simple verbs in ¶2–¶3:</strong></p>
            <p style="margin:0;">Our ancestors <span class="hl-word">built</span> one of the greatest civilizations. They <span class="hl-word">gave</span> the world knowledge. Merchants <span class="hl-word">traveled</span> along the Nile and <span class="hl-word">exchanged</span> ideas.</p>
          </div>
          <div>
            <p class="q-stem">Tell a visitor one thing Egypt's ancestors built or gave the world.</p>
            <div class="mpf-voice-zone" id="speakZone">
              ${!st.recorded ? `
                <div class="voice-row">
                  <button type="button" class="btn btn-accent" id="playModelBtn">🔊 Model answer</button>
                  ${!st.micBlocked
                    ? `<button type="button" class="btn btn-primary" id="recSpeakBtn">🎙️ Record answer</button>`
                    : `<button type="button" class="btn btn-ok" id="speakFallbackBtn">🗣️ I said it aloud!</button>`}
                </div>
              ` : `
                <div class="voice-row">
                  <button type="button" class="btn btn-accent" id="playModelBtn">🔊 Teacher model</button>
                  ${st.recUrl ? `<button type="button" class="btn btn-secondary" id="playUserSpeakBtn">🎙️ You</button>` : ''}
                  ${!st.micBlocked ? `<button type="button" class="btn btn-secondary btn-sm" id="reRecSpeakBtn">↻</button>` : ''}
                </div>
                <div class="feedback-box ok">Great speaking practice! Compare your answer with the model.</div>
              `}
            </div>
          </div>
        </div>
      `,
      bind: (card) => {
        const pm = card.querySelector('#playModelBtn');
        if (pm) pm.onclick = () => playClip('g_s14_model');

        function startSpeakRec() {
          const zone = card.querySelector('#speakZone');
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
            st.micBlocked = true;
            renderCurrentScreen();
            return;
          }
          navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
            const chunks = [];
            const mr = new MediaRecorder(stream);
            activeRecorder = mr;
            mr.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
            mr.onstop = () => {
              if (recTimer) { clearInterval(recTimer); recTimer = null; }
              stream.getTracks().forEach((t) => t.stop());
              const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
              if (st.recUrl) { try { URL.revokeObjectURL(st.recUrl); } catch (e) {} }
              st.recUrl = URL.createObjectURL(blob);
              st.recorded = true;
              renderCurrentScreen();
            };
            mr.start();
            zone.innerHTML = `
              <button type="button" class="rec-countdown-bar" id="stopSpeakBtn">
                <span class="rec-progress" id="spkFill" style="width:0%"></span>
                <span class="rec-label" id="spkLbl">⏹ Recording… 20s (tap to finish)</span>
              </button>
            `;
            const sb = zone.querySelector('#stopSpeakBtn');
            const fill = zone.querySelector('#spkFill');
            const lbl = zone.querySelector('#spkLbl');
            const t0 = Date.now();
            if (sb) sb.onclick = () => { if (mr.state === 'recording') mr.stop(); };
            recTimer = setInterval(() => {
              const el = (Date.now() - t0) / 1000;
              if (fill) fill.style.width = Math.min(100, (el / 20) * 100) + '%';
              if (lbl) lbl.textContent = '⏹ Recording… ' + Math.max(0, Math.ceil(20 - el)) + 's (tap to finish)';
              if (el >= 20 && mr.state === 'recording') mr.stop();
            }, 120);
          }).catch(() => {
            st.micBlocked = true;
            renderCurrentScreen();
          });
        }
        const rb = card.querySelector('#recSpeakBtn');
        if (rb) rb.onclick = startSpeakRec;
        const rrb = card.querySelector('#reRecSpeakBtn');
        if (rrb) rrb.onclick = startSpeakRec;
        const fb = card.querySelector('#speakFallbackBtn');
        if (fb) fb.onclick = () => { st.recorded = true; renderCurrentScreen(); };
        const pu = card.querySelector('#playUserSpeakBtn');
        if (pu && st.recUrl) pu.onclick = () => { stopAudio(); const a = new Audio(st.recUrl); currentAudio = a; a.play().catch(() => {}); };
      }
    };
  }

  // S15: Values (A1) with 2-Miss Highlight + Noro Praise/Nudge
  function renderS15(scr) {
    const st = STATE.gp08;
    const opts = global.LessonKit ? global.LessonKit.order('gp08', DATA.gp08.options) : DATA.gp08.options;
    return {
      canNext: st.solved,
      body: `
        <div>
          <div class="q-context">"Every citizen has a role to play — protecting our heritage, contributing to our economy, and sharing our culture with the world." (¶5)</div>
          <p class="q-stem">${esc(DATA.gp08.stem)}</p>
          <div class="opt-list">
            ${opts.map((o, oi) => {
              const isHint = !st.solved && st.misses >= 2 && o.isCorrect;
              return `
                <button type="button" class="opt-btn ${st.solved && o.isCorrect ? 'is-correct' : ''} ${isHint ? 'is-hint-highlight' : ''}" data-val="${oi}" ${st.solved ? 'disabled' : ''}>
                  ${esc(o.text)}
                </button>
              `;
            }).join('')}
          </div>
          ${st.fb ? `<div class="feedback-box ${st.kind}">${esc(st.fb)}</div>` : ''}
        </div>
      `,
      bind: (card) => {
        card.querySelectorAll('[data-val]').forEach((btn) => {
          btn.onclick = () => {
            const o = opts[Number(btn.dataset.val)];
            telemetry.track({
              stage_id: scr.stage_id, activity_id: 'GP-08',
              objective_id: OBJ_ID_MAP.A1, action_type: 'affective_reflection_submitted',
              is_correct: Boolean(o.isCorrect)
            });
            if (o.isCorrect) {
              st.solved = true;
              st.fb = o.feedback || 'Well chosen!';
              st.kind = 'ok';
              playClip('fb_gp08_ok', { asGuide: true, form: 'praise', holdPointers: false });
            } else {
              st.misses += 1;
              st.fb = o.hint || 'Choose a realistic positive action from paragraph 5.';
              st.kind = 'retry';
              playEncourage('fb_gp08_h');
            }
            renderCurrentScreen();
          };
        });
      }
    };
  }

  // S16: Mastery Check (8 stepped items, no hints, 1 attempt)
  function renderS16(scr) {
    const st = STATE.mastery;
    const items = DATA.masteryItems;
    if (st.done) {
      const passed = st.score >= 6;
      return {
        canNext: true,
        nextLabel: passed ? 'View summary →' : 'Start targeted repair →',
        body: `
          <div class="feedback-box ${passed ? 'ok' : 'info'}" style="font-size:24px;padding:22px;text-align:center;">
            ${passed
              ? 'Mastery Check complete! You are ready for your final summary.'
              : 'Mastery Check complete! Let\'s do a quick targeted repair before finishing.'}
          </div>
        `,
        bind: () => {}
      };
    }

    const cur = items[st.idx];
    const slots = global.LessonKit ? global.LessonKit.slotsHtml(st.idx, items.length, 'Questions') : '';

    function recordMasteryAnswer(isRight) {
      st.answers[cur.id] = isRight;
      if (isRight) st.score += 1;
      else if (!st.missedObjs.includes(cur.obj)) st.missedObjs.push(cur.obj);
      telemetry.track({
        stage_id: scr.stage_id, activity_id: cur.id,
        objective_id: OBJ_ID_MAP[cur.obj], action_type: 'attempt_submitted',
        is_correct: isRight
      });
      if (st.idx + 1 < items.length) {
        st.idx += 1;
      } else {
        st.done = true;
        const passed = st.score >= 6;
        st.status = passed ? 'mastered_first_try' : 'not_mastered';
        if (!passed) {
          st.remedialKey = st.missedObjs.includes('O3') ? 'vocab_colloc'
            : (st.missedObjs.includes('O1') || st.missedObjs.includes('O2')) ? 'gist_detail'
            : 'infer_values';
          if (!STATE.queue.includes('S17')) {
            const s18i = STATE.queue.indexOf('S18');
            STATE.queue.splice(s18i >= 0 ? s18i : STATE.queue.length, 0, 'S17');
          }
        }
        telemetry.setFinalMasteryResult({
          status: st.status,
          initial_score: st.score,
          initial_total: items.length,
          remedial_completed: false,
          missed_objectives: st.missedObjs
        });
      }
      renderCurrentScreen();
    }

    if (cur.format === 'type') {
      return {
        canNext: false,
        extraBadge: slots,
        body: `
          <div>
            <p class="q-stem">${esc(cur.stem)}</p>
            <div class="voice-row" style="margin-top:12px;">
              <input type="text" id="mcTypeInput" placeholder="Type one word..." style="font-size:24px;padding:12px 18px;border-radius:12px;border:2px solid #cbd5e1;min-width:320px;" />
              <button type="button" class="btn btn-primary" id="mcTypeSubmit">Submit answer</button>
            </div>
          </div>
        `,
        bind: (card) => {
          const sb = card.querySelector('#mcTypeSubmit');
          const inp = card.querySelector('#mcTypeInput');
          if (sb && inp) {
            sb.onclick = () => {
              const val = inp.value.trim().toLowerCase();
              if (!val) return;
              recordMasteryAnswer(val === cur.answer.toLowerCase());
            };
          }
        }
      };
    }

    if (cur.format === 'build') {
      const picked = [];
      const shuffledTiles = global.LessonKit
        ? global.LessonKit.order('mc_tiles_' + cur.id, cur.tiles.map((t) => ({ text: t, isCorrect: false })))
        : cur.tiles.map((t) => ({ text: t }));
      return {
        canNext: false,
        extraBadge: slots,
        body: `
          <div>
            <p class="q-stem">${esc(cur.stem)}</p>
            <div class="q-context" id="mcBuildTray" style="min-height:60px;">Tap tiles below to build the sentence...</div>
            <div class="voice-row" id="mcTilePool" style="margin-bottom:12px;">
              ${shuffledTiles.map((t, ti) => `<button type="button" class="btn btn-secondary" data-tile="${ti}">${esc(t.text)}</button>`).join('')}
            </div>
            <div class="voice-row">
              <button type="button" class="btn btn-secondary btn-sm" id="mcBuildReset">Clear</button>
              <button type="button" class="btn btn-primary" id="mcBuildSubmit">Submit sentence</button>
            </div>
          </div>
        `,
        bind: (card) => {
          const tray = card.querySelector('#mcBuildTray');
          function refreshTray() {
            tray.textContent = picked.length ? picked.map((i) => shuffledTiles[i].text).join(' ') : 'Tap tiles below to build the sentence...';
          }
          card.querySelectorAll('[data-tile]').forEach((b) => {
            b.onclick = () => {
              const ti = Number(b.dataset.tile);
              if (picked.includes(ti)) return;
              picked.push(ti);
              b.disabled = true;
              refreshTray();
            };
          });
          card.querySelector('#mcBuildReset').onclick = () => {
            picked.length = 0;
            card.querySelectorAll('[data-tile]').forEach((b) => { b.disabled = false; });
            refreshTray();
          };
          card.querySelector('#mcBuildSubmit').onclick = () => {
            if (!picked.length) return;
            const built = picked.map((i) => shuffledTiles[i].text).join(' ').trim();
            recordMasteryAnswer(built.toLowerCase() === cur.answer.toLowerCase());
          };
        }
      };
    }

    // Default: choose
    const opts = global.LessonKit ? global.LessonKit.order(cur.id, cur.options) : cur.options;
    return {
      canNext: false,
      extraBadge: slots,
      body: `
        <div>
          <p class="q-stem">${esc(cur.stem)}</p>
          <div class="opt-list">
            ${opts.map((o, oi) => `<button type="button" class="opt-btn" data-mc="${oi}">${esc(o.text)}</button>`).join('')}
          </div>
        </div>
      `,
      bind: (card) => {
        card.querySelectorAll('[data-mc]').forEach((b) => {
          b.onclick = () => recordMasteryAnswer(Boolean(opts[Number(b.dataset.mc)].isCorrect));
        });
      }
    };
  }

  // S17: Targeted Repair + Second Check on Missed Objective Only (PEDAGOGY A5)
  function renderS17(scr) {
    const key = STATE.mastery.remedialKey || 'vocab_colloc';
    const mod = DATA.remediationModules[key];
    const st = STATE.remedial;

    // Step 1: Guided repair tip + warm-up
    if (!st.warmupDone) {
      const opts = global.LessonKit ? global.LessonKit.order('rem_' + key, mod.micro.options) : mod.micro.options;
      return {
        canNext: false,
        overrideCue: 'Review the tip and try one warm-up item.',
        body: `
          <div>
            <div class="q-context"><strong>${esc(mod.title)}</strong><br/>${esc(mod.proTip)}</div>
            <p class="q-stem">${esc(mod.micro.stem)}</p>
            <div class="opt-list">
              ${opts.map((o, oi) => {
                const isHint = st.warmupMisses >= 2 && o.isCorrect;
                return `<button type="button" class="opt-btn ${isHint ? 'is-hint-highlight' : ''}" data-rem="${oi}">${esc(o.text)}</button>`;
              }).join('')}
            </div>
            ${st.fb ? `<div class="feedback-box ${st.kind}">${esc(st.fb)}</div>` : ''}
          </div>
        `,
        bind: (card) => {
          card.querySelectorAll('[data-rem]').forEach((b) => {
            b.onclick = () => {
              const o = opts[Number(b.dataset.rem)];
              if (o.isCorrect) {
                st.warmupDone = true;
                st.fb = null;
                playPraise();
              } else {
                st.warmupMisses += 1;
                st.fb = 'Check the tip above and try again.';
                st.kind = 'retry';
                playEncourage();
              }
              renderCurrentScreen();
            };
          });
        }
      };
    }

    // Step 2: Independent Second Check (no hints, 1 attempt)
    const rc = mod.recheck || mod.micro;
    const rcOpts = global.LessonKit ? global.LessonKit.order('recheck_' + key, rc.options) : rc.options;
    return {
      canNext: st.recheckDone,
      overrideCue: 'Answer the second check without hints.',
      body: `
        <div>
          <p class="q-stem">${esc(rc.stem)}</p>
          <div class="opt-list">
            ${rcOpts.map((o, oi) => `
              <button type="button" class="opt-btn ${st.recheckDone && o.isCorrect ? 'is-correct' : ''}" data-rc="${oi}" ${st.recheckDone ? 'disabled' : ''}>
                ${esc(o.text)}
              </button>
            `).join('')}
          </div>
          ${st.recheckDone ? `<div class="feedback-box ${st.recheckPassed ? 'ok' : 'info'}">${st.recheckPassed ? 'Well done! You mastered this skill. Continue to finish.' : 'Good effort! Continue to your summary and keep practising in your Workbook.'}</div>` : ''}
        </div>
      `,
      bind: (card) => {
        card.querySelectorAll('[data-rc]').forEach((b) => {
          b.onclick = () => {
            const o = rcOpts[Number(b.dataset.rc)];
            const ok = Boolean(o.isCorrect);
            st.recheckDone = true;
            st.recheckPassed = ok;
            STATE.mastery.status = ok ? 'mastered_after_remedial' : 'not_mastered';
            telemetry.track({
              stage_id: scr.stage_id, activity_id: rc.id || ('RC_' + key),
              objective_id: OBJ_ID_MAP[rc.obj || 'O3'], action_type: 'attempt_submitted',
              is_correct: ok
            });
            telemetry.setFinalMasteryResult({
              status: STATE.mastery.status,
              initial_score: STATE.mastery.score,
              initial_total: DATA.masteryItems.length,
              remedial_completed: true,
              recheck_passed: ok,
              missed_objectives: STATE.mastery.missedObjs
            });
            if (ok) playPraise();
            else playEncourage();
            renderCurrentScreen();
          };
        });
      }
    };
  }

  // S18: Finale — Celebration Stars ONLY on Mastery; NO per-objective bands on student screen; Workbook Invitation (PEDAGOGY A2 & A6)
  function renderS18(scr) {
    if (!STATE.scormReported && global.SCORM && typeof global.SCORM.report === 'function') {
      STATE.scormReported = true;
      global.SCORM.report(global.SCORM.buildReport(telemetry.getSnapshot()));
    }
    const snap = telemetry.getSnapshot();
    const fm = snap.final_mastery_report || {};
    const status = STATE.mastery.status || fm.status || 'not_mastered';
    const mastered = status === 'mastered_first_try' || status === 'mastered_after_remedial';

    return {
      canNext: false,
      guideForm: mastered ? 'mastery' : 'encourage',
      body: `
        <div class="finale-wrap">
          ${mastered ? `<div class="finale-stars" aria-label="Celebration stars">★ ★ ★</div>` : ''}
          <p class="finale-message">
            ${mastered
              ? 'Well done! You completed Taking Pride in Our Beloved Egypt and reached mastery.'
              : 'Good effort! You finished the lesson. Keep reviewing the key words and reading strategies.'}
          </p>
          <div class="wb-invite">
            Ready for more practice? Open your Workbook to Unit 1, Lesson 1 and try the exercises on your own.
          </div>
          <div style="margin-top:8px;">
            <button type="button" class="btn btn-secondary" id="replayLessonBtn">↺ Replay lesson</button>
          </div>
        </div>
      `,
      bind: (card) => {
        const rb = card.querySelector('#replayLessonBtn');
        if (rb) rb.onclick = () => { STATE.cursor = 0; renderCurrentScreen(); };
      }
    };
  }

  // ==================== MAIN RENDER LOOP ====================
  function renderCurrentScreen() {
    const sid = STATE.queue[STATE.cursor];
    clearAsync(sid === shownScreenId);
    shownScreenId = sid;
    const scr = getScreenDef(sid);
    if (!scr) return;

    const card = document.getElementById('screenCard');
    card.dataset.screenId = scr.id;

    // Progress bar
    const pct = Math.round(((STATE.cursor + 1) / STATE.queue.length) * 100);
    const pLab = document.getElementById('progressLabel');
    const pFill = document.getElementById('progressFill');
    if (pLab) pLab.textContent = 'Step ' + (STATE.cursor + 1) + ' / ' + STATE.queue.length;
    if (pFill) pFill.style.width = pct + '%';

    // Dispatch screen renderer
    let view;
    switch (scr.type) {
      case 'hook': view = renderS01(scr); break;
      case 'vocab_flip': view = renderVocabFlip(scr); break;
      case 'reader_gist': view = renderS07(scr); break;
      case 'headings_match': view = renderS08(scr); break;
      case 'video_doc': view = renderS08b(scr); break;
      case 'reader_tf': view = renderS09(scr); break;
      case 'scan_sort': view = renderS10(scr); break;
      case 'inference':
        view = renderSteppedChoice(scr, STATE.gp05, DATA.gp05, 'O4', 'fb_gp05a_ok', 'fb_gp05a_h1', (cur) => {
          const p = DATA.passage.paragraphs[cur.spotlightPara - 1];
          return `<div class="q-context">"${esc(p.sentences[cur.spotlightSent])}" (¶${cur.spotlightPara})</div>`;
        });
        break;
      case 'context_vocab':
        view = renderSteppedChoice(scr, STATE.gp06, DATA.gp06, 'O3', 'fb_gp06_ok', 'fb_gp06_h', (cur) =>
          `<div class="q-context">${highlightTarget(cur.quote, cur.targetWord)}</div>`
        );
        break;
      case 'collocations':
        view = renderSteppedChoice(scr, STATE.gp07, DATA.gp07.slots, 'O3', 'fb_gp07_ok', 'fb_gp07_h', () => `
          <div class="wf-strip">
            <span class="wf-pill">proud to + verb</span>
            <span class="wf-pill">proud of + noun</span>
            <span class="wf-pill">take pride in + noun</span>
          </div>
        `);
        break;
      case 'grammar_speak': view = renderS14(scr); break;
      case 'values': view = renderS15(scr); break;
      case 'mastery_check': view = renderS16(scr); break;
      case 'remedial': view = renderS17(scr); break;
      case 'finale': view = renderS18(scr); break;
      default: view = { canNext: true, body: '<p>Screen ready.</p>', bind: () => {} };
    }

    card.innerHTML =
      renderHeader(scr, view.extraBadge, view.overrideCue) +
      `<div class="screen-body" id="screenBody">${view.body}</div>` +
      renderFooter(view.canNext, view.nextLabel);

    if (global.LessonFrame) {
      global.LessonFrame.apply(card, global.LessonFrame.templateFor(scr.type, scr.template));
    }
    if (global.LessonKit) {
      global.LessonKit.placeTaskLine(card);
    }

    // Bind guide replay + attach GuideSpark home
    const activeGuideAudio = view.guideAudio || scr.guideAudio;
    const gBtn = card.querySelector('#guideReplayBtn');
    if (gBtn && activeGuideAudio) {
      if (global.GuideSpark && typeof global.GuideSpark.attachHome === 'function') {
        try { global.GuideSpark.attachHome(gBtn); } catch (e) {}
      }
      gBtn.onclick = () => playClip(activeGuideAudio, { asGuide: true, form: view.guideForm });
    }

    // Bind Back / Continue
    const prevBtn = card.querySelector('#prevBtn');
    if (prevBtn) prevBtn.onclick = () => { if (STATE.cursor > 0) { STATE.cursor -= 1; renderCurrentScreen(); } };
    const nextBtn = card.querySelector('#nextBtn');
    if (nextBtn) nextBtn.onclick = () => { if (STATE.cursor + 1 < STATE.queue.length) { STATE.cursor += 1; renderCurrentScreen(); } };

    // Bind screen-specific interactions
    if (view.bind) view.bind(card);

    // AutoFit body so zero screens scroll inside the 1366x768 canvas
    const bodyEl = card.querySelector('#screenBody');
    if (global.LessonFrame && bodyEl) {
      global.LessonFrame.autoFit(bodyEl, { min: 0.88 });
    }

    // Auto-play guide line once per screen after intro finishes
    if (STATE.introDone && !view.suppressAutoGuide && activeGuideAudio && !STATE.guidedScreens[scr.id]) {
      STATE.guidedScreens[scr.id] = true;
      playClip(activeGuideAudio, { asGuide: true, form: view.guideForm });
    }

    refreshTelemetryDrawer();
  }

  function refreshTelemetryDrawer() {
    const snap = telemetry.getSnapshot();
    const badge = document.getElementById('evtCountBadge');
    if (badge) badge.textContent = String(telemetry.events.length);
    const list = document.getElementById('tdObjectivesList');
    if (list) {
      list.innerHTML = (snap.objectives || []).map((o) =>
        `<div style="margin-bottom:6px;font-size:13px;"><strong>${esc(o.code)}</strong>: ${esc(o.status)} (${o.mastery_pct || 0}%)</div>`
      ).join('');
    }
    const lastEv = document.getElementById('tdLastEventJson');
    if (lastEv) lastEv.textContent = JSON.stringify(telemetry.events[telemetry.events.length - 1] || {}, null, 2);
    const snapEl = document.getElementById('tdSnapshotJson');
    if (snapEl) snapEl.textContent = JSON.stringify(snap, null, 2);
  }

  // ==================== BOOT ====================
  function boot() {
    if (/[?&]teacher=1\b/.test(location.search)) {
      document.body.classList.add('is-teacher');
    }
    if (global.LessonFrame) {
      global.LessonFrame.mount({ stage: document.getElementById('lfStage') });
    }
    const card = document.getElementById('screenCard');
    if (global.LessonKit && card) {
      global.LessonKit.watchTaskLines(card);
    }

    // HUD buttons
    const replayIntroBtn = document.getElementById('replayIntroHudBtn');
    if (replayIntroBtn) {
      replayIntroBtn.onclick = () => {
        const f = document.getElementById('introF');
        if (!f) return;
        STATE.introDone = false;
        f.hidden = false;
        f.classList.remove('fade-out');
        f.src = 'intro/intro.html?mode=auto&t=' + Date.now();
      };
    }

    const soundBtn = document.getElementById('soundToggleBtn');
    if (soundBtn) {
      soundBtn.onclick = () => {
        STATE.soundEnabled = !STATE.soundEnabled;
        if (!STATE.soundEnabled) stopAudio();
        soundBtn.textContent = STATE.soundEnabled ? '🔊 Sound' : '🔇 Muted';
      };
    }

    const telBtn = document.getElementById('telemetryToggleBtn');
    const drawer = document.getElementById('telemetryDrawer');
    const tdClose = document.getElementById('tdCloseBtn');
    if (telBtn && drawer) telBtn.onclick = () => drawer.classList.toggle('is-open');
    if (tdClose && drawer) tdClose.onclick = () => drawer.classList.remove('is-open');

    const tdReset = document.getElementById('tdResetBtn');
    if (tdReset) tdReset.onclick = () => { telemetry.reset(); refreshTelemetryDrawer(); };

    const tdDl = document.getElementById('tdDownloadBtn');
    if (tdDl) {
      tdDl.onclick = () => {
        const blob = new Blob([JSON.stringify(telemetry.getSnapshot(), null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'eg10-u1-l1-telemetry.json';
        a.click();
      };
    }

    renderCurrentScreen();
  }

  // Mandatory repo test hook for gate_audit.py, type_audit.py, spark_audit.py
  if (/[?&]test=1\b/.test(location.search)) global.__T = { STATE, DATA, renderCurrentScreen };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
