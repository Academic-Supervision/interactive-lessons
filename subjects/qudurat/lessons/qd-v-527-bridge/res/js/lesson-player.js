/* =====================================================================
   Lesson Player — الدرس 527 · جملة الربط (qd-v-527-bridge)
   Built on:
   - Ajyal Lesson Frame v1.0.0 (LessonFrame.mount / apply / autoFit)
   - Guide Spark v3.3.0-noro (GuideSpark.attachHome / hold / say / done / cancel)
   - NoroAdult overlay (calm high-school mentor tuning)
   - GSAP purposeful adult motion (strict prefers-reduced-motion compliance)
   - LessonKit v1.0.0 (order / slotsHtml)
   - SCORM 1.2 bridge v2.0.1 (saveProgress at save point, report once at end)
   ===================================================================== */
(function (global) {
  'use strict';

  var DATA = global.LESSON_DATA;
  if (!DATA) return;

  var telemetry = global.AjyalTelemetry.create(DATA);

  var STUDIO_AUDIO_IDS = new Set([
    'guide_scr_cover',
    'guide_scr_hook_ccq',
    'guide_scr_skill_card',
    'guide_scr_diagram_steps',
    'guide_scr_mindmap_relations',
    'guide_scr_example_direction',
    'guide_scr_example_narrowing',
    'guide_scr_diagram_distractors',
    'guide_scr_bridge_sim',
    'guide_scr_drill_1',
    'guide_scr_drill_2',
    'guide_scr_drill_3',
    'guide_scr_values',
    'guide_scr_mastery_check',
    'guide_scr_mastery_remedial',
    'guide_scr_summary',
    'hint_hook_ccq',
    'hint_drill_1',
    'hint_drill_2',
    'hint_drill_3',
    'hint_sim_retry',
    'praise_1',
    'praise_2',
    'praise_3',
    'praise_4'
  ]);

  var PRAISE_CLIPS = ['praise_1', 'praise_2', 'praise_3', 'praise_4'];
  var praiseCursor = 0;

  var STATE = {
    idx: 0,
    soundOn: true,
    teacherMode: /[?&]teacher=1\b/.test(global.location.search),
    mindmapIdx: 0,
    activeStepIdx: 0,
    examplePredicted: {}, // screenId -> { done, pickedId, ok }
    narrowStage: 1,       // 1 = broad (2 survive), 2 = narrow (1 survives)
    distRevealed: {},     // idx -> true
    distWrongGuess: {},   // idx -> lastWrongName
    simCaseIdx: 0,
    simDir: 'fwd',
    simPred: 'broad',
    simTested: false,
    simCompletedCases: {},
    mcqState: {},         // screenId -> { attempts, solved, selectedId, feedback, isOk }
    valuesCommitted: false,
    mastery: {
      qIdx: 0,
      answers: {},        // num -> { optId, isCorrect, objective }
      initialDone: false,
      initialScore: 0,
      initialTotal: 20,
      missedNums: [],
      recheckActive: false,
      recheckIdx: 0,
      recheckAnswers: {},
      finalStatus: null
    },
    showReview: false,
    scormReported: false,
    activeAudio: null,
    audioTimers: [],
    screenTweens: []
  };

  var ARABIC_LETTERS = ['أ', 'ب', 'ج', 'د'];
  var ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

  function toArNum(n) {
    return String(n).replace(/\d/g, function (d) { return ARABIC_DIGITS[Number(d)]; });
  }

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isReducedMotion() {
    return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function hasGsap() {
    return Boolean(global.gsap) && !isReducedMotion();
  }

  function trackTween(t) {
    if (t) STATE.screenTweens.push(t);
    return t;
  }

  function clearMotionAndTimers() {
    STATE.audioTimers.forEach(function (id) { clearTimeout(id); });
    STATE.audioTimers = [];
    STATE.screenTweens.forEach(function (t) {
      try { if (t && t.kill) t.kill(); } catch (e) {}
    });
    STATE.screenTweens = [];
  }

  function later(fn, ms) {
    var id = setTimeout(fn, ms);
    STATE.audioTimers.push(id);
    return id;
  }

  function handCueHtml() {
    return '<span class="hand-cue" aria-hidden="true"><span class="hand-cue-dot"></span></span>';
  }

  function splitPair(str) {
    var parts = String(str || '').split(':');
    return parts.length >= 2 ? [parts[0].trim(), parts.slice(1).join(':').trim()] : [String(str || ''), ''];
  }

  function svgIco(kind) {
    var map = {
      clock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
      compass: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
      filter: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>',
      shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
      doc: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
      check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"/></svg>'
    };
    return map[kind] || map.check;
  }

  function screenList() {
    var map = {};
    DATA.screens.forEach(function (s) { map[s.id] = s; });
    return DATA.screenOrder.map(function (id) { return map[id]; }).filter(Boolean);
  }

  function currentScreen() {
    return screenList()[STATE.idx] || DATA.screens[0];
  }

  /* ---------------- Audio, Audio-Synced Cues & GuideSpark Wiring ---------------- */
  function stopAudio(keepSpark) {
    if (STATE.activeAudio) {
      try { STATE.activeAudio.pause(); } catch (e) {}
      STATE.activeAudio = null;
    }
    if (global.GuideSpark) {
      if (keepSpark) global.GuideSpark.interrupt();
      else global.GuideSpark.cancel();
    }
  }

  function nextPraiseClip() {
    var id = PRAISE_CLIPS[praiseCursor % PRAISE_CLIPS.length];
    praiseCursor += 1;
    return id;
  }

  /**
   * Schedule cues synced to audio.currentTime when audio plays, with graceful timer fallback
   * when sound is muted, autoplay is blocked, or prefers-reduced-motion is enabled.
   * cues: Array of { at: seconds, run: function() }
   */
  function bindAudioCues(audio, cues) {
    if (!cues || !cues.length) return;
    if (isReducedMotion()) {
      cues.forEach(function (c) { c.run(true); });
      return;
    }
    var fired = cues.map(function () { return false; });
    var usingAudio = false;

    function fireDue(sec) {
      cues.forEach(function (c, i) {
        if (!fired[i] && sec >= c.at) {
          fired[i] = true;
          c.run(false);
        }
      });
    }

    function fallbackTimers() {
      if (usingAudio) return;
      cues.forEach(function (c, i) {
        if (!fired[i]) {
          later(function () {
            if (!fired[i]) {
              fired[i] = true;
              c.run(false);
            }
          }, Math.max(0, Math.round(c.at * 1000)));
        }
      });
    }

    if (audio) {
      audio.addEventListener('playing', function () {
        usingAudio = true;
        fireDue(audio.currentTime || 0);
      });
      audio.addEventListener('timeupdate', function () {
        if (usingAudio) fireDue(audio.currentTime || 0);
      });
      audio.addEventListener('ended', function () {
        cues.forEach(function (c, i) {
          if (!fired[i]) { fired[i] = true; c.run(false); }
        });
      });
      audio.addEventListener('error', fallbackTimers);
      // If autoplay doesn't start within 450ms, run calm fallback timers so elements never stay hidden
      later(function () {
        if (!usingAudio) fallbackTimers();
      }, 450);
    } else {
      fallbackTimers();
    }
  }

  function playClip(clipId, form, opts) {
    opts = opts || {};
    var cues = opts.cues || null;
    var holdPointer = Boolean(opts.holdPointer);

    if (STATE.soundOn && clipId && STUDIO_AUDIO_IDS.has(clipId)) {
      stopAudio(true);
      if (global.GuideSpark && holdPointer) global.GuideSpark.hold();
      var audio = new Audio('audio/' + clipId + '.mp3');
      STATE.activeAudio = audio;
      bindAudioCues(audio, cues);

      audio.addEventListener('playing', function () {
        if (global.GuideSpark) {
          global.GuideSpark.say({
            form: global.GuideSpark.formFor(clipId, opts.text || '', { screenType: opts.screenType || '', override: form }),
            audio: audio,
            clipId: clipId
          });
        }
      });
      audio.addEventListener('ended', function () {
        if (STATE.activeAudio === audio) STATE.activeAudio = null;
        if (global.GuideSpark) global.GuideSpark.done();
      });
      audio.addEventListener('error', function () {
        if (STATE.activeAudio === audio) STATE.activeAudio = null;
        if (global.GuideSpark) global.GuideSpark.cancel();
      });
      var p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () {
          if (STATE.activeAudio === audio) STATE.activeAudio = null;
          if (global.GuideSpark) global.GuideSpark.cancel();
          if (cues) bindAudioCues(null, cues);
        });
      }
      return;
    }

    if (cues) bindAudioCues(null, cues);
    if (global.NoroAdult && form) {
      global.NoroAdult.cueMentor(form, form === 'mastery' ? 0 : 1600);
    }
  }

  function playGuideClip(scr, cues, overrideForm) {
    if (!scr) return;
    var clipId = scr.voiceClipId || ('guide_' + scr.id);
    var form = overrideForm || (DATA.guideForms && DATA.guideForms[clipId]) || 'speaking';
    playClip(clipId, form, {
      text: scr.guideIntro || '',
      screenType: scr.type,
      holdPointer: true,
      cues: cues
    });
  }

  function attachHeaderNoro(card, scr) {
    var slot = card.querySelector('.lf-noro-slot');
    if (!slot || !global.GuideSpark) return;
    slot.innerHTML = '';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'guideReplayBtn';
    btn.setAttribute('aria-label', 'إعادة الاستماع إلى إرشاد نورو');
    btn.title = 'إعادة الاستماع إلى الإرشاد';
    btn.addEventListener('click', function () {
      playGuideClip(scr);
    });
    slot.appendChild(btn);
    global.GuideSpark.attachHome(btn);
  }

  /* ---------------- GSAP Micro-Motion Helpers ---------------- */
  function animateScreenEntrance(card) {
    if (!hasGsap() || !card) return;
    trackTween(global.gsap.fromTo(
      card,
      { opacity: 0.4, y: 12 },
      { opacity: 1, y: 0, duration: 0.36, ease: 'power2.out', clearProps: 'transform,opacity' }
    ));
  }

  function animateRevealEl(el, fromVars) {
    if (!el) return;
    if (!hasGsap()) {
      el.style.opacity = '1';
      el.style.transform = 'none';
      return;
    }
    var from = Object.assign({ opacity: 0, y: 12 }, fromVars || {});
    trackTween(global.gsap.fromTo(
      el,
      from,
      { opacity: 1, y: 0, x: 0, scale: 1, duration: 0.42, ease: 'power2.out', clearProps: 'transform' }
    ));
  }

  function animateRightWrong(el, isOk) {
    if (!hasGsap() || !el) return;
    if (isOk) {
      trackTween(global.gsap.fromTo(
        el,
        { scale: 0.98 },
        { scale: 1.02, duration: 0.16, yoyo: true, repeat: 1, ease: 'power2.out', clearProps: 'transform' }
      ));
    } else {
      trackTween(global.gsap.fromTo(
        el,
        { x: 0 },
        { keyframes: [{ x: -6, duration: 0.06 }, { x: 6, duration: 0.07 }, { x: -4, duration: 0.06 }, { x: 4, duration: 0.06 }, { x: 0, duration: 0.06 }], ease: 'power1.inOut', clearProps: 'transform' }
      ));
    }
  }

  /* ---------------- Real Arabic SVG Diagrams (Requirement ب) ---------------- */
  function stepsFlowSvg() {
    return (
      '<svg class="diagram-svg" viewBox="0 0 540 320" role="img" aria-label="مخطط خطوات بناء جملة الربط">' +
      '<defs>' +
      '<marker id="arrL" viewBox="0 0 10 10" refX="2" refY="5" markerWidth="7" markerHeight="7" orient="auto">' +
      '<path d="M8,1 L2,5 L8,9" fill="none" stroke="#1f4fbf" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</marker>' +
      '<marker id="arrD" viewBox="0 0 10 10" refX="5" refY="8" markerWidth="7" markerHeight="7" orient="auto">' +
      '<path d="M1,2 L5,8 L9,2" fill="none" stroke="#1f4fbf" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</marker>' +
      '</defs>' +
      '<g class="svg-step" data-svg-step="0">' +
      '<rect x="295" y="18" width="225" height="66" rx="14" fill="#e8eefb" stroke="#1f4fbf" stroke-width="2"/>' +
      '<text x="407" y="45" text-anchor="middle" font-size="16" font-weight="700" fill="#173c93">١. اقرأ الزوج وحدّد الأولى</text>' +
      '<text x="407" y="68" text-anchor="middle" font-size="13" fill="#44526a">قبل النظر في الخيارات</text>' +
      '</g>' +
      '<g class="svg-step" data-svg-step="1">' +
      '<line x1="293" y1="51" x2="249" y2="51" stroke="#1f4fbf" stroke-width="2.2" marker-end="url(#arrL)"/>' +
      '<rect x="20" y="18" width="225" height="66" rx="14" fill="#f4f7fd" stroke="#1f4fbf" stroke-width="2"/>' +
      '<text x="132" y="45" text-anchor="middle" font-size="16" font-weight="700" fill="#173c93">٢. صُغ جملة ربط تامة</text>' +
      '<text x="132" y="68" text-anchor="middle" font-size="13" fill="#44526a">الأولى ← [فعل العلاقة] ← الثانية</text>' +
      '</g>' +
      '<g class="svg-step" data-svg-step="2">' +
      '<line x1="132" y1="86" x2="132" y2="128" stroke="#1f4fbf" stroke-width="2.2" marker-end="url(#arrD)"/>' +
      '<rect x="20" y="132" width="500" height="66" rx="14" fill="#ffffff" stroke="#1f4fbf" stroke-width="2"/>' +
      '<text x="270" y="159" text-anchor="middle" font-size="16" font-weight="700" fill="#14213a">٣. جرّب الجملة بالاتجاه نفسه على كل خيار</text>' +
      '<text x="270" y="182" text-anchor="middle" font-size="13" fill="#44526a">ضع الكلمة الأولى من الخيار في أول الجملة دائماً</text>' +
      '</g>' +
      '<g class="svg-step" data-svg-step="3">' +
      '<line x1="390" y1="200" x2="390" y2="236" stroke="#0d7a53" stroke-width="2.2"/>' +
      '<line x1="150" y1="200" x2="150" y2="236" stroke="#a35400" stroke-width="2.2"/>' +
      '<rect x="285" y="238" width="235" height="64" rx="14" fill="#e4f4ec" stroke="#0d7a53" stroke-width="2"/>' +
      '<text x="402" y="264" text-anchor="middle" font-size="15" font-weight="700" fill="#0d7a53">صلح خيار واحد فقط</text>' +
      '<text x="402" y="286" text-anchor="middle" font-size="13" fill="#14213a">هذا هو الجواب الصحيح</text>' +
      '<rect x="20" y="238" width="245" height="64" rx="14" fill="#fdf1e1" stroke="#a35400" stroke-width="2"/>' +
      '<text x="142" y="264" text-anchor="middle" font-size="15" font-weight="700" fill="#a35400">٤. صلح خياران أو أكثر</text>' +
      '<text x="142" y="286" text-anchor="middle" font-size="13" fill="#14213a">الجملة واسعة ← أضف قيداً يضيّقها</text>' +
      '</g>' +
      '</svg>'
    );
  }

  function mindmapSvg() {
    return (
      '<svg class="diagram-svg mindmap-svg" viewBox="0 0 540 240" role="img" aria-label="خريطة ذهنية لأنواع العلاقات في التناظر اللفظي">' +
      '<path class="mm-path" data-mm-group="إنتاج وأثر" d="M270,56 C270,92 440,80 440,116" fill="none" stroke="#1f4fbf" stroke-width="2.4"/>' +
      '<path class="mm-path" data-mm-group="تصنيف وتركيب" d="M270,56 L270,116" fill="none" stroke="#1f4fbf" stroke-width="2.4"/>' +
      '<path class="mm-path" data-mm-group="وظيفة ومكان" d="M270,56 C270,92 100,80 100,116" fill="none" stroke="#1f4fbf" stroke-width="2.4"/>' +
      '<g class="mm-hub">' +
      '<rect x="175" y="10" width="190" height="46" rx="23" fill="#0a1544"/>' +
      '<text x="270" y="39" text-anchor="middle" font-size="18" font-weight="700" fill="#ffffff">أنواع جمل الربط</text>' +
      '</g>' +
      '<g class="mm-branch" data-mm-group="إنتاج وأثر">' +
      '<rect x="360" y="116" width="160" height="108" rx="14" fill="#e8eefb" stroke="#1f4fbf" stroke-width="1.8"/>' +
      '<text x="440" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#173c93">إنتاج وأثر</text>' +
      '<text x="440" y="168" text-anchor="middle" font-size="14" fill="#14213a">يصنع · يسبب</text>' +
      '<text x="440" y="192" text-anchor="middle" font-size="14" fill="#14213a">يُصنع من</text>' +
      '</g>' +
      '<g class="mm-branch" data-mm-group="تصنيف وتركيب">' +
      '<rect x="190" y="116" width="160" height="108" rx="14" fill="#f4f7fd" stroke="#1f4fbf" stroke-width="1.8"/>' +
      '<text x="270" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#173c93">تصنيف وتركيب</text>' +
      '<text x="270" y="168" text-anchor="middle" font-size="14" fill="#14213a">جزء من · نوع من</text>' +
      '<text x="270" y="192" text-anchor="middle" font-size="14" fill="#14213a">يتّصف دائماً بـ</text>' +
      '</g>' +
      '<g class="mm-branch" data-mm-group="وظيفة ومكان">' +
      '<rect x="20" y="116" width="160" height="108" rx="14" fill="#e8eefb" stroke="#1f4fbf" stroke-width="1.8"/>' +
      '<text x="100" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#173c93">وظيفة ومكان</text>' +
      '<text x="100" y="168" text-anchor="middle" font-size="14" fill="#14213a">يُستعمل لـ · يحمي</text>' +
      '<text x="100" y="192" text-anchor="middle" font-size="14" fill="#14213a">يعيش في</text>' +
      '</g>' +
      '</svg>'
    );
  }

  function similarRelationsSvg() {
    var rows = [
      { aTag: 'جزء من', aTxt: 'الغصن جزء من الشجرة', bTag: 'نوع من', bTxt: 'الذهب نوع من المعادن (ليس قطعة منفصلة)' },
      { aTag: 'غطاء حماية', aTxt: 'شوك القنفذ · صدفة السلحفاة', bTag: 'غطاء زينة', bTxt: 'ريش الطاووس (يُكشف بقيد الوظيفة)' },
      { aTag: 'صفة لازمة', aTxt: 'الفحم أسود · العسل حلو دائماً', bTag: 'صفة عارضة', bTxt: 'الشاي قد يُحلّى وقد لا يُحلّى' }
    ];
    return (
      '<div class="simrel-board" role="region" aria-label="الفرق بين العلاقات المتشابهة">' +
      '<h3 class="simrel-board-title">كيف نميّز بين العلاقات المتشابهة؟</h3>' +
      rows.map(function (r) {
        return '<div class="simrel-card simrel-row">' +
          '<div class="simrel-line"><span class="simrel-badge is-a">' + r.aTag + '</span><span>' + r.aTxt + '</span></div>' +
          '<div class="simrel-line"><span class="simrel-badge is-b">' + r.bTag + '</span><span>' + r.bTxt + '</span></div>' +
          '</div>';
      }).join('') +
      '</div>'
    );
  }

  /* ---------------- Slide Header Builder ---------------- */
  function headHtml(scr, extraTagClass) {
    var tagCls = 'lf-tag' + (extraTagClass ? ' ' + extraTagClass : '');
    return (
      '<header class="lf-head">' +
      '<div class="lf-head-row">' +
      '<div class="lf-head-meta">' +
      '<span class="' + tagCls + '">' + esc(scr.tag || scr.stage) + '</span>' +
      '<h2 class="lf-title">' + esc(scr.title) + '</h2>' +
      (scr.cue ? '<p class="lf-task">' + esc(scr.cue) + '</p>' : '') +
      '</div>' +
      '<div class="lf-noro-slot"></div>' +
      '</div>' +
      '</header>'
    );
  }

  /* ---------------- Renderers by Screen Type ---------------- */
  function renderCover(card, scr) {
    card.innerHTML =
      '<div class="lf-main">' +
      '<div class="cover-grid">' +
      '<div class="cover-copy">' +
      '<div class="lf-ribbon" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
      '<div class="lf-head-row">' +
      '<div class="lf-head-meta">' +
      '<span class="lf-tag">' + esc(scr.tag) + '</span>' +
      '<h2 class="lf-title">' + esc(scr.title) + '</h2>' +
      '</div>' +
      '<div class="lf-noro-slot"></div>' +
      '</div>' +
      '<p class="cover-lead" data-stage="lead">جملة قصيرة تصوغها قبل الخيارات تحفظ وقتك وتكشف العلاقة الدقيقة فوراً.</p>' +
      '<div class="cover-kpi-grid">' +
      '<div class="cover-kpi" data-stage="fact-0"><span class="cover-kpi-ico">' + svgIco('clock') + '</span><strong>دقيقة للسؤال</strong><span>ثوانٍ للجملة وتوفير للباقي</span></div>' +
      '<div class="cover-kpi" data-stage="fact-1"><span class="cover-kpi-ico">' + svgIco('compass') + '</span><strong>ضبط الاتجاه</strong><span>الكلمة الأولى دائماً أولاً</span></div>' +
      '<div class="cover-kpi" data-stage="fact-2"><span class="cover-kpi-ico">' + svgIco('filter') + '</span><strong>قيد التضييق</strong><span>يفصل بين الخيارين المتقاربين</span></div>' +
      '</div>' +
      '<div class="hand-cue-anchor"><button type="button" class="lf-btn lf-btn-next" id="coverStartBtn">ابدأ الدرس ' + handCueHtml() + '</button></div>' +
      '</div>' +
      '<div class="lf-media cover-media" data-stage="media">' +
      '<img src="' + esc(scr.image) + '" alt="' + esc(scr.imageAlt) + '" />' +
      '</div>' +
      '</div>' +
      '</div>';

    card.querySelector('#coverStartBtn').addEventListener('click', function () { goNext(); });

    var stageEls = card.querySelectorAll('[data-stage]');
    if (hasGsap()) global.gsap.set(stageEls, { opacity: 0, y: 12 });

    return [
      { at: 0.1, run: function () { animateRevealEl(card.querySelector('[data-stage="media"]'), { y: 8, scale: 0.98 }); } },
      { at: 0.5, run: function () { animateRevealEl(card.querySelector('[data-stage="lead"]')); } },
      { at: 2.2, run: function () { animateRevealEl(card.querySelector('[data-stage="fact-0"]')); } },
      { at: 3.8, run: function () { animateRevealEl(card.querySelector('[data-stage="fact-1"]')); } },
      { at: 5.2, run: function () { animateRevealEl(card.querySelector('[data-stage="fact-2"]')); } }
    ];
  }

  function renderFocus(card, scr) {
    card.innerHTML =
      headHtml(scr) +
      '<div class="lf-main">' +
      '<div class="focus-stack">' +
      '<p class="lf-focus-line" data-stage="focus-line">' + esc(scr.focusLine) + '</p>' +
      '<div class="formula-bar" data-stage="focus-def">' +
      '<span class="formula-node">الكلمة الأولى</span>' +
      '<span class="formula-arrow" aria-hidden="true">←</span>' +
      '<span class="formula-node is-verb">فعل العلاقة / القيد</span>' +
      '<span class="formula-arrow" aria-hidden="true">←</span>' +
      '<span class="formula-node">الكلمة الثانية</span>' +
      '</div>' +
      '<div class="focus-question-pill" data-stage="focus-q">' + esc(scr.keyQuestion) + ' ' + handCueHtml() + '</div>' +
      '<div class="focus-pillars">' +
      scr.pillars.map(function (p, i) {
        var ico = i === 0 ? svgIco('compass') : svgIco('filter');
        return '<div class="pillar-card" data-stage="pillar-' + i + '"><span class="pillar-ico">' + ico + '</span><div><strong>' + esc(p.label) + '</strong><p>' + esc(p.desc) + '</p></div></div>';
      }).join('') +
      '</div>' +
      '</div>' +
      '</div>';

    var stageEls = card.querySelectorAll('[data-stage]');
    if (hasGsap()) global.gsap.set(stageEls, { opacity: 0, y: 14 });

    return [
      { at: 0.2, run: function () { animateRevealEl(card.querySelector('[data-stage="focus-line"]')); } },
      { at: 2.0, run: function () { animateRevealEl(card.querySelector('[data-stage="focus-def"]')); } },
      { at: 4.0, run: function () { animateRevealEl(card.querySelector('[data-stage="focus-q"]'), { scale: 0.96, y: 8 }); } },
      { at: 5.8, run: function () { animateRevealEl(card.querySelector('[data-stage="pillar-0"]')); } },
      { at: 7.0, run: function () { animateRevealEl(card.querySelector('[data-stage="pillar-1"]')); } }
    ];
  }

  function renderConcept(card, scr) {
    /* ---- (ب) 4-Step Bridge Diagram: step-by-step synced with audio ---- */
    if (scr.diagramKind === 'steps') {
      card.innerHTML =
        headHtml(scr) +
        '<div class="lf-main">' +
        '<div class="steps-list">' +
        scr.steps.map(function (st, i) {
          return '<div class="step-row" data-step-idx="' + i + '" tabindex="0" role="button">' +
            '<span class="step-num">' + esc(st.n) + '</span>' +
            '<div><strong>' + esc(st.head) + (i === 0 ? handCueHtml() : '') + '</strong><p>' + esc(st.body) + '</p></div>' +
            '</div>';
        }).join('') +
        '<div class="callout-tip" data-stage="tip">' + esc(scr.tip) + '</div>' +
        '</div>' +
        '<div class="lf-aside"><div class="diagram-box">' + stepsFlowSvg() + '</div></div>' +
        '</div>';

      var rows = Array.from(card.querySelectorAll('.step-row'));
      var svgSteps = Array.from(card.querySelectorAll('.svg-step'));
      var tipEl = card.querySelector('[data-stage="tip"]');

      function highlightStep(idx, reveal) {
        STATE.activeStepIdx = idx;
        rows.forEach(function (r, i) { r.classList.toggle('is-active', i === idx); });
        if (reveal) {
          animateRevealEl(rows[idx], { x: 14, y: 0 });
          animateRevealEl(svgSteps[idx], { y: 10 });
        } else if (hasGsap() && svgSteps[idx]) {
          trackTween(global.gsap.fromTo(svgSteps[idx], { opacity: 0.72 }, { opacity: 1, duration: 0.25 }));
        }
      }

      rows.forEach(function (row, i) {
        row.addEventListener('click', function () { highlightStep(i, false); });
        row.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); highlightStep(i, false); }
        });
      });

      if (hasGsap()) {
        global.gsap.set(rows, { opacity: 0, x: 14 });
        global.gsap.set(svgSteps, { opacity: 0, y: 10 });
        global.gsap.set(tipEl, { opacity: 0, y: 10 });
      }

      return [
        { at: 0.2, run: function () { highlightStep(0, true); } },
        { at: 2.0, run: function () { highlightStep(1, true); } },
        { at: 3.8, run: function () { highlightStep(2, true); } },
        { at: 5.6, run: function () { highlightStep(3, true); } },
        { at: 6.9, run: function () { animateRevealEl(tipEl); } }
      ];
    }

    /* ---- (ج) Mind Map: grows from center & opens branch examples on tap ---- */
    if (scr.diagramKind === 'mindmap') {
      var active = scr.relations[STATE.mindmapIdx] || scr.relations[0];
      card.innerHTML =
        headHtml(scr) +
        '<div class="lf-main">' +
        '<div class="diagram-box">' +
        mindmapSvg() +
        '<div class="rel-detail-card" id="relDetailCard">' +
        '<span class="lf-tag" id="rdTag">' + esc(active.group) + ' · ' + esc(active.rel) + '</span>' +
        '<div class="rd-formula" id="rdFormula">' +
        '<span class="rd-chip">' + esc(splitPair(active.pair)[0]) + '</span>' +
        '<span class="rd-chip is-rel">' + esc(active.rel) + '</span>' +
        '<span class="rd-chip">' + esc(splitPair(active.pair)[1]) + '</span>' +
        '</div>' +
        '<div class="rd-sent" id="rdSent">' + esc(active.sentence) + '</div>' +
        '</div>' +
        '</div>' +
        '<div class="lf-aside">' +
        '<div class="mindmap-grid">' +
        scr.relations.map(function (r, i) {
          return '<button type="button" class="rel-node' + (i === STATE.mindmapIdx ? ' is-active' : '') + '" data-ri="' + i + '">' +
            '<span class="rn-group">' + esc(r.group) + (i === 0 ? handCueHtml() : '') + '</span>' +
            '<span class="rn-rel">' + esc(r.rel) + '</span>' +
            '<span class="rn-pair">' + esc(r.pair) + '</span>' +
            '</button>';
        }).join('') +
        '</div>' +
        '<div class="callout-tip" style="margin-top:12px;">' + esc(scr.note) + '</div>' +
        '</div>' +
        '</div>';

      function highlightBranch(groupName) {
        card.querySelectorAll('.mm-branch').forEach(function (g) {
          var on = g.getAttribute('data-mm-group') === groupName;
          g.style.opacity = on ? '1' : '0.58';
        });
      }
      highlightBranch(active.group);

      // Update detail card smoothly in-place without resetting the mind map SVG
      card.querySelectorAll('.rel-node').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = Number(btn.getAttribute('data-ri'));
          STATE.mindmapIdx = idx;
          var r = scr.relations[idx];
          card.querySelectorAll('.rel-node').forEach(function (b, bi) {
            b.classList.toggle('is-active', bi === idx);
          });
          var dc = card.querySelector('#relDetailCard');
          card.querySelector('#rdTag').textContent = r.group + ' · ' + r.rel;
          var sp = splitPair(r.pair);
          card.querySelector('#rdFormula').innerHTML =
            '<span class="rd-chip">' + esc(sp[0]) + '</span>' +
            '<span class="rd-chip is-rel">' + esc(r.rel) + '</span>' +
            '<span class="rd-chip">' + esc(sp[1]) + '</span>';
          card.querySelector('#rdSent').textContent = r.sentence;
          highlightBranch(r.group);
          animateRevealEl(dc, { y: 8, opacity: 0.3 });
        });
      });

      var hub = card.querySelector('.mm-hub');
      var paths = Array.from(card.querySelectorAll('.mm-path'));
      var branches = Array.from(card.querySelectorAll('.mm-branch'));
      var nodes = Array.from(card.querySelectorAll('.rel-node'));
      if (hasGsap()) {
        global.gsap.set(hub, { opacity: 0, scale: 0.72, transformOrigin: '270px 33px' });
        paths.forEach(function (p) {
          var len = p.getTotalLength ? p.getTotalLength() : 220;
          global.gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        });
        global.gsap.set(branches, { opacity: 0, y: -10 });
        global.gsap.set(nodes, { opacity: 0, y: 10 });
      }

      return [
        {
          at: 0.15,
          run: function () {
            if (!hasGsap()) return;
            trackTween(global.gsap.to(hub, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(1.4)' }));
          }
        },
        {
          at: 0.9,
          run: function () {
            if (!hasGsap()) return;
            trackTween(global.gsap.to(paths, { strokeDashoffset: 0, duration: 0.65, stagger: 0.14, ease: 'power2.out' }));
          }
        },
        {
          at: 1.7,
          run: function () {
            if (!hasGsap()) { highlightBranch(active.group); return; }
            trackTween(global.gsap.to(branches, {
              opacity: 1, y: 0, duration: 0.4, stagger: 0.14, ease: 'power2.out',
              onComplete: function () { highlightBranch(active.group); }
            }));
          }
        },
        {
          at: 2.8,
          run: function () {
            if (!hasGsap()) return;
            trackTween(global.gsap.to(nodes, { opacity: 1, y: 0, duration: 0.3, stagger: 0.06, ease: 'power2.out', clearProps: 'transform' }));
          }
        }
      ];
    }

    /* ---- (هـ) Distractors: student guesses each trick before reveal ---- */
    var names = scr.distractors.map(function (d) { return d.name; });
    var revealedCount = scr.distractors.filter(function (_, i) { return Boolean(STATE.distRevealed[i]); }).length;

    card.innerHTML =
      headHtml(scr) +
      '<div class="lf-main">' +
      '<div>' +
      '<div class="dist-header-bar">' +
      '<span class="dist-progress">تم كشف ' + toArNum(revealedCount) + ' من ' + toArNum(scr.distractors.length) + ' حيل</span>' +
      (revealedCount < scr.distractors.length
        ? '<button type="button" class="lf-tool-btn" id="revealAllDistBtn">كشف الكل</button>'
        : '') +
      '</div>' +
      '<div class="distractor-grid">' +
      scr.distractors.map(function (d, i) {
        var open = Boolean(STATE.distRevealed[i]);
        if (open) {
          return '<div class="dist-card is-revealed" data-dist-idx="' + i + '">' +
            '<strong>✓ ' + esc(d.name) + '</strong>' +
            '<p>' + esc(d.how) + '</p>' +
            '<span class="dist-fix">' + esc(d.fix) + '</span>' +
            '<span class="dist-ex">' + esc(d.example) + '</span>' +
            '</div>';
        }
        var wrongName = STATE.distWrongGuess[i] || '';
        return '<div class="dist-card is-locked" data-dist-idx="' + i + '">' +
          '<div class="dist-guess-prompt">خمّن نوع الحيلة' + (i === 0 ? handCueHtml() : '') + '</div>' +
          '<span class="dist-ex">' + esc(d.example) + '</span>' +
          '<div class="dist-guess-row">' +
          names.map(function (nm) {
            var cls = 'dist-guess-btn' + (wrongName === nm ? ' is-wrong' : '');
            return '<button type="button" class="' + cls + '" data-di="' + i + '" data-guess="' + esc(nm) + '">' + esc(nm) + '</button>';
          }).join('') +
          '</div>' +
          '</div>';
      }).join('') +
      '</div>' +
      '</div>' +
      '<div class="lf-aside"><div class="diagram-box">' + similarRelationsSvg() + '</div></div>' +
      '</div>';

    card.querySelectorAll('.dist-guess-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-di'));
        var guess = btn.getAttribute('data-guess');
        var correctName = scr.distractors[idx].name;
        if (guess === correctName) {
          STATE.distRevealed[idx] = true;
          delete STATE.distWrongGuess[idx];
          renderCurrentScreen(true);
          var cardEl = document.querySelector('[data-dist-idx="' + idx + '"]');
          animateRevealEl(cardEl, { scale: 0.96, y: 6 });
          if (global.NoroAdult) global.NoroAdult.cueMentor('praise', 1200);
        } else {
          STATE.distWrongGuess[idx] = guess;
          btn.classList.add('is-wrong');
          animateRightWrong(btn, false);
          if (global.NoroAdult) global.NoroAdult.cueMentor('encourage', 1200);
        }
      });
    });

    var revAll = card.querySelector('#revealAllDistBtn');
    if (revAll) {
      revAll.addEventListener('click', function () {
        scr.distractors.forEach(function (_, i) { STATE.distRevealed[i] = true; });
        renderCurrentScreen(true);
      });
    }

    var simRows = Array.from(card.querySelectorAll('.simrel-row'));
    if (hasGsap()) global.gsap.set(simRows, { opacity: 0, x: -12 });
    return [
      { at: 1.0, run: function () { animateRevealEl(simRows[0], { x: -12, y: 0 }); } },
      { at: 2.8, run: function () { animateRevealEl(simRows[1], { x: -12, y: 0 }); } },
      { at: 4.6, run: function () { animateRevealEl(simRows[2], { x: -12, y: 0 }); } }
    ];
  }

  /* ---- (د + ز) Worked Examples: Predict-Before-Reveal + Direction Flip + Narrowing Elimination ---- */
  function renderScene(card, scr) {
    var isDirExample = scr.id === 'scr_example_direction';
    var isNarrowExample = scr.id === 'scr_example_narrowing';
    var pred = STATE.examplePredicted[scr.id] || { done: false, pickedId: null, ok: false };

    var spStem = splitPair(scr.stemPair);
    var stemTokens = '<span class="stem-pair-tokens"><span>' + esc(spStem[0]) + '</span><span class="stem-arrow-pill">←</span><span>' + esc(spStem[1]) + '</span></span>';
    var topBlock = scr.bridgeSentence
      ? '<div class="stem-banner">' + stemTokens + '<span>' + (pred.done ? esc(scr.bridgeSentence) : 'توقّع العلاقة أولاً') + '</span></div>'
      : '<div class="stem-banner">' + stemTokens + '<span>مثال التضييق بقيد</span></div>' +
        (pred.done
          ? '<div class="narrow-funnel">' +
            '<div class="nf-box is-broad">واسعة (خياران): للقنفذ شوك</div>' +
            '<span class="formula-arrow" aria-hidden="true">←</span>' +
            '<div class="nf-box is-narrow">مضيّقة (خيار واحد): غطاء يحميه</div>' +
            '</div>'
          : '');

    var asideHtml = '';
    if (!pred.done && scr.predictOptions) {
      asideHtml =
        '<div class="predict-box">' +
        '<p class="predict-title"><span>' + esc(scr.predictPrompt) + '</span>' + handCueHtml() + '</p>' +
        '<div class="predict-opts">' +
        scr.predictOptions.map(function (po) {
          var cls = 'predict-btn' + (pred.pickedId === po.id ? (po.isCorrect ? ' is-correct' : ' is-wrong') : '');
          return '<button type="button" class="' + cls + '" data-poid="' + esc(po.id) + '">' + esc(po.text) + '</button>';
        }).join('') +
        '</div>' +
        '</div>';
    } else {
      var narrowControls = isNarrowExample
        ? '<div class="narrow-stage-bar">' +
          '<button type="button" class="narrow-stage-btn' + (STATE.narrowStage === 1 ? ' is-active' : '') + '" data-nst="1">١. الجملة الواسعة (يبقى خياران)</button>' +
          '<button type="button" class="narrow-stage-btn' + (STATE.narrowStage === 2 ? ' is-active' : '') + '" data-nst="2">٢. إضافة قيد الحماية (يبقى خيار واحد)</button>' +
          '</div>'
        : '';

      asideHtml = narrowControls +
        '<div class="analysis-list">' +
        scr.analysis.map(function (a, i) {
          var cls = 'an-card';
          if (a.verdict === 'ok') cls += ' is-ok';
          var isReversed = isDirExample && a.tag.indexOf('مقلوب') !== -1;

          // Narrowing stage classes
          if (isNarrowExample) {
            if (STATE.narrowStage === 1) {
              // In broad stage: سلحفاة and طاووس survive; درع and غابة eliminated
              if (i >= 2) cls += ' is-eliminated';
            } else {
              // In narrow stage: only index 0 (سلحفاة : صدفة) survives
              if (i >= 1) cls += ' is-eliminated';
              else cls += ' is-narrow-winner';
            }
          }

          var arrowHtml = isDirExample
            ? '<span class="dir-arrow-chip' + (isReversed ? ' is-flipped' : '') + '" data-dir-flip="' + (isReversed ? '1' : '0') + '">' +
              '<span class="dir-arrow-icon" aria-hidden="true">←</span> ' +
              (isReversed ? 'اتجاه مقلوب' : (a.verdict === 'ok' ? 'نفس الاتجاه' : 'علاقة مختلفة')) +
              '</span>'
            : '';

          return '<div class="' + cls + '" data-an-idx="' + i + '">' +
            '<div class="an-top"><strong>' + esc(a.pair) + '</strong>' + arrowHtml + '<span class="an-badge">' + esc(a.tag) + '</span></div>' +
            '<p class="an-why">' + esc(a.why) + '</p>' +
            '</div>';
        }).join('') +
        '</div>';
    }

    card.innerHTML =
      headHtml(scr) +
      '<div class="lf-main">' +
      '<div class="scene-visual-col">' +
      '<div class="lf-media"><img src="' + esc(scr.image) + '" alt="' + esc(scr.imageAlt) + '" /></div>' +
      topBlock +
      '</div>' +
      '<div class="lf-aside">' + asideHtml + '</div>' +
      '</div>';

    // Bind prediction buttons
    if (!pred.done && scr.predictOptions) {
      card.querySelectorAll('.predict-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var poid = btn.getAttribute('data-poid');
          var opt = scr.predictOptions.find(function (x) { return x.id === poid; });
          if (!opt) return;
          STATE.examplePredicted[scr.id] = { done: true, pickedId: poid, ok: Boolean(opt.isCorrect) };
          if (isNarrowExample) STATE.narrowStage = 1;
          if (global.NoroAdult) global.NoroAdult.cueMentor(opt.isCorrect ? 'praise' : 'insight', 1400);
          renderCurrentScreen(true);

          // Animate revealed analysis cards
          var anCards = Array.from(document.querySelectorAll('.an-card'));
          if (hasGsap() && anCards.length) {
            trackTween(global.gsap.fromTo(anCards, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.36, stagger: 0.14, ease: 'power2.out', clearProps: 'transform' }));
          }
          // (د) Direction arrow visible flip on reversed distractor
          if (isDirExample && hasGsap()) {
            var flipIcon = document.querySelector('[data-dir-flip="1"] .dir-arrow-icon');
            if (flipIcon) {
              trackTween(global.gsap.fromTo(flipIcon, { rotation: 0 }, { rotation: 180, duration: 0.75, delay: 0.45, ease: 'power2.inOut' }));
            }
          }
          // (د) Narrowing auto-step from broad -> narrow elimination
          if (isNarrowExample) {
            later(function () {
              if (currentScreen().id === 'scr_example_narrowing' && STATE.narrowStage === 1) {
                STATE.narrowStage = 2;
                renderCurrentScreen(true);
                var elim = document.querySelectorAll('.an-card.is-eliminated');
                var win = document.querySelector('.an-card.is-narrow-winner');
                if (hasGsap()) {
                  trackTween(global.gsap.fromTo(elim, { opacity: 1, x: 0 }, { opacity: 0.48, x: -6, duration: 0.35, stagger: 0.14, ease: 'power2.out' }));
                  if (win) animateRightWrong(win, true);
                }
              }
            }, 1800);
          }
        });
      });
      return null;
    }

    // Bind narrowing stage toggle buttons
    card.querySelectorAll('[data-nst]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        STATE.narrowStage = Number(btn.getAttribute('data-nst'));
        renderCurrentScreen(true);
        if (hasGsap()) {
          var elim = document.querySelectorAll('.an-card.is-eliminated');
          trackTween(global.gsap.fromTo(elim, { opacity: 0.9 }, { opacity: 0.48, duration: 0.32, stagger: 0.12 }));
        }
      });
    });

    return null;
  }

  /* ---- (و) Interactive Lab: Drag-or-Tap Sentence Assembly + Animated Option Sweep ---- */
  function renderBridgeSim(card, scr) {
    var c = scr.cases[STATE.simCaseIdx] || scr.cases[0];
    var predObj = c.predicates.find(function (p) { return p.id === STATE.simPred; }) || c.predicates[0];
    var cleanPred = predObj.label.replace(/\s*\([^)]*\)/g, '');
    var slotFirst = STATE.simDir === 'fwd' ? c.w1 : c.w2;
    var slotSecond = STATE.simDir === 'fwd' ? c.w2 : c.w1;

    var matches = [];
    var rowsHtml = c.options.map(function (o) {
      var pass = false;
      if (STATE.simDir === 'fwd' && predObj.quality === 'broad') pass = o.fwdBroad;
      else if (STATE.simDir === 'fwd' && predObj.quality === 'exact') pass = o.fwdExact;
      else if (STATE.simDir === 'fwd' && predObj.quality === 'wrong') pass = o.fwdWrong;
      else if (STATE.simDir === 'rev' && predObj.quality === 'exact') pass = o.revExact;
      if (pass) matches.push(o);
      return { opt: o, pass: pass };
    });

    var verdictHtml = '';
    if (STATE.simTested) {
      if (STATE.simDir === 'fwd' && predObj.quality === 'exact' && matches.length === 1) {
        STATE.simCompletedCases[c.id] = true;
        verdictHtml = '<div class="lf-feedback is-ok">✓ <span>دقيق. جملتك مضبوطة الاتجاه وضيّقة بما يكفي، فبقي خيار واحد فقط هو الصحيح.</span></div>';
      } else if (STATE.simDir === 'rev') {
        verdictHtml = '<div class="lf-feedback is-retry">! <span>الاتجاه معكوس؛ عكس الترتيب يجعلك تنجذب إلى الخيار المقلوب. ابدأ بالكلمة الأولى دائماً.</span></div>';
      } else if (predObj.quality === 'broad') {
        verdictHtml = '<div class="lf-feedback is-retry">! <span>الجملة واسعة فقبلت أكثر من خيار. أضف قيداً دقيقاً ليبقى خيار واحد فقط.</span></div>';
      } else {
        verdictHtml = '<div class="lf-feedback is-retry">! <span>هذه علاقة قريبة لا تطابق زوج السؤال بدقة. جرّب الرابط الأدق.</span></div>';
      }
    }

    card.innerHTML =
      headHtml(scr) +
      '<div class="lf-main">' +
      '<div class="lf-workspace">' +
      '<div class="sim-tabs">' +
      scr.cases.map(function (cs, i) {
        return '<button type="button" class="sim-tab' + (i === STATE.simCaseIdx ? ' is-active' : '') + '" data-ci="' + i + '">' +
          esc(cs.label) + (STATE.simCompletedCases[cs.id] ? ' ✓' : '') + '</button>';
      }).join('') +
      '</div>' +
      '<div class="sim-layout">' +
      '<div class="sim-builder">' +
      '<div><div class="sim-group-label">١. اسحب أو المس اتجاه الجملة (' + esc(c.pairDisplay) + '):</div><div class="sim-pills">' +
      c.directions.map(function (d) {
        return '<button type="button" draggable="true" class="sim-pill' + (d.id === STATE.simDir ? ' is-selected' : '') + '" data-dir="' + d.id + '">' + esc(d.label) + '</button>';
      }).join('') +
      '</div></div>' +
      '<div><div class="sim-group-label">٢. اسحب أو المس رابط العلاقة:</div><div class="sim-pills">' +
      c.predicates.map(function (p) {
        return '<button type="button" draggable="true" class="sim-pill' + (p.id === STATE.simPred ? ' is-selected' : '') + '" data-pred="' + p.id + '">' + esc(p.label) + '</button>';
      }).join('') +
      '</div></div>' +
      '<div class="sim-tray" id="simTray" aria-label="منطقة تركيب جملة الربط">' +
      '<span class="sim-slot">' + esc(slotFirst) + '</span>' +
      '<span class="sim-slot is-pred">' + esc(cleanPred) + '</span>' +
      '<span class="sim-slot">' + esc(slotSecond) + '</span>' +
      handCueHtml() +
      '</div>' +
      '<div class="sim-drag-hint">يمكنك سحب أي بطاقة وإفلاتها في شريط الجملة، أو النقر عليها مباشرة.</div>' +
      '<div><button type="button" class="lf-btn lf-btn-primary" id="simTestBtn">جرّب الجملة على الخيارات</button></div>' +
      '</div>' +
      '<div class="sim-results">' +
      '<div class="sim-group-label">نتيجة اختبار جملتك على الخيارات الأربعة:</div>' +
      '<div class="sim-opt-list">' +
      rowsHtml.map(function (r) {
        var cls = 'sim-opt-row';
        var stText = 'بانتظار التجربة';
        if (STATE.simTested) {
          if (r.pass && matches.length === 1 && r.opt.role === 'ok') { cls += ' is-match'; stText = 'تصلح وحيدة ✓'; }
          else if (r.pass) { cls += ' is-ambiguous'; stText = 'تصلح للجملة (!)'; }
          else { cls += ' is-reject'; stText = 'تُستبعد'; }
        }
        return '<div class="' + cls + '"><span class="sim-opt-pair">' + esc(r.opt.pair) + '</span><span class="sim-opt-status">' + esc(stText) + '</span></div>';
      }).join('') +
      '</div>' +
      verdictHtml +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>';

    function selectDir(val) {
      STATE.simDir = val;
      STATE.simTested = false;
      renderCurrentScreen(true);
      animateRevealEl(document.getElementById('simTray'), { scale: 0.98, y: 0 });
    }
    function selectPred(val) {
      STATE.simPred = val;
      STATE.simTested = false;
      renderCurrentScreen(true);
      animateRevealEl(document.getElementById('simTray'), { scale: 0.98, y: 0 });
    }

    card.querySelectorAll('.sim-tab').forEach(function (b) {
      b.addEventListener('click', function () {
        STATE.simCaseIdx = Number(b.getAttribute('data-ci'));
        STATE.simDir = 'fwd';
        STATE.simPred = 'broad';
        STATE.simTested = false;
        renderCurrentScreen(true);
      });
    });

    // Click + Drag-and-drop wiring
    card.querySelectorAll('[data-dir]').forEach(function (b) {
      b.addEventListener('click', function () { selectDir(b.getAttribute('data-dir')); });
      b.addEventListener('dragstart', function (e) {
        if (e.dataTransfer) e.dataTransfer.setData('text/plain', 'dir:' + b.getAttribute('data-dir'));
      });
    });
    card.querySelectorAll('[data-pred]').forEach(function (b) {
      b.addEventListener('click', function () { selectPred(b.getAttribute('data-pred')); });
      b.addEventListener('dragstart', function (e) {
        if (e.dataTransfer) e.dataTransfer.setData('text/plain', 'pred:' + b.getAttribute('data-pred'));
      });
    });

    var tray = card.querySelector('#simTray');
    if (tray) {
      tray.addEventListener('dragover', function (e) { e.preventDefault(); tray.classList.add('is-over'); });
      tray.addEventListener('dragleave', function () { tray.classList.remove('is-over'); });
      tray.addEventListener('drop', function (e) {
        e.preventDefault();
        tray.classList.remove('is-over');
        var payload = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
        if (payload.indexOf('dir:') === 0) selectDir(payload.slice(4));
        else if (payload.indexOf('pred:') === 0) selectPred(payload.slice(5));
      });
    }

    card.querySelector('#simTestBtn').addEventListener('click', function () {
      STATE.simTested = true;
      var ok = STATE.simDir === 'fwd' && predObj.quality === 'exact';
      telemetry.emit('sim_tested', { caseId: c.id, dir: STATE.simDir, pred: STATE.simPred, exact: ok });
      renderCurrentScreen(true);

      var optRows = Array.from(document.querySelectorAll('.sim-opt-row'));
      if (hasGsap() && optRows.length) {
        trackTween(global.gsap.fromTo(optRows, { opacity: 0.4, x: 10 }, { opacity: 1, x: 0, duration: 0.3, stagger: 0.09, ease: 'power2.out', clearProps: 'transform' }));
      }
      if (ok) {
        playClip(nextPraiseClip(), 'praise');
      } else if (scr.hintClipId) {
        playClip(scr.hintClipId, 'encourage');
      }
    });

    return null;
  }

  /* ---- Practice MCQ & Opening Hook CCQ (with audio hints & varied praise) ---- */
  function renderMcq(card, scr) {
    var st = STATE.mcqState[scr.id] || { attempts: 0, solved: false, selectedId: null, feedback: '', isOk: false };
    STATE.mcqState[scr.id] = st;
    var opts = global.LessonKit ? global.LessonKit.order(scr.id, scr.options) : scr.options;

    var fbHtml = st.feedback
      ? '<div class="lf-feedback ' + (st.isOk ? 'is-ok' : 'is-retry') + '">' + (st.isOk ? '✓' : '!') + ' <span>' + esc(st.feedback) + '</span></div>'
      : '';

    var optsHtml = opts.map(function (o, i) {
      var cls = 'lf-option';
      if (st.selectedId === o.id) cls += o.isCorrect ? ' is-correct' : ' is-wrong';
      else if (st.solved && o.isCorrect) cls += ' is-correct';
      else if (st.attempts >= 2 && o.isCorrect) cls += ' is-correct';
      return '<button type="button" class="' + cls + '" data-oid="' + esc(o.id) + '"' + (st.solved ? ' disabled' : '') + '>' +
        '<span class="opt-letter">' + ARABIC_LETTERS[i] + '</span>' +
        '<span>' + esc(o.text) + '</span>' +
        (i === 0 && !st.solved ? handCueHtml() : '') +
        '</button>';
    }).join('');

    if (scr.image) {
      // 2-Column Visual Practice Studio for Drills 1-3
      var spDrill = splitPair(scr.prompt);
      card.innerHTML =
        headHtml(scr) +
        '<div class="lf-main">' +
        '<div class="drill-grid">' +
        '<div class="drill-visual-card">' +
        '<div class="drill-img-wrap"><img src="' + esc(scr.image) + '" alt="' + esc(scr.imageAlt || scr.title) + '" /></div>' +
        '<div class="drill-stem-panel">' +
        (scr.skillBadge ? '<span class="drill-skill-pill">' + esc(scr.skillBadge) + '</span>' : '') +
        '<div class="drill-formula-scaffold">' +
        '<span class="dfs-word">' + esc(spDrill[0]) + '</span>' +
        '<span class="dfs-gap">← جملة الربط ←</span>' +
        '<span class="dfs-word">' + esc(spDrill[1]) + '</span>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '<div class="drill-options-col">' +
        '<div class="lf-options">' + optsHtml + '</div>' +
        fbHtml +
        '</div>' +
        '</div>' +
        '</div>';
    } else {
      // Hook CCQ with visual contrast banner (طبّاخ : طعام VS قدر : مطبخ)
      var hookVisual = scr.id === 'scr_hook_ccq'
        ? '<div class="hook-contrast">' +
          '<div class="hook-pair-card"><span class="hp-words">طبّاخ : طعام</span><span class="hp-label">زوج السؤال</span></div>' +
          '<span class="hook-vs-pill">≠</span>' +
          '<div class="hook-pair-card is-trap"><span class="hp-words">قدر : مطبخ</span><span class="hp-label">فخ الموضوع المشترك</span></div>' +
          '</div>'
        : '';
      card.innerHTML =
        headHtml(scr) +
        '<div class="lf-main">' +
        hookVisual +
        '<p class="lf-prompt">' + esc(scr.prompt) + '</p>' +
        '<div class="lf-options">' + optsHtml + '</div>' +
        fbHtml +
        '</div>';
    }

    card.querySelectorAll('.lf-option').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (st.solved) return;
        var oid = btn.getAttribute('data-oid');
        var picked = scr.options.find(function (x) { return x.id === oid; });
        if (!picked) return;
        st.selectedId = oid;
        st.attempts += 1;
        if (picked.isCorrect) {
          st.solved = true;
          st.isOk = true;
          st.feedback = picked.feedback || 'إجابة صحيحة.';
          if (scr.objective) telemetry.recordItem(scr.objective, st.attempts === 1, { screen: scr.id, attempts: st.attempts });
          renderCurrentScreen(true);
          animateRightWrong(document.querySelector('[data-oid="' + oid + '"]'), true);
          playClip(nextPraiseClip(), 'praise');
        } else {
          st.isOk = false;
          st.feedback = picked.hint || 'جرّب صياغة جملة الربط بالاتجاه الصحيح.';
          if (st.attempts >= 2 && scr.objective) {
            telemetry.recordItem(scr.objective, false, { screen: scr.id, attempts: st.attempts });
          }
          renderCurrentScreen(true);
          animateRightWrong(document.querySelector('[data-oid="' + oid + '"]'), false);
          if (scr.hintClipId) playClip(scr.hintClipId, 'encourage');
          else if (global.NoroAdult) global.NoroAdult.cueMentor('encourage', 1500);
        }
        updateTeacherDrawer();
      });
    });

    return null;
  }

  function renderValues(card, scr) {
    var vCards = [
      { ico: 'doc', head: 'الجملة قبل الخيارات', sub: 'صُغها في ذهنك قبل قراءة الأربعة' },
      { ico: 'compass', head: 'الكلمة الأولى أولاً', sub: 'ثبّت الاتجاه ليكشف المقلوب فوراً' },
      { ico: 'filter', head: 'ضيّق عند الالتباس', sub: 'خياران صالحان = الجملة واسعة' },
      { ico: 'shield', head: 'الموضوع ليس علاقة', sub: 'المعيار صلاحية جملة الربط وحدها' }
    ];
    card.innerHTML =
      headHtml(scr) +
      '<div class="lf-main">' +
      '<div class="values-quote-card" data-stage="quote">' + esc(scr.quote) + '</div>' +
      '<div class="values-cards-grid">' +
      vCards.map(function (vc, i) {
        return '<div class="value-item-card" data-stage="rc-' + i + '">' +
          '<span class="value-ico-badge">' + svgIco(vc.ico) + '</span>' +
          '<div><strong>' + toArNum(i + 1) + '. ' + esc(vc.head) + '</strong><span>' + esc(vc.sub) + '</span></div>' +
          '</div>';
      }).join('') +
      '</div>' +
      '<div><button type="button" class="lf-btn lf-btn-primary" id="commitValBtn">' +
      (STATE.valuesCommitted ? 'تم التأكيد — انتقل إلى فحص الإتقان ✓' : esc(scr.commitLabel)) + ' ' + handCueHtml() +
      '</button></div>' +
      '</div>';

    card.querySelector('#commitValBtn').addEventListener('click', function () {
      if (!STATE.valuesCommitted) {
        STATE.valuesCommitted = true;
        telemetry.recordAffective('A1', 'committed_before_mastery');
        // Contact 2 — SCORM Save Point before entering Mastery Check
        if (global.SCORM && !global.SCORM.done()) {
          global.SCORM.saveProgress({ idx: STATE.idx + 1, valuesCommitted: true }, 'scr_mastery_check');
        }
        updateTeacherDrawer();
      }
      goNext();
    });

    var stageEls = card.querySelectorAll('[data-stage]');
    if (hasGsap()) global.gsap.set(stageEls, { opacity: 0, y: 12 });
    return [
      { at: 0.2, run: function () { animateRevealEl(card.querySelector('[data-stage="quote"]')); } },
      { at: 1.6, run: function () { animateRevealEl(card.querySelector('[data-stage="rc-0"]')); } },
      { at: 3.0, run: function () { animateRevealEl(card.querySelector('[data-stage="rc-1"]')); } },
      { at: 4.4, run: function () { animateRevealEl(card.querySelector('[data-stage="rc-2"]')); } },
      { at: 5.8, run: function () { animateRevealEl(card.querySelector('[data-stage="rc-3"]')); } }
    ];
  }

  function renderMasteryCheck(card, scr) {
    var m = STATE.mastery;
    var q = scr.questions[m.qIdx];
    if (!q) {
      finishInitialMastery(scr);
      return null;
    }

    var opts = global.LessonKit ? global.LessonKit.order('mast_' + q.num, q.options) : q.options;
    var answered = m.answers[q.num];
    var doneCount = Object.keys(m.answers).length;
    var slots = global.LessonKit ? global.LessonKit.slotsHtml(doneCount, scr.questions.length, 'تقدم فحص الإتقان') : '';

    card.innerHTML =
      headHtml(scr, 'is-check') +
      '<div class="lf-main">' +
      '<div class="mastery-top-bar">' +
      slots +
      '<span class="mastery-meta">الوقت الاسترشادي: ١٢ دقيقة · محاولة واحدة لكل سؤال</span>' +
      '</div>' +
      '<div class="mastery-stem-card">' +
      '<span class="mastery-q-pill">السؤال ' + toArNum(m.qIdx + 1) + ' من ' + toArNum(scr.questions.length) + '</span>' +
      '<div class="mastery-pair-row"><span>' + esc(splitPair(q.prompt)[0]) + '</span><span class="mastery-colon">:</span><span>' + esc(splitPair(q.prompt)[1]) + '</span></div>' +
      '</div>' +
      '<div class="lf-options">' +
      opts.map(function (o, i) {
        var cls = 'lf-option';
        if (answered && answered.optId === o.id) cls += ' is-selected';
        return '<button type="button" class="' + cls + '" data-oid="' + esc(o.id) + '"' + (answered ? ' disabled' : '') + '>' +
          '<span class="opt-letter">' + ARABIC_LETTERS[i] + '</span>' +
          '<span>' + esc(o.text) + '</span>' +
          (i === 0 && m.qIdx === 0 ? handCueHtml() : '') +
          '</button>';
      }).join('') +
      '</div>' +
      '</div>';

    card.querySelectorAll('.lf-option').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (m.answers[q.num]) return;
        var oid = btn.getAttribute('data-oid');
        var picked = q.options.find(function (x) { return x.id === oid; });
        if (!picked) return;
        m.answers[q.num] = {
          optId: oid,
          isCorrect: Boolean(picked.isCorrect),
          objective: q.objective
        };
        telemetry.recordItem(q.objective, Boolean(picked.isCorrect), { mastery_q: q.num, slot: q.slot });
        updateTeacherDrawer();

        if (m.qIdx + 1 < scr.questions.length) {
          m.qIdx += 1;
          renderCurrentScreen(true);
        } else {
          finishInitialMastery(scr);
        }
      });
    });

    return null;
  }

  function finishInitialMastery(scr) {
    var m = STATE.mastery;
    var correct = 0;
    var missed = [];
    scr.questions.forEach(function (q) {
      var ans = m.answers[q.num];
      if (ans && ans.isCorrect) correct += 1;
      else missed.push(q.num);
    });
    m.initialDone = true;
    m.initialScore = correct;
    m.initialTotal = scr.questions.length;
    m.missedNums = missed;

    var pct = Math.round((100 * correct) / m.initialTotal);
    if (pct >= (scr.passPct || 60)) {
      m.finalStatus = 'mastered_first_try';
      telemetry.setFinalMastery({
        status: m.finalStatus,
        initial_score: m.initialScore,
        initial_total: m.initialTotal,
        pass_pct: scr.passPct || 60
      });
      STATE.idx = screenList().findIndex(function (s) { return s.id === 'scr_summary'; });
    } else {
      STATE.idx = screenList().findIndex(function (s) { return s.id === 'scr_mastery_remedial'; });
    }
    renderCurrentScreen();
    updateTeacherDrawer();
  }

  function renderRemedial(card, scr) {
    var m = STATE.mastery;
    var masteryScr = DATA.screens.find(function (s) { return s.id === 'scr_mastery_check'; });
    var missedQs = masteryScr.questions.filter(function (q) { return m.missedNums.indexOf(q.num) !== -1; });

    if (m.recheckActive) {
      var rq = missedQs[m.recheckIdx];
      if (!rq) {
        var recovered = missedQs.filter(function (q) { return m.recheckAnswers[q.num] && m.recheckAnswers[q.num].isCorrect; }).length;
        var totalAfter = m.initialScore + recovered;
        var pctAfter = Math.round((100 * totalAfter) / m.initialTotal);
        m.finalStatus = pctAfter >= (masteryScr.passPct || 60) ? 'mastered_after_remedial' : 'not_mastered';
        telemetry.setFinalMastery({
          status: m.finalStatus,
          initial_score: m.initialScore,
          initial_total: m.initialTotal,
          after_remedial_score: totalAfter,
          pass_pct: masteryScr.passPct || 60
        });
        STATE.idx = screenList().findIndex(function (s) { return s.id === 'scr_summary'; });
        renderCurrentScreen();
        updateTeacherDrawer();
        return null;
      }
      var opts = global.LessonKit ? global.LessonKit.order('recheck_' + rq.num, rq.options) : rq.options;
      var slots = global.LessonKit ? global.LessonKit.slotsHtml(m.recheckIdx, missedQs.length, 'تقدم المراجعة') : '';
      card.innerHTML =
        headHtml(scr, 'is-support') +
        '<div class="lf-main">' +
        slots +
        '<div class="pair-stem-box">' + esc(rq.prompt) + '</div>' +
        '<div class="lf-options">' +
        opts.map(function (o, i) {
          return '<button type="button" class="lf-option" data-oid="' + esc(o.id) + '">' +
            '<span class="opt-letter">' + ARABIC_LETTERS[i] + '</span><span>' + esc(o.text) + '</span></button>';
        }).join('') +
        '</div></div>';

      card.querySelectorAll('.lf-option').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var oid = btn.getAttribute('data-oid');
          var picked = rq.options.find(function (x) { return x.id === oid; });
          m.recheckAnswers[rq.num] = { optId: oid, isCorrect: Boolean(picked && picked.isCorrect) };
          m.recheckIdx += 1;
          renderCurrentScreen(true);
        });
      });
      return null;
    }

    var preview = missedQs.slice(0, 4);
    card.innerHTML =
      headHtml(scr, 'is-support') +
      '<div class="lf-main">' +
      '<div class="rem-header-strip">' +
      '<span>أبرز الأسئلة التي تحتاج تثبيتاً قبل المحاولة الثانية</span>' +
      '<span>' + toArNum(missedQs.length) + ' أسئلة للمراجعة</span>' +
      '</div>' +
      '<div class="remedial-list">' +
      preview.map(function (q) {
        var okOpt = q.options.find(function (o) { return o.isCorrect; });
        return '<div class="rem-item">' +
          '<div class="rem-item-top"><strong>' + esc(q.prompt) + '</strong>' +
          (okOpt ? '<span class="rem-right-pill">← ' + esc(okOpt.text) + '</span>' : '') +
          '</div>' +
          '<p>' + esc(q.explanation) + '</p>' +
          '</div>';
      }).join('') +
      '</div>' +
      '<div><button type="button" class="lf-btn lf-btn-primary" id="startRecheckBtn">أعد التحقق من الأسئلة الفائتة ' + handCueHtml() + '</button></div>' +
      '</div>';

    card.querySelector('#startRecheckBtn').addEventListener('click', function () {
      m.recheckActive = true;
      m.recheckIdx = 0;
      renderCurrentScreen(true);
    });
    return null;
  }

  function renderSummary(card, scr) {
    var m = STATE.mastery;
    var mastered = m.finalStatus === 'mastered_first_try' || m.finalStatus === 'mastered_after_remedial';

    // Contact 3 — Send SCORM 1.2 final report ONCE at lesson end
    if (!STATE.scormReported && m.initialDone && global.SCORM) {
      STATE.scormReported = true;
      global.SCORM.report(global.SCORM.buildReport(telemetry.getSnapshot()));
      updateTeacherDrawer();
    }

    var starsHtml = mastered
      ? '<div class="summary-stars" aria-label="إتقان متحقق">' +
        '<svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15 9 22 9.5 16.5 14 18.2 21 12 17.3 5.8 21 7.5 14 2 9.5 9 9"/></svg>' +
        '<svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15 9 22 9.5 16.5 14 18.2 21 12 17.3 5.8 21 7.5 14 2 9.5 9 9"/></svg>' +
        '<svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15 9 22 9.5 16.5 14 18.2 21 12 17.3 5.8 21 7.5 14 2 9.5 9 9"/></svg>' +
        '</div>'
      : '';

    var bannerText = mastered
      ? 'أتممت فحص الإتقان بنجاح وأتقنت مهارة جملة الربط.'
      : 'أنهيت المحاولة بجهد واضح؛ مراجعة الشروح ستساعدك على ترسيخ الاتجاه والتضييق في المرة القادمة.';

    var masteryScr = DATA.screens.find(function (s) { return s.id === 'scr_mastery_check'; });
    var reviewHtml = '';
    if (STATE.showReview && masteryScr) {
      reviewHtml = '<div class="review-grid">' +
        masteryScr.questions.map(function (q) {
          var ans = m.answers[q.num];
          var ok = ans && ans.isCorrect;
          var rightOpt = q.options.find(function (o) { return o.isCorrect; });
          return '<div class="rev-card ' + (ok ? 'is-ok' : 'is-miss') + '">' +
            '<strong>' + toArNum(q.num) + '. ' + esc(q.prompt) + ' ← ' + esc(rightOpt.text) + '</strong>' +
            '<span>' + esc(q.explanation) + '</span>' +
            '</div>';
        }).join('') +
        '</div>';
    }

    var finalScore = m.initialScore;
    if (m.finalStatus === 'mastered_after_remedial' || (m.recheckAnswers && Object.keys(m.recheckAnswers).length)) {
      var rec = Object.keys(m.recheckAnswers).filter(function (k) { return m.recheckAnswers[k] && m.recheckAnswers[k].isCorrect; }).length;
      finalScore = Math.min(m.initialTotal, m.initialScore + rec);
    }
    var pctDisp = m.initialTotal ? Math.round((100 * finalScore) / m.initialTotal) : 0;

    card.innerHTML =
      headHtml(scr) +
      '<div class="lf-main">' +
      (STATE.showReview ? reviewHtml :
        '<div class="summary-dash">' +
        '<div class="summary-score-card">' +
        starsHtml +
        '<div class="summary-score-ring' + (mastered ? ' is-passed' : '') + '">' +
        '<strong>' + toArNum(pctDisp) + '٪</strong>' +
        '<span>' + toArNum(finalScore) + ' / ' + toArNum(m.initialTotal) + '</span>' +
        '</div>' +
        '<div class="summary-status-banner ' + (mastered ? 'is-passed' : 'is-encourage') + '" style="font-size:15px;padding:10px 12px;">' + esc(bannerText) + '</div>' +
        '</div>' +
        '<div class="summary-takeaways">' +
        scr.recap.map(function (r) {
          return '<div class="st-card"><span class="st-ico">' + svgIco('check') + '</span><p>' + esc(r) + '</p></div>';
        }).join('') +
        '</div>' +
        '</div>') +
      '<div class="summary-actions">' +
      '<button type="button" class="lf-btn lf-btn-primary" id="toggleReviewBtn">' +
      (STATE.showReview ? 'إخفاء الشروح' : 'مراجعة شروح الأسئلة العشرين') + ' ' + handCueHtml() +
      '</button>' +
      '</div>' +
      '</div>';

    card.querySelector('#toggleReviewBtn').addEventListener('click', function () {
      STATE.showReview = !STATE.showReview;
      renderCurrentScreen(true);
    });

    return null;
  }

  /* ---------------- Main Render Cycle ---------------- */
  function updateChrome(scr) {
    var list = screenList();
    var total = list.length;
    var pct = Math.round(((STATE.idx + 1) / total) * 100);
    var prog = document.getElementById('lfProgress');
    if (prog) prog.style.setProperty('--lf-progress', pct + '%');

    var slideNo = document.getElementById('slideNo');
    if (slideNo) slideNo.textContent = toArNum(STATE.idx + 1) + ' / ' + toArNum(total);

    var stageLabel = document.getElementById('stageLabel');
    if (stageLabel) stageLabel.textContent = scr.stage || '';

    var prevBtn = document.getElementById('prevBtn');
    var nextBtn = document.getElementById('nextBtn');
    if (prevBtn) {
      prevBtn.disabled = STATE.idx === 0 || scr.id === 'scr_mastery_check' || scr.id === 'scr_mastery_remedial';
    }
    if (nextBtn) {
      var hideNext = scr.id === 'scr_cover' || scr.id === 'scr_mastery_check' || scr.id === 'scr_mastery_remedial' || scr.id === 'scr_summary';
      nextBtn.style.visibility = hideNext ? 'hidden' : 'visible';
      var needsMcq = scr.type === 'mcq' && !(STATE.mcqState[scr.id] && STATE.mcqState[scr.id].solved);
      nextBtn.disabled = needsMcq;
    }
  }

  function renderCurrentScreen(silentRerender) {
    clearMotionAndTimers();
    if (!silentRerender) stopAudio(false);

    var scr = currentScreen();
    var card = document.getElementById('screenCard');
    var body = document.getElementById('lfBody');
    if (!card || !scr) return;

    card.dataset.screenId = scr.id;
    if (global.LessonFrame) {
      global.LessonFrame.apply(card, global.LessonFrame.templateFor(scr.type, scr.template), { animate: !silentRerender });
    }

    var cues = null;
    switch (scr.type) {
      case 'hero': cues = renderCover(card, scr); break;
      case 'focus': cues = renderFocus(card, scr); break;
      case 'concept': cues = renderConcept(card, scr); break;
      case 'scene': cues = renderScene(card, scr); break;
      case 'bridge_sim': cues = renderBridgeSim(card, scr); break;
      case 'mcq': cues = renderMcq(card, scr); break;
      case 'value': cues = renderValues(card, scr); break;
      case 'mastery_check': cues = renderMasteryCheck(card, scr); break;
      case 'mastery_remedial': cues = renderRemedial(card, scr); break;
      case 'finale': cues = renderSummary(card, scr); break;
      default: cues = renderFocus(card, scr);
    }

    attachHeaderNoro(card, scr);
    updateChrome(scr);
    if (global.LessonFrame && global.LessonFrame.autoFit) {
      global.LessonFrame.autoFit(body);
    }

    if (!silentRerender) {
      animateScreenEntrance(card);
      var overrideForm = null;
      if (scr.type === 'finale') {
        var m = STATE.mastery;
        var mastered = m.finalStatus === 'mastered_first_try' || m.finalStatus === 'mastered_after_remedial';
        overrideForm = mastered ? 'mastery' : 'encourage';
      }
      playGuideClip(scr, cues, overrideForm);
    } else if (cues) {
      // On in-screen re-renders, reveal staged elements immediately
      cues.forEach(function (c) { c.run(true); });
    }
  }

  function goNext() {
    var list = screenList();
    if (STATE.idx + 1 < list.length) {
      STATE.idx += 1;
      if (list[STATE.idx].id === 'scr_mastery_remedial' && STATE.mastery.finalStatus === 'mastered_first_try') {
        STATE.idx += 1;
      }
      renderCurrentScreen(false);
    }
  }

  function goPrev() {
    if (STATE.idx > 0) {
      STATE.idx -= 1;
      renderCurrentScreen(false);
    }
  }

  /* ---------------- Teacher Telemetry Drawer ---------------- */
  function updateTeacherDrawer() {
    var countEl = document.getElementById('evtCount');
    if (countEl) countEl.textContent = String(telemetry.getEventCount());

    var drawer = document.getElementById('teacherDrawer');
    if (!drawer || drawer.hidden) return;

    var snap = telemetry.getSnapshot();
    var m = STATE.mastery;
    var pct = m.initialDone ? Math.round((100 * m.initialScore) / m.initialTotal) : '—';
    var scormPreview = global.SCORM ? global.SCORM.buildReport(snap) : {};

    var body = document.getElementById('tdBody');
    if (!body) return;
    body.innerHTML =
      '<div class="td-card"><h4>حالة الإتقان والنتيجة</h4>' +
      '<p>النسبة الأولية: <strong>' + esc(String(pct)) + (pct !== '—' ? '%' : '') + '</strong> (' + m.initialScore + ' / ' + m.initialTotal + ')</p>' +
      '<p>الحالة النهائية: <strong>' + esc(m.finalStatus || 'قيد التنفيذ') + '</strong></p>' +
      '<p>جسر SCORM: <strong>' + (global.SCORM && global.SCORM.done() ? 'تم الإرسال' : 'جاهز') + '</strong></p>' +
      '</div>' +
      '<div class="td-card"><h4>تغطية الأهداف</h4>' +
      DATA.objectives.map(function (o) {
        var st = snap.objectives[o.code] || { right: 0, total: 0 };
        return '<p><strong>' + esc(o.code) + '</strong>: ' + st.right + ' / ' + st.total + '</p>';
      }).join('') +
      '</div>' +
      '<div class="td-card"><h4>ملخص SCORM (cmi.suspend_data)</h4>' +
      '<pre class="td-json">' + esc(JSON.stringify(scormPreview, null, 2)) + '</pre>' +
      '</div>';
  }

  /* ---------------- Bootstrap ---------------- */
  function init() {
    var shell = document.getElementById('lessonShell');
    if (global.LessonFrame && shell) {
      global.LessonFrame.mount(shell, { canvas: { w: 1366, h: 768 } });
    }

    // Contact 1 — SCORM 1.2 resume check (scorm.js v2.0.1 opens/closes session automatically)
    if (global.SCORM && typeof global.SCORM.loadProgress === 'function' && !global.SCORM.done()) {
      try {
        var saved = JSON.parse(global.SCORM.loadProgress() || 'null');
        if (saved && typeof saved.idx === 'number' && saved.idx >= 0 && saved.idx < DATA.screenOrder.length) {
          STATE.idx = saved.idx;
          STATE.valuesCommitted = Boolean(saved.valuesCommitted);
        }
      } catch (e) {}
    }

    var prevBtn = document.getElementById('prevBtn');
    var nextBtn = document.getElementById('nextBtn');
    if (prevBtn) prevBtn.addEventListener('click', goPrev);
    if (nextBtn) nextBtn.addEventListener('click', goNext);

    var soundBtn = document.getElementById('soundBtn');
    if (soundBtn) {
      soundBtn.addEventListener('click', function () {
        STATE.soundOn = !STATE.soundOn;
        soundBtn.setAttribute('aria-pressed', String(STATE.soundOn));
        soundBtn.textContent = STATE.soundOn ? 'الصوت: مفعل' : 'الصوت: صامت';
        if (!STATE.soundOn) stopAudio(false);
      });
    }

    var teacherBtn = document.getElementById('teacherBtn');
    var drawer = document.getElementById('teacherDrawer');
    var closeBtn = document.getElementById('closeDrawerBtn');
    if (teacherBtn) {
      if (STATE.teacherMode) teacherBtn.hidden = false;
      teacherBtn.addEventListener('click', function () {
        if (!drawer) return;
        drawer.hidden = !drawer.hidden;
        updateTeacherDrawer();
      });
    }
    if (closeBtn && drawer) {
      closeBtn.addEventListener('click', function () { drawer.hidden = true; });
    }

    global.addEventListener('keydown', function (e) {
      if (e.altKey && (e.key === 't' || e.key === 'T')) {
        if (teacherBtn) teacherBtn.hidden = false;
        if (drawer) { drawer.hidden = !drawer.hidden; updateTeacherDrawer(); }
      }
    });

    telemetry.emit('lesson_started', { lessonId: DATA.meta.id });
    renderCurrentScreen(false);
    updateTeacherDrawer();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
