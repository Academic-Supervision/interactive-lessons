/**
 * AjyalTelemetry SDK — Objective-First Learning Telemetry & Teacher Mastery Report Engine
 * Lesson: QD.V.527.BRIDGE (القدرات العامة · القسم اللفظي · الدرس 527: جملة الربط)
 * Works standalone (localStorage + ?teacher=1 drawer) and inside SCORM 1.2 LMS hosts
 * via SCORM.buildReport(telemetry.getSnapshot()) without exposing live scores to students (PEDAGOGY.md A6).
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'ajyal_telemetry_QD_V_527_BRIDGE_v1';

  function uuid() {
    if (global.crypto && typeof global.crypto.randomUUID === 'function') {
      return global.crypto.randomUUID();
    }
    return 'evt-' + Math.random().toString(36).slice(2, 10) + '-' + Date.now().toString(36);
  }

  class AjyalTelemetry {
    constructor(lessonMeta, objectives) {
      this.lessonId = lessonMeta.id;
      this.lessonMeta = lessonMeta;
      this.objectives = objectives || [];
      this.sessionId = 'sess_' + Date.now().toString(36);
      this.studentId = this.resolveStudentId();
      this.events = [];
      this.affectiveChoice = null;
      this.adaptiveTriggers = [];
      this.finalMasteryReport = null;
      this.restoredItemScores = {};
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
      } catch (e) {}
      return 'student_qd_527';
    }

    loadFromStorage() {
      try {
        const raw = global.localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.events)) this.events = parsed.events;
        if (parsed.affectiveChoice) this.affectiveChoice = parsed.affectiveChoice;
        if (Array.isArray(parsed.adaptiveTriggers)) this.adaptiveTriggers = parsed.adaptiveTriggers;
        if (parsed.finalMasteryReport) this.finalMasteryReport = parsed.finalMasteryReport;
        if (parsed.restoredItemScores && typeof parsed.restoredItemScores === 'object') {
          this.restoredItemScores = parsed.restoredItemScores;
        }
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
            finalMasteryReport: this.finalMasteryReport,
            restoredItemScores: this.restoredItemScores,
            updatedAt: new Date().toISOString()
          })
        );
      } catch (e) {}
    }

    reset() {
      this.events = [];
      this.affectiveChoice = null;
      this.adaptiveTriggers = [];
      this.finalMasteryReport = null;
      this.restoredItemScores = {};
      this.sessionId = 'sess_' + Date.now().toString(36);
      try {
        global.localStorage.removeItem(STORAGE_KEY);
      } catch (e) {}
      this.notify();
    }

    getObjectiveType(objectiveId) {
      const obj = this.objectives.find((o) => o.id === objectiveId || o.code === objectiveId);
      return obj ? obj.type : null;
    }

    setAffectiveChoice(choiceText, objectiveId) {
      this.affectiveChoice = choiceText;
      this.track({
        stage_id: 'stage_6_values',
        activity_id: 'values_commitment',
        objective_id: objectiveId || 'QD.V.527.A1',
        objective_type: 'affective',
        action_type: 'affective_reflection_submitted',
        is_correct: true,
        response_payload: { choice: choiceText }
      });
    }

    recordAdaptiveTrigger(name, detail) {
      this.adaptiveTriggers.push({ name, detail, timestamp: new Date().toISOString() });
      this.saveToStorage();
      this.notify();
    }

    setFinalMasteryResult(report) {
      this.finalMasteryReport = {
        status: report.status || 'not_mastered',
        initial_score: Number(report.initial_score || 0),
        initial_total: Number(report.initial_total || 20),
        pass_threshold_pct: Number(report.pass_threshold_pct || 60),
        remedial_completed: Boolean(report.remedial_completed),
        recheck_passed: report.recheck_passed === undefined ? null : Boolean(report.recheck_passed),
        missed_objectives: Array.isArray(report.missed_objectives) ? report.missed_objectives.slice() : [],
        flagged_needs_support: report.status === 'not_mastered',
        recorded_at: new Date().toISOString()
      };
      this.saveToStorage();
      this.track({
        stage_id: 'stage_7_mastery',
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
      this.saveToStorage();
      this.notify();
      return evt;
    }

    // Compact per-item best scores by objective for SCORM suspend_data (<= 4096 chars)
    itemScores() {
      const out = JSON.parse(JSON.stringify(this.restoredItemScores || {}));
      this.events.forEach((ev) => {
        if (!ev.objective_id) return;
        const o = (out[ev.objective_id] = out[ev.objective_id] || {});
        if (ev.action_type === 'affective_reflection_submitted') {
          o[ev.activity_id] = 'a';
          return;
        }
        if (ev.action_type !== 'attempt_submitted' && ev.action_type !== 'mastery_item_submitted') return;
        const prev = typeof o[ev.activity_id] === 'number' ? o[ev.activity_id] : -1;
        let val = 0;
        if (ev.is_correct) {
          val = ev.attempt_number === 1 && !ev.used_hint ? 1 : 0.65;
        }
        if (val > prev) o[ev.activity_id] = val;
      });
      return out;
    }

    restoreItemScores(map) {
      if (map && typeof map === 'object') {
        this.restoredItemScores = map;
        this.saveToStorage();
      }
    }

    getSnapshot() {
      const scoresMap = this.itemScores();
      const misconceptions = {};
      this.events.forEach((ev) => {
        if (ev.misconception_code && ev.is_correct === false) {
          misconceptions[ev.misconception_code] = (misconceptions[ev.misconception_code] || 0) + 1;
        }
      });

      const objectives = this.objectives.map((obj) => {
        const items = scoresMap[obj.id] || {};
        const keys = Object.keys(items);
        if (obj.type === 'affective') {
          const done = keys.length > 0 || Boolean(this.affectiveChoice);
          return {
            objective_id: obj.id,
            code: obj.code,
            type: obj.type,
            title: obj.title,
            items_completed: done ? 1 : 0,
            mastery_pct: done ? 100 : 0,
            status: done ? 'internalized' : 'not_started'
          };
        }
        const total = keys.length;
        if (!total) {
          return {
            objective_id: obj.id,
            code: obj.code,
            type: obj.type,
            title: obj.title,
            items_completed: 0,
            mastery_pct: 0,
            status: 'not_started'
          };
        }
        const sum = keys.reduce((acc, k) => acc + (typeof items[k] === 'number' ? items[k] : 0), 0);
        const pct = Math.round((sum / total) * 100);
        const status = pct >= 85 ? 'mastered' : pct >= 45 ? 'developing' : 'needs_support';
        return {
          objective_id: obj.id,
          code: obj.code,
          type: obj.type,
          title: obj.title,
          items_completed: total,
          mastery_pct: pct,
          status
        };
      });

      return {
        lesson_id: this.lessonId,
        lesson_title: this.lessonMeta.title,
        student_id: this.studentId,
        session_id: this.sessionId,
        affective_choice: this.affectiveChoice,
        adaptive_triggers: this.adaptiveTriggers,
        misconceptions,
        objectives,
        final_mastery_report: this.finalMasteryReport
      };
    }
  }

  global.AjyalTelemetry = AjyalTelemetry;
})(window);
