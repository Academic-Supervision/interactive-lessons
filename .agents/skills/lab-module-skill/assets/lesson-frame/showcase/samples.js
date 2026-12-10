/* Lesson Frame showcase — one sample slide per template, in English and in Arabic.
   A new template adds its sample here (README.md: "Adding a template"); a template without a sample
   still shows in the showcase, with a note. Images come from the reference lesson. */
(function (global) {
  'use strict';
  var IMG = '../../../../../../subjects/english/lessons/ew5-u3-grammar/res/assets/';

  function head(tag, title, task, tagClass) {
    return '<header class="lf-head"><span class="lf-tag' + (tagClass ? ' ' + tagClass : '') + '">' + tag + '</span>' +
      '<h2 class="lf-title">' + title + '</h2>' + (task ? '<p class="lf-task">' + task + '</p>' : '') + '</header>';
  }

  global.LF_SAMPLES = {
    cover: {
      en: '<div class="lf-main lf-stagger"><span class="lf-tag">Unit 3 · Grammar</span><div class="lf-ribbon"><i></i><i></i><i></i><i></i></div>' +
        '<h2 class="lf-title">How are bridges built?</h2><p class="lf-task">Today you will learn to talk about things that are done — when what happens matters more than who does it.</p>' +
        '<button class="lf-btn lf-btn-primary" type="button">Start the mission →</button></div>',
      ar: '<div class="lf-main lf-stagger"><span class="lf-tag">الوحدة الثالثة · النحو</span><div class="lf-ribbon"><i></i><i></i><i></i><i></i></div>' +
        '<h2 class="lf-title">الجملة الاسمية</h2><p class="lf-task">نتعرّف اليوم المبتدأ والخبر، وكيف نصف الأشياء من حولنا بجملة تامّة المعنى.</p>' +
        '<button class="lf-btn lf-btn-primary" type="button">ابدأ المهمّة ←</button></div>'
    },
    scene: {
      en: head('Story opener', 'A drive past the stone bridge', 'Look at the picture, then read what Omar says.') +
        '<div class="lf-main"><div class="lf-media"><img src="' + IMG + 'story_omar_dad.jpg" alt="Omar and his dad driving towards a stone bridge"></div>' +
        '<div class="lf-aside lf-stagger"><p class="lf-text">“Dad, who built that bridge?”</p><p class="lf-text">“I don’t know. But it <b>was built</b> a long time ago.”</p>' +
        '<p class="lf-note">Which matters more here: the bridge, or the builders?</p></div></div>',
      ar: head('افتتاحية القصّة', 'رحلة إلى المزرعة', 'تأمّل الصورة، ثمّ اقرأ ما قالته سارة.') +
        '<div class="lf-main"><div class="lf-media"><img src="' + IMG + 'scene_farm_crops.jpg" alt="حقل واسع فيه زرع أخضر"></div>' +
        '<div class="lf-aside lf-stagger"><p class="lf-text">قالت سارة: «الحقلُ واسعٌ».</p><p class="lf-text">وقال أخوها: «الزرعُ أخضرُ».</p>' +
        '<p class="lf-note">بماذا بدأت كلّ جملة؟ وماذا أخبرتنا عنه؟</p></div></div>'
    },
    concept: {
      en: head('Grammar discovery', 'The thing comes first', 'Read the two sentences. What moved?') +
        '<div class="lf-main"><div class="lf-stagger"><p class="lf-text">In a passive sentence, the <b>thing</b> is the subject.</p>' +
        '<p class="lf-text">We use <b>is / are</b> + the <b>third form</b> of the verb.</p><p class="lf-note">We add “by …” only when we need to say who.</p></div>' +
        '<div class="lf-aside"><div class="lf-panel lf-stagger"><p class="lf-text">Engineers design bridges.</p><p class="lf-note">↓</p><p class="lf-text"><b>Bridges are designed</b> by engineers.</p></div></div></div>',
      ar: head('اكتشاف القاعدة', 'المبتدأ والخبر', 'اقرأ الجملتين، ولاحظ الكلمة الأولى في كلّ منهما.') +
        '<div class="lf-main"><div class="lf-stagger"><p class="lf-text">الجملة الاسمية تبدأ باسم يُسمّى <b>المبتدأ</b>.</p>' +
        '<p class="lf-text">والكلمة التي تُخبرنا عنه تُسمّى <b>الخبر</b>، وبها يتمّ المعنى.</p><p class="lf-note">المبتدأ والخبر مرفوعان.</p></div>' +
        '<div class="lf-aside"><div class="lf-panel lf-stagger"><p class="lf-text"><b>الجسرُ</b> قويٌّ.</p><p class="lf-note">مبتدأ ← خبر</p><p class="lf-text"><b>الخبزُ</b> طازجٌ.</p></div></div></div>'
    },
    focus: {
      en: head('Notice', 'Say it with me', 'Listen, then say the sentence aloud.') +
        '<div class="lf-main"><p class="lf-focus-line">The bridge <b style="color:var(--lf-primary)">is made</b> of stone.</p>' +
        '<button class="lf-btn lf-btn-ghost" type="button">🔊 Listen again</button></div>',
      ar: head('لاحظ', 'اقرأ معي', 'استمع، ثمّ اقرأ الجملة بصوت واضح.') +
        '<div class="lf-main"><p class="lf-focus-line"><b style="color:var(--lf-primary)">العلمُ</b> نورٌ.</p>' +
        '<button class="lf-btn lf-btn-ghost" type="button">🔊 استمع مرّة أخرى</button></div>'
    },
    choice: {
      en: head('Guided practice', 'Choose the right verb form', '') +
        '<div class="lf-main"><p class="lf-prompt">This suspension bridge ______ of metal.</p><div class="lf-options lf-stagger">' +
        '<button class="lf-option" type="button">made</button><button class="lf-option is-correct" type="button">is made</button>' +
        '<button class="lf-option" type="button">are made</button><button class="lf-option" type="button">making</button></div>' +
        '<div class="lf-feedback is-ok">✓ <span>Yes — one bridge, so <b>is</b> + made.</span></div></div>',
      ar: head('تدريب موجّه', 'اختر الخبر المناسب', '') +
        '<div class="lf-main"><p class="lf-prompt">الشمسُ ______.</p><div class="lf-options lf-stagger">' +
        '<button class="lf-option" type="button">مشرقةٌ</button><button class="lf-option" type="button">مشرقٌ</button>' +
        '<button class="lf-option is-wrong" type="button">مشرقاتٌ</button><button class="lf-option" type="button">مشرقين</button></div>' +
        '<div class="lf-feedback is-retry">↺ <span>انظر إلى المبتدأ: «الشمسُ» مفردٌ مؤنّث، فما الخبر الذي يناسبه؟</span></div></div>'
    },
    build: {
      en: head('Your turn', 'Build the sentence', 'Tap the pieces in order.') +
        '<div class="lf-main"><div class="lf-workspace"><div class="lf-target"><span class="lf-chip">Bread</span><span class="lf-chip">is</span></div>' +
        '<div class="lf-bank lf-stagger"><span class="lf-chip">baked</span><span class="lf-chip">are</span><span class="lf-chip">in ovens.</span><span class="lf-chip">bake</span></div></div>' +
        '<div><button class="lf-btn lf-btn-primary" type="button">Check</button></div></div>',
      ar: head('دورك', 'كوّن جملة اسمية', 'اضغط الكلمات بالترتيب.') +
        '<div class="lf-main"><div class="lf-workspace"><div class="lf-target"><span class="lf-chip">الحديقةُ</span></div>' +
        '<div class="lf-bank lf-stagger"><span class="lf-chip">جميلةٌ</span><span class="lf-chip">جميلٌ</span><span class="lf-chip">في</span><span class="lf-chip">الربيعِ</span></div></div>' +
        '<div><button class="lf-btn lf-btn-primary" type="button">تحقّق</button></div></div>'
    },
    reflect: {
      en: head('Values in action', 'Safety first', '') +
        '<div class="lf-main"><p class="lf-quote">Safe bridges are built by honest, careful teams.</p><p class="lf-note">What would a caring engineer do?</p></div>',
      ar: head('قيمة نعيشها', 'الأمانة في العمل', '') +
        '<div class="lf-main"><p class="lf-quote">العملُ المتقَنُ أمانةٌ.</p><p class="lf-note">ماذا يفعل الطالب الأمين حين ينتهي من واجبه؟</p></div>'
    },
    check: {
      en: head('Mastery check', 'One more step', 'Choose the sentence that is right.', 'is-check') +
        '<div class="lf-main"><div class="lf-options lf-stagger"><button class="lf-option" type="button">Cakes is baked in ovens.</button>' +
        '<button class="lf-option is-selected" type="button">Cakes are baked in ovens.</button><button class="lf-option" type="button">Cakes are bake in ovens.</button>' +
        '<button class="lf-option" type="button">Cakes baked in ovens.</button></div></div>',
      ar: head('تحقّق من الإتقان', 'خطوة أخيرة', 'اختر الجملة الصحيحة.', 'is-check') +
        '<div class="lf-main"><div class="lf-options lf-stagger"><button class="lf-option" type="button">الطلابُ مجتهدٌ.</button>' +
        '<button class="lf-option is-selected" type="button">الطلابُ مجتهدون.</button><button class="lf-option" type="button">الطلابَ مجتهدون.</button>' +
        '<button class="lf-option" type="button">الطلابُ مجتهدين.</button></div></div>'
    },
    summary: {
      en: '<div class="lf-main lf-stagger"><div class="lf-ribbon"><i></i><i></i><i></i><i></i></div><h2 class="lf-title">Mission complete</h2>' +
        '<ul class="lf-recap"><li>The thing comes first: “The bridge …”</li><li>One thing → is. Two or more → are.</li><li>Then the third form: built, made, designed.</li></ul>' +
        '<p class="lf-note">Next: English World 5 Workbook, pages 24 and 30.</p></div>',
      ar: '<div class="lf-main lf-stagger"><div class="lf-ribbon"><i></i><i></i><i></i><i></i></div><h2 class="lf-title">أتممتَ المهمّة</h2>' +
        '<ul class="lf-recap"><li>الجملة الاسمية تبدأ باسم.</li><li>المبتدأ: الاسم الذي نتحدّث عنه.</li><li>الخبر: ما نخبر به عنه، وبه يتمّ المعنى.</li></ul>' +
        '<p class="lf-note">التالي: تدريبات كتاب النشاط.</p></div>'
    }
  };
})(window);
