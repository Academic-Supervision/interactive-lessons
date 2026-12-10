/*! ArabicWritingLadder v1.0.0 — Arabic writing box with the hint-first revision ladder (offline)
 *
 * The Arabic counterpart of the Writing Workshop's Revise & Edit step, with the same ladder:
 *   1. Code only: each highlight shows إملاء / همزة / ترقيم / نحو — the learner tries first.
 *   2. Tap: a clue that names what to look at, never the answer.
 *   3. After two tries on the same highlight (its words changed but it is still flagged),
 *      «أرني الإجابة» shows the rule and the fix. Every reveal is reported through onSupport.
 *
 *   const box = ArabicWritingLadder.mount(el, {
 *     prompt: 'اكتب فقرة عن رحلة مدرسية',
 *     allowWords: ['ينبع'],            // names and words of the lesson the dictionary may not know
 *     vendorBase: 'js/vendor/arabic-writing/',
 *     tries: 2,                        // tries before «أرني الإجابة»
 *     requireEndMark: true
 *   }, {
 *     onSupport(e) {},                 // { level: 'hint_opened' | 'answer_revealed' | 'answer_applied' | 'word_kept', code, rule, word, at }
 *     onChange(text, issues) {}
 *   });
 *   box.getText() · box.getIssues() · box.getSupport() · box.setText(t) · box.destroy()
 *
 * Needs arabic-writing-rules.js; arabic-spell.js is optional (without it only the text rules run).
 */
