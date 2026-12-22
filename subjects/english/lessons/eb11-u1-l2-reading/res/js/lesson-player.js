/**
 * Exploring Modern Lifestyles — this lesson's own screens and its two adaptive steps.
 * The shell, navigation, mission map, portal hand-over, teacher drawer, SCORM report, the core screens and the
 * ?test=1 hook come from js/lesson-engine.js (shared; ARCHITECTURE §4.21).
 *
 * Own types (LESSON_DATA.ownTypes, approved in PLAN.md on 2026-12-22):
 *   vocab_flip  — B2.3 key-word card in four gated beats: meaning first, three sound squares, listen 3× and record,
 *                 then flip to the written word, a syllable sweep and a boundary CCQ.
 *   ccq_ladder  — G.12 four-rung discovery (anchor → contrast → bridge → lock) beside the text, with a breadcrumb that
 *                 keeps each answer; every hint has its own clip (hintAudio).
 *   jre_talk    — B5.3 speaking task: choose a habit, a reason and a line of the text, then give the view aloud.
 *                 Recordings stay in the page and are never stored or sent.
 * Adaptive steps (A5.2): a False-or-Not-Given pair after scr_tfng when first tries on the ladder and the practice are
 * under 80 %; a challenge after scr_infer when every first try on scr_review … scr_infer was right. Save point after
 * mission 1 (DATA.mission2Start).
 */
