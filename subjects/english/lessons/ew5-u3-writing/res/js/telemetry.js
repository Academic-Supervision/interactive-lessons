/**
 * AjyalTelemetry SDK v3.0.0 — Objective-First Learning Telemetry & Teacher Mastery Report Engine
 * Works standalone (localStorage + Teacher Report Drawer) and inside LMS / SCORM 1.2 hosts
 * via window.parent.postMessage, without showing live numbers in the student lesson (PEDAGOGY.md A6).
 *
 * ONE SHARED SOURCE (2026-12-20): .agents/skills/lab-module-skill/assets/telemetry/telemetry.js, copied into
 * each lesson by scripts/sync_shared.py. Never edit a lesson's copy. It joins the four lesson copies that had
 * drifted apart: the grammar/EG10 line (v2.4 item scores for the save point, motivation) and the reading/writing
 * line (initial prediction, challenge unlocks).
 *
 * Per-lesson settings sit on the script tag, so the file itself stays identical in every lesson:
 *   <script src="js/telemetry.js" data-storage-key="ajyal_telemetry_EW5_U3_GRAM_P43_v2"
 *           data-demo-student="demo_stu_g5_01" data-mastery-stage="stage_7_mastery"></script>
 * Without them: the key is built from LESSON_DATA.meta.id, the demo id is "demo_student", the stage "stage_mastery".
 */
