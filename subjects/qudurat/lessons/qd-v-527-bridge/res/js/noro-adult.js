/* =====================================================================
   Noro Adult / High-School Mentor Overlay — qd-v-527-bridge
   Loaded AFTER shared guide-spark.js (never modifies guide-spark.js or compa.scorm.js).
   Adapts Guide Spark v3.3.0-noro for adult/high-school Qudrat learners:
   - Forces motion-style="calm" (or "minimal" under reduced motion) on <luminous-sprite>
   - Replaces childish praise pool (high_five, applause, giving_star) with composed
     mentor acknowledgements (12_thumbs_up, 13_giving_like), alternating with no repeats
   - Restrains speech scale modulation and suppresses idle nudges on mastery screens
   - Localizes accessible labels to Arabic
   ===================================================================== */
(function (global) {
  'use strict';

  var GS = global.GuideSpark;
  if (!GS) return;

  var ADULT_CONFIG = {
    profile: 'adult-mentor',
    ageBand: 'high-school-qudurat',
    motionStyle: 'calm',
    homeSizePx: 54,
    // Composed mentor praise gestures only (no high_five / applause / giving_star)
    praisePool: ['12_thumbs_up', '13_giving_like'],
    // Keep mastery form exclusively for finale after passing mastery (PEDAGOGY A6)
    allowMasteryOnFinaleOnly: true,
    ariaLabelAr: 'إعادة الاستماع إلى إرشاد نورو',
    titleAr: 'إعادة الاستماع إلى الإرشاد'
  };

  var lastAdultPraise = null;

  function reduced() {
    return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function nextAdultPraise() {
    var pool = ADULT_CONFIG.praisePool.filter(function (g) { return g !== lastAdultPraise; });
    lastAdultPraise = pool[0] || ADULT_CONFIG.praisePool[0];
    return lastAdultPraise;
  }

  function tuneSprite(sprite, formOverride) {
    if (!sprite || sprite.tagName.toLowerCase() !== 'luminous-sprite') return;
    var style = reduced() ? 'minimal' : ADULT_CONFIG.motionStyle;
    if (sprite.getAttribute('motion-style') !== style) {
      sprite.setAttribute('motion-style', style);
    }
    sprite.setAttribute('data-noro-profile', ADULT_CONFIG.profile);
    if (formOverride === 'praise') {
      var st = nextAdultPraise();
      if (typeof sprite.setState === 'function') {
        sprite.setState(st);
      } else {
        sprite.setAttribute('state', st);
      }
    }
  }

  function tuneAllSprites(root) {
    var nodes = (root || document).querySelectorAll('luminous-sprite.gs-noro');
    for (var i = 0; i < nodes.length; i++) tuneSprite(nodes[i]);
  }

  // Wrap GuideSpark.attachHome
  var origAttachHome = GS.attachHome;
  GS.attachHome = function (btn) {
    if (btn) {
      btn.setAttribute('aria-label', ADULT_CONFIG.ariaLabelAr);
      btn.title = ADULT_CONFIG.titleAr;
      btn.classList.add('noro-adult-mentor');
      btn.setAttribute('data-noro-mode', 'adult');
    }
    var res = origAttachHome.apply(GS, arguments);
    if (btn) tuneAllSprites(btn);
    return res;
  };

  // Wrap GuideSpark.say so praise uses the calm adult pool and sprite stays calm
  var origSay = GS.say;
  GS.say = function (opts) {
    var o = opts || {};
    var form = o.form || 'speaking';
    var res = origSay.apply(GS, arguments);
    var sprite = GS._state && GS._state.sprite;
    if (sprite) {
      tuneSprite(sprite, form === 'praise' ? 'praise' : null);
    }
    return res;
  };

  // Wrap GuideSpark.formSvg for consistency if called
  var origFormSvg = GS.formSvg;
  GS.formSvg = function (form) {
    var html = origFormSvg.apply(GS, arguments);
    return String(html).replace(/motion-style="playful"/g, 'motion-style="' + (reduced() ? 'minimal' : ADULT_CONFIG.motionStyle) + '"');
  };

  // Observe any dynamically created perch sprites to keep motion-style="calm"
  if (global.MutationObserver && document.documentElement) {
    var obs = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var added = mutations[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var n = added[j];
          if (n && n.nodeType === 1) {
            if (n.tagName && n.tagName.toLowerCase() === 'luminous-sprite') tuneSprite(n);
            else if (n.querySelectorAll) tuneAllSprites(n);
          }
        }
      }
    });
    obs.observe(document.documentElement, { childList: true, subtree: true });
  }

  // Expose a subtle mentor reaction helper for text-only silent mode (until studio audio is recorded)
  function cueMentor(form, durationMs) {
    var sprite = GS._state && GS._state.sprite;
    if (!sprite) return;
    var targetForm = form || 'resting';
    var stateMap = {
      resting: '02_idle',
      speaking: '11_speaking',
      question: '04_thinking',
      insight: '08_insight',
      encourage: '06_gentle_nudge',
      directing: '03_directing',
      mastery: '05_mastery'
    };
    var st = targetForm === 'praise' ? nextAdultPraise() : (stateMap[targetForm] || '02_idle');
    sprite.setAttribute('data-form', targetForm);
    tuneSprite(sprite);
    if (typeof sprite.setState === 'function') sprite.setState(st);
    else sprite.setAttribute('state', st);

    if (durationMs && durationMs > 0 && targetForm !== 'mastery') {
      global.clearTimeout(cueMentor._timer);
      cueMentor._timer = global.setTimeout(function () {
        if (GS._state && GS._state.speaking) return;
        var sp = GS._state && GS._state.sprite;
        if (!sp) return;
        sp.setAttribute('data-form', 'resting');
        if (typeof sp.setState === 'function') sp.setState('02_idle');
        else sp.setAttribute('state', '02_idle');
      }, durationMs);
    }
  }

  global.NoroAdult = {
    version: '1.0.0',
    config: ADULT_CONFIG,
    cueMentor: cueMentor,
    tuneAllSprites: tuneAllSprites
  };
})(window);