(function (global) {
  'use strict';
  global.LessonEngine.extend(function (E) {
    const { STATE, DATA, esc } = E;
    E.configure({ progressLabel: 'Mission' });

    E.addState(() => ({ own: {}, boost: { tfng: false, challenge: false, saved: false } }));
    E.on('reset', () => { STATE.own = {}; STATE.boost = { tfng: false, challenge: false, saved: false }; });

    // ---------------------------------------------------------------- shared helpers
    const SENT = {};
    (DATA.article || []).forEach((sec) => sec.sentences.forEach((s) => { SENT[s.id] = s.text; }));

    function headHtml(scr, cue) {
      return `<div class="screen-head">
          <span class="stage-badge badge-${esc(scr.pathType || 'core')}">${esc(scr.badge)}</span>
          <span class="cue-pill" id="ownCue">${esc(cue || scr.cue || '')}</span>
        </div>
        ${scr.title ? `<h2 class="screen-title">${esc(scr.title)}</h2>` : ''}`;
    }
    function fbHtml(kind, text) {
      return text ? `<div class="feedback-box ${kind === 'ok' ? 'ok' : 'hint'}"><span>${kind === 'ok' ? '🌟' : '💡'}</span><div>${esc(text)}</div></div>` : '';
    }
    function track(scr, part, o) {
      E.telemetry.track(Object.assign({
        stage_id: scr.stage_id,
        activity_id: part ? scr.id + '_' + part : scr.id,
        objective_id: scr.objective_id,
        action_type: 'attempt_submitted',
        duration_ms: E.elapsedMs(scr.id)
      }, o));
    }
    function own(scr, make) {
      if (!STATE.own[scr.id]) STATE.own[scr.id] = make();
      return STATE.own[scr.id];
    }
    function say(clip, btn, onEnd) { E.playStudioAudio(clip, btn || null, { mode: 'user', onEnd }); }
    function pointer(id) { return E.modernPointerHtml(id, 'right', 'hand-cue own-hand'); }

    /**
     * One question with 2–4 options. Practice only: a wrong option shows its hint (and plays its hintAudio),
     * the right one locks. q = { options, … }; st = { wrong: [], done: bool, fb, kind, tries }.
     */
    function questionBlock(host, scr, key, q, st, onRight) {
      const wrap = document.createElement('div');
      wrap.className = 'options-col own-q-options';
      E.orderedOptions(scr.id + ':' + key, q.options, q).forEach((opt) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'opt-btn';
        if (st.done && opt.isCorrect) b.classList.add('correct');
        if (st.wrong.includes(opt.text)) b.classList.add('wrong');
        b.disabled = st.done || st.wrong.includes(opt.text);
        b.innerHTML = `<span class="opt-btn-inner"><span>${esc(opt.text)}</span></span>`;
        b.onclick = () => {
          if (st.done) return;
          st.tries = (st.tries || 0) + 1;
          track(scr, key, {
            attempt_number: st.tries, is_correct: Boolean(opt.isCorrect),
            misconception_code: opt.isCorrect ? null : (opt.misconception || 'ERR_GENERAL'),
            response_payload: { question: q.question || q.prompt || key, chosen: opt.text }
          });
          if (opt.isCorrect) {
            st.done = true; st.kind = 'ok'; st.fb = opt.feedback || '';
            E.showPraise(null, false);
            say('praise_spot_on');
            onRight();
          } else {
            st.wrong.push(opt.text); st.kind = 'hint'; st.fb = opt.hint || '';
            if (opt.hintAudio) say(opt.hintAudio); else say('try_again_clue');
            E.renderCurrentScreen();
          }
        };
        wrap.appendChild(b);
      });
      host.appendChild(wrap);
      host.insertAdjacentHTML('beforeend', fbHtml(st.kind, st.fb));
    }

    // Recording kept in the page only (B5.4: nothing stored or sent)
    const MIC = { stream: null, rec: null, url: {}, timer: null };
    const micOk = () => Boolean(global.navigator && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && global.MediaRecorder);
    function stopMic() {
      if (MIC.timer) { clearInterval(MIC.timer); MIC.timer = null; }
      try { if (MIC.rec && MIC.rec.state === 'recording') MIC.rec.stop(); } catch (e) {}
    }
    E.on('clearVisuals', stopMic);
    async function record(key, seconds, onTick, onDone, onBlocked) {
      try {
        if (!MIC.stream) MIC.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      } catch (e) { onBlocked(); return; }
      E.stopAllAudio();
      const chunks = [];
      const rec = new MediaRecorder(MIC.stream);
      MIC.rec = rec;
      rec.ondataavailable = (ev) => { if (ev.data && ev.data.size) chunks.push(ev.data); };
      rec.onstop = () => {
        if (MIC.timer) { clearInterval(MIC.timer); MIC.timer = null; }
        if (MIC.url[key]) URL.revokeObjectURL(MIC.url[key]);
        MIC.url[key] = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
        onDone();
      };
      let left = seconds;
      onTick(left);
      rec.start();
      MIC.timer = setInterval(() => {
        left -= 1;
        if (left <= 0) { try { rec.stop(); } catch (e) {} } else onTick(left);
      }, 1000);
    }
    function playMine(key) {
      if (!MIC.url[key]) return;
      E.stopAllAudio();
      new Audio(MIC.url[key]).play().catch(() => {});
    }

    // ---------------------------------------------------------------- vocab_flip (B2.3)
    const FLIP_CUES = [
      '',                                                        // beat 1 uses the screen's own cue
      'Listen to the three sounds, then tap the new word.',
      'Listen three times, then record the word.',
      'Turn the card, then answer the question.'
    ];
    const SHAPES = [{ cls: 'sq-blue', mark: '●', name: 'circle' }, { cls: 'sq-teal', mark: '▲', name: 'triangle' }, { cls: 'sq-coral', mark: '◆', name: 'diamond' }];

    E.registerScreen('vocab_flip', {
      isReady(scr) { const s = STATE.own[scr.id]; return Boolean(s && s.boundary.done); },
      render(body, scr) {
        E.startTimer(scr.id);
        const s = own(scr, () => ({ beat: 1, anchor: { wrong: [] }, heard: {}, won: false, listens: 0, recState: 'idle', left: 0, said: false, flipped: false, swept: false, boundary: { wrong: [] } }));
        const cue = s.beat === 1 ? scr.cue : FLIP_CUES[s.beat - 1];
        const squares = E.orderedOptions(scr.id + ':squares', scr.squares, scr);
        const stressHtml = `<span class="flip-syllables" aria-label="${esc(scr.word)}">${(scr.syllables || []).map((x, i) => `<span class="flip-syl ${x.strong ? 'is-strong' : ''}" data-i="${i}">${esc(x.text)}</span>`).join('<span class="flip-dot" aria-hidden="true">·</span>')}</span>`;
        const dots = `<span class="flip-stress-dots" aria-hidden="true">${(scr.syllables || []).map((x) => `<span class="${x.strong ? 'big' : 'small'}"></span>`).join('')}</span>`;

        body.innerHTML = `${headHtml(scr, cue)}
          <div class="flip-wrap">
            <div class="flip-pips" aria-label="Step ${s.beat} of 4">${[1, 2, 3, 4].map((n) => `<span class="${n < s.beat ? 'done' : n === s.beat ? 'now' : ''}"></span>`).join('')}</div>
            <div class="flip-card ${s.flipped ? 'is-flipped' : ''}">
              <div class="flip-face flip-front">
                <img src="${esc(scr.image)}" alt="${esc(scr.imageAlt || '')}" />
              </div>
              <div class="flip-face flip-back" aria-hidden="${s.flipped ? 'false' : 'true'}">
                <span class="flip-word">${stressHtml}</span>
                <span class="flip-meaning">${esc(scr.meaning)}</span>
                <span class="flip-tip">${esc(scr.soundTip || '')}</span>
              </div>
            </div>
            <div class="flip-panel" id="flipPanel"></div>
          </div>`;
        const panel = body.querySelector('#flipPanel');

        // Beat 1 — meaning first: the word is neither shown nor spoken
        if (s.beat === 1) {
          panel.insertAdjacentHTML('beforeend', `<p class="own-question">${esc(scr.anchor.question)}</p>`);
          questionBlock(panel, scr, 'anchor', scr.anchor, s.anchor, () => { s.beat = 2; E.renderCurrentScreen(); });
          return;
        }
        // Beat 2 — three sound squares, one is the new word
        if (s.beat === 2) {
          const allHeard = () => squares.every((q) => s.heard[q.text]);
          const askLine = () => (s.won ? 'This is the new word.' : allHeard() ? 'Now tap the sound that is the new word.' : 'Listen to all three sounds first.');
          panel.insertAdjacentHTML('beforeend', `<p class="own-question" id="flipAsk">${esc(askLine())}</p>
            <div class="flip-squares">${squares.map((q, i) => `<button type="button" class="flip-sq ${SHAPES[i].cls} ${s.won && q.isTarget ? 'is-win' : ''} ${s.won && !q.isTarget ? 'is-out' : ''}" data-i="${i}" aria-label="Sound ${SHAPES[i].name}"><span aria-hidden="true">${SHAPES[i].mark}</span>${s.won && q.isTarget ? dots : ''}</button>`).join('')}</div>
            <button type="button" class="btn btn-secondary" id="flipAll">🔊 Hear all 3 again</button>
            ${s.won ? fbHtml('ok', 'Listen to the word with its meaning.') + '<button type="button" class="btn btn-primary" id="flipOn">Listen and say it</button>' : ''}`);
          const ask = body.querySelector('#flipAsk');
          panel.querySelectorAll('.flip-sq').forEach((b) => {
            const q = squares[Number(b.dataset.i)];
            b.onclick = () => {
              if (s.won || !allHeard()) {
                say(q.audio, b);
                s.heard[q.text] = true;
                ask.textContent = askLine();
                return;
              }
              // the first choice after all three were heard reveals the word, right or not (no penalty here)
              track(scr, 'sound', { attempt_number: 1, is_correct: Boolean(q.isTarget), misconception_code: q.isTarget ? null : 'ERR_SOUND_CONFUSION', response_payload: { chosen: q.text } });
              s.won = true;
              E.renderCurrentScreen();
              say(squares.find((x) => x.isTarget).audio, body.querySelector('.flip-sq.is-win'), () => say(scr.soundAudio));
            };
          });
          const playAll = (i) => {
            if (i >= squares.length) { const a = body.querySelector('#flipAsk'); if (a) a.textContent = askLine(); return; }
            say(squares[i].audio, panel.querySelectorAll('.flip-sq')[i], () => { s.heard[squares[i].text] = true; E.machineTimers.push(setTimeout(() => playAll(i + 1), 350)); });
          };
          body.querySelector('#flipAll').onclick = () => playAll(0);
          if (!s.autoPlayed) { s.autoPlayed = true; E.machineTimers.push(setTimeout(() => playAll(0), 500)); }
          const on = body.querySelector('#flipOn');
          if (on) on.onclick = () => { s.beat = 3; E.renderCurrentScreen(); };
          return;
        }
        // Beat 3 — listen three times, record for five seconds, compare
        if (s.beat === 3) {
          const ready = s.listens >= 3;
          const hasMic = micOk() && !s.micBlocked;
          const recorded = Boolean(MIC.url[scr.id]);
          panel.insertAdjacentHTML('beforeend', `
            <div class="flip-listen">
              <button type="button" class="btn btn-secondary" id="flipTeacher">🔊 Teacher</button>
              <span class="flip-listen-pips" aria-label="${Math.min(3, s.listens)} of 3 listens">${[0, 1, 2].map((i) => `<span class="${i < s.listens ? 'on' : ''}"></span>`).join('')}</span>
            </div>
            ${hasMic ? `<div class="flip-record">
              <button type="button" class="btn btn-accent ${s.recState === 'rec' ? 'is-rec' : ''}" id="flipRec" ${ready && s.recState !== 'rec' ? '' : 'disabled aria-disabled="true"'}>🎙 ${s.recState === 'rec' ? 'Recording… ' + s.left : recorded ? 'Record again' : 'Record'}</button>
              ${recorded ? '<button type="button" class="btn btn-secondary" id="flipMe">▶ You</button>' : ''}
            </div>` : `<p class="own-note">No microphone here. Say the word aloud three times.</p>`}
            ${(recorded || s.said) ? '<button type="button" class="btn btn-primary" id="flipTurn">Turn the card</button>' : ''}
            ${!hasMic && ready && !s.said ? '<button type="button" class="btn btn-accent" id="flipSaid">I said it aloud</button>' : ''}
            <p class="own-privacy">Your voice stays on this device. Nothing is saved or sent.</p>`);
          body.querySelector('#flipTeacher').onclick = (e) => say(scr.wordAudio, e.currentTarget, () => { if (s.listens < 3) { s.listens += 1; E.renderCurrentScreen(); } });
          const rec = body.querySelector('#flipRec');
          if (rec) rec.onclick = () => {
            if (rec.disabled) return;
            s.recState = 'rec';
            record(scr.id, 5, (left) => { s.left = left; E.renderCurrentScreen(); },
              () => { s.recState = 'idle'; E.telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, action_type: 'speaking_attempt', response_payload: { word: scr.word, stored: false } }); E.renderCurrentScreen(); },
              () => { s.micBlocked = true; s.recState = 'idle'; E.renderCurrentScreen(); });
          };
          const me = body.querySelector('#flipMe');
          if (me) me.onclick = () => playMine(scr.id);
          const said = body.querySelector('#flipSaid');
          if (said) said.onclick = () => { s.said = true; E.renderCurrentScreen(); };
          const turn = body.querySelector('#flipTurn');
          if (turn) turn.onclick = () => { s.beat = 4; s.flipped = true; E.renderCurrentScreen(); };
          return;
        }
        // Beat 4 — the written word, a syllable sweep, then the boundary CCQ
        const sweep = () => {
          const syl = body.querySelectorAll('.flip-syl');
          say(scr.wordAudio);
          syl.forEach((el, i) => E.machineTimers.push(setTimeout(() => {
            syl.forEach((x) => x.classList.remove('is-lit'));
            el.classList.add('is-lit');
          }, 120 + i * 260)));
          E.machineTimers.push(setTimeout(() => { syl.forEach((x) => x.classList.remove('is-lit')); if (!s.swept) { s.swept = true; E.renderCurrentScreen(); } }, 260 * syl.length + 500));
        };
        panel.insertAdjacentHTML('beforeend', `<button type="button" class="btn btn-secondary" id="flipSweep">🔊 Hear the parts</button>`);
        body.querySelector('#flipSweep').onclick = sweep;
        if (!s.swept) { if (!s.sweepStarted) { s.sweepStarted = true; setTimeout(sweep, 700); } return; }
        const qText = esc(scr.boundary.question).replace(esc(scr.boundary.highlight), `<mark class="own-target">${esc(scr.boundary.highlight)}</mark>`);
        panel.insertAdjacentHTML('beforeend', `<p class="own-question">${qText}</p>`);
        if (!s.boundaryAsked) { s.boundaryAsked = true; say(scr.boundary.questionAudio); }
        questionBlock(panel, scr, 'boundary', scr.boundary, s.boundary, () => { E.renderCurrentScreen(); E.refreshFooterNextCue(scr); });
      }
    });

    // ---------------------------------------------------------------- ccq_ladder (G.12)
    E.registerScreen('ccq_ladder', {
      isReady(scr) { const s = STATE.own[scr.id]; return Boolean(s && s.at >= scr.rungs.length); },
      render(body, scr) {
        E.startTimer(scr.id);
        const s = own(scr, () => ({ at: 0, rung: {}, asked: {} }));
        const cur = scr.rungs[s.at];
        // the evidence lights only once the rung is answered, on every rung alike, so the learner searches first (A4.2)
        const lit = cur && s.rung[cur.id] && s.rung[cur.id].done && cur.evidenceId;
        const text = (scr.textIds || []).map((id) => `<span class="lad-sent ${id === lit ? 'is-lit' : ''}" data-id="${esc(id)}">${esc(SENT[id] || '')}</span>`).join(' ');
        // the breadcrumb leaves once the rule shows (the rule sums it up); the book's example is a step of its own
        // after the rule, so each state fits the card (A4.1, G.10)
        const crumbs = (s.showEx || !cur) ? '' : scr.rungs.slice(0, s.at).map((r) => `<li>${esc(r.crumb)}</li>`).join('');
        body.innerHTML = `${headHtml(scr)}
          <div class="lad-split">
            <div class="lad-text" tabindex="0" aria-label="The text">${text}</div>
            <div class="lad-steps">
              <ol class="lad-crumbs" aria-label="What you found">${crumbs}</ol>
              <div id="ladNow"></div>
            </div>
          </div>`;
        const litEl = body.querySelector('.lad-sent.is-lit');
        if (litEl && litEl.scrollIntoView) litEl.scrollIntoView({ block: 'nearest' });
        const now = body.querySelector('#ladNow');
        if (cur) {
          const st = s.rung[cur.id] || (s.rung[cur.id] = { wrong: [] });
          now.insertAdjacentHTML('beforeend', `<div class="lad-rung lad-${esc(cur.rung)}">
              ${cur.statement ? `<p class="lad-statement">${esc(cur.statement)}</p>` : ''}
              <p class="own-question">${esc(cur.question)}</p>
            </div>`);
          if (!s.asked[cur.id]) {
            s.asked[cur.id] = true;
            if (cur.statementAudio) say(cur.statementAudio, null, () => say(cur.questionAudio)); else say(cur.questionAudio);
          }
          questionBlock(now.querySelector('.lad-rung'), scr, cur.id, cur, st, () => {
            E.machineTimers.push(setTimeout(() => { s.at += 1; E.renderCurrentScreen(); E.refreshFooterNextCue(scr); }, 1100));
            E.renderCurrentScreen();
          });
          return;
        }
        // all four rungs done: the rule, and the book's worked example when there is one
        now.innerHTML = `<div class="lad-rule"><div class="lad-rule-head"><span class="lad-rule-label">The rule</span>
            <span class="lad-rule-actions"><button type="button" class="btn btn-secondary" id="ladRuleBtn">🔊 Listen</button>
            ${scr.example && !s.showEx ? `<button type="button" class="btn btn-secondary lad-ex-btn" id="ladExBtn">See the example</button>` : ''}</span></div>
            <p>${esc(scr.rule)}</p></div>
          ${scr.example && s.showEx ? `<div class="lad-example"><span class="lad-rule-label">${esc(scr.example.label)}</span>
            <p class="lad-statement">${esc(scr.example.statement)}</p>
            <p><strong>${esc(scr.example.answer)}.</strong> ${esc(scr.example.why)}</p></div>` : ''}`;
        body.querySelector('#ladRuleBtn').onclick = (e) => say(scr.ruleAudio, e.currentTarget);
        const exBtn = body.querySelector('#ladExBtn');
        if (exBtn) exBtn.onclick = () => { s.showEx = true; E.renderCurrentScreen(); };
        if (!s.ruleSaid) { s.ruleSaid = true; say(scr.ruleAudio); }
      }
    });

    // ---------------------------------------------------------------- jre_talk (B5.3)
    E.registerScreen('jre_talk', {
      isReady(scr) { const s = STATE.own[scr.id]; return Boolean(s && s.step === 'done'); },
      render(body, scr) {
        E.startTimer(scr.id);
        const s = own(scr, () => ({ step: 'habit', habit: null, reason: null, line: null, wrongLine: null, recState: 'idle', left: 0, said: false, ticks: {} }));
        const habit = scr.habits.find((h) => h.id === s.habit);
        const cueFor = { habit: scr.taskLines.habit, reason: scr.taskLines.reason, evidence: scr.taskLines.evidence, record: scr.taskLines.record, check: scr.taskLines.check, done: scr.taskLines.check };
        const label = (id) => { const h = scr.habits.find((x) => x.id === id); return h ? h.label.toLowerCase() : ''; };
        body.innerHTML = `${headHtml(scr, cueFor[s.step])}
          <p class="jre-question">${esc(scr.question)}</p>
          <div class="jre-split">
            <div class="jre-plan" id="jrePlan"></div>
            <div class="jre-side" id="jreSide"></div>
          </div>`;
        const plan = body.querySelector('#jrePlan');
        const side = body.querySelector('#jreSide');
        const frames = [
          scr.frames[0].replace('…', habit ? habit.label.toLowerCase() : '…'),
          s.reason ? scr.frames[1].replace('…', s.reason + '.') : scr.frames[1],
          s.line ? scr.frames[2].replace('…', '') + '“' + SENT[s.line] + '”' : scr.frames[2]
        ];
        plan.innerHTML = `<ol class="jre-frames">${frames.map((f, i) => `<li class="${(i === 0 && habit) || (i === 1 && s.reason) || (i === 2 && s.line) ? 'is-set' : ''}"><span class="jre-tag">${['Claim', 'Reason', 'Evidence'][i]}</span>${esc(f)}</li>`).join('')}</ol>`;

        if (s.step === 'habit') {
          side.innerHTML = `<div class="jre-chips">${scr.habits.map((h) => `<button type="button" class="opt-btn jre-chip" data-id="${esc(h.id)}">${esc(h.label)}</button>`).join('')}</div>`;
          side.querySelectorAll('.jre-chip').forEach((b) => { b.onclick = () => { s.habit = b.dataset.id; s.step = 'reason'; E.renderCurrentScreen(); }; });
          return;
        }
        if (s.step === 'reason') {
          side.innerHTML = `<div class="options-col">${habit.reasons.map((r, i) => `<button type="button" class="opt-btn" data-i="${i}"><span class="opt-btn-inner"><span>${esc(r)}</span></span></button>`).join('')}</div>
            <button type="button" class="btn btn-secondary" id="jreBack">Choose another habit</button>`;
          side.querySelectorAll('.opt-btn').forEach((b) => { b.onclick = () => { s.reason = habit.reasons[Number(b.dataset.i)]; s.step = 'evidence'; E.renderCurrentScreen(); }; });
          side.querySelector('#jreBack').onclick = () => { s.habit = null; s.step = 'habit'; E.renderCurrentScreen(); };
          return;
        }
        if (s.step === 'evidence') {
          side.innerHTML = `<div class="jre-lines">${scr.textIds.map((id) => `<button type="button" class="jre-line ${s.wrongLine === id ? 'wrong' : ''}" data-id="${esc(id)}">${esc(SENT[id])}</button>`).join('')}</div>
            ${s.wrongLine ? fbHtml('hint', scr.lineHint.replace('{habit}', label(s.habit))) : ''}`;
          side.querySelectorAll('.jre-line').forEach((b) => {
            b.onclick = () => {
              const ok = habit.lines.includes(b.dataset.id);
              s.lineTries = (s.lineTries || 0) + 1;
              track(scr, 'evidence', { attempt_number: s.lineTries, is_correct: ok, misconception_code: ok ? null : 'ERR_EVIDENCE_OTHER_HABIT', response_payload: { habit: s.habit, line: b.dataset.id } });
              if (ok) { s.line = b.dataset.id; s.wrongLine = null; s.step = 'record'; say('praise_spot_on'); } else { s.wrongLine = b.dataset.id; say('try_again_clue'); }
              E.renderCurrentScreen();
            };
          });
          return;
        }
        if (s.step === 'record') {
          const hasMic = micOk() && !s.micBlocked;
          const recorded = Boolean(MIC.url[scr.id]);
          side.innerHTML = `<p class="jre-rival">${esc(scr.rivalLine.replace('{rival}', label(habit.rival)))}</p>
            ${hasMic ? `<div class="flip-record">
              <button type="button" class="btn btn-accent ${s.recState === 'rec' ? 'is-rec' : ''}" id="jreRec">🎙 ${s.recState === 'rec' ? 'Stop · ' + s.left : recorded ? 'Record again' : 'Record'}</button>
              ${recorded ? '<button type="button" class="btn btn-secondary" id="jreMe">▶ Listen to yourself</button>' : ''}
            </div>` : '<p class="own-note">No microphone here. Say your answer aloud to a classmate.</p>'}
            ${recorded || s.said ? '<button type="button" class="btn btn-primary" id="jreNext">Check my answer</button>' : ''}
            ${!hasMic && !s.said ? '<button type="button" class="btn btn-accent" id="jreSaid">I said it aloud</button>' : ''}
            <p class="own-privacy">Your voice stays on this device. Nothing is saved or sent.</p>`;
          const rec = side.querySelector('#jreRec');
          if (rec) rec.onclick = () => {
            if (s.recState === 'rec') { stopMic(); return; }
            s.recState = 'rec';
            record(scr.id, scr.recordSeconds || 45, (left) => { s.left = left; E.renderCurrentScreen(); },
              () => { s.recState = 'idle'; E.telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id, action_type: 'speaking_attempt', response_payload: { habit: s.habit, stored: false } }); E.renderCurrentScreen(); },
              () => { s.micBlocked = true; s.recState = 'idle'; E.renderCurrentScreen(); });
          };
          const me = side.querySelector('#jreMe');
          if (me) me.onclick = () => playMine(scr.id);
          const said = side.querySelector('#jreSaid');
          if (said) said.onclick = () => { s.said = true; E.renderCurrentScreen(); };
          const next = side.querySelector('#jreNext');
          if (next) next.onclick = () => { s.step = 'check'; E.renderCurrentScreen(); };
          return;
        }
        // check: the learner ticks what the answer did (self-check, no score)
        side.innerHTML = `<div class="jre-checklist">${scr.checklist.map((c, i) => `<label class="jre-tick"><input type="checkbox" data-i="${i}" ${s.ticks[i] ? 'checked' : ''} /> <span>${esc(c)}</span></label>`).join('')}</div>
          ${s.step === 'done' ? fbHtml('ok', 'Claim, reason and evidence: a strong answer.') : ''}`;
        side.querySelectorAll('input[type=checkbox]').forEach((c) => {
          c.onchange = () => {
            s.ticks[c.dataset.i] = c.checked;
            if (scr.checklist.every((x, i) => s.ticks[i])) {
              if (s.step !== 'done') {
                s.step = 'done';
                E.telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id, action_type: 'speaking_self_check', response_payload: { habit: s.habit, reason: s.reason, line: s.line, said_aloud: s.said, stored: false } });
                E.showPraise(null, false);
                say('praise_great_job');
              }
              E.renderCurrentScreen();
              E.refreshFooterNextCue(scr);
            }
          };
        });
      }
    });

    // ---------------------------------------------------------------- adaptive steps and the save point (A5.2, §4.14)
    // First tries: the first answer event of each item (core screens and reader tasks report one event per answer)
    function firstTries(prefixes) {
      const seen = {};
      (E.telemetry.events || []).forEach((ev) => {
        if (ev.action_type !== 'attempt_submitted' || !ev.activity_id || seen[ev.activity_id] !== undefined) return;
        if (prefixes.some((p) => ev.activity_id === p || ev.activity_id.indexOf(p + '_') === 0)) seen[ev.activity_id] = Boolean(ev.is_correct);
      });
      const v = Object.values(seen);
      return { n: v.length, right: v.filter(Boolean).length };
    }
    function insertAfterCurrent(ids) {
      const add = ids.filter((id) => DATA.adaptiveBoosters[id] && STATE.queue.indexOf(id) < 0);
      if (add.length) STATE.queue.splice(STATE.cursor + 1, 0, ...add);
    }
    E.on('navigate', () => {
      const id = STATE.queue[STATE.cursor];
      const scr = E.getScreenDef(id);
      if (!scr || !E.isScreenReadyForNext(scr)) return;
      if (id === 'scr_who_purpose' && !STATE.boost.saved) {
        STATE.boost.saved = true;
        E.saveProgress({ mission: 2, at: DATA.mission2Start, savedAt: new Date().toISOString() });
      }
      if (id === 'scr_tfng' && !STATE.boost.tfng) {
        STATE.boost.tfng = true;
        const r = firstTries(['scr_ladder_tfng', 'scr_tfng']);
        const pct = r.n ? r.right / r.n : 1;
        E.telemetry.track({ stage_id: scr.stage_id, activity_id: 'boost_tfng', objective_id: scr.objective_id, action_type: 'adaptive_decision', response_payload: { first_try_right: r.right, items: r.n, added: pct < 0.8 } });
        if (pct < 0.8) insertAfterCurrent(['boost_tfng_a', 'boost_tfng_b']);
      }
      if (id === 'scr_infer' && !STATE.boost.challenge) {
        STATE.boost.challenge = true;
        const r = firstTries(['scr_review', 'scr_ladder_tfng', 'scr_tfng', 'scr_context_words', 'scr_type_sedentary', 'scr_infer']);
        const all = r.n > 0 && r.right === r.n;
        E.telemetry.track({ stage_id: scr.stage_id, activity_id: 'challenge_despite', objective_id: scr.objective_id, action_type: 'adaptive_decision', response_payload: { first_try_right: r.right, items: r.n, added: all } });
        if (all) insertAfterCurrent(['challenge_despite']);
      }
    });
    // The reader's tappable sentences (tap-evidence tasks) get a Tab stop and Enter / Space, like a button (access audit)
    let readerObs = null;
    function keyboardSentences(host) {
      host.querySelectorAll('.ar-sent').forEach((el) => {
        const tappable = global.getComputedStyle(el).cursor === 'pointer';
        if (tappable && !el.hasAttribute('tabindex')) { el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button'); }
        if (!tappable && el.getAttribute('role') === 'button') { el.removeAttribute('tabindex'); el.removeAttribute('role'); }
      });
    }
    // A fact chart (SVG) in the reader's corner is small: a tap or Enter opens it large, with its labels readable (A4.12)
    function zoomableCharts(host) {
      host.querySelectorAll('.ar-banner img[src$=".svg"]').forEach((img) => {
        if (img.dataset.zoom) return;
        img.dataset.zoom = '1';
        img.setAttribute('tabindex', '0'); img.setAttribute('role', 'button');
        img.setAttribute('aria-label', 'Open the chart large');
        img.classList.add('chart-zoomable');
        if (img.parentElement) img.parentElement.classList.add('has-zoom');   // a visible "tap to enlarge" label (CSS)
      });
    }
    function openChart(src) {
      const box = document.createElement('div');
      box.className = 'chart-zoom'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'The chart');
      box.innerHTML = `<img src="${esc(src)}" alt="" /><button type="button" class="btn btn-primary chart-zoom-close">Close</button>`;
      const close = () => { box.remove(); document.removeEventListener('keydown', onKey); };
      const onKey = (e) => { if (e.key === 'Escape') close(); };
      box.addEventListener('click', (e) => { if (e.target === box || e.target.classList.contains('chart-zoom-close')) close(); });
      document.addEventListener('keydown', onKey);
      (document.querySelector('.lf-stage') || document.body).appendChild(box);
      box.querySelector('.chart-zoom-close').focus();
    }
    E.on('rendered', (scr, body) => {
      if (readerObs) { readerObs.disconnect(); readerObs = null; }
      if (scr && scr.type === 'ajyal_reader' && body && global.MutationObserver) {
        const host = body.querySelector('#ajyalReaderHost');
        if (host) {
          keyboardSentences(host); zoomableCharts(host);
          readerObs = new MutationObserver(() => { keyboardSentences(host); zoomableCharts(host); });
          host.addEventListener('click', (e) => { const t = e.target; if (t && t.classList && t.classList.contains('chart-zoomable')) openChart(t.getAttribute('src')); });
          readerObs.observe(host, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
          host.addEventListener('keydown', (e) => {
            const t = e.target;
            if ((e.key === 'Enter' || e.key === ' ') && t && t.classList && t.classList.contains('chart-zoomable')) { e.preventDefault(); openChart(t.getAttribute('src')); return; }
            if ((e.key === 'Enter' || e.key === ' ') && t && t.classList && t.classList.contains('ar-sent') && t.getAttribute('role') === 'button') {
              e.preventDefault();
              t.click();
            }
          });
        }
      }
      if (scr && scr.type === 'finale') E.saveProgress({ mission: 2, completed: true, savedAt: new Date().toISOString() });
    });
  });
})(window);
