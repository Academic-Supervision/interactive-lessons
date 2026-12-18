/* Ajyal Telemetry tracker for qd-v-527-bridge.
   Produces the snapshot structure expected by SCORM.buildReport(telemetry.getSnapshot())
   and powers the optional teacher report drawer (?teacher=1). */
(function (global) {
  'use strict';

  function createTelemetry(lessonData) {
    var meta = (lessonData && lessonData.meta) || {};
    var storageKey = 'ajyal_telemetry_' + (meta.id || 'qd_v_527');
    var objectives = {};
    (lessonData.objectives || []).forEach(function (o) {
      objectives[o.code] = {
        code: o.code,
        objective_id: o.id,
        type: o.type || 'skill',
        title: o.title || '',
        items_completed: 0,
        items_correct: 0,
        mastery_pct: 0,
        status: 'not_started'
      };
    });

    var events = [];
    var finalMasteryReport = null;

    function recalc(code) {
      var o = objectives[code];
      if (!o || o.type === 'affective') return;
      if (o.items_completed <= 0) {
        o.mastery_pct = 0;
        o.status = 'not_started';
        return;
      }
      o.mastery_pct = Math.round((100 * o.items_correct) / o.items_completed);
      o.status = o.mastery_pct >= 85 ? 'achieved' : (o.mastery_pct >= 45 ? 'developing' : 'needs_support');
    }

    function emit(type, payload) {
      var evt = {
        timestamp: new Date().toISOString(),
        lesson_id: meta.id || 'QD.V.527.BRIDGE',
        event_type: type,
        payload: payload || {}
      };
      events.push(evt);
      try {
        if (global.parent && global.parent !== global && global.parent.postMessage) {
          global.parent.postMessage({ source: 'ajyal-lesson', event: evt }, '*');
        }
      } catch (e) {}
      try {
        global.localStorage.setItem(storageKey, JSON.stringify({
          events: events.slice(-60),
          objectives: objectives,
          final_mastery_report: finalMasteryReport
        }));
      } catch (e) {}
      return evt;
    }

    function recordItem(code, correct, details) {
      var o = objectives[code];
      if (o && o.type !== 'affective') {
        o.items_completed += 1;
        if (correct) o.items_correct += 1;
        recalc(code);
      }
      return emit('item_answered', Object.assign({ objective: code, correct: Boolean(correct) }, details || {}));
    }

    function recordAffective(code, note) {
      var o = objectives[code];
      if (o && o.type === 'affective') {
        o.status = 'internalized';
        o.items_completed = 1;
        o.items_correct = 1;
      }
      return emit('value_reflected', { objective: code, note: note || '' });
    }

    function setFinalMastery(report) {
      finalMasteryReport = report;
      return emit('final_mastery', report);
    }

    function getSnapshot() {
      return {
        lesson_id: meta.id || 'QD.V.527.BRIDGE',
        title: meta.title || '',
        lang: meta.lang || 'ar',
        events_count: events.length,
        last_event: events.length ? events[events.length - 1] : null,
        final_mastery_report: finalMasteryReport,
        objectives: Object.keys(objectives).map(function (k) { return Object.assign({}, objectives[k]); })
      };
    }

    function reset() {
      events = [];
      finalMasteryReport = null;
      Object.keys(objectives).forEach(function (k) {
        objectives[k].items_completed = 0;
        objectives[k].items_correct = 0;
        objectives[k].mastery_pct = 0;
        objectives[k].status = 'not_started';
      });
      try { global.localStorage.removeItem(storageKey); } catch (e) {}
    }

    return {
      emit: emit,
      recordItem: recordItem,
      recordAffective: recordAffective,
      setFinalMastery: setFinalMastery,
      getSnapshot: getSnapshot,
      getEvents: function () { return events.slice(); },
      reset: reset
    };
  }

  global.AjyalTelemetry = { create: createTelemetry };
})(window);
