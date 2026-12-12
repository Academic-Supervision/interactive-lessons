/**
 * Lesson Player — القدرات العامة · القسم اللفظي · الدرس 527: جملة الربط
 * Implements PEDAGOGY.md A3–A9 + ARCHITECTURE.md §4.4–4.14:
 * - 16:9 Lesson Frame, strict RTL, zero scrolling
 * - GuideSpark v2.0 (Noro) attached to #guideReplayBtn on every screen
 * - LessonKit.order (anti-streak), LessonKit.placeTaskLine, LessonKit.slotsHtml
 * - SCORM 1.2 bridge v2 (4 contact points only; SCORM.report once on finale)
 * - Mastery Check (all 20 exact questions, 1 attempt, no hints, 60% pass) -> Remedial -> Recheck -> Finale
 * - Teacher Drawer (?teacher=1) & Test Hook (?test=1 -> window.__T)
 */
(function (global) {
  'use strict';

  const DATA = global.LESSON_DATA;
  const telemetry = new global.AjyalTelemetry(DATA.meta, DATA.objectives);

  // Studio clips pending recording (ARCHITECTURE §4.7: silent gracefully until MP3s exist in res/audio/)
  const STUDIO_AUDIO_IDS = [];
  const PENDING_STUDIO_AUDIO = [
    'guide_scr_hook_intro',
    'guide_scr_discover_direction',
    'guide_scr_discover_narrowing',
    'guide_scr_common_bridges',
    'guide_scr_errors_clinic',
    'guide_scr_prac_1',
    'guide_scr_prac_2',
    'guide_scr_prac_3',
    'guide_scr_hots_distractors',
    'guide_scr_values_recall',
    'guide_scr_mastery_intro',
    'guide_scr_mastery_test',
    'guide_scr_mastery_gate',
    'guide_scr_mastery_remedial',
    'guide_scr_mastery_recheck',
    'guide_scr_finale_pass',
    'guide_scr_finale_support',
    'praise_spot_on',
    'try_again_clue'
  ];

  const STATE = {
    queue: DATA.screenOrder.slice(),
    cursor: 0,
    soundOn: true,
    audioUnlocked: false,
    activeAudio: null,
    // Per-screen interaction state
    hookOpened: {},
    dirTested: {},
    narrowStep: 'broad', // 'broad' | 'narrow'
    bridgesOpened: {},
    errorsSeen: {},
    activeErrorId: 'err_1',
    practiceState: {}, // { scrId: { attempts, solved, lastHint, lastPickedId } }
    hotsSelectedLeft: null,
    hotsMatched: {}, // { dist_id: true }
    commitmentPicked: null,
    // Mastery Check (20 questions)
    masteryIndex: 0,
    masteryAnswers: {}, // { qId: { pickedId, isCorrect, misconception, objectiveId } }
    masteryTimerSec: DATA.meta.examMinutes * 60,
    masteryTimerHandle: null,
    masteryEvaluated: false,
    initialScore: 0,
    missedIds: [],
    remedialIndex: 0,
    recheckIndex: 0,
    recheckAnswers: {},
    finalStatus: null, // 'mastered_first_try' | 'mastered_after_remedial' | 'not_mastered'
    showReviewInFinale: false,
    scormReported: false
  };

  // DOM references
  const $ = (id) => document.getElementById(id);
  const introF = $('introF');
  const screenCard = $('screenCard');
  const stageBadge = $('stageBadge');
  const headMeta = $('headMeta');
  const screenTitle = $('screenTitle');
  const taskLine = $('taskLine');
  const screenBody = $('screenBody');
  const slideNoEl = $('slideNo');
  const studentGreetingEl = $('studentGreeting');
  const prevBtn = $('prevBtn');
  const nextBtn = $('nextBtn');
  const soundBtn = $('soundBtn');
  const fsBtn = $('fsBtn');
  const replayIntroBtn = $('replayIntroBtn');
  const teacherBtn = $('teacherBtn');
  const teacherDrawer = $('teacherDrawer');
  const teacherDrawerBody = $('teacherDrawerBody');
  const closeTeacherBtn = $('closeTeacherBtn');

  // Synthesized soft UI sound effects (no files, no buzzers, respects soundOn)
  let audioCtx = null;
  function unlockAudio() {
    STATE.audioUnlocked = true;
    try {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (AC && !audioCtx) audioCtx = new AC();
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    } catch (e) {}
  }
  global.__ajyalUnlockAudio = unlockAudio;

  function playSfx(kind) {
    if (!STATE.soundOn || !audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      if (kind === 'ok') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(760, now + 0.14);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.23);
      } else if (kind === 'tap') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(420, now);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.09);
      } else if (kind === 'nudge') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.linearRampToValueAtTime(280, now + 0.14);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.19);
      }
    } catch (e) {}
  }

  function stopAllAudio() {
    if (STATE.activeAudio) {
      try { STATE.activeAudio.pause(); STATE.activeAudio.currentTime = 0; } catch (e) {}
      STATE.activeAudio = null;
    }
    if (global.GuideSpark) global.GuideSpark.cancel();
  }

  function playGuideClip(clipId, form) {
    stopAllAudio();
    if (!STATE.soundOn || !clipId) return;
    if (!STUDIO_AUDIO_IDS.includes(clipId)) {
      // Pending studio audio: give subtle GuideSpark reaction without 404 request
      if (global.GuideSpark && form && form !== 'speaking') {
        global.GuideSpark.react(form, 1200);
      }
      return;
    }
    try {
      const a = new Audio('audio/' + clipId + '.mp3');
      STATE.activeAudio = a;
      if (global.GuideSpark) global.GuideSpark.say({ form: form || 'speaking', audio: a, clipId });
      a.addEventListener('ended', () => {
        if (STATE.activeAudio === a) STATE.activeAudio = null;
        if (global.GuideSpark) global.GuideSpark.done();
      });
      a.addEventListener('error', () => {
        if (STATE.activeAudio === a) STATE.activeAudio = null;
        if (global.GuideSpark) global.GuideSpark.cancel();
      });
      a.play().catch(() => {
        if (global.GuideSpark) global.GuideSpark.cancel();
      });
    } catch (e) {}
  }

  function toArabicDigits(n) {
    return String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
  }

  function formatTimer(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return toArabicDigits(m) + ':' + toArabicDigits(s < 10 ? '0' + s : s);
  }

  function getScreen(id) {
    return DATA.screens.find((s) => s.id === id);
  }

  function currentScreen() {
    return getScreen(STATE.queue[STATE.cursor]);
  }

  function stopMasteryTimer() {
    if (STATE.masteryTimerHandle) {
      clearInterval(STATE.masteryTimerHandle);
      STATE.masteryTimerHandle = null;
    }
  }

  function startMasteryTimer() {
    stopMasteryTimer();
    STATE.masteryTimerHandle = setInterval(() => {
      if (STATE.masteryTimerSec > 0) {
        STATE.masteryTimerSec -= 1;
        const el = $('masteryTimer');
        if (el) el.textContent = 'الزمن المتبقي: ' + formatTimer(STATE.masteryTimerSec);
      } else {
        stopMasteryTimer();
      }
    }, 1000);
  }

  function updateMissionMap(phase) {
    const order = ['discover', 'practice', 'hots', 'mastery'];
    const idx = order.indexOf(phase);
    document.querySelectorAll('#missionMap .mmap-stop').forEach((el) => {
      const pIdx = order.indexOf(el.dataset.phase);
      el.classList.toggle('is-active', pIdx === idx);
      el.classList.toggle('is-done', pIdx < idx);
    });
  }

  function setPathTheme(pathType) {
    document.body.classList.remove('theme-core', 'theme-remedial', 'theme-challenge', 'theme-mastery');
    document.body.classList.add('theme-' + (pathType || 'core'));
  }

  function saveMissionCheckpoint(screenId) {
    if (!global.SCORM || (global.SCORM.done && global.SCORM.done())) return;
    const payload = {
      at: screenId,
      scores: telemetry.itemScores(),
      commitment: STATE.commitmentPicked || ''
    };
    const ok = global.SCORM.saveProgress(payload, screenId);
    if (!ok) {
      // Fallback to compact payload if > 4096 chars
      global.SCORM.saveProgress({ at: screenId }, screenId);
    }
  }

  function goToScreenId(id) {
    const idx = STATE.queue.indexOf(id);
    if (idx >= 0) {
      STATE.cursor = idx;
      renderCurrentScreen();
    }
  }

  function canAdvance(scr) {
    switch (scr.type) {
      case 'hook_cards':
        return Object.keys(STATE.hookOpened).length >= 3;
      case 'worked_direction':
        return Object.keys(STATE.dirTested).length >= 2 && Boolean(STATE.dirTested['dir_2']);
      case 'worked_narrowing':
        return STATE.narrowStep === 'narrow';
      case 'bridge_explorer':
        return Object.keys(STATE.bridgesOpened).length >= 3;
      case 'errors_clinic':
        return Object.keys(STATE.errorsSeen).length >= 3;
      case 'practice_mcq':
        return Boolean(STATE.practiceState[scr.id] && STATE.practiceState[scr.id].solved);
      case 'distractor_match':
        return Object.keys(STATE.hotsMatched).length === scr.pairs.length;
      case 'values_recall':
        return Boolean(STATE.commitmentPicked);
      case 'mastery_intro':
        return true;
      case 'mastery_runner':
        return Object.keys(STATE.masteryAnswers).length === DATA.masteryQuestions.length;
      case 'mastery_gate':
        return false; // Gate button drives branching
      case 'mastery_remedial':
        return true;
      case 'mastery_recheck':
        return STATE.missedIds.every((id) => Boolean(STATE.recheckAnswers[id]));
      case 'finale':
        return false;
      default:
        return true;
    }
  }

  function updateNavButtons(scr) {
    const hidePrev =
      STATE.cursor === 0 ||
      scr.type === 'mastery_runner' ||
      scr.type === 'mastery_gate' ||
      scr.type === 'mastery_recheck' ||
      scr.type === 'finale';
    prevBtn.hidden = hidePrev;

    if (scr.type === 'mastery_intro') {
      nextBtn.hidden = false;
      nextBtn.disabled = false;
      nextBtn.textContent = 'ابدأ فحص الإتقان';
    } else if (scr.type === 'mastery_gate' || scr.type === 'finale') {
      nextBtn.hidden = true;
    } else if (scr.type === 'mastery_remedial') {
      nextBtn.hidden = false;
      nextBtn.disabled = false;
      nextBtn.textContent = 'ابدأ إعادة التحقق';
    } else if (scr.type === 'mastery_runner' || scr.type === 'mastery_recheck') {
      nextBtn.hidden = false;
      nextBtn.disabled = !canAdvance(scr);
      nextBtn.textContent = scr.type === 'mastery_runner' ? 'إنهاء الفحص' : 'اعتماد النتيجة';
    } else {
      nextBtn.hidden = false;
      nextBtn.disabled = !canAdvance(scr);
      nextBtn.textContent = 'التالي';
    }
  }

  function animateScreenEntrance() {
    const reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!global.gsap || reduced) return;
    global.gsap.fromTo(
      screenBody,
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.26, ease: 'power2.out' }
    );
  }

  // ---------- Renderers ----------

  function renderHookCards(scr) {
    const openedCount = Object.keys(STATE.hookOpened).length;
    headMeta.innerHTML = global.LessonKit.slotsHtml(openedCount, scr.cards.length, 'تقدم البطاقات');

    screenBody.innerHTML = `
      <div class="lead-banner">${scr.lead}</div>
      <div class="hook-grid">
        ${scr.cards
          .map((c) => {
            const open = Boolean(STATE.hookOpened[c.id]);
            return `
              <button type="button" class="reveal-card ${open ? 'is-open' : ''}" data-card="${c.id}">
                <span class="reveal-tag">${c.tag}</span>
                <div class="reveal-heading">${c.heading}</div>
                ${
                  open
                    ? `<div class="reveal-body">${c.body}</div>`
                    : `<div class="reveal-cta">اضغط للكشف ←</div>`
                }
              </button>
            `;
          })
          .join('')}
      </div>
      <div class="one-line-strip">
        <span class="one-line-label">الفكرة في سطر</span>
        <span>${scr.oneLineIdea}</span>
      </div>
    `;

    screenBody.querySelectorAll('[data-card]').forEach((btn) => {
      btn.addEventListener('click', () => {
        STATE.hookOpened[btn.dataset.card] = true;
        playSfx('tap');
        if (global.GuideSpark && Object.keys(STATE.hookOpened).length === 3) {
          global.GuideSpark.react('praise', 1200);
        }
        renderCurrentScreen(true);
      });
    });
  }

  function renderWorkedDirection(scr) {
    const testedCount = Object.keys(STATE.dirTested).length;
    headMeta.innerHTML = global.LessonKit.slotsHtml(testedCount, scr.options.length, 'تجربة الخيارات');

    const lastId = Object.keys(STATE.dirTested).slice(-1)[0];
    const lastOpt = scr.options.find((o) => o.id === lastId);

    screenBody.innerHTML = `
      <div class="analogy-hero">
        <div class="stem-pair">${scr.wordA}<span class="stem-sep">:</span>${scr.wordB}</div>
        <div class="bridge-pill">جملة الربط: ${scr.bridgeSentence}</div>
      </div>
      <div class="options-grid">
        ${scr.options
          .map((opt) => {
            const tested = Boolean(STATE.dirTested[opt.id]);
            const cls = tested ? (opt.verdict === 'accept' ? 'is-correct' : 'is-wrong') : '';
            return `
              <button type="button" class="opt-card ${cls}" data-dir-opt="${opt.id}">
                <div class="opt-top">
                  <span class="opt-pair">${opt.text}</span>
                  ${tested ? `<span class="opt-tag">${opt.tag}</span>` : `<span class="opt-tag">جرّب الجملة</span>`}
                </div>
                ${tested ? `<div class="opt-diag">${opt.diagnosis}</div>` : ''}
              </button>
            `;
          })
          .join('')}
      </div>
      <div class="feedback-box ${lastOpt ? (lastOpt.verdict === 'accept' ? 'is-ok' : 'is-hint') : ''}">
        <span>${
          lastOpt
            ? lastOpt.diagnosis
            : 'اضغط على أي خيار لتجربة جملة «الكاتب يصنع الرواية» عليه وملاحظة الاتجاه.'
        }</span>
      </div>
    `;

    screenBody.querySelectorAll('[data-dir-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.dirOpt;
        const opt = scr.options.find((o) => o.id === id);
        STATE.dirTested[id] = true;
        playSfx(opt.verdict === 'accept' ? 'ok' : 'tap');
        if (global.GuideSpark) global.GuideSpark.react(opt.verdict === 'accept' ? 'praise' : 'insight', 1100);
        renderCurrentScreen(true);
      });
    });
  }

  function renderWorkedNarrowing(scr) {
    const isNarrow = STATE.narrowStep === 'narrow';
    headMeta.innerHTML = global.LessonKit.slotsHtml(isNarrow ? 2 : 1, 2, 'خطوات التضييق');

    screenBody.innerHTML = `
      <div class="analogy-hero">
        <div class="stem-pair">${scr.stem}</div>
        <div class="bridge-pill ${isNarrow ? 'is-narrow' : ''}">
          ${isNarrow ? 'بعد التضييق: ' + scr.narrowSentence : 'الجملة الأولى: ' + scr.broadSentence}
        </div>
      </div>
      <div class="options-grid">
        ${scr.options
          .map((opt) => {
            let cls = '';
            let tag = '';
            if (!isNarrow) {
              cls = opt.fitsBroad ? 'is-warn' : 'is-dim';
              tag = opt.fitsBroad ? 'يصلح للجملة الواسعة' : 'لا يصلح';
            } else {
              cls = opt.fitsNarrow ? 'is-correct' : 'is-wrong';
              tag = opt.tagNarrow;
            }
            return `
              <div class="opt-card ${cls}">
                <div class="opt-top">
                  <span class="opt-pair">${opt.text}</span>
                  <span class="opt-tag">${tag}</span>
                </div>
                <div class="opt-diag">${isNarrow ? opt.diagnosis : opt.fitsBroad ? 'انطبقت الجملة العامة على هذا الزوج.' : opt.diagnosis}</div>
              </div>
            `;
          })
          .join('')}
      </div>
      <div class="feedback-box ${isNarrow ? 'is-ok' : 'is-hint'}">
        <span>${isNarrow ? scr.narrowNote : scr.broadNote}</span>
        <button type="button" class="btn btn-primary" id="toggleNarrowBtn">
          ${isNarrow ? 'اعرض الجملة الواسعة مجدداً' : 'ضيّق الجملة بقيد الحماية'}
        </button>
      </div>
    `;

    $('toggleNarrowBtn').addEventListener('click', () => {
      STATE.narrowStep = isNarrow ? 'broad' : 'narrow';
      playSfx(STATE.narrowStep === 'narrow' ? 'ok' : 'tap');
      if (global.GuideSpark && STATE.narrowStep === 'narrow') global.GuideSpark.react('insight', 1300);
      renderCurrentScreen(true);
    });
  }

  function renderBridgeExplorer(scr) {
    const count = Math.min(Object.keys(STATE.bridgesOpened).length, 3);
    headMeta.innerHTML = global.LessonKit.slotsHtml(count, 3, 'تصفح العلاقات');

    screenBody.innerHTML = `
      <div class="bridge-grid">
        ${scr.items
          .map((it, i) => {
            const open = Boolean(STATE.bridgesOpened[i]);
            return `
              <button type="button" class="bridge-tile ${open ? 'is-open' : ''}" data-bridge="${i}">
                <span class="bt-rel">${it.relation}</span>
                <span class="bt-pair">${it.pair}</span>
                <span class="bt-ex">${open ? it.example : 'اضغط لقراءة الجملة'}</span>
              </button>
            `;
          })
          .join('')}
      </div>
      <div class="one-line-strip">
        <span class="one-line-label">تنبيه مهم</span>
        <span>${scr.principle}</span>
      </div>
    `;

    screenBody.querySelectorAll('[data-bridge]').forEach((btn) => {
      btn.addEventListener('click', () => {
        STATE.bridgesOpened[btn.dataset.bridge] = true;
        playSfx('tap');
        renderCurrentScreen(true);
      });
    });
  }

  function renderErrorsClinic(scr) {
    if (!STATE.errorsSeen[STATE.activeErrorId]) STATE.errorsSeen[STATE.activeErrorId] = true;
    const seen = Object.keys(STATE.errorsSeen).length;
    headMeta.innerHTML = global.LessonKit.slotsHtml(seen, scr.errors.length, 'الأخطاء الشائعة');
    const active = scr.errors.find((e) => e.id === STATE.activeErrorId) || scr.errors[0];

    screenBody.innerHTML = `
      <div class="errors-layout">
        <div class="errors-list">
          ${scr.errors
            .map((e) => {
              const isAct = e.id === active.id;
              const isSeen = Boolean(STATE.errorsSeen[e.id]);
              return `<button type="button" class="err-btn ${isAct ? 'is-active' : ''} ${isSeen ? 'is-seen' : ''}" data-err="${e.id}"><span>«${e.myth}»</span></button>`;
            })
            .join('')}
        </div>
        <div class="err-detail">
          <div class="err-myth">الخطأ الشائع: «${active.myth}»</div>
          <div class="err-truth">${active.truth}</div>
        </div>
      </div>
    `;

    screenBody.querySelectorAll('[data-err]').forEach((btn) => {
      btn.addEventListener('click', () => {
        STATE.activeErrorId = btn.dataset.err;
        STATE.errorsSeen[STATE.activeErrorId] = true;
        playSfx('tap');
        renderCurrentScreen(true);
      });
    });
  }

  function renderPracticeMcq(scr) {
    const pState = (STATE.practiceState[scr.id] = STATE.practiceState[scr.id] || {
      attempts: 0,
      solved: false,
      lastHint: '',
      lastPickedId: null
    });
    const ordered = global.LessonKit.order(scr.id, scr.options);
    const pracIds = ['scr_prac_1', 'scr_prac_2', 'scr_prac_3'];
    const doneCount = pracIds.filter((id) => STATE.practiceState[id] && STATE.practiceState[id].solved).length;
    headMeta.innerHTML = global.LessonKit.slotsHtml(doneCount, 3, 'التدريب المتدرج');

    screenBody.innerHTML = `
      <div class="analogy-hero">
        <div class="stem-pair">${scr.stem}</div>
        <div class="bridge-pill">${pState.solved ? 'جملة الربط: ' + scr.solutionBridge : 'صُغ جملة الربط في ذهنك قبل الاختيار'}</div>
      </div>
      <div class="options-grid">
        ${ordered
          .map((opt) => {
            let cls = '';
            let tag = '';
            if (pState.solved && opt.isCorrect) {
              cls = 'is-correct';
              tag = 'إجابة صحيحة';
            } else if (pState.lastPickedId === opt.id && !opt.isCorrect) {
              cls = 'is-wrong';
              tag = 'جرّب خياراً آخر';
            } else if (!pState.solved && pState.attempts >= 2 && opt.isCorrect) {
              // PEDAGOGY A5: highlight correct option after 2 misses
              cls = 'is-warn';
              tag = 'راجع هذا الخيار';
            }
            return `
              <button type="button" class="opt-card ${cls}" data-prac-opt="${opt.id}" ${pState.solved ? 'disabled' : ''}>
                <div class="opt-top">
                  <span class="opt-pair">${opt.text}</span>
                  ${tag ? `<span class="opt-tag">${tag}</span>` : ''}
                </div>
              </button>
            `;
          })
          .join('')}
      </div>
      <div class="feedback-box ${pState.solved ? 'is-ok' : pState.lastHint ? 'is-hint' : ''}">
        <span>${
          pState.solved
            ? scr.options.find((o) => o.isCorrect).feedback
            : pState.lastHint || 'اختر الزوج الذي تملؤه جملة الربط بالاتجاه الصحيح.'
        }</span>
      </div>
    `;

    screenBody.querySelectorAll('[data-prac-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (pState.solved) return;
        const opt = scr.options.find((o) => o.id === btn.dataset.pracOpt);
        pState.attempts += 1;
        pState.lastPickedId = opt.id;
        const isCorrect = Boolean(opt.isCorrect);

        telemetry.track({
          stage_id: scr.stage,
          activity_id: scr.id,
          objective_id: scr.objectiveId,
          action_type: 'attempt_submitted',
          attempt_number: pState.attempts,
          used_hint: pState.attempts > 1,
          is_correct: isCorrect,
          misconception_code: opt.misconception || null
        });

        if (isCorrect) {
          pState.solved = true;
          pState.lastHint = '';
          playSfx('ok');
          if (global.GuideSpark) global.GuideSpark.react('praise', 1400);
        } else {
          pState.lastHint = opt.hint;
          playSfx('nudge');
          if (global.GuideSpark) global.GuideSpark.react('encourage', 1400);
        }
        renderCurrentScreen(true);
      });
    });
  }

  function renderDistractorMatch(scr) {
    const matchedCount = Object.keys(STATE.hotsMatched).length;
    headMeta.innerHTML = global.LessonKit.slotsHtml(matchedCount, scr.pairs.length, 'تشريح المشتتات');

    const methodsOrdered = global.LessonKit.order(
      'hots_methods',
      scr.pairs.map((p) => ({ id: p.id, method: p.method }))
    );

    screenBody.innerHTML = `
      <div class="match-layout">
        <div class="match-col">
          <div class="match-col-title">١ · اختر نوع المشتّت</div>
          ${scr.pairs
            .map((p) => {
              const matched = Boolean(STATE.hotsMatched[p.id]);
              const selected = STATE.hotsSelectedLeft === p.id;
              return `
                <button type="button" class="match-item ${matched ? 'is-matched' : selected ? 'is-selected' : ''}" data-m-left="${p.id}" ${matched ? 'disabled' : ''}>
                  <span class="match-name">${p.name}</span>
                  <span class="match-desc">${p.desc}</span>
                </button>
              `;
            })
            .join('')}
        </div>
        <div class="match-col">
          <div class="match-col-title">٢ · طابقه بطريقة كشفه</div>
          ${methodsOrdered
            .map((m) => {
              const matched = Boolean(STATE.hotsMatched[m.id]);
              return `
                <button type="button" class="match-item ${matched ? 'is-matched' : ''}" data-m-right="${m.id}" ${matched ? 'disabled' : ''}>
                  <span class="match-name">${m.method}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>
      <div class="feedback-box ${matchedCount === scr.pairs.length ? 'is-ok' : ''}" id="hotsFb">
        <span>${
          matchedCount === scr.pairs.length
            ? 'ممتاز: أتقنت تشريح المشتّتات الأربعة وطريقة كشف كل منها.'
            : STATE.hotsSelectedLeft
            ? 'اختر الآن طريقة الكشف المطابقة من العمود المقابل.'
            : 'ابدأ باختيار نوع مشتّت من العمود الأيمن.'
        }</span>
      </div>
    `;

    screenBody.querySelectorAll('[data-m-left]').forEach((btn) => {
      btn.addEventListener('click', () => {
        STATE.hotsSelectedLeft = btn.dataset.mLeft;
        playSfx('tap');
        renderCurrentScreen(true);
      });
    });

    screenBody.querySelectorAll('[data-m-right]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!STATE.hotsSelectedLeft) return;
        const rightId = btn.dataset.mRight;
        const isMatch = STATE.hotsSelectedLeft === rightId;
        telemetry.track({
          stage_id: scr.stage,
          activity_id: 'hots_' + STATE.hotsSelectedLeft,
          objective_id: scr.objectiveId,
          action_type: 'attempt_submitted',
          attempt_number: 1,
          is_correct: isMatch
        });
        if (isMatch) {
          STATE.hotsMatched[rightId] = true;
          STATE.hotsSelectedLeft = null;
          playSfx('ok');
          if (global.GuideSpark) global.GuideSpark.react('praise', 1200);
          renderCurrentScreen(true);
        } else {
          playSfx('nudge');
          if (global.GuideSpark) global.GuideSpark.react('encourage', 1200);
          const fb = $('hotsFb');
          if (fb) {
            fb.className = 'feedback-box is-hint';
            fb.innerHTML = '<span>ليست هذه طريقة الكشف الأدق لهذا المشتّت؛ أعد النظر في وصفه ثم جرّب مطابقة أخرى.</span>';
          }
        }
      });
    });
  }

  function renderValuesRecall(scr) {
    headMeta.innerHTML = global.LessonKit.slotsHtml(STATE.commitmentPicked ? 1 : 0, 1, 'الالتزام بالطريقة');

    screenBody.innerHTML = `
      <div class="values-layout">
        <div class="rules-box">
          <h3>للتذكّر</h3>
          ${scr.rules.map((r) => `<div class="rule-item">${r}</div>`).join('')}
        </div>
        <div class="commit-box">
          <div class="commit-prompt">${scr.commitmentPrompt}</div>
          ${scr.commitments
            .map((c, idx) => {
              const picked = STATE.commitmentPicked === c;
              return `<button type="button" class="commit-opt ${picked ? 'is-picked' : ''}" data-commit="${idx}">${c}</button>`;
            })
            .join('')}
        </div>
      </div>
    `;

    screenBody.querySelectorAll('[data-commit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = scr.commitments[Number(btn.dataset.commit)];
        STATE.commitmentPicked = chosen;
        telemetry.setAffectiveChoice(chosen, scr.objectiveId);
        // Save mission checkpoint (Contact 2 in SCORM bridge)
        saveMissionCheckpoint('scr_mastery_intro');
        playSfx('ok');
        if (global.GuideSpark) global.GuideSpark.react('praise', 1200);
        renderCurrentScreen(true);
      });
    });
  }

  function renderMasteryIntro(scr) {
    headMeta.innerHTML = '';
    screenBody.innerHTML = `
      <div class="lead-banner">
        يتكوّن فحص الإتقان من الأسئلة العشرين المرفقة للدرس ٥٢٧ دون تلميحات وبمحاولة واحدة لكل سؤال.
      </div>
      <div class="specs-grid">
        ${scr.specs
          .map(
            (sp) => `
          <div class="spec-card">
            <span class="spec-label">${sp.label}</span>
            <span class="spec-val">${sp.value}</span>
          </div>`
          )
          .join('')}
      </div>
      <div class="feedback-box">
        <span>لا تُعرض الدرجات أثناء الحل حتى تحافظ على تركيزك الكامل، ويظهر لك التوجيه المناسب بعد إنهاء جميع الأسئلة.</span>
      </div>
    `;
  }

  function renderMasteryRunner() {
    const qs = DATA.masteryQuestions;
    const q = qs[STATE.masteryIndex];
    const answeredCount = Object.keys(STATE.masteryAnswers).length;
    const ans = STATE.masteryAnswers[q.id];
    const ordered = global.LessonKit.order('mast_' + q.id, q.options);

    if (!STATE.masteryTimerHandle && answeredCount < qs.length) startMasteryTimer();

    headMeta.innerHTML = `
      <span class="mastery-slots">${global.LessonKit.slotsHtml(answeredCount, qs.length, 'تقدم فحص الإتقان')}</span>
      <span class="mastery-timer" id="masteryTimer">الزمن المتبقي: ${formatTimer(STATE.masteryTimerSec)}</span>
    `;

    screenBody.innerHTML = `
      <div class="analogy-hero">
        <div class="stem-pair">${q.stem}</div>
        <div class="bridge-pill">السؤال ${toArabicDigits(q.num)} من ${toArabicDigits(qs.length)}</div>
      </div>
      <div class="options-grid">
        ${ordered
          .map((opt) => {
            const picked = ans && ans.pickedId === opt.id;
            return `
              <button type="button" class="opt-card ${picked ? 'is-selected' : ''}" data-mq-opt="${opt.id}" ${ans ? 'disabled' : ''}>
                <div class="opt-top">
                  <span class="opt-pair">${opt.text}</span>
                  ${picked ? `<span class="opt-tag">تم اختيارك</span>` : ''}
                </div>
              </button>
            `;
          })
          .join('')}
      </div>
      <div class="feedback-box">
        <span>${
          ans
            ? STATE.masteryIndex < qs.length - 1
              ? 'تم حفظ إجابتك. انتقل إلى السؤال التالي.'
              : 'أتممت جميع الأسئلة العشرين. اضغط «إنهاء الفحص» للتحقق من النتيجة.'
            : 'محاولة واحدة دون تلميحات — صُغ جملة الربط في ذهنك ثم اختر.'
        }</span>
        ${
          ans && STATE.masteryIndex < qs.length - 1
            ? `<button type="button" class="btn btn-primary" id="nextQBtn">السؤال التالي</button>`
            : ''
        }
      </div>
    `;

    screenBody.querySelectorAll('[data-mq-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (STATE.masteryAnswers[q.id]) return;
        const opt = q.options.find((o) => o.id === btn.dataset.mqOpt);
        STATE.masteryAnswers[q.id] = {
          pickedId: opt.id,
          isCorrect: Boolean(opt.isCorrect),
          misconception: opt.misconception || null,
          objectiveId: q.objectiveId
        };
        telemetry.track({
          stage_id: 'stage_7_mastery',
          activity_id: q.id,
          objective_id: q.objectiveId,
          action_type: 'mastery_item_submitted',
          attempt_number: 1,
          used_hint: false,
          is_correct: Boolean(opt.isCorrect),
          misconception_code: opt.misconception || null
        });
        playSfx('tap');
        if (STATE.masteryIndex < qs.length - 1) {
          STATE.masteryIndex += 1;
        } else {
          stopMasteryTimer();
        }
        renderCurrentScreen(true);
      });
    });

    const nq = $('nextQBtn');
    if (nq) {
      nq.addEventListener('click', () => {
        STATE.masteryIndex += 1;
        renderCurrentScreen(true);
      });
    }
  }

  function evaluateMasteryInitial() {
    const qs = DATA.masteryQuestions;
    let correct = 0;
    const missed = [];
    const missedObjs = new Set();

    qs.forEach((q) => {
      const a = STATE.masteryAnswers[q.id];
      if (a && a.isCorrect) {
        correct += 1;
      } else {
        missed.push(q.id);
        missedObjs.add(q.objectiveId);
      }
    });

    STATE.initialScore = correct;
    STATE.missedIds = missed;
    STATE.masteryEvaluated = true;

    const pct = Math.round((correct / qs.length) * 100);
    if (pct >= DATA.meta.passThresholdPct) {
      STATE.finalStatus = 'mastered_first_try';
      telemetry.setFinalMasteryResult({
        status: 'mastered_first_try',
        initial_score: correct,
        initial_total: qs.length,
        pass_threshold_pct: DATA.meta.passThresholdPct,
        remedial_completed: false,
        recheck_passed: null,
        missed_objectives: Array.from(missedObjs)
      });
      goToScreenId('scr_finale');
    } else {
      telemetry.recordAdaptiveTrigger('mastery_remedial_loop', {
        initial_score: correct,
        initial_total: qs.length,
        missed_count: missed.length
      });
      STATE.remedialIndex = 0;
      goToScreenId('scr_mastery_remedial');
    }
  }

  function renderMasteryGate() {
    headMeta.innerHTML = '';
    screenBody.innerHTML = `
      <div class="center-panel">
        <h2>أتممت أسئلة فحص الإتقان</h2>
        <p>اضغط على الزر أدناه للتحقق من إجاباتك وتحديد الخطوة المناسبة لك.</p>
        <button type="button" class="btn btn-primary" id="verifyMasteryBtn">تحقّق من الإتقان</button>
      </div>
    `;
    $('verifyMasteryBtn').addEventListener('click', () => {
      playSfx('ok');
      evaluateMasteryInitial();
    });
  }

  function renderMasteryRemedial() {
    const missedQs = STATE.missedIds.map((id) => DATA.masteryQuestions.find((q) => q.id === id)).filter(Boolean);
    if (!missedQs.length) {
      goToScreenId('scr_finale');
      return;
    }
    const idx = Math.min(STATE.remedialIndex, missedQs.length - 1);
    const q = missedQs[idx];
    const rightOpt = q.options.find((o) => o.isCorrect);

    headMeta.innerHTML = global.LessonKit.slotsHtml(idx + 1, missedQs.length, 'المراجعة العلاجية');

    screenBody.innerHTML = `
      <div class="remedial-wrap">
        <div class="lead-banner">
          تذكّر القاعدتين: ابدأ بالكلمة الأولى في جملة الربط، وإذا صلح خياران أضِف قيداً يضيّق الجملة.
        </div>
        <div class="remedial-card">
          <div class="remedial-stem">السؤال ${toArabicDigits(q.num)}: ${q.stem}</div>
          <div class="remedial-ans">الجواب المطابق: ${rightOpt.text}</div>
          <div class="remedial-exp">${q.explanation}</div>
        </div>
        <div class="remedial-pager">
          <button type="button" class="btn btn-ghost" id="remPrevBtn" ${idx === 0 ? 'disabled' : ''}>السؤال السابق</button>
          <span>مراجعة ${toArabicDigits(idx + 1)} من ${toArabicDigits(missedQs.length)}</span>
          <button type="button" class="btn btn-ghost" id="remNextBtn" ${idx === missedQs.length - 1 ? 'disabled' : ''}>السؤال التالي</button>
        </div>
      </div>
    `;

    $('remPrevBtn').addEventListener('click', () => {
      STATE.remedialIndex = Math.max(0, STATE.remedialIndex - 1);
      renderCurrentScreen(true);
    });
    $('remNextBtn').addEventListener('click', () => {
      STATE.remedialIndex = Math.min(missedQs.length - 1, STATE.remedialIndex + 1);
      renderCurrentScreen(true);
    });
  }

  function renderMasteryRecheck() {
    const missedQs = STATE.missedIds.map((id) => DATA.masteryQuestions.find((q) => q.id === id)).filter(Boolean);
    if (!missedQs.length) {
      goToScreenId('scr_finale');
      return;
    }
    const q = missedQs[Math.min(STATE.recheckIndex, missedQs.length - 1)];
    const doneCount = missedQs.filter((x) => Boolean(STATE.recheckAnswers[x.id])).length;
    const ans = STATE.recheckAnswers[q.id];
    const ordered = global.LessonKit.order('recheck_' + q.id, q.options);

    headMeta.innerHTML = global.LessonKit.slotsHtml(doneCount, missedQs.length, 'إعادة التحقق');

    screenBody.innerHTML = `
      <div class="analogy-hero">
        <div class="stem-pair">${q.stem}</div>
        <div class="bridge-pill">إعادة التحقق · سؤال ${toArabicDigits(STATE.recheckIndex + 1)} من ${toArabicDigits(missedQs.length)}</div>
      </div>
      <div class="options-grid">
        ${ordered
          .map((opt) => {
            const picked = ans && ans.pickedId === opt.id;
            return `
              <button type="button" class="opt-card ${picked ? 'is-selected' : ''}" data-rq-opt="${opt.id}" ${ans ? 'disabled' : ''}>
                <div class="opt-top">
                  <span class="opt-pair">${opt.text}</span>
                  ${picked ? `<span class="opt-tag">تم اختيارك</span>` : ''}
                </div>
              </button>
            `;
          })
          .join('')}
      </div>
      <div class="feedback-box">
        <span>${
          ans
            ? STATE.recheckIndex < missedQs.length - 1
              ? 'تم حفظ إجابتك.'
              : 'أتممت إعادة التحقق. اضغط «اعتماد النتيجة» للانتقال للختام.'
            : 'طبّق جملة الربط الدقيقة واختر الزوج المطابق دون تلميحات.'
        }</span>
      </div>
    `;

    screenBody.querySelectorAll('[data-rq-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (STATE.recheckAnswers[q.id]) return;
        const opt = q.options.find((o) => o.id === btn.dataset.rqOpt);
        STATE.recheckAnswers[q.id] = {
          pickedId: opt.id,
          isCorrect: Boolean(opt.isCorrect),
          objectiveId: q.objectiveId
        };
        telemetry.track({
          stage_id: 'stage_7_mastery',
          activity_id: 'recheck_' + q.id,
          objective_id: q.objectiveId,
          action_type: 'mastery_item_submitted',
          attempt_number: 2,
          used_hint: false,
          is_correct: Boolean(opt.isCorrect),
          misconception_code: opt.misconception || null
        });
        playSfx('tap');
        if (STATE.recheckIndex < missedQs.length - 1) {
          STATE.recheckIndex += 1;
        }
        renderCurrentScreen(true);
      });
    });
  }

  function finalizeRecheckAndGoFinale() {
    const qs = DATA.masteryQuestions;
    const recovered = STATE.missedIds.filter((id) => STATE.recheckAnswers[id] && STATE.recheckAnswers[id].isCorrect).length;
    const combined = STATE.initialScore + recovered;
    const combinedPct = Math.round((combined / qs.length) * 100);
    const passed = combinedPct >= DATA.meta.passThresholdPct;

    STATE.finalStatus = passed ? 'mastered_after_remedial' : 'not_mastered';
    telemetry.setFinalMasteryResult({
      status: STATE.finalStatus,
      initial_score: STATE.initialScore,
      initial_total: qs.length,
      pass_threshold_pct: DATA.meta.passThresholdPct,
      remedial_completed: true,
      recheck_passed: passed,
      missed_objectives: passed ? [] : ['QD.V.527.O1', 'QD.V.527.O2']
    });
    goToScreenId('scr_finale');
  }

  function sendScormFinalReportOnce() {
    if (STATE.scormReported) return;
    STATE.scormReported = true;
    if (global.SCORM && typeof global.SCORM.report === 'function') {
      global.SCORM.report(global.SCORM.buildReport(telemetry.getSnapshot()));
    }
  }

  function renderFinale() {
    stopMasteryTimer();
    sendScormFinalReportOnce();
    headMeta.innerHTML = '';

    const mastered = STATE.finalStatus === 'mastered_first_try' || STATE.finalStatus === 'mastered_after_remedial';
    if (global.GuideSpark) {
      global.GuideSpark.react(mastered ? 'mastery' : 'encourage', 4000);
    }

    if (STATE.showReviewInFinale) {
      screenBody.innerHTML = `
        <div class="review-list">
          ${DATA.masteryQuestions
            .map((q) => {
              const right = q.options.find((o) => o.isCorrect);
              return `
                <div class="review-item">
                  <strong>${toArabicDigits(q.num)}. ${q.stem} ← ${right.text}</strong>
                  <div>${q.explanation}</div>
                </div>
              `;
            })
            .join('')}
        </div>
        <div class="remedial-pager">
          <button type="button" class="btn btn-ghost" id="backFinaleBtn">العودة لشاشة الختام</button>
        </div>
      `;
      $('backFinaleBtn').addEventListener('click', () => {
        STATE.showReviewInFinale = false;
        renderCurrentScreen(true);
      });
      return;
    }

    const starSvg = `<svg class="star-svg" viewBox="0 0 24 24" fill="#f1c40f" stroke="#b78a00" stroke-width="1.4" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;

    screenBody.innerHTML = `
      <div class="center-panel">
        ${mastered ? `<div class="stars-row" aria-label="إتقان الدرس">${starSvg}${starSvg}${starSvg}</div>` : ''}
        <h2>${mastered ? 'أحسنت! أتقنت مهارة جملة الربط' : 'جهد طيّب! أنت على الطريق الصحيح'}</h2>
        <p>${
          mastered
            ? 'طبّقت جملة الربط بالاتجاه الصحيح وضيّقتها عند تشابه الخيارات. حافظ على هذه العادة في كل سؤال تناظر لفظي.'
            : 'أنهيت الدرس والمراجعة العلاجية بنجاح. راجع شرح الأسئلة أدناه ثم أعد التدريب مع معلمك لتثبيت مهارة التضييق والاتجاه.'
        }</p>
        <div class="footer-actions">
          <button type="button" class="btn btn-primary" id="openReviewBtn">مراجعة شرح الأسئلة العشرين</button>
          <button type="button" class="btn btn-ghost" id="restartLessonBtn">إعادة الدرس</button>
        </div>
      </div>
    `;

    $('openReviewBtn').addEventListener('click', () => {
      STATE.showReviewInFinale = true;
      renderCurrentScreen(true);
    });
    $('restartLessonBtn').addEventListener('click', () => {
      global.location.reload();
    });
  }

  // ---------- Main Render Loop ----------
  function renderCurrentScreen(skipAudio) {
    const scr = currentScreen();
    if (!scr) return;

    screenCard.dataset.screenId = scr.id;
    setPathTheme(scr.pathType);
    updateMissionMap(scr.phase);

    stageBadge.textContent = scr.badge;
    screenTitle.textContent = scr.title;
    taskLine.textContent = scr.cue || '';
    taskLine.hidden = !scr.cue;
    slideNoEl.textContent = toArabicDigits(scr.slideNo);

    // Mount official GuideSpark v2.0 (Noro) in #guideReplayBtn
    const guideBtn = $('guideReplayBtn');
    if (global.GuideSpark && guideBtn) {
      global.GuideSpark.attachHome(guideBtn);
    }

    switch (scr.type) {
      case 'hook_cards': renderHookCards(scr); break;
      case 'worked_direction': renderWorkedDirection(scr); break;
      case 'worked_narrowing': renderWorkedNarrowing(scr); break;
      case 'bridge_explorer': renderBridgeExplorer(scr); break;
      case 'errors_clinic': renderErrorsClinic(scr); break;
      case 'practice_mcq': renderPracticeMcq(scr); break;
      case 'distractor_match': renderDistractorMatch(scr); break;
      case 'values_recall': renderValuesRecall(scr); break;
      case 'mastery_intro': renderMasteryIntro(scr); break;
      case 'mastery_runner': renderMasteryRunner(scr); break;
      case 'mastery_gate': renderMasteryGate(scr); break;
      case 'mastery_remedial': renderMasteryRemedial(scr); break;
      case 'mastery_recheck': renderMasteryRecheck(scr); break;
      case 'finale': renderFinale(scr); break;
    }

    if (global.LessonKit) global.LessonKit.placeTaskLine(screenCard);
    updateNavButtons(scr);
    if (!skipAudio) {
      animateScreenEntrance();
      playGuideClip(scr.guideAudio, scr.guideForm);
    }
    renderTeacherDrawer();
  }

  // ---------- Teacher Drawer (?teacher=1) ----------
  function renderTeacherDrawer() {
    if (teacherDrawer.hidden) return;
    const snap = telemetry.getSnapshot();
    const fm = snap.final_mastery_report;
    const bandLabel = (obj) => {
      if (obj.type === 'affective') {
        return obj.status === 'internalized'
          ? '<span class="band-pill band-green">أُنجِز</span>'
          : '<span class="band-pill band-grey">لم يُحاوَل</span>';
      }
      if (!obj.items_completed) return '<span class="band-pill band-grey">لم يُحاوَل</span>';
      if (obj.mastery_pct >= 85) return `<span class="band-pill band-green">متحقّق (${obj.mastery_pct}%)</span>`;
      if (obj.mastery_pct >= 45) return `<span class="band-pill band-amber">قيد التطوّر (${obj.mastery_pct}%)</span>`;
      return `<span class="band-pill band-red">يحتاج إلى دعم (${obj.mastery_pct}%)</span>`;
    };

    const sortedObjs = snap.objectives.slice().sort((a, b) => {
      const aGreen = (a.type === 'affective' && a.status === 'internalized') || a.mastery_pct >= 85;
      const bGreen = (b.type === 'affective' && b.status === 'internalized') || b.mastery_pct >= 85;
      return Number(aGreen) - Number(bGreen);
    });

    teacherDrawerBody.innerHTML = `
      <div class="td-card">
        <strong>حالة الإتقان النهائي:</strong>
        <div>${fm ? `${fm.status} — المحاولة الأولى: ${fm.initial_score} / ${fm.initial_total}` : 'لم يُستكمل فحص الإتقان بعد'}</div>
      </div>
      <div class="td-card">
        <strong>الأهداف التعليمية (تظهر الأهداف غير المتحققة أولاً):</strong>
        ${sortedObjs
          .map(
            (o) => `
          <div style="margin-top:8px;padding-top:8px;border-top:1px solid #e5ebf5;">
            <div><strong>${o.code}</strong> · ${o.title}</div>
            <div style="margin-top:4px;">${bandLabel(o)}</div>
          </div>`
          )
          .join('')}
      </div>
      <div class="td-card">
        <strong>الأخطاء والمشتّتات المرصودة:</strong>
        <div>${
          Object.keys(snap.misconceptions).length
            ? Object.entries(snap.misconceptions)
                .map(([k, v]) => `${k}: ${v}`)
                .join(' · ')
            : 'لا توجد أخطاء مرصودة حتى الآن'
        }</div>
      </div>
    `;
  }

  // ---------- Event Wiring ----------
  prevBtn.addEventListener('click', () => {
    if (STATE.cursor > 0) {
      stopAllAudio();
      STATE.cursor -= 1;
      renderCurrentScreen();
    }
  });

  nextBtn.addEventListener('click', () => {
    const scr = currentScreen();
    if (!canAdvance(scr)) return;
    stopAllAudio();
    if (scr.type === 'mastery_recheck') {
      finalizeRecheckAndGoFinale();
      return;
    }
    if (STATE.cursor < STATE.queue.length - 1) {
      STATE.cursor += 1;
      renderCurrentScreen();
    }
  });

  $('guideReplayBtn').addEventListener('click', () => {
    unlockAudio();
    const scr = currentScreen();
    if (scr) playGuideClip(scr.guideAudio, scr.guideForm);
  });

  soundBtn.addEventListener('click', () => {
    STATE.soundOn = !STATE.soundOn;
    soundBtn.setAttribute('aria-pressed', String(STATE.soundOn));
    soundBtn.textContent = STATE.soundOn ? 'الصوت: يعمل' : 'الصوت: صامت';
    if (!STATE.soundOn) stopAllAudio();
  });

  fsBtn.addEventListener('click', () => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    } catch (e) {}
  });

  replayIntroBtn.addEventListener('click', () => {
    stopAllAudio();
    introF.classList.remove('hidden-intro');
    introF.hidden = false;
    try { introF.contentWindow.postMessage({ ajyalIntroCmd: 'replay' }, '*'); } catch (e) {}
  });

  // Intro iframe message bridge
  global.addEventListener('message', (ev) => {
    if (!ev || !ev.data) return;
    if (ev.data.ajyalIntro === 'start') {
      unlockAudio();
      introF.classList.add('hidden-intro');
      setTimeout(() => { introF.hidden = true; }, 340);
      renderCurrentScreen();
    }
  });

  // Unlock audio on first pointer interaction
  document.addEventListener('pointerdown', unlockAudio, { once: true });

  // Teacher mode (?teacher=1)
  const params = new URLSearchParams(global.location.search);
  if (params.get('teacher') === '1') {
    teacherBtn.hidden = false;
    teacherBtn.addEventListener('click', () => {
      teacherDrawer.hidden = !teacherDrawer.hidden;
      renderTeacherDrawer();
    });
    closeTeacherBtn.addEventListener('click', () => {
      teacherDrawer.hidden = true;
    });
  }

  // Student name from SCORM (fallback if standalone)
  const scormName = global.SCORM && global.SCORM.name ? global.SCORM.name() : '';
  if (scormName) {
    studentGreetingEl.textContent = 'مرحباً، ' + scormName;
  }

  // Resume saved checkpoint if SCORM suspend_data exists and lesson is not already done
  if (global.SCORM && global.SCORM.active && global.SCORM.active() && !global.SCORM.done()) {
    try {
      const saved = global.SCORM.loadProgress();
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.scores) telemetry.restoreItemScores(parsed.scores);
        if (parsed.commitment) STATE.commitmentPicked = parsed.commitment;
        if (parsed.at && STATE.queue.includes(parsed.at)) {
          STATE.cursor = STATE.queue.indexOf(parsed.at);
        }
      }
    } catch (e) {}
  }

  // Watch task lines via LessonKit
  if (global.LessonKit) global.LessonKit.watchTaskLines(screenCard);

  // Initial render behind intro
  renderCurrentScreen(true);

  // Official test hook ONLY behind ?test=1 (ARCHITECTURE §4.13)
  if (/[?&]test=1\b/.test(global.location.search)) {
    global.__T = { STATE, DATA, renderCurrentScreen, telemetry, PENDING_STUDIO_AUDIO };
  }
})(window);
