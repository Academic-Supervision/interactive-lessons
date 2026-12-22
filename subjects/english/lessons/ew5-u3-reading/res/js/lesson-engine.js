/**
 * @version 1.8.0
 * LessonEngine — the shared player shell for every interactive lesson (ARCHITECTURE §4.21).
 * Source of truth: .agents/skills/lab-module-skill/assets/lesson-engine/lesson-engine.js
 * Copied into each lesson's res/js/ by scripts/sync_shared.py — never edit a lesson copy.
 *
 * The engine owns: the screen queue and navigation, the footer and its next cue, the guide voice
 * and studio audio, the core screen types (mcq, concept, check, speak, value, ajyal_reader, mastery_gate, mastery_remedial,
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
 *     E.configure({ words: { continue: 'Next →' } });          // replace any of the engine's own words (WORDS below)
 *   });
 * The engine starts itself once the page's scripts have run (or call LessonEngine.start()).
 *
 * Language: every word the engine shows comes from WORDS in the lesson's language (meta.lang, PEDAGOGY A7);
 * sizes and spacing come from classes in lesson-engine.css (le-*), never from inline styles.
 *
 * Rules kept here for every lesson: no live score during the lesson (PEDAGOGY A6); studio MP3 only,
 * never speechSynthesis (A7); celebration at the finale only; full mastery detail in the drawer and SCORM.
 */