(function (global) {
  'use strict';

  const SCRIPT = document.currentScript;
  const CONFIG = (SCRIPT && SCRIPT.dataset) || {};
  let STORAGE_KEY = CONFIG.storageKey || '';

  function uuid() {
    if (global.crypto && typeof global.crypto.randomUUID === 'function') {
      return global.crypto.randomUUID();
    }
    return 'evt-' + Math.random().toString(36).slice(2, 10) + '-' + Date.now().toString(36);
  }

  class AjyalTelemetry {
    constructor(lessonMeta, objectives) {
      this.lessonId = lessonMeta.id;
      if (!STORAGE_KEY) STORAGE_KEY = 'ajyal_telemetry_' + String(lessonMeta.id || 'lesson').replace(/[^A-Za-z0-9]+/g, '_');
      this.lessonMeta = lessonMeta;
      this.objectives = objectives;
      this.sessionId = 'sess_' + Date.now().toString(36);
      this.studentId = this.resolveStudentId();
      this.events = [];
      this.affectiveChoice = null;
      this.adaptiveTriggers = [];
      this.motivation = { stars: 0, likes: 0, streak: 0, best_streak: 0 };
      this.initialPrediction = null;
      this.finalMasteryReport = null;
      this.listeners = [];
      this.loadFromStorage();
    }

    resolveStudentId() {
      try {
        const params = new URLSearchParams(global.location.search);
        if (params.get('student_id')) return params.get('student_id');
        if (global.parent && global.parent !== global && global.parent.AJYAL_USER_ID) {
          return String(global.parent.AJYAL_USER_ID);
        }
      } catch (e) {
        // Cross-origin guard
      }
      return CONFIG.demoStudent || 'demo_student';
    }

    loadFromStorage() {
      try {
        const raw = global.localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.events)) this.events = parsed.events;
        if (parsed.affectiveChoice) this.affectiveChoice = parsed.affectiveChoice;
        if (Array.isArray(parsed.adaptiveTriggers)) this.adaptiveTriggers = parsed.adaptiveTriggers;
        if (parsed.motivation) this.motivation = parsed.motivation;
        if (parsed.initialPrediction) this.initialPrediction = parsed.initialPrediction;
        if (parsed.finalMasteryReport) this.finalMasteryReport = parsed.finalMasteryReport;
      } catch (e) {}
    }

    saveToStorage() {
      try {
        global.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            lessonId: this.lessonId,
            sessionId: this.sessionId,
            events: this.events,
            affectiveChoice: this.affectiveChoice,
            adaptiveTriggers: this.adaptiveTriggers,
            motivation: this.motivation,
            initialPrediction: this.initialPrediction,
            finalMasteryReport: this.finalMasteryReport,
            updatedAt: new Date().toISOString()
          })
        );
      } catch (e) {}
    }

    reset() {
      this.events = [];
      this.affectiveChoice = null;
      this.adaptiveTriggers = [];
      this.motivation = { stars: 0, likes: 0, streak: 0, best_streak: 0 };
      this.initialPrediction = null;
      this.finalMasteryReport = null;
      this.sessionId = 'sess_' + Date.now().toString(36);
      try {
        global.localStorage.removeItem(STORAGE_KEY);
      } catch (e) {}
      this.notify();
    }

    setInitialPrediction(choiceText) {
      this.initialPrediction = choiceText;
      this.saveToStorage();
      this.notify();
    }

    setFinalMasteryResult(report) {
      this.finalMasteryReport = {
        status: report.status || 'not_mastered',
        initial_score: Number(report.initial_score || 0),
        initial_total: Number(report.initial_total || 3),
        remedial_completed: Boolean(report.remedial_completed),
        recheck_passed: report.recheck_passed === undefined ? null : Boolean(report.recheck_passed),
        missed_objectives: Array.isArray(report.missed_objectives) ? report.missed_objectives.slice() : [],
        flagged_needs_support: report.status === 'not_mastered',
        recorded_at: new Date().toISOString()
      };
      this.saveToStorage();
      this.track({
        stage_id: report.stage_id || CONFIG.masteryStage || 'stage_mastery',
        activity_id: 'final_mastery_report',
        action_type:
          this.finalMasteryReport.status === 'not_mastered'
            ? 'MASTERY_UNMET_REPORTED'
            : 'MASTERY_VERIFIED',
        is_correct: this.finalMasteryReport.status !== 'not_mastered',
        response_payload: this.finalMasteryReport
      });
    }

    subscribe(fn) {
      this.listeners.push(fn);
      return () => {
        this.listeners = this.listeners.filter((x) => x !== fn);
      };
    }

    notify() {
      const snapshot = this.getSnapshot();
      this.listeners.forEach((fn) => fn(snapshot, this.events));
    }

    awardMotivation({ stars = 0, likes = 0, resetStreak = false, incrementStreak = false }) {
      this.motivation.stars += stars;
      this.motivation.likes += likes;
      if (resetStreak) this.motivation.streak = 0;
      if (incrementStreak) {
        this.motivation.streak += 1;
        if (this.motivation.streak > this.motivation.best_streak) {
          this.motivation.best_streak = this.motivation.streak;
        }
      }
      this.saveToStorage();
      this.notify();
    }

    // v2.4: best score per item, by objective, for the mission save point: { objective_id: { activity_id: 1 | 0.65 | 0 | 'a' } }
    itemScores() {
      const out = {};
      this.events.forEach((ev) => {
        if (!ev.objective_id) return;
        const o = (out[ev.objective_id] = out[ev.objective_id] || {});
        if (ev.action_type === 'affective_reflection_submitted') { o[ev.activity_id] = 'a'; return; }
        if (ev.action_type !== 'attempt_submitted') return;
        const sc = ev.is_correct ? (ev.attempt_number === 1 && !ev.used_hint ? 1 : 0.65) : 0;
        if (o[ev.activity_id] === undefined || sc > o[ev.activity_id]) o[ev.activity_id] = sc;
      });
      return out;
    }

    // v2.4: put saved item scores back (resumed mission), so getSnapshot() and the LMS report cover the whole lesson.
    restoreItemScores(map) {
      Object.keys(map || {}).forEach((objId) => {
        Object.keys(map[objId] || {}).forEach((act) => {
          const v = map[objId][act];
          this.events.push(v === 'a'
            ? { objective_id: objId, activity_id: act, action_type: 'affective_reflection_submitted', restored: true, duration_ms: 0 }
            : { objective_id: objId, activity_id: act, action_type: 'attempt_submitted', attempt_number: v === 1 ? 1 : 2,
                used_hint: v !== 1, is_correct: v > 0, restored: true, duration_ms: 0 });
        });
      });
      this.notify();
    }

    track(payload) {
      const evt = {
        event_id: uuid(),
        student_id: this.studentId,
        lesson_id: this.lessonId,
        session_id: this.sessionId,
        stage_id: payload.stage_id || 'unknown',
        activity_id: payload.activity_id || 'general',
        objective_id: payload.objective_id || null,
        objective_type: payload.objective_type || this.getObjectiveType(payload.objective_id),
        action_type: payload.action_type || 'interaction',
        attempt_number: payload.attempt_number ?? null,
        used_hint: Boolean(payload.used_hint),
        is_correct: payload.is_correct === undefined ? null : Boolean(payload.is_correct),
        misconception_code: payload.misconception_code || null,
        response_payload: payload.response_payload || null,
        duration_ms: payload.duration_ms ?? 0,
        timestamp: new Date().toISOString()
      };

      this.events.push(evt);
      if (evt.action_type === 'affective_reflection_submitted' && evt.response_payload) {
        this.affectiveChoice = evt.response_payload;
      }
      if ((evt.action_type === 'adaptive_scaffold_triggered' || evt.action_type === 'adaptive_challenge_unlocked') && evt.response_payload) {
        this.adaptiveTriggers.push(evt.response_payload);
      }
      this.saveToStorage();
      this.emitToPlatform(evt);
      this.notify();
      return evt;
    }

    getObjectiveType(objectiveId) {
      const found = this.objectives.find((o) => o.id === objectiveId);
      return found ? found.type : null;
    }

    getSnapshot() {
      const byObj = {};
      this.objectives.forEach((obj) => {
        byObj[obj.id] = {
          objective_id: obj.id,
          code: obj.code,
          type: obj.type,
          title_en: obj.title_en,
          title_ar: obj.title_ar,
          attempts_total: 0,
          items_seen: new Set(),
          item_best: {},
          hints_used: 0,
          misconceptions: {},
          total_duration_ms: 0,
          status: 'not_started',
          mastery_pct: 0
        };
      });

      this.events.forEach((ev) => {
        if (!ev.objective_id || !byObj[ev.objective_id]) return;
        const rec = byObj[ev.objective_id];
        rec.total_duration_ms += Number(ev.duration_ms || 0);

        if (ev.action_type === 'hint_requested') rec.hints_used += 1;

        if (ev.action_type === 'affective_reflection_submitted') {
          rec.attempts_total += 1;
          rec.items_seen.add(ev.activity_id);
          rec.item_best[ev.activity_id] = 1.0;
          rec.status = 'internalized';
          rec.mastery_pct = 100;
          return;
        }

        if (ev.action_type === 'attempt_submitted') {
          rec.attempts_total += 1;
          rec.items_seen.add(ev.activity_id);
          if (ev.used_hint) rec.hints_used += 1;
          if (ev.misconception_code) {
            rec.misconceptions[ev.misconception_code] =
              (rec.misconceptions[ev.misconception_code] || 0) + 1;
          }

          let score = 0;
          if (ev.is_correct) {
            const firstTryNoHint = ev.attempt_number === 1 && !ev.used_hint;
            score = firstTryNoHint ? 1.0 : 0.65;
          }
          const prev = rec.item_best[ev.activity_id];
          if (prev === undefined || score > prev) {
            rec.item_best[ev.activity_id] = score;
          }
        }
      });

      const summaries = this.objectives.map((obj) => {
        const rec = byObj[obj.id];
        const itemsCount = rec.items_seen.size;
        if (obj.type === 'affective') {
          return {
            objective_id: rec.objective_id,
            code: rec.code,
            type: rec.type,
            title_en: rec.title_en,
            title_ar: rec.title_ar,
            items_completed: itemsCount,
            attempts_total: rec.attempts_total,
            hints_used: 0,
            misconceptions: [],
            mastery_pct: rec.status === 'internalized' ? 100 : 0,
            status: rec.status,
            affective_choice: this.affectiveChoice
          };
        }

        const scores = Object.values(rec.item_best);
        const avg = scores.length
          ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100)
          : 0;

        let status = 'not_started';
        if (scores.length > 0) {
          if (avg >= 85) status = 'mastered';
          else if (avg >= 45) status = 'developing';
          else status = 'needs_support';
        }

        return {
          objective_id: rec.objective_id,
          code: rec.code,
          type: rec.type,
          title_en: rec.title_en,
          title_ar: rec.title_ar,
          items_completed: itemsCount,
          attempts_total: rec.attempts_total,
          hints_used: rec.hints_used,
          misconceptions: Object.entries(rec.misconceptions).map(([code, count]) => ({ code, count })),
          mastery_pct: avg,
          status
        };
      });

      return {
        student_id: this.studentId,
        lesson_id: this.lessonId,
        session_id: this.sessionId,
        event_count: this.events.length,
        motivation: { ...this.motivation },
        initial_prediction: this.initialPrediction,
        adaptive_scaffolds_triggered: [...this.adaptiveTriggers],
        final_mastery_report: this.finalMasteryReport ? { ...this.finalMasteryReport } : null,
        generated_at: new Date().toISOString(),
        objectives: summaries
      };
    }

    emitToPlatform(evt) {
      const snapshot = this.getSnapshot();
      const message = {
        type: 'ajyal_lesson_event',
        source: 'ajyal-html5-lesson',
        event: evt,
        objective_summary: snapshot
      };

      try {
        if (global.parent && global.parent !== global) {
          const targetOrigin =
            global.location.origin && global.location.origin !== 'null'
              ? global.location.origin
              : '*';
          global.parent.postMessage(message, targetOrigin);
        }
      } catch (e) {}
    }
  }

  global.AjyalTelemetry = AjyalTelemetry;
})(window);
