/* Tests the shared SCORM bridge against a strict fake SCORM 1.2 LMS (our own code; no downloads).
   Usage: node scripts/scorm_bridge_test.js [path/to/scorm.js]
   Default: .agents/skills/lab-module-skill/scripts/scorm.js. Exit 1 on any failure.
   The fake LMS refuses what a strict LMS refuses: unknown elements, wrong vocabularies, out-of-range scores,
   suspend_data over 4096 characters, lesson_location over 255, ids with spaces, bad session_time. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = process.argv[2] || path.join(__dirname, '..', '.agents/skills/lab-module-skill/scripts/scorm.js');
const code = fs.readFileSync(SRC, 'utf8');

function fakeLms(seed) {
  const cmi = Object.assign({ 'cmi.core.lesson_status': 'not attempted', 'cmi.core.lesson_mode': 'normal',
    'cmi.core.student_name': 'Hassan, Omar', 'cmi.suspend_data': '', 'cmi.core.lesson_location': '' }, seed || {});
  const log = { commits: 0, sets: [], errors: [], init: 0, finish: 0 };
  const STATUS = ['passed', 'completed', 'failed', 'incomplete', 'browsed', 'not attempted'];
  const rules = [
    [/^cmi\.core\.lesson_status$/, v => STATUS.includes(v) && v !== 'not attempted'],
    [/^cmi\.core\.exit$/, v => ['time-out', 'suspend', 'logout', ''].includes(v)],
    [/^cmi\.core\.session_time$/, v => /^\d{2,4}:\d{2}:\d{2}(\.\d{1,2})?$/.test(v)],
    [/^cmi\.core\.lesson_location$/, v => v.length <= 255],
    [/^cmi\.suspend_data$/, v => v.length <= 4096],
    [/^cmi\.core\.score\.(raw|min|max)$/, v => v === '' || (/^-?\d+(\.\d+)?$/.test(v) && +v >= 0 && +v <= 100)],
    [/^cmi\.objectives\.\d+\.id$/, v => /^\S{1,255}$/.test(v)],
    [/^cmi\.objectives\.\d+\.score\.(raw|min|max)$/, v => /^-?\d+(\.\d+)?$/.test(v) && +v >= 0 && +v <= 100],
    [/^cmi\.objectives\.\d+\.status$/, v => STATUS.includes(v)],
  ];
  const API = {
    LMSInitialize() { log.init++; return 'true'; },
    LMSGetValue(k) { return cmi[k] !== undefined ? cmi[k] : ''; },
    LMSSetValue(k, v) {
      v = String(v);
      const r = rules.find(([re]) => re.test(k));
      if (!r) { log.errors.push('unknown element ' + k); return 'false'; }
      if (!r[1](v)) { log.errors.push(`bad value for ${k}: ${v.slice(0, 40)}${v.length > 40 ? '…(' + v.length + ')' : ''}`); return 'false'; }
      const m = k.match(/^cmi\.objectives\.(\d+)\./);
      if (m && +m[1] > 0 && cmi[`cmi.objectives.${+m[1] - 1}.id`] === undefined) { log.errors.push('objective index skipped ' + k); return 'false'; }
      cmi[k] = v; log.sets.push(k); return 'true';
    },
    LMSCommit() { log.commits++; return 'true'; },
    LMSFinish() { log.finish++; return 'true'; },
    LMSGetLastError() { return '0'; }, LMSGetErrorString() { return ''; }, LMSGetDiagnostic() { return ''; }
  };
  return { API, cmi, log };
}

function load(lms) {
  const listeners = {};
  const win = { addEventListener: (t, f) => { (listeners[t] = listeners[t] || []).push(f); } };
  win.parent = win;
  if (lms) win.API = lms.API;
  const ctx = vm.createContext({ window: win, Date, Math, JSON, String, Number, isFinite });
  vm.runInContext(code, ctx, { filename: SRC });
  win.exit = () => (listeners.pagehide || []).forEach(f => f());
  return win;
}

const snap = (fm, objs) => ({ final_mastery_report: fm, objectives: objs });
const OBJ = [
  { code: 'O1', type: 'cognitive', items_completed: 4, status: 'mastered', mastery_pct: 100 },
  { code: 'O2', type: 'skill', items_completed: 3, status: 'needs_support', mastery_pct: 40 },
  { code: 'O3', type: 'skill', items_completed: 5, status: 'developing', mastery_pct: 65 },
  { code: 'O4', type: 'skill', items_completed: 0, status: 'not_started', mastery_pct: 0 },
  { code: 'A1', type: 'affective', items_completed: 1, status: 'internalized', mastery_pct: 100 }
];

let failed = 0, passed = 0;
function block(name, fn) {
  try { fn(); } catch (e) { failed++; console.log('FAIL ' + name + ' — ' + String(e.message || e).split('\n')[0]); }
}
function check(name, cond, extra) {
  if (cond) passed++; else { failed++; console.log('FAIL ' + name + (extra ? ' — ' + extra : '')); }
}

// 1. start
block('start', () => {
  const L = fakeLms(); const w = load(L);
  check('start: initialised', L.log.init === 1 && w.SCORM.active());
  check('start: status incomplete', L.cmi['cmi.core.lesson_status'] === 'incomplete');
  check('start: one commit', L.log.commits === 1, L.log.commits);
  check('not done at start', w.SCORM.done() === false);
  check('name reordered', w.SCORM.name() === 'Omar Hassan', w.SCORM.name());
});
// 2. save point guard
block('save point guard', () => {
  const L = fakeLms(); const w = load(L);
  check('save small ok', w.SCORM.saveProgress({ mission: 2, at: 'scr_x' }, 'scr_x') === true);
  const before = L.cmi['cmi.suspend_data'];
  const big = JSON.stringify({ pad: 'x'.repeat(5000) });
  check('save too long refused', w.SCORM.saveProgress(big) === false);
  check('save too long: nothing cut or written', L.cmi['cmi.suspend_data'] === before);
  check('save too long: error noted', /suspend_data_too_long:\d+/.test(w.SCORM.lastError()));
  check('save at exactly 4096 ok', w.SCORM.saveProgress('y'.repeat(4096)) === true);
  check('restore', w.SCORM.loadProgress().length === 4096);
});
// 3. report — not mastered
block('report — not mastered', () => {
  const L = fakeLms(); const w = load(L);
  const rep = w.SCORM.buildReport(snap({ status: 'not_mastered', initial_score: 3, initial_total: 5 }, OBJ));
  check('report sent', w.SCORM.report(rep) === true);
  const c = L.cmi;
  check('score 60', c['cmi.core.score.raw'] === '60' && c['cmi.core.score.max'] === '100', c['cmi.core.score.raw']);
  check('status completed (not failed)', c['cmi.core.lesson_status'] === 'completed', c['cmi.core.lesson_status']);
  const st = i => c[`cmi.objectives.${i}.status`];
  check('O1 green → passed', c['cmi.objectives.0.id'] === 'O1' && st(0) === 'passed' && c['cmi.objectives.0.score.raw'] === '100');
  check('O2 red → failed', st(1) === 'failed' && c['cmi.objectives.1.score.raw'] === '40');
  check('O3 amber → incomplete', st(2) === 'incomplete' && c['cmi.objectives.2.score.raw'] === '65');
  check('O4 skipped → not attempted, no score', st(3) === 'not attempted' && c['cmi.objectives.3.score.raw'] === undefined);
  check('A1 affective → completed, no score', st(4) === 'completed' && c['cmi.objectives.4.score.raw'] === undefined);
  check('done() after the report', w.SCORM.done() === true);
  check('report twice ignored', w.SCORM.report(rep) === false);
  w.SCORM.ev('cert');
  w.exit();
  check('exit: session time + finish', /^\d{2}:\d{2}:\d{2}$/.test(c['cmi.core.session_time']) && L.log.finish === 1);
  check('exit: no suspend after the report', c['cmi.core.exit'] === '');
  check('four contacts at most (start, report, exit)', L.log.commits === 3, L.log.commits);
  check('no LMS errors', L.log.errors.length === 0, L.log.errors.join('; '));
});
// 4. report — mastered first try / after the remedial loop
block('report — mastered first try / after the remedial loop', () => {
  const L = fakeLms(); const w = load(L);
  w.SCORM.report(w.SCORM.buildReport(snap({ status: 'mastered_first_try', initial_score: 5, initial_total: 5 }, OBJ)));
  check('first try: passed, 100', L.cmi['cmi.core.lesson_status'] === 'passed' && L.cmi['cmi.core.score.raw'] === '100');
  const L2 = fakeLms(); const w2 = load(L2);
  w2.SCORM.report(w2.SCORM.buildReport(snap({ status: 'mastered_after_remedial', initial_score: 4, initial_total: 5 }, OBJ)));
  check('after remedial: passed, first-try score 80', L2.cmi['cmi.core.lesson_status'] === 'passed' && L2.cmi['cmi.core.score.raw'] === '80');
});
// 5. full session with save point and early exit
block('full session with save point and early exit', () => {
  const L = fakeLms(); const w = load(L);
  w.SCORM.saveProgress({ mission: 2 }, 'scr_retrieval');
  w.exit();
  check('early exit keeps the save point (suspend)', L.cmi['cmi.core.exit'] === 'suspend');
  check('early exit: start + save + exit = 3 commits', L.log.commits === 3, L.log.commits);
  check('early exit: no LMS errors', L.log.errors.length === 0, L.log.errors.join('; '));
});
// 6. review mode writes nothing
block('review mode writes nothing', () => {
  const L = fakeLms({ 'cmi.core.lesson_mode': 'review', 'cmi.core.lesson_status': 'passed' }); const w = load(L);
  w.SCORM.saveProgress({ a: 1 }); w.SCORM.report({ score: 10, mastered: false, objectives: [] }); w.exit();
  check('review mode: no writes', L.log.sets.length === 0 && L.log.commits === 0, L.log.sets.join(','));
});
// 7. no LMS: silent
block('no LMS: silent', () => {
  let ok = true; let w;
  try { w = load(null); w.SCORM.saveProgress({ a: 1 }); w.SCORM.report({ score: 50, objectives: [] }); w.SCORM.ev('cert'); w.exit(); }
  catch (e) { ok = false; }
  check('no LMS: silent, no throw', ok && w.SCORM.active() === false && w.SCORM.name() === '');
});
// 8. legacy lesson (cert only)
block('legacy lesson (cert only)', () => {
  const L = fakeLms(); const w = load(L);
  w.SCORM.ev('cert'); w.SCORM.ev('other'); w.exit();
  check('legacy cert: completed, no extra commits', L.cmi['cmi.core.lesson_status'] === 'completed' && L.log.commits === 3, L.log.commits);
});
// 9. the whole report stays small
block('the whole report stays small', () => {
  const L = fakeLms(); const w = load(L);
  const rep = w.SCORM.buildReport(snap({ status: 'not_mastered', initial_score: 3, initial_total: 5 }, OBJ));
  const size = JSON.stringify(rep).length;
  check('report under 400 characters', size < 400, size);
});

console.log(`scorm bridge v${(code.match(/v(\d+\.\d+\.\d+)/) || [])[1] || '?'}: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
