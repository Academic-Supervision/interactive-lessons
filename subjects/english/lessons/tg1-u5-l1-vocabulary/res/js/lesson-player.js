/**
 * Places in Nature — this lesson's own screens.
 * The shell, navigation, mission map, save point, portal hand-over, teacher drawer, SCORM report, the core screens
 * and the ?test=1 hook come from js/lesson-engine.js (shared; ARCHITECTURE §4.21).
 * Add here only what the plan (PLAN.md) gives this lesson of its own, for example:
 *   E.registerScreen('my_type', { render(body, scr) { … }, isReady(scr) { … } });
 * A screen type of the lesson's own is proposed in PLAN.md, then declared in LESSON_DATA.ownTypes with its reason and
 * the plan's approval date, and registered here (contract rules C14–C16).
 */
(function (global) {
  'use strict';
  global.LessonEngine.extend(function (E) {
    E.configure({ progressLabel: 'Mission' });
  });
})(window);
