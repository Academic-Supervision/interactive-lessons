/* SCORM 1.2 bridge — reports started/completed and student name; silent fallback if no LMS API */
(function () {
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
  var on = false, done = false;
  function g(k) { try { return api ? String(api.LMSGetValue(k) || '') : ''; } catch (e) { return ''; } }
  function s(k, v) { try { if (api) api.LMSSetValue(k, v); } catch (e) {} }
  function c() { try { if (api) api.LMSCommit(''); } catch (e) {} }
  try {
    if (api) {
      var r = api.LMSInitialize('');
      on = (r === true || String(r) === 'true');
    }
  } catch (e) {}
  if (on) {
    var st = g('cmi.core.lesson_status');
    done = (st === 'completed' || st === 'passed');
    if (!done) {
      s('cmi.core.lesson_status', 'incomplete');
      c();
    }
  }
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
  var fin = false;
  function finish() {
    if (!on || fin) return;
    fin = true;
    s('cmi.core.session_time', hhmmss(Date.now() - t0));
    // Keep suspend_data (mission save point) when the learner leaves before the end
    if (!done) s('cmi.core.exit', 'suspend');
    c();
    try { api.LMSFinish(''); } catch (e) {}
  }
  window.addEventListener('pagehide', finish);
  window.addEventListener('beforeunload', finish);
  window.SCORM = {
    active: function () { return on; },
    name: studentName,
    // v1.5 mission save point: cmi.suspend_data (max 4096 chars in SCORM 1.2) + lesson_location
    saveProgress: function (str, loc) {
      if (!on) return;
      s('cmi.suspend_data', String(str || '').slice(0, 4000));
      if (loc) s('cmi.core.lesson_location', String(loc).slice(0, 250));
      c();
    },
    loadProgress: function () { return on ? g('cmi.suspend_data') : ''; },
    ev: function (ev) {
      if (!on) return;
      if (ev === 'cert' && !done) {
        done = true;
        s('cmi.core.lesson_status', 'completed');
        c();
      } else if (!done) {
        c();
      }
    }
  };
})();
