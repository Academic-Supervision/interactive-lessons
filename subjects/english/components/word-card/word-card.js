/**
 * @version 1.0.0
 * WordCard — the four-beat vocabulary card for English lessons (PEDAGOGY B2.3; standards/vocabulary-mpf-methodology.md).
 * Source of truth: subjects/english/components/word-card/word-card.js
 * Copied into each English lesson that loads it by scripts/sync_shared.py — never edit a lesson copy.
 *
 *   Beat 1  meaning first: a spoken question about the picture, Noro points, one tap (no target word anywhere)
 *   Beat 2  sound before print: three colour-and-shape squares, the first tap reveals the word that fits
 *   Beat 3  say it: listen three times, record for up to five seconds, compare (or say it aloud with no microphone)
 *   Beat 4  written form: the card turns, the syllables light up one by one, one short question closes the card
 *
 * A lesson registers it as a screen type of its own:
 *   LessonEngine.extend(function (E) { E.registerScreen('word_card', WordCard.screen(E)); });
 * and gives one `card` per screen (data shape: README.md). The two smaller parts are open to a lesson's other screens:
 *   WordCard.kit(E).ask(host, spec)     one question with its hints, one try taken off after each miss
 *   WordCard.kit(E).voiceBox(host, st, spec)   record, compare, or say it aloud
 * Nothing is recorded to a file, stored or sent (B5.4). Clips that are not recorded yet stay silent; the card still works.
 */
