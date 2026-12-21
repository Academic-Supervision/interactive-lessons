/**
 * The Channel Tunnel Feature (EW5 U3 Writing, PB p. 46) — this lesson's own screens.
 * The shell, navigation, portal hand-over, teacher drawer, SCORM report, the core screens (mcq, ajyal_reader,
 * interactive_video, check, value, the mastery path, finale) and the ?test=1 hook come from js/lesson-engine.js
 * (shared; ARCHITECTURE §4.21). Here only the five screen types the plan (PLAN.md, approved 2026-12-21) gives
 * this lesson, declared in LESSON_DATA.ownTypes:
 *   para_architect   sentences into two paragraphs, then job labels onto sentences (B6.1 notice)
 *   clause_combiner  repair and join clauses in rounds
 *   red_pen_clinic   find each marked error, name its P / SP / G code, choose the fix (G.6)
 *   writing_workshop the shared Writing Workshop (js/writing-workshop.js, G.6)
 *   mast_type        the final-check rewrite of a rough note as one sentence
 */
(function (global) {
  'use strict';
  global.LessonEngine.extend(function (E) {
    const { STATE, telemetry, esc, startTimer, elapsedMs, playStudioAudio, addModelAudio, renderCurrentScreen,
      refreshFooterNextCue, orderedOptions, getSvgIcon, getScreenDef } = E;

    E.addState(() => ({ paraArch: {}, punctLab: {}, redPen: {}, wwPublished: false, wwPayload: null, wwState: null, mastType: {} }));

    // After a keyboard move the screen redraws; focus goes to the next thing to do, so Tab need not start again.
    let kbdUsed = false;
    function restoreKeyboardFocus(host, st) {
      if (!kbdUsed || !host) return;
      const next = (st.selectedRole && host.querySelector('.pa-role-drop[tabindex="0"]'))
        || host.querySelector('.pa-tile, .pa-role-chip, #paCheckOrderBtn, .pa-role-drop[tabindex="0"]');
      if (next) next.focus({ preventScroll: true });
    }

    function attachPointerDrag(sourceEls, targetEls, onDrop, onTap) {
      sourceEls.forEach((srcEl) => {
        srcEl.style.touchAction = 'none';
        // A4.15: Enter or Space on a tile (a click with no pointer, detail 0) does what a tap does
        srcEl.addEventListener('click', (ev) => { if (ev.detail === 0 && !srcEl.disabled && typeof onTap === 'function') { kbdUsed = true; onTap(srcEl); } });
        srcEl.addEventListener('pointerdown', (ev) => {
          if (srcEl.disabled || ev.button > 0) return;
          const startX = ev.clientX;
          const startY = ev.clientY;
          const rect = srcEl.getBoundingClientRect();
          let dragging = false;
          let ghost = null;
          let activeTarget = null;

          const clearHover = () => {
            targetEls.forEach((t) => t.classList.remove('is-drop-hover'));
            activeTarget = null;
          };

          const findTarget = (cx, cy) => {
            for (const t of targetEls) {
              if (t.dataset.locked === '1') continue;
              const r = t.getBoundingClientRect();
              const pad = 10;
              if (cx >= r.left - pad && cx <= r.right + pad && cy >= r.top - pad && cy <= r.bottom + pad) {
                return t;
              }
            }
            return null;
          };

          const onMove = (mev) => {
            const dx = mev.clientX - startX;
            const dy = mev.clientY - startY;
            if (!dragging && Math.hypot(dx, dy) > 6) {
              dragging = true;
              ghost = srcEl.cloneNode(true);
              ghost.className = srcEl.className + ' pa-drag-ghost';
              ghost.style.width = rect.width + 'px';
              ghost.style.left = rect.left + 'px';
              ghost.style.top = rect.top + 'px';
              document.body.appendChild(ghost);
              srcEl.classList.add('is-dragging');
            }
            if (dragging && ghost) {
              ghost.style.left = (rect.left + dx) + 'px';
              ghost.style.top = (rect.top + dy) + 'px';
              clearHover();
              const hit = findTarget(mev.clientX, mev.clientY);
              if (hit) {
                hit.classList.add('is-drop-hover');
                activeTarget = hit;
              }
            }
          };

          const cleanup = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
            if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
            srcEl.classList.remove('is-dragging');
            clearHover();
          };

          const onUp = (uev) => {
            const hit = dragging ? (activeTarget || findTarget(uev.clientX, uev.clientY)) : null;
            const wasDragging = dragging;
            cleanup();
            if (wasDragging) {
              if (hit) onDrop(srcEl, hit);
            } else if (typeof onTap === 'function') {
              onTap(srcEl);
            }
          };

          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
          window.addEventListener('pointercancel', onUp);
        });
      });
    }

    function renderParaArchitect(body, scr) {
      startTimer(scr.id);
      if (!STATE.paraArch[scr.id]) {
        STATE.paraArch[scr.id] = {
          step: 'order',
          slotIds: [null, null, null, null],
          lockedSlots: [false, false, false, false],
          rolesPicked: {},
          selectedRole: null,
          attempts: 0,
          done: false,
          fb: null,
          fbKind: null
        };
      }
      const st = STATE.paraArch[scr.id];
      const itemsById = Object.fromEntries(scr.items.map((x) => [x.id, x]));
      const heads = scr.paraHeads || ['Paragraph 1', 'Paragraph 2'];
      const slotPara = [1, 1, 2, 2];
      const fitsSlot = (item, i) => Boolean(item) && item.para === slotPara[i] && (item.slot == null || item.slot === i);
      const slots = global.LessonKit ? global.LessonKit.slotsHtml((st.step === 'tag' ? 1 : 0) + (st.done ? 1 : 0), 2, 'Paragraph steps') : '';
      const activeCue = st.step === 'order' ? scr.cue : (scr.cueStep2 || 'Drag each job label onto its sentence.');

      body.innerHTML = `
        <div class="screen-head">
          <span class="stage-badge badge-core">${esc(scr.badge)}</span>
          ${slots}
        </div>
        <h2 class="screen-title">${esc(scr.title)}</h2>
        <p class="task-line">${esc(activeCue)}</p>
        <div id="paraArchHost"></div>
        <div id="paraArchFb"></div>
      `;

      const host = body.querySelector('#paraArchHost');
      if (st.step === 'order') {
        const shuffled = orderedOptions('para_arch_tiles_' + scr.id, scr.items, scr);
        const placedSet = new Set(st.slotIds.filter(Boolean));
        const remaining = shuffled.filter((item) => !placedSet.has(item.id));
        const firstEmptyIdx = st.slotIds.findIndex((id) => !id);
        const allFilled = firstEmptyIdx === -1;

        const renderSlotHtml = (slotIdx) => {
          const pid = st.slotIds[slotIdx];
          const item = pid ? itemsById[pid] : null;
          const isLocked = Boolean(st.lockedSlots[slotIdx]);
          const isNext = !item && slotIdx === firstEmptyIdx;
          const hint = `Sentence ${slotIdx % 2 + 1}`;
          return `
            <button type="button" class="pa-slot ${item ? 'is-filled' : ''} ${isLocked ? 'is-locked' : ''} ${isNext ? 'is-next' : ''}"
              data-slot="${slotIdx}" data-locked="${isLocked ? '1' : '0'}" ${(!item || isLocked) ? 'aria-disabled="true"' : ''}>
              <span class="pa-slot-num">${isLocked ? '✓' : (slotIdx + 1)}</span>
              <span class="pa-slot-text">${item ? esc(item.text) : esc(hint)}</span>
            </button>
          `;
        };

        host.innerHTML = `
          <div class="pa-grid">
            <div class="pa-col">
              <div class="pa-para-group">
                <div class="pa-para-head">${esc(heads[0])}</div>
                <div class="pa-slots">
                  ${renderSlotHtml(0)}
                  ${renderSlotHtml(1)}
                </div>
              </div>
              <div class="pa-para-group">
                <div class="pa-para-head">${esc(heads[1])}</div>
                <div class="pa-slots">
                  ${renderSlotHtml(2)}
                  ${renderSlotHtml(3)}
                </div>
              </div>
            </div>
            <div class="pa-col">
              <div class="pa-col-title">Sentences</div>
              <div class="pa-pool" id="paPool">
                ${remaining.map((item) => `
                  <button type="button" class="pa-tile" data-bid="${esc(item.id)}">${esc(item.text)}</button>
                `).join('')}
                ${allFilled ? `<button type="button" class="btn btn-primary" id="paCheckOrderBtn">Check order</button>` : ''}
              </div>
            </div>
          </div>
        `;

        const placeCardInSlot = (bid, targetIdx) => {
          if (targetIdx < 0 || targetIdx > 3 || st.lockedSlots[targetIdx]) return;
          const prevIdx = st.slotIds.indexOf(bid);
          if (prevIdx !== -1 && !st.lockedSlots[prevIdx]) st.slotIds[prevIdx] = null;
          st.slotIds[targetIdx] = bid;
          st.fb = null;
          renderCurrentScreen();
        };

        attachPointerDrag(
          Array.from(host.querySelectorAll('.pa-tile')),
          Array.from(host.querySelectorAll('.pa-slot')),
          (srcEl, targetEl) => {
            placeCardInSlot(srcEl.dataset.bid, Number(targetEl.dataset.slot));
          },
          (srcEl) => {
            const openIdx = st.slotIds.findIndex((id, idx) => !id && !st.lockedSlots[idx]);
            if (openIdx !== -1) placeCardInSlot(srcEl.dataset.bid, openIdx);
          }
        );

        host.querySelectorAll('.pa-slot.is-filled:not(.is-locked)').forEach((btn) => {
          btn.onclick = () => {
            const idx = Number(btn.dataset.slot);
            if (!st.lockedSlots[idx]) {
              st.slotIds[idx] = null;
              st.fb = null;
              renderCurrentScreen();
            }
          };
        });

        const chk = host.querySelector('#paCheckOrderBtn');
        if (chk) {
          chk.onclick = () => {
            st.attempts += 1;
            let wrongCount = 0;
            let firstWrong = null;
            st.slotIds.forEach((id, i) => {
              if (fitsSlot(itemsById[id], i)) {
                st.lockedSlots[i] = true;
              } else {
                if (!firstWrong) firstWrong = itemsById[id];
                st.slotIds[i] = null;
                wrongCount += 1;
              }
            });
            const exact = wrongCount === 0;
            telemetry.track({
              stage_id: scr.stage_id,
              activity_id: scr.id + '_order',
              objective_id: scr.objective_id,
              action_type: 'attempt_submitted',
              attempt_number: st.attempts,
              is_correct: exact,
              misconception_code: exact ? null : 'ERR_PARA_ORDER',
              duration_ms: elapsedMs(scr.id)
            });
            if (exact) {
              st.step = 'tag';
              st.fb = 'Great order! Now match each sentence to its job.';
              st.fbKind = 'ok';
              playStudioAudio('praise_spot_on');
            } else {
              const anyLocked = st.lockedSlots.some(Boolean);
              st.fb = (firstWrong && firstWrong.orderHint) || 'Check the boxes that are still empty.';
              if (anyLocked) st.fb += ' The green boxes are right.';
              st.fbKind = 'hint';
              playStudioAudio('try_again_clue');
            }
            renderCurrentScreen();
          };
        }
      } else {
        // step 2 shows the sentences as the learner placed them
        const ordered = st.slotIds.map((id) => itemsById[id]).filter(Boolean);
        const shuffledRoles = orderedOptions('para_arch_roles_' + scr.id, scr.roleOptions, scr);
        const lockedRoles = new Set(
          ordered.filter((it) => st.rolesPicked[it.id] === it.role).map((it) => it.role)
        );
        const remainingRoles = shuffledRoles.filter((r) => !lockedRoles.has(r));

        const renderRoleRow = (item) => {
          const picked = st.rolesPicked[item.id];
          const isRight = picked === item.role;
          const isWrong = Boolean(picked) && !isRight;
          return `
            <div class="pa-role-drop ${isRight ? 'is-ok' : (isWrong ? 'is-wrong' : '')}"
              data-item="${esc(item.id)}" data-locked="${isRight ? '1' : '0'}" ${isRight ? '' : 'role="button" tabindex="0"'} aria-label="${esc(item.text)}">
              <div class="pa-role-sent">${esc(item.text)}</div>
              <div class="pa-role-slot ${isRight ? 'is-ok' : (isWrong ? 'is-wrong' : '')}">
                ${isRight ? '✓ ' + esc(picked) : (isWrong ? esc(picked) + ' — try another' : 'Drop job here')}
              </div>
            </div>
          `;
        };

        host.innerHTML = `
          <div class="pa-grid pa-grid-tags">
            <div class="pa-col">
              <div class="pa-para-group">
                <div class="pa-para-head">${esc(heads[0])}</div>
                <div class="pa-role-list">
                  ${renderRoleRow(ordered[0])}
                  ${renderRoleRow(ordered[1])}
                </div>
              </div>
              <div class="pa-para-group">
                <div class="pa-para-head">${esc(heads[1])}</div>
                <div class="pa-role-list">
                  ${renderRoleRow(ordered[2])}
                  ${renderRoleRow(ordered[3])}
                </div>
              </div>
            </div>
            <div class="pa-col">
              ${scr.image ? `<button type="button" class="pa-photo-btn" id="paZoomBtn" aria-label="Show the picture bigger"><img class="pa-photo" src="${esc(scr.image)}" alt="${esc(scr.imageAlt || '')}" /><span class="pa-zoom-hint">🔍 Bigger</span></button>` : ''}
              <div class="pa-col-title">Sentence jobs</div>
              <div class="pa-pool" id="paRolePool">
                ${remainingRoles.map((r) => `
                  <button type="button" class="pa-role-chip ${st.selectedRole === r ? 'is-selected' : ''}" data-role="${esc(r)}">${esc(r)}</button>
                `).join('')}
              </div>
            </div>
          </div>
        `;

        const assignRole = (id, role) => {
          const item = itemsById[id];
          if (!item || st.rolesPicked[id] === item.role) return;
          st.rolesPicked[id] = role;
          st.selectedRole = null;
          if (role === item.role) {
            const allTagged = scr.items.every((it) => st.rolesPicked[it.id] === it.role);
            if (allTagged) {
              st.done = true;
              st.fb = 'Spot on! Every sentence now has a clear job in its paragraph.';
              st.fbKind = 'ok';
              playStudioAudio('praise_spot_on');
              telemetry.track({
                stage_id: scr.stage_id,
                activity_id: scr.id,
                objective_id: scr.objective_id,
                action_type: 'attempt_submitted',
                attempt_number: 1,
                is_correct: true,
                duration_ms: elapsedMs(scr.id)
              });
            } else {
              st.fb = null;
            }
          } else {
            st.fb = item.roleHint || 'Read the sentence again: what job does it do?';
            telemetry.track({
              stage_id: scr.stage_id,
              activity_id: scr.id + '_jobs',
              objective_id: scr.objective_id,
              action_type: 'attempt_submitted',
              is_correct: false,
              misconception_code: scr.roleMisconception || 'ERR_PARA_JOB_SWAP',
              response_payload: { sentence: item.id, picked: role },
              duration_ms: elapsedMs(scr.id)
            });
            st.fbKind = 'hint';
            playStudioAudio('try_again_clue');
          }
          renderCurrentScreen();
        };

        attachPointerDrag(
          Array.from(host.querySelectorAll('.pa-role-chip')),
          Array.from(host.querySelectorAll('.pa-role-drop')),
          (srcEl, targetEl) => {
            assignRole(targetEl.dataset.item, srcEl.dataset.role);
          },
          (srcEl) => {
            const r = srcEl.dataset.role;
            st.selectedRole = (st.selectedRole === r) ? null : r;
            renderCurrentScreen();
          }
        );

        host.querySelectorAll('.pa-role-drop').forEach((row) => {
          row.onkeydown = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); kbdUsed = true; row.click(); } };
          row.onclick = () => {
            if (row.dataset.locked === '1') return;
            if (st.selectedRole) {
              assignRole(row.dataset.item, st.selectedRole);
            }
          };
        });
      }

      // A4.12: the picture opens full width over the task, so its numbers can be read; Close or Escape returns
      const zb = body.querySelector('#paZoomBtn');
      if (zb) zb.onclick = () => { st.zoom = true; renderCurrentScreen(); };
      if (st.zoom && scr.image) {
        host.insertAdjacentHTML('beforeend', `<div class="pa-zoom" role="dialog" aria-label="${esc(scr.imageAlt || '')}"><img src="${esc(scr.image)}" alt="${esc(scr.imageAlt || '')}" /><button type="button" class="btn btn-primary" id="paZoomClose">Close</button></div>`);
        const close = () => { st.zoom = false; renderCurrentScreen(); const b = document.getElementById('paZoomBtn'); if (b) b.focus({ preventScroll: true }); };
        const cb = host.querySelector('#paZoomClose');
        cb.onclick = close;
        cb.onkeydown = (ev) => { if (ev.key === 'Escape') close(); };
        cb.focus({ preventScroll: true });
      }
      const fbBox = body.querySelector('#paraArchFb');
      if (st.fb) {
        fbBox.innerHTML = `<div class="feedback-box ${st.fbKind === 'ok' ? 'ok' : 'hint'}"><span>${st.fbKind === 'ok' ? '✓' : '💡'}</span><div>${esc(st.fb)}</div></div>`;
      }
      if (st.done && addModelAudio) addModelAudio(fbBox, scr.modelAudio, scr.id);
      restoreKeyboardFocus(body, st);   // A7.3: the four sentences, said by the teacher
    }

    function renderClauseCombiner(body, scr) {
      startTimer(scr.id);
      if (!STATE.punctLab[scr.id]) {
        STATE.punctLab[scr.id] = { rIdx: 0, toggled: {}, pickedLinker: null, solvedRounds: {}, attempts: 0, done: false, fb: null, fbKind: null };
      }
      const st = STATE.punctLab[scr.id];
      const rounds = scr.rounds || [];
      const cur = rounds[st.rIdx] || rounds[0];
      const doneCount = Object.keys(st.solvedRounds).length;
      const slots = global.LessonKit ? global.LessonKit.slotsHtml(doneCount, rounds.length, 'Sentence rounds') : '';

      body.innerHTML = `
        <div class="screen-head">
          <span class="stage-badge badge-core">${esc(scr.badge)}</span>
          ${slots}
        </div>
        <h2 class="screen-title">${esc(scr.title)}</h2>
        <p class="task-line">${esc(cur.cue || scr.cue)}</p>
        <div class="cc-panel" id="ccPanel"></div>
        <div id="ccFb"></div>
      `;

      const panel = body.querySelector('#ccPanel');
      if (cur.mode === 'repair') {
        const roundSolved = Boolean(st.solvedRounds[cur.id]);
        panel.innerHTML = `
          <p class="q-prompt-lg">${esc(cur.instruction)}</p>
          <div class="cc-tokens">
            ${(cur.tokens || []).map((tok) => {
              const active = Boolean(st.toggled[tok.id]);
              const shown = roundSolved ? tok.good : (active ? (tok.needsFix ? tok.good : (tok.alt || tok.good)) : tok.bad);
              const cls = roundSolved ? 'is-ok' : (active ? 'is-edited' : 'is-plain');
              return `<button type="button" class="cc-tok ${cls}" data-tid="${esc(tok.id)}" aria-pressed="${active ? 'true' : 'false'}" ${roundSolved ? 'disabled' : ''}>${esc(shown)}</button>`;
            }).join(' ')}
          </div>
          <div class="cc-actions">
            ${!roundSolved
              ? `<button type="button" class="btn btn-primary" id="ccCheckBtn">Check</button>`
              : st.rIdx < rounds.length - 1
                ? `<button type="button" class="btn btn-primary" id="ccNextBtn">Next Sentence →</button>`
                : ''}
          </div>
        `;
        panel.querySelectorAll('.cc-tok').forEach((btn) => {
          btn.onclick = () => {
            const tid = btn.dataset.tid;
            st.toggled[tid] = !st.toggled[tid];
            st.fb = null;
            renderCurrentScreen();
          };
        });
        const chk = panel.querySelector('#ccCheckBtn');
        if (chk) {
          chk.onclick = () => {
            st.attempts += 1;
            const missed = (cur.tokens || []).find((tok) => Boolean(tok.needsFix) !== Boolean(st.toggled[tok.id]));
            const ok = !missed;
            telemetry.track({
              stage_id: scr.stage_id,
              activity_id: `${scr.id}_${cur.id}`,
              objective_id: scr.objective_id,
              action_type: 'attempt_submitted',
              attempt_number: st.attempts,
              is_correct: ok,
              misconception_code: ok ? null : (missed.needsFix ? 'ERR_MISSED_CAPITAL_OR_STOP' : 'ERR_OVER_CORRECTION'),
              duration_ms: elapsedMs(scr.id)
            });
            if (ok) {
              st.solvedRounds[cur.id] = true;
              st.fb = 'Clean punctuation and capitals! Tap Next Sentence.';
              st.fbKind = 'ok';
              playStudioAudio('praise_spot_on');
            } else {
              st.fb = missed.hint || 'Read the sentence again. Which words need a capital or a full stop?';
              st.fbKind = 'hint';
              playStudioAudio('try_again_clue');
            }
            renderCurrentScreen();
          };
        }
        const nxt = panel.querySelector('#ccNextBtn');
        if (nxt) {
          nxt.onclick = () => {
            st.rIdx += 1;
            st.fb = null;
            renderCurrentScreen();
          };
        }
      } else {
        const pickedOpt = (cur.options || []).find((o) => o.linker === st.pickedLinker);
        const preview = pickedOpt ? pickedOpt.preview : `${cur.factA}, [ ___ ] ${cur.factB}`;
        panel.innerHTML = `
          <p class="q-prompt-lg">${esc(cur.instruction)}</p>
          <div class="cc-fact-pair">
            <div class="cc-fact-card">${esc(cur.factA)}</div>
            <span class="cc-plus">+</span>
            <div class="cc-fact-card">${esc(cur.factB)}</div>
          </div>
          <div class="cc-preview-box">${esc(preview)}</div>
          <div class="options-col cc-linker-opts" id="ccLinkerOpts"></div>
        `;
        const lCol = panel.querySelector('#ccLinkerOpts');
        orderedOptions(scr.id + '_' + cur.id, cur.options, cur).forEach((opt) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'opt-btn';
          if (st.pickedLinker === opt.linker) b.classList.add(opt.isCorrect ? 'correct' : 'wrong');
          b.disabled = Boolean(st.solvedRounds[cur.id]);
          b.innerHTML = `<span class="opt-btn-inner"><span class="opt-svg-icon">${getSvgIcon(opt.isCorrect && st.solvedRounds[cur.id] ? 'check' : 'spark')}</span><span>Linker: <strong>${esc(opt.linker)}</strong></span></span>`;
          b.onclick = () => {
            st.attempts += 1;
            st.pickedLinker = opt.linker;
            const ok = Boolean(opt.isCorrect);
            telemetry.track({
              stage_id: scr.stage_id,
              activity_id: `${scr.id}_${cur.id}`,
              objective_id: scr.objective_id,
              action_type: 'attempt_submitted',
              attempt_number: st.attempts,
              is_correct: ok,
              misconception_code: ok ? null : (opt.misconception || null),
              duration_ms: elapsedMs(scr.id)
            });
            if (ok) {
              st.solvedRounds[cur.id] = true;
              st.done = true;
              st.fb = opt.feedback;
              st.fbKind = 'ok';
              playStudioAudio('praise_spot_on');
            } else {
              st.fb = opt.hint;
              st.fbKind = 'hint';
              playStudioAudio('try_again_clue');
            }
            renderCurrentScreen();
          };
          lCol.appendChild(b);
        });
      }

      if (st.fb) {
        body.querySelector('#ccFb').innerHTML = `<div class="feedback-box ${esc(st.fbKind)}"><span>${st.fbKind === 'ok' ? '🌟' : '💡'}</span><div>${esc(st.fb)}</div></div>`;
      }
      if (st.fbKind === 'ok' && addModelAudio) addModelAudio(body.querySelector('#ccFb'), cur.modelAudio, scr.id + ':' + cur.id);   // A7.3: the repaired sentence
    }

    function renderRedPenClinic(body, scr) {
      startTimer(scr.id);
      if (!STATE.redPen[scr.id]) {
        STATE.redPen[scr.id] = { activeId: 'e1', stepByBug: {}, codePicked: {}, fixed: {}, fb: null, fbKind: null, done: false };
      }
      const st = STATE.redPen[scr.id];
      const bugs = scr.bugs || [];
      const fixedCount = Object.keys(st.fixed).length;
      const slots = global.LessonKit ? global.LessonKit.slotsHtml(fixedCount, bugs.length, 'Errors repaired') : '';
      const activeBug = bugs.find((b) => b.id === st.activeId) || bugs[0];
      const activeDone = Boolean(st.fixed[activeBug.id]);
      const step = st.stepByBug[activeBug.id] || 'code';

      body.innerHTML = `
        <div class="screen-head">
          <span class="stage-badge badge-core">${esc(scr.badge)}</span>
          ${slots}
        </div>
        <h2 class="screen-title">${esc(scr.title)}</h2>
        <p class="task-line">${esc(scr.cue)}</p>
        <div class="rp-split">
          <div class="rp-paper">
            <div class="rp-paper-label">Tap a highlighted mistake:</div>
            <div class="rp-draft">
              ${(scr.sentenceParts || []).map((part) => {
                if (part.type === 'text') return `<span>${esc(part.text)}</span>`;
                const bDef = bugs.find((b) => b.id === part.id);
                const isFix = Boolean(st.fixed[part.id]);
                const isAct = st.activeId === part.id;
                const txt = isFix ? st.fixed[part.id] : part.bad;
                return `<button type="button" class="rp-err-chip ${isFix ? 'is-fixed' : 'is-bad'} ${isAct ? 'is-active' : ''}" data-eid="${esc(part.id)}">${esc(txt)}${isFix && bDef ? ` <sup>${esc(bDef.code)}</sup>` : ''}</button>`;
              }).join('')}
            </div>
          </div>
          <div class="rp-clinic-panel" id="rpClinicPanel"></div>
        </div>
        <div id="rpFb"></div>
      `;

      body.querySelectorAll('.rp-err-chip').forEach((btn) => {
        btn.onclick = () => {
          st.activeId = btn.dataset.eid;
          st.fb = null;
          renderCurrentScreen();
        };
      });

      const panel = body.querySelector('#rpClinicPanel');
      if (activeDone) {
        panel.innerHTML = `<div class="feedback-box ok"><span>✓</span><div>Fixed <strong>${esc(activeBug.bad)}</strong> → <strong>${esc(st.fixed[activeBug.id])}</strong> (${esc(activeBug.code)}). Tap another highlighted mistake.</div></div>`;
      } else if (step === 'code') {
        panel.innerHTML = `
          <div class="rp-step-head">Step 1: What kind of mistake is "<strong>${esc(activeBug.bad)}</strong>"?</div>
          <div class="rp-code-row">
            ${[
              { code: 'P', label: 'P • Punctuation / Capital' },
              { code: 'SP', label: 'SP • Spelling' },
              { code: 'G', label: 'G • Grammar / Plural' }
            ].map((c) => `
              <button type="button" class="rp-code-btn ${st.codePicked[activeBug.id] === c.code ? 'is-picked' : ''}" data-code="${c.code}">${esc(c.label)}</button>
            `).join('')}
          </div>
        `;
        panel.querySelectorAll('.rp-code-btn').forEach((btn) => {
          btn.onclick = () => {
            const picked = btn.dataset.code;
            st.codePicked[activeBug.id] = picked;
            if (picked === activeBug.code) {
              st.stepByBug[activeBug.id] = 'fix';
              st.fb = `Spot on! That is a ${picked} mistake. Now choose the clean repair.`;
              st.fbKind = 'ok';
              playStudioAudio('praise_spot_on');
            } else {
              st.fb = (activeBug.codeHints && activeBug.codeHints[picked]) || activeBug.codeHint || 'Look at the word again: is it a capital, a spelling or a grammar mistake?';
              st.fbKind = 'hint';
              playStudioAudio('try_again_clue');
            }
            renderCurrentScreen();
          };
        });
      } else {
        panel.innerHTML = `<div class="rp-step-head">Step 2 (${esc(activeBug.code)}): Choose the clean replacement for "<strong>${esc(activeBug.bad)}</strong>":</div><div class="options-col" id="rpFixOpts"></div>`;
        const fCol = panel.querySelector('#rpFixOpts');
        st.fixMisses = st.fixMisses || {};
        st.fixTried = st.fixTried || {};
        const misses = st.fixMisses[activeBug.id] || 0;
        const tried = st.fixTried[activeBug.id] || [];
        orderedOptions('rp_fix_' + activeBug.id, activeBug.options, activeBug).forEach((opt) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'opt-btn' + (tried.includes(opt.text) ? ' wrong' : '') + (opt.isCorrect && misses >= 2 ? ' opt-glow' : '');
          b.disabled = tried.includes(opt.text);
          b.textContent = opt.text;
          b.onclick = () => {
            const ok = Boolean(opt.isCorrect);
            if (ok) {
              st.fixed[activeBug.id] = opt.text;
              const nextOpen = bugs.find((x) => !st.fixed[x.id]);
              if (nextOpen) {
                st.activeId = nextOpen.id;
                st.fb = opt.feedback + ' The next mistake is ready.';
              } else {
                st.done = true;
                st.fb = 'Sharp editing! All three mistakes (P, SP, G) are fixed.';
                telemetry.track({
                  stage_id: scr.stage_id,
                  activity_id: scr.id,
                  objective_id: scr.objective_id,
                  action_type: 'attempt_submitted',
                  attempt_number: 1,
                  is_correct: true,
                  duration_ms: elapsedMs(scr.id)
                });
              }
              st.fbKind = 'ok';
              playStudioAudio('praise_spot_on');
            } else {
              st.fixMisses[activeBug.id] = (st.fixMisses[activeBug.id] || 0) + 1;
              st.fixTried[activeBug.id] = (st.fixTried[activeBug.id] || []).concat(opt.text);
              st.fb = st.fixMisses[activeBug.id] >= 2 ? (opt.hint + ' The right fix is glowing.') : opt.hint;
              st.fbKind = 'hint';
              telemetry.track({
                stage_id: scr.stage_id,
                activity_id: `${scr.id}_${activeBug.id}`,
                objective_id: scr.objective_id,
                action_type: 'attempt_submitted',
                is_correct: false,
                misconception_code: opt.misconception || null,
                duration_ms: elapsedMs(scr.id)
              });
              playStudioAudio('try_again_clue');
            }
            renderCurrentScreen();
          };
          fCol.appendChild(b);
        });
      }

      if (st.fb) {
        body.querySelector('#rpFb').innerHTML = `<div class="feedback-box ${esc(st.fbKind)}"><span>${st.fbKind === 'ok' ? '🌟' : '💡'}</span><div>${esc(st.fb)}</div></div>`;
      }
      if (st.done && addModelAudio) addModelAudio(body.querySelector('#rpFb'), scr.modelAudio, scr.id);   // A7.3: the clean sentence
    }

    function renderWritingWorkshopScreen(body, scr) {
      startTimer(scr.id);
      const modelScr = getScreenDef('scr_model_read');
      body.innerHTML = `
        <div class="screen-head">
          <span class="stage-badge badge-core">${esc(scr.badge)}</span>
        </div>
        <h2 class="screen-title">${esc(scr.title)}</h2>
        <p class="task-line">${esc(scr.cue)}</p>
        <div id="writingWorkshopHost"></div>
      `;
      const wwCfg = global.EW5_U3_WRITING_CONFIG || global.WRITING_WORKSHOP_CONFIG;
      if (!STATE.wwState && wwCfg) {
        STATE.wwState = {
          step: 1,
          selectedFactId: null,
          placed: {},
          planFb: null,
          planFbKind: null,
          headline: (wwCfg.headlines && wwCfg.headlines[0]) || wwCfg.title || 'Undersea Highway: The Channel Tunnel',
          authorName: '',
          p1: '',
          p2: '',
          activeIssueKey: null,
          checks: {},
          dismissedWords: [],
          published: false,
          submitStatus: null
        };
      }
      const host = body.querySelector('#writingWorkshopHost');
      if (global.WritingWorkshop && wwCfg && host) {
        const taskLine = body.querySelector('.task-line');
        global.WritingWorkshop.mount(host, wwCfg, {
          state: STATE.wwState,
          onStep: (n) => { if (taskLine && scr.cueSteps && scr.cueSteps[n - 1]) taskLine.textContent = scr.cueSteps[n - 1]; },
          modelReaderCfg: modelScr ? modelScr.readerConfig : null,
          // Revise & Edit: an answer revealed after two tries is logged for the teacher (telemetry hint_requested).
          onSupport: (ev) => {
            telemetry.track({
              stage_id: scr.stage_id,
              activity_id: scr.id,
              objective_id: scr.objective_id,
              action_type: 'hint_requested',
              used_hint: true,
              response_payload: { level: ev.level, paragraph: ev.para, code: ev.code, rule: ev.title, word: ev.word, source: ev.source }
            });
          },
          onPublish: (payload) => {
            STATE.wwPublished = true;
            STATE.wwPayload = payload;
            playStudioAudio('praise_spot_on');
            telemetry.track({
              stage_id: scr.stage_id,
              activity_id: scr.id,
              objective_id: scr.objective_id,
              action_type: 'attempt_submitted',
              attempt_number: 1,
              is_correct: true,
              duration_ms: elapsedMs(scr.id),
              response_payload: {
                words: payload.analytics ? payload.analytics.words : 0,
                topicPct: payload.analytics ? payload.analytics.topicPct : 0,
                answersRevealed: payload.revisionSupport ? payload.revisionSupport.answersRevealed : 0,
                hintsOpened: payload.revisionSupport ? payload.revisionSupport.hintsOpened : 0
              }
            });
            refreshFooterNextCue(scr);
          }
        });
      }
    }

    // "3 tunnels / under the sea" → one sentence: a capital (or the number) first, a full stop last,
    // three tunnels (plural), under the sea, and a plural verb (There are …, … run / go / lie …).
    // O4 check: a sentence from the note "3 tunnels / under the sea". Each part is scored
    // on its own so the teacher report shows why an answer passed or failed (data: scr.scoring).
    const MT_BASE = 'go|run|lie|pass|travel|carry|build|dig|sit|cross|stretch|exist|connect|join';
    const MT_FINITE = new RegExp('\\b(are|were|is|was|has|have|had|run|ran|go|went|lie|lay|pass|passed|travel|travelled|sit|sat|cross|crossed|stretch|stretched|exist|existed|connect|connected|join|joined|carry|carried|dig|dug|build|built)\\b');
    function scoreMastType(val) {
      const raw = String(val || '').trim();
      const low = raw.toLowerCase().replace(/\s+/g, ' ');
      const words = low.replace(/[.!?,]/g, ' ').trim().split(' ').filter(Boolean);
      const last = words[words.length - 1] || '';
      const checks = {
        capital: /^([A-Z]|3\b)/.test(raw),
        fullStop: /[.!]$/.test(raw) && !/\//.test(raw),
        number: /\b(three|3)\s+(\w+\s+)?tunnels\b/.test(low),
        place: /\bunder (the )?(sea|english channel|channel)\b/.test(low),
        verb: MT_FINITE.test(low)
          && !new RegExp('\\b(are|is|were|was) (' + MT_BASE + ')\\b').test(low)      // "are go"
          && !/\bthere (is|was) (three|3)\b/.test(low)                                // "there is three"
          && !/\btunnels (is|was|runs|goes|lies|passes|has|sits|crosses)\b/.test(low)  // "tunnels is"
          && !new RegExp('^(are|is|were|was|has|have|' + MT_BASE + ')$').test(last)  // "under the sea are."
      };
      return { ok: Object.values(checks).every(Boolean), checks };
    }
    function validateMastType(val) { return scoreMastType(val).ok; }

    function renderMastType(body, scr) {
      startTimer(scr.id);
      if (!STATE.mastType[scr.id]) {
        STATE.mastType[scr.id] = { text: '', attempted: false, solved: false };
      }
      const st = STATE.mastType[scr.id];
      body.innerHTML = `
        <div class="screen-head">
          <span class="stage-badge badge-mastery">${esc(scr.badge)}</span>
        </div>
        <h2 class="screen-title">${esc(scr.title)}</h2>
        <p class="task-line">${esc(scr.cue)}</p>
        <div class="mcq-single-wrap">
          <p class="q-prompt-lg">${esc(scr.prompt)}</p>
          <div class="mt-note-card">${esc(scr.noteLabel || 'Note:')} <strong>${esc(scr.roughNote)}</strong></div>
          <div class="mt-input-row">
            <input id="mtInput" type="text" class="mt-input" value="${esc(st.text)}" placeholder="${esc(scr.examplePlaceholder || '')}" ${st.attempted ? 'disabled' : ''} aria-label="Corrected sentence input" />
            <button type="button" class="btn btn-primary" id="mtSubmitBtn" ${st.attempted ? 'disabled' : ''}>Submit Sentence</button>
          </div>
          <div id="mtFb"></div>
        </div>
      `;
      const inp = body.querySelector('#mtInput');
      if (inp) {
        inp.oninput = () => { st.text = inp.value; };
      }
      const sub = body.querySelector('#mtSubmitBtn');
      if (sub) {
        sub.onclick = () => {
          if (st.attempted) return;
          const val = (inp ? inp.value : st.text).trim();
          if (!val) return;
          st.text = val;
          const scored = scoreMastType(val);
          const ok = scored.ok;
          st.attempted = true;
          st.solved = ok;
          STATE.mcq[scr.id] = { attempts: 1, locked: true, solved: ok };   // the mastery gate counts it like an mcq
          telemetry.track({
            stage_id: scr.stage_id,
            activity_id: scr.id,
            objective_id: scr.objective_id,
            action_type: 'attempt_submitted',
            attempt_number: 1,
            is_correct: ok,
            duration_ms: elapsedMs(scr.id),
            response_payload: { typed: val, checks: scored.checks }
          });
          renderCurrentScreen();
        };
      }
      if (st.attempted) {
        body.querySelector('#mtFb').innerHTML = `<div class="feedback-box neutral"><span>📝</span><div>Response recorded. Tap Continue for your next check.</div></div>`;
      }
    }

    E.registerScreen('para_architect', { render: renderParaArchitect, isReady: (scr) => Boolean(STATE.paraArch[scr.id] && STATE.paraArch[scr.id].done) });
    E.registerScreen('clause_combiner', { render: renderClauseCombiner, isReady: (scr) => Boolean(STATE.punctLab[scr.id] && STATE.punctLab[scr.id].done) });
    E.registerScreen('red_pen_clinic', { render: renderRedPenClinic, isReady: (scr) => Boolean(STATE.redPen[scr.id] && STATE.redPen[scr.id].done) });
    E.registerScreen('writing_workshop', { render: renderWritingWorkshopScreen, isReady: () => Boolean(STATE.wwPublished) });
    E.registerScreen('mast_type', { render: renderMastType, isReady: (scr) => Boolean(STATE.mastType[scr.id] && STATE.mastType[scr.id].attempted) });
  });
})(window);