(function (global) {
  'use strict';

  const CODE_CLASS = { 'إملاء': 'imla', 'همزة': 'hamza', 'ترقيم': 'tarqim', 'نحو': 'nahw' };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const arNum = (n) => Number(n).toLocaleString('ar-SA');

  function mount(container, cfg, callbacks) {
    const R = global.ArabicWritingRules;
    if (!R) throw new Error('ArabicWritingLadder needs arabic-writing-rules.js');
    const c = cfg || {};
    const cb = callbacks || {};
    const TRIES = c.tries != null ? c.tries : 2;
    const state = {
      text: c.initialText || '',
      issues: [],
      ladder: {},            // id → { tries, lastWord, revealed }
      active: null,          // ladder id of the open hint
      kept: new Set((c.allowWords || []).map(R.bare)),
      support: { hintsOpened: [], answersRevealed: [], wordsKept: [] },
      dict: null,
      engine: 'loading'      // 'loading' | 'ready' | 'rules-only'
    };
    let timer = null;
    let destroyed = false;

    container.classList.add('awl');
    container.setAttribute('dir', 'rtl');
    container.setAttribute('lang', 'ar');
    container.innerHTML = `
      ${c.prompt ? `<p class="awl-prompt">${esc(c.prompt)}</p>` : ''}
      <label class="awl-label" for="awlText-${uid()}">نصّي</label>
      <textarea class="awl-text" rows="${c.rows || 6}" spellcheck="false" placeholder="${esc(c.placeholder || 'اكتب هنا…')}"></textarea>
      <div class="awl-bar">
        <div class="awl-chips" aria-live="polite"></div>
        <span class="awl-engine"></span>
      </div>
      <div class="awl-preview" aria-label="نصّك مع العلامات"></div>
      <div class="awl-card" aria-live="polite"></div>
    `;
    const ta = container.querySelector('.awl-text');
    ta.id = container.querySelector('.awl-label').getAttribute('for');
    ta.value = state.text;
    const chipsEl = container.querySelector('.awl-chips');
    const engineEl = container.querySelector('.awl-engine');
    const previewEl = container.querySelector('.awl-preview');
    const cardEl = container.querySelector('.awl-card');

    function uid() { return Math.random().toString(36).slice(2, 8); }
    function emit(level, iss, extra) {
      const rec = Object.assign({ level, code: iss.code, rule: iss.rule, word: iss.word, source: iss.source, at: new Date().toISOString() }, extra || {});
      if (typeof cb.onSupport === 'function') { try { cb.onSupport(rec); } catch (e) { /* lesson code must not break the box */ } }
      return rec;
    }

    // Ladder ids: code|rule|n-th of that rule. A try = the same id is still flagged but its words changed.
    function ladderIds(issues) {
      const seen = {};
      return issues.map((iss) => {
        const base = `${iss.code}|${iss.rule}`;
        seen[base] = (seen[base] || 0) + 1;
        return `${base}|${seen[base]}`;
      });
    }
    function updateLadder(issues) {
      const ids = ladderIds(issues);
      ids.forEach((id, i) => {
        const w = issues[i].word;
        const e = state.ladder[id];
        if (!e) state.ladder[id] = { tries: 0, lastWord: w, revealed: false };
        else if (e.lastWord !== w) { e.tries += 1; e.lastWord = w; }
      });
      Object.keys(state.ladder).forEach((id) => { if (ids.indexOf(id) === -1) delete state.ladder[id]; });
      issues.forEach((iss, i) => { iss.lid = ids[i]; });
      if (state.active && ids.indexOf(state.active) === -1) state.active = null;
    }

    function run() {
      const opts = { dict: state.dict, allowWords: Array.from(state.kept), requireEndMark: c.requireEndMark };
      state.issues = R.check(state.text, opts);
      updateLadder(state.issues);
      render();
      if (typeof cb.onChange === 'function') { try { cb.onChange(state.text, state.issues.slice()); } catch (e) { /* ignore */ } }
    }

    function renderEngine() {
      const label = {
        loading: '⏳ تحميل القاموس… (قواعد أجيال تعمل الآن)',
        ready: '⚡ القاموس (Ayaspell) + قواعد أجيال',
        'rules-only': '⚡ قواعد أجيال (دون قاموس)'
      }[state.engine];
      engineEl.textContent = label;
    }

    function render() {
      renderEngine();
      // chips: how many of each code
      const counts = {};
      state.issues.forEach((i) => { counts[i.code] = (counts[i.code] || 0) + 1; });
      chipsEl.innerHTML = state.text.trim()
        ? (state.issues.length
          ? Object.keys(counts).map((k) => `<span class="awl-chip awl-${CODE_CLASS[k]}">${esc(k)} ${arNum(counts[k])}</span>`).join('')
          : '<span class="awl-chip awl-clean">✓ لا ملاحظات الآن</span>')
        : '';
      // preview with marks
      let html = '';
      let pos = 0;
      state.issues.forEach((iss) => {
        html += esc(state.text.slice(pos, iss.start));
        const isAct = iss.lid === state.active;
        const shown = state.text.slice(iss.start, iss.end);
        html += `<button type="button" class="awl-mark awl-${CODE_CLASS[iss.code]}${isAct ? ' is-active' : ''}" data-code="${esc(iss.code)}" data-lid="${esc(iss.lid)}" aria-label="${esc(iss.code)}: ${esc(shown.trim() || 'علامة')}">${esc(shown) || '&nbsp;'}</button>`;
        pos = iss.end;
      });
      html += esc(state.text.slice(pos));
      previewEl.innerHTML = html || '<span class="awl-empty">سيظهر نصّك هنا مع العلامات.</span>';
      previewEl.querySelectorAll('.awl-mark').forEach((b) => {
        b.onclick = () => {
          state.active = b.dataset.lid;
          const iss = state.issues.find((x) => x.lid === state.active);
          if (iss && state.support.hintsOpened.indexOf(iss.lid) === -1) {
            state.support.hintsOpened.push(iss.lid);
            emit('hint_opened', iss);
          }
          render();
        };
      });
      renderCard();
    }

    function renderCard() {
      const iss = state.issues.find((x) => x.lid === state.active);
      if (!iss) { cardEl.innerHTML = ''; return; }
      const lad = state.ladder[iss.lid] || { tries: 0, revealed: false };
      const cls = CODE_CLASS[iss.code];
      const canReveal = lad.tries >= TRIES;
      const answers = (iss.suggestions && iss.suggestions.length ? iss.suggestions : (iss.answer != null ? [iss.answer] : []));
      cardEl.innerHTML = `
        <div class="awl-hint awl-${cls}">
          <div class="awl-hint-top">
            <span><span class="awl-pill awl-${cls}">${esc(iss.code)}</span> ${lad.revealed ? esc(iss.title) : ''}</span>
            <button type="button" class="awl-btn awl-close" aria-label="إغلاق">✕</button>
          </div>
          <p class="awl-clue">💡 ${esc(iss.clue)}</p>
          ${lad.revealed ? `
            <p class="awl-explain">${esc(iss.explain)}</p>
            ${answers.length ? `<div class="awl-row"><span class="awl-muted">الإجابة:</span>${answers.map((a) => `<button type="button" class="awl-btn awl-apply" data-a="${esc(a)}">${esc(a.trim() ? a : '(مسافة)')}</button>`).join('')}</div>` : ''}
          ` : `
            <div class="awl-row">
              <span class="awl-muted">${canReveal ? 'ما زالت الكلمة تحتاج إلى نظر؟ يمكنك الآن رؤية الإجابة.' : 'صحّح بنفسك في مربّع الكتابة. بعد محاولتين يمكنك رؤية الإجابة.'}</span>
              ${canReveal ? '<button type="button" class="awl-btn awl-reveal">👀 أرني الإجابة</button>' : ''}
            </div>
          `}
          ${iss.allowKeep ? '<div class="awl-row"><button type="button" class="awl-btn awl-keep">✓ كلمتي صحيحة</button><span class="awl-muted">اسمٌ أو كلمةٌ لا يعرفها القاموس</span></div>' : ''}
        </div>
      `;
      cardEl.querySelector('.awl-close').onclick = () => { state.active = null; render(); ta.focus(); };
      const rv = cardEl.querySelector('.awl-reveal');
      if (rv) rv.onclick = () => {
        if ((state.ladder[iss.lid] || {}).tries < TRIES) return;
        state.ladder[iss.lid].revealed = true;
        state.support.answersRevealed.push(emit('answer_revealed', iss, { title: iss.title }));
        render();
      };
      cardEl.querySelectorAll('.awl-apply').forEach((b) => {
        b.onclick = () => {
          const a = b.dataset.a;
          state.text = state.text.slice(0, iss.start) + a + state.text.slice(iss.end);
          ta.value = state.text;
          emit('answer_applied', iss, { answer: a });
          state.active = null;
          run();
        };
      });
      const kp = cardEl.querySelector('.awl-keep');
      if (kp) kp.onclick = () => {
        state.kept.add(R.bare(iss.word));
        state.support.wordsKept.push(emit('word_kept', iss));
        state.active = null;
        run();
      };
    }

    ta.addEventListener('input', () => {
      state.text = ta.value;
      clearTimeout(timer);
      timer = setTimeout(run, c.debounceMs != null ? c.debounceMs : 350);
    });

    // dictionary: load in the background; the text rules work from the first keystroke
    const Spell = global.ArabicSpell;
    if (Spell && c.spell !== false) {
      Spell.load({ base: c.vendorBase, extraWords: c.allowWords || [] })
        .then((d) => { if (destroyed) return; state.dict = d; state.engine = 'ready'; run(); if (typeof cb.onReady === 'function') cb.onReady('ready'); })
        .catch(() => { if (destroyed) return; state.engine = 'rules-only'; run(); if (typeof cb.onReady === 'function') cb.onReady('rules-only'); });
    } else {
      state.engine = 'rules-only';
    }
    run();

    return {
      getText: () => state.text,
      getIssues: () => state.issues.slice(),
      setText: (t) => { state.text = String(t || ''); ta.value = state.text; run(); },
      getSupport: () => ({
        hintsOpened: state.support.hintsOpened.length,
        answersRevealed: state.support.answersRevealed.length,
        wordsKept: state.support.wordsKept.map((r) => r.word),
        revealed: state.support.answersRevealed.map((r) => ({ code: r.code, rule: r.rule, word: r.word }))
      }),
      recheck: run,
      destroy: () => { destroyed = true; clearTimeout(timer); container.innerHTML = ''; container.classList.remove('awl'); }
    };
  }

  global.ArabicWritingLadder = { VERSION: '1.0.0', mount };
})(typeof window !== 'undefined' ? window : globalThis);