(function (global) {
  'use strict';

  var REC_SECONDS = 5;
  var LISTENS = 3;
  var SHAPES = [
    { cls: 'is-blue', shape: '●', name: 'Blue circle' },
    { cls: 'is-teal', shape: '▲', name: 'Teal triangle' },
    { cls: 'is-coral', shape: '◆', name: 'Coral diamond' }
  ];
  var kits = typeof WeakMap === 'function' ? new WeakMap() : null;

  // ---------------------------------------------------------------- shared parts
  function kit(E) {
    if (kits && kits.has(E)) return kits.get(E);
    var esc = E.esc;
    var run = { token: 0, own: false, timers: [], rec: null, stream: null, stopTimer: null, mine: null };

    function later(fn, ms) { var t = setTimeout(fn, ms); run.timers.push(t); return t; }
    function stopRecorder() {
      if (run.stopTimer) { clearTimeout(run.stopTimer); run.stopTimer = null; }
      if (run.rec && run.rec.state === 'recording') { try { run.rec.stop(); } catch (e) { /* already stopped */ } }
      if (run.stream) { try { run.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* closed */ } run.stream = null; }
    }
    // Everything a step started ends here: timers, the learner's own playback, Noro's flight, the recorder
    function cancel() {
      run.token += 1;
      run.timers.forEach(clearTimeout);
      run.timers = [];
      if (run.mine) { try { run.mine.pause(); } catch (e) { /* not playing */ } run.mine = null; }
      stopRecorder();
      noroHome();
      document.querySelectorAll('.wc-square.is-speaking, .wc-syl.is-now').forEach(function (el) { el.classList.remove('is-speaking', 'is-now'); });
    }
    E.on('stopAudio', function () { if (!run.own) cancel(); });
    E.on('navigate', cancel);

    // Keyboard focus survives a redraw (A4.15): back to the control that was used, else to the first one of the next step
    var used = null;
    function sign(b) { return (b.getAttribute('aria-label') || b.textContent).trim() + '|' + b.className.split(' ')[0]; }
    // One press of Enter does one thing: the engine answers a typed item on keydown, and the redraw then moves the focus to a
    // button; without this the same key press (or a held key) would go on to press that button too
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && (e.repeat || (e.target && e.target.id === 'checkInput'))) e.preventDefault();
    }, true);
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('#screenCard .screen-body button') : null;
      used = b ? { key: sign(b), at: Date.now(), screen: E.STATE.queue[E.STATE.cursor] } : null;
    }, true);
    E.on('rendered', function (scr, body) {
      var u = used;
      if (!u || Date.now() - u.at > 1500 || scr.id !== u.screen) return;
      var now = document.activeElement;
      if (now && now !== document.body && body.contains(now)) return;
      var box = body.querySelector('#checkInput');
      if (box && !box.disabled) { box.focus({ preventScroll: true }); box.select(); return; }   // not right yet: back to the word
      var all = Array.prototype.filter.call(body.querySelectorAll('button'), function (b) { return !b.disabled && b.id !== 'guideReplayBtn'; });
      var same = all.filter(function (b) { return sign(b) === u.key; })[0];
      var side = body.querySelector('.wc-side, .ex-side, .pm-side, .ch-side, .dg-side, .mp-say, .mcq-q-col, .le-q-options, .le-video-cp');
      var next = same || all.filter(function (b) { return side && side.contains(b); })[0] || document.querySelector('#screenCard .next-wrap .btn-primary');
      if (next) next.focus({ preventScroll: true });
    });

    function has(clip) { return Boolean(clip && global.AUDIO_ENV && global.AUDIO_ENV[clip]); }
    // Play a studio clip without ending the sequence it belongs to; resolves at once when it is not recorded yet
    function say(clip, btn) {
      return new Promise(function (resolve) {
        run.own = true;
        try { E.playStudioAudio(clip, btn || null, { mode: 'user', onEnd: resolve }); } finally { run.own = false; }
      });
    }
    function wait(ms) { return new Promise(function (r) { later(r, ms); }); }

    function noroHome() {
      var home = document.getElementById('guideReplayBtn');
      if (home) home.classList.remove('is-noro-out');
      document.querySelectorAll('.wc-noro.is-out').forEach(function (n) {
        n.classList.remove('is-out');
        var sp = n.querySelector('luminous-sprite');
        if (sp) sp.setAttribute('state', 'idle');
      });
    }

    function track(scr, extra) {
      E.telemetry.track(Object.assign({
        stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id,
        action_type: 'attempt_submitted', duration_ms: E.elapsedMs(scr.id)
      }, extra));
    }

    // One question. spec: { scr, key, html, options, st, onSolved, label }; st keeps { wrong: [], solved, fb, kind }
    function ask(host, spec) {
      var st = spec.st;
      st.wrong = st.wrong || [];
      var box = document.createElement('div');
      box.className = 'wc-ask';
      box.innerHTML = '<p class="wc-ask-q">' + spec.html + '</p><div class="wc-ask-opts" role="group" aria-label="' + esc(spec.label || 'Answers') + '"></div><div class="wc-ask-fb" aria-live="polite"></div>';
      var row = box.querySelector('.wc-ask-opts');
      E.orderedOptions(spec.scr.id + ':' + spec.key, spec.options, spec).forEach(function (opt) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'opt-btn wc-opt';
        b.textContent = opt.text;
        if (st.wrong.indexOf(opt.text) >= 0) { b.classList.add('wrong'); b.disabled = true; }
        if (st.solved) { b.disabled = true; if (opt.isCorrect) b.classList.add('correct'); }
        b.onclick = function () {
          if (st.solved) return;
          track(spec.scr, {
            activity_id: spec.scr.id + '_' + spec.key, attempt_number: st.wrong.length + 1, used_hint: st.wrong.length > 0,
            is_correct: Boolean(opt.isCorrect), misconception_code: opt.isCorrect ? null : opt.misconception || null,
            response_payload: { choice: opt.text }
          });
          if (opt.isCorrect) {
            st.solved = true; st.kind = 'ok'; st.fb = opt.feedback || '';
            E.showPraise('Well done!', false);
            if (spec.onSolved) spec.onSolved(opt);
          } else {
            st.wrong.push(opt.text); st.kind = 'hint'; st.fb = opt.hint || '';
            st.say = has(opt.hintAudio) ? opt.hintAudio : 'try_again_clue';
            E.renderCurrentScreen();
          }
        };
        row.appendChild(b);
      });
      if (st.fb) {
        box.querySelector('.wc-ask-fb').innerHTML = '<div class="feedback-box ' + (st.kind === 'ok' ? 'ok' : 'hint') + '"><span aria-hidden="true">' + (st.kind === 'ok' ? '🌟' : '💡') + '</span><div>' + esc(st.fb) + '</div></div>';
      }
      host.appendChild(box);
      if (st.say) { var clip = st.say; st.say = null; cancel(); say(clip); }
      return box;
    }

    // Record and compare, in place. spec: { clip, onDone, onHeard, ownTeacher }; st keeps { rec, url, noMic, done, heardMine }.
    // ownTeacher: the screen has its own button for the teacher's clip, so this box does not show a second one.
    function voiceBox(host, st, spec) {
      host.classList.add('wc-voice');
      var teacher = spec.ownTeacher ? '' : '<button type="button" class="btn btn-secondary" data-v="teacher">🔊 Teacher</button>';
      function draw() {
        if (st.rec) {
          host.innerHTML = '<button type="button" class="btn wc-rec is-on" data-v="stop"><span class="wc-rec-bar" style="--wc-rec:' + REC_SECONDS + 's" aria-hidden="true"></span><span class="wc-rec-txt">⏹ Recording. Tap to finish</span></button>';
        } else if (st.done && st.url) {
          host.innerHTML = '<div class="wc-voice-row">' + teacher + '<button type="button" class="btn btn-secondary" data-v="mine">🎙️ You</button><button type="button" class="btn btn-secondary wc-again" data-v="rec" aria-label="Record again">↻</button></div>';
        } else if (st.done) {
          host.innerHTML = '<div class="wc-voice-row">' + teacher + '<span class="wc-voice-ok">✓ You said it</span></div>';
        } else if (st.noMic) {
          host.innerHTML = '<div class="wc-voice-row">' + teacher + '<button type="button" class="btn btn-accent" data-v="aloud">🗣️ I said it aloud</button></div>';
        } else {
          host.innerHTML = '<div class="wc-voice-row"><button type="button" class="btn btn-accent" data-v="rec">🎙️ Record</button><button type="button" class="btn btn-secondary" data-v="aloud">🗣️ I said it aloud</button></div>';
        }
        host.querySelectorAll('[data-v]').forEach(function (b) { b.onclick = function () { act(b.dataset.v, b); }; });
      }
      function finish() {
        st.rec = false;
        if (!host.isConnected) return;               // the learner left the screen while recording
        var first = !st.done;
        st.done = true;
        draw();
        if (first && spec.onDone) spec.onDone();
      }
      function act(what, btn) {
        if (what === 'teacher') { cancel(); say(spec.clip, btn); return; }
        if (what === 'aloud') { cancel(); finish(); return; }
        if (what === 'mine') {
          E.stopAllAudio(); cancel();
          run.mine = new Audio(st.url);
          run.mine.play().catch(function () { /* the learner can tap again */ });
          if (!st.heardMine) { st.heardMine = true; if (spec.onHeard) spec.onHeard(); }
          return;
        }
        if (what === 'stop') { stopRecorder(); return; }
        E.stopAllAudio(); cancel();
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') { st.noMic = true; draw(); return; }
        var tok = run.token;
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
          if (tok !== run.token || !host.isConnected) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
          var parts = [];
          var mr = new MediaRecorder(stream);
          run.stream = stream; run.rec = mr; st.rec = true;
          mr.ondataavailable = function (e) { if (e.data && e.data.size) parts.push(e.data); };
          mr.onstop = function () {
            stream.getTracks().forEach(function (t) { t.stop(); });
            run.stream = null;
            if (st.url) URL.revokeObjectURL(st.url);
            st.heardMine = false;
            st.url = parts.length ? URL.createObjectURL(new Blob(parts, { type: mr.mimeType || 'audio/webm' })) : null;
            finish();
          };
          mr.start();
          run.stopTimer = setTimeout(stopRecorder, REC_SECONDS * 1000);
          draw();
        }).catch(function () { st.rec = false; st.noMic = true; if (host.isConnected) draw(); });
      }
      if (st.rec && !(run.rec && run.rec.state === 'recording')) st.rec = false;   // the screen was left while recording
      draw();
    }

    function dots(parts, id) {
      return '<span class="wc-dots"' + (id ? ' id="' + id + '"' : '') + ' aria-hidden="true">' + parts.map(function (p) { return '<i class="' + (p.strong ? 'is-strong' : '') + '"></i>'; }).join('') + '</span>';
    }
    function pips(done) {
      var s = '';
      for (var i = 0; i < LISTENS; i++) s += '<i class="' + (i < done ? 'is-done' : '') + '"></i>';
      return '<span class="wc-pips" role="img" aria-label="Times you listened">' + s + '</span>';
    }

    var api = { ask: ask, voiceBox: voiceBox, say: say, has: has, wait: wait, later: later, cancel: cancel, noroHome: noroHome, dots: dots, pips: pips, track: track, run: run, LISTENS: LISTENS };
    if (kits) kits.set(E, api);
    return api;
  }

  // ---------------------------------------------------------------- the card
  function screen(E) {
    var K = kit(E);
    var esc = E.esc;
    E.addState(function () { return { wordCard: {} }; });

    function stateOf(scr) {
      if (!E.STATE.wordCard[scr.id]) {
        E.STATE.wordCard[scr.id] = { meaning: { wrong: [] }, heardPrompt: false, heardThree: false, picked: null, listens: 0, voice: {}, flipped: false, turned: false, ccq: { wrong: [] } };
      }
      return E.STATE.wordCard[scr.id];
    }
    // The three sounds: the target and two familiar words, in an order of their own for each learner
    function soundsOf(scr) {
      var c = scr.card;
      var list = [{ clip: c.audio, word: c.word, isCorrect: true }].concat((c.sound.others || []).map(function (o) { return { clip: o.audio, word: o.word, isCorrect: false }; }));
      return E.orderedOptions(scr.id + ':sounds', list, {});
    }
    function cueOf(st) {
      if (st.flipped) return st.ccq.solved ? 'Read the word once more, then continue.' : 'Read the word and answer the question.';
      if (!st.meaning.solved) return 'Look at the picture and choose the answer.';
      if (st.picked === null) return 'Listen and tap the word that fits.';
      if (st.listens < K.LISTENS) return 'Tap the glowing square to listen again.';
      if (!st.voice.done) return 'Record your voice saying the word.';
      if (st.voice.url && !st.voice.heardMine) return 'Compare your voice with the teacher.';
      return 'Turn the card to see the word.';
    }

    function render(body, scr) {
      E.startTimer(scr.id);
      var c = scr.card, st = stateOf(scr), sounds = soundsOf(scr);
      var parts = c.syllables || [{ text: c.word, strong: true }];
      body.innerHTML =
        '<div class="screen-head"><span class="stage-badge badge-core">' + esc(scr.badge) + '</span><span class="cue-pill">' + esc(cueOf(st)) + '</span></div>' +
        '<h2 class="screen-title">' + esc(scr.title) + '</h2>' +
        '<div class="wc-card ' + (st.flipped ? 'is-back' : 'is-front') + (st.flipped && !st.turned ? ' is-turning' : '') + '">' +
          '<figure class="wc-pic"><img src="' + esc(c.image) + '" alt="' + esc(st.flipped ? c.word : c.imageAlt || '') + '" />' +
            '<span class="wc-ring" aria-hidden="true"></span>' +
            '<span class="wc-noro" aria-hidden="true"><luminous-sprite size="76" state="idle" motion-style="' + (E.isReducedMotion() ? 'minimal' : 'playful') + '" theme="light"></luminous-sprite></span>' +
          '</figure><div class="wc-side"></div></div>';
      var side = body.querySelector('.wc-side');
      if (st.flipped) back(side, scr, c, st, parts);
      else front(side, scr, c, st, parts, sounds);
      if (st.flipped) st.turned = true;

      // Noro at home always replays the step the learner is on
      setTimeout(function () {
        var home = document.getElementById('guideReplayBtn');
        if (!home || !home.isConnected || !body.isConnected) return;
        home.classList.remove('gs-home-quiet');
        home.setAttribute('aria-label', 'Hear Noro again');
        home.title = 'Hear Noro again';
        home.onclick = function () {
          if (st.flipped) { K.cancel(); K.say(c.ccq.audio, home); }
          else if (!st.meaning.solved) point(body, c);
          else if (st.picked === null) three(body, c, sounds, true);
          else { K.cancel(); K.say(c.sound.revealAudio, home); }
        };
      }, 0);
      autoplay(body, scr, c, st, sounds);
    }

    function front(side, scr, c, st, parts, sounds) {
      if (!st.meaning.solved) {
        K.ask(side, { scr: scr, key: 'meaning', html: esc(c.meaning.question), options: c.meaning.options, st: st.meaning, onSolved: function () { E.renderCurrentScreen(); } });
        return;
      }
      var phrase = '<mark class="wc-phrase">' + esc(c.meaning.phrase) + '</mark>';
      side.insertAdjacentHTML('beforeend', '<p class="wc-ask-q">Which word means ' + phrase + '?</p><div class="wc-squares" role="group" aria-label="Three words to hear"></div>');
      var row = side.querySelector('.wc-squares');
      sounds.forEach(function (s, i) {
        var look = SHAPES[i];
        var b = document.createElement('button');
        b.type = 'button';
        b.dataset.sq = String(i);
        b.className = 'wc-square ' + look.cls;
        var shown = st.picked !== null;
        if (shown && s.isCorrect) b.classList.add('is-win');
        if (shown && !s.isCorrect) { b.classList.add('is-dim'); b.disabled = true; }
        b.setAttribute('aria-label', shown && s.isCorrect ? 'Hear the word again' : look.name);
        b.innerHTML = '<span class="wc-shape" aria-hidden="true">' + look.shape + '</span>' + (shown && s.isCorrect ? K.dots(parts) : '<span class="wc-wave" aria-hidden="true">🔊</span>');
        b.onclick = function () {
          if (st.picked === null) {
            K.cancel();
            st.picked = i; st.listens = 1; st.sayReveal = true;
            E.telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id + '_sound', objective_id: scr.objective_id, action_type: 'sound_discovered', response_payload: { first_tap: s.isCorrect ? 'target' : 'other' } });
          } else {
            K.cancel();
            if (st.listens < K.LISTENS) st.listens += 1;
            st.sayWord = true;
          }
          E.renderCurrentScreen();
        };
        row.appendChild(b);
      });
      if (st.picked === null) {
        side.insertAdjacentHTML('beforeend', '<button type="button" class="btn btn-secondary wc-all">🔊 Hear all three again</button>');
        side.querySelector('.wc-all').onclick = function () { three(side.closest('.screen-body'), c, sounds, false); };
        if (st.meaning.fb) side.insertAdjacentHTML('beforeend', '<div class="feedback-box ok"><span aria-hidden="true">🌟</span><div>' + esc(st.meaning.fb) + '</div></div>');
        return;
      }
      side.insertAdjacentHTML('beforeend', '<div class="wc-row"><button type="button" class="btn btn-secondary wc-meaning">🔊 Meaning</button>' + K.pips(st.listens) + '</div>');
      side.querySelector('.wc-meaning').onclick = function (e) { K.cancel(); K.say(c.sound.revealAudio, e.currentTarget); };
      if (st.listens < K.LISTENS) return;
      var box = document.createElement('div');
      side.appendChild(box);
      K.voiceBox(box, st.voice, { clip: c.audio, onDone: function () { E.renderCurrentScreen(); }, onHeard: function () { E.renderCurrentScreen(); } });
      if (st.voice.done) {
        side.insertAdjacentHTML('beforeend', '<button type="button" class="btn btn-accent wc-turn">↻ Turn the card</button>');
        side.querySelector('.wc-turn').onclick = function () { K.cancel(); st.flipped = true; st.sweepNow = true; E.renderCurrentScreen(); };
      }
    }

    function back(side, scr, c, st, parts) {
      var form = c.form || {};
      side.insertAdjacentHTML('beforeend',
        '<button type="button" class="wc-word" aria-label="Hear the word ' + esc(c.word) + '"><span class="wc-syls">' +
          parts.map(function (p) { return '<span class="wc-syl' + (p.strong ? ' is-strong' : '') + '">' + esc(p.text) + '</span>'; }).join('') +
        '</span><span class="wc-spk" aria-hidden="true">🔊</span></button>' +
        (form.chunk ? '<p class="wc-form"><span class="wc-chunk">' + esc(form.chunk) + '</span>' + (form.note ? '<span class="wc-note">' + esc(form.note) + '</span>' : '') + '</p>' : ''));
      side.querySelector('.wc-word').onclick = function () { sweep(c, true); };
      var re = new RegExp('\\b(' + c.word.replace(/[^\w ]/g, '') + ')\\b', 'i');
      K.ask(side, { scr: scr, key: 'ccq', html: esc(c.ccq.question).replace(re, '<mark class="wc-hl">$1</mark>'), options: c.ccq.options, st: st.ccq, onSolved: function () { st.sayRight = true; E.renderCurrentScreen(); } });
      var pic = side.parentNode.querySelector('.wc-pic');
      pic.insertAdjacentHTML('beforeend', '<button type="button" class="wc-back-link">↺ Front</button>');
      pic.querySelector('.wc-back-link').onclick = function () { K.cancel(); st.flipped = false; E.renderCurrentScreen(); };
    }

    // Beat 1: Noro leaves home, stops at each anchor in time with the question, then flies back
    function point(body, c) {
      K.cancel();
      var tok = K.run.token;
      var noro = body.querySelector('.wc-noro'), ring = body.querySelector('.wc-ring'), home = document.getElementById('guideReplayBtn');
      var cues = c.cues || [];
      if (noro && cues.length) {
        if (home) home.classList.add('is-noro-out');
        noro.classList.add('is-out');
        var sp = noro.querySelector('luminous-sprite');
        if (sp) sp.setAttribute('state', 'speaking');
        cues.forEach(function (q) {
          K.later(function () {
            if (!ring || !ring.isConnected) return;
            ring.style.left = q.x + '%'; ring.style.top = q.y + '%';
            ring.style.width = ring.style.height = q.size + 'px';
            ring.classList.add('is-on');
            noro.style.left = Math.max(10, Math.min(88, q.x - 12)) + '%';
            noro.style.top = Math.max(14, Math.min(84, q.y - 16)) + '%';
          }, q.t);
        });
      }
      var last = cues.length ? cues[cues.length - 1].t + 1400 : 0;
      (K.has(c.meaning.audio) ? K.say(c.meaning.audio, home) : K.wait(last)).then(function () {
        if (tok !== K.run.token) return;
        if (ring) ring.classList.remove('is-on');
        K.noroHome();
      });
    }

    // Beat 2: the question, then the three squares one after another
    function three(body, c, sounds, withQuestion) {
      K.cancel();
      var tok = K.run.token;
      var chain = withQuestion ? K.say(c.sound.askAudio) : Promise.resolve();
      sounds.forEach(function (s, i) {
        chain = chain.then(function () {
          if (tok !== K.run.token) return null;
          var b = body.querySelector('[data-sq="' + i + '"]');
          if (b) b.classList.add('is-speaking');
          return Promise.all([K.say(s.clip), K.has(s.clip) ? null : K.wait(420)]).then(function () { if (b) b.classList.remove('is-speaking'); return K.wait(260); });
        });
      });
    }

    // Beat 4: the word, its syllables lighting up in turn
    function sweep(c, stopFirst) {
      if (stopFirst) K.cancel();
      var env = global.AUDIO_ENV && global.AUDIO_ENV[c.audio];
      var ms = typeof env === 'string' && env.length ? env.length * 20 : 900;   // AUDIO_ENV: one character per 20 ms
      var syls = document.querySelectorAll('.wc-syl');
      syls.forEach(function (el, i) {
        K.later(function () { el.classList.add('is-now'); }, (ms / syls.length) * i);
        K.later(function () { el.classList.remove('is-now'); }, (ms / syls.length) * (i + 1) + 80);
      });
      var tok = K.run.token;
      K.say(c.audio, document.querySelector('.wc-word')).then(function () { if (tok === K.run.token && !stopFirst) K.say(c.ccq.audio); });
    }

    function autoplay(body, scr, c, st, sounds) {
      if (!E.STATE.introDone) return;
      if (st.flipped) {
        if (st.sweepNow) { st.sweepNow = false; K.later(function () { sweep(c, false); }, 460); }
        else if (st.sayRight) { st.sayRight = false; K.say('praise_spot_on'); }
        return;
      }
      if (!st.meaning.solved) { if (!st.heardPrompt) { st.heardPrompt = true; K.later(function () { point(body, c); }, 320); } return; }
      if (st.picked === null) { if (!st.heardThree) { st.heardThree = true; K.later(function () { three(body, c, sounds, true); }, 300); } return; }
      if (st.sayReveal) { st.sayReveal = false; K.say(c.sound.revealAudio); } else if (st.sayWord) { st.sayWord = false; K.say(c.audio); }
    }

    return { render: render, isReady: function (scr) { var s = E.STATE.wordCard[scr.id]; return Boolean(s && s.ccq.solved); }, selfGuided: true };
  }

  global.WordCard = { version: '1.0.0', screen: screen, kit: kit };
})(typeof window !== 'undefined' ? window : this);
