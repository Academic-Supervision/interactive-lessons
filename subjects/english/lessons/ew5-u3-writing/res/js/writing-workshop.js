(function (global) {
  'use strict';

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function renderAnnotatedText(text, issues, paraKey, activeIssueKey) {
    if (!text.trim()) return '<span style="color:#94a3b8;font-style:italic;">Nothing written yet.</span>';
    if (!issues.length) return esc(text);
    let out = '';
    let cursor = 0;
    issues.forEach((iss, idx) => {
      if (iss.start < cursor) return;
      out += esc(text.slice(cursor, iss.start));
      const key = `${paraKey}_${idx}`;
      const isAct = activeIssueKey === key;
      out += `<button type="button" class="ww-mark is-${esc(iss.code)}${isAct ? ' is-active' : ''}" data-ikey="${key}" title="${esc(iss.title)}">${esc(text.slice(iss.start, iss.end))}<span class="ww-mark-tag ww-code-${esc(iss.code)}">${esc(iss.code)}</span></button>`;
      cursor = iss.end;
    });
    out += esc(text.slice(cursor));
    return out;
  }

  // ---- Hint-first revision ladder (PEDAGOGY: Writing Workshop) ----
  // 1. Code only (P / SP / G) on the highlight: the learner tries first.
  // 2. Tap: a short clue that names what to check, never the answer.
  // 3. After two tries on the same highlight: "Show me the answer" reveals the fix, and the reveal is logged.
  const LADDER_TRIES = 2;
  const CODE_NAMES = { P: 'Capitals & Punctuation', SP: 'Spelling', G: 'Grammar' };
  const CLUE_RULES = [
    [/-s for singular subject/i, (w) => `Look at the verb in "${w}". Is the subject one thing or more than one?`],
    [/plural passive uses|there are" for plural/i, (w) => `Look at "${w}". Is it one thing or more than one? Check is / are.`],
    [/missing "are" in passive/i, (w) => `A passive verb has two parts: be + past participle. Which part is missing in "${w}"?`],
    [/past participle in passive/i, (w) => `After is / are, the passive needs the past participle (V3). Check the verb in "${w}".`],
    [/plural noun after a number/i, (w) => `How many? Check the end of the noun in "${w}".`],
    [/"an?" before a (vowel|consonant)/i, () => 'Say the next word aloud. Does it start with a vowel sound or a consonant sound?'],
    [/repeated word|repetition/i, (w) => `Read "${w}" slowly. Is a word there two times?`],
    [/missing full stop/i, () => 'How does a sentence end in English? Check the end of this sentence.'],
    [/start with a capital letter/i, (w) => `How does every new sentence start? Check the first letter of "${w}".`],
    [/capital letter needed/i, (w) => `"${w}" is a name. How do names start in English?`],
    [/^capitali[sz]ation$/i, (w) => `Check the capital letter in "${w}".`],
    [/^(spelling|typo)$/i, (w) => `Look closely at the spelling of "${w}". Sound it out and try again.`],
    [/^punctuation$/i, (w) => `Check the punctuation near "${w}".`],
    [/^agreement$/i, (w) => `Check the verb near "${w}". Does it match its subject: one or more than one?`]
  ];
  const CODE_CLUES = {
    SP: (w) => `Look closely at the spelling of "${w}". Sound it out and try again.`,
    P: (w) => `Check the capital letters and punctuation in "${w}".`,
    G: (w) => `Read "${w}" aloud. What sounds wrong? Check the verb and the words around it.`
  };
  // A clue never contains a suggested fix: rule clues first, then the checker's own hint only if no fix appears in it.
  function clueFor(iss) {
    const w = String(iss.word || '').trim() || 'this part';
    const title = String(iss.title || '');
    for (let i = 0; i < CLUE_RULES.length; i++) {
      if (CLUE_RULES[i][0].test(title)) return CLUE_RULES[i][1](w);
    }
    let hint = String(iss.hint || '').replace(/\s*\((e\.g\.|like|for example)[^)]*\)/gi, '').trim();
    const leaks = (iss.suggestions || []).some((sg) => {
      const t = String(sg || '').trim();
      if (!t) return false;
      const re = new RegExp(`(^|[^A-Za-z])${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^A-Za-z]|$)`, 'i');
      return re.test(hint);
    });
    if (hint && !leaks && iss.source !== 'harper') return hint;
    return (CODE_CLUES[iss.code] || CODE_CLUES.G)(w);
  }

  function mount(container, cfg, opts) {
    const callbacks = opts || {};
    const Engine = global.WritingWorkshopEngine;
    const state = callbacks.state || {
      step: 1, // 1=Plan, 2=Draft, 3=Revise, 4=Publish
      selectedFactId: null,
      placed: {}, // factId -> 'p1' | 'p2'
      planFb: null,
      planFbKind: null,
      headline: (cfg.headlines && cfg.headlines[0]) || cfg.title || 'My Engineering Fact Card',
      authorName: '',
      p1: '',
      p2: '',
      activeIssueKey: null,
      checks: {},
      dismissedWords: [],
      published: false,
      submitStatus: null
    };

    if (!state.ladder) state.ladder = {};
    if (!state.support) state.support = { hintsOpened: [], answersRevealed: [] };
    const facts = cfg.facts || [];
    const checklist = cfg.checklist || [];
    let harperReady = false;
    const harperCache = { p1Text: '', p1Issues: [], p2Text: '', p2Issues: [] };

    function refreshHarperForCurrentDraft() {
      if (!harperReady || !global.AjyalHarperAdapter) return;
      const p1Snap = state.p1;
      const p2Snap = state.p2;
      Promise.all([
        p1Snap !== harperCache.p1Text ? global.AjyalHarperAdapter.lintAsync(p1Snap) : Promise.resolve(harperCache.p1Issues),
        p2Snap !== harperCache.p2Text ? global.AjyalHarperAdapter.lintAsync(p2Snap) : Promise.resolve(harperCache.p2Issues)
      ]).then(([h1, h2]) => {
        let changed = false;
        if (p1Snap === state.p1 && (p1Snap !== harperCache.p1Text || h1.length !== harperCache.p1Issues.length)) {
          harperCache.p1Text = p1Snap; harperCache.p1Issues = h1 || []; changed = true;
        }
        if (p2Snap === state.p2 && (p2Snap !== harperCache.p2Text || h2.length !== harperCache.p2Issues.length)) {
          harperCache.p2Text = p2Snap; harperCache.p2Issues = h2 || []; changed = true;
        }
        if (changed && state.step === 3) render();
      });
    }

    // Harper is the main checker; nspell + Ajyal rules run until it is ready, and stay if it cannot load.
    // Served over http(s): the .wasm is fetched. Opened from disk (file://): fetch() is blocked, so the
    // gzip + base64 copy (harper-wasm-gz.js) is loaded with a <script> tag and handed to Harper as a blob: URL.
    let harperStatus = 'off'; // off | loading | ready | failed
    function loadHarperWasmUrl() {
      if (cfg.harperWasmUrl) return Promise.resolve(cfg.harperWasmUrl);
      const base = cfg.harperBase || 'js/vendor/harper/';
      const isFile = global.location && global.location.protocol === 'file:';
      if (!isFile) return Promise.resolve(base + 'harper.wasm');
      const toBlobUrl = () => {
        const b64 = global.AJYAL_HARPER_WASM_GZ_B64;
        if (!b64 || typeof DecompressionStream !== 'function') throw new Error('no inline Harper');
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
        return new Response(stream).arrayBuffer().then((buf) => {
          try { delete global.AJYAL_HARPER_WASM_GZ_B64; } catch (_) { global.AJYAL_HARPER_WASM_GZ_B64 = null; }
          return URL.createObjectURL(new Blob([buf], { type: 'application/wasm' }));
        });
      };
      if (global.AJYAL_HARPER_WASM_GZ_B64) return Promise.resolve().then(toBlobUrl);
      return new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = base + 'harper-wasm-gz.js';
        s.async = true;
        s.onload = () => { try { resolve(toBlobUrl()); } catch (e) { reject(e); } };
        s.onerror = () => reject(new Error('harper-wasm-gz.js missing'));
        document.head.appendChild(s);
      });
    }
    if (global.AjyalHarperAdapter && typeof global.AjyalHarperAdapter.init === 'function') {
      harperStatus = 'loading';
      loadHarperWasmUrl()
        .then((url) => global.AjyalHarperAdapter.init(url))
        .catch(() => false)
        .then((ok) => {
          harperReady = Boolean(ok);
          harperStatus = harperReady ? 'ready' : 'failed';
          if (harperReady) refreshHarperForCurrentDraft();
          else if (state.step === 3) render();
        });
    }

    function isPlanDone() { return facts.every((f) => state.placed[f.id] === f.target); }
    function isDraftReady() { return state.p1.trim().length >= 20 && state.p2.trim().length >= 20; }
    function isChecklistDone() { return checklist.every((c) => Boolean(state.checks[c.id])); }

    function runCheck(text, paraCfg, paraKey) {
      if (!Engine) return { issues: [], stats: { words: 0, sentences: 0, passiveCount: 0, factsHit: 0 }, contentPraise: '' };
      const allowed = (cfg.allowedCodes || ['P', 'SP', 'G']).map((c) => String(c).toUpperCase());
      const maxIss = cfg.maxIssuesPerParagraph || 5;
      const base = Engine.check(text, {
        allowedCodes: allowed,
        maxIssues: maxIss,
        properNouns: cfg.properNouns || [],
        extraWords: cfg.extraWords || [],
        dismissedWords: state.dismissedWords || [],
        factKeywords: (paraCfg && paraCfg.factKeywords) || cfg.factKeywords || []
      });
      if (harperReady && paraKey) {
        const cached = paraKey === 'p1' && harperCache.p1Text === text ? harperCache.p1Issues
          : (paraKey === 'p2' && harperCache.p2Text === text ? harperCache.p2Issues : []);
        const merged = base.issues.slice();
        cached.forEach((hi) => {
          if (!allowed.includes(hi.code)) return;
          const overlap = merged.some((m) => Math.max(m.start, hi.start) < Math.min(m.end, hi.end));
          if (!overlap) merged.push(hi);
        });
        merged.sort((a, b) => a.start - b.start);
        base.issues = merged.slice(0, maxIss);
      }
      return base;
    }

    function saveToScormAndWebhook() {
      const payload = {
        lessonId: cfg.lessonId || 'ew5-u3-writing',
        headline: state.headline,
        authorName: state.authorName || 'Grade 5 Author',
        paragraph1: state.p1.trim(),
        paragraph2: state.p2.trim(),
        selfCheck: { ...state.checks },
        analytics: (Engine && typeof Engine.analyzeVsModel === 'function') ? Engine.analyzeVsModel(state.p1, state.p2, cfg) : null,
        revisionSupport: supportSummary(),
        savedAt: new Date().toISOString()
      };
      // 1. Native SCORM 1.2 suspend_data save-point (ARCHITECTURE §4.14: max 4 contact points; never overwrite after report)
      try {
        if (global.SCORM && typeof global.SCORM.saveProgress === 'function' && !(global.SCORM.done && global.SCORM.done())) {
          const compact = JSON.stringify({
            at: 'scr_writing_workshop',
            ww: {
              h: payload.headline,
              p1: payload.paragraph1.slice(0, 900),
              p2: payload.paragraph2.slice(0, 900),
              checks: payload.selfCheck,
              rv: payload.revisionSupport.answersRevealed,
              rvc: payload.revisionSupport.revealed.map((r) => r.code).join(',')
            }
          });
          if (compact.length <= (global.SCORM.limit || 4096)) {
            global.SCORM.saveProgress(compact, 'scr_writing_workshop');
          }
        }
      } catch (e) {}

      // 2. LocalStorage backup
      try {
        localStorage.setItem(`ajyal_ww_${payload.lessonId}`, JSON.stringify(payload));
      } catch (e) {}

      // 3. Optional school LMS / AI review webhook
      if (cfg.submitEndpoint && typeof global.fetch === 'function') {
        state.submitStatus = 'Sending to teacher platform…';
        global.fetch(cfg.submitEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).then((r) => {
          state.submitStatus = r.ok ? 'Saved for teacher review ✓' : 'Saved locally in this browser.';
          render();
        }).catch(() => {
          state.submitStatus = 'Saved locally in this browser.';
          render();
        });
      } else {
        state.submitStatus = 'Saved for teacher review ✓';
      }

      if (typeof callbacks.onPublish === 'function') callbacks.onPublish(payload);
    }

    // Each highlight gets an id (paragraph | code | rule | n-th). A try = the same highlight is still there
    // but the flagged words changed. Entries for highlights that are gone are dropped, except while
    // Harper's result for that paragraph is still pending (its highlights would vanish for a moment).
    function ladderIds(paraKey, issues) {
      const seen = {};
      return issues.map((iss) => {
        const base = `${paraKey}|${iss.code}|${iss.title || ''}`;
        seen[base] = (seen[base] || 0) + 1;
        return `${base}|${seen[base]}`;
      });
    }
    function updateLadder(paraKey, issues) {
      const ids = ladderIds(paraKey, issues);
      const stable = !harperReady || harperCache[`${paraKey}Text`] === state[paraKey];
      ids.forEach((id, i) => {
        const w = issues[i].word || '';
        const e = state.ladder[id];
        if (!e) state.ladder[id] = { tries: 0, lastWord: w, revealed: false };
        else if (e.lastWord !== w) { e.tries += 1; e.lastWord = w; }
      });
      if (stable) {
        Object.keys(state.ladder).forEach((id) => {
          if (id.indexOf(`${paraKey}|`) === 0 && ids.indexOf(id) === -1) delete state.ladder[id];
        });
      }
      return ids;
    }
    function supportSummary() {
      const rev = state.support.answersRevealed || [];
      return {
        hintsOpened: (state.support.hintsOpened || []).length,
        answersRevealed: rev.length,
        revealed: rev.map((r) => ({ para: r.para, code: r.code, rule: r.title, word: r.word }))
      };
    }

    function applySuggestion(paraKey, iss, replacement) {
      const text = state[paraKey];
      state[paraKey] = text.slice(0, iss.start) + replacement + text.slice(iss.end);
      state.activeIssueKey = null;
      render();
    }

    function render() {
      const planDone = isPlanDone();
      const draftReady = isDraftReady();
      const liveR1 = draftReady ? runCheck(state.p1, cfg.paragraphs[0], 'p1') : { issues: [], stats: { factsHit: 0 }, contentPraise: '' };
      const liveR2 = draftReady ? runCheck(state.p2, cfg.paragraphs[1], 'p2') : { issues: [], stats: { factsHit: 0 }, contentPraise: '' };
      const allLiveIssues = liveR1.issues.concat(liveR2.issues);
      const nonsenseBlocked = Boolean(liveR1.nonsenseBlocked || liveR2.nonsenseBlocked);
      const nonsenseReason = liveR1.nonsenseReason || liveR2.nonsenseReason || '';
      const unresolvedCount = allLiveIssues.length;
      const pIssueCount = allLiveIssues.filter((i) => i.code === 'P').length;
      if (pIssueCount > 0 && state.checks.c_caps) state.checks.c_caps = false;
      const checkDone = isChecklistDone();
      const canPublish = draftReady && checkDone && unresolvedCount === 0 && !nonsenseBlocked;

      const stepsMeta = [
        { num: 1, label: '1. Plan Facts', done: planDone, enabled: true },
        { num: 2, label: '2. Draft', done: draftReady, enabled: planDone },
        { num: 3, label: '3. Revise & Edit', done: canPublish, enabled: draftReady },
        { num: 4, label: '4. Compare & Publish', done: state.published, enabled: canPublish }
      ];

      let bodyHtml = '';

      if (state.step === 1) {
        const remaining = facts.filter((f) => !state.placed[f.id]);
        const p1Facts = facts.filter((f) => state.placed[f.id] === 'p1');
        const p2Facts = facts.filter((f) => state.placed[f.id] === 'p2');
        bodyHtml = `
          <div class="ww-panel">
            <div class="ww-plan-task">Sort the 6 facts from Pupil's Book p. 46 into Paragraph 1 and Paragraph 2 before you write:</div>
            <div class="ww-fact-pool">
              ${remaining.length
                ? remaining.map((f) => `<button type="button" class="ww-fact-chip${state.selectedFactId === f.id ? ' is-selected' : ''}" data-fid="${esc(f.id)}">${esc(f.text)}</button>`).join('')
                : '<span class="ww-fb ok">✓ All 6 facts sorted! Your writing plan is ready.</span>'}
            </div>
            <div class="ww-grid-2">
              <div class="ww-plan-col" data-col="p1" role="button" tabindex="0" aria-label="Paragraph 1: Information">
                <h4><span>Paragraph 1: Information</span><span>${p1Facts.length} / 3</span></h4>
                ${p1Facts.map((f) => `<div class="ww-plan-item">✓ ${esc(f.text)}</div>`).join('') || '<span class="ww-plan-empty">Tap a fact above, then tap here for general facts, length & travel time.</span>'}
              </div>
              <div class="ww-plan-col" data-col="p2" role="button" tabindex="0" aria-label="Paragraph 2: How It Works">
                <h4><span>Paragraph 2: How It Works</span><span>${p2Facts.length} / 3</span></h4>
                ${p2Facts.map((f) => `<div class="ww-plan-item">✓ ${esc(f.text)}</div>`).join('') || '<span class="ww-plan-empty">Tap a fact above, then tap here for tunnels, trains & safety passages.</span>'}
              </div>
            </div>
            ${state.planFb ? `<div class="ww-fb ${state.planFbKind}">${esc(state.planFb)}</div>` : ''}
            <div class="ww-actions">
              <span class="ww-plan-empty">Planning separates <em>what to say</em> from <em>how to write it</em>.</span>
              <button type="button" class="ww-btn primary" id="wwToDraft" ${planDone ? '' : 'disabled'}>${planDone ? 'Go to Step 2: Draft →' : 'Sort all 6 facts to unlock Draft'}</button>
            </div>
          </div>
        `;
      } else if (state.step === 2) {
        const p1Cfg = cfg.paragraphs[0];
        const p2Cfg = cfg.paragraphs[1];
        bodyHtml = `
          <div class="ww-panel">
            <div class="ww-meta-row">
              <span style="font-size:13.5px;font-weight:700;color:#10254a;">Magazine Headline:</span>
              ${(cfg.headlines || []).map((h) => `<button type="button" class="ww-headline-chip${state.headline === h ? ' is-active' : ''}" data-hl="${esc(h)}">${esc(h)}</button>`).join('')}
              <input type="text" class="ww-input" id="wwAuthorInput" placeholder="Your first name (optional)" value="${esc(state.authorName)}" style="margin-left:auto;min-width:190px;" />
            </div>
            <div class="ww-grid-2">
              <div class="ww-draft-box">
                <h4>${esc(p1Cfg.title)}</h4>
                <div class="ww-starters">
                  ${(p1Cfg.starters || []).map((st) => `<button type="button" class="ww-starter-btn" data-target="p1" data-insert="${esc(st)}">+ ${esc(st)}</button>`).join('')}
                </div>
                <textarea class="ww-textarea" id="wwP1" placeholder="${esc(p1Cfg.placeholder)}">${esc(state.p1)}</textarea>
              </div>
              <div class="ww-draft-box">
                <h4>${esc(p2Cfg.title)}</h4>
                <div class="ww-starters">
                  ${(p2Cfg.starters || []).map((st) => `<button type="button" class="ww-starter-btn" data-target="p2" data-insert="${esc(st)}">+ ${esc(st)}</button>`).join('')}
                </div>
                <textarea class="ww-textarea" id="wwP2" placeholder="${esc(p2Cfg.placeholder)}">${esc(state.p2)}</textarea>
              </div>
            </div>
            <div class="ww-actions">
              <button type="button" class="ww-btn" id="wwBackPlan">← Back to Plan</button>
              <button type="button" class="ww-btn primary" id="wwToRevise" ${draftReady ? '' : 'disabled'}>Go to Step 3: Revise & Edit →</button>
            </div>
          </div>
        `;
      } else if (state.step === 3) {
        const r1 = runCheck(state.p1, cfg.paragraphs[0], 'p1');
        const r2 = runCheck(state.p2, cfg.paragraphs[1], 'p2');
        const ids1 = updateLadder('p1', r1.issues);
        const ids2 = updateLadder('p2', r2.issues);
        const allMap = {};
        r1.issues.forEach((iss, i) => { allMap[`p1_${i}`] = { para: 'p1', iss, lid: ids1[i] }; });
        r2.issues.forEach((iss, i) => { allMap[`p2_${i}`] = { para: 'p2', iss, lid: ids2[i] }; });
        if (state.activeIssueKey && !allMap[state.activeIssueKey]) state.activeIssueKey = null;
        const activeObj = state.activeIssueKey ? allMap[state.activeIssueKey] : null;
        const activeLad = activeObj ? (state.ladder[activeObj.lid] || { tries: 0, revealed: false }) : null;
        refreshHarperForCurrentDraft();
        const totalIssues = r1.issues.length + r2.issues.length;
        const combinedPraise = r1.stats.factsHit + r2.stats.factsHit >= 3
          ? `Great explanation! You included ${r1.stats.factsHit + r2.stats.factsHit} real Channel Tunnel facts for your classmates.`
          : (r1.contentPraise || 'Good start! Now polish your writing so it is clear and accurate.');

        bodyHtml = `
          <div class="ww-panel">
            ${nonsenseBlocked ? `<div class="ww-nonsense-gate"><span>🛑</span><div><strong>Not Real English Yet:</strong> ${esc(nonsenseReason)}</div></div>` : `<div class="ww-praise-bar"><span>🌟</span><div><strong>Content First:</strong> ${esc(combinedPraise)} ${totalIssues === 0 ? 'Your draft looks super clean!' : `Tap any highlighted badge below (${totalIssues} selective ${totalIssues === 1 ? 'tip' : 'tips'}) to polish it.`}</div></div>`}
            <div class="ww-legend">
              <span>Selective Codes:</span>
              <span class="ww-code-pill ww-code-P">P · Capitals &amp; Punctuation</span>
              <span class="ww-code-pill ww-code-SP">SP · Spelling (en-GB)</span>
              <span class="ww-code-pill ww-code-G">G · Grammar</span>
              <span style="margin-left:auto;font-size:11.5px;color:#475569;">${harperReady ? '⚡ Harper (en-GB) + Ajyal Rules' : (harperStatus === 'loading' ? '⏳ Loading Harper… (nspell meanwhile)' : '⚡ nspell (en-GB) + Ajyal Rules')}</span>
            </div>
            <div class="ww-grid-2">
              <div class="ww-draft-box">
                <h4>Paragraph 1 — Tap highlights, then edit below</h4>
                <div class="ww-annotated">${renderAnnotatedText(state.p1, r1.issues, 'p1', state.activeIssueKey)}</div>
                <textarea class="ww-textarea" id="wwRevP1" style="min-height:84px;">${esc(state.p1)}</textarea>
              </div>
              <div class="ww-draft-box">
                <h4>Paragraph 2 — Tap highlights, then edit below</h4>
                <div class="ww-annotated">${renderAnnotatedText(state.p2, r2.issues, 'p2', state.activeIssueKey)}</div>
                <textarea class="ww-textarea" id="wwRevP2" style="min-height:84px;">${esc(state.p2)}</textarea>
              </div>
            </div>
            ${activeObj ? `
              <div class="ww-hint-card">
                <div class="ww-hint-top">
                  <span><span class="ww-code-pill ww-code-${esc(activeObj.iss.code)}">${esc(activeObj.iss.code)}</span> ${activeLad.revealed ? esc(activeObj.iss.title) : esc(CODE_NAMES[activeObj.iss.code] || 'Check this')}</span>
                  <button type="button" class="ww-btn" id="wwCloseHint" style="padding:3px 9px;font-size:12px;" aria-label="Close">✕</button>
                </div>
                <div style="font-size:14px;color:#78350f;">💡 ${esc(clueFor(activeObj.iss))}</div>
                ${activeLad.revealed ? `
                  <div class="ww-sugg-row">
                    ${(activeObj.iss.suggestions || []).length ? `
                      <span style="font-size:12.5px;font-weight:700;color:#475569;">Answer:</span>
                      ${activeObj.iss.suggestions.map((sg) => `<button type="button" class="ww-sugg-btn" data-apply="${esc(sg)}">${esc(sg)}</button>`).join('')}
                    ` : `<span style="font-size:13px;color:#475569;">${esc(activeObj.iss.hint || '')}</span>`}
                    ${activeObj.iss.code === 'SP' && activeObj.iss.allowKeep ? `<button type="button" class="ww-btn" id="wwKeepWordBtn" style="padding:4px 10px;font-size:12.5px;margin-left:auto;">✓ Keep my word</button>` : ''}
                  </div>
                ` : `
                  <div class="ww-sugg-row">
                    <span style="font-size:12.5px;color:#475569;">${activeLad.tries >= LADDER_TRIES ? 'Still stuck? You can see the answer now.' : 'Fix it yourself in the box below. After two tries, you can see the answer.'}</span>
                    ${activeLad.tries >= LADDER_TRIES ? `<button type="button" class="ww-btn" id="wwRevealBtn" style="padding:4px 10px;font-size:12.5px;">👀 Show me the answer</button>` : ''}
                    ${activeObj.iss.code === 'SP' && activeObj.iss.allowKeep ? `<button type="button" class="ww-btn" id="wwKeepWordBtn" style="padding:4px 10px;font-size:12.5px;margin-left:auto;">✓ Keep my word</button>` : ''}
                  </div>
                `}
              </div>
            ` : ''}
            <div class="ww-check-list">
              <div style="font-size:13.5px;font-weight:800;color:#10254a;">Self-Check Before Publishing (tick all 3 to unlock the Reformulated Model):</div>
              ${checklist.map((c) => {
                const blocked = nonsenseBlocked || (c.id === 'c_caps' && pIssueCount > 0);
                return `
                  <label class="ww-check-item${blocked ? ' is-blocked' : ''}">
                    <input type="checkbox" data-chk="${esc(c.id)}" ${state.checks[c.id] && !blocked ? 'checked' : ''} ${blocked ? 'disabled' : ''} />
                    <span>${esc(c.label)}${blocked ? ' <em style="color:#b45309;">(fix P highlights first)</em>' : ''}</span>
                  </label>
                `;
              }).join('')}
            </div>
            ${unresolvedCount > 0 ? `<div class="ww-gate-nudge">🔍 Polish ${unresolvedCount} remaining ${unresolvedCount === 1 ? 'highlight' : 'highlights'} above before publishing your magazine feature.</div>` : ''}
            <div class="ww-actions">
              <button type="button" class="ww-btn" id="wwBackDraft">← Back to Draft</button>
              <button type="button" class="ww-btn primary" id="wwToPublish" ${canPublish ? '' : 'disabled'}>Publish & Compare with Model →</button>
            </div>
          </div>
        `;
      } else {
        const cmp = Engine && typeof Engine.analyzeVsModel === 'function'
          ? Engine.analyzeVsModel(state.p1, state.p2, cfg)
          : null;
        const metricsHtml = cmp ? `
          <div class="ww-metrics-grid">
            <div class="ww-metric-card">
              <span class="ww-metric-label">Word Count</span>
              <span class="ww-metric-val">${cmp.words} words</span>
              <span class="ww-metric-sub">Target: ${cmp.wordTargetMin}–${cmp.wordTargetMax} (Model: ${cmp.modelWords})</span>
            </div>
            <div class="ww-metric-card">
              <span class="ww-metric-label">Sentences</span>
              <span class="ww-metric-val">${cmp.totalSents} total</span>
              <span class="ww-metric-sub">P1: ${cmp.p1Sents} · P2: ${cmp.p2Sents} · Avg ${cmp.avgWordsPerSent} w/sent</span>
            </div>
            <div class="ww-metric-card">
              <span class="ww-metric-label">Complexity</span>
              <span class="ww-metric-val" style="font-size:15px;">${esc(cmp.complexityLevel)}</span>
              <span class="ww-metric-sub">${cmp.linkersFound.length} linkers · ${cmp.passiveCount} passive verb${cmp.passiveCount === 1 ? '' : 's'}</span>
            </div>
            <div class="ww-metric-card">
              <span class="ww-metric-label">Topic Coverage</span>
              <span class="ww-metric-val">${cmp.topicPct}%</span>
              <span class="ww-metric-sub">${cmp.topicHits.filter((x) => x.hit).length} / ${cmp.topicHits.length} PB p. 46 facts</span>
            </div>
            <div class="ww-metric-card">
              <span class="ww-metric-label">English Validity</span>
              <span class="ww-metric-val">${cmp.realEnglishPct}%</span>
              <span class="ww-metric-sub">0 unresolved P / SP / G flags</span>
            </div>
          </div>
          <div class="ww-topic-chips">
            ${cmp.topicHits.map((t) => `<span class="ww-topic-chip ${t.hit ? 'is-hit' : 'is-miss'}">${t.hit ? '✓' : '+'} ${esc(t.label)}</span>`).join('')}
          </div>
        ` : '';

        bodyHtml = `
          <div class="ww-panel">
            <div class="ww-praise-bar">
              <span>📰</span>
              <div><strong>Published!</strong> ${esc(state.submitStatus || 'Saved in SCORM 1.2 for teacher review ✓')} Compare your writing metrics and phrasing against the reformulated model.</div>
            </div>
            ${metricsHtml}
            <div class="ww-grid-2">
              <div class="ww-mag-card" id="wwPrintableCard">
                <div class="ww-mag-kicker">Ajyal Grade 5 Science &amp; Travel Magazine</div>
                <h3 class="ww-mag-title">${esc(state.headline)}</h3>
                <div class="ww-mag-by">Written by ${esc(state.authorName || 'Grade 5 Author')}</div>
                <p class="ww-mag-p">${esc(state.p1)}</p>
                <p class="ww-mag-p">${esc(state.p2)}</p>
              </div>
              <div class="ww-model-card">
                <div class="ww-mag-kicker" style="color:#047857;">Reformulated Model (Compare &amp; Notice)</div>
                <h3 class="ww-mag-title" style="color:#064e3b;">${esc(cfg.modelTitle || 'The Channel Tunnel')}</h3>
                <div class="ww-mag-by" style="color:#065f46;">Notice the capitals, passive verbs, and clear 2-paragraph split</div>
                <p class="ww-mag-p">${esc(cfg.modelP1)}</p>
                <p class="ww-mag-p">${esc(cfg.modelP2)}</p>
              </div>
            </div>
            <div class="ww-actions">
              <button type="button" class="ww-btn" id="wwBackRevise">← Edit My Draft Again</button>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="ww-btn" id="wwCopyBtn">📋 Copy My Writing</button>
                <button type="button" class="ww-btn primary" id="wwPrintBtn">🖨️ Print Fact Card</button>
              </div>
            </div>
          </div>
        `;
      }

      container.innerHTML = `
        <div class="ww-shell">
          <div class="ww-stepper">
            ${stepsMeta.map((s) => `
              <button type="button" class="ww-step-btn${state.step === s.num ? ' is-active' : (s.done ? ' is-done' : '')}" data-step="${s.num}" ${s.enabled ? '' : 'disabled'}>
                <span class="ww-badge-num">${s.done && state.step !== s.num ? '✓' : s.num}</span>
                <span>${esc(s.label)}</span>
              </button>
            `).join('')}
          </div>
          ${bodyHtml}
        </div>
      `;

      // Bind stepper
      container.querySelectorAll('.ww-step-btn').forEach((b) => {
        b.onclick = () => {
          const target = Number(b.dataset.step);
          if (target === 4 && !state.published) {
            state.published = true;
            saveToScormAndWebhook();
          }
          state.step = target;
          render();
        };
      });

      if (state.step === 1) {
        container.querySelectorAll('.ww-fact-chip').forEach((b) => {
          b.onclick = () => {
            state.selectedFactId = b.dataset.fid;
            state.planFb = null;
            render();
          };
        });
        container.querySelectorAll('.ww-plan-col').forEach((col) => {
          col.onkeydown = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); col.click(); } };
          col.onclick = () => {
            if (!state.selectedFactId) {
              state.planFb = 'Tap a fact chip at the top first, then tap Paragraph 1 or Paragraph 2.';
              state.planFbKind = 'hint';
              render();
              return;
            }
            const f = facts.find((x) => x.id === state.selectedFactId);
            if (!f) return;
            if (f.target === col.dataset.col) {
              state.placed[f.id] = col.dataset.col;
              state.selectedFactId = null;
              state.planFb = f.okMsg || 'Spot on! That fact belongs in this paragraph.';
              state.planFbKind = 'ok';
            } else {
              state.planFb = f.hint || 'Think: is this a general fact (Paragraph 1) or how the tunnel works (Paragraph 2)?';
              state.planFbKind = 'hint';
            }
            render();
          };
        });
        const btnDraft = container.querySelector('#wwToDraft');
        if (btnDraft) btnDraft.onclick = () => { state.step = 2; render(); };
      } else if (state.step === 2) {
        container.querySelectorAll('.ww-headline-chip').forEach((b) => {
          b.onclick = () => { state.headline = b.dataset.hl; render(); };
        });
        const aIn = container.querySelector('#wwAuthorInput');
        if (aIn) aIn.oninput = () => { state.authorName = aIn.value; };
        const p1El = container.querySelector('#wwP1');
        const p2El = container.querySelector('#wwP2');
        const syncReadyBtn = () => {
          const btn = container.querySelector('#wwToRevise');
          if (btn) btn.disabled = !isDraftReady();
        };
        if (p1El) p1El.oninput = () => { state.p1 = p1El.value; syncReadyBtn(); };
        if (p2El) p2El.oninput = () => { state.p2 = p2El.value; syncReadyBtn(); };
        container.querySelectorAll('.ww-starter-btn').forEach((b) => {
          b.onclick = () => {
            const key = b.dataset.target;
            const ins = b.dataset.insert;
            state[key] = state[key].trim() ? state[key].trimEnd() + ' ' + ins : ins;
            render();
          };
        });
        const backP = container.querySelector('#wwBackPlan');
        if (backP) backP.onclick = () => { state.step = 1; render(); };
        const toRev = container.querySelector('#wwToRevise');
        if (toRev) toRev.onclick = () => { state.step = 3; state.activeIssueKey = null; render(); };
      } else if (state.step === 3) {
        const r1 = runCheck(state.p1, cfg.paragraphs[0], 'p1');
        const r2 = runCheck(state.p2, cfg.paragraphs[1], 'p2');
        const allMap = {};
        r1.issues.forEach((iss, i) => { allMap[`p1_${i}`] = { para: 'p1', iss }; });
        r2.issues.forEach((iss, i) => { allMap[`p2_${i}`] = { para: 'p2', iss }; });

        const ids1h = ladderIds('p1', r1.issues);
        const ids2h = ladderIds('p2', r2.issues);
        r1.issues.forEach((iss, i) => { if (allMap[`p1_${i}`]) allMap[`p1_${i}`].lid = ids1h[i]; });
        r2.issues.forEach((iss, i) => { if (allMap[`p2_${i}`]) allMap[`p2_${i}`].lid = ids2h[i]; });
        container.querySelectorAll('.ww-mark').forEach((m) => {
          m.onclick = () => {
            state.activeIssueKey = m.dataset.ikey;
            const act = allMap[m.dataset.ikey];
            if (act && state.support.hintsOpened.indexOf(act.lid) === -1) state.support.hintsOpened.push(act.lid);
            render();
          };
        });
        const revealBtn = container.querySelector('#wwRevealBtn');
        if (revealBtn) revealBtn.onclick = () => {
          const act = allMap[state.activeIssueKey];
          if (!act) return;
          const lad = state.ladder[act.lid];
          if (!lad || lad.tries < LADDER_TRIES) return;
          lad.revealed = true;
          const rec = { para: act.para, code: act.iss.code, title: act.iss.title || '', word: act.iss.word || '', source: act.iss.source || 'ajyal', at: new Date().toISOString() };
          state.support.answersRevealed.push(rec);
          if (typeof callbacks.onSupport === 'function') { try { callbacks.onSupport({ level: 'answer_revealed', ...rec }); } catch (e) {} }
          render();
        };
        const closeH = container.querySelector('#wwCloseHint');
        if (closeH) closeH.onclick = () => { state.activeIssueKey = null; render(); };
        container.querySelectorAll('.ww-sugg-btn').forEach((b) => {
          b.onclick = () => {
            const act = allMap[state.activeIssueKey];
            if (act) applySuggestion(act.para, act.iss, b.dataset.apply);
          };
        });
        const keepBtn = container.querySelector('#wwKeepWordBtn');
        if (keepBtn) {
          keepBtn.onclick = () => {
            const act = allMap[state.activeIssueKey];
            if (act && act.iss && act.iss.word) {
              if (!state.dismissedWords) state.dismissedWords = [];
              state.dismissedWords.push(act.iss.word);
              state.activeIssueKey = null;
              render();
            }
          };
        }
        let debounceTimer = null;
        const bindRevInput = (id, key) => {
          const el = container.querySelector(id);
          if (!el) return;
          el.oninput = () => {
            state[key] = el.value;
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
              const selStart = el.selectionStart;
              render();
              const again = container.querySelector(id);
              if (again) { again.focus(); try { again.setSelectionRange(selStart, selStart); } catch (e) {} }
            }, 420);
          };
        };
        bindRevInput('#wwRevP1', 'p1');
        bindRevInput('#wwRevP2', 'p2');

        container.querySelectorAll('input[data-chk]').forEach((ch) => {
          ch.onchange = () => { state.checks[ch.dataset.chk] = ch.checked; render(); };
        });
        const backD = container.querySelector('#wwBackDraft');
        if (backD) backD.onclick = () => { state.step = 2; render(); };
        const toPub = container.querySelector('#wwToPublish');
        if (toPub) toPub.onclick = () => {
          state.published = true;
          saveToScormAndWebhook();
          state.step = 4;
          render();
        };
      } else {
        const backR = container.querySelector('#wwBackRevise');
        if (backR) backR.onclick = () => { state.step = 3; render(); };
        const copyB = container.querySelector('#wwCopyBtn');
        if (copyB) copyB.onclick = () => {
          const full = `${state.headline}\nBy ${state.authorName || 'Grade 5 Author'}\n\n${state.p1}\n\n${state.p2}`;
          if (navigator.clipboard) navigator.clipboard.writeText(full).then(() => { copyB.textContent = '✓ Copied!'; });
        };
        const printB = container.querySelector('#wwPrintBtn');
        if (printB) printB.onclick = () => { window.print(); };
      }
    }

    render();
    return {
      loadDemoDraft(p1Text, p2Text) {
        facts.forEach((f) => { state.placed[f.id] = f.target; });
        state.p1 = p1Text;
        state.p2 = p2Text;
        state.step = 3;
        state.activeIssueKey = null;
        render();
      },
      getState() { return { ...state }; }
    };
  }

  global.WritingWorkshop = { version: '1.3.0', mount };
})(window);
