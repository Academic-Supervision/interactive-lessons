/* Ajyal SCORM 1.2 bridge v2.0.1 (shared source: .agents/skills/lab-module-skill/scripts/scorm.js; copy with scripts/sync_shared.py).
   Talks to the LMS at four moments only (ARCHITECTURE §4.14): start, save point, final report, exit.
   No timers, no commit per question. Silent when there is no LMS. Nothing here is ever shown to the student. */
(function () {
  var VERSION = '2.0.1';
  var LIMIT = 4096;                                  // SCORM 1.2 CMIString4096 (suspend_data)
  var BANDS = { achieved: 85, developing: 45 };      // PEDAGOGY A6: green ≥ 85, amber 45–84, red < 45

  function find(w) {
    var n = 0;
    while (w && n < 12) {
      try { if (w.API) return w.API; } catch (e) {}
      if (!w.parent || w.parent === w) break;
      w = w.parent;
      n++;
    }
    return null;
  }
  var api = find(window);
  if (!api && window.opener) api = find(window.opener);

  var on = false, done = false, review = false, reported = false, fin = false, lastError = '';
  function g(k) { try { return api ? String(api.LMSGetValue(k) || '') : ''; } catch (e) { return ''; } }
  function s(k, v) {
    try {
      if (!api) return false;
      var r = api.LMSSetValue(k, String(v));
      return r === true || String(r) === 'true';
    } catch (e) { return false; }
  }
  function c() { try { if (api) api.LMSCommit(''); } catch (e) {} }

  // Contact 1 — start
  try {
    if (api) {
      var r0 = api.LMSInitialize('');
      on = (r0 === true || String(r0) === 'true');
    }
  } catch (e) {}
  if (on) {
    var mode = g('cmi.core.lesson_mode');
    review = (mode === 'review' || mode === 'browse');
    var st = g('cmi.core.lesson_status');
    done = (st === 'completed' || st === 'passed');
    if (!done && !review) {
      s('cmi.core.lesson_status', 'incomplete');
      c();
    }
  }
  var writable = function () { return on && !review; };

  function studentName() {
    var n = g('cmi.core.student_name').trim();
    if (!n) return '';
    if (n.indexOf(',') > 0) {
      var p = n.split(',');
      n = (p[1] || '').trim() + ' ' + (p[0] || '').trim();
    }
    return n.replace(/\s+/g, ' ').trim();
  }

  var t0 = Date.now();
  function hhmmss(ms) {
    var t = Math.round(ms / 1000);
    var h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), x = t % 60;
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x;
  }

  function clampScore(v) {
    var n = Math.round(Number(v));
    if (!isFinite(n)) return null;
    return Math.max(0, Math.min(100, n));
  }

  // Colour band → SCORM objective status (PEDAGOGY A6)
  function band(score, attempted, affective) {
    if (!attempted) return { band: 'skipped', status: 'not attempted' };
    if (affective) return { band: 'done', status: 'completed' };
    if (score >= BANDS.achieved) return { band: 'achieved', status: 'passed' };
    if (score >= BANDS.developing) return { band: 'developing', status: 'incomplete' };
    return { band: 'needs-support', status: 'failed' };
  }

  // Build the report from an AjyalTelemetry snapshot (telemetry.getSnapshot()).
  // score = first-try final check %; mastered = first try or after the remedial loop.
  function buildReport(snap) {
    snap = snap || {};
    var fm = snap.final_mastery_report || null;
    var score = null;
    if (fm && Number(fm.initial_total) > 0) score = clampScore(100 * Number(fm.initial_score) / Number(fm.initial_total));
    var mastered = !!(fm && (fm.status === 'mastered_first_try' || fm.status === 'mastered_after_remedial'));
    var objectives = (snap.objectives || []).map(function (o) {
      var affective = o.type === 'affective';
      var attempted = affective ? o.status === 'internalized' : (Number(o.items_completed) > 0 && o.status !== 'not_started');
      return {
        id: String(o.code || o.objective_id || ''),
        score: (attempted && !affective) ? clampScore(o.mastery_pct) : null,
        attempted: attempted,
        affective: affective
      };
    });
    return { score: score, mastered: mastered, objectives: objectives };
  }

  window.SCORM = {
    version: VERSION,
    limit: LIMIT,
    bands: BANDS,
    band: band,
    buildReport: buildReport,
    active: function () { return on; },
    // true once the lesson is completed or passed (this session's report, or an earlier session); the player then
    // keeps later saves on the device only and offers no resume.
    done: function () { return on && done; },
    lastError: function () { return lastError; },
    name: studentName,

    // Contact 2 — save point. Never cuts the text: if it is too long nothing is written and false is returned,
    // so the player can save a smaller form instead.
    saveProgress: function (data, loc) {
      if (!writable()) return false;
      var str = typeof data === 'string' ? data : JSON.stringify(data || {});
      if (str.length > LIMIT) { lastError = 'suspend_data_too_long:' + str.length; return false; }
      var ok = s('cmi.suspend_data', str);
      if (loc) s('cmi.core.lesson_location', String(loc).slice(0, 255));
      c();
      return ok;
    },
    loadProgress: function () { return on ? g('cmi.suspend_data') : ''; },

    // Contact 3 — the final report, sent once per session: { score, mastered, objectives:[{ id, score, attempted, affective }] }
    report: function (rep) {
      if (!writable() || reported || !rep) return false;
      reported = true;
      var sc = clampScore(rep.score);
      if (sc !== null) {
        s('cmi.core.score.min', '0');
        s('cmi.core.score.max', '100');
        s('cmi.core.score.raw', String(sc));
      }
      var list = rep.objectives || [];
      for (var i = 0; i < list.length; i++) {
        var o = list[i], k = 'cmi.objectives.' + i + '.';
        var os = clampScore(o.score);
        s(k + 'id', String(o.id));
        if (o.attempted && !o.affective && os !== null) {
          s(k + 'score.min', '0');
          s(k + 'score.max', '100');
          s(k + 'score.raw', String(os));
        }
        s(k + 'status', band(os === null ? 0 : os, !!o.attempted, !!o.affective).status);
      }
      s('cmi.core.lesson_status', rep.mastered ? 'passed' : 'completed');
      done = true;
      c();
      return true;
    },

    // Legacy event (lessons built before v2.0.0): 'cert' marks completed when no report was sent. No other commits.
    ev: function (ev) {
      if (!writable()) return;
      if (ev === 'cert' && !done) {
        done = true;
        s('cmi.core.lesson_status', 'completed');
        c();
      }
    }
  };

  // Contact 4 — exit
  function finish() {
    if (!on || fin) return;
    fin = true;
    if (!review) {
      s('cmi.core.session_time', hhmmss(Date.now() - t0));
      s('cmi.core.exit', done ? '' : 'suspend');   // keep the save point when the learner leaves early
      c();
    }
    try { api.LMSFinish(''); } catch (e) {}
  }
  window.addEventListener('pagehide', finish);
  window.addEventListener('beforeunload', finish);
})();
