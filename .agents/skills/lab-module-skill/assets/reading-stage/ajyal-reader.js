(function (global) {
  'use strict';

  const sharedAudio = new Audio();
  let rafId = null;
  let playToken = 0;
  let audioCtx = null;
  let activeSource = null;
  const bufferCache = new Map();
  const pendingBuffers = new Map();

  function getAudioContext() {
    if (audioCtx) return audioCtx;
    const Ctor = global.AudioContext || global.webkitAudioContext;
    if (!Ctor) return null;
    try { audioCtx = new Ctor(); } catch (e) { return null; }
    return audioCtx;
  }

  function ensureAudioBuffer(src) {
    if (!src || (!src.startsWith('data:') && global.location && global.location.protocol === 'file:')) {
      return Promise.resolve(null);
    }
    if (bufferCache.has(src)) return Promise.resolve(bufferCache.get(src));
    if (pendingBuffers.has(src)) return pendingBuffers.get(src);
    const ctx = getAudioContext();
    if (!ctx || typeof global.fetch !== 'function') return Promise.resolve(null);
    const p = global.fetch(src)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((ab) => (ab ? ctx.decodeAudioData(ab) : null))
      .then((buf) => {
        if (buf) bufferCache.set(src, buf);
        pendingBuffers.delete(src);
        return buf || null;
      })
      .catch(() => {
        pendingBuffers.delete(src);
        return null;
      });
    pendingBuffers.set(src, p);
    return p;
  }

  function stopAudio() {
    playToken += 1;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (activeSource) {
      try { activeSource.onended = null; activeSource.stop(); } catch (e) {}
      try { activeSource.disconnect(); } catch (e) {}
      activeSource = null;
    }
    try {
      sharedAudio.onloadedmetadata = null;
      sharedAudio.onended = null;
      sharedAudio.onplay = null;
      sharedAudio.pause();
    } catch (e) {}
  }

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function mount(container, cfg, opts) {
    const callbacks = opts || {};
    const state = callbacks.state || {
      secIdx: 0, taskIdx: 0, largeText: false, rulerOn: false, focusedSentId: null,
      solved: {}, wrongOpts: {}, wrongSentId: null, fb: null, fbKind: null,
      activeEvidenceId: null, audioPlaying: false, splitPct: 59
    };

    function countSectionWords(sec) {
      let n = 0;
      const sents = sec.sentences || [];
      for (let i = 0; i < sents.length; i++) {
        const toks = String(sents[i].text || '').split(/(\s+)/);
        for (let j = 0; j < toks.length; j++) {
          if (toks[j] && !/^\s+$/.test(toks[j])) n += 1;
        }
      }
      return n;
    }

    function getRealWordTimings(sec) {
      const wt = sec.wordTimings || (sec.audioId && global.AUDIO_WORDS && global.AUDIO_WORDS[sec.audioId]) || null;
      if (!Array.isArray(wt) || wt.length === 0) return null;
      if (wt.length !== countSectionWords(sec)) return null;
      return wt;
    }

    function normalizeWordKey(tok) {
      return String(tok || '').replace(/^[^a-zA-Z0-9\u00C0-\u024F]+|[^a-zA-Z0-9\u00C0-\u024F]+$/g, '').toLowerCase();
    }

    function getWordBank() {
      const wb = cfg.wordBank || global.AJYAL_WORDBANK || null;
      if (!wb || !wb.src || !wb.words || typeof wb.words !== 'object') return null;
      return wb;
    }

    function wordStart(wt) { return typeof wt.s === 'number' ? wt.s : wt.start; }
    function wordEnd(wt) { return typeof wt.e === 'number' ? wt.e : wt.end; }

    function getSentenceBounds(sec, sIdx, wordTimings) {
      const s = sec.sentences && sec.sentences[sIdx];
      if (!s) return null;
      if (wordTimings && sec.sentences) {
        let offset = 0;
        for (let i = 0; i < sIdx; i++) {
          const toks = String(sec.sentences[i].text || '').split(/(\s+)/);
          for (let j = 0; j < toks.length; j++) if (toks[j] && !/^\s+$/.test(toks[j])) offset += 1;
        }
        let count = 0;
        const toks = String(s.text || '').split(/(\s+)/);
        for (let j = 0; j < toks.length; j++) if (toks[j] && !/^\s+$/.test(toks[j])) count += 1;
        const first = wordTimings[offset];
        const last = count > 0 ? wordTimings[offset + count - 1] : null;
        if (first && last) {
          const fs = wordStart(first);
          const le = wordEnd(last);
          if (typeof fs === 'number' && typeof le === 'number') return { start: fs, end: le };
        }
      }
      if (typeof s.start === 'number' && typeof s.end === 'number') {
        return { start: s.start, end: s.end };
      }
      return null;
    }

    function findActiveWordIndex(wordTimings, t) {
      const pt = t + 0.02;
      let hit = -1;
      for (let i = 0; i < wordTimings.length; i++) {
        const ws = wordStart(wordTimings[i]);
        const we = wordEnd(wordTimings[i]);
        if (pt >= ws && pt <= we) hit = i;
        else if (i + 1 < wordTimings.length) {
          const nws = wordStart(wordTimings[i + 1]);
          if (pt > we && pt < nws && (nws - we) <= 0.14) hit = i;
        }
      }
      return hit;
    }

    function renderSentenceWords(text, globalWordOffset) {
      const glossaryKeys = Object.keys(cfg.glossary || {});
      const tokens = text.split(/(\s+)/);
      let wIdx = globalWordOffset;
      const html = tokens.map((tok) => {
        if (/^\s+$/.test(tok)) return tok;
        const clean = tok.replace(/[^a-zA-Z]/g, '').toLowerCase();
        const matchKw = glossaryKeys.find((k) => clean === k || clean === k + 's' || clean === k + 'es' || clean === k + 'ed');
        const idx = wIdx++;
        if (matchKw) {
          const gEntry = (cfg.glossary || {})[matchKw];
          const kwCls = (gEntry && gEntry.tier === 'blocker') ? 'ar-kw-blocker' : 'ar-kw';
          return `<span class="ar-w ${kwCls}" data-wi="${idx}" data-kw="${matchKw}" tabindex="0" role="button">${esc(tok)}</span>`;
        }
        return `<span class="ar-w" data-wi="${idx}">${esc(tok)}</span>`;
      }).join('');
      return { html, nextOffset: wIdx };
    }

    function isSectionComplete(sec) { return (sec.tasks || []).every((t) => Boolean(state.solved[t.id])); }
    function isAllComplete() { return (cfg.sections || []).every((s) => isSectionComplete(s)); }

    function clearAudioHighlights() {
      container.querySelectorAll('.ar-sent.is-audio-active').forEach((el) => el.classList.remove('is-audio-active'));
      container.querySelectorAll('.ar-w.is-spoken').forEach((el) => el.classList.remove('is-spoken'));
    }

    function playBufferSlice(buf, startSec, endSec, tok, onTick, onDone) {
      const ctx = getAudioContext();
      if (!ctx || tok !== playToken) return false;
      if (ctx.state === 'suspended') {
        try { ctx.resume(); } catch (e) {}
        if (ctx.state === 'suspended') return false;
      }
      const offset = Math.max(0, Math.min(buf.duration - 0.02, startSec || 0));
      const rawEnd = typeof endSec === 'number' ? Math.min(buf.duration, endSec) : buf.duration;
      const dur = Math.max(0.03, rawEnd - offset);
      const srcNode = ctx.createBufferSource();
      const gain = ctx.createGain();
      srcNode.buffer = buf;
      const now = ctx.currentTime;
      const fadeIn = Math.min(0.006, dur * 0.15);
      const fadeOut = Math.min(0.01, dur * 0.25);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(1.0, now + fadeIn);
      gain.gain.setValueAtTime(1.0, Math.max(now + fadeIn, now + dur - fadeOut));
      gain.gain.linearRampToValueAtTime(0.001, now + dur);
      srcNode.connect(gain);
      gain.connect(ctx.destination);
      activeSource = srcNode;
      srcNode.onended = () => {
        if (activeSource === srcNode) activeSource = null;
        if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
        try { srcNode.disconnect(); gain.disconnect(); } catch (e) {}
        if (tok === playToken && onDone) onDone();
      };
      srcNode.start(now, offset, dur);
      if (typeof onTick === 'function') {
        onTick(offset);
        const step = () => {
          if (tok !== playToken || activeSource !== srcNode) return;
          const pos = offset + Math.max(0, ctx.currentTime - now);
          if (pos >= rawEnd) return;
          onTick(pos);
          rafId = requestAnimationFrame(step);
        };
        rafId = requestAnimationFrame(step);
      }
      return true;
    }

    function playHtmlAudioSlice(src, startSec, endSec, tok, onTick, onDone) {
      const begin = () => {
        if (tok !== playToken) return;
        try { sharedAudio.currentTime = Math.max(0, startSec || 0); } catch (e) {}
        sharedAudio.play().then(() => {
          if (tok !== playToken) return;
          if (onTick) onTick(sharedAudio.currentTime || startSec || 0);
          function step() {
            if (tok !== playToken || sharedAudio.paused || sharedAudio.ended) return;
            const t = sharedAudio.currentTime;
            if (typeof endSec === 'number' && t >= endSec) {
              stopAudio();
              if (onDone) onDone();
              return;
            }
            if (onTick) onTick(t);
            rafId = requestAnimationFrame(step);
          }
          rafId = requestAnimationFrame(step);
        }).catch(() => {
          if (tok === playToken && onDone) onDone();
        });
      };

      sharedAudio.onended = () => {
        if (tok === playToken) {
          stopAudio();
          if (onDone) onDone();
        }
      };

      if (sharedAudio.dataset.srcKey === src) {
        if (sharedAudio.readyState >= 1) begin();
        else sharedAudio.onloadedmetadata = begin;
      } else {
        sharedAudio.dataset.srcKey = src;
        sharedAudio.src = src;
        sharedAudio.onloadedmetadata = begin;
        sharedAudio.load();
      }
    }

    function playSlice(src, startSec, endSec, onTick, onDone) {
      stopAudio();
      const tok = playToken;
      const isFileProto = Boolean(global.location && global.location.protocol === 'file:');
      const ctx = !isFileProto ? getAudioContext() : null;
      if (ctx) {
        if (ctx.state === 'suspended') {
          try { ctx.resume(); } catch (e) {}
        }
        ensureAudioBuffer(src);
        if (bufferCache.has(src) && ctx.state === 'running') {
          if (playBufferSlice(bufferCache.get(src), startSec, endSec, tok, onTick, onDone)) return;
        }
      }
      playHtmlAudioSlice(src, startSec, endSec, tok, onTick, onDone);
    }

    function startFullPassagePlayback(sec, startAtSec) {
      if (!sec.audio) return;
      clearAudioHighlights();
      state.audioPlaying = true;
      const lb = container.querySelector('#arBtnListen');
      if (lb) lb.textContent = '⏹ Stop';

      const sentEls = Array.from(container.querySelectorAll('.ar-sent'));
      const wordEls = Array.from(container.querySelectorAll('.ar-w'));
      const wordTimings = getRealWordTimings(sec);
      const sentBounds = sec.sentences.map((_, i) => getSentenceBounds(sec, i, wordTimings));
      let lastSentIdx = -1, lastWordIdx = -1;

      playSlice(sec.audio, startAtSec || 0, null, (t) => {
        let sIdx = -1;
        for (let i = 0; i < sentBounds.length; i++) {
          const b = sentBounds[i];
          if (b && t + 0.02 >= b.start && t <= b.end + 0.05) {
            sIdx = i;
          }
        }
        if (sIdx !== lastSentIdx) {
          if (lastSentIdx >= 0 && sentEls[lastSentIdx]) sentEls[lastSentIdx].classList.remove('is-audio-active');
          if (sIdx >= 0 && sentEls[sIdx]) sentEls[sIdx].classList.add('is-audio-active');
          lastSentIdx = sIdx;
        }
        if (wordTimings) {
          const wIdx = findActiveWordIndex(wordTimings, t);
          if (wIdx !== lastWordIdx) {
            if (lastWordIdx >= 0 && wordEls[lastWordIdx]) wordEls[lastWordIdx].classList.remove('is-spoken');
            if (wIdx >= 0 && wordEls[wIdx]) wordEls[wIdx].classList.add('is-spoken');
            lastWordIdx = wIdx;
          }
        }
      }, () => {
        state.audioPlaying = false;
        clearAudioHighlights();
        const btn = container.querySelector('#arBtnListen');
        if (btn) btn.textContent = '🔊 Listen';
      });
    }

    function playSingleSentence(sec, sIdx, sentEl) {
      const wordTimings = getRealWordTimings(sec);
      const bounds = getSentenceBounds(sec, sIdx, wordTimings);
      if (!sec.audio || !bounds) return;
      clearAudioHighlights();
      state.audioPlaying = false;
      const lb = container.querySelector('#arBtnListen');
      if (lb) lb.textContent = '🔊 Listen';
      if (sentEl) sentEl.classList.add('is-audio-active');
      playSlice(sec.audio, Math.max(0, bounds.start - 0.015), bounds.end + 0.04, null, () => {
        if (sentEl) sentEl.classList.remove('is-audio-active');
      });
    }

    function playSingleWord(sec, wIdx, wordEl) {
      const wb = getWordBank();
      const key = wordEl ? normalizeWordKey(wordEl.textContent) : '';
      const wbSpan = wb && key && Array.isArray(wb.words[key]) ? wb.words[key] : null;

      if (wbSpan && wbSpan.length >= 2) {
        clearAudioHighlights();
        state.audioPlaying = false;
        const lb = container.querySelector('#arBtnListen');
        if (lb) lb.textContent = '🔊 Listen';
        if (wordEl) wordEl.classList.add('is-spoken');
        playSlice(wb.src, Math.max(0, wbSpan[0] - 0.008), wbSpan[1] + 0.015, null, () => {
          if (wordEl) wordEl.classList.remove('is-spoken');
        });
        return;
      }

      const wordTimings = getRealWordTimings(sec);
      if (!sec.audio || !wordTimings || !wordTimings[wIdx]) return;
      const wt = wordTimings[wIdx];
      const ws = wordStart(wt);
      const we = wordEnd(wt);
      if (typeof ws !== 'number' || typeof we !== 'number') return;
      const nextWt = wordTimings[wIdx + 1];
      const nextWs = nextWt ? wordStart(nextWt) : null;
      const sliceStart = Math.max(0, ws - 0.012);
      const sliceEnd = typeof nextWs === 'number'
        ? Math.min(we + 0.025, Math.max(we, (we + nextWs) * 0.5))
        : we + 0.03;
      clearAudioHighlights();
      state.audioPlaying = false;
      const lb = container.querySelector('#arBtnListen');
      if (lb) lb.textContent = '🔊 Listen';
      if (wordEl) wordEl.classList.add('is-spoken');
      playSlice(sec.audio, sliceStart, sliceEnd, null, () => {
        if (wordEl) wordEl.classList.remove('is-spoken');
      });
    }

    function render() {
      const sec = cfg.sections[state.secIdx];
      const task = sec.tasks[state.taskIdx];
      const secDone = isSectionComplete(sec);
      const taskDone = Boolean(state.solved[task.id]);
      const isHuntMode = task.kind === 'tap_evidence' && !taskDone;
      const showFocusBtn = cfg.showFocus !== false;
      const wb = getWordBank();
      const hasWordBank = Boolean(wb && Object.keys(wb.words).length > 0);
      const hasWordAlign = Boolean(getRealWordTimings(sec));
      const canTapWord = hasWordBank || hasWordAlign;
      if (secDone && sec.audio) ensureAudioBuffer(sec.audio);
      if (secDone && hasWordBank) ensureAudioBuffer(wb.src);

      const tabsHtml = cfg.sections.map((s, i) => `
        <button type="button" class="ar-tab${i === state.secIdx ? ' is-active' : ''}${isSectionComplete(s) ? ' is-done' : ''}" data-sec="${i}">
          ${isSectionComplete(s) ? '✓ ' : ''}${esc(s.tabLabel)}
        </button>
      `).join('');

      let wordOffset = 0;
      const sentsHtml = sec.sentences.map((s, si) => {
        const isEv = state.activeEvidenceId === s.id;
        const isFoc = state.rulerOn && state.focusedSentId === s.id;
        const isWr = state.wrongSentId === s.id;
        const rendered = renderSentenceWords(s.text, wordOffset);
        wordOffset = rendered.nextOffset;
        const br = s.paraBreakBefore ? '<span class="ar-para-break" aria-hidden="true"></span>' : '';
        return `${br}<span class="ar-sent${isEv ? ' is-evidence' : ''}${isFoc ? ' is-focused' : ''}${isWr ? ' is-wrong-ev' : ''}" data-sid="${esc(s.id)}" data-sidx="${si}">${rendered.html}</span>`;
      }).join('');

      const pipsHtml = sec.tasks.map((t, i) => `
        <span class="ar-pip${state.solved[t.id] ? ' is-done' : (i === state.taskIdx ? ' is-cur' : '')}"></span>
      `).join('');

      let bodyHtml = '';
      if (task.kind === 'mcq') {
        const wrongs = state.wrongOpts[task.id] || [];
        const ordered = typeof callbacks.orderOptions === 'function'
          ? callbacks.orderOptions(task.id, task.options, task)
          : task.options;
        bodyHtml = `<div class="ar-opts">${ordered.map((opt) => {
          let cls = 'ar-opt';
          if (taskDone && opt.isCorrect) cls += ' is-correct';
          else if (wrongs.includes(opt.text)) cls += ' is-wrong';
          return `<button type="button" class="${cls}" data-opt="${esc(opt.text)}" ${taskDone ? 'disabled' : ''}>${esc(opt.text)}</button>`;
        }).join('')}</div>`;
      } else {
        bodyHtml = taskDone
          ? `<div class="ar-fb is-ok">✓ Evidence spotlighted in green on the left!</div>`
          : `<div class="ar-hunt-card">👆 Tap the proving sentence directly on the page to the left.</div>`;
      }

      const isLastTaskInSec = state.taskIdx >= sec.tasks.length - 1;
      const isLastSec = state.secIdx >= cfg.sections.length - 1;
      const nextLabel = !isLastTaskInSec ? 'Next Question →' : (!isLastSec ? 'Next Part →' : 'All Parts Done ✓');
      const tipText = !secDone
        ? 'Read silently first — audio unlocks after both checks.'
        : (canTapWord ? '🔊 Audio unlocked: tap any word to hear it, or tap Listen!' : '🔊 Audio unlocked: tap any sentence to hear it, or tap Listen!');

      container.innerHTML = `
        <div class="ar-wrap">
          <div class="ar-topbar">
            <div class="ar-brand">${cfg.pbRef ? `<span class="ar-pb-badge">📖 ${esc(cfg.pbRef)}</span>` : ''}</div>
            <div class="ar-tabs">${tabsHtml}</div>
          </div>
          <div class="ar-grid" id="arGrid" style="--ar-left:${state.splitPct}%;">
            <div class="ar-paper${state.largeText ? ' is-lg' : ''}${state.rulerOn ? ' is-ruler' : ''}${isHuntMode ? ' is-hunt' : ''}${secDone ? (canTapWord ? ' is-audio-ready' : ' is-sent-ready') : ''}" id="arPaper">
              <div class="ar-tools">
                <h3 class="ar-sec-heading">${esc(sec.heading)}</h3>
                <div class="ar-controls">
                  <button type="button" class="ar-ctrl-btn${state.largeText ? ' is-on' : ''}" id="arBtnSize" title="Toggle larger text">Aa</button>
                  ${showFocusBtn ? `<button type="button" class="ar-ctrl-btn${state.rulerOn ? ' is-on' : ''}" id="arBtnRuler" title="Focus one sentence at a time">Focus</button>` : ''}
                  <button type="button" class="ar-ctrl-btn${secDone ? ' is-unlocked' : ''}" id="arBtnListen" ${secDone ? '' : 'disabled'} title="${secDone ? 'Listen along with Sulafat' : 'Finish the questions silently first'}">
                    ${secDone ? (state.audioPlaying ? '⏹ Stop' : '🔊 Listen') : '🔒 Read First'}
                  </button>
                </div>
              </div>
              ${sec.image ? `<div class="ar-banner"><img src="${esc(sec.image)}" alt="${esc(sec.heading)}" /></div>` : ''}
              <div class="ar-passage">${sentsHtml}</div>
              <div class="ar-popover" id="arPopover">
                <div class="ar-pop-top"><span class="ar-pop-word" id="arPopWord"></span><button type="button" class="ar-pop-close" id="arPopClose">✕</button></div>
                <img class="ar-pop-img" id="arPopImg" alt="" />
                <div class="ar-pop-foot"><span class="ar-pop-gloss" id="arPopGloss"></span><button type="button" class="ar-pop-btn" id="arPopHear">🔊 Hear</button></div>
              </div>
            </div>
            <div class="ar-splitter" id="arSplitter" role="separator" aria-orientation="vertical" aria-label="Drag to resize reading and question panels" tabindex="0" title="Drag to resize (double-click to reset)"></div>
            <div class="ar-task-panel">
              <div style="display:flex;flex-direction:column;gap:12px;">
                <div class="ar-task-head"><span class="ar-stage-pill">${esc(task.stageTag)}</span><div class="ar-pips">${pipsHtml}</div></div>
                <p class="ar-q-text">${esc(task.prompt)}</p>
                ${bodyHtml}
                ${state.fb ? `<div class="ar-fb ${state.fbKind === 'ok' ? 'is-ok' : 'is-hint'}">${state.fbKind === 'ok' ? '✓ ' : '💡 '}${esc(state.fb)}</div>` : ''}
              </div>
              <div class="ar-task-foot">
                <span class="ar-tip">${esc(tipText)}</span>
                <button type="button" class="ar-next-btn" id="arBtnNext" ${taskDone && !(isLastTaskInSec && isLastSec) ? '' : 'disabled'}>${nextLabel}</button>
              </div>
            </div>
          </div>
        </div>
      `;

      const grid = container.querySelector('#arGrid');
      const splitter = container.querySelector('#arSplitter');
      if (grid && splitter) {
        let dragging = false;
        const applyPct = (pct) => {
          state.splitPct = Math.max(38, Math.min(72, Math.round(pct * 10) / 10));
          grid.style.setProperty('--ar-left', state.splitPct + '%');
        };
        splitter.onpointerdown = (ev) => { dragging = true; splitter.setPointerCapture(ev.pointerId); splitter.classList.add('is-dragging'); document.body.classList.add('ar-resizing'); };
        splitter.onpointermove = (ev) => { if (!dragging) return; const r = grid.getBoundingClientRect(); applyPct(((ev.clientX - r.left) / r.width) * 100); };
        const endDrag = () => { if (!dragging) return; dragging = false; splitter.classList.remove('is-dragging'); document.body.classList.remove('ar-resizing'); };
        splitter.onpointerup = endDrag; splitter.onpointercancel = endDrag;
        splitter.ondblclick = () => applyPct(59);
        splitter.onkeydown = (ev) => {
          if (ev.key === 'ArrowLeft') { ev.preventDefault(); applyPct(state.splitPct - 3); }
          else if (ev.key === 'ArrowRight') { ev.preventDefault(); applyPct(state.splitPct + 3); }
        };
      }

      container.querySelectorAll('.ar-tab').forEach((btn) => {
        btn.onclick = () => {
          stopAudio(); state.audioPlaying = false; state.secIdx = Number(btn.dataset.sec); state.taskIdx = 0;
          state.fb = null; state.wrongSentId = null;
          const firstT = cfg.sections[state.secIdx].tasks[0];
          state.activeEvidenceId = state.solved[firstT.id] ? firstT.evidenceId : null;
          render();
        };
      });

      const btnSize = container.querySelector('#arBtnSize'); if (btnSize) btnSize.onclick = () => { state.largeText = !state.largeText; render(); };
      const btnRuler = container.querySelector('#arBtnRuler'); if (btnRuler) btnRuler.onclick = () => { state.rulerOn = !state.rulerOn; render(); };

      const btnListen = container.querySelector('#arBtnListen');
      if (btnListen) {
        btnListen.onclick = () => {
          if (!secDone) return;
          if (state.audioPlaying) {
            stopAudio(); state.audioPlaying = false; clearAudioHighlights();
            btnListen.textContent = '🔊 Listen';
            return;
          }
          startFullPassagePlayback(sec, 0);
        };
      }

      const pop = container.querySelector('#arPopover'), paper = container.querySelector('#arPaper'), popClose = container.querySelector('#arPopClose');
      if (popClose && pop) popClose.onclick = () => pop.classList.remove('is-open');
      container.querySelectorAll('.ar-kw, .ar-kw-blocker').forEach((kwEl) => {
        // a glossed word is a control: Tab reaches it, Enter or Space opens it (PEDAGOGY A4.15)
        kwEl.onkeydown = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); kwEl.click(); } };
        kwEl.onclick = (ev) => {
          ev.stopPropagation();
          const g = (cfg.glossary || {})[kwEl.dataset.kw]; if (!g || !pop || !paper) return;
          container.querySelector('#arPopWord').textContent = g.word;
          container.querySelector('#arPopImg').src = g.image;
          container.querySelector('#arPopGloss').textContent = g.gloss;
          const pr = paper.getBoundingClientRect(), kr = kwEl.getBoundingClientRect();
          pop.style.left = Math.max(12, Math.min(pr.width - 270, kr.left - pr.left - 20)) + 'px';
          pop.style.top = Math.max(48, kr.top - pr.top - 165) + 'px';
          pop.classList.toggle('is-blocker', g.tier === 'blocker');
          pop.classList.add('is-open');
          const playG = () => {
            if (typeof g.start === 'number' && typeof g.end === 'number' && g.audio) {
              playSlice(g.audio, g.start, g.end, null, null);
            } else if (g.audio) {
              playSlice(g.audio, 0, null, null, null);
            } else {
              const kwIdx = Number(kwEl.dataset.wi);
              playSingleWord(sec, Number.isNaN(kwIdx) ? -1 : kwIdx, kwEl);
            }
          };
          container.querySelector('#arPopHear').onclick = playG;
          playG();
        };
      });

      // Strictly post-silent-reading: single-word tap ONLY if real Parakeet AUDIO_WORDS exist
      if (secDone && !isHuntMode && canTapWord) {
        container.querySelectorAll('.ar-w:not(.ar-kw):not(.ar-kw-blocker)').forEach((wEl) => {
          wEl.onclick = (ev) => {
            ev.stopPropagation();
            const wi = Number(wEl.dataset.wi);
            if (!Number.isNaN(wi)) playSingleWord(sec, wi, wEl);
          };
        });
      }

      container.querySelectorAll('.ar-sent').forEach((sEl) => {
        sEl.onclick = () => {
          const sid = sEl.dataset.sid;
          const si = Number(sEl.dataset.sidx);
          if (state.rulerOn) state.focusedSentId = sid;
          if (isHuntMode) {
            if (sid === task.evidenceId) {
              state.solved[task.id] = true; state.activeEvidenceId = sid; state.wrongSentId = null; state.fb = task.feedback; state.fbKind = 'ok';
              if (typeof callbacks.onTaskAttempt === 'function') callbacks.onTaskAttempt(task, true);
              if (isAllComplete() && typeof callbacks.onAllComplete === 'function') callbacks.onAllComplete();
            } else {
              state.wrongSentId = sid; state.fb = task.hint; state.fbKind = 'hint';
              if (typeof callbacks.onTaskAttempt === 'function') callbacks.onTaskAttempt(task, false);
            }
            render();
          } else if (secDone) {
            // Post-silent-reading: tap any sentence to hear that exact sentence cleanly (zero overlap!)
            playSingleSentence(sec, si, sEl);
          } else if (state.rulerOn) {
            render();
          }
        };
      });

      container.querySelectorAll('.ar-opt').forEach((btn) => {
        btn.onclick = () => {
          if (taskDone) return;
          const opt = task.options.find((o) => o.text === btn.dataset.opt); if (!opt) return;
          if (opt.isCorrect) {
            state.solved[task.id] = true; state.activeEvidenceId = task.evidenceId; state.fb = opt.feedback; state.fbKind = 'ok';
            if (typeof callbacks.onTaskAttempt === 'function') callbacks.onTaskAttempt(task, true);
            if (isAllComplete() && typeof callbacks.onAllComplete === 'function') callbacks.onAllComplete();
          } else {
            state.wrongOpts[task.id] = (state.wrongOpts[task.id] || []).concat(opt.text); state.fb = opt.hint; state.fbKind = 'hint';
            if (typeof callbacks.onTaskAttempt === 'function') callbacks.onTaskAttempt(task, false);
          }
          render();
        };
      });

      const btnNext = container.querySelector('#arBtnNext');
      if (btnNext) {
        btnNext.onclick = () => {
          stopAudio(); state.audioPlaying = false;
          if (!isLastTaskInSec) state.taskIdx += 1;
          else if (!isLastSec) { state.secIdx += 1; state.taskIdx = 0; }
          const nextT = cfg.sections[state.secIdx].tasks[state.taskIdx];
          state.fb = null; state.wrongSentId = null;
          state.activeEvidenceId = state.solved[nextT.id] ? nextT.evidenceId : null;
          render();
        };
      }

      // 1.5.2: each answer redraws the task panel, which starts again at the top. When the panel scrolls, bring the
      // feedback into view (and, after a right answer, the Next button below it) so a hint or the way on is never
      // hidden under the panel's edge (G.10). Only the panel moves; the page does not.
      // It runs again on the next frames, after the lesson frame has fitted the card to the screen.
      const revealFeedback = () => {
        const panel = container.querySelector('.ar-task-panel');
        const fbEl = container.querySelector('.ar-fb');
        if (!panel || !fbEl || panel.scrollHeight <= panel.clientHeight + 1) return;
        const target = state.fbKind === 'ok' ? (container.querySelector('.ar-task-foot') || fbEl) : fbEl;
        const pr = panel.getBoundingClientRect(), fr = fbEl.getBoundingClientRect(), tr = target.getBoundingClientRect();
        const need = tr.bottom - pr.bottom + 12;
        if (need > 0) panel.scrollTop += Math.min(need, Math.max(0, fr.top - pr.top - 8));
      };
      if (state.fb) {
        revealFeedback();
        requestAnimationFrame(() => requestAnimationFrame(revealFeedback));
        setTimeout(revealFeedback, 250);
      }
    }

    render();
    return { stopAudio, isAllComplete };
  }

  global.AjyalReader = { mount, stopAudio };
})(window);
