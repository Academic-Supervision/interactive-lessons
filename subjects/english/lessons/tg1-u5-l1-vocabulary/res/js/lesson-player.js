/**
 * Places in Nature — this lesson's own screens (PLAN.md §5, approved 2026-12-22).
 *   explore_scene  several places in one picture: meaning, then sound, then the written word
 *   word_card      the shared four-beat card (js/word-card.js)
 *   place_map      read or hear where places are, then put them on a map with a compass
 *   chant_along    put the missing words back, then chant while pictures stand in for the words
 *   draw_guess     a classmate draws step by step; the learner builds Is it a …?
 *   my_place       the learner's own choice, said aloud
 * Everything else comes from the shared engine (ARCHITECTURE §4.21).
 */
(function (global) {
  'use strict';
  global.LessonEngine.extend(function (E) {
    const { STATE, DATA, esc, telemetry } = E;
    const K = global.WordCard.kit(E);
    const Art = global.PlaceArt;

    E.configure({ progressLabel: 'Mission', slideNumbers: true, words: { checkPlaceholder: 'Tap the words in order…', masteryVerified: 'Great work!' } });
    E.addState(() => ({ explore: {}, placeMap: {}, chant: {}, drawGuess: {}, myPlace: {} }));

    const own = (bag, scr, make) => { if (!STATE[bag][scr.id]) STATE[bag][scr.id] = make(); return STATE[bag][scr.id]; };
    const again = () => E.renderCurrentScreen();
    const head = (scr, cue) => `
      <div class="screen-head"><span class="stage-badge badge-${esc(scr.pathType || 'core')}">${esc(scr.badge)}</span><span class="cue-pill">${esc(cue || scr.cue)}</span></div>
      <h2 class="screen-title">${esc(scr.title)}</h2>`;
    const fbBox = (kind, text) => (text ? `<div class="feedback-box ${kind === 'ok' ? 'ok' : 'hint'}" role="status"><span aria-hidden="true">${kind === 'ok' ? '🌟' : '💡'}</span><div>${esc(text)}</div></div>` : '');
    const hearHint = (clip) => { K.cancel(); K.say(K.has(clip) ? clip : 'try_again_clue'); };
    const listenBtn = (label) => `<button type="button" class="btn btn-secondary pn-listen">🔊 ${esc(label || 'Listen')}</button>`;

    // The words of a clip, each in its own span, so they light up as they are spoken (A4.10)
    const spoken = (text) => text.split(' ').map((w) => `<span class="spoken-word">${esc(w)}</span>`).join(' ');

    // ------------------------------------------------------------ explore_scene
    function renderExplore(body, scr) {
      E.startTimer(scr.id);
      const st = own('explore', scr, () => ({ open: null, spots: {} }));
      const spotSt = (id) => st.spots[id] || (st.spots[id] = { steps: scr.spots.find((s) => s.id === id).steps.map(() => ({ wrong: [] })) });
      const solved = (id) => Boolean(st.spots[id] && st.spots[id].steps.every((x) => x.solved));
      const all = scr.spots.every((s) => solved(s.id));
      const open = scr.spots.find((s) => s.id === st.open);
      let cue = scr.cue;
      if (open && !solved(open.id)) cue = spotSt(open.id).steps[0].solved ? 'Listen to the word and answer one more question.' : 'Look at this place and answer.';
      else if (all) cue = 'Tap a word to hear it again.';
      else if (open) cue = 'Tap the next glowing ring.';

      body.innerHTML = `${head(scr, cue)}
        <div class="ex-grid">
          <div class="ex-pic"><img src="${esc(scr.image)}" alt="${esc(scr.imageAlt)}" />
            ${scr.spots.map((s, i) => `<button type="button" class="ex-spot${solved(s.id) ? ' is-done' : ''}${st.open === s.id ? ' is-open' : ''}" data-spot="${s.id}" style="left:${s.x}%;top:${s.y}%" aria-label="${solved(s.id) ? esc(s.word) : 'Place ' + (i + 1)}">${solved(s.id) ? `<span class="ex-word">${esc(s.word)}</span>` : '<span class="ex-ring" aria-hidden="true"></span>'}</button>`).join('')}
          </div>
          <div class="ex-side"></div>
        </div>`;
      body.querySelectorAll('[data-spot]').forEach((b) => {
        b.onclick = () => {
          const id = b.dataset.spot;
          const s = scr.spots.find((x) => x.id === id);
          K.cancel();
          st.open = id;
          st.say = solved(id) || spotSt(id).steps[0].solved ? s.audio : s.steps[0].audio;
          again();
        };
      });

      const side = body.querySelector('.ex-side');
      if (!open) {
        side.innerHTML = `<p class="ex-wait">${esc(scr.wait)}</p>`;
      } else {
        const ss = spotSt(open.id);
        const facts = open.steps.filter((x, i) => ss.steps[i].solved).map((x) => `<li>✓ ${esc(x.fact)}</li>`).join('');
        const heard = ss.steps[0].solved;
        side.innerHTML = `${facts ? `<ul class="ex-facts">${facts}</ul>` : ''}
          ${heard ? `<button type="button" class="ex-hear" aria-label="Hear the word">🔊 ${K.dots(open.syllables)}${solved(open.id) ? `<span class="ex-hear-word">${esc(open.show)}</span>` : ''}</button>` : ''}
          <div class="ex-q"></div>`;
        const hear = side.querySelector('.ex-hear');
        if (hear) hear.onclick = () => { K.cancel(); K.say(open.audio, hear); };
        const at = ss.steps.findIndex((x) => !x.solved);
        const qHost = side.querySelector('.ex-q');
        if (at >= 0) {
          const step = open.steps[at];
          K.ask(qHost, {
            scr, key: `${open.id}_${step.role}`, html: esc(step.question), options: step.options, st: ss.steps[at],
            onSolved: () => { st.then = at === 0 ? [open.audio, open.steps[1].audio] : [open.audio]; again(); }
          });
        } else {
          qHost.innerHTML = fbBox('ok', `${open.steps[1].options.find((o) => o.isCorrect).feedback} ${open.done}`);
        }
      }
      if (st.say) { const c = st.say; st.say = null; K.say(c); }
      if (st.then) { const list = st.then; st.then = null; list.reduce((p, c) => p.then(() => K.say(c)), Promise.resolve()); }
    }
    E.registerScreen('explore_scene', { render: renderExplore, isReady: (scr) => { const st = STATE.explore[scr.id]; return Boolean(st && scr.spots.every((s) => st.spots[s.id] && st.spots[s.id].steps.every((x) => x.solved))); } });

    // ------------------------------------------------------------ word_card (shared English component)
    E.registerScreen('word_card', global.WordCard.screen(E));

    // ------------------------------------------------------------ drag first, tap as well (G.11)
    // Tiles carry data-tile, targets data-zone. A drag drops on the zone under the pointer; a tap picks a tile, then a zone.
    function wireTiles(root, onPlace, onPick) {
      root.querySelectorAll('[data-tile]').forEach((tile) => {
        tile.addEventListener('pointerdown', (e) => {
          if (tile.disabled || (e.button && e.button !== 0)) return;
          const from = { x: e.clientX, y: e.clientY };
          let ghost = null;
          const over = (x, y) => { const el = document.elementFromPoint(x, y); if (!el) return null; const area = el.closest('.pm-zone'); return el.closest('[data-zone]') || (area && area.querySelector('[data-zone]')); };
          const move = (ev) => {
            if (!ghost && Math.hypot(ev.clientX - from.x, ev.clientY - from.y) < 8) return;
            if (!ghost) {
              ghost = document.createElement('span');
              ghost.className = 'pn-ghost';
              ghost.textContent = tile.textContent.trim();
              document.body.appendChild(ghost);
              tile.classList.add('is-lifted');
            }
            ev.preventDefault();
            ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
            const z = over(ev.clientX, ev.clientY);
            root.querySelectorAll('.is-over').forEach((n) => n.classList.remove('is-over'));
            if (z) z.classList.add('is-over');
          };
          const up = (ev) => {
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', up);
            window.removeEventListener('pointercancel', up);
            if (!ghost) return;                       // a tap: the click handler takes it
            ghost.remove();
            tile.classList.remove('is-lifted');
            tile.dataset.dragged = '1';
            setTimeout(() => { delete tile.dataset.dragged; }, 0);
            const z = ev.type === 'pointerup' && over(ev.clientX, ev.clientY);
            root.querySelectorAll('.is-over').forEach((n) => n.classList.remove('is-over'));
            if (z) onPlace(tile.dataset.tile, z.dataset.zone);
          };
          window.addEventListener('pointermove', move, { passive: false });
          window.addEventListener('pointerup', up);
          window.addEventListener('pointercancel', up);
        });
        tile.addEventListener('click', () => { if (!tile.dataset.dragged) onPick(tile.dataset.tile); });
      });
      root.querySelectorAll('[data-zone]').forEach((z) => { z.addEventListener('click', () => onPlace(null, z.dataset.zone)); });
    }

    // ------------------------------------------------------------ place_map
    const ZONES = ['north', 'west', 'east', 'south'];
    // The mistake behind a wrong part of the map: two opposite directions mixed up, or a direction read from another line
    const mixUp = (right, put) => {
      const pair = [right, put].sort().join('_');
      return pair === 'north_south' ? 'ERR_DIRECTION_NORTH_SOUTH' : pair === 'east_west' ? 'ERR_DIRECTION_EAST_WEST' : 'ERR_DIRECTION_FROM_ANOTHER_LINE';
    };
    function renderMap(body, scr) {
      E.startTimer(scr.id);
      const mast = Boolean(scr.isMastery);
      const st = own('placeMap', scr, () => ({ round: 0, at: {}, picked: null, misses: {}, fb: null, kind: null }));
      if (mast && !STATE.mcq[scr.id]) STATE.mcq[scr.id] = { attempts: 0, wrongTexts: [], solved: false, locked: false };
      const gate = mast ? STATE.mcq[scr.id] : null;
      const round = scr.rounds[st.round];
      const done = mast ? gate.locked : st.finished;
      const byId = (id) => scr.places.find((p) => p.id === id);
      const roundDone = round.tiles.every((id) => st.at[id]);
      const cue = done ? (mast ? scr.cue : 'Tap the lines to hear them again.') : scr.cue;

      body.innerHTML = `${head(scr, cue)}
        <div class="pm-grid">
          <div class="pm-side">
            ${round.verses.map((v, i) => `<button type="button" class="pm-verse" data-verse="${i}" aria-label="Hear these lines"><span class="pm-lines" data-clip-words="${esc(v.audio || '')}">${v.lines.map((l) => `<span class="pm-line">${spoken(l)}</span>`).join('')}</span><span class="pm-spk" aria-hidden="true">🔊</span></button>`).join('')}
            <div class="pm-bank" role="group" aria-label="Places to put on the map">
              ${round.tiles.filter((id) => !st.at[id]).map((id) => `<button type="button" class="pn-tile${st.picked === id ? ' is-picked' : ''}" data-tile="${id}" aria-pressed="${st.picked === id}">${esc(byId(id).label)}</button>`).join('')}
            </div>
            <div class="pm-fb">${fbBox(st.kind, st.fb)}</div>
            <div class="pm-act"></div>
          </div>
          <div class="pm-map">
            <svg class="pm-base" viewBox="0 0 600 392" aria-hidden="true"><path d="M58 60q80-44 190-34t196-4 118 74-10 118-8 116-122 40-176-6-150-22-66-104 28-178z" /><g class="pm-rose"><circle cx="300" cy="196" r="34"/><path d="M300 166l9 30-9 30-9-30zM270 196l30-9 30 9-30 9z"/></g></svg>
            ${ZONES.map((z) => {
              const here = scr.places.filter((p) => st.at[p.id] === z);
              return `<div class="pm-zone is-${z}${st.picked && !done ? ' is-ready' : ''}">
                <button type="button" class="pm-drop" data-zone="${z}" ${done ? 'disabled' : ''} aria-label="Put it in the ${z}"><span class="pm-name">${z}</span></button>
                <div class="pm-here">${here.map((p) => (mast && !done
                  ? `<button type="button" class="pm-piece" data-back="${p.id}" aria-label="Take ${esc(p.label)} back">${Art.svg(p.art)}<span>${esc(p.label)}</span></button>`
                  : `<span class="pm-piece is-set">${Art.svg(p.art)}<span>${mast ? '' : '✓ '}${esc(p.label)}</span></span>`)).join('')}</div>
              </div>`;
            }).join('')}
          </div>
        </div>`;

      const verse = (i) => { const v = round.verses[i]; if (v && v.audio) { K.cancel(); K.say(v.audio, body.querySelector(`[data-verse="${i}"]`)); } };
      body.querySelectorAll('[data-verse]').forEach((b) => { b.onclick = () => verse(Number(b.dataset.verse)); });
      body.querySelectorAll('[data-back]').forEach((b) => { b.onclick = () => { if (st.picked) { b.closest('.pm-zone').querySelector('[data-zone]').click(); return; } delete st.at[b.dataset.back]; again(); }; });

      const act = body.querySelector('.pm-act');
      if (mast && !done) {
        act.innerHTML = `<button type="button" class="btn btn-accent" ${roundDone ? '' : 'disabled'}>Save my map</button>`;
        act.firstChild.onclick = () => {
          const wrong = round.tiles.filter((id) => st.at[id] !== byId(id).zone);
          gate.attempts = 1; gate.locked = true; gate.solved = !wrong.length;
          st.kind = 'ok'; st.fb = 'Answer saved. Tap Continue when you are ready.';
          K.track(scr, { attempt_number: 1, is_correct: gate.solved, misconception_code: wrong.length ? mixUp(byId(wrong[0]).zone, st.at[wrong[0]]) : null, response_payload: { map: Object.assign({}, st.at), is_mastery: true } });
          K.say('praise_great_job');
          again();
        };
      } else if (!mast && roundDone && !done && st.round < scr.rounds.length - 1) {
        act.innerHTML = '<button type="button" class="btn btn-accent">Next lines</button>';
        act.firstChild.onclick = () => { st.round += 1; st.fb = null; st.say = true; again(); };
      }

      if (!done) {
        wireTiles(body, (id, zone) => {
          const tile = id || st.picked;
          if (!tile) return;
          const p = byId(tile);
          st.picked = null;
          if (mast) { st.at[tile] = zone; again(); return; }
          const ok = p.zone === zone;
          const n = (st.misses[tile] || 0) + 1;
          K.track(scr, { activity_id: `${scr.id}_${tile}`, attempt_number: n, used_hint: n > 1, is_correct: ok, misconception_code: ok ? null : mixUp(p.zone, zone), response_payload: { place: tile, zone } });
          if (ok) {
            st.at[tile] = zone; st.kind = 'ok'; st.fb = p.right;
            E.showPraise('Well done!', false);
            if (scr.rounds.every((r) => r.tiles.every((t) => st.at[t]))) st.finished = true;
            K.cancel(); K.say(p.audio);
          } else {
            st.misses[tile] = n; st.kind = 'hint'; st.fb = p.hint;
            if (n >= 2) st.glow = p.zone;             // after two misses the right part of the map glows (A5.1)
            hearHint(p.hintAudio);
          }
          again();
        }, (id) => { st.picked = st.picked === id ? null : id; again(); });
        if (st.glow) { const g = body.querySelector(`.pm-zone.is-${st.glow}`); if (g) g.classList.add('is-glow'); st.glow = null; }
      }
      if (st.say) { st.say = false; round.verses.reduce((p, v) => p.then(() => K.say(v.audio)), Promise.resolve()); }
    }
    E.registerScreen('place_map', {
      render: renderMap,
      isReady: (scr) => Boolean(scr.isMastery ? STATE.mcq[scr.id] && STATE.mcq[scr.id].locked : STATE.placeMap[scr.id] && STATE.placeMap[scr.id].finished)
    });

    // ------------------------------------------------------------ chant_along
    function renderChant(body, scr) {
      E.startTimer(scr.id);
      const st = own('chant', scr, () => ({ part: 0, filled: {}, misses: {}, fb: null, kind: null, chanting: false }));
      const part = scr.parts[st.part];
      const gaps = part.verses.flatMap((v) => v.lines).flatMap((l) => l.filter((x) => typeof x === 'object'));
      const next = gaps.find((g) => !st.filled[g.id]);
      const full = !next;
      const chanting = full;
      const cue = st.finished ? 'Tap Continue when you are ready.' : full ? 'Listen and chant. Say the word for each picture.' : scr.cue;
      const bank = E.orderedOptions(`${scr.id}:${st.part}`, gaps.map((g) => ({ text: g.word, id: g.id })).concat((part.extra || []).map((x) => ({ text: x.word, id: x.id }))), {});

      body.innerHTML = `${head(scr, cue)}
        <div class="ch-grid">
          <div class="ch-text">${part.verses.map((v) => `<div class="ch-verse" data-clip-words="${esc(v.audio)}">${v.lines.map((l) => `<p class="ch-line">${l.map((x) => {
            if (typeof x === 'string') return spoken(x);
            if (chanting) return `<span class="spoken-word ch-pic">${Art.svg(x.art, { label: x.word })}</span>${x.after || ''}`;
            if (st.filled[x.id]) return `<span class="ch-gap is-ok">${esc(x.word)}</span>${x.after || ''}`;
            return `<span class="ch-gap${next.id === x.id ? ' is-now' : ''}">${next.id === x.id ? '?' : ''}</span>${x.after || ''}`;
          }).join(' ')}</p>`).join('')}</div>`).join('')}</div>
          <div class="ch-side">
            ${full ? '' : `<div class="ch-bank" role="group" aria-label="Words for the chant">${bank.map((o) => `<button type="button" class="pn-tile" data-word="${esc(o.id)}">${esc(o.text)}</button>`).join('')}</div>`}
            <div class="ch-fb">${full ? '' : fbBox(st.kind, st.fb)}</div>
            <div class="ch-act"></div>
          </div>
        </div>`;

      const playAll = (btn) => { K.cancel(); return part.verses.reduce((p, v) => p.then(() => K.say(v.audio, btn)), Promise.resolve()); };
      const act = body.querySelector('.ch-act');
      if (!full) {
        act.innerHTML = listenBtn('Hear the chant');
        act.firstChild.onclick = (e) => playAll(e.currentTarget);
        body.querySelectorAll('[data-word]').forEach((b) => {
          b.onclick = () => {
            const ok = b.dataset.word === next.id;
            const miss = ok ? null : (next.near && next.near[b.dataset.word]) || next;   // this exact confusion, else the space's own hint
            const n = (st.misses[next.id] || 0) + 1;
            K.track(scr, { activity_id: `${scr.id}_${next.id}`, attempt_number: n, used_hint: n > 1, is_correct: ok, misconception_code: ok ? null : miss.misconception, response_payload: { gap: next.id, picked: b.dataset.word } });
            if (ok) { st.filled[next.id] = true; st.fb = null; K.cancel(); K.say('w_' + next.id); }
            else { st.misses[next.id] = n; st.kind = 'hint'; st.fb = miss.hint; if (n >= 2) st.glow = next.id; hearHint(miss.hintAudio); }
            again();
          };
        });
        if (st.glow) { const g = body.querySelector(`[data-word="${st.glow}"]`); if (g) g.classList.add('opt-glow'); st.glow = null; }
      } else {
        act.innerHTML = `<p class="ch-note">${esc(scr.chantNote)}</p><div class="wc-voice-row"><button type="button" class="btn btn-accent" data-c="play">🔊 Chant with me</button><button type="button" class="btn btn-secondary" data-c="done">🗣️ I chanted it</button></div>`;
        act.querySelector('[data-c="play"]').onclick = (e) => playAll(e.currentTarget);
        act.querySelector('[data-c="done"]').onclick = () => {
          K.cancel();
          telemetry.track({ stage_id: scr.stage_id, activity_id: `${scr.id}_part_${st.part + 1}`, objective_id: scr.objective_id, action_type: 'chant_said' });
          if (st.part < scr.parts.length - 1) { st.part += 1; st.fb = null; } else { st.finished = true; E.showPraise('Well done!', false); K.say('praise_spot_on'); }
          again();
        };
      }
    }
    E.registerScreen('chant_along', { render: renderChant, isReady: (scr) => Boolean(STATE.chant[scr.id] && STATE.chant[scr.id].finished) });

    // ------------------------------------------------------------ draw_guess
    // The sentence is checked first (a form error gets its hint); a well-made wrong guess is a real guess, not an error.
    function judge(scr, built, round) {
      const s = built.join(' ');
      const place = built.find((t) => round.guesses.includes(t));
      if (built[0] === 'Does') return { rule: 'ERR_DO_FOR_BE' };
      if (built[0] !== 'Is') return { rule: 'ERR_STATEMENT_AS_QUESTION' };
      if (!place || !built.includes('it')) return { rule: 'ERR_INCOMPLETE' };
      if (built.includes('Does') || built.filter((t) => round.guesses.includes(t)).length > 1) return { rule: 'ERR_EXTRA_WORD' };
      if (built.includes('a') && built.includes('an')) return { rule: 'ERR_TWO_ARTICLES' };
      const art = built.includes('an') ? 'an' : built.includes('a') ? 'a' : '';
      if (!art) return { rule: 'ERR_MISSING_ARTICLE' };
      if (art !== (/^[aeiou]/.test(place) ? 'an' : 'a')) return { rule: art === 'a' ? 'ERR_A_BEFORE_VOWEL' : 'ERR_AN_BEFORE_CONSONANT' };
      if (s !== `Is it ${art} ${place}`) return { rule: 'ERR_WORD_ORDER' };
      return { place };
    }
    function renderDraw(body, scr) {
      E.startTimer(scr.id);
      const st = own('drawGuess', scr, () => ({ round: 0, step: 1, built: [], tried: [], fb: null, kind: null, reply: null, misses: 0, right: false }));
      const round = scr.rounds[st.round];
      const steps = Art.lines[round.place];
      const last = st.round === scr.rounds.length - 1;
      const cue = st.right ? (last ? 'Tap Continue when you are ready.' : 'Tap Next drawing to play again.') : scr.cue;
      const bank = ['Is', 'Does', 'it', 'a', 'an'].concat(round.guesses);
      body.innerHTML = `${head(scr, cue)}
        <div class="dg-grid">
          <div class="dg-paper">
            <p class="dg-say">${esc(st.reply || scr.friendSays)}</p>
            ${st.right ? `<div class="dg-full">${Art.svg(round.place, { label: round.place, whole: true })}</div>` : `<svg class="dg-svg" viewBox="0 0 300 200" role="img" aria-label="A drawing that is not finished">${steps.slice(0, st.step).map((d, i) => `<path d="${d}" pathLength="1" class="${i === st.step - 1 && st.fresh !== false ? 'is-new' : ''}"/>`).join('')}</svg>`}
          </div>
          <div class="dg-side">
            <div class="dg-line${st.right ? ' is-ok' : ''}" aria-live="polite">${st.built.length ? st.built.map((t, i) => `<button type="button" class="pn-tile is-in" data-out="${i}" ${st.right ? 'disabled' : ''}>${esc(t)}</button>`).join('') : '<span class="dg-hold">Tap the words</span>'}<span class="dg-q">?</span></div>
            <div class="dg-bank" role="group" aria-label="Words">${st.right ? '' : bank.map((t) => `<button type="button" class="pn-tile${round.guesses.includes(t) ? ' is-place' : ''}" data-in="${esc(t)}" ${st.built.includes(t) || st.tried.includes(t) ? 'disabled' : ''}>${esc(t)}</button>`).join('')}</div>
            <div class="dg-fb">${fbBox(st.kind, st.fb)}</div>
            <div class="wc-voice-row">${st.right ? (last ? '' : '<button type="button" class="btn btn-accent" data-g="next">Next drawing</button>') : `<button type="button" class="btn btn-secondary" data-g="clear" ${st.built.length ? '' : 'disabled'}>↺ Clear</button><button type="button" class="btn btn-accent" data-g="ask" ${st.built.length > 2 ? '' : 'disabled'}>Ask</button>`}</div>
          </div>
        </div>`;
      st.fresh = false;
      // After two form errors in a round, the next right word glows (A5.1): the learner's own guess, well made
      if (st.misses >= 2 && !st.right) {
        const guess = st.built.find((t) => round.guesses.includes(t)) || st.guess || round.guesses.find((g) => !st.tried.includes(g));
        const good = ['Is', 'it', /^[aeiou]/.test(guess) ? 'an' : 'a', guess];
        const upTo = st.built.every((t, i) => t === good[i]) ? st.built.length : -1;
        const g = upTo < 0 ? body.querySelector('[data-g="clear"]') : body.querySelector(`[data-in="${good[upTo]}"]`);
        if (g) g.classList.add('opt-glow');
      }
      body.querySelectorAll('[data-in]').forEach((b) => { b.onclick = () => { st.built.push(b.dataset.in); st.fb = null; again(); }; });
      body.querySelectorAll('[data-out]').forEach((b) => { b.onclick = () => { st.built.splice(Number(b.dataset.out), 1); again(); }; });
      const on = (k, fn) => { const b = body.querySelector(`[data-g="${k}"]`); if (b) b.onclick = fn; };
      on('clear', () => { st.built = []; st.fb = null; again(); });
      on('next', () => { Object.assign(st, { round: st.round + 1, step: 1, built: [], tried: [], guess: null, fb: null, reply: null, misses: 0, right: false, fresh: true }); K.cancel(); K.say('dg_guess'); again(); });
      on('ask', () => {
        const r = judge(scr, st.built, round);
        st.misses += r.rule ? 1 : 0;
        st.guess = st.built.find((t) => round.guesses.includes(t)) || st.guess;
        K.track(scr, { activity_id: `${scr.id}_${st.round + 1}`, attempt_number: st.misses + 1, used_hint: st.misses > 0, is_correct: !r.rule, misconception_code: r.rule || null, response_payload: { built: st.built.join(' ') } });
        K.cancel();
        if (r.rule) {
          const h = scr.hints[r.rule];
          st.kind = 'hint'; st.fb = h.text; hearHint(h.audio);
        } else if (r.place === round.place) {
          st.right = true; st.kind = 'ok'; st.fb = round.right; st.reply = scr.friendYes;
          if (last) st.finished = true;
          E.showPraise('Well done!', false); K.say('dg_yes');
        } else {
          st.tried.push(r.place); st.built = []; st.fb = null; st.reply = scr.friendNo; st.fresh = true;
          st.step = Math.min(steps.length, st.step + 1); K.say('dg_no');
        }
        again();
      });
    }
    E.registerScreen('draw_guess', { render: renderDraw, isReady: (scr) => Boolean(STATE.drawGuess[scr.id] && STATE.drawGuess[scr.id].finished) });

    // ------------------------------------------------------------ my_place
    function renderMine(body, scr) {
      E.startTimer(scr.id);
      const st = own('myPlace', scr, () => ({ pick: null, voice: {} }));
      const p = scr.places.find((x) => x.id === st.pick);
      const cue = !p ? scr.cue : st.voice.done ? 'Tap Continue when you are ready.' : 'Record your sentence.';
      body.innerHTML = `${head(scr, cue)}
        <div class="mp-row" role="group" aria-label="Places">${scr.places.map((x) => `<button type="button" class="mp-place${st.pick === x.id ? ' is-on' : ''}" data-p="${x.id}" aria-pressed="${st.pick === x.id}">${Art.svg(x.id)}<span>${esc(x.id)}</span></button>`).join('')}</div>
        <div class="mp-say"><p class="mp-line" data-clip-words="${p ? esc(p.audio) : ''}">${p ? spoken(p.line) : `${esc(scr.frame)} <span class="ch-gap is-now"></span>.`}</p>${p ? `<div class="mp-tools">${listenBtn('Teacher')}<div class="mp-voice"></div></div>` : ''}</div>`;
      body.querySelectorAll('[data-p]').forEach((b) => {
        b.onclick = () => {
          K.cancel(); st.pick = b.dataset.p; st.voice = {};
          const np = scr.places.find((x) => x.id === st.pick);
          telemetry.track({ stage_id: scr.stage_id, activity_id: scr.id, objective_id: scr.objective_id, action_type: 'personal_choice', response_payload: { place: st.pick } });
          again(); K.say(np.audio);
        };
      });
      if (!p) return;
      const l = body.querySelector('.pn-listen');
      l.onclick = () => { K.cancel(); K.say(p.audio, l); };
      K.voiceBox(body.querySelector('.mp-voice'), st.voice, { clip: p.audio, ownTeacher: true, onDone: () => { E.showPraise('Thank you!', false); again(); } });
    }
    E.registerScreen('my_place', { render: renderMine, isReady: (scr) => Boolean(STATE.myPlace[scr.id] && STATE.myPlace[scr.id].voice.done) });

    // ------------------------------------------------------------ small additions to the shared screens
    // The exact hint is spoken when it is recorded (G.12): the engine's mcq, check and film play a general clue by themselves.
    const spokenHints = {};
    E.on('rendered', (scr, body) => {
      let wrong = null, key = scr.id;
      const st = STATE.mcq[scr.id];
      if (scr.type === 'mcq' && !scr.isMastery && st && st.kind === 'hint') {
        wrong = scr.options.find((o) => o.text === st.wrongTexts[st.wrongTexts.length - 1]); key += st.attempts;
      } else if (scr.type === 'check' && !scr.isMastery && st && st.kind === 'hint' && scr.item.wrong) {
        wrong = scr.item.wrong.concat([scr.item]).find((o) => o.hint && st.fb && st.fb.startsWith(o.hint)); key += st.attempts;
      } else if (scr.type === 'interactive_video' && STATE.video && STATE.video[scr.id]) {
        const vs = STATE.video[scr.id], cp = (scr.scenes[vs.idx] || {}).checkpoint, cs = cp && vs.cps[cp.id];
        if (cs && cs.kind === 'hint') { wrong = cp.options.find((o) => o.text === cs.wrong[cs.wrong.length - 1]); key += cs.attempts; }
      }
      if (wrong && !spokenHints[key] && K.has(wrong.hintAudio)) { spokenHints[key] = true; K.say(wrong.hintAudio); }
      // The button beside a question or a quotation reads those words, not Noro's guide line
      const reads = scr.promptAudio || scr.quoteAudio;
      const btn = reads && body.querySelector('.le-q-row .audio-btn, #valQuoteBtn');
      if (btn) btn.onclick = () => { K.cancel(); K.say(reads, btn); };
      // Once the gate has answered, its button is gone: the task line names what is there
      if (scr.type === 'mastery_gate' && STATE.mastery.checked) { const t = body.querySelector('.cue-pill, .task-line'); if (t) t.textContent = 'Tap Continue.'; }
      // Mission 2 opens at its own screen next time (the save point, A3.2)
      if (scr.id === DATA.mission2Start) E.saveProgress({ mission: 2, at: scr.id });
      if (scr.type === 'finale') E.saveProgress({ mission: 2, at: scr.id, completed: true });
    });
    E.on('reset', () => { Object.keys(spokenHints).forEach((k) => delete spokenHints[k]); });
  });
})(window);
