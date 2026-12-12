/* Ajyal Lesson Kit v1.0.0 (shared source: .agents/skills/lab-module-skill/assets/lesson-kit/; copy with scripts/sync_shared.py).
   Small helpers every lesson uses the same way (PEDAGOGY A8–A9, ARCHITECTURE §4.13):
   - LessonKit.order(key, options, opts)  shuffles answer options per learner with an anti-streak rule
   - LessonKit.watchTaskLines(card)       keeps the one written instruction (task line) directly under the title
   - LessonKit.slotsHtml(done, total)      progress inside a task as slots that fill, never numbers */
(function (global) {
  'use strict';
  var VERSION = '1.0.0';

  // ---------- option order ----------
  // Each item is shuffled once per page load and keeps that order on every re-render (cached by key).
  // The right answer never sits in the same place three items in a row, and its places stay balanced:
  // it goes to a place used least so far for that number of options (ties broken at random).
  var cache = {};
  var history = [];          // places of the right answer, in the order items were first shown
  var used = {};             // used[n][place] = times the right answer sat there with n options
  var rand = Math.random;

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function defaultIsCorrect(o) { return !!(o && typeof o === 'object' && o.isCorrect); }

  function order(key, options, opts) {
    opts = opts || {};
    if (!options || options.length < 2 || opts.fixed) return options ? options.slice() : [];
    var k = String(key) + '#' + options.length;
    if (cache[k]) return cache[k].map(function (i) { return options[i]; });
    var isCorrect = opts.isCorrect || defaultIsCorrect;
    var n = options.length;
    var right = -1;
    for (var r = 0; r < n; r++) if (isCorrect(options[r], r)) { right = r; break; }
    var idx;
    if (right < 0) {
      idx = shuffle(options.map(function (_, i) { return i; }));
    } else {
      used[n] = used[n] || [];
      for (var p = 0; p < n; p++) used[n][p] = used[n][p] || 0;
      var last = history.length >= 2 && history[history.length - 1] === history[history.length - 2] ? history[history.length - 1] : -1;
      var allowed = [];
      for (var q = 0; q < n; q++) if (q !== last) allowed.push(q);
      var min = Math.min.apply(null, allowed.map(function (x) { return used[n][x]; }));
      var best = allowed.filter(function (x) { return used[n][x] === min; });
      var place = best[Math.floor(rand() * best.length)];
      var others = shuffle(options.map(function (_, i) { return i; }).filter(function (i) { return i !== right; }));
      idx = [];
      for (var s = 0, o = 0; s < n; s++) idx.push(s === place ? right : others[o++]);
      used[n][place]++;
      history.push(place);
    }
    cache[k] = idx;
    return idx.map(function (i) { return options[i]; });
  }

  // ---------- task line ----------
  // Lessons write the instruction as <span class="cue-pill"> inside .screen-head (older markup).
  // This moves it, once, to sit directly under .screen-title (or under the header when there is no title)
  // and renames it .task-line. The same element is kept, so code that updates it by id still works.
  function placeTaskLine(root) {
    if (!root) return;
    var heads = root.querySelectorAll('.screen-head');
    for (var h = 0; h < heads.length; h++) {
      var head = heads[h];
      var pill = head.querySelector('.cue-pill');
      if (!pill) continue;
      var scope = head.parentNode;
      var old = scope.querySelectorAll('.task-line');
      for (var i = 0; i < old.length; i++) if (old[i] !== pill) old[i].remove();
      pill.classList.remove('cue-pill');
      pill.classList.add('task-line');
      if (!pill.id) pill.setAttribute('data-task-line', '');
      var title = scope.querySelector('.screen-title');
      if (title) title.insertAdjacentElement('afterend', pill);
      else head.insertAdjacentElement('afterend', pill);
    }
  }

  function watchTaskLines(card) {
    if (!card || card.__lkWatch) return;
    card.__lkWatch = true;
    placeTaskLine(card);
    if (!global.MutationObserver) return;
    new global.MutationObserver(function () {
      if (card.querySelector('.screen-head .cue-pill')) placeTaskLine(card);
    }).observe(card, { childList: true, subtree: true });
  }

  // ---------- progress slots ----------
  function slotsHtml(done, total, label) {
    var s = '';
    for (var i = 0; i < total; i++) s += '<span class="lk-slot' + (i < done ? ' is-done' : '') + '"></span>';
    var name = label || 'Progress';
    return '<span class="lk-slots" role="img" aria-label="' + name + ': ' + done + ' of ' + total + '">' + s + '</span>';
  }

  global.LessonKit = {
    version: VERSION,
    order: order,
    placeTaskLine: placeTaskLine,
    watchTaskLines: watchTaskLines,
    slotsHtml: slotsHtml,
    _reset: function (r) { cache = {}; history = []; used = {}; if (r) rand = r; }   // tests only
  };
})(typeof window !== 'undefined' ? window : this);