(function (global) {
  'use strict';

  const DATA = global.LESSON_DATA;
  // An explicit screen order (screenOrder in the data) wins; unlisted screens keep their relative order at the end
  if (Array.isArray(DATA.screenOrder)) {
    const ord = DATA.screenOrder;
    const rank = (id) => { const i = ord.indexOf(id); return i < 0 ? 1e6 : i; };
    DATA.screens.sort((a, b) => rank(a.id) - rank(b.id));
  }
  const telemetry = new global.AjyalTelemetry(DATA.meta, DATA.objectives);

  // --- Lesson extension points ---
  const SCREENS = {};            // type -> { render(body, scr), isReady(scr), selfGuided }
  const ICONS = {
    gear: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M4.9 4.9l2.1 2.1m10 10l2.1 2.1M2 12h3m14 0h3M4.9 19.1l2.1-2.1m10-10l2.1-2.1"/></svg>'
  };
  // navigate: before the move · rendered(scr, body): after each render · introDone: after the portal hands over · reset
  const HOOKS = { stopAudio: [], clearVisuals: [], navigate: [], rendered: [], introDone: [], reset: [] };
  const STATE_MAKERS = [];
  const CONFIG = {
    // Clips that wake the Guide Spark (Noro speaks them). Every screen's guideAudio is a guide clip too.
    guideVoice: /_guide$|_intro$|^hook_|^gate_|^recheck_|^finale_/,
    progressLabel: null,         // null: WORDS.progressLabel in the lesson's language
    audioIds: null,              // null: every clip that has timings in js/audio-timings.js (AUDIO_ENV)
    againLabel: null,            // the last screen's footer button (starts the lesson again); null: WORDS.again
    words: null,                 // { key: text } replaces the engine's own words for this lesson (keys in WORDS)
    slideNumbers: false,         // a fixed slide number in the footer (its place in the lesson file), for teachers
    headGap: 8,                  // px between the badge and Noro's home button
    titleEntrance: true,         // a short fade-in of the title on a screen's first visit
    buildReport: null,           // fn(snapshot) -> the final SCORM report; null: the engine builds it from the mastery path
    hasGuideLine: null,          // fn(scr) -> bool; null: the screen has a recorded guideAudio
    triggerGuide: null,          // fn(scr, force) -> plays the screen's guide line; null: the engine plays guideAudio
    cardClass: null,             // fn(scr) -> extra class for the screen card
    introMode: 'simple',         // 'hold': the portal reveals the first picture in place while the rest of the screen waits
    introHandoffMs: 0,           // delay before a screen's own intro handler (E.setIntroDone) runs
    fullscreen: 'exit'           // 'exit': the button only leaves full screen · 'toggle': full screen after Start, with enter / exit
  };
  // --- The engine's own words, one set per lesson language (meta.lang). {name} is filled in by the engine.
  // A lesson replaces any of them with E.configure({ words: {...} }); a screen's own text (scr.text) wins over both.
  const WORDS = {
    en: {
      progressLabel: 'Mission', again: '↺ Explore Again',
      praise: 'Well done!', spotOn: 'Spot on!', greatWork: 'Great work!', thanks: 'Thank you!',
      saved: 'Answer saved. Tap Continue when you are ready.',
      hintLast: 'Check the key clue above before moving on!', hintRetry: 'Look closely at the clues and try again!',
      hearQuestion: '🔊 Hear Question', hearSentence: '🔊 Hear the sentence', listen: '🔊 Listen',
      gateIntro: 'You finished every mastery check! Tap below to check your mission and unlock your next step.',
      gateCheck: 'Check My Mission', passTitle: 'Fantastic Mastery!',
      passBody: 'You showed every skill of today — tap Continue for your celebration!',
      almostTitle: 'Almost there!', almostBody: "Let's review the key ideas together, then try one more check!",
      masteryVerified: 'Mastery Verified!',
      hearGuide: 'Hear the Guide', key: 'Key {n}',
      readyDone: 'Ready! Tap Continue for one more check →',
      ready: 'I Reviewed All {n} Keys — Ready to Check Again!', readyOne: 'I Reviewed the Key — Ready to Check Again!',
      secondCheck: 'Second check',
      recheckPass: 'Well done! Reviewing the keys helped you master every missed skill.',
      recheckNotYet: 'Great effort today! Keep practising with the keys and your Workbook.',
      masteredAfter: 'Mastered After Review!',
      wellDoneName: 'Well Done, {name}!', completed: 'You completed every step of {title}{note}!',
      keepGoingTitle: 'Good work today!', keepGoing: 'You worked hard on {title}{note}. Your teacher will help you practise the parts that need more time.',
      gateFirst: 'Check your mission first.',
      nextPractice: 'Next Practice Mission:', open: 'Open', teacherReport: '📊 Teacher report',
      repFirst: 'Mastered ({s}/{n} first check)', repAfter: 'Mastered After Review (Initial {s}/{n} → Rematch Passed)',
      repNot: 'not_mastered (Initial {s}/{n} • Rematch Unmet)', repVerified: '✓ Verified', repFollowUp: 'Needs Follow-Up',
      stMastered: 'Mastered', stDeveloping: 'With Support', stNeedsSupport: 'Needs Support', stInternalized: 'Reflected ✓', stNotStarted: 'Pending',
      attempts: 'Attempts', hints: 'Hints', flags: 'Flags', noEvents: '// No events recorded yet',
      noRenderer: 'No renderer for screen type {type} ({id}).',
      companion: 'Noro lesson companion', hearNoro: 'Hear Noro again', hearAgain: 'Hear the guide again',
      back: '← Back', continue: 'Continue →', slide: 'Slide {n}',
      welcomeBack: '👋 Welcome back! Your place is saved.', continueM2: '▶ Continue Mission 2', startOver: 'Start from the beginning',
      fsExit: 'Exit full screen', fsEnter: 'Full screen',
      checkBtn: 'Check ✓', checkClear: '↺ Clear', checkPlaceholder: 'Tap the tiles in order…',
      checkTrap: 'One of these tiles does not belong in the sentence.', checkIncomplete: 'The sentence is not finished yet: add the missing words.',
      checkOrder: 'Check the order of the words.', checkTyped: 'Not yet. Read the sentence again.', checkEmpty: 'Type your answer in the box.',
      checkStartsWith: 'It starts with: {x}…', checkModel: 'Here is the sentence: “{full}”', checkTypeLabel: 'Your answer',
      speakTeacher: 'Teacher', speakRecord: 'Record me', speakRecordAgain: 'Record again', speakStop: 'Stop', speakMe: 'Me',
      speakListened: 'Times you listened', speakSentences: 'Sentences', speakNext: 'Next sentence', speakFinish: 'Finish',
      speakSelf: "Did yours sound like the teacher's?", speakYes: 'Yes, it did!', speakAgain: '↺ Try again',
      speakNoMic: 'Say it aloud with the teacher.', speakSaid: 'I said it aloud', speakChecking: 'Checking your sentence…',
      speakPassed: 'Clear! Every key word came through.', speakKeys: 'Nearly. Say the underlined key words clearly.',
      speakNotYet: 'Not yet. Listen once more, then try again.', speakDone: 'Well done! You said every sentence.',
      speakPrivacy: 'Your voice stays on this device. Nothing is saved or sent.',
      consentTitle: 'Turn on the voice checker?', consentBody: 'It listens to your voice on this device only. It downloads once (about {mb} MB) and then works in every lesson.',
      consentNo: 'Not now', consentYes: 'Download',
      videoPlay: '▶ Play', videoPause: '⏸ Pause', videoResume: '▶ Play this part', videoReplay: '↺ Watch the film again',
      videoPart: 'Part {n} of {total}', videoLine: 'How much of the film you watched', videoCheck: 'The film stopped. Answer to keep watching.',
      videoAgain: '↺ Watch this part again', videoKeep: 'Keep watching ▶', videoFinish: 'Finish the film', videoDone: 'You watched the whole film.', videoCaptions: 'English',
      gameFull: '⛶ Full screen', gameDone: '✓ Game finished', gamePraise: 'Game finished!'
    },
    ar: {
      progressLabel: 'المهمّة', again: '↺ ابدأ الدرس من جديد',
      praise: 'أحسنت!', spotOn: 'إجابة صحيحة!', greatWork: 'عمل رائع!', thanks: 'شكرًا لك!',
      saved: 'حُفظت إجابتك. اضغط «التالي» حين تستعدّ.',
      hintLast: 'ارجع إلى المفتاح في الأعلى قبل أن تنتقل.', hintRetry: 'تأمّل القرائن جيّدًا، ثم حاول مرّة أخرى.',
      hearQuestion: '🔊 استمع إلى السؤال', hearSentence: '🔊 استمع إلى الجملة', listen: '🔊 استمع',
      gateIntro: 'أنهيتَ أسئلة التحقّق كلّها! اضغط الزرّ لتتحقّق من إتقانك وتعرف خطوتك التالية.',
      gateCheck: 'تحقّق من إتقاني', passTitle: 'إتقان رائع!',
      passBody: 'أظهرتَ مهارات اليوم كلّها. اضغط «التالي» لتحتفل!',
      almostTitle: 'اقتربت!', almostBody: 'لنراجع الأفكار الأساسية معًا، ثم نتحقّق مرّة أخرى.',
      masteryVerified: 'ثبت إتقانك!',
      hearGuide: 'استمع إلى المرشد', key: 'المفتاح {n}',
      readyDone: 'أحسنت! اضغط «التالي» للتحقّق مرّة أخرى ←',
      ready: 'راجعتُ المفاتيح، وأنا مستعدّ للتحقّق', readyOne: 'راجعتُ المفتاح، وأنا مستعدّ للتحقّق',
      secondCheck: 'التحقّق الثاني',
      recheckPass: 'أحسنت! أعانتك مراجعة المفاتيح على إتقان كلّ ما فاتك.',
      recheckNotYet: 'جهد مشكور اليوم! واصل التدرّب بالمفاتيح وبكتاب النشاط.',
      masteredAfter: 'أتقنتَ بعد المراجعة!',
      wellDoneName: 'أحسنت يا {name}!', completed: 'أتممتَ خطوات {title}{note} كلّها!',
      keepGoingTitle: 'عملٌ طيّب اليوم!', keepGoing: 'اجتهدتَ في {title}{note}، وسيعينك معلّمك على التدرّب على ما يحتاج إلى وقتٍ أطول.',
      gateFirst: 'تحقّق من مهمّتك أوّلاً.',
      nextPractice: 'مهمّة التدريب التالية:', open: 'افتح', teacherReport: '📊 تقرير المعلّم',
      repFirst: 'أتقن ({s}/{n} في التحقّق الأوّل)', repAfter: 'أتقن بعد المراجعة (الأوّل {s}/{n}، ثم نجح في التحقّق الثاني)',
      repNot: 'لم يتقن بعدُ (الأوّل {s}/{n}، ولم ينجح في التحقّق الثاني)', repVerified: '✓ موثَّق', repFollowUp: 'يحتاج إلى متابعة',
      stMastered: 'أتقن', stDeveloping: 'بدعم', stNeedsSupport: 'يحتاج إلى دعم', stInternalized: 'تأمّل ✓', stNotStarted: 'لم يبدأ',
      attempts: 'المحاولات', hints: 'التلميحات', flags: 'أخطاء متكرّرة', noEvents: '// لم يُسجَّل حدث بعد',
      noRenderer: 'لا عارض لنوع الشاشة {type} ({id}).',
      companion: 'نورو رفيق الدرس', hearNoro: 'استمع إلى نورو مرّة أخرى', hearAgain: 'استمع إلى المرشد مرّة أخرى',
      back: '→ السابق', continue: 'التالي ←', slide: 'الشريحة {n}',
      welcomeBack: '👋 مرحبًا بعودتك! حُفظ موضعك.', continueM2: '▶ تابع المهمّة الثانية', startOver: 'ابدأ من البداية',
      fsExit: 'اخرج من ملء الشاشة', fsEnter: 'ملء الشاشة',
      checkBtn: 'تحقّق ✓', checkClear: '↺ امسح', checkPlaceholder: 'اضغط البطاقات بالترتيب…',
      checkTrap: 'في الجملة بطاقة لا مكان لها فيها.', checkIncomplete: 'لم تكتمل الجملة بعد: أضف الكلمات الناقصة.',
      checkOrder: 'راجع ترتيب الكلمات.', checkTyped: 'ليس بعد. اقرأ الجملة مرّة أخرى.', checkEmpty: 'اكتب إجابتك في المربّع.',
      checkStartsWith: 'تبدأ بـ: {x}…', checkModel: 'وهذه هي الجملة: «{full}»', checkTypeLabel: 'إجابتك',
      speakTeacher: 'المعلّم', speakRecord: 'سجّل صوتي', speakRecordAgain: 'سجّل مرّة أخرى', speakStop: 'أوقف', speakMe: 'صوتي',
      speakListened: 'مرّات الاستماع', speakSentences: 'الجمل', speakNext: 'الجملة التالية', speakFinish: 'أنهيت',
      speakSelf: 'هل جاء نطقك قريبًا من نطق المعلّم؟', speakYes: 'نعم، جاء قريبًا', speakAgain: '↺ حاول مرّة أخرى',
      speakNoMic: 'انطق الجملة بصوتٍ مسموع مع المعلّم.', speakSaid: 'نطقتها بصوتٍ مسموع', speakChecking: 'نراجع نطقك…',
      speakPassed: 'واضح! جاءت الكلمات المهمّة كلّها.', speakKeys: 'قاربت. انطق الكلمات التي تحتها خطّ بوضوح.',
      speakNotYet: 'ليس بعد. استمع مرّة أخرى، ثم حاول.', speakDone: 'أحسنت! نطقت الجمل كلّها.',
      speakPrivacy: 'يبقى صوتك على هذا الجهاز، فلا يُحفظ ولا يُرسل.',
      consentTitle: 'أتشغّل مدقّق النطق؟', consentBody: 'يستمع إلى صوتك على هذا الجهاز وحده. يُنزَّل مرّة واحدة (نحو {mb} ميغابايت)، ثم يعمل في كلّ درس.',
      consentNo: 'ليس الآن', consentYes: 'نزّله',
      videoPlay: '▶ شغّل', videoPause: '⏸ أوقف مؤقّتًا', videoResume: '▶ شغّل هذا الجزء', videoReplay: '↺ شاهد الفيلم مرّة أخرى',
      videoPart: 'الجزء {n} من {total}', videoLine: 'ما شاهدته من الفيلم', videoCheck: 'توقّف الفيلم. أجب لتكمل المشاهدة.',
      videoAgain: '↺ شاهد هذا الجزء مرّة أخرى', videoKeep: 'أكمل المشاهدة', videoFinish: 'أنهِ الفيلم', videoDone: 'شاهدت الفيلم كلّه.', videoCaptions: 'العربية',
      gameFull: '⛶ ملء الشاشة', gameDone: '✓ أنهيت اللعبة', gamePraise: 'أنهيت اللعبة!'
    }
  };
  const LANG = (DATA.meta && WORDS[DATA.meta.lang]) ? DATA.meta.lang : 'en';
  // w(key, vars): plain text, for textContent and attributes · wh(key, vars): HTML, the words escaped and vars kept as given
  function w(key, vars) {
    const own = CONFIG.words && CONFIG.words[key];
    const text = own != null ? String(own) : (WORDS[LANG][key] != null ? WORDS[LANG][key] : WORDS.en[key]);
    return text.replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] != null ? String(vars[k]) : m));
  }
  function wh(key, vars) {
    const safe = {};
    Object.keys(vars || {}).forEach((k) => { safe[k] = '\u0000' + k + '\u0000'; });
    let html = esc(w(key, safe));
    Object.keys(vars || {}).forEach((k) => { html = html.split('\u0000' + k + '\u0000').join(String(vars[k])); });
    return html;
  }
  const GUIDE_CLIPS = new Set();
  (DATA.screens || []).concat(Object.values(DATA.adaptiveBoosters || {})).forEach((s) => { if (s && s.guideAudio) GUIDE_CLIPS.add(s.guideAudio); });

  // Mastery path, read from the data: the mastery checks, the gate, and the two dynamic screens after it
  const MASTERY_IDS = (DATA.screens || []).filter((s) => s.isMastery).map((s) => s.id);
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

  // An option shows an icon only when it names one (opt.icon); an unknown name keeps the old gear so it is seen and fixed
  function getSvgIcon(key) {
    if (!key) return '';
    return ICONS[key] || ICONS.gear;
  }
  function optInner(opt) {
    const icon = getSvgIcon(opt.icon || opt.iconKey);
    return `<span class="opt-btn-inner">${icon ? `<span class="opt-svg-icon">${icon}</span>` : ''}<span>${esc(opt.text)}</span></span>`;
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
    if (typeof CONFIG.buildReport === 'function') { global.SCORM.report(CONFIG.buildReport(snap)); return; }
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
    toast.textContent = msg || w('praise');
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 1450);
    if (playGreatSound) {
      // Optionally plays when no specific audio already triggered
    }
  }

  // A7.3 (v1.7.2): once an item is answered, the teacher says the target sentence (`modelAudio`): it plays once
  // by itself, and a button replays it. Nothing shows until the clip is recorded.
  const MODEL_PLAYED = {};
  function addModelAudio(host, clip, key) {
    if (!host || !clip || !AUDIO_IDS.has(clip)) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'audio-btn le-model-audio';
    b.textContent = w('hearSentence');
    b.onclick = () => playStudioAudio(clip, b, { mode: 'user' });
    host.appendChild(b);
    if (!MODEL_PLAYED[key + ':' + clip]) { MODEL_PLAYED[key + ':' + clip] = true; playStudioAudio(clip, b, { mode: 'user' }); }
  }

  function triggerScreenGuide(scr, force = false) {
    if (typeof CONFIG.triggerGuide === 'function') { CONFIG.triggerGuide(scr, force); return; }
    if (!scr || !STATE.introDone || (SCREENS[scr.type] && SCREENS[scr.type].selfGuided)) return;
    if (!force && STATE.guidedScreens[scr.id]) return;
    STATE.guidedScreens[scr.id] = true;
    const btn = document.getElementById('guideReplayBtn');
    let clip = scr.guideAudio;
    // The finale celebrates only mastery: a learner who has not mastered hears a warm, non-celebrating clip
    if (scr.type === 'finale' && MASTERY_TOTAL) {
      const fs = STATE.mastery && STATE.mastery.finalStatus;
      if (fs && fs !== 'mastered_first_try' && fs !== 'mastered_after_remedial') clip = scr.notYetAudio || 'finale_keep_going';
    }
    if (clip && AUDIO_IDS.has(clip)) {
      playStudioAudio(clip, btn, { mode: force ? 'user' : 'auto' });
    }
  }

  function clearAsyncVisuals() {
    machineTimers.forEach((t) => clearTimeout(t));
    machineTimers.length = 0;
    videoStop();
    gameStop();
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
    if (scr.type === 'mcq' || scr.type === 'check' || scr.type === 'concept') return Boolean(STATE.mcq[scr.id] && STATE.mcq[scr.id].locked);
    if (scr.type === 'ajyal_reader') {
      const ar = STATE.ajyalReader[scr.id];
      return Boolean(ar && (scr.readerConfig.sections || []).every((s) => (s.tasks || []).every((t) => ar.solved[t.id])));
    }
    if (scr.type === 'value') return Boolean(STATE.value.choiceId);
    if (scr.type === 'interactive_video') return Boolean(STATE.video && STATE.video[scr.id] && STATE.video[scr.id].ended);
    if (scr.type === 'game_embed') return Boolean(STATE.games && STATE.games[scr.id]);
    if (scr.type === 'speak') return Boolean(STATE.speak && STATE.speak[scr.id] && STATE.speak[scr.id].done);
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
    // passage (v1.8.0): the text the question is about, beside it — { heading, sentences: [string] } — so a
    // reading check is answered from the text, not from memory. It scrolls inside its own panel.
    const pas = scr.passage && Array.isArray(scr.passage.sentences) && scr.passage.sentences.length ? scr.passage : null;
    if (scr.image || pas) {
      const split = document.createElement('div');
      split.className = 'mcq-split' + (pas ? ' has-passage' : '');
      split.innerHTML = `
        ${pas
          ? `<div class="mcq-passage" tabindex="0" role="region" aria-label="${esc(pas.heading || scr.title)}">
               ${pas.heading ? `<p class="mcq-passage-head">${esc(pas.heading)}</p>` : ''}
               <p class="mcq-passage-text">${pas.sentences.map((t) => esc(t)).join(' ')}</p>
             </div>`
          : `<div class="mcq-stage-frame">
               <img src="${esc(scr.image)}" alt="${esc(scr.title)}" class="mcq-stage-img" />
             </div>`}
        <div class="mcq-q-col" id="mcqQCol"></div>
      `;
      body.appendChild(split);
      host = split.querySelector('#mcqQCol');
    }

    const qRow = document.createElement('div');
    qRow.className = 'le-q-row';
    // Until the learner answers, a task pointer shows what to tap next (Noro darts to it and nudges it when idle)
    qRow.innerHTML = `${!st.locked ? modernPointerHtml('mcqTaskHand', 'down', 'guide-hand inline-hand') : ''}<p class="q-prompt-lg le-q-prompt">${esc(scr.prompt)}</p>`;
    if (scr.guideAudio) {
      const hb = document.createElement('button');
      hb.type = 'button';
      hb.className = 'audio-btn';
      hb.textContent = w('hearQuestion');
      hb.onclick = () => playStudioAudio(scr.guideAudio, hb, { mode: 'user' });
      qRow.appendChild(hb);
    }
    host.appendChild(qRow);

    const optCol = document.createElement('div');
    optCol.className = 'options-col le-q-options';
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
      btn.innerHTML = optInner(opt);

      btn.onclick = () => {
        if (st.locked) return;
        st.attempts += 1;
        if (opt.isCorrect) {
          st.solved = true;
          st.locked = true;
          st.kind = 'ok';
          st.fb = isMast ? w('saved') : (opt.feedback || w('spotOn'));
          if (!isMast) {
            showPraise(w('greatWork'), false);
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
              ? w('saved')
              : (opt.hint || w('hintLast'));
          } else {
            st.kind = 'hint';
            st.fb = opt.hint || w('hintRetry');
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
          misconception_code: opt.misconception || opt.misconceptionCode || null,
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
    if (st.locked) addModelAudio(fbHost, scr.modelAudio, scr.id);
  }

  // --- concept: a model sentence in its parts (each part coloured by its role) and one concept-check question
  // (contract core type). Practice: a hint under each wrong card, the right card glows after the second miss, and
  // after the last try the right card shows with its feedback. A part with role 'blank' shows a gap that the right
  // card fills (opt.blankText, else its text).
  function rolePartsHtml(parts) {
    return (parts || []).map((p) => `<span class="le-part le-role-${esc(String(p.role || 'rest').replace(/[^a-z0-9_-]/gi, ''))}">${esc(p.text)}</span>`).join(' ');
  }

  function renderConceptScreen(body, scr) {
    startTimer(scr.id);
    if (!STATE.mcq[scr.id]) STATE.mcq[scr.id] = { attempts: 0, wrongTexts: [], solved: false, locked: false, fb: null, kind: null, lastPick: null };
    const st = STATE.mcq[scr.id];
    const isMast = Boolean(scr.isMastery);
    const maxAttempts = isMast ? 1 : (scr.maxAttempts || 2);
    const right = (scr.options || []).find((o) => o.isCorrect) || {};
    const gap = st.solved ? (right.blankText || right.text) : null;
    const parts = (scr.sentence || []).map((p) => (p.role === 'blank' ? { role: gap ? 'blank-filled' : 'blank', text: gap || '___' } : p));
    const canPlay = scr.sentenceAudio && (st.solved || !(scr.sentence || []).some((p) => p.role === 'blank'));

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-${esc(scr.pathType || 'core')}">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue || '')}</span>
      </div>
      ${scr.title ? `<h2 class="screen-title">${esc(scr.title)}</h2>` : ''}
      <div class="le-concept${scr.image ? ' has-photo' : ''}">
        ${scr.image ? `<figure class="le-concept-photo"><img src="${esc(scr.image)}" alt="${esc(scr.imageAlt || '')}" /></figure>` : ''}
        <div class="le-concept-main">
          <div class="le-concept-strip">
            <p class="le-concept-sentence">${rolePartsHtml(parts)}</p>
            ${canPlay ? `<button type="button" class="audio-btn le-concept-play" id="conceptPlayBtn">${esc(w('listen'))}</button>` : ''}
          </div>
          <h3 class="le-concept-question">${esc(scr.question)}</h3>
          <div class="le-concept-cards" id="conceptCards"></div>
        </div>
      </div>
    `;
    const play = body.querySelector('#conceptPlayBtn');
    if (play) play.onclick = (e) => playStudioAudio(scr.sentenceAudio, e.currentTarget, { mode: 'user' });

    const host = body.querySelector('#conceptCards');
    orderedOptions(scr.id, scr.options, scr).forEach((opt) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'le-concept-card';
      const wasWrong = st.wrongTexts.includes(opt.text);
      const shown = st.locked && opt.isCorrect && !isMast;
      if (shown) card.classList.add(st.solved ? 'is-right' : 'is-reveal');
      if (st.locked && isMast && st.lastPick === opt.text) card.classList.add('is-picked');
      if (wasWrong && !isMast) card.classList.add('is-wrong');
      if (!st.locked && !isMast && st.attempts >= 2 && opt.isCorrect) card.classList.add('opt-glow');
      card.disabled = st.locked || wasWrong;
      const note = isMast ? '' : shown ? (opt.feedback || '') : (wasWrong && st.lastPick === opt.text ? opt.hint || w('hintRetry') : '');
      const icon = getSvgIcon(opt.icon || opt.iconKey);
      card.innerHTML = `${icon ? `<span class="le-concept-icon" aria-hidden="true">${icon}</span>` : ''}
        <span class="le-concept-label">${esc(opt.text)}</span>${note ? `<span class="le-concept-note">${esc(note)}</span>` : ''}`;
      card.onclick = () => {
        if (st.locked) return;
        st.attempts += 1;
        st.lastPick = opt.text;
        if (opt.isCorrect) {
          st.solved = true; st.locked = true;
          if (!isMast) { showPraise(w('spotOn'), false); playStudioAudio(scr.sentenceAudio || 'praise_spot_on', null, { mode: 'user' }); }
          else playStudioAudio('praise_great_job', null, { mode: 'user' });
        } else {
          st.wrongTexts.push(opt.text);
          if (isMast || st.attempts >= maxAttempts) st.locked = true;
          if (!isMast) playStudioAudio(opt.hintAudio || 'try_again_clue', null, { mode: 'user' });
        }
        if (isMast) { st.kind = 'ok'; st.fb = w('saved'); }
        telemetry.track({
          stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id,
          action_type: 'attempt_submitted', attempt_number: st.attempts, used_hint: st.attempts > 1,
          is_correct: Boolean(opt.isCorrect), misconception_code: opt.isCorrect ? null : (opt.misconception || opt.misconceptionCode || null),
          response_payload: { choice: opt.text, layout: 'concept' }, duration_ms: elapsedMs(scr.id)
        });
        renderCurrentScreen();
      };
      host.appendChild(card);
    });
    if (isMast && st.fb) host.insertAdjacentHTML('afterend', `<div class="feedback-box ok"><span>🌟</span><div>${esc(st.fb)}</div></div>`);
  }

  // --- speak: listen, record, compare (contract core type; PEDAGOGY B1.3, B5). The learner hears the teacher
  // listenTimes times (the record button waits until then), records, plays the recording back beside the teacher's
  // sound shape, and self-checks. In an English lesson with the Speech Engine Router loaded, the recording is also
  // matched on the device: word chips show what was clear, keyWords must be clear to pass, and after two tries
  // without a pass the learner may move on. No microphone: "I said it aloud". Nothing is stored or sent (B5.4).
  const SPEAK = { stream: null, recorder: null, url: null, me: null, router: null, engine: null, ctx: null, waves: {} };

  function speakCtx() {
    if (!SPEAK.ctx) { const C = global.AudioContext || global.webkitAudioContext; SPEAK.ctx = C ? new C() : null; }
    return SPEAK.ctx;
  }
  function drawWave(canvas, buffer, color) {
    if (!canvas || !buffer) return;
    const g = canvas.getContext('2d');
    const data = buffer.getChannelData(0);
    const w = canvas.width, h = canvas.height, step = Math.max(1, Math.floor(data.length / w));
    g.clearRect(0, 0, w, h);
    g.fillStyle = color;
    for (let x = 0; x < w; x++) {
      let peak = 0;
      for (let i = x * step; i < (x + 1) * step && i < data.length; i++) peak = Math.max(peak, Math.abs(data[i]));
      const bar = Math.max(1, peak * h * 0.9);
      g.fillRect(x, (h - bar) / 2, 1, bar);
    }
  }
  function speakReset() {
    if (SPEAK.recorder && SPEAK.recorder.state === 'recording') { try { SPEAK.recorder.stop(); } catch (e) {} }
    if (SPEAK.url) { URL.revokeObjectURL(SPEAK.url); SPEAK.url = null; }
    SPEAK.me = null;
  }

  // The one-time download card for the on-device voice checker (Whisper), in the lesson's language. Resolves true / false.
  function askSpeakConsent(sizeLabel) {
    return new Promise((resolve) => {
      const old = document.getElementById('leConsent');
      if (old) old.remove();
      const mb = String(sizeLabel || '').replace(/[^\d]/g, '') || '40';
      const card = document.createElement('div');
      card.id = 'leConsent';
      card.className = 'le-consent';
      card.setAttribute('role', 'dialog');
      card.setAttribute('aria-modal', 'true');
      card.setAttribute('aria-labelledby', 'leConsentTitle');
      card.innerHTML = `<div class="le-consent-box">
          <h3 id="leConsentTitle">${esc(w('consentTitle'))}</h3>
          <p>${esc(w('consentBody', { mb }))}</p>
          <div class="le-consent-bar" id="leConsentBar" aria-hidden="true"></div>
          <div class="le-consent-actions">
            <button type="button" class="btn btn-secondary" data-ans="no">${esc(w('consentNo'))}</button>
            <button type="button" class="btn btn-accent" data-ans="yes">${esc(w('consentYes'))}</button>
          </div>
        </div>`;
      const done = (yes) => {
        if (!yes) { card.remove(); resolve(false); return; }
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

  function renderSpeakScreen(body, scr) {
    startTimer(scr.id);
    if (!STATE.speak) STATE.speak = {};
    if (!STATE.speak[scr.id]) STATE.speak[scr.id] = { idx: 0, listens: {}, recorded: {}, match: {}, tries: {}, said: {}, done: false };
    const sp = STATE.speak[scr.id];
    const items = scr.items || [];
    const item = items[sp.idx] || {};
    const need = scr.listenTimes || 0;
    const heard = Math.min(need, sp.listens[sp.idx] || 0);
    const micOk = Boolean(global.navigator && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && global.MediaRecorder) && !sp.micBlocked;
    const auto = LANG === 'en' && scr.autoCheck !== false && Boolean(global.SpeechEngineRouter) && micOk && SPEAK.engine !== 'fallback';
    const res = sp.match[sp.idx] || null;
    const tries = sp.tries[sp.idx] || 0;
    const hasRec = Boolean(sp.recorded[sp.idx] && SPEAK.url);
    const last = sp.idx >= items.length - 1;
    const nextLabel = last ? w('speakFinish') : w('speakNext');

    let check = '';
    if (sp.done) check = `<span class="le-speak-q">${esc(w('speakDone'))}</span>`;
    else if (!micOk) check = `<span class="le-speak-q">${esc(w('speakNoMic'))}</span><button type="button" class="btn btn-accent" id="speakGood">${esc(w('speakSaid'))}</button>`;
    else if (sp.checking) check = `<span class="le-speak-q">${esc(w('speakChecking'))}</span>`;
    else if (auto && res) {
      check = `<span class="le-speak-q">${esc(res.passed ? w('speakPassed') : (res.keysOk === false ? w('speakKeys') : w('speakNotYet')))}</span>`
        + (res.passed ? `<button type="button" class="btn btn-accent" id="speakGood">${esc(nextLabel)}</button>`
          : `<button type="button" class="btn btn-secondary" id="speakAgain">${esc(w('speakAgain'))}</button>${tries >= 2 ? `<button type="button" class="btn btn-accent" id="speakGood">${esc(nextLabel)}</button>` : ''}`);
    } else if (hasRec) {
      check = `<span class="le-speak-q">${esc(w('speakSelf'))}</span><button type="button" class="btn btn-secondary" id="speakAgain">${esc(w('speakAgain'))}</button><button type="button" class="btn btn-accent" id="speakGood">${esc(w('speakYes'))}</button>`;
    }
    const words = String(item.text || '').split(/\s+/).filter(Boolean);
    const chips = auto && res && Array.isArray(res.words) && res.words.length
      ? `<div class="le-speak-chips" aria-live="polite">${res.words.map((x) => `<span class="le-chip is-${esc(x.status || 'miss')}${x.key ? ' is-key' : ''}">${esc(x.word)}</span>`).join('')}</div>` : '';
    const stress = Array.isArray(item.stressWords)
      ? `<div class="le-speak-stress" aria-label="${esc(item.stressTip || '')}">${item.stressWords.map((x) => `<span class="${x.strong ? 'is-strong' : 'is-weak'}">${esc(x.text)}</span>`).join(' ')}</div>${item.stressTip ? `<p class="le-speak-tip">${esc(item.stressTip)}</p>` : ''}` : '';

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-${esc(scr.pathType || 'core')}">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue || '')}</span>
      </div>
      ${scr.title ? `<h2 class="screen-title">${esc(scr.title)}</h2>` : ''}
      <div class="le-speak">
        ${items.length > 1 && global.LessonKit ? `<div class="le-speak-slots">${global.LessonKit.slotsHtml(sp.done ? items.length : sp.idx, items.length, w('speakSentences'))}</div>` : ''}
        <div class="le-speak-strip">
          ${item.image ? `<img class="le-speak-thumb" src="${esc(item.image)}" alt="" />` : ''}
          <p class="le-speak-sentence" data-clip-words="${esc(item.audio || '')}">${Array.isArray(item.parts) ? rolePartsHtml(item.parts) : words.map((x) => `<span class="spoken-word">${esc(x)}</span>`).join(' ')}</p>
        </div>
        ${chips || stress}
        <div class="le-speak-grid">
          <div class="le-speak-voice">
            <button type="button" class="btn btn-secondary le-speak-btn" id="speakTeacher">🔊 ${esc(w('speakTeacher'))}</button>
            <canvas class="le-speak-wave" id="speakWaveT" width="480" height="56" aria-hidden="true"></canvas>
            ${need && global.LessonKit ? `<span class="le-speak-listens" id="speakListens">${global.LessonKit.slotsHtml(heard, need, w('speakListened'))}</span>` : ''}
          </div>
          <div class="le-speak-voice">
            ${micOk && !sp.done ? `<button type="button" class="btn btn-accent le-speak-btn ${sp.recording ? 'is-rec' : ''}" id="speakMic" ${heard < need ? 'disabled aria-disabled="true"' : ''}>🎙 ${esc(sp.recording ? w('speakStop') : hasRec ? w('speakRecordAgain') : w('speakRecord'))}</button>` : ''}
            <canvas class="le-speak-wave" id="speakWaveS" width="480" height="56" aria-hidden="true"></canvas>
            ${hasRec ? `<button type="button" class="btn btn-secondary le-speak-btn" id="speakMe">▶ ${esc(w('speakMe'))}</button>` : ''}
          </div>
        </div>
        <div class="le-speak-check ${check ? '' : 'is-empty'}">${check}</div>
        <p class="le-speak-privacy">${esc(w('speakPrivacy'))}</p>
      </div>
    `;

    const tKey = item.audio;
    const waveT = body.querySelector('#speakWaveT');
    if (tKey && SPEAK.waves[tKey]) drawWave(waveT, SPEAK.waves[tKey], '#1d5bd6');
    else if (tKey && AUDIO_IDS.has(tKey) && speakCtx()) {
      fetch('audio/' + encodeURIComponent(tKey) + '.mp3').then((r) => r.arrayBuffer()).then((b) => speakCtx().decodeAudioData(b))
        .then((buf) => { SPEAK.waves[tKey] = buf; drawWave(document.getElementById('speakWaveT'), buf, '#1d5bd6'); }).catch(() => {});
    }
    if (hasRec && SPEAK.me) drawWave(body.querySelector('#speakWaveS'), SPEAK.me, '#e68a1e');

    body.querySelector('#speakTeacher').onclick = (e) => playStudioAudio(item.audio, e.currentTarget, {
      mode: 'user',
      onEnd: () => {
        if (!need || (sp.listens[sp.idx] || 0) >= need) return;
        sp.listens[sp.idx] = (sp.listens[sp.idx] || 0) + 1;
        if (sp.listens[sp.idx] >= need) telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, action_type: 'listen_gate_open', response_payload: { sentence: item.text, listens: need }, duration_ms: elapsedMs(scr.id) });
        renderCurrentScreen();
      }
    });
    const me = body.querySelector('#speakMe');
    if (me) me.onclick = () => { stopAllAudio(); const a = new Audio(SPEAK.url); a.play().catch(() => {}); };

    const finish = (r) => {
      sp.checking = false;
      if (r && !r.fallback) {
        sp.match[sp.idx] = r;
        sp.tries[sp.idx] = tries + 1;
        telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id, action_type: 'pronunciation_match',
          response_payload: { sentence: item.text, engine: r.engine, passed: r.passed, match_score: r.score, key_words_ok: r.keysOk !== false, try: tries + 1, stored: false },
          duration_ms: elapsedMs(scr.id) });
        playStudioAudio(r.passed ? 'praise_great_job' : (scr.retryAudio || 'try_again_clue'), null, { mode: 'user' });
      } else if (r && r.fallback) SPEAK.engine = 'fallback';
      renderCurrentScreen();
    };

    const mic = body.querySelector('#speakMic');
    if (mic) mic.onclick = async () => {
      if (mic.disabled) return;
      if (sp.recording) { try { SPEAK.recorder.stop(); } catch (e) {} try { if (SPEAK.router) SPEAK.router.stop(); } catch (e) {} return; }
      stopAllAudio();
      if (auto && !SPEAK.router) {
        SPEAK.router = new global.SpeechEngineRouter({
          lang: 'en-GB', privacy: 'on-device', passThreshold: 75, maxRecordMs: scr.maxRecordMs || 7000,
          onConsentRequest: ({ sizeLabel }) => askSpeakConsent(sizeLabel),
          onDownloadProgress: (pct) => { const el = document.getElementById('leConsentBar'); if (el) el.style.setProperty('--p', Math.max(0, Math.min(100, pct)) + '%'); },
          onFallback: ({ reason }) => telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, action_type: 'speech_engine_fallback', response_payload: { reason } })
        });
        try { SPEAK.engine = await SPEAK.router.init(); } catch (e) { SPEAK.engine = 'fallback'; }
        const card = document.getElementById('leConsent');
        if (card) card.remove();
      }
      try {
        if (!SPEAK.stream) SPEAK.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      } catch (e) {
        sp.micBlocked = true;
        telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, action_type: 'speaking_mic_blocked', response_payload: { sentence: item.text } });
        renderCurrentScreen();
        return;
      }
      speakReset();
      sp.match[sp.idx] = null;
      const chunks = [];
      const rec = new MediaRecorder(SPEAK.stream);
      SPEAK.recorder = rec;
      rec.ondataavailable = (ev) => { if (ev.data && ev.data.size) chunks.push(ev.data); };
      rec.onstop = async () => {
        sp.recording = false;
        const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
        SPEAK.url = URL.createObjectURL(blob);
        sp.recorded[sp.idx] = true;
        try { SPEAK.me = await speakCtx().decodeAudioData(await blob.arrayBuffer()); } catch (e) { SPEAK.me = null; }
        telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, action_type: 'speaking_attempt', response_payload: { sentence: item.text, stored: false }, duration_ms: elapsedMs(scr.id) });
        if (auto && SPEAK.engine === 'whisper' && SPEAK.me) {
          sp.checking = true; renderCurrentScreen();
          SPEAK.router.evaluateAudio(item.text, SPEAK.me.getChannelData(0), SPEAK.me.sampleRate, { keyWords: item.keyWords }).then(finish).catch(() => finish(null));
          return;
        }
        if (sp.webPending) sp.checking = true;
        renderCurrentScreen();
      };
      rec.start();
      sp.recording = true;
      renderCurrentScreen();
      machineTimers.push(setTimeout(() => { try { if (rec.state === 'recording') rec.stop(); } catch (e) {} }, scr.maxRecordMs || 7000));
      if (auto && SPEAK.engine === 'webspeech') {
        sp.webPending = true;
        SPEAK.router.listenAndEvaluate(item.text, { keyWords: item.keyWords }).then((r) => {
          sp.webPending = false;
          try { if (rec.state === 'recording') rec.stop(); } catch (e) {}
          const show = () => (sp.recording ? machineTimers.push(setTimeout(show, 80)) : finish(r));
          show();
        }).catch(() => { sp.webPending = false; finish(null); });
      }
    };

    const again = body.querySelector('#speakAgain');
    if (again) again.onclick = () => { sp.recorded[sp.idx] = false; sp.match[sp.idx] = null; speakReset(); renderCurrentScreen(); };
    const good = body.querySelector('#speakGood');
    if (good) good.onclick = () => {
      const r = sp.match[sp.idx];
      sp.said[sp.idx] = true;
      telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, action_type: 'speaking_self_check',
        response_payload: { sentence: item.text, self_rating: r ? (r.passed ? 'matched' : 'moved_on_after_tries') : (micOk ? 'similar' : 'said_aloud') }, duration_ms: elapsedMs(scr.id) });
      speakReset();
      if (!last) sp.idx += 1;
      else { sp.done = true; showPraise(w('greatWork'), false); }
      renderCurrentScreen();
    };
  }

  // --- check: one production item (contract core type). kind 'build': tap the tiles in order (with trap tiles);
  // kind 'type': type the missing word(s) in the sentence. Practice: hints from the data, a scaffold after the
  // second miss, the model sentence after the last try. Final check: one try, no hint, the answer is only saved.
  function normAnswer(s) {
    let t = String(s ?? '').normalize('NFC').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u0640]/g, '');
    t = t.replace(/[\u2018\u2019]/g, "'").replace(/[.!?؟،,;:]+$/g, '').replace(/\s+/g, ' ').trim();
    return LANG === 'ar' ? t.replace(/[أإآ]/g, 'ا') : t.toLowerCase();
  }

  function evaluateCheck(item, given) {
    if (item.kind === 'build') {
      const target = item.target || [];
      const traps = item.traps || {};
      const hints = item.hints || {};
      const trap = given.find((t) => traps[t]);
      if (trap) return { ok: false, code: traps[trap], hint: hints[traps[trap]] || w('checkTrap') };
      if (given.length < target.length) return { ok: false, code: 'ERR_INCOMPLETE', hint: hints.ERR_INCOMPLETE || w('checkIncomplete') };
      if (given.join(' ') === target.join(' ')) return { ok: true };
      return { ok: false, code: item.orderCode || 'ERR_WORD_ORDER', hint: hints[item.orderCode || 'ERR_WORD_ORDER'] || w('checkOrder') };
    }
    const answers = [].concat(item.answer || [], item.accept || []).map(normAnswer);
    const typed = normAnswer(given);
    if (answers.includes(typed)) return { ok: true };
    const known = (item.wrong || []).find((x) => normAnswer(x.text) === typed);
    if (known) return { ok: false, code: known.misconception || 'ERR_GENERAL', hint: known.hint || w('checkTyped') };
    return { ok: false, code: item.misconception || 'ERR_GENERAL', hint: item.hint || w('checkTyped') };
  }

  function renderCheckScreen(body, scr) {
    startTimer(scr.id);
    if (!STATE.mcq[scr.id]) STATE.mcq[scr.id] = { attempts: 0, wrongTexts: [], solved: false, locked: false, fb: null, kind: null, typed: '', chosen: [] };
    const st = STATE.mcq[scr.id];
    const item = scr.item || {};
    const isMast = Boolean(scr.isMastery);
    const maxAttempts = isMast ? 1 : (scr.maxAttempts || 3);
    const scaffold = !isMast && !st.locked && st.attempts >= 2;

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-${esc(scr.pathType || 'core')}">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue || '')}</span>
      </div>
      ${scr.title ? `<h2 class="screen-title">${esc(scr.title)}</h2>` : ''}
    `;
    let host = body;
    if (scr.image) {
      const split = document.createElement('div');
      split.className = 'mcq-split';
      split.innerHTML = `<div class="mcq-stage-frame"><img src="${esc(scr.image)}" alt="${esc(scr.imageAlt || '')}" class="mcq-stage-img" /></div><div class="mcq-q-col"></div>`;
      body.appendChild(split);
      host = split.querySelector('.mcq-q-col');
    }
    const wrap = document.createElement('div');
    wrap.className = 'le-check le-check-' + (item.kind === 'build' ? 'build' : 'type');
    host.appendChild(wrap);
    const stem = item.prompt || scr.prompt;   // the item's own stem, else the screen's
    if (stem) wrap.insertAdjacentHTML('beforeend', `<p class="q-prompt-lg">${esc(stem)}</p>`);

    const attempt = (given, payload) => {
      const res = evaluateCheck(item, given);
      st.attempts += 1;
      if (res.ok) {
        st.solved = true; st.locked = true; st.kind = 'ok';
        st.fb = isMast ? w('saved') : (item.feedback || w('spotOn'));
        if (!isMast) showPraise(w('greatWork'), false);
        playStudioAudio(isMast ? 'praise_great_job' : 'praise_spot_on', null, { mode: 'user' });
      } else if (isMast || st.attempts >= maxAttempts) {
        st.locked = true; st.kind = isMast ? 'ok' : 'hint';
        st.fb = isMast ? w('saved') : res.hint + ' ' + w('checkModel', { full: item.full });
      } else {
        st.kind = 'hint'; st.fb = res.hint;
        if (item.kind === 'build') st.chosen = [];
        playStudioAudio('try_again_clue', null, { mode: 'user' });
      }
      telemetry.track({
        stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id,
        action_type: 'attempt_submitted', attempt_number: st.attempts, used_hint: st.attempts > 1,
        is_correct: res.ok, misconception_code: res.ok ? null : res.code,
        response_payload: Object.assign({ kind: item.kind, is_mastery: isMast }, payload),
        duration_ms: elapsedMs(scr.id)
      });
      renderCurrentScreen();
    };

    if (item.kind === 'build') {
      st.chosen = st.chosen || [];
      const nextRight = scaffold ? (item.target || [])[st.chosen.length] : null;
      wrap.insertAdjacentHTML('beforeend', `
        <div class="le-build-line ${st.locked ? (st.solved ? 'is-ok' : 'is-err') : ''}" id="checkLine" aria-live="polite">
          ${st.chosen.length ? '' : `<span class="le-build-placeholder">${esc(w('checkPlaceholder'))}</span>`}
        </div>
        <div class="le-build-bank" id="checkBank"></div>
        ${st.locked ? '' : `<div class="le-check-actions">
          <button type="button" class="btn btn-secondary" id="checkClearBtn" ${st.chosen.length ? '' : 'disabled'}>${esc(w('checkClear'))}</button>
          <button type="button" class="btn btn-accent" id="checkGoBtn" ${st.chosen.length ? '' : 'disabled'}>${esc(w('checkBtn'))}</button>
        </div>`}`);
      const line = wrap.querySelector('#checkLine');
      st.chosen.forEach((t, i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'le-tile placed'; b.textContent = t; b.disabled = st.locked;
        b.onclick = () => { st.chosen.splice(i, 1); renderCurrentScreen(); };
        line.appendChild(b);
      });
      const bank = wrap.querySelector('#checkBank');
      const left = st.chosen.slice();
      (item.tiles || []).forEach((t) => {
        const k = left.indexOf(t);
        const used = k >= 0;
        if (used) left.splice(k, 1);
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'le-tile' + (used ? ' used' : '') + (!used && nextRight === t ? ' opt-glow' : '');
        b.textContent = t; b.disabled = used || st.locked;
        b.onclick = () => { st.chosen.push(t); renderCurrentScreen(); };
        bank.appendChild(b);
      });
      const clr = wrap.querySelector('#checkClearBtn');
      if (clr) clr.onclick = () => { st.chosen = []; renderCurrentScreen(); };
      const go = wrap.querySelector('#checkGoBtn');
      if (go) go.onclick = () => attempt(st.chosen.slice(), { built: st.chosen.join(' ') });
    } else {
      const ans = [].concat(item.answer || [])[0] || '';
      wrap.insertAdjacentHTML('beforeend', `
        <div class="le-type-line">
          ${item.before ? `<span class="le-type-text">${esc(item.before)}</span>` : ''}
          <input type="text" class="le-type-input ${st.locked ? (st.solved ? 'is-ok' : 'is-err') : ''}" id="checkInput"
                 autocomplete="off" autocapitalize="off" spellcheck="false" dir="auto"
                 aria-label="${esc(item.label || w('checkTypeLabel'))}" value="${esc(st.typed || '')}" ${st.locked ? 'disabled' : ''} />
          ${item.after ? `<span class="le-type-text">${esc(item.after)}</span>` : ''}
        </div>
        ${item.base ? `<div class="le-type-base"><span class="le-tile">${esc(item.base)}</span></div>` : ''}
        ${scaffold && ans ? `<p class="le-type-scaffold">${esc(w('checkStartsWith', { x: ans.charAt(0) }))}</p>` : ''}
        ${st.locked ? '' : `<div class="le-check-actions"><button type="button" class="btn btn-accent" id="checkGoBtn">${esc(w('checkBtn'))}</button></div>`}`);
      const input = wrap.querySelector('#checkInput');
      const go = wrap.querySelector('#checkGoBtn');
      if (input && !st.locked) {
        input.addEventListener('input', () => { st.typed = input.value; });
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && go) go.click(); });
      }
      if (go) go.onclick = () => {
        st.typed = input.value;
        if (!normAnswer(st.typed)) { st.kind = 'hint'; st.fb = w('checkEmpty'); renderCurrentScreen(); return; }
        attempt(st.typed, { typed: st.typed });
      };
    }

    if (st.fb) {
      wrap.insertAdjacentHTML('beforeend', `<div class="feedback-box ${st.kind === 'ok' ? 'ok' : 'hint'}"><span>${st.kind === 'ok' ? '🌟' : '💡'}</span><div>${esc(st.fb)}</div></div>`);
    }
    if (st.locked) addModelAudio(wrap, item.modelAudio, scr.id);
  }

  // --- interactive_video: a film in scenes with checkpoints (contract core type; PEDAGOGY A4: in-context input).
  // Each scene shows a picture (a slow zoom) or a short clip, with its caption under the narration clip. A scene
  // lasts as long as its narration (else durationSec, else 5 s). A scene may instead be a stretch of one film with its
  // own sound (v1.7.0): videoSrc with start and end in seconds, no narration, optional captions (a .vtt file); every
  // scene of the film names the same videoSrc, and the clip's own time ends the scene. At a scene with a checkpoint the film stops and
  // asks; practice gives a hint on a wrong answer and shows the right one after the last try; the learner may
  // watch that part again before answering, then taps Keep watching. Ready when the film has ended.
  const VIDEO = { timer: null, token: 0, active: null };
  function videoStop() {
    VIDEO.token += 1;
    VIDEO.active = null;
    if (VIDEO.timer) { clearInterval(VIDEO.timer); VIDEO.timer = null; }
    const v = document.getElementById('leVideoClip');
    if (v) { try { v.pause(); } catch (e) {} }
  }

  function videoState(scr) {
    if (!STATE.video) STATE.video = {};
    if (!STATE.video[scr.id]) STATE.video[scr.id] = { idx: 0, playing: false, atCp: false, ended: false, cps: {} };
    return STATE.video[scr.id];
  }

  function videoStartScene(scr, idx) {
    videoStop();
    stopAllAudio();
    const vs = videoState(scr);
    const sc = (scr.scenes || [])[idx];
    if (!sc) return;
    vs.idx = idx; vs.playing = true; vs.atCp = false; vs.progress = 0;
    VIDEO.active = scr.id;
    renderCurrentScreen();
    const token = VIDEO.token;
    const clip = document.getElementById('leVideoClip');
    const from = Number(sc.start) || 0;
    const ownSound = Boolean(sc.videoSrc && sc.end != null && !sc.audio);   // a stretch of one film, with its own sound
    if (clip) {
      clip.muted = !ownSound || !STATE.soundEnabled;
      const go = () => { try { clip.currentTime = from; const p = clip.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} };
      if (clip.readyState >= 1) go(); else clip.addEventListener('loadedmetadata', go, { once: true });
    }
    const voiced = Boolean(sc.audio && STATE.soundEnabled && AUDIO_IDS.has(sc.audio));
    const env = voiced && global.AUDIO_ENV && global.AUDIO_ENV[sc.audio];
    // AUDIO_ENV holds one character per 20 ms of the clip, so its length is the clip's length
    const totalMs = voiced && typeof env === 'string' && env.length ? env.length * 20
      : ownSound ? Math.max(0.5, Number(sc.end) - from) * 1000 : (sc.durationSec || 5) * 1000;
    const t0 = performance.now();
    let ended = false;
    const end = () => {
      if (ended || token !== VIDEO.token) return;
      ended = true;
      videoStop();
      const cp = sc.checkpoint;
      if (cp && !(vs.cps[cp.id] && vs.cps[cp.id].locked)) { vs.playing = false; vs.atCp = true; renderCurrentScreen(); return; }
      if (idx < scr.scenes.length - 1) { videoStartScene(scr, idx + 1); return; }
      vs.playing = false; vs.ended = true; vs.progress = 1;
      telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id, action_type: 'video_completed',
        response_payload: { scenes: scr.scenes.length }, duration_ms: elapsedMs(scr.id) });
      renderCurrentScreen();
    };
    VIDEO.timer = setInterval(() => {
      if (token !== VIDEO.token) return;
      // a film with its own sound runs on the clip's clock (it may wait to load); anything else on the wall clock
      vs.progress = ownSound && clip ? Math.max(0, Math.min(1, (clip.currentTime - from) * 1000 / totalMs))
        : Math.min(1, (performance.now() - t0) / totalMs);
      const fill = document.querySelector('.le-video-fill');
      if (fill) fill.style.width = Math.round(((vs.idx + vs.progress) / scr.scenes.length) * 100) + '%';
      // the narration ends the scene; the timer is the fallback when there is none (or it fails to play)
      if (!voiced && vs.progress >= 1) end();
      if (voiced && performance.now() - t0 > totalMs + 4000) end();
      if (ownSound && clip && clip.ended) end();
    }, 120);
    if (voiced) playStudioAudio(sc.audio, null, { mode: 'user', onEnd: () => machineTimers.push(setTimeout(end, 350)) });
  }

  function renderInteractiveVideo(body, scr) {
    startTimer(scr.id);
    const vs = videoState(scr);
    if (vs.playing && VIDEO.active !== scr.id) { vs.playing = false; vs.progress = 0; }   // left while it played
    const scenes = scr.scenes || [];
    const total = scenes.length;
    const sc = scenes[vs.idx] || scenes[0] || {};
    const cp = sc.checkpoint;
    const cst = cp ? (vs.cps[cp.id] || null) : null;
    const askCp = Boolean(vs.atCp && cp);
    const pct = vs.ended ? 100 : Math.round(((vs.idx + (vs.progress || 0)) / Math.max(1, total)) * 100);
    const kb = vs.playing && !isReducedMotion() && sc.image && !sc.videoSrc;
    const voiced = Boolean(sc.audio && AUDIO_IDS.has(sc.audio));
    const words = String(sc.caption || '').split(/\s+/).filter(Boolean);
    const playLabel = vs.playing ? w('videoPause') : vs.ended ? w('videoReplay') : (vs.idx > 0 || vs.progress ? w('videoResume') : w('videoPlay'));

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-${esc(scr.pathType || 'core')}">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue || '')}</span>
      </div>
      ${scr.title ? `<h2 class="screen-title">${esc(scr.title)}</h2>` : ''}
      <div class="le-video ${askCp ? 'is-cp' : ''}">
        <div class="le-video-main">
        <div class="le-video-stage">
          ${sc.videoSrc
            ? `<video id="leVideoClip" class="le-video-media" src="${esc(sc.videoSrc)}" ${voiced || sc.end == null ? 'muted' : ''} playsinline preload="auto" ${sc.image ? `poster="${esc(sc.image)}"` : ''}>${sc.captions ? `<track kind="captions" srclang="${esc(DATA.meta.lang || 'en')}" label="${esc(w('videoCaptions'))}" src="${esc(sc.captions)}" default />` : ''}</video>`
            : sc.image ? `<img class="le-video-media ${kb ? 'is-kb' : ''}" style="${kb ? `--kb-ms:${Math.round((sc.durationSec || 6) * 1000 + 1500)}ms` : ''}" src="${esc(sc.image)}" alt="${esc(sc.alt || '')}" />` : ''}
          ${words.length ? `<p class="le-video-caption" data-clip-words="${esc(sc.audio || '')}">${words.map((x) => `<span class="spoken-word">${esc(x)}</span>`).join(' ')}</p>` : ''}
        </div>
        <div class="le-video-bar">
          ${!vs.playing && !askCp && !vs.ended ? modernPointerHtml('leVideoHand', 'right', 'guide-hand inline-hand') : ''}
          ${askCp ? '' : `<button type="button" class="btn btn-secondary le-video-play" id="leVideoPlay">${esc(playLabel)}</button>`}
          <div class="le-video-line" role="progressbar" aria-label="${esc(w('videoLine'))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}">
            <div class="le-video-fill" style="width:${pct}%"></div>
            ${scenes.map((s, i) => (s.checkpoint ? `<span class="le-video-dot ${vs.cps[s.checkpoint.id] && vs.cps[s.checkpoint.id].locked ? 'is-done' : ''}" style="inset-inline-start:calc(${(((i + 1) / total) * 100).toFixed(2)}% - 8px)"></span>` : '')).join('')}
          </div>
          <span class="le-video-meta">${esc(w('videoPart', { n: Math.min(total, vs.idx + 1), total }))}</span>
        </div>
        </div>
        ${askCp ? `<div class="le-video-cp" role="group" aria-labelledby="leCpQ">
            <p class="le-video-cp-label">${esc(w('videoCheck'))}</p>
            <p class="le-video-cp-q" id="leCpQ">${esc(cp.question || '')}</p>
            <div class="options-col le-video-cp-opts" id="leCpOpts"></div>
            <div id="leCpFb"></div>
            <div class="le-video-cp-actions">
              <button type="button" class="btn btn-secondary" id="leCpAgain">${esc(w('videoAgain'))}</button>
              ${cst && cst.locked ? `<button type="button" class="btn btn-accent" id="leCpGo">${esc(vs.idx < total - 1 ? w('videoKeep') : w('videoFinish'))}</button>` : ''}
            </div>
          </div>` : (vs.ended ? `<p class="le-video-done">${esc(w('videoDone'))}</p>` : '')}
      </div>
    `;

    const playBtn = body.querySelector('#leVideoPlay');
    if (playBtn) playBtn.onclick = () => {
      if (vs.playing) {
        videoStop(); stopAllAudio();
        vs.playing = false; vs.progress = 0;
        renderCurrentScreen();
        return;
      }
      if (vs.ended) { vs.ended = false; vs.idx = 0; vs.progress = 0; }
      videoStartScene(scr, vs.idx);
    };

    if (!askCp) return;
    const st = cst || (vs.cps[cp.id] = { attempts: 0, wrong: [], locked: false, solved: false, fb: null, kind: null });
    const max = cp.maxAttempts || 2;
    const opts = body.querySelector('#leCpOpts');
    orderedOptions(scr.id + ':' + cp.id, cp.options || [], cp).forEach((opt) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt-btn';
      if (st.wrong.includes(opt.text)) b.classList.add('wrong');
      if (st.locked && opt.isCorrect) b.classList.add('correct');
      b.disabled = st.locked || st.wrong.includes(opt.text);
      b.innerHTML = optInner(opt);
      b.onclick = () => {
        if (st.locked) return;
        st.attempts += 1;
        if (opt.isCorrect) {
          st.solved = true; st.locked = true; st.kind = 'ok'; st.fb = opt.feedback || w('spotOn');
          showPraise(w('greatWork'), false);
          playStudioAudio('praise_spot_on', null, { mode: 'user' });
        } else {
          st.wrong.push(opt.text);
          st.kind = 'hint';
          st.fb = opt.hint || (st.attempts >= max ? w('hintLast') : w('hintRetry'));
          if (st.attempts >= max) st.locked = true;
          else playStudioAudio('try_again_clue', null, { mode: 'user' });
        }
        telemetry.track({ stage_id: scr.stage_id, activity_id: cp.id, objective_id: cp.objective_id || scr.objective_id, action_type: 'attempt_submitted',
          attempt_number: st.attempts, used_hint: st.attempts > 1, is_correct: Boolean(opt.isCorrect),
          misconception_code: opt.isCorrect ? null : (opt.misconception || opt.misconceptionCode || null),
          response_payload: { choice: opt.text, scene: sc.id }, duration_ms: elapsedMs(scr.id) });
        renderCurrentScreen();
      };
      opts.appendChild(b);
    });
    if (st.fb) body.querySelector('#leCpFb').innerHTML = `<div class="feedback-box ${st.kind === 'ok' ? 'ok' : 'hint'}"><span>${st.kind === 'ok' ? '🌟' : '💡'}</span><div>${esc(st.fb)}</div></div>`;
    body.querySelector('#leCpAgain').onclick = () => {
      telemetry.track({ stage_id: scr.stage_id, activity_id: cp.id, action_type: 'video_part_replayed', response_payload: { scene: sc.id } });
      videoStartScene(scr, vs.idx);
    };
    const go = body.querySelector('#leCpGo');
    if (go) go.onclick = () => {
      vs.atCp = false;
      if (vs.idx < total - 1) { videoStartScene(scr, vs.idx + 1); return; }
      vs.ended = true; vs.progress = 1;
      telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id, action_type: 'video_completed',
        response_payload: { scenes: total }, duration_ms: elapsedMs(scr.id) });
      renderCurrentScreen();
    };
  }

  // --- game_embed: a game page in a frame (contract core type). The game lives in the lesson (`gameSrc`, e.g.
  // games/<id>.html) and tells the lesson it is finished with window.parent.postMessage({ bayanGame: 'complete',
  // gameId }). Only a message from this frame counts. Continue is never locked; the screen is ready when it ends.
  const GAME = { onMsg: null };
  function gameStop() {
    if (GAME.onMsg) { global.removeEventListener('message', GAME.onMsg); GAME.onMsg = null; }
  }

  function renderGameEmbed(body, scr) {
    startTimer(scr.id);
    gameStop();
    if (!STATE.games) STATE.games = {};
    const done = Boolean(STATE.games[scr.id]);
    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-${esc(scr.pathType || 'core')}">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue || '')}</span>
      </div>
      <div class="le-game-head">
        ${scr.title ? `<h2 class="screen-title">${esc(scr.title)}</h2>` : ''}
        <span class="le-game-status ${done ? '' : 'is-empty'}" id="leGameStatus" aria-live="polite">${done ? esc(w('gameDone')) : ''}</span>
        <button type="button" class="btn btn-secondary le-game-fs" id="leGameFs">${esc(w('gameFull'))}</button>
      </div>
      <div class="le-game" id="leGameWrap">
        <iframe class="le-game-frame" id="leGameFrame" src="${esc(scr.gameSrc)}" title="${esc(scr.title || scr.gameId || '')}" allow="autoplay; fullscreen" allowfullscreen></iframe>
      </div>
    `;
    const wrap = body.querySelector('#leGameWrap');
    const frame = body.querySelector('#leGameFrame');
    body.querySelector('#leGameFs').onclick = () => {
      if (fsElement()) exitFullscreen();
      else if (wrap.requestFullscreen) wrap.requestFullscreen().catch(() => {});
      else if (wrap.webkitRequestFullscreen) wrap.webkitRequestFullscreen();
    };
    GAME.onMsg = (e) => {
      if (!e || !e.data || e.source !== frame.contentWindow) return;
      if (e.data.bayanGame !== 'complete' && e.data.bayanSim !== 'done') return;
      if (e.data.gameId && scr.gameId && e.data.gameId !== scr.gameId) return;
      if (STATE.games[scr.id]) return;
      STATE.games[scr.id] = true;
      telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id, action_type: 'game_completed',
        is_correct: true, response_payload: { gameId: scr.gameId }, duration_ms: elapsedMs(scr.id) });
      showPraise(w('gamePraise'), false);
      const s = document.getElementById('leGameStatus');
      if (s) { s.textContent = w('gameDone'); s.classList.remove('is-empty'); }
      refreshFooterNextCue(scr);
    };
    global.addEventListener('message', GAME.onMsg);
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
          if (isCorrect && typeof showPraise === 'function') showPraise(w('spotOn'), false);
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
        <div class="le-col">
          ${scr.image ? `<div class="passage-visual-box">
            <img src="${esc(scr.image)}" alt="${esc(scr.imageAlt || scr.title)}" />
          </div>` : ''}
          <div class="context-banner le-value-quote">
            <span>${esc(scr.quote)}</span>
            ${scr.guideAudio ? `<button type="button" class="audio-btn" id="valQuoteBtn">${esc(w('listen'))}</button>` : ''}
          </div>
        </div>
        <div class="le-col">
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
        showPraise(scr.praise || ch.tag || w('thanks'), false);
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

  // The share of final-check items solved, per objective: [{ objective_id, solved, total, share }]
  function objectiveShares() {
    const by = {};
    MASTERY_IDS.forEach((id) => {
      const d = getScreenDef(id);
      if (!d || !d.objective_id) return;
      const o = by[d.objective_id] || (by[d.objective_id] = { objective_id: d.objective_id, solved: 0, total: 0 });
      o.total += 1;
      if (STATE.mcq[id] && STATE.mcq[id].solved) o.solved += 1;
    });
    return Object.values(by).map((o) => Object.assign(o, { share: o.total ? o.solved / o.total : 1 }));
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
        <p class="le-gate-intro">
          ${esc(tx.intro || w('gateIntro'))}
        </p>
        ${
          !ms.checked
            ? `<button type="button" class="btn btn-accent" id="checkMasteryBtn">🎯 ${esc(tx.checkLabel || w('gateCheck'))}</button>`
            : ms.passedInitial
              ? `<div class="feedback-box ok le-gate-result">
                   <span>🏆</span>
                   <div><strong>${esc(tx.passTitle || w('passTitle'))}</strong> ${esc(tx.passBody || w('passBody'))}</div>
                 </div>`
              : `<div class="feedback-box hint le-gate-result">
                   <span>💛</span>
                   <div><strong>${esc(tx.almostTitle || w('almostTitle'))}</strong> ${esc(tx.almostBody || w('almostBody'))}</div>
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
        // objectiveMin (0–1, optional): each objective must also reach this share of its own final-check items,
        // so a total such as 8 of 9 cannot pass with an objective whose only item was missed (A5.3).
        const objOk = !(scr.objectiveMin > 0) || objectiveShares().every((o) => o.share >= scr.objectiveMin);
        ms.passedInitial = s >= threshold && objOk;

        if (ms.passedInitial) {
          ms.finalStatus = 'mastered_first_try';
          telemetry.setFinalMasteryResult({
            status: 'mastered_first_try',
            initial_score: s,
            initial_total: MASTERY_TOTAL,
            remedial_completed: false,
            recheck_passed: null
          });
          showPraise(w('masteryVerified'), false);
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
      <div class="remedial-split${scr.videoSrc || scr.image ? '' : ' is-solo'}">
        <div>
          ${scr.videoSrc ? `<div class="machine-media-frame le-remedial-media">
            <video id="remedialGuideVid" class="machine-media-el" src="${esc(scr.videoSrc)}" autoplay loop muted playsinline controls></video>
            ${tx.videoTag ? `<span class="machine-media-tag">${esc(tx.videoTag)}</span>` : ''}
          </div>` : (scr.image ? `<div class="machine-media-frame le-remedial-media"><img class="machine-media-el" src="${esc(scr.image)}" alt="${esc(scr.imageAlt || '')}" /></div>` : '')}
          <div class="le-remedial-hear">
            <button type="button" class="audio-btn" id="remedialHearGuideBtn">🔊 ${esc(tx.hearLabel || w('hearGuide'))}</button>
          </div>
        </div>
        <div class="remedial-steps-list">
          ${(scr.steps || []).map((st) => `
            <div class="remedial-step-item active-step" data-rstep="${st.num}">
              <span class="m-block le-key ${esc(st.cls)}">${esc(w('key', { n: st.num }))}</span>
              <strong class="le-key-title">${esc(st.title)}</strong>
              <div class="le-key-detail">${esc(st.detail)}</div>
            </div>
          `).join('')}
          <button type="button" class="btn btn-primary" id="remedialReadyBtn">
            ${ms.remedialReviewed ? '✓ ' + esc(tx.readyDone || w('readyDone')) : '✓ ' + esc(tx.ready || (nKeys === 1 ? w('readyOne') : w('ready', { n: nKeys })))}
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
      ? `<div class="le-recheck-slots">${global.LessonKit.slotsHtml((ms.recheckResults || []).length, bankItems.length, w('secondCheck'))}</div>`
      : '';

    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-remedial">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <h2 class="screen-title">${esc(scr.title)}</h2>
      <div class="le-recheck">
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
      b.innerHTML = optInner(opt);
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
          ? ((scr.text && scr.text.pass) || w('recheckPass'))
          : ((scr.text && scr.text.notYet) || w('recheckNotYet'));

        telemetry.setFinalMasteryResult({
          status: ms.finalStatus,
          initial_score: ms.initialScore,
          initial_total: MASTERY_TOTAL,
          remedial_completed: true,
          recheck_passed: ms.recheckPassed
        });
        if (ms.recheckPassed) {
          showPraise(w('masteredAfter'), false);
          playStudioAudio(scr.passAudio || 'recheck_pass', null, { mode: 'user' });
        } else {
          // not mastered: a warm, non-celebrating clip, never the finale celebration
          playStudioAudio(scr.notYetAudio || 'recheck_not_yet', null, { mode: 'user' });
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
    const fs = STATE.mastery.finalStatus;
    const mastered = !MASTERY_TOTAL || fs === 'mastered_first_try' || fs === 'mastered_after_remedial';
    const titleText = !mastered ? w('keepGoingTitle') : (lmsName ? w('wellDoneName', { name: lmsName }) : scr.title);
    const wb = scr.workbook || null;
    const note = scr.sourceNote ? ` (${esc(scr.sourceNote)})` : '';

    // Student screen shows ONLY celebratory qualitative Can-Do achievement + Celebration Stars + Workbook invitation (PEDAGOGY.md A6)
    body.innerHTML = `
      <div class="screen-head">
        <span class="stage-badge badge-mastery">${esc(scr.badge)}</span>
        <span class="cue-pill">${esc(scr.cue)}</span>
      </div>
      <div class="finale-hero-box">
        ${mastered ? '<div class="le-finale-stars" aria-hidden="true">🌟🏆🌟</div>' : ''}
        <h2 class="screen-title le-finale-title">${esc(titleText)}</h2>
        <p class="finale-message">
          ${wh(mastered ? 'completed' : 'keepGoing', { title: `<em>${esc(DATA.meta.title)}</em>`, note })}
        </p>
        ${mastered ? `<div class="finale-can-do-list">
          ${(scr.canDoSummary || []).map((line) => `<div class="finale-can-do-item">✓ ${esc(line)}</div>`).join('')}
        </div>` : ''}
        ${wb ? `<div class="wb-invite le-finale-wb">
          <span>📘</span>
          <span><strong>${esc(wb.label || w('nextPractice'))}</strong> ${esc(w('open'))} <em>${esc(wb.book)}</em> ${esc(wb.task || '')}</span>
        </div>` : ''}
        <div class="le-finale-actions">
          ${modernPointerHtml('finaleReportHand', 'right', 'guide-hand inline-hand')}
          <button type="button" class="btn btn-accent" id="openTeacherReportBtn">${esc(w('teacherReport'))}</button>
        </div>
      </div>
    `;
    body.querySelector('#openTeacherReportBtn').onclick = () => {
      STATE.drawerOpen = true;
      renderTelemetryDrawer();
    };
    if (mastered) startFinaleCelebration();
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
        mrHost.innerHTML = `<div class="report-status-banner mastered"><span>${esc(w('repFirst', { s: mr.initial_score, n: MASTERY_TOTAL }))}</span><span>${esc(w('repVerified'))}</span></div>`;
      } else if (mr.status === 'mastered_after_remedial') {
        mrHost.innerHTML = `<div class="report-status-banner mastered"><span>${esc(w('repAfter', { s: mr.initial_score, n: MASTERY_TOTAL }))}</span><span>${esc(w('repVerified'))}</span></div>`;
      } else {
        mrHost.innerHTML = `<div class="report-status-banner not-mastered"><span>${esc(w('repNot', { s: mr.initial_score, n: MASTERY_TOTAL }))}</span><span>${esc(w('repFollowUp'))}</span></div>`;
      }
    } else if (mrSec) {
      mrSec.hidden = true;
    }

    const statusLabel = { mastered: w('stMastered'), developing: w('stDeveloping'), needs_support: w('stNeedsSupport'), internalized: w('stInternalized'), not_started: w('stNotStarted') };
    document.getElementById('tdObjectivesList').innerHTML = snap.objectives.map((o) => `
      <div class="td-obj-row">
        <div class="le-td-row">
          <strong>${esc(o.code)}: ${esc((LANG === 'ar' && o.title_ar) || o.title_en || o.title_ar)}</strong>
          <span class="status-badge st-${esc(o.status)}">${esc(statusLabel[o.status] || o.status)} (${o.mastery_pct}%)</span>
        </div>
        <div class="le-td-meta">
          ${esc(w('attempts'))}: ${o.attempts_total} | ${esc(w('hints'))}: ${o.hints_used}
          ${o.misconceptions.length ? ' | ' + esc(w('flags')) + ': ' + o.misconceptions.map((m) => `${m.code}(×${m.count})`).join(', ') : ''}
        </div>
      </div>
    `).join('');

    const lastEvt = events[events.length - 1] || null;
    document.getElementById('tdLastEventJson').textContent = lastEvt ? JSON.stringify(lastEvt, null, 2) : w('noEvents');
    document.getElementById('tdSnapshotJson').textContent = JSON.stringify(snap, null, 2);
  }

  // --- Screen Dispatcher ---

  // Step 3 Mechanic A: Hadfield Stages 2 & 3 — Personalise My Card + Calm Word-Job Match
  function renderCurrentScreen() {
    const total = STATE.queue.length;
    const idx = STATE.cursor;
    const scr = getScreenDef(STATE.queue[idx]);
    const pct = Math.round(((idx + 1) / total) * 100);

    // Progress without scores (A6): a map of named stops when the data has one, otherwise a step label and bar
    if (DATA.progressMap && Array.isArray(DATA.progressMap.stops) && DATA.progressMap.stops.length > 1) {
      updateProgressMap(idx);
    } else {
      document.getElementById('progressLabel').textContent = `${CONFIG.progressLabel || w('progressLabel')} ${idx + 1} / ${total}`;
      document.getElementById('progressFill').style.width = pct + '%';
    }

    const card = document.getElementById('screenCard');
    const pathType = scr.pathType || (scr.isHots ? 'challenge' : scr.isMastery ? 'mastery' : 'core');
    const extraClass = typeof CONFIG.cardClass === 'function' ? CONFIG.cardClass(scr) : '';
    card.className = 'screen-card theme-' + pathType + (extraClass ? ' ' + extraClass : '');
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
    else body.innerHTML = `<div class="feedback-box hint"><span>⚠️</span><div>${wh('noRenderer', { type: `<code>${esc(scr.type)}</code>`, id: esc(scr.id) })}</div></div>`;

    const headBadge = body.querySelector('.screen-head .stage-badge');
    if (headBadge) headBadge.classList.add('badge-' + pathType);

    {
      const head = body.querySelector('.screen-head');
      const badgeEl = head && head.querySelector('.stage-badge');
      if (head && badgeEl) {
        const leftWrap = document.createElement('div');
        leftWrap.style.cssText = `display:inline-flex;align-items:center;gap:${CONFIG.headGap}px;flex-wrap:wrap;`;
        head.insertBefore(leftWrap, badgeEl);
        leftWrap.appendChild(badgeEl);
        const hasGuide = typeof CONFIG.hasGuideLine === 'function'
          ? Boolean(CONFIG.hasGuideLine(scr))
          : Boolean(scr.guideAudio && AUDIO_IDS.has(scr.guideAudio)) || Boolean(SCREENS[scr.type] && SCREENS[scr.type].selfGuided);
        const gBtn = document.createElement('button');
        gBtn.type = 'button';
        gBtn.id = 'guideReplayBtn';
        if (hasGuide) {
          gBtn.onclick = () => triggerScreenGuide(scr, true);
        } else {
          // No guide line on this screen: Noro stays as a quiet companion, not a replay button
          gBtn.classList.add('gs-home-quiet');
          gBtn.setAttribute('aria-label', w('companion'));
          gBtn.title = w('companion');
        }
        if (global.GuideSpark && typeof global.GuideSpark.attachHome === 'function') {
          if (hasGuide) { gBtn.setAttribute('aria-label', w('hearNoro')); gBtn.title = w('hearNoro'); }
          leftWrap.appendChild(gBtn);
          global.GuideSpark.attachHome(gBtn);   // keeps the label set here
        } else if (hasGuide) {
          gBtn.className = 'guide-pill-btn';
          gBtn.title = w('hearAgain');
          gBtn.setAttribute('aria-label', w('hearAgain'));
          gBtn.innerHTML = `<span class="guide-char-label"><span class="guide-char-idle">${esc(w('listen'))}</span></span>`;
          leftWrap.appendChild(gBtn);
        }
      }
    }

    const def = SCREENS[scr.type] || {};
    if (!def.noFooter) {
    const footer = document.createElement('div');
    footer.className = 'card-footer';
    const prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'btn btn-secondary';
    prev.textContent = w('back');
    prev.disabled = idx === 0;
    prev.onclick = () => navigate(-1);
    footer.appendChild(prev);

    if (CONFIG.slideNumbers) {
      // its place in the lesson file (booster screens after the main ones), so a teacher can point to a slide
      const boosterIds = Object.keys(DATA.adaptiveBoosters || {});
      const baseNo = DATA.screens.findIndex((d) => d.id === scr.id) + 1;
      const slideNo = baseNo > 0 ? baseNo : (boosterIds.indexOf(scr.id) >= 0 ? DATA.screens.length + boosterIds.indexOf(scr.id) + 1 : 0);
      if (slideNo > 0) {
        const no = document.createElement('span');
        no.className = 'slide-no';
        no.textContent = String(slideNo);
        no.title = w('slide', { n: slideNo });
        no.setAttribute('aria-label', w('slide', { n: slideNo }));
        footer.appendChild(no);
      }
    }

    if (idx < total - 1) {
      const readyNext = isScreenReadyForNext(scr);
      const nextWrap = document.createElement('div');
      nextWrap.className = 'next-wrap';
      if (readyNext) nextWrap.insertAdjacentHTML('beforeend', modernPointerHtml('footerNextHand', 'right', 'guide-hand'));
      const next = document.createElement('button');
      next.type = 'button';
      next.className = 'btn btn-primary' + (readyNext ? ' btn-next-ready' : '');
      next.textContent = w('continue');
      // the mastery gate and the second check cannot be skipped: their result decides what comes next (A5.3)
      if (!readyNext && (scr.type === 'mastery_gate' || scr.type === 'mastery_recheck')) {
        next.disabled = true;
        next.title = w('gateFirst');
      }
      // a screen may take the first Continue for itself (def.onContinue returns true when it did)
      next.onclick = () => { if (typeof def.onContinue === 'function' && def.onContinue(scr)) return; navigate(1); };
      nextWrap.appendChild(next);
      footer.appendChild(nextWrap);
    } else {
      const fin = document.createElement('button');
      fin.type = 'button';
      fin.className = 'btn btn-accent';
      fin.textContent = CONFIG.againLabel || w('again');
      fin.onclick = () => document.getElementById('tdResetBtn').click();
      footer.appendChild(fin);
    }
    card.appendChild(footer);
    }

    if (global.LessonKit) {
      global.LessonKit.placeTaskLine(body);
      global.LessonKit.watchTaskLines(card);
    }
    if (CONFIG.titleEntrance && global.gsap && !isReducedMotion() && lastAnimatedScreenId !== scr.id) {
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
    HOOKS.rendered.forEach((fn) => fn(scr, body));
    if (CONFIG.introMode === 'hold') holdForIntro();
    triggerScreenGuide(scr, false);
  }

  // --- Progress map (DATA.progressMap): named stops instead of "Step x / N" — progress without numbers (A6) ---
  //   progressMap: { stops: [{ label, start: screenId }, …], missionBreak: screenId, missions: ['Mission 1', 'Mission 2'] }
  function updateProgressMap(idx) {
    const pm = DATA.progressMap;
    const stops = pm.stops;
    const strip = document.querySelector('.progress-inner');
    const label = document.getElementById('progressLabel');
    if (!strip || !label) return;
    let map = document.getElementById('missionMap');
    if (!map) {
      strip.querySelectorAll('.progress-bar-bg').forEach((el) => { el.hidden = true; });
      map = document.createElement('div');
      map.id = 'missionMap';
      map.className = 'mmap';
      map.innerHTML = `<div class="mmap-track"><div class="mmap-fill" id="mmapFill"></div></div>` +
        stops.map((st, i) => `<div class="mmap-stop" data-i="${i}" style="left:${(i / (stops.length - 1)) * 100}%"><span class="mmap-dot"></span><span class="mmap-label">${esc(st.label)}</span></div>`).join('');
      label.insertAdjacentElement('afterend', map);
    }
    const starts = stops.map((st) => STATE.queue.indexOf(st.start));
    let cur = 0;
    starts.forEach((sIdx, i) => { if (sIdx >= 0 && idx >= sIdx) cur = i; });
    const segStart = starts[cur];
    const segEnd = cur < starts.length - 1 ? starts[cur + 1] : STATE.queue.length - 1;
    const within = segEnd > segStart ? Math.min(1, (idx - segStart) / (segEnd - segStart)) : 1;
    const frac = (cur + within) / (stops.length - 1);
    document.getElementById('mmapFill').style.transform = `scaleX(${Math.min(1, frac).toFixed(4)})`;
    map.querySelectorAll('.mmap-stop').forEach((el, i) => {
      el.classList.toggle('is-done', i < cur || (i === cur && idx === STATE.queue.length - 1));
      el.classList.toggle('is-now', i === cur);
    });
    const names = pm.missions || ['Mission 1', 'Mission 2'];
    const breakIdx = pm.missionBreak ? STATE.queue.indexOf(pm.missionBreak) : -1;
    label.textContent = breakIdx >= 0 && idx > breakIdx ? names[1] : names[0];
    map.setAttribute('aria-label', `${label.textContent}: ${stops[cur].label}`);
  }

  // --- Mission save point (SCORM suspend_data, localStorage fallback; ARCHITECTURE §4.14) ---
  // The save point also carries each objective's best item scores, so the final report covers both missions.
  // The bridge refuses (never cuts) text over 4,096 characters; then the smaller form is saved.
  const PROGRESS_KEY = 'ajyal_progress_' + (DATA.meta && DATA.meta.id ? DATA.meta.id : 'lesson');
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
  // A lesson in two missions (DATA.mission2Start) offers to go on from its save point
  function maybeOfferResume() {
    if (!DATA.mission2Start) return;
    const pr = loadProgress();
    if (!pr || pr.mission !== 2 || pr.completed || STATE.cursor !== 0) return;
    if (global.SCORM && global.SCORM.done && global.SCORM.done()) return;
    if (document.getElementById('resumeBanner')) return;
    const bar = document.createElement('div');
    bar.id = 'resumeBanner';
    bar.className = 'resume-banner';
    bar.setAttribute('role', 'dialog');
    bar.innerHTML = `<span>${esc(w('welcomeBack'))}</span>
      <button type="button" class="btn btn-accent" id="resumeGoBtn">${esc(w('continueM2'))}</button>
      <button type="button" class="btn btn-secondary" id="resumeStartBtn">${esc(w('startOver'))}</button>`;
    document.body.appendChild(bar);
    bar.querySelector('#resumeGoBtn').onclick = () => {
      bar.remove();
      if (pr.best && telemetry.restoreItemScores) telemetry.restoreItemScores(pr.best);
      telemetry.track({ stage_id: 'stage_4_practice', activity_id: 'mission_resume', action_type: 'mission_resumed', response_payload: { mission: 2 } });
      jumpToScreen(DATA.mission2Start);
    };
    bar.querySelector('#resumeStartBtn').onclick = () => bar.remove();
  }

  // --- Full screen (CONFIG.fullscreen 'toggle'): full screen after Start, with an exit / re-enter control ---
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
    b.setAttribute('aria-label', on ? w('fsExit') : w('fsEnter'));
    const lbl = document.getElementById('fsToggleLabel');
    if (lbl) lbl.textContent = on ? w('fsExit') : w('fsEnter');
    const path = b.querySelector('path');
    if (path) path.setAttribute('d', on ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5');
  }

  // --- Portal hand-over (CONFIG.introMode 'hold'): while the portal plays, everything around the first picture
  // ([data-intro-target]) waits at opacity 0; the portal reveals the picture in its own place, then the rest settles in ---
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

  function dismissIntro() {
    const f = document.getElementById('introF');
    STATE.introDone = true;
    if (CONFIG.introMode === 'hold') {
      if (CONFIG.fullscreen === 'toggle') {
        const fsBtn = document.getElementById('fsToggleBtn');
        const hudGroup = document.querySelector('.hud-group');
        if (fsBtn && hudGroup && !fsBtn.classList.contains('in-hud')) {
          fsBtn.classList.add('hud-btn', 'in-hud');
          hudGroup.insertBefore(fsBtn, hudGroup.firstChild);
        }
        syncFsToggle();
      }
      if (f && !f.hidden) {
        f.classList.add('fade-out');
        setTimeout(() => { f.hidden = true; }, 540);
        releaseIntroHold(0.36);
      } else {
        releaseIntroHold(0);
      }
    } else if (f) {
      f.classList.add('fade-out');
      setTimeout(() => { f.hidden = true; }, 290);
    }
    telemetry.track({ stage_id: 'stage_1_hook', activity_id: 'portal_intro', action_type: 'intro_completed' });
    HOOKS.introDone.forEach((fn) => fn());
    maybeOfferResume();
    if (typeof onSituationIntroDone === 'function') {
      if (CONFIG.introHandoffMs > 0) {
        machineTimers.push(setTimeout(() => { if (typeof onSituationIntroDone === 'function') onSituationIntroDone(); }, CONFIG.introHandoffMs));
      } else {
        onSituationIntroDone();
      }
    } else if (CONFIG.introMode !== 'hold') {
      triggerScreenGuide(getScreenDef(STATE.queue[STATE.cursor]), false);
    }
  }

  function init() {
    if (global.LessonFrame) global.LessonFrame.mount({ stage: '#lfStage' });
    if (CONFIG.audioIds) AUDIO_IDS = new Set(CONFIG.audioIds);
    resetState();
    if (/[?&]teacher=1(?:&|$)/.test(global.location.search || '')) {
      document.body.classList.add('teacher-mode');
    }
    const fsBtn = document.getElementById('fsToggleBtn');
    if (fsBtn && CONFIG.fullscreen === 'toggle') {
      fsBtn.onclick = () => { if (fsElement()) exitFullscreen(); else enterFullscreen(); };
      global.__ajyalEnterFullscreen = () => {
        STATE.fsOffered = true;
        if (fsSupported()) enterFullscreen();
        syncFsToggle();
      };
      document.addEventListener('fullscreenchange', syncFsToggle);
      document.addEventListener('webkitfullscreenchange', syncFsToggle);
    } else if (fsBtn) {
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
        if (CONFIG.introMode === 'hold') {
          clearAsyncVisuals();
          STATE.introDone = false;
        }
        f.hidden = false;
        f.classList.remove('fade-out');
        if (CONFIG.introMode === 'hold') holdForIntro();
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
      HOOKS.reset.forEach((fn) => fn());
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
    if (STATE.introDone) maybeOfferResume();
  }

  const CORE_RENDERERS = {
    mcq: renderMcqScreen,
    check: renderCheckScreen,
    concept: renderConceptScreen,
    speak: renderSpeakScreen,
    interactive_video: renderInteractiveVideo,
    game_embed: renderGameEmbed,
    ajyal_reader: renderAjyalReaderScreen,
    value: renderValueScreen,
    mastery_gate: renderMasteryGate,
    mastery_remedial: renderMasteryRemedial,
    mastery_recheck: renderMasteryRecheck,
    finale: renderFinale
  };

  // --- What a lesson's own code may use (LessonEngine.extend) ---
  const E = {
    version: '1.8.0',
    STATE, DATA, telemetry, machineTimers,
    esc, isReducedMotion, startTimer, elapsedMs, getScreenDef, getSvgIcon, modernPointerHtml, orderedOptions,
    playStudioAudio, addModelAudio, stopAllAudio, showPraise, triggerScreenGuide, refreshFooterNextCue, isScreenReadyForNext,
    renderCurrentScreen, navigate, renderTelemetryDrawer, clearAsyncVisuals,
    saveProgress, loadProgress, jumpToScreen,
    registerScreen(type, def) {
      if (!type || !def || typeof def.render !== 'function') throw new Error('LessonEngine.registerScreen needs a type and render(body, scr)');
      SCREENS[type] = def;
    },
    addState(fn) { if (typeof fn === 'function') STATE_MAKERS.push(fn); },
    addIcons(map) { Object.assign(ICONS, map || {}); },
    on(name, fn) {
      if (!HOOKS[name]) throw new Error('LessonEngine.on: unknown hook ' + name + ' (' + Object.keys(HOOKS).join(', ') + ')');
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
