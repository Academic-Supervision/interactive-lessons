/* Ajyal Lesson Frame v1.0.0 (shared source: .agents/skills/lab-module-skill/assets/lesson-frame/; copy with scripts/sync_shared.py).
   One look for every lesson screen (ARCHITECTURE §4.19):
   - LessonFrame.mount({ stage })           keeps the 16:9 canvas whole and scales it to the window (CSS zoom, transform fallback)
   - LessonFrame.registerTemplate(name, d)  adds a slide layout to the registry (its CSS lives in lesson-frame.css or the lesson)
   - LessonFrame.templateFor(type, own)     the template for a screen type (a screen's own `template` wins)
   - LessonFrame.apply(el, name)            marks an element as a slide of that template and plays the entrance
   - LessonFrame.autoFit(el, { min })       content that grows past the slide shrinks a little (to 0.88) instead of scrolling
   - LessonFrame.list()                     every registered template, for the showcase and for lesson checks
   How to add a template: README.md in the same folder. */
(function (global) {
  'use strict';
  var VERSION = '1.0.0';
  var templates = {};
  var typeMap = {};
  var state = { stage: null, viewport: null, scale: 1, w: 1366, h: 768 };

  function registerTemplate(name, def) {
    if (!name || typeof name !== 'string') throw new Error('LessonFrame: a template needs a name');
    def = def || {};
    templates[name] = {
      name: name,
      label: def.label || name,
      labelAr: def.labelAr || def.label || name,
      purpose: def.purpose || '',
      regions: def.regions || ['head', 'main'],
      screenTypes: (def.screenTypes || []).slice()
    };
    templates[name].screenTypes.forEach(function (t) { typeMap[t] = name; });
    return templates[name];
  }

  // The registry. Regions: head = tag + title + task line, main = the work, aside = the second column.
  registerTemplate('cover', {
    label: 'Cover', labelAr: 'غلاف',
    purpose: 'The lesson or a mission opens: one big title, one line, room to breathe.',
    regions: ['head'],
    screenTypes: ['hero', 'mission_break']
  });
  registerTemplate('scene', {
    label: 'Scene', labelAr: 'مشهد',
    purpose: 'A picture, video or game leads; the words sit beside it.',
    regions: ['head', 'main', 'aside'],
    screenTypes: ['situation_trip', 'situation_sign', 'interactive_video', 'game_embed']
  });
  registerTemplate('concept', {
    label: 'Concept', labelAr: 'مفهوم',
    purpose: 'Explain one idea: the words on one side, the example on the other.',
    regions: ['head', 'main', 'aside'],
    screenTypes: ['concept', 'rule_anchor']
  });
  registerTemplate('focus', {
    label: 'Focus', labelAr: 'تركيز',
    purpose: 'One key sentence or rule in the centre, nothing competing with it.',
    regions: ['head', 'main'],
    screenTypes: ['machine', 'speak']
  });
  registerTemplate('choice', {
    label: 'Choice', labelAr: 'اختيار',
    purpose: 'A question and its options, with feedback under them.',
    regions: ['head', 'main'],
    screenTypes: ['mcq', 'quick_round', 'adaptive_challenge']
  });
  registerTemplate('build', {
    label: 'Build', labelAr: 'بناء',
    purpose: 'Hands-on workspace: a bank of pieces and the place they go (drag, sort, match, type).',
    regions: ['head', 'main'],
    screenTypes: ['tile_builder', 'adaptive_sorter', 'adaptive_v3_match', 'tunnel_match', 'factory', 'question_morph', 'create_sentence', 'qa_workshop']
  });
  registerTemplate('reflect', {
    label: 'Reflect', labelAr: 'تأمّل',
    purpose: 'A value, a feeling or a helping step: warm, spacious, no pressure.',
    regions: ['head', 'main'],
    screenTypes: ['value', 'mastery_remedial']
  });
  registerTemplate('check', {
    label: 'Check', labelAr: 'تحقّق',
    purpose: 'A mastery or review question: like choice, framed as a check.',
    regions: ['head', 'main'],
    screenTypes: ['check', 'mastery_gate', 'mastery_recheck']
  });
  registerTemplate('summary', {
    label: 'Summary', labelAr: 'خلاصة',
    purpose: 'What was learned and what comes next.',
    regions: ['head', 'main'],
    screenTypes: ['finale']
  });

  function templateFor(screenType, own) {
    if (own && templates[own]) return own;
    return typeMap[screenType] || 'concept';
  }

  function apply(el, name, opts) {
    if (!el) return;
    opts = opts || {};
    el.classList.add('lf-slide');
    el.setAttribute('data-lf-template', templates[name] ? name : 'concept');
    if (opts.animate !== false && !reducedMotion()) {
      el.classList.remove('lf-entering');
      void el.offsetWidth; // restart the entrance
      el.classList.add('lf-entering');
    }
  }

  function reducedMotion() {
    return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function readSize() {
    var cs = global.getComputedStyle(document.documentElement);
    var w = parseFloat(cs.getPropertyValue('--lf-w'));
    var h = parseFloat(cs.getPropertyValue('--lf-h'));
    if (w > 0) state.w = w;
    if (h > 0) state.h = h;
  }

  function fit() {
    if (!state.stage) return state.scale;
    var vw = (state.viewport && state.viewport.clientWidth) || global.innerWidth;
    var vh = (state.viewport && state.viewport.clientHeight) || global.innerHeight;
    var s = Math.min(vw / state.w, vh / state.h);
    s = Math.max(0.2, Math.round(s * 1000) / 1000);
    state.scale = s;
    state.stage.style.setProperty('--lf-scale', String(s));
    if (state.viewport) {
      var gapX = vw - state.w * s, gapY = vh - state.h * s;
      state.viewport.classList.toggle('is-letterboxed', gapX > 24 || gapY > 24);
    }
    return s;
  }

  function mount(opts) {
    opts = opts || {};
    var stage = typeof opts.stage === 'string' ? document.querySelector(opts.stage) : opts.stage;
    if (!stage) return null;
    state.stage = stage;
    state.viewport = stage.parentElement && stage.parentElement.classList.contains('lf-viewport') ? stage.parentElement : null;
    var zoomOk = !!(global.CSS && global.CSS.supports && global.CSS.supports('zoom', '2'));
    if (!zoomOk) document.documentElement.classList.add('lf-no-zoom');
    readSize();
    fit();
    var raf = 0;
    global.addEventListener('resize', function () {
      if (raf) return;
      raf = global.requestAnimationFrame(function () { raf = 0; fit(); });
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    return state;
  }

  // Auto-fit: when a slide's content grows past its fixed area (for example feedback appearing under the options),
  // shrink that content a little (never below opts.min, default 0.88) instead of letting it scroll. One slide at a time.
  var fitObserver = null, fitRaf = 0;
  function autoFit(el, opts) {
    if (fitObserver) { fitObserver.disconnect(); fitObserver = null; }
    if (!el || typeof MutationObserver === 'undefined') return;
    var min = (opts && opts.min) || 0.88;
    el.classList.add('lf-fit');
    var watch = { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style'] };
    function measure() {
      fitRaf = 0;
      if (!el.isConnected) { if (obs) obs.disconnect(); return; }
      if (obs) obs.disconnect();   // our own writes below must not wake the observer again
      var z = 1;
      el.style.setProperty('--lf-fit', '1');
      while (el.scrollHeight - el.clientHeight > 2 && z > min) {
        z = Math.max(min, Math.round((z - 0.02) * 100) / 100);
        el.style.setProperty('--lf-fit', String(z));
      }
      el.classList.toggle('is-fitted', z < 1);
      if (obs) obs.observe(el, watch);
    }
    function schedule() { if (!fitRaf) fitRaf = global.requestAnimationFrame(measure); }
    var obs = fitObserver = new MutationObserver(schedule);
    obs.observe(el, watch);
    schedule();
    global.setTimeout(schedule, 400);   // after images and fonts settle
  }

  function list() {
    return Object.keys(templates).map(function (k) { return templates[k]; });
  }

  global.LessonFrame = {
    VERSION: VERSION,
    mount: mount,
    fit: fit,
    apply: apply,
    autoFit: autoFit,
    registerTemplate: registerTemplate,
    templateFor: templateFor,
    list: list,
    get scale() { return state.scale; },
    get width() { return state.w; },
    get height() { return state.h; }
  };
})(typeof window !== 'undefined' ? window : this);
