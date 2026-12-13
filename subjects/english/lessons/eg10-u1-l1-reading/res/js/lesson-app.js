/* EG10 Unit 1 Lesson 1 — Interactive Runtime Controller
   Wires GuideSpark v2.0 (Noro), LessonKit v1.0, SCORM 1.2 v2.0.1, AjyalReader, and Sulafat Audio */
(function () {
  'use strict';

  var D = window.LESSON_DATA;
  var SCREENS = [
    { id: 'S01', stage: '1 · Lead-In', title: 'Taking Pride in Our Beloved Egypt', task: 'Look at the Grand Egyptian Museum and the Pyramids. What makes people proud of their country?', guide: 'g_s01_hook' },
    { id: 'S02', stage: '2 · Vocabulary (1/5)', title: 'Key Word 1: civilization', task: 'Master the key word: civilization', guide: 'g_s02_v1', blockerIdx: 0 },
    { id: 'S03', stage: '2 · Vocabulary (2/5)', title: 'Key Word 2: crossroads', task: 'Master the key word: crossroads', guide: 'g_s03_v2', blockerIdx: 1 },
    { id: 'S04', stage: '2 · Vocabulary (3/5)', title: 'Key Word 3: merchant', task: 'Master the key word: merchant', guide: 'g_s04_v3', blockerIdx: 2 },
    { id: 'S05', stage: '2 · Vocabulary (4/5)', title: 'Key Word 4: monument', task: 'Master the key word: monument', guide: 'g_s05_v4', blockerIdx: 3 },
    { id: 'S06', stage: '2 · Vocabulary (5/5)', title: 'Key Word 5: heritage', task: 'Master the key word: heritage', guide: 'g_s06_v5', blockerIdx: 4 },
    { id: 'S07', stage: '3 · First Read (Gist)', title: 'Read Silently for the Main Idea', task: 'Read the whole passage silently once. Then choose the best overall summary.', guide: 'g_s07_gist' },
    { id: 'S08', stage: '3 · First Read (Headings)', title: 'Match Paragraphs to Headings', task: 'Match each paragraph (¶1–¶5) to its main idea.', guide: 'g_s08_match' },
    { id: 'S08b', stage: '3b · Crossroads Documentary', title: 'Egypt as a Crossroads for Trade', task: 'Watch the short documentary and answer both pause checkpoints.', guide: null },
    { id: 'S09', stage: '4 · Second Read (Detail)', title: 'Read Along & Highlight the Proof', task: 'Listen and read along, then decide if each statement is True or False and highlight the proof.', guide: 'g_s09_tf' },
    { id: 'S10', stage: '4 · Second Read (Scanning)', title: 'Scan for Specific Facts', task: 'Scan paragraphs 2, 3, and 4 to sort the exact facts into the right category.', guide: 'g_s10_scan' },
    { id: 'S11', stage: '4 · Second Read (Inference)', title: "Inference & Writer's Attitude", task: 'Read paragraphs 3 and 4 closely to answer why the writer uses these images and what attitude they show.', guide: 'g_s11_infer' },
    { id: 'S12', stage: '5 · Context Vocabulary', title: 'Deduce Meaning from Context', task: 'Use the surrounding sentences to work out the meaning of harmony, determination, sacrifices, and exchanged.', guide: 'g_s12_ctx' },
    { id: 'S13', stage: '5 · Word Map & Collocations', title: 'Word Families & Collocations', task: 'Build the word-family and collocation map, then spot the right preposition or form.', guide: 'g_s13_map' },
    { id: 'S14', stage: '5 · Grammar Bridge & Speaking', title: 'Notice Past Simple & Speak to a Visitor', task: 'Notice the past simple verbs in ¶2–¶3, then record a 20-second answer for a visitor.', guide: 'g_s14_speak' },
    { id: 'S15', stage: '6 · Values (A1)', title: 'Protecting Our Heritage', task: "Re-read paragraph 5 and choose one realistic action a student can take this month to protect Egypt's heritage.", guide: 'g_s15_val' },
    { id: 'S16', stage: '7 · Mastery Check', title: 'Mastery Check (Exam-Style)', task: 'Complete the 8-question Mastery Check. No hints, one attempt—read every sentence carefully.', guide: 'g_s16_mc' },
    { id: 'S17', stage: '7 · Targeted Repair', title: 'Diagnostic Mini-Lesson', task: "Let's repair the exact point you missed, check a Pro-Tip, and try one quick warm-up item.", guide: 'g_s17_rem' },
    { id: 'S18', stage: '7 · Mastery Complete', title: 'Mission Complete!', task: 'Review your skill breakdown across reading, vocabulary, and values.', guide: 'g_s18_win' }
  ];

  /* Lookup map from lowercase word -> glossary entry */
  var GLOSS_MAP = {};
  Object.keys(D.glossary).forEach(function (k) {
    var g = D.glossary[k];
    g.forms.forEach(function (f) { GLOSS_MAP[f.toLowerCase()] = g; });
  });

  var STATE = {
    idx: 0,
    audioUnlocked: false,
    readerFontPx: 18,
    readerFocus: false,
    lastPraiseIdx: -1,
    hookPicks: [],
    blockers: [{}, {}, {}, {}, {}],
    gp01Done: false,
    gp02Ans: {},
    gp02Done: false,
    vidCpDone: { cp1: false, cp2: false },
    gp03Idx: 0,
    gp03Done: [false, false, false],
    gp03Choice: [null, null, null],
    gp03PickedSent: [null, null, null],
    gp04Placed: {},
    gp04Done: false,
    gp05Done: [false, false],
    gp06Done: [false, false, false, false],
    gp07Done: [false, false, false],
    s14VerbsFound: [],
    s14RecordedUrl: null,
    gp08Done: false,
    // Mastery Check & Telemetry
    mcMode: 'initial', // 'initial' | 'retry'
    mcRetryIds: [],
    mcAnswers: {},
    mcInitialScore: null,
    mcInitialTotal: D.masteryItems.length,
    mcMissedObjs: [],
    mcRootCauses: [],
    mcFinalStatus: null,
    remMicroDone: {},
    scormReported: false
  };

  /* ---------- Audio Engine (Sulafat + Word-Bank Sprite) ---------- */
  var activeAudio = null;
  var spriteAudio = null;
  var spriteTimer = 0;
  var karaokeRaf = 0;

  function stopAllAudio() {
    if (karaokeRaf) { cancelAnimationFrame(karaokeRaf); karaokeRaf = 0; }
    if (spriteTimer) { clearTimeout(spriteTimer); spriteTimer = 0; }
    if (activeAudio) {
      try { activeAudio.pause(); activeAudio.currentTime = 0; } catch (e) {}
      activeAudio = null;
    }
    if (spriteAudio) {
      try { spriteAudio.pause(); } catch (e) {}
    }
    clearKaraoke();
    if (window.GuideSpark) window.GuideSpark.cancel();
  }

  function clearKaraoke() {
    document.querySelectorAll('.rw.is-karaoke').forEach(function (el) { el.classList.remove('is-karaoke'); });
    document.querySelectorAll('.reader-para.is-playing').forEach(function (el) { el.classList.remove('is-playing'); });
  }

  function playClip(clipId, opts) {
    opts = opts || {};
    stopAllAudio();
    if (!clipId) return null;
    var a = new Audio('audio/' + clipId + '.mp3');
    activeAudio = a;
    var scr = SCREENS[STATE.idx];
    var form = opts.form || (window.GuideSpark ? window.GuideSpark.formFor(clipId, '', { screenType: scr.id === 'S18' ? 'finale' : '' }) : 'speaking');
    if (opts.guide !== false && window.GuideSpark) {
      window.GuideSpark.say({ form: form, audio: a, clipId: clipId });
    }
    a.onended = function () {
      if (activeAudio === a) activeAudio = null;
      if (opts.guide !== false && window.GuideSpark) window.GuideSpark.done();
      if (opts.onEnd) opts.onEnd();
    };
    a.onerror = function () {
      if (activeAudio === a) activeAudio = null;
      if (opts.guide !== false && window.GuideSpark) window.GuideSpark.cancel();
    };
    var p = a.play();
    if (p && p.catch) p.catch(function () {});
    return a;
  }

  function playPraise() {
    var pool = D.noroPraise;
    var next = Math.floor(Math.random() * pool.length);
    if (next === STATE.lastPraiseIdx) next = (next + 1) % pool.length;
    STATE.lastPraiseIdx = next;
    playClip(pool[next], { form: 'praise' });
  }

  function playWordBank(rawWord) {
    var wb = window.AJYAL_WORDBANK;
    if (!wb || !wb.words) return;
    var key = String(rawWord || '').toLowerCase().replace(/[^a-z]/g, '');
    var span = wb.words[key];
    if (!span) return;
    if (spriteTimer) { clearTimeout(spriteTimer); spriteTimer = 0; }
    if (!spriteAudio) spriteAudio = new Audio(wb.src);
    try {
      spriteAudio.currentTime = span[0];
      var p = spriteAudio.play();
      if (p && p.catch) p.catch(function () {});
      var durMs = Math.max(120, Math.round((span[1] - span[0]) * 1000) + 40);
      spriteTimer = setTimeout(function () {
        try { spriteAudio.pause(); } catch (e) {}
      }, durMs);
    } catch (e) {}
  }

  function playParagraphKaraoke(paraNum, clipId, paraEl) {
    var a = playClip(clipId, { guide: false });
    if (!a) return;
    if (paraEl) paraEl.classList.add('is-playing');
    var timings = (window.AUDIO_WORDS && window.AUDIO_WORDS[clipId]) || [];
    var wordEls = paraEl ? Array.from(paraEl.querySelectorAll('.rw')) : [];
    var tick = function () {
      if (activeAudio !== a || a.paused || a.ended) {
        clearKaraoke();
        return;
      }
      var t = a.currentTime;
      for (var i = 0; i < timings.length && i < wordEls.length; i++) {
        var on = t >= timings[i].s && t <= timings[i].e + 0.08;
        wordEls[i].classList.toggle('is-karaoke', on);
      }
      karaokeRaf = requestAnimationFrame(tick);
    };
    karaokeRaf = requestAnimationFrame(tick);
  }

  document.addEventListener('pointerdown', function () {
    STATE.audioUnlocked = true;
  }, { once: true, capture: true });

  /* ---------- Popover Glossary ---------- */
  function openGlossaryPopover(gloss) {
    var pop = document.getElementById('glossPopover');
    if (!pop || !gloss) return;
    pop.innerHTML =
      '<img class="gloss-pop-img" src="' + gloss.img + '" alt="' + gloss.word + '">' +
      '<div class="gloss-pop-body">' +
        '<div class="gloss-pop-head">' +
          '<span class="gloss-pop-word">' + gloss.word + '</span>' +
          '<div>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="popListenWord">🔊 Word</button> ' +
            '<button type="button" class="btn btn-secondary btn-sm" id="popListenMean">🔊 Meaning</button> ' +
            '<button type="button" class="gloss-pop-close" id="popClose" aria-label="Close">×</button>' +
          '</div>' +
        '</div>' +
        '<div style="font-size:14px;color:#27384D;">' + gloss.meaning + '</div>' +
      '</div>';
    pop.classList.add('is-open');
    document.getElementById('popClose').onclick = closeGlossaryPopover;
    document.getElementById('popListenWord').onclick = function () { playClip(gloss.wordAudio, { guide: false }); };
    document.getElementById('popListenMean').onclick = function () { playClip(gloss.meanAudio, { guide: false }); };
    playClip(gloss.wordAudio, { guide: false });
  }

  function closeGlossaryPopover() {
    var pop = document.getElementById('glossPopover');
    if (pop) pop.classList.remove('is-open');
  }

  /* ---------- AjyalReader Builder ---------- */
  function renderReaderHTML(opts) {
    opts = opts || {};
    var allowAudio = !!opts.allowAudio;
    var evidenceMode = !!opts.evidenceMode;
    var spotlight = opts.spotlight || null;
    var verbTargets = opts.verbTargets || null;
    var onlyParas = opts.onlyParas || null;

    var html = '<div class="reader-shell' + (STATE.readerFocus ? ' is-focus' : '') + '" id="ajyalReader">' +
      '<div class="reader-toolbar">' +
        '<span class="reader-title-bar">AjyalReader · U1.PRIDE</span>' +
        '<div class="reader-controls">' +
          '<button type="button" class="reader-tool-btn" id="rdFontDec" aria-label="Smaller text">A−</button>' +
          '<button type="button" class="reader-tool-btn" id="rdFontInc" aria-label="Larger text">A+</button>' +
          '<button type="button" class="reader-tool-btn' + (STATE.readerFocus ? ' is-active' : '') + '" id="rdFocus">Focus</button>' +
          (allowAudio
            ? '<span class="reader-tool-btn is-active" style="cursor:default;">🔊 Read-Along Unlocked</span>'
            : '<span class="reader-tool-btn is-locked" title="Complete the silent first read to unlock read-along audio">🔒 Read First</span>') +
        '</div>' +
      '</div>' +
      '<div class="reader-content" style="--reader-fs:' + STATE.readerFontPx + 'px;">' +
        '<h3 class="reader-pass-title">' + D.passage.title + '</h3>';

    D.passage.paragraphs.forEach(function (p) {
      if (onlyParas && onlyParas.indexOf(p.num) < 0) return;
      html += '<div class="reader-para" data-para="' + p.num + '">';
      html += '<div class="para-head"><span class="para-num">Paragraph ' + p.num + '</span>';
      if (allowAudio) {
        html += '<button type="button" class="para-listen-btn" data-play-para="' + p.num + '" data-audio="' + p.audio + '">🔊 Listen ¶' + p.num + '</button>';
      }
      html += '</div><div>';

      p.sentences.forEach(function (sent, sIdx) {
        var sentCls = 'ev-sentence';
        if (spotlight && spotlight.para === p.num && spotlight.sent === sIdx) sentCls += ' is-ev-spotlight';
        if (opts.pickedKey && opts.pickedKey === (p.num + ':' + sIdx)) sentCls += ' is-ev-picked';
        if (opts.rightKey && opts.rightKey === (p.num + ':' + sIdx)) sentCls += ' is-ev-right';

        var tokens = sent.split(/(\s+)/);
        var inner = tokens.map(function (tok) {
          if (/^\s+$/.test(tok) || !tok) return tok;
          var clean = tok.toLowerCase().replace(/[^a-z]/g, '');
          if (!clean) return tok;
          var cls = 'rw';
          var attrs = ' data-word="' + clean + '"';
          var gl = GLOSS_MAP[clean];
          if (gl) {
            cls += ' is-gloss' + (gl.isBlocker ? ' is-blocker' : '');
            attrs += ' data-gloss="' + clean + '"';
          }
          if (verbTargets && verbTargets.indexOf(clean) >= 0) {
            cls += ' is-verb-target';
            if (STATE.s14VerbsFound.indexOf(clean) >= 0) cls += ' is-verb-found';
          }
          return '<span class="' + cls + '"' + attrs + '>' + tok + '</span>';
        }).join('');

        if (evidenceMode) {
          html += '<span class="' + sentCls + '" data-ev="' + p.num + ':' + sIdx + '">' + inner + '</span> ';
        } else {
          html += '<span class="' + (spotlight && spotlight.para === p.num && spotlight.sent === sIdx ? 'ev-sentence is-ev-spotlight' : '') + '">' + inner + '</span> ';
        }
      });

      html += '</div>';
      if (p.reconCard && !onlyParas) {
        html += '<div style="margin-top:8px;"><button type="button" class="btn btn-secondary btn-sm" data-toggle-recon="1">🏛️ View Library of Alexandria Reconstruction</button>' +
          '<figure class="reader-inline-fig" id="alexReconFig" style="display:none;"><img src="' + p.reconCard.src + '" alt="' + p.reconCard.alt + '"><figcaption>' + p.reconCard.caption + '</figcaption></figure></div>';
      }
      html += '</div>';
      if (p.afterImage && opts.showInlineImages) {
        html += '<figure class="reader-inline-fig"><img src="' + p.afterImage.src + '" alt="' + p.afterImage.alt + '"><figcaption>' + p.afterImage.caption + '</figcaption></figure>';
      }
    });

    html += '</div></div>';
    return html;
  }

  function wireReaderEvents(opts) {
    opts = opts || {};
    var rd = document.getElementById('ajyalReader');
    if (!rd) return;
    var dec = document.getElementById('rdFontDec');
    var inc = document.getElementById('rdFontInc');
    var foc = document.getElementById('rdFocus');
    if (dec) dec.onclick = function () { STATE.readerFontPx = Math.max(15, STATE.readerFontPx - 2); rd.querySelector('.reader-content').style.setProperty('--reader-fs', STATE.readerFontPx + 'px'); };
    if (inc) inc.onclick = function () { STATE.readerFontPx = Math.min(24, STATE.readerFontPx + 2); rd.querySelector('.reader-content').style.setProperty('--reader-fs', STATE.readerFontPx + 'px'); };
    if (foc) foc.onclick = function () { STATE.readerFocus = !STATE.readerFocus; rd.classList.toggle('is-focus', STATE.readerFocus); foc.classList.toggle('is-active', STATE.readerFocus); };

    rd.querySelectorAll('[data-play-para]').forEach(function (btn) {
      btn.onclick = function () {
        var pNum = Number(btn.getAttribute('data-play-para'));
        var cid = btn.getAttribute('data-audio');
        playParagraphKaraoke(pNum, cid, btn.closest('.reader-para'));
      };
    });

    rd.querySelectorAll('[data-toggle-recon]').forEach(function (btn) {
      btn.onclick = function () {
        var fig = document.getElementById('alexReconFig');
        if (fig) fig.style.display = fig.style.display === 'none' ? 'block' : 'none';
      };
    });

    rd.querySelectorAll('.rw').forEach(function (el) {
      el.onclick = function (ev) {
        var w = el.getAttribute('data-word');
        if (opts.onVerbTap && el.classList.contains('is-verb-target')) {
          ev.stopPropagation();
          opts.onVerbTap(w, el);
          return;
        }
        if (opts.evidenceMode) return; // let sentence click handle evidence selection
        var gKey = el.getAttribute('data-gloss');
        if (gKey && GLOSS_MAP[gKey]) {
          openGlossaryPopover(GLOSS_MAP[gKey]);
        } else {
          playWordBank(w);
        }
      };
    });

    if (opts.evidenceMode && opts.onEvidencePick) {
      rd.querySelectorAll('.ev-sentence').forEach(function (el) {
        el.onclick = function () {
          opts.onEvidencePick(el.getAttribute('data-ev'));
        };
      });
    }
  }

  /* ---------- Telemetry & SCORM Helper ---------- */
  function getTelemetrySnapshot() {
    var objStats = {};
    D.objectives.forEach(function (o) {
      objStats[o.id] = { code: o.id, title: o.title, type: o.type, correct: 0, total: 0 };
    });
    D.masteryItems.forEach(function (item) {
      var st = objStats[item.obj];
      if (!st) return;
      st.total += 1;
      var ans = STATE.mcAnswers[item.id];
      if (ans && ans.isCorrect) st.correct += 1;
    });
    var objectives = D.objectives.map(function (o) {
      var st = objStats[o.id];
      var pct = st.total > 0 ? Math.round((100 * st.correct) / st.total) : (o.type === 'affective' && STATE.gp08Done ? 100 : 0);
      return {
        code: o.id,
        objective_id: o.id,
        type: o.type,
        items_completed: st.total,
        mastery_pct: pct,
        status: o.type === 'affective' ? (STATE.gp08Done || pct === 100 ? 'internalized' : 'not_started') : (st.total > 0 ? 'completed' : 'not_started')
      };
    });
    return {
      final_mastery_report: {
        initial_score: STATE.mcInitialScore === null ? 0 : STATE.mcInitialScore,
        initial_total: STATE.mcInitialTotal,
        status: STATE.mcFinalStatus || 'in_progress'
      },
      objectives: objectives
    };
  }

  function saveMidpoint() {
    if (window.SCORM && window.SCORM.active()) {
      window.SCORM.saveProgress({ idx: STATE.idx, hookPicks: STATE.hookPicks, gp08Done: STATE.gp08Done }, SCREENS[STATE.idx].id);
    }
  }

  /* ---------- Screen Renderers ---------- */
  function canAdvance() {
    var id = SCREENS[STATE.idx].id;
    if (id === 'S01') return STATE.hookPicks.length > 0;
    if (['S02', 'S03', 'S04', 'S05', 'S06'].indexOf(id) >= 0) {
      var b = STATE.blockers[SCREENS[STATE.idx].blockerIdx];
      return !!(b.mDone && b.pDone && b.oDone && b.fDone);
    }
    if (id === 'S07') return STATE.gp01Done;
    if (id === 'S08') return STATE.gp02Done;
    if (id === 'S08b') return STATE.vidCpDone.cp1 && STATE.vidCpDone.cp2;
    if (id === 'S09') return STATE.gp03Done.every(Boolean);
    if (id === 'S10') return STATE.gp04Done;
    if (id === 'S11') return STATE.gp05Done.every(Boolean);
    if (id === 'S12') return STATE.gp06Done.every(Boolean);
    if (id === 'S13') return STATE.gp07Done.every(Boolean);
    if (id === 'S14') return STATE.s14VerbsFound.length >= 4;
    if (id === 'S15') return STATE.gp08Done;
    if (id === 'S16') return false; // handled by Submit button
    if (id === 'S17') return false; // handled by Retry button
    return false;
  }

  function goTo(newIdx) {
    stopAllAudio();
    closeGlossaryPopover();
    if (STATE.idx === 12 && newIdx > 12) saveMidpoint(); // save point after S12
    STATE.idx = Math.max(0, Math.min(SCREENS.length - 1, newIdx));
    renderCurrentScreen();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderCurrentScreen() {
    var scr = SCREENS[STATE.idx];
    var card = document.getElementById('screenCard');
    card.dataset.screenId = scr.id;

    // Update top bar & progress
    document.getElementById('stagePill').textContent = scr.stage;
    var pct = Math.round(((STATE.idx + 1) / SCREENS.length) * 100);
    document.getElementById('progressFill').style.width = pct + '%';
    document.getElementById('progressLabel').textContent = 'Screen ' + (STATE.idx + 1) + ' of ' + SCREENS.length;

    // Build header with GuideSpark home button + cue-pill (placed by LessonKit as .task-line)
    var html =
      '<div class="screen-head">' +
        '<button type="button" id="guideHomeBtn" aria-label="Hear the guide again"></button>' +
        '<div class="screen-head-text">' +
          '<div class="screen-kicker">' + scr.stage + '</div>' +
          '<h2 class="screen-title">' + scr.title + '</h2>' +
          '<span class="cue-pill">' + scr.task + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="screen-body" id="screenBody"></div>';

    if (scr.id !== 'S16' && scr.id !== 'S17' && scr.id !== 'S18') {
      html +=
        '<div class="nav-footer">' +
          '<button type="button" class="btn btn-secondary" id="prevBtn"' + (STATE.idx === 0 ? ' disabled' : '') + '>← Back</button>' +
          '<button type="button" class="btn btn-primary" id="nextBtn"' + (canAdvance() ? '' : ' disabled') + '>Continue →</button>' +
        '</div>';
    }

    card.innerHTML = html;
    if (window.LessonKit) window.LessonKit.placeTaskLine(card);

    var homeBtn = document.getElementById('guideHomeBtn');
    if (window.GuideSpark && homeBtn) {
      window.GuideSpark.attachHome(homeBtn);
      homeBtn.onclick = function () {
        if (scr.guide) playClip(scr.guide, { form: scr.id === 'S18' ? 'mastery' : undefined });
      };
    }

    var prevBtn = document.getElementById('prevBtn');
    var nextBtn = document.getElementById('nextBtn');
    if (prevBtn) prevBtn.onclick = function () { goTo(STATE.idx - 1); };
    if (nextBtn) nextBtn.onclick = function () { goTo(STATE.idx + 1); };

    var body = document.getElementById('screenBody');
    if (scr.id === 'S01') renderS01(body);
    else if (scr.blockerIdx !== undefined) renderBlocker(body, scr.blockerIdx);
    else if (scr.id === 'S07') renderS07(body);
    else if (scr.id === 'S08') renderS08(body);
    else if (scr.id === 'S08b') renderS08b(body);
    else if (scr.id === 'S09') renderS09(body);
    else if (scr.id === 'S10') renderS10(body);
    else if (scr.id === 'S11') renderS11(body);
    else if (scr.id === 'S12') renderS12(body);
    else if (scr.id === 'S13') renderS13(body);
    else if (scr.id === 'S14') renderS14(body);
    else if (scr.id === 'S15') renderS15(body);
    else if (scr.id === 'S16') renderS16(body);
    else if (scr.id === 'S17') renderS17(body);
    else if (scr.id === 'S18') renderS18(body);

    // Auto-play guide line after first user gesture
    if (STATE.audioUnlocked && scr.guide) {
      playClip(scr.guide, { form: scr.id === 'S18' ? 'mastery' : undefined });
    }
  }

  function refreshNext() {
    var nextBtn = document.getElementById('nextBtn');
    if (nextBtn) nextBtn.disabled = !canAdvance();
  }

  /* S01: Hook & Context Lead-In */
  function renderS01(body) {
    var drivers = [
      'Ancient achievements in science, writing, and architecture',
      'Modern development — new roads, bridges, and museums',
      'Natural beauty and iconic landmarks like the Nile and Pyramids',
      'Shared culture, values, and citizens working together'
    ];
    body.innerHTML =
      '<div class="split-2">' +
        '<div class="media-frame">' +
          '<img src="img/img_gem_pyramids.jpg" alt="The Grand Egyptian Museum facade in Giza">' +
          '<div class="media-caption">The Grand Egyptian Museum in Giza — where ancient heritage meets modern Egypt (Wikimedia Commons, Public domain).</div>' +
        '</div>' +
        '<div>' +
          '<p style="margin-top:0;font-weight:700;color:var(--navy);">Predict before you read: choose 1 or 2 ideas you expect the passage to mention.</p>' +
          '<div class="choice-grid" id="hookChoices"></div>' +
          '<div class="fb-box" id="hookFb" style="display:' + (STATE.hookPicks.length ? 'block' : 'none') + ';">' +
            '<span class="fb-label">Prediction locked!</span> You will test your prediction when you read the passage in Stage 3.' +
          '</div>' +
        '</div>' +
      '</div>';
    var box = document.getElementById('hookChoices');
    drivers.forEach(function (d, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn' + (STATE.hookPicks.indexOf(i) >= 0 ? ' is-selected' : '');
      btn.textContent = d;
      btn.onclick = function () {
        var pos = STATE.hookPicks.indexOf(i);
        if (pos >= 0) STATE.hookPicks.splice(pos, 1);
        else if (STATE.hookPicks.length < 2) STATE.hookPicks.push(i);
        else { STATE.hookPicks.shift(); STATE.hookPicks.push(i); }
        renderS01(body);
        refreshNext();
      };
      box.appendChild(btn);
    });
  }

  /* S02–S06: 4-Beat Gated Blocker Vocabulary Card (M -> P -> Oral -> F) */
  function renderBlocker(body, bIdx) {
    var item = D.blockers[bIdx];
    var st = STATE.blockers[bIdx];
    st.listens = st.listens || 0;
    var sounds = window.LessonKit ? window.LessonKit.order('snd_' + item.word, item.sounds) : item.sounds;
    var ccqs = window.LessonKit ? window.LessonKit.order('ccq_' + item.word, item.ccqOptions) : item.ccqOptions;

    body.innerHTML =
      '<div class="vocab-stage">' +
        '<div class="vocab-card-visual">' +
          '<img src="' + item.img + '" alt="' + item.imgAlt + '">' +
          '<div class="vocab-word-banner">' +
            '<span class="vocab-word-big">' + item.word + '</span>' +
            '<span class="vocab-pos">' + item.pos + '</span>' +
          '</div>' +
          '<div class="vocab-meaning-box">' + item.meaning + '</div>' +
        '</div>' +
        '<div class="beat-steps">' +
          // Step 1: Meaning (M)
          '<div class="beat-card' + (st.mDone ? ' is-done' : '') + '">' +
            '<div class="beat-head"><span>1. Meaning (M)</span><span class="beat-status">' + (st.mDone ? 'Unlocked' : 'Listen') + '</span></div>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="bMeanBtn">🔊 Hear the meaning</button>' +
          '</div>' +
          // Step 2: Pronunciation (P) - 3-square sound discovery
          '<div class="beat-card' + (!st.mDone ? ' is-locked' : '') + (st.pDone ? ' is-done' : '') + '">' +
            '<div class="beat-head"><span>2. Sound Discovery (P) — Tap the target word</span><span class="beat-status">' + (st.pDone ? 'Matched' : '3 squares') + '</span></div>' +
            '<div class="sound-squares" id="bSounds"></div>' +
          '</div>' +
          // Step 3: Oral — Listen 3x + Syllable sweep + Say aloud
          '<div class="beat-card' + (!st.pDone ? ' is-locked' : '') + (st.oDone ? ' is-done' : '') + '">' +
            '<div class="beat-head"><span>3. Listen 3× & Say Aloud (Oral)</span><span class="beat-status">' + Math.min(3, st.listens) + ' / 3 listens</span></div>' +
            '<div class="syllable-row" id="bSyls">' + item.syllables.map(function (s, i) { return '<span class="syl-pill" data-si="' + i + '">' + s + '</span>'; }).join(' · ') + '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
              '<button type="button" class="btn btn-secondary btn-sm" id="bListen3">🔊 Listen & Sweep (' + Math.min(3, st.listens) + '/3)</button>' +
              '<button type="button" class="btn btn-gold btn-sm" id="bSaidBtn"' + (st.listens < 3 ? ' disabled' : '') + '>🎙️ I said it aloud</button>' +
            '</div>' +
          '</div>' +
          // Step 4: Form / CCQ (F)
          '<div class="beat-card' + (!st.oDone ? ' is-locked' : '') + (st.fDone ? ' is-done' : '') + '">' +
            '<div class="beat-head"><span>4. Quick Meaning Check (CCQ)</span><span class="beat-status">' + (st.fDone ? 'Mastered' : '1-tap check') + '</span></div>' +
            '<p style="margin:0 0 8px;font-weight:700;font-size:15px;">' + item.ccq + ' <button type="button" class="btn btn-secondary btn-sm" id="bCcqAudio">🔊</button></p>' +
            '<div class="choice-grid" id="bCcqOpts"></div>' +
            '<div id="bCcqFb"></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById('bMeanBtn').onclick = function () {
      st.mDone = true;
      playClip(item.meanAudio, { guide: false });
      renderBlocker(body, bIdx);
    };

    var sndBox = document.getElementById('bSounds');
    sounds.forEach(function (so) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sound-sq' + (st.pDone && so.isCorrect ? ' is-correct' : '');
      btn.innerHTML = '<span>🔊</span><span>' + so.label + '</span>';
      btn.onclick = function () {
        playClip(so.audio, { guide: false });
        if (so.isCorrect) {
          st.pDone = true;
          renderBlocker(body, bIdx);
        } else {
          btn.classList.add('is-wrong');
          if (window.GuideSpark) window.GuideSpark.react('encourage', 1000);
        }
      };
      sndBox.appendChild(btn);
    });

    document.getElementById('bListen3').onclick = function () {
      st.listens = (st.listens || 0) + 1;
      playClip(item.wordAudio, { guide: false });
      var pills = body.querySelectorAll('.syl-pill');
      pills.forEach(function (p, idx) {
        setTimeout(function () {
          pills.forEach(function (x) { x.classList.remove('is-lit'); });
          p.classList.add('is-lit');
        }, idx * 170);
      });
      setTimeout(function () {
        pills.forEach(function (x) { x.classList.remove('is-lit'); });
        renderBlocker(body, bIdx);
      }, pills.length * 170 + 200);
    };

    document.getElementById('bSaidBtn').onclick = function () {
      st.oDone = true;
      renderBlocker(body, bIdx);
    };

    document.getElementById('bCcqAudio').onclick = function () {
      playClip(item.ccqAudio, { form: 'question' });
    };

    var ccqBox = document.getElementById('bCcqOpts');
    ccqs.forEach(function (co) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn' + (st.fDone && co.isCorrect ? ' is-correct' : '');
      btn.textContent = co.label;
      btn.onclick = function () {
        if (co.isCorrect) {
          st.fDone = true;
          playPraise();
          renderBlocker(body, bIdx);
          refreshNext();
        } else {
          btn.classList.add('is-wrong');
          document.getElementById('bCcqFb').innerHTML = '<div class="fb-box hint"><span class="fb-label">Check the meaning card:</span> ' + item.meaning + '</div>';
          if (window.GuideSpark) window.GuideSpark.react('encourage', 1200);
        }
      };
      ccqBox.appendChild(btn);
    });
  }

  /* S07: Silent First Read + Gist MCQ (GP-01) */
  function renderS07(body) {
    var opts = window.LessonKit ? window.LessonKit.order('gp01', D.gp01.options) : D.gp01.options;
    body.innerHTML =
      '<div class="split-2">' +
        renderReaderHTML({ allowAudio: false, showInlineImages: true }) +
        '<div>' +
          '<p style="margin-top:0;font-weight:800;color:var(--navy);">' + D.gp01.stem + '</p>' +
          '<div class="choice-grid" id="gp01Opts"></div>' +
          '<div id="gp01Fb"></div>' +
        '</div>' +
      '</div>';
    wireReaderEvents({});
    var box = document.getElementById('gp01Opts');
    opts.forEach(function (o) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn' + (STATE.gp01Done && o.isCorrect ? ' is-correct' : '');
      btn.textContent = o.text;
      btn.onclick = function () {
        if (o.isCorrect) {
          STATE.gp01Done = true;
          btn.classList.add('is-correct');
          document.getElementById('gp01Fb').innerHTML = '<div class="fb-box ok"><span class="fb-label">Claim → Evidence → Reasoning:</span> ' + o.feedback + '</div>';
          playClip(o.audio, { form: 'praise' });
          refreshNext();
        } else {
          btn.classList.add('is-wrong');
          document.getElementById('gp01Fb').innerHTML = '<div class="fb-box hint"><span class="fb-label">Hint:</span> ' + o.hint + '</div>';
          playClip(o.audio, { form: 'encourage' });
        }
      };
      box.appendChild(btn);
    });
  }

  /* S08: Match Paragraphs 1-5 to Headings (GP-02) */
  function renderS08(body) {
    var heads = window.LessonKit ? window.LessonKit.order('gp02_h', D.gp02.headings) : D.gp02.headings;
    body.innerHTML =
      '<div class="split-2">' +
        renderReaderHTML({ allowAudio: false, showInlineImages: false }) +
        '<div>' +
          '<div class="match-grid" id="gp02Rows"></div>' +
          '<div style="margin-top:14px;"><button type="button" class="btn btn-gold" id="gp02Check">Check My Matches</button></div>' +
          '<div id="gp02Fb"></div>' +
        '</div>' +
      '</div>';
    wireReaderEvents({});
    var rows = document.getElementById('gp02Rows');
    [1, 2, 3, 4, 5].forEach(function (pNum) {
      var row = document.createElement('div');
      row.className = 'match-row';
      var selHtml = '<option value="">Choose a heading…</option>' + heads.map(function (h) {
        return '<option value="' + h.id + '"' + (STATE.gp02Ans[pNum] === h.id ? ' selected' : '') + '>' + h.text + '</option>';
      }).join('');
      row.innerHTML = '<strong>Paragraph ' + pNum + '</strong><select class="match-select" data-p="' + pNum + '">' + selHtml + '</select>';
      rows.appendChild(row);
    });
    rows.querySelectorAll('select').forEach(function (s) {
      s.onchange = function () { STATE.gp02Ans[Number(s.getAttribute('data-p'))] = s.value; };
    });
    document.getElementById('gp02Check').onclick = function () {
      var wrong = [], usedDistractor = false;
      [1, 2, 3, 4, 5].forEach(function (pNum) {
        var val = STATE.gp02Ans[pNum];
        if (val === 'hd') usedDistractor = true;
        if (val !== D.gp02.answers[pNum]) wrong.push('¶' + pNum);
      });
      if (wrong.length === 0) {
        STATE.gp02Done = true;
        document.getElementById('gp02Fb').innerHTML = '<div class="fb-box ok"><span class="fb-label">Excellent!</span> Every paragraph matches its core main idea from ¶1 (timeless home) to ¶5 (every citizen\'s duty).</div>';
        playPraise();
        refreshNext();
      } else {
        var msg = usedDistractor ? D.gp02.distractorHint : ('Recheck ' + wrong.join(', ') + ' — read the first and last sentence of each paragraph.');
        document.getElementById('gp02Fb').innerHTML = '<div class="fb-box hint"><span class="fb-label">Check again:</span> ' + msg + '</div>';
        if (window.GuideSpark) window.GuideSpark.react('encourage', 1200);
      }
    };
  }

  /* S08b: Hybrid Documentary Video (vid_crossroads_doc) with 2 Pause Checkpoints */
  function renderS08b(body) {
    var vd = D.videoDoc;
    body.innerHTML =
      '<div class="video-stage">' +
        '<video id="docVideo" controls playsinline preload="metadata">' +
          '<source src="' + vd.src + '" type="video/mp4">' +
          '<track kind="captions" src="' + vd.vtt + '" srclang="en" label="English" default>' +
        '</video>' +
      '</div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-top:10px;gap:10px;flex-wrap:wrap;">' +
        '<div>' + (window.LessonKit ? window.LessonKit.slotsHtml((STATE.vidCpDone.cp1 ? 1 : 0) + (STATE.vidCpDone.cp2 ? 1 : 0), 2, 'Checkpoints') : '') + ' <span style="font-size:13px;color:var(--muted);margin-left:8px;">Checkpoints unlock automatically at 0:20 and 0:47</span></div>' +
        '<div style="display:flex;gap:8px;">' +
          '<button type="button" class="btn btn-secondary btn-sm" id="jumpCp1">↺ Replay Part 1</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="jumpCp2">↺ Replay Part 2</button>' +
        '</div>' +
      '</div>' +
      '<div id="vidCpHost"></div>';

    var vid = document.getElementById('docVideo');
    var shownCp = null;

    function showCheckpoint(cp) {
      shownCp = cp.id;
      vid.pause();
      var host = document.getElementById('vidCpHost');
      var opts = window.LessonKit ? window.LessonKit.order('vid_' + cp.id, cp.options) : cp.options;
      host.innerHTML =
        '<div class="cp-overlay">' +
          '<div class="cp-title">' + cp.question + '</div>' +
          '<div class="choice-grid" id="vidCpOpts"></div>' +
          '<div style="margin-top:10px;"><button type="button" class="btn btn-secondary btn-sm" id="vidReplayPart">↺ Replay this part</button></div>' +
          '<div id="vidCpFb"></div>' +
        '</div>';
      document.getElementById('vidReplayPart').onclick = function () {
        host.innerHTML = '';
        shownCp = null;
        vid.currentTime = cp.replayFrom;
        vid.play();
      };
      var optBox = document.getElementById('vidCpOpts');
      opts.forEach(function (o) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
        btn.textContent = o.text;
        btn.onclick = function () {
          if (o.isCorrect) {
            STATE.vidCpDone[cp.id] = true;
            btn.classList.add('is-correct');
            document.getElementById('vidCpFb').innerHTML = '<div class="fb-box ok"><span class="fb-label">Spot on!</span> Resuming the documentary…</div>';
            refreshNext();
            setTimeout(function () {
              host.innerHTML = '';
              shownCp = null;
              if (vid.currentTime < cp.pauseAt + 1.0) vid.currentTime = cp.pauseAt + 0.9;
              vid.play();
            }, 900);
          } else {
            btn.classList.add('is-wrong');
            document.getElementById('vidCpFb').innerHTML = '<div class="fb-box hint"><span class="fb-label">Clue:</span> ' + cp.hint + '</div>';
          }
        };
        optBox.appendChild(btn);
      });
    }

    vid.ontimeupdate = function () {
      if (shownCp) return;
      if (!STATE.vidCpDone.cp1 && vid.currentTime >= vd.checkpoints[0].pauseAt) {
        showCheckpoint(vd.checkpoints[0]);
      } else if (!STATE.vidCpDone.cp2 && vid.currentTime >= vd.checkpoints[1].pauseAt) {
        showCheckpoint(vd.checkpoints[1]);
      }
    };
    document.getElementById('jumpCp1').onclick = function () { vid.currentTime = 0; vid.play(); };
    document.getElementById('jumpCp2').onclick = function () { vid.currentTime = vd.checkpoints[1].replayFrom; vid.play(); };
  }

  /* S09: Read-Along + True/False with AjyalReader Evidence Spotlight (GP-03) */
  function renderS09(body) {
    var idx = STATE.gp03Idx;
    var item = D.gp03.items[idx];
    var doneCount = STATE.gp03Done.filter(Boolean).length;
    var pickedKey = STATE.gp03PickedSent[idx];
    var rightKey = STATE.gp03Done[idx] ? (item.para + ':' + item.evidenceIdx) : null;

    body.innerHTML =
      '<div class="split-2">' +
        renderReaderHTML({ allowAudio: true, evidenceMode: true, pickedKey: pickedKey, rightKey: rightKey }) +
        '<div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">' +
            '<strong style="color:var(--navy);">Statement ' + (idx + 1) + ' of 3</strong>' +
            (window.LessonKit ? window.LessonKit.slotsHtml(doneCount, 3, 'Evidence statements') : '') +
          '</div>' +
          '<div style="padding:14px;border-radius:12px;background:#F5F9FF;border:1px solid var(--border);font-weight:700;margin-bottom:12px;">' + item.statement + '</div>' +
          '<p style="font-size:14px;font-weight:700;margin:0 0 8px;color:var(--navy-mid);">Step 1: Choose True or False</p>' +
          '<div style="display:flex;gap:10px;margin-bottom:14px;">' +
            '<button type="button" class="choice-btn' + (STATE.gp03Choice[idx] === true ? ' is-selected' : '') + '" id="tfTrue" style="text-align:center;">True</button>' +
            '<button type="button" class="choice-btn' + (STATE.gp03Choice[idx] === false ? ' is-selected' : '') + '" id="tfFalse" style="text-align:center;">False</button>' +
          '</div>' +
          '<p style="font-size:14px;font-weight:700;margin:0 0 8px;color:var(--navy-mid);">Step 2: Click the exact sentence in the passage that proves your answer</p>' +
          '<div style="font-size:14px;color:var(--muted);margin-bottom:12px;">' + (pickedKey ? 'Selected sentence: ¶' + pickedKey.split(':')[0] : 'No sentence highlighted yet.') + '</div>' +
          '<button type="button" class="btn btn-gold" id="tfCheck">Check Answer & Proof</button>' +
          '<div id="tfFb"></div>' +
          '<div style="margin-top:12px;display:flex;gap:8px;">' +
            [0, 1, 2].map(function (i) {
              return '<button type="button" class="btn btn-sm ' + (i === idx ? 'btn-primary' : 'btn-secondary') + '" data-tfi="' + i + '">' + (STATE.gp03Done[i] ? '✓ ' : '') + 'Item ' + (i + 1) + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
      '</div>';

    wireReaderEvents({
      evidenceMode: true,
      onEvidencePick: function (key) {
        STATE.gp03PickedSent[idx] = key;
        renderS09(body);
      }
    });

    document.getElementById('tfTrue').onclick = function () { STATE.gp03Choice[idx] = true; renderS09(body); };
    document.getElementById('tfFalse').onclick = function () { STATE.gp03Choice[idx] = false; renderS09(body); };
    body.querySelectorAll('[data-tfi]').forEach(function (b) {
      b.onclick = function () { STATE.gp03Idx = Number(b.getAttribute('data-tfi')); renderS09(body); };
    });

    document.getElementById('tfCheck').onclick = function () {
      var ch = STATE.gp03Choice[idx];
      var pk = STATE.gp03PickedSent[idx];
      var goodSent = (pk === item.para + ':' + item.evidenceIdx) || (item.evidenceAltIdx !== undefined && pk === item.para + ':' + item.evidenceAltIdx);
      if (ch === item.answer && goodSent) {
        STATE.gp03Done[idx] = true;
        playPraise();
        renderS09(body);
        document.getElementById('tfFb').innerHTML = '<div class="fb-box ok"><span class="fb-label">Verified!</span> Your True/False choice and highlighted evidence in ¶' + item.para + ' match exactly.</div>';
        refreshNext();
      } else {
        document.getElementById('tfFb').innerHTML = '<div class="fb-box hint"><span class="fb-label">Hint:</span> ' + item.hint + '</div>';
        playClip(item.hintAudio, { form: 'encourage' });
      }
    };
  }

  /* S10: Scanning Categorization (GP-04) */
  function renderS10(body) {
    body.innerHTML =
      '<div style="display:flex;gap:14px;align-items:center;margin-bottom:12px;flex-wrap:wrap;">' +
        '<img src="img/img_cairo_bridge.jpg" alt="Modern Cairo bridge" style="width:120px;height:74px;object-fit:cover;border-radius:10px;border:1px solid var(--border);">' +
        '<p style="margin:0;font-size:15px;flex:1;">Sort all 6 cards into the correct category—two cards are <strong>text traps</strong> that do not appear in the passage.</p>' +
      '</div>' +
      '<div id="gp04Pool"></div>' +
      '<div class="bucket-grid" id="gp04Buckets"></div>' +
      '<div style="margin-top:14px;"><button type="button" class="btn btn-gold" id="gp04Check">Check Sorted Facts</button></div>' +
      '<div id="gp04Fb"></div>';

    var pool = document.getElementById('gp04Pool');
    var unplaced = D.gp04.cards.filter(function (c) { return !STATE.gp04Placed[c.id]; });
    if (unplaced.length) {
      pool.innerHTML = '<div style="font-size:13px;font-weight:700;color:var(--muted);margin-bottom:6px;">Cards to sort:</div>';
      unplaced.forEach(function (c) {
        var el = document.createElement('div');
        el.className = 'sort-card';
        el.innerHTML = '<div>' + c.text + '</div><div class="sort-actions">' +
          D.gp04.buckets.map(function (b) { return '<button type="button" class="sort-chip" data-cid="' + c.id + '" data-bid="' + b.id + '">→ ' + b.title + '</button>'; }).join('') +
        '</div>';
        pool.appendChild(el);
      });
    }

    var bGrid = document.getElementById('gp04Buckets');
    D.gp04.buckets.forEach(function (b) {
      var col = document.createElement('div');
      col.className = 'bucket-col';
      var inside = D.gp04.cards.filter(function (c) { return STATE.gp04Placed[c.id] === b.id; });
      col.innerHTML = '<div class="bucket-title">' + b.title + '</div>' +
        inside.map(function (c) {
          return '<div class="sort-card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><span>' + c.text + '</span><button type="button" class="sort-chip" data-unplace="' + c.id + '">×</button></div>';
        }).join('');
      bGrid.appendChild(col);
    });

    body.querySelectorAll('[data-cid]').forEach(function (btn) {
      btn.onclick = function () {
        STATE.gp04Placed[btn.getAttribute('data-cid')] = btn.getAttribute('data-bid');
        renderS10(body);
      };
    });
    body.querySelectorAll('[data-unplace]').forEach(function (btn) {
      btn.onclick = function () {
        delete STATE.gp04Placed[btn.getAttribute('data-unplace')];
        renderS10(body);
      };
    });

    document.getElementById('gp04Check').onclick = function () {
      if (Object.keys(STATE.gp04Placed).length < D.gp04.cards.length) {
        document.getElementById('gp04Fb').innerHTML = '<div class="fb-box hint">Place all 6 cards before checking.</div>';
        return;
      }
      var bad = D.gp04.cards.filter(function (c) { return STATE.gp04Placed[c.id] !== c.bucket; });
      if (bad.length === 0) {
        STATE.gp04Done = true;
        document.getElementById('gp04Fb').innerHTML = '<div class="fb-box ok"><span class="fb-label">Spot on!</span> You separated the exact facts from paragraphs 2–4 and caught both text traps.</div>';
        playPraise();
        refreshNext();
      } else {
        var first = bad[0];
        var hint = first.hint || ('Check where "' + first.text + '" actually appears in paragraphs 2, 3, or 4.');
        document.getElementById('gp04Fb').innerHTML = '<div class="fb-box hint"><span class="fb-label">Check "' + first.text + '":</span> ' + hint + '</div>';
        if (window.GuideSpark) window.GuideSpark.react('encourage', 1200);
      }
    };
  }

  /* S11: Inference & Writer's Attitude (GP-05a, GP-05b) */
  function renderS11(body) {
    var activeQ = STATE.gp05Done[0] ? 1 : 0;
    var q = D.gp05[activeQ];
    var opts = window.LessonKit ? window.LessonKit.order(q.id, q.options) : q.options;

    body.innerHTML =
      '<div class="split-2">' +
        renderReaderHTML({ allowAudio: true, onlyParas: [3, 4, 5], spotlight: { para: q.spotlightPara, sent: q.spotlightSent } }) +
        '<div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">' +
            '<strong>Question ' + (activeQ + 1) + ' of 2</strong>' +
            (window.LessonKit ? window.LessonKit.slotsHtml(STATE.gp05Done.filter(Boolean).length, 2, 'Inference') : '') +
          '</div>' +
          '<p style="font-weight:800;color:var(--navy);margin-top:0;">' + q.stem + '</p>' +
          '<div class="choice-grid" id="gp05Opts"></div>' +
          '<div id="gp05Fb"></div>' +
        '</div>' +
      '</div>';
    wireReaderEvents({});
    var box = document.getElementById('gp05Opts');
    opts.forEach(function (o) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn' + (STATE.gp05Done[activeQ] && o.isCorrect ? ' is-correct' : '');
      btn.textContent = o.text;
      btn.onclick = function () {
        if (o.isCorrect) {
          STATE.gp05Done[activeQ] = true;
          btn.classList.add('is-correct');
          document.getElementById('gp05Fb').innerHTML = '<div class="fb-box ok"><span class="fb-label">Claim → Evidence → Reasoning:</span> ' + o.feedback + '</div>';
          playClip(o.audio, { form: 'praise' });
          refreshNext();
          if (activeQ === 0) setTimeout(function () { renderS11(body); }, 1100);
        } else {
          btn.classList.add('is-wrong');
          document.getElementById('gp05Fb').innerHTML = '<div class="fb-box hint"><span class="fb-label">Hint:</span> ' + o.hint + '</div>';
          playClip(o.audio, { form: 'encourage' });
        }
      };
      box.appendChild(btn);
    });
  }

  /* S12: Deduce Meaning from Context (GP-06a-d) */
  function renderS12(body) {
    var doneCount = STATE.gp06Done.filter(Boolean).length;
    body.innerHTML =
      '<div style="margin-bottom:12px;">' + (window.LessonKit ? window.LessonKit.slotsHtml(doneCount, 4, 'Context words') : '') + '</div>' +
      '<div id="gp06List" style="display:grid;gap:14px;"></div>';
    var list = document.getElementById('gp06List');
    D.gp06.forEach(function (q, qi) {
      var opts = window.LessonKit ? window.LessonKit.order(q.id, q.options) : q.options;
      var card = document.createElement('div');
      card.style.cssText = 'padding:14px 16px;border:2px solid ' + (STATE.gp06Done[qi] ? 'var(--ok)' : 'var(--border)') + ';border-radius:14px;background:#FAFCFF;';
      var highlighted = q.quote.replace(new RegExp('\\b(' + q.targetWord + ')\\b', 'i'), '<mark style="background:#F9DC82;padding:1px 5px;border-radius:4px;font-weight:800;">$1</mark>');
      card.innerHTML =
        '<div style="font-size:15px;margin-bottom:8px;">' + highlighted + '</div>' +
        '<div class="choice-grid" id="gp06o_' + qi + '"></div>' +
        '<div id="gp06f_' + qi + '"></div>';
      list.appendChild(card);
      var ob = document.getElementById('gp06o_' + qi);
      opts.forEach(function (o) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn' + (STATE.gp06Done[qi] && o.isCorrect ? ' is-correct' : '');
        btn.textContent = o.text;
        btn.onclick = function () {
          if (o.isCorrect) {
            STATE.gp06Done[qi] = true;
            playClip('fb_gp06_ok', { form: 'praise' });
            renderS12(body);
            refreshNext();
          } else {
            btn.classList.add('is-wrong');
            document.getElementById('gp06f_' + qi).innerHTML = '<div class="fb-box hint"><span class="fb-label">Hint:</span> ' + o.hint + '</div>';
            playClip('fb_gp06_h', { form: 'encourage' });
          }
        };
        ob.appendChild(btn);
      });
    });
  }

  /* S13: Word-Family Mind Map, Mnemonic & Collocations (GP-07) */
  function renderS13(body) {
    body.innerHTML =
      '<div class="mindmap-grid">' +
        D.gp07.wordFamilies.map(function (wf) {
          return '<div class="mm-branch"><span class="mm-root">' + wf.root + '</span>' +
            wf.items.map(function (it) { return '<div class="mm-item">' + it + '</div>'; }).join('') +
          '</div>';
        }).join('') +
      '</div>' +
      '<div class="mnemonic-banner"><span class="mnemonic-tag">Memory Tip</span><strong>' + D.gp07.mnemonic + '</strong></div>' +
      '<div style="display:grid;gap:12px;" id="gp07Slots"></div>';

    var box = document.getElementById('gp07Slots');
    D.gp07.slots.forEach(function (sl, si) {
      var opts = window.LessonKit ? window.LessonKit.order(sl.id, sl.options) : sl.options;
      var wrap = document.createElement('div');
      wrap.style.cssText = 'padding:12px 16px;border:2px solid ' + (STATE.gp07Done[si] ? 'var(--ok)' : 'var(--border)') + ';border-radius:12px;background:#fff;';
      wrap.innerHTML = '<div style="font-weight:700;margin-bottom:8px;">' + (si + 1) + '. ' + sl.sentence + '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;" id="gp07o_' + si + '"></div>' +
        '<div id="gp07f_' + si + '"></div>';
      box.appendChild(wrap);
      var ob = document.getElementById('gp07o_' + si);
      opts.forEach(function (o) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn' + (STATE.gp07Done[si] && o.isCorrect ? ' is-correct' : '');
        btn.style.width = 'auto';
        btn.textContent = o.text;
        btn.onclick = function () {
          if (o.isCorrect) {
            STATE.gp07Done[si] = true;
            playClip('fb_gp07_ok', { form: 'praise' });
            renderS13(body);
            refreshNext();
          } else {
            btn.classList.add('is-wrong');
            document.getElementById('gp07f_' + si).innerHTML = '<div class="fb-box hint"><span class="fb-label">Hint:</span> ' + o.hint + '</div>';
            playClip('fb_gp07_h', { form: 'encourage' });
          }
        };
        ob.appendChild(btn);
      });
    });
  }

  /* S14: Grammar Bridge (Past Simple Noticing) & Personal Speaking */
  var mediaRec = null;
  var recChunks = [];
  function renderS14(body) {
    var targets = ['built', 'gave', 'gathered', 'traveled'];
    body.innerHTML =
      '<div class="split-2">' +
        '<div>' +
          '<p style="margin-top:0;font-weight:800;color:var(--navy);">Part A · Grammar Bridge (Ungraded Noticing)</p>' +
          '<p style="font-size:14px;color:var(--muted);margin-top:0;">Tap the <strong>4 Past Simple verbs</strong> in paragraphs 2–3 that describe Egypt\'s ancient story (<em>built, gave, gathered, traveled</em>): <strong>' + STATE.s14VerbsFound.length + ' / 4 found</strong>.</p>' +
          renderReaderHTML({ allowAudio: true, onlyParas: [2, 3], verbTargets: targets }) +
        '</div>' +
        '<div>' +
          '<p style="margin-top:0;font-weight:800;color:var(--navy);">Part B · Speak to a Visitor</p>' +
          '<div style="padding:14px;border-radius:12px;background:var(--gold-soft);border:1px solid var(--gold);margin-bottom:12px;">' +
            '<strong>Prompt:</strong> "Which part of Egypt\'s heritage would you show a visitor, and why?"<br>' +
            '<span style="font-size:13px;color:var(--muted);">Record a 20-second answer to compare with the model. Nothing is uploaded or stored.</span>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">' +
            '<button type="button" class="btn btn-primary btn-sm" id="recStart">🎙️ Record Answer</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="recStop" disabled>⏹ Stop</button>' +
            '<button type="button" class="btn btn-gold btn-sm" id="playModel">🔊 Hear Model Answer</button>' +
          '</div>' +
          '<div id="recStatus" style="font-size:14px;color:var(--muted);"></div>' +
          (STATE.s14RecordedUrl ? '<audio controls src="' + STATE.s14RecordedUrl + '" style="width:100%;margin-top:10px;"></audio>' : '') +
        '</div>' +
      '</div>';

    wireReaderEvents({
      onVerbTap: function (w) {
        if (STATE.s14VerbsFound.indexOf(w) < 0) {
          STATE.s14VerbsFound.push(w);
          playWordBank(w);
          renderS14(body);
          refreshNext();
        }
      }
    });

    document.getElementById('playModel').onclick = function () { playClip('g_s14_model', { form: 'speaking' }); };
    var startBtn = document.getElementById('recStart');
    var stopBtn = document.getElementById('recStop');
    var stEl = document.getElementById('recStatus');
    startBtn.onclick = function () {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        stEl.textContent = 'Microphone is unavailable in this browser—practice aloud and compare with the model answer!';
        return;
      }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        recChunks = [];
        mediaRec = new MediaRecorder(stream);
        mediaRec.ondataavailable = function (e) { if (e.data.size > 0) recChunks.push(e.data); };
        mediaRec.onstop = function () {
          stream.getTracks().forEach(function (t) { t.stop(); });
          STATE.s14RecordedUrl = URL.createObjectURL(new Blob(recChunks, { type: 'audio/webm' }));
          renderS14(body);
        };
        mediaRec.start();
        startBtn.disabled = true;
        stopBtn.disabled = false;
        stEl.textContent = 'Recording… speak clearly for 15–20 seconds, then press Stop.';
      }).catch(function () {
        stEl.textContent = 'Microphone permission was not granted—practice aloud and compare with the model answer!';
      });
    };
    stopBtn.onclick = function () {
      if (mediaRec && mediaRec.state === 'recording') mediaRec.stop();
    };
  }

  /* S15: Values & Civic Action (GP-08, A1) */
  function renderS15(body) {
    var opts = window.LessonKit ? window.LessonKit.order('gp08', D.gp08.options) : D.gp08.options;
    body.innerHTML =
      '<div class="split-2">' +
        '<div class="media-frame">' +
          '<img src="img/img_cairo_bridge.jpg" alt="Modern Cairo bridge and city skyline">' +
          '<div class="media-caption">Paragraph 5: "Every citizen has a role to play — protecting our heritage, contributing to our economy, and sharing our culture with the world."</div>' +
        '</div>' +
        '<div>' +
          '<p style="margin-top:0;font-weight:800;color:var(--navy);">' + D.gp08.stem + '</p>' +
          '<div class="choice-grid" id="gp08Opts"></div>' +
          '<div id="gp08Fb"></div>' +
        '</div>' +
      '</div>';
    var box = document.getElementById('gp08Opts');
    opts.forEach(function (o) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn' + (STATE.gp08Done && o.isCorrect ? ' is-correct' : '');
      btn.textContent = o.text;
      btn.onclick = function () {
        if (o.isCorrect) {
          STATE.gp08Done = true;
          btn.classList.add('is-correct');
          document.getElementById('gp08Fb').innerHTML = '<div class="fb-box ok"><span class="fb-label">Civic Commitment Unlocked!</span> ' + o.feedback + '</div>';
          playClip(o.audio, { form: 'praise' });
          refreshNext();
        } else {
          btn.classList.add('is-wrong');
          document.getElementById('gp08Fb').innerHTML = '<div class="fb-box hint"><span class="fb-label">Hint:</span> ' + o.hint + '</div>';
          playClip(o.audio, { form: 'encourage' });
        }
      };
      box.appendChild(btn);
    });
  }

  /* S16: Mastery Check (8 Exam-Style Items, No Hints, 1 Attempt) */
  function renderS16(body) {
    var items = STATE.mcMode === 'retry'
      ? D.masteryItems.filter(function (it) { return STATE.mcRetryIds.indexOf(it.id) >= 0; })
      : D.masteryItems;

    body.innerHTML =
      '<span class="exam-badge">Original exam-style practice · ' + (STATE.mcMode === 'retry' ? 'Targeted Retry (' + items.length + ' items)' : '8 items · No hints · One attempt') + '</span>' +
      '<div id="mcList" style="display:grid;gap:16px;"></div>' +
      '<div class="nav-footer">' +
        '<span style="font-size:14px;color:var(--muted);">Answer every item carefully before submitting.</span>' +
        '<button type="button" class="btn btn-primary" id="mcSubmit">Submit Mastery Check</button>' +
      '</div>';

    var list = document.getElementById('mcList');
    var draft = {};

    items.forEach(function (it, idx) {
      var box = document.createElement('div');
      box.style.cssText = 'padding:16px;border:1px solid var(--border);border-radius:14px;background:#FAFCFF;';
      box.innerHTML = '<div style="font-weight:800;color:var(--navy);margin-bottom:10px;">' + (idx + 1) + '. ' + it.stem + '</div><div id="mci_' + it.id + '"></div>';
      list.appendChild(box);
      var host = document.getElementById('mci_' + it.id);

      if (it.format === 'choose') {
        var opts = window.LessonKit ? window.LessonKit.order('mc_' + it.id, it.options) : it.options;
        var grid = document.createElement('div');
        grid.className = 'choice-grid';
        opts.forEach(function (o, oi) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'choice-btn';
          btn.textContent = o.text;
          btn.onclick = function () {
            grid.querySelectorAll('.choice-btn').forEach(function (b) { b.classList.remove('is-selected'); });
            btn.classList.add('is-selected');
            draft[it.id] = { isCorrect: !!o.isCorrect, rootCause: o.rootCause || null, value: o.text };
          };
          grid.appendChild(btn);
        });
        host.appendChild(grid);
      } else if (it.format === 'type') {
        var inp = document.createElement('input');
        inp.type = 'text';
        inp.className = 'text-input-box';
        inp.placeholder = 'Type one word from the passage…';
        inp.autocomplete = 'off';
        inp.oninput = function () {
          var v = inp.value.trim().toLowerCase();
          var ok = v === it.answer.toLowerCase();
          var rc = ok ? null : (it.rootCauseOnTrap[v] || it.defaultRootCause);
          draft[it.id] = { isCorrect: ok, rootCause: rc, value: v };
        };
        host.appendChild(inp);
      } else if (it.format === 'build') {
        var tray = document.createElement('div');
        tray.className = 'tile-tray';
        var bank = document.createElement('div');
        bank.className = 'tile-bank';
        var picked = [];
        var tiles = window.LessonKit ? window.LessonKit.order('mc_tiles_' + it.id, it.tiles.map(function (t) { return { text: t }; }), { isCorrect: function () { return false; } }) : it.tiles.map(function (t) { return { text: t }; });

        function syncBuild() {
          tray.innerHTML = picked.length ? '' : '<span style="color:var(--muted);font-size:14px;">Tap tiles below to build the sentence…</span>';
          picked.forEach(function (txt, pi) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'word-tile';
            b.textContent = txt;
            b.onclick = function () { picked.splice(pi, 1); syncBuild(); };
            tray.appendChild(b);
          });
          bank.innerHTML = '';
          tiles.forEach(function (t) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'word-tile' + (picked.indexOf(t.text) >= 0 ? ' is-used' : '');
            b.textContent = t.text;
            b.onclick = function () { if (picked.indexOf(t.text) < 0) { picked.push(t.text); syncBuild(); } };
            bank.appendChild(b);
          });
          var sent = picked.join(' ').trim();
          var ok = sent === it.answer;
          draft[it.id] = { isCorrect: ok, rootCause: ok ? null : it.defaultRootCause, value: sent };
        }
        host.appendChild(tray);
        host.appendChild(bank);
        syncBuild();
      }
    });

    document.getElementById('mcSubmit').onclick = function () {
      var missing = items.filter(function (it) { return !draft[it.id] || !draft[it.id].value; });
      if (missing.length) {
        alert('Please answer all ' + items.length + ' items before submitting.');
        return;
      }
      var correctNow = 0;
      var missedIds = [], missedObjs = [], rootCauses = [];
      items.forEach(function (it) {
        var res = draft[it.id];
        STATE.mcAnswers[it.id] = res;
        if (res.isCorrect) correctNow += 1;
        else {
          missedIds.push(it.id);
          if (missedObjs.indexOf(it.obj) < 0) missedObjs.push(it.obj);
          if (res.rootCause && rootCauses.indexOf(res.rootCause) < 0) rootCauses.push(res.rootCause);
        }
      });

      if (STATE.mcMode === 'initial') {
        STATE.mcInitialScore = correctNow;
        if (missedIds.length === 0) {
          STATE.mcFinalStatus = 'mastered_first_try';
          goTo(SCREENS.length - 1); // S18
        } else {
          STATE.mcRetryIds = missedIds;
          STATE.mcMissedObjs = missedObjs;
          STATE.mcRootCauses = rootCauses;
          STATE.remMicroDone = {};
          goTo(SCREENS.length - 2); // S17
        }
      } else {
        if (missedIds.length === 0) {
          STATE.mcFinalStatus = 'mastered_after_remedial';
          goTo(SCREENS.length - 1); // S18
        } else {
          STATE.mcRetryIds = missedIds;
          STATE.mcMissedObjs = missedObjs;
          STATE.mcRootCauses = rootCauses;
          STATE.remMicroDone = {};
          goTo(SCREENS.length - 2); // S17 again for remaining missed items
        }
      }
    };
  }

  /* S17: Conditional Diagnostic Remediation (100% English ONLY) */
  function renderS17(body) {
    var mods = [];
    if (STATE.mcMissedObjs.indexOf('O3') >= 0 || STATE.mcRootCauses.indexOf('similar_words') >= 0 || STATE.mcRootCauses.indexOf('literal_translation') >= 0) {
      mods.push('vocab_colloc');
    }
    if (STATE.mcMissedObjs.indexOf('O1') >= 0 || STATE.mcMissedObjs.indexOf('O2') >= 0) {
      mods.push('gist_detail');
    }
    if (STATE.mcMissedObjs.indexOf('O4') >= 0 || STATE.mcMissedObjs.indexOf('A1') >= 0) {
      mods.push('infer_values');
    }
    if (!mods.length) mods.push('vocab_colloc');

    var html = '<div id="remHost" style="display:grid;gap:18px;"></div>' +
      '<div class="nav-footer">' +
        '<span style="font-size:14px;color:var(--muted);">Complete each quick check to unlock your targeted retry.</span>' +
        '<button type="button" class="btn btn-primary" id="remRetryBtn" disabled>Retry Missed Items →</button>' +
      '</div>';
    body.innerHTML = html;

    var host = document.getElementById('remHost');
    function updateRetryBtn() {
      var allOk = mods.every(function (k) { return !!STATE.remMicroDone[k]; });
      document.getElementById('remRetryBtn').disabled = !allOk;
    }

    mods.forEach(function (mk) {
      var m = D.remediationModules[mk];
      var sec = document.createElement('div');
      sec.style.cssText = 'padding:18px;border:2px solid var(--border);border-radius:14px;background:#fff;';
      var inner = '<h3 style="margin:0 0 8px;color:var(--navy);">' + m.title + '</h3><p style="margin:0 0 10px;">' + m.intro + '</p>';
      if (m.table) {
        inner += '<table class="rem-table"><thead><tr><th>Target Word</th><th>Meaning</th><th>Common Trap</th><th>Difference</th></tr></thead><tbody>' +
          m.table.map(function (r) { return '<tr><td><strong>' + r[0] + '</strong></td><td>' + r[1] + '</td><td><strong>' + r[2] + '</strong></td><td>' + r[3] + '</td></tr>'; }).join('') +
        '</tbody></table>';
      }
      if (m.skeleton) {
        inner += '<ul style="margin:0 0 12px;padding-left:20px;">' + m.skeleton.map(function (s) { return '<li style="margin-bottom:6px;">' + s + '</li>'; }).join('') + '</ul>';
      }
      inner += '<div class="protip-box"><strong>Exam Pro-Tip:</strong> ' + m.proTip + '</div>';
      inner += '<p style="font-weight:800;color:var(--navy);margin:12px 0 8px;">' + m.micro.stem + '</p><div class="choice-grid" id="remOpt_' + mk + '"></div><div id="remFb_' + mk + '"></div>';
      sec.innerHTML = inner;
      host.appendChild(sec);

      var opts = window.LessonKit ? window.LessonKit.order('rem_' + mk, m.micro.options) : m.micro.options;
      var ob = document.getElementById('remOpt_' + mk);
      opts.forEach(function (o) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn' + (STATE.remMicroDone[mk] && o.isCorrect ? ' is-correct' : '');
        btn.textContent = o.text;
        btn.onclick = function () {
          if (o.isCorrect) {
            STATE.remMicroDone[mk] = true;
            btn.classList.add('is-correct');
            document.getElementById('remFb_' + mk).innerHTML = '<div class="fb-box ok">Nice repair! You are ready to retry.</div>';
            playPraise();
            updateRetryBtn();
          } else {
            btn.classList.add('is-wrong');
            document.getElementById('remFb_' + mk).innerHTML = '<div class="fb-box hint">Check the Exam Pro-Tip above and try once more.</div>';
          }
        };
        ob.appendChild(btn);
      });
    });

    updateRetryBtn();
    document.getElementById('remRetryBtn').onclick = function () {
      STATE.mcMode = 'retry';
      goTo(SCREENS.length - 3); // back to S16
    };
  }

  /* S18: Mastery Celebration & Per-Objective SCORM Report */
  function renderS18(body) {
    var snap = getTelemetrySnapshot();
    var rep = window.SCORM ? window.SCORM.buildReport(snap) : { score: 100, mastered: true, objectives: [] };
    if (window.SCORM && !STATE.scormReported) {
      STATE.scormReported = true;
      window.SCORM.report(rep);
    }

    var student = (window.SCORM && window.SCORM.name()) ? (' for ' + window.SCORM.name()) : '';
    body.innerHTML =
      '<div style="padding:18px 20px;border-radius:14px;background:var(--ok-bg);border:2px solid var(--ok);margin-bottom:16px;">' +
        '<h3 style="margin:0 0 6px;color:#114B32;">Mastery Achieved' + student + '!</h3>' +
        '<p style="margin:0;color:#114B32;">First-attempt Mastery Check score: <strong>' + (STATE.mcInitialScore || 0) + ' / ' + STATE.mcInitialTotal + '</strong> · Status: <strong>' + (STATE.mcFinalStatus === 'mastered_first_try' ? 'Mastered on First Try' : 'Mastered After Targeted Repair') + '</strong></p>' +
      '</div>' +
      '<h3 style="margin:0 0 10px;color:var(--navy);">Objective Breakdown</h3>' +
      '<div class="band-grid">' +
        snap.objectives.map(function (o) {
          var meta = D.objectives.filter(function (x) { return x.id === o.code; })[0];
          var bInfo = window.SCORM ? window.SCORM.band(o.mastery_pct, true, o.type === 'affective') : { band: 'achieved' };
          return '<div class="band-row">' +
            '<div><strong>' + o.code + '</strong> — ' + (meta ? meta.title : o.code) + '</div>' +
            '<span class="band-pill band-' + bInfo.band + '">' + (o.type === 'affective' ? 'Completed' : (o.mastery_pct + '% · ' + bInfo.band)) + '</span>' +
          '</div>';
        }).join('') +
      '</div>';
  }

  /* Init */
  window.addEventListener('DOMContentLoaded', function () {
    var card = document.getElementById('screenCard');
    if (window.LessonKit && card) window.LessonKit.watchTaskLines(card);
    if (/[?&]test=1/.test(window.location.search)) {
      window.__T = { STATE: STATE, DATA: D, renderCurrentScreen: renderCurrentScreen, goTo: goTo };
    }
    renderCurrentScreen();
  });
})();
