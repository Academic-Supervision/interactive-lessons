/* =====================================================================
   Lesson Data — الدرس 527 · جملة الربط (القدرات العامة · التناظر اللفظي)
   Source of truth: lesson-527-jumlat-alrabt.md
   - Exact 20 mastery questions (unchanged, no additions)
   - Exact 3 graded practice drills
   - Lesson Frame v1.0.0 registered templates
   - Natural Arabic without grammatical Tashkeel
   ===================================================================== */
(function (global) {
  'use strict';

  var LESSON_DATA = {
    meta: {
      id: 'QD.V.527.BRIDGE',
      code: '527',
      lang: 'ar',
      dir: 'rtl',
      subject: 'القدرات العامة · القسم اللفظي',
      strand: 'التناظر اللفظي',
      title: 'الدرس 527 · جملة الربط',
      school: 'مدارس أجيال المواهب',
      schoolEn: 'Ajyal Al-Mawaheb Schools',
      passPct: 60,
      suggestedMinutes: 12,
      version: '1.0.0'
    },

    objectives: [
      {
        id: 'QD.V.527.ANA.BRIDGE',
        code: 'ANA.BRIDGE',
        type: 'skill',
        title: 'صياغة جملة ربط دقيقة بالاتجاه الصحيح للكشف عن العلاقة في التناظر اللفظي'
      },
      {
        id: 'QD.V.527.ANA.REFINE',
        code: 'ANA.REFINE',
        type: 'skill',
        title: 'تضييق جملة الربط بقيد محدد عند صلاحية أكثر من خيار للتمييز الدقيق'
      },
      {
        id: 'QD.V.527.A1',
        code: 'A1',
        type: 'affective',
        title: 'الالتزام بالدقة المنهجية والتثبت قبل الحكم وتجنب التسرع بالانطباع الأول'
      }
    ],

    guideForms: {
      guide_scr_cover: 'speaking',
      guide_scr_hook_ccq: 'question',
      guide_scr_skill_card: 'insight',
      guide_scr_diagram_steps: 'insight',
      guide_scr_mindmap_relations: 'speaking',
      guide_scr_example_direction: 'insight',
      guide_scr_example_narrowing: 'insight',
      guide_scr_diagram_distractors: 'insight',
      guide_scr_bridge_sim: 'directing',
      guide_scr_drill_1: 'question',
      guide_scr_drill_2: 'question',
      guide_scr_drill_3: 'question',
      guide_scr_values: 'speaking',
      guide_scr_mastery_check: 'directing',
      guide_scr_mastery_remedial: 'encourage',
      guide_scr_summary: 'mastery'
    },

    screenOrder: [
      'scr_cover',
      'scr_hook_ccq',
      'scr_skill_card',
      'scr_diagram_steps',
      'scr_mindmap_relations',
      'scr_example_direction',
      'scr_example_narrowing',
      'scr_diagram_distractors',
      'scr_bridge_sim',
      'scr_drill_1',
      'scr_drill_2',
      'scr_drill_3',
      'scr_values',
      'scr_mastery_check',
      'scr_mastery_remedial',
      'scr_summary'
    ],

    screens: [
      /* 1. COVER — Stage 1: Hook */
      {
        id: 'scr_cover',
        type: 'hero',
        template: 'cover',
        stage: 'التمهيد',
        tag: 'القدرات العامة · القسم اللفظي',
        title: 'الدرس 527 · جملة الربط',
        cue: 'ابدأ الدرس لتتعرف على مهارة جملة الربط في التناظر.',
        guideIntro: 'أهلاً بك في درس جملة الربط. سنبني معاً أداة قصيرة تختصر وقت السؤال وتضبط الإجابة بدقة.',
        voiceClipId: 'guide_scr_cover',
        image: 'assets/cover-bridge.jpg',
        imageAlt: 'جسر معماري يربط بين ضفتين يرمز إلى جملة الربط بين الكلمتين',
        lead: 'في سؤال التناظر اللفظي زوج من الكلمات بينهما علاقة، والمطلوب زوج آخر يحمل العلاقة نفسها. المهارة كلها في جملة قصيرة نصوغها قبل النظر في الخيارات.',
        metaFacts: [
          'وقت السؤال في الاختبار نحو دقيقة واحدة',
          'الجملة تأخذ ثواني قليلة وتوفّر الباقي',
          'الهدفان: صياغة الاتجاه الصحيح، وتضييق الجملة عند التباس خيارين'
        ]
      },

      /* 2. HOOK CCQ — Stage 1: Hook Check */
      {
        id: 'scr_hook_ccq',
        type: 'mcq',
        template: 'choice',
        stage: 'التمهيد',
        tag: 'سؤال تمهيدي',
        objective: 'ANA.BRIDGE',
        title: 'العلاقة لا الموضوع',
        cue: 'اختر التفسير الأدق للزوج طبّاخ : طعام.',
        guideIntro: 'قبل البدء بالتفاصيل، فكر في الزوج طبّاخ وطعام. لماذا يغري خيار قدر ومطبخ بعض الطلاب رغم أنه غير صحيح؟',
        voiceClipId: 'guide_scr_hook_ccq',
        hintClipId: 'hint_hook_ccq',
        prompt: 'في السؤال «طبّاخ : طعام»، لماذا لا يصلح الخيار «قدر : مطبخ» رغم أنه من عالم المطبخ نفسه؟',
        options: [
          {
            id: 'opt_ok',
            text: 'لأن الجملة «يُعدّ» لا تصلح له، فالتناظر يقيس العلاقة لا الموضوع',
            isCorrect: true,
            feedback: 'دقيق. الجار في الموضوع يغري بألفة كلماته، لكن المعيار هو صلاحية جملة الربط.'
          },
          {
            id: 'opt_d1',
            text: 'لأن كلمتي القدر والمطبخ ليستا من الحقل نفسه مثل الطبّاخ والطعام',
            isCorrect: false,
            misconception: 'ECHO',
            hint: 'القدر والمطبخ فعلاً من حقل المطبخ، فما الذي يفرّق التناظر عن تشابه الموضوع؟'
          },
          {
            id: 'opt_d2',
            text: 'لأن القدر أداة والطبّاخ إنسان، والتناظر يشترط تشابه النوع دائماً',
            isCorrect: false,
            misconception: 'MIX',
            hint: 'لا يشترط التناظر أن يكون الطرفان من النوع نفسه، بل أن تنطبق عليهما الجملة نفسها.'
          }
        ]
      },

      /* 3. SKILL CARD — Stage 2: Input / Discovery */
      {
        id: 'scr_skill_card',
        type: 'focus',
        template: 'focus',
        stage: 'المفهوم',
        tag: 'بطاقة المهارة',
        title: 'ما هي جملة الربط؟',
        cue: 'اقرأ القاعدة والسؤال الفارق قبل الانتقال للخطوات.',
        guideIntro: 'هذه هي القاعدة الجامعة للدرس: جملة تامة تبدأ بالكلمة الأولى وتصف علاقتها بالثانية بدقة.',
        voiceClipId: 'guide_scr_skill_card',
        focusLine: 'العلاقة جملة لها اتجاه، والجواب هو الزوج الذي يملؤها وحده.',
        definition: 'جملة الربط جملة تامة تجمع الكلمتين بعلاقتهما، وتبدأ بالكلمة الأولى.',
        keyQuestion: 'السؤال الفارق: ماذا تفعل الكلمة الأولى بالثانية؟ أو ما هي بالنسبة إليها؟',
        pillars: [
          { label: 'الاتجاه الصحيح', desc: 'نضع الكلمة الأولى في أول الجملة دائماً، ثم نختبر بها كل خيار بالترتيب نفسه.' },
          { label: 'التضييق عند التباس خيارين', desc: 'إذا صلح خياران للجملة نفسها، فالسؤال سليم غالباً والجملة واسعة؛ فنضيف إليها قيداً.' }
        ]
      },

      /* 4. DIAGRAM: 4 STEPS TO BUILD A BRIDGE SENTENCE — Stage 2 */
      {
        id: 'scr_diagram_steps',
        type: 'concept',
        template: 'concept',
        stage: 'المفهوم',
        tag: 'مخطط الخطوات',
        title: 'خطوات بناء جملة الربط',
        cue: 'تتبع الخطوات الأربع بالترتيب في المخطط المقابل.',
        guideIntro: 'استعرض الخطوات الأربع في المخطط. التزامك بصياغة الجملة قبل قراءة الخيارات يحميك من التشتت.',
        voiceClipId: 'guide_scr_diagram_steps',
        diagramKind: 'steps',
        steps: [
          { n: '١', head: 'اقرأ الزوج وحدّد الكلمة الأولى', body: 'تجاهل الخيارات مؤقتاً، واجعل الكلمة الأولى هي نقطة البداية.' },
          { n: '٢', head: 'اسأل السؤال الفارق وصُغ جملة تامة', body: 'ماذا تفعل الأولى بالثانية؟ أو ما هي بالنسبة إليها؟ صُغ جملة قصيرة واضحة.' },
          { n: '٣', head: 'جرّب الجملة بالاتجاه نفسه على الخيارات', body: 'ضع الكلمة الأولى من كل خيار في أول الجملة؛ ما لا يستقيم معناه يُستبعد.' },
          { n: '٤', head: 'ضيّق الجملة إن صلح خياران', body: 'أضف قيداً دقيقاً يصف الوظيفة أو الشرط حتى يبقى خيار واحد فقط.' }
        ],
        tip: 'الإحساس بالعلاقة يكفي في السهل، ويخذل عند أول خيارين متقاربين؛ فالجملة تُقال في الذهن ولو كانت العلاقة ظاهرة.'
      },

      /* 5. MIND MAP: FAMOUS RELATIONSHIPS — Stage 2 */
      {
        id: 'scr_mindmap_relations',
        type: 'concept',
        template: 'concept',
        stage: 'المفهوم',
        tag: 'خريطة العلاقات',
        title: 'أشهر الجمل في التناظر',
        cue: 'استعرض كل علاقة في الخريطة الذهنية لتأمل مثالها.',
        guideIntro: 'هذه الخريطة تجمع أشهر تسع علاقات في التناظر. تذكر أنها أمثلة مساعدة لا قوالب جامدة.',
        voiceClipId: 'guide_scr_mindmap_relations',
        diagramKind: 'mindmap',
        note: 'هذه أمثلة لا قوالب. فالجملة تُصاغ من الزوج الذي أمامنا، ثم تُقارن بها.',
        relations: [
          { group: 'إنتاج وأثر', rel: 'يصنع', pair: 'صائغ : خاتم', sentence: 'الصائغ يصنع الخاتم.' },
          { group: 'إنتاج وأثر', rel: 'يسبب', pair: 'برد : زكام', sentence: 'البرد يسبب الزكام.' },
          { group: 'إنتاج وأثر', rel: 'يُصنع من', pair: 'مربّى : فاكهة', sentence: 'المربّى يُصنع من الفاكهة.' },
          { group: 'تصنيف وتركيب', rel: 'جزء من', pair: 'عجلة : درّاجة', sentence: 'العجلة جزء من الدرّاجة.' },
          { group: 'تصنيف وتركيب', rel: 'نوع من', pair: 'صقر : طائر', sentence: 'الصقر نوع من الطيور.' },
          { group: 'تصنيف وتركيب', rel: 'يتّصف دائماً بـ', pair: 'فحم : سواد', sentence: 'الفحم يتّصف دائماً بالسواد.' },
          { group: 'وظيفة ومكان', rel: 'يُستعمل لـ', pair: 'مثقاب : ثقب', sentence: 'المثقاب يُستعمل للثقب.' },
          { group: 'وظيفة ومكان', rel: 'يحمي', pair: 'قشرة : بيضة', sentence: 'القشرة تحمي البيضة.' },
          { group: 'وظيفة ومكان', rel: 'يعيش في', pair: 'نحلة : خليّة', sentence: 'النحلة تعيش في الخليّة.' }
        ]
      },

      /* 6. WORKED EXAMPLE 1: DIRECTION — Stage 2 */
      {
        id: 'scr_example_direction',
        type: 'scene',
        template: 'scene',
        stage: 'مثال محلول',
        tag: 'مثال ١ · الاتجاه',
        title: 'مثال محلول: الاتجاه',
        cue: 'قارن الخيارات الأربعة بالجملة في المثال المحلول.',
        guideIntro: 'تأمل مثال كاتب ورواية. توقع العلاقة أولاً، ثم لاحظ كيف يكشف تثبيت الاتجاه الخيار المقلوب فوراً.',
        voiceClipId: 'guide_scr_example_direction',
        predictPrompt: 'توقّع أولاً: ما العلاقة الدقيقة في الزوج «كاتب : رواية»؟',
        predictOptions: [
          { id: 'pd_ok', text: 'الأول يصنع الثاني (الصانع ← المصنوع)', isCorrect: true },
          { id: 'pd_rev', text: 'الثاني يصنع الأول (المصنوع ← الصانع)', isCorrect: false },
          { id: 'pd_mix', text: 'الأول يقرأ الثاني (علاقة استخدام)', isCorrect: false }
        ],
        image: 'assets/direction-craft.jpg',
        imageAlt: 'قلم وكتاب مفتوح بجانب فرشاة ولوحة فنية توضيحاً لعلاقة الصانع والمصنوع',
        stemPair: 'كاتب : رواية',
        bridgeSentence: 'الكاتب يكتب الرواية، أي يصنعها.',
        analysis: [
          { pair: 'رسّام : لوحة', verdict: 'ok', tag: 'الجواب الصحيح', why: 'الرسّام يصنع اللوحة — نفس العلاقة ونفس الاتجاه.' },
          { pair: 'قصيدة : شاعر', verdict: 'bad', tag: 'مقلوب الاتجاه', why: 'من الحقل الصحيح لكنه مقلوب: القصيدة لا تصنع الشاعر.' },
          { pair: 'قارئ : كتاب', verdict: 'bad', tag: 'علاقة قريبة', why: 'القارئ يقرأ الكتاب ولا يصنعه.' },
          { pair: 'حبر : قلم', verdict: 'bad', tag: 'جار في الموضوع', why: 'من جوار الموضوع فقط: الحبر لا يصنع القلم.' }
        ]
      },

      /* 7. WORKED EXAMPLE 2: NARROWING — Stage 2 */
      {
        id: 'scr_example_narrowing',
        type: 'scene',
        template: 'scene',
        stage: 'مثال محلول',
        tag: 'مثال ٢ · التضييق',
        title: 'مثال محلول: التضييق',
        cue: 'لاحظ الفرق بين الجملة الواسعة والجملة المضيّقة.',
        guideIntro: 'في مثال قنفذ وشوك، توقع العلاقة أولاً، ثم لاحظ كيف يحسم القيد الجواب عندما تتقارب الخيارات.',
        voiceClipId: 'guide_scr_example_narrowing',
        predictPrompt: 'توقّع أولاً: ما القيد الأدق الذي يميّز «قنفذ : شوك» عن «طاووس : ريش»؟',
        predictOptions: [
          { id: 'pn_ok', text: 'غطاء يكسو الجسم للحماية والدفاع', isCorrect: true },
          { id: 'pn_broad', text: 'غطاء يكسو الجسم فقط (جملة واسعة)', isCorrect: false },
          { id: 'pn_place', text: 'مكان يعيش فيه الكائن', isCorrect: false }
        ],
        image: 'assets/protection-shell.jpg',
        imageAlt: 'قنفذ بشوكه بجانب سلحفاة بصدفتها توضيحاً لعلاقة الغطاء الحامي',
        stemPair: 'قنفذ : شوك',
        broadSentence: 'للقنفذ شوك — واسعة، فتصلح للسلحفاة والطاووس معاً.',
        narrowSentence: 'شوك القنفذ غطاء يحميه — مضيّقة، فتصلح للسلحفاة وحدها.',
        analysis: [
          { pair: 'سلحفاة : صدفة', verdict: 'ok', tag: 'الجواب الصحيح', why: 'صدفة السلحفاة غطاء يحميها.' },
          { pair: 'طاووس : ريش', verdict: 'bad', tag: 'جملة واسعة', why: 'ريش الطاووس للزينة لا للحماية.' },
          { pair: 'درع : جندي', verdict: 'bad', tag: 'مقلوب الاتجاه', why: 'الدرع يحمي الجندي؛ الترتيب معكوس عن قنفذ : شوك.' },
          { pair: 'غابة : قنفذ', verdict: 'bad', tag: 'جار في الموضوع', why: 'يعيد كلمة السؤال ولا يحمل علاقة الغطاء الحامي.' }
        ]
      },

      /* 8. DIAGRAM: DISTRACTOR ANATOMY & SIMILAR RELATIONS — Stage 2 */
      {
        id: 'scr_diagram_distractors',
        type: 'concept',
        template: 'concept',
        stage: 'تشريح المشتّتات',
        tag: 'الفرق بين العلاقات المتشابهة',
        title: 'تشريح المشتّتات والأخطاء الشائعة',
        cue: 'قارن أنواع المشتّتات الأربعة وكيفية كشف كل نوع.',
        guideIntro: 'معرفة كيف تُبنى المشتّتات الأربعة تجعلك تكشف الفخ قبل أن تقع فيه. خمّن نوع كل حيلة ثم اكشفها.',
        voiceClipId: 'guide_scr_diagram_distractors',
        diagramKind: 'distractors',
        distractors: [
          {
            name: 'الجار في الموضوع',
            how: 'زوج من حقل السؤال نفسه، لا تصلح له الجملة.',
            fix: 'يُكشف بتجربة الجملة عليه.',
            example: 'طبّاخ : طعام ← قدر : مطبخ'
          },
          {
            name: 'العلاقة القريبة',
            how: 'زوج بينهما علاقة حقيقية، لكنها غير علاقة السؤال (مثل «نوع من» مكان «جزء من»).',
            fix: 'يُكشف بالفعل الدقيق في الجملة.',
            example: 'غصن : شجرة ← ذهب : معدن'
          },
          {
            name: 'الاتجاه المعكوس',
            how: 'زوج صحيح العلاقة، لكنه مقلوب الترتيب.',
            fix: 'يُكشف بوضع الكلمة الأولى في أول الجملة دائماً.',
            example: 'قلم : كتابة ← كتابة : قلم'
          },
          {
            name: 'الجملة الواسعة',
            how: 'زوج يصلح لجملة عامة ولا يصلح للجملة الدقيقة.',
            fix: 'يُكشف بإضافة قيد إلى الجملة حتى يبقى خيار واحد.',
            example: 'قنفذ : شوك ← طاووس : ريش'
          }
        ]
      },

      /* 9. INTERACTIVE SIMULATION — Stage 3/5: Bridge Sentence Builder & Tester */
      {
        id: 'scr_bridge_sim',
        type: 'bridge_sim',
        template: 'build',
        stage: 'مختبر تفاعلي',
        tag: 'محاكاة جملة الربط',
        objective: 'ANA.REFINE',
        title: 'مختبر بناء وتجربة الجملة',
        cue: 'اختر الاتجاه والرابط ثم اختبر جملتك على الخيارات.',
        guideIntro: 'في هذا المختبر، كوّن جملة الربط بسحب أجزائها أو لمسها، وجرّبها مباشرة على الخيارات لترى أثر الاتجاه والتضييق.',
        voiceClipId: 'guide_scr_bridge_sim',
        hintClipId: 'hint_sim_retry',
        cases: [
          {
            id: 'sim_case_1',
            label: 'الحالة ١ · الاتجاه (كاتب : رواية)',
            w1: 'الكاتب',
            w2: 'الرواية',
            pairDisplay: 'كاتب : رواية',
            directions: [
              { id: 'fwd', label: 'الأولى ← الثانية (الكاتب ... الرواية)', ok: true },
              { id: 'rev', label: 'الثانية ← الأولى (الرواية ... الكاتب)', ok: false }
            ],
            predicates: [
              { id: 'broad', label: 'له صلة بـ (واسعة)', quality: 'broad' },
              { id: 'exact', label: 'يصنع / يكتب (دقيقة)', quality: 'exact' },
              { id: 'wrong', label: 'يقرأ (علاقة قريبة)', quality: 'wrong' }
            ],
            options: [
              { pair: 'رسّام : لوحة', role: 'ok', fwdBroad: true, fwdExact: true, fwdWrong: false, revExact: false, note: 'الرسّام يصنع اللوحة.' },
              { pair: 'قصيدة : شاعر', role: 'REV', fwdBroad: true, fwdExact: false, fwdWrong: false, revExact: true, note: 'مقلوب: الشاعر يصنع القصيدة وليس العكس.' },
              { pair: 'قارئ : كتاب', role: 'MIX', fwdBroad: true, fwdExact: false, fwdWrong: true, revExact: false, note: 'علاقة قريبة: القارئ يقرأ لا يصنع.' },
              { pair: 'حبر : قلم', role: 'ECHO', fwdBroad: true, fwdExact: false, fwdWrong: false, revExact: false, note: 'جار في الموضوع فقط.' }
            ]
          },
          {
            id: 'sim_case_2',
            label: 'الحالة ٢ · التضييق (قنفذ : شوك)',
            w1: 'القنفذ',
            w2: 'الشوك',
            pairDisplay: 'قنفذ : شوك',
            directions: [
              { id: 'fwd', label: 'الأولى ← الثانية (للقنفذ ... شوك)', ok: true },
              { id: 'rev', label: 'الثانية ← الأولى (الشوك ... القنفذ)', ok: false }
            ],
            predicates: [
              { id: 'broad', label: 'له غطاء من (واسعة)', quality: 'broad' },
              { id: 'exact', label: 'يغطّيه ليحميه (مضيّقة بقيد الحماية)', quality: 'exact' },
              { id: 'wrong', label: 'يعيش في (علاقة غير مطابقة)', quality: 'wrong' }
            ],
            options: [
              { pair: 'سلحفاة : صدفة', role: 'ok', fwdBroad: true, fwdExact: true, fwdWrong: false, revExact: false, note: 'صدفة السلحفاة غطاء يحميها.' },
              { pair: 'طاووس : ريش', role: 'JUMP', fwdBroad: true, fwdExact: false, fwdWrong: false, revExact: false, note: 'يصلح للواسعة فقط؛ الريش للزينة لا للحماية.' },
              { pair: 'درع : جندي', role: 'REV', fwdBroad: false, fwdExact: false, fwdWrong: false, revExact: true, note: 'مقلوب: الدرع يحمي الجندي.' },
              { pair: 'غابة : قنفذ', role: 'ECHO', fwdBroad: false, fwdExact: false, fwdWrong: true, revExact: false, note: 'جار في الموضوع يعيد كلمة السؤال.' }
            ]
          }
        ]
      },

      /* 10. GUIDED PRACTICE 1 (Easy) — Stage 4 */
      {
        id: 'scr_drill_1',
        type: 'mcq',
        template: 'choice',
        stage: 'التدريب المتدرّج',
        tag: 'تدريب ١ · سهل',
        objective: 'ANA.BRIDGE',
        title: 'تدريب ١: صيّاد : شبكة',
        cue: 'صُغ جملة الربط ثم اختر الزوج المطابق.',
        guideIntro: 'ابدأ بالتدريب الأول. ضع الصيّاد في أول الجملة وحدّد ما يفعله بالشبكة قبل اختيار الجواب.',
        voiceClipId: 'guide_scr_drill_1',
        hintClipId: 'hint_drill_1',
        prompt: 'صيّاد : شبكة',
        image: 'assets/drill-fisherman.jpg',
        imageAlt: 'قارب صيد خشبي مع شبكة صيد',
        skillBadge: 'مهارة: الفاعل والأداة',
        options: [
          {
            id: 'd1_ok',
            text: 'حطّاب : فأس',
            isCorrect: true,
            feedback: 'صحيح. الصيّاد يستعمل الشبكة أداة لعمله، والحطّاب يستعمل الفأس.'
          },
          {
            id: 'd1_rev',
            text: 'سمك : صيّاد',
            isCorrect: false,
            misconception: 'REV',
            hint: 'تأمل الاتجاه: هل السمك أداة يستعملها الصيّاد أم مقلوب؟'
          },
          {
            id: 'd1_echo',
            text: 'بحر : شبكة',
            isCorrect: false,
            misconception: 'ECHO',
            hint: 'هذا من جوار الموضوع فقط؛ هل البحر يستعمل الشبكة أداة لعمله؟'
          },
          {
            id: 'd1_mix',
            text: 'طبّاخ : مطعم',
            isCorrect: false,
            misconception: 'MIX',
            hint: 'المطعم مكان عمل الطبّاخ وليس أداة يستعملها في عمله.'
          }
        ]
      },

      /* 11. GUIDED PRACTICE 2 (Medium) — Stage 4 */
      {
        id: 'scr_drill_2',
        type: 'mcq',
        template: 'choice',
        stage: 'التدريب المتدرّج',
        tag: 'تدريب ٢ · متوسط',
        objective: 'ANA.BRIDGE',
        title: 'تدريب ٢: بركان : حمم',
        cue: 'اختر الزوج الذي يحمل علاقة بركان وحمم بالاتجاه نفسه.',
        guideIntro: 'في التدريب الثاني، انتبه للاتجاه جيداً: البركان هو المصدر الذي يُخرج الحمم من داخله.',
        voiceClipId: 'guide_scr_drill_2',
        hintClipId: 'hint_drill_2',
        prompt: 'بركان : حمم',
        image: 'assets/drill-volcano.jpg',
        imageAlt: 'قمة بركان تتدفق منها الحمم',
        skillBadge: 'مهارة: اتجاه المصدر',
        options: [
          {
            id: 'd2_ok',
            text: 'نبع : ماء',
            isCorrect: true,
            feedback: 'صحيح. البركان يُخرج الحمم من داخله، والنبع يُخرج الماء.'
          },
          {
            id: 'd2_rev1',
            text: 'رماد : نار',
            isCorrect: false,
            misconception: 'REV',
            hint: 'تحقق من الاتجاه: هل الرماد يُخرج النار أم العكس؟'
          },
          {
            id: 'd2_echo',
            text: 'جبل : بركان',
            isCorrect: false,
            misconception: 'ECHO',
            hint: 'تجنب جوار الموضوع؛ اختبر جملة «يُخرج من داخله» على هذا الزوج.'
          },
          {
            id: 'd2_rev2',
            text: 'مطر : سحاب',
            isCorrect: false,
            misconception: 'REV',
            hint: 'هذا الخيار مقلوب أيضاً: السحاب هو الذي يُخرج المطر.'
          }
        ]
      },

      /* 12. GUIDED PRACTICE 3 (Hard) — Stage 4 */
      {
        id: 'scr_drill_3',
        type: 'mcq',
        template: 'choice',
        stage: 'التدريب المتدرّج',
        tag: 'تدريب ٣ · صعب',
        objective: 'ANA.REFINE',
        title: 'تدريب ٣: ساعة : وقت',
        cue: 'ضيّق جملة الربط ثم اختر الزوج المطابق.',
        guideIntro: 'هذا التدريب يحتاج تضييقاً. جملة «لها صلة بالوقت» واسعة؛ حدّد الوظيفة الدقيقة للساعة.',
        voiceClipId: 'guide_scr_drill_3',
        hintClipId: 'hint_drill_3',
        prompt: 'ساعة : وقت',
        image: 'assets/drill-clock.jpg',
        imageAlt: 'ساعة يد بجانب ساعة رملية لقياس الوقت',
        skillBadge: 'مهارة: تضييق القيد',
        options: [
          {
            id: 'd3_ok',
            text: 'مسطرة : طول',
            isCorrect: true,
            feedback: 'دقيق. الساعة أداة لقياس الوقت، والمسطرة أداة لقياس الطول.'
          },
          {
            id: 'd3_echo',
            text: 'ساعة : معصم',
            isCorrect: false,
            misconception: 'ECHO',
            hint: 'المعصم مكان لبس الساعة، وليس شيئاً تقيسه الساعة.'
          },
          {
            id: 'd3_rev',
            text: 'حرارة : مقياس',
            isCorrect: false,
            misconception: 'REV',
            hint: 'العلاقة صحيحة لكن الترتيب مقلوب؛ الأداة تأتي أولاً.'
          },
          {
            id: 'd3_jump',
            text: 'منبّه : نوم',
            isCorrect: false,
            misconception: 'JUMP',
            hint: 'بينهما صلة لكن المنبّه لا يقيس النوم؛ ضيّق الجملة بقيد القياس.'
          }
        ]
      },

      /* 13. VALUES & RECAP — Stage 6: Values (A1) + Save Point */
      {
        id: 'scr_values',
        type: 'value',
        template: 'reflect',
        stage: 'التأمل والتذكّر',
        tag: 'وقفة منهجية · للتذكّر',
        objective: 'A1',
        title: 'الدقة قبل الحكم',
        cue: 'اقرأ نقاط التذكّر الأربع ثم أكّد جاهزيتك لفحص الإتقان.',
        guideIntro: 'قبل فحص الإتقان، ثبّت هذه القواعد الأربع. التمهّل ثواني لصياغة الجملة يمنع التسرّع.',
        voiceClipId: 'guide_scr_values',
        quote: 'التثبّت قبل الاختيار عادة ذهنية تقيك التسرّع في الاختبار وفي قراراتك اليومية.',
        recapPoints: [
          'الجملة قبل الخيارات.',
          'الكلمة الأولى في أول الجملة.',
          'إن صلح خياران فالجملة واسعة.',
          'الموضوع المشترك ليس علاقة.'
        ],
        commitLabel: 'أكّد الجاهزية لفحص الإتقان'
      },

      /* 14. MASTERY CHECK — Stage 7: Exact 20 Questions from lesson-527-jumlat-alrabt.md */
      {
        id: 'scr_mastery_check',
        type: 'mastery_check',
        template: 'check',
        isMastery: true,
        stage: 'فحص الإتقان',
        tag: 'اختبار: جملة الربط',
        title: 'فحص الإتقان: جملة الربط',
        cue: 'أجب عن الأسئلة العشرين بمحاولة واحدة لكل سؤال.',
        guideIntro: 'الآن فحص الإتقان: عشرون سؤالاً بلا تلميحات، بمحاولة واحدة لكل سؤال. طبّق جملة الربط بهدوء.',
        voiceClipId: 'guide_scr_mastery_check',
        passPct: 60,
        suggestedMinutes: 12,
        questions: [
          {
            num: 1, slot: 'A1', objective: 'ANA.BRIDGE', difficulty: 'easy',
            prompt: 'نجّار : خزانة',
            explanation: 'الجملة: النجّار يصنع الخزانة. والخيّاط يصنع الثوب، والصانع أولاً في الزوجين.',
            options: [
              { id: 'q1_ok', text: 'خيّاط : ثوب', isCorrect: true },
              { id: 'q1_rev', text: 'كتاب : مؤلّف', isCorrect: false, tag: 'REV' },
              { id: 'q1_echo', text: 'منشار : خشب', isCorrect: false, tag: 'ECHO' },
              { id: 'q1_mix', text: 'بائع : سلعة', isCorrect: false, tag: 'MIX' }
            ]
          },
          {
            num: 2, slot: 'A1', objective: 'ANA.BRIDGE', difficulty: 'easy',
            prompt: 'إسكافي : حذاء',
            explanation: 'الجملة: الإسكافي يصنع الحذاء. والفخّاري يصنع الجرّة، والصانع أولاً في الزوجين.',
            options: [
              { id: 'q2_ok', text: 'فخّاري : جرّة', isCorrect: true },
              { id: 'q2_rev', text: 'لوحة : رسّام', isCorrect: false, tag: 'REV' },
              { id: 'q2_echo', text: 'رباط : حذاء', isCorrect: false, tag: 'ECHO' },
              { id: 'q2_mix', text: 'تاجر : بضاعة', isCorrect: false, tag: 'MIX' }
            ]
          },
          {
            num: 3, slot: 'A6', objective: 'ANA.BRIDGE', difficulty: 'easy',
            prompt: 'نسر : طائر',
            explanation: 'الجملة: النسر نوع من الطيور. والسلمون نوع من الأسماك، والنوع أولاً ثم فئته.',
            options: [
              { id: 'q3_ok', text: 'سلمون : سمك', isCorrect: true },
              { id: 'q3_rev', text: 'زاحف : تمساح', isCorrect: false, tag: 'REV' },
              { id: 'q3_echo', text: 'عشّ : نسر', isCorrect: false, tag: 'ECHO' },
              { id: 'q3_mix', text: 'جناح : طائر', isCorrect: false, tag: 'MIX' }
            ]
          },
          {
            num: 4, slot: 'A6', objective: 'ANA.BRIDGE', difficulty: 'easy',
            prompt: 'قمح : حبوب',
            explanation: 'الجملة: القمح نوع من الحبوب. والعدس نوع من البقول، والنوع أولاً ثم فئته.',
            options: [
              { id: 'q4_ok', text: 'عدس : بقول', isCorrect: true },
              { id: 'q4_rev', text: 'فاكهة : موز', isCorrect: false, tag: 'REV' },
              { id: 'q4_echo', text: 'خبز : قمح', isCorrect: false, tag: 'ECHO' },
              { id: 'q4_mix', text: 'سنبلة : قمح', isCorrect: false, tag: 'MIX' }
            ]
          },
          {
            num: 5, slot: 'A2', objective: 'ANA.BRIDGE', difficulty: 'medium',
            prompt: 'غصن : شجرة',
            explanation: 'الجملة: الغصن جزء من الشجرة. والإصبع جزء من اليد. أما الذهب فنوع من المعادن لا جزء منها.',
            options: [
              { id: 'q5_ok', text: 'إصبع : يد', isCorrect: true },
              { id: 'q5_rev', text: 'كتاب : صفحة', isCorrect: false, tag: 'REV' },
              { id: 'q5_echo', text: 'ظلّ : شجرة', isCorrect: false, tag: 'ECHO' },
              { id: 'q5_mix', text: 'ذهب : معدن', isCorrect: false, tag: 'MIX' }
            ]
          },
          {
            num: 6, slot: 'A2', objective: 'ANA.BRIDGE', difficulty: 'medium',
            prompt: 'شاشة : حاسوب',
            explanation: 'الجملة: الشاشة جزء من الحاسوب. والعدسة جزء من الكاميرا. أما التفاح فنوع من الفاكهة لا جزء منها.',
            options: [
              { id: 'q6_ok', text: 'عدسة : كاميرا', isCorrect: true },
              { id: 'q6_rev', text: 'سفينة : شراع', isCorrect: false, tag: 'REV' },
              { id: 'q6_echo', text: 'كهرباء : حاسوب', isCorrect: false, tag: 'ECHO' },
              { id: 'q6_mix', text: 'تفاح : فاكهة', isCorrect: false, tag: 'MIX' }
            ]
          },
          {
            num: 7, slot: 'A3', objective: 'ANA.BRIDGE', difficulty: 'medium',
            prompt: 'تدخين : سعال',
            explanation: 'الجملة: التدخين يسبب السعال. والإسراف يسبب الفقر، والسبب أولاً ثم نتيجته.',
            options: [
              { id: 'q7_ok', text: 'إسراف : فقر', isCorrect: true },
              { id: 'q7_rev', text: 'تعب : جهد', isCorrect: false, tag: 'REV' },
              { id: 'q7_echo', text: 'دخان : رئة', isCorrect: false, tag: 'ECHO' },
              { id: 'q7_mix', text: 'دواء : مرض', isCorrect: false, tag: 'MIX' }
            ]
          },
          {
            num: 8, slot: 'A3', objective: 'ANA.BRIDGE', difficulty: 'medium',
            prompt: 'زلزال : دمار',
            explanation: 'الجملة: الزلزال يسبب الدمار. والجفاف يسبب الذبول، والسبب أولاً ثم نتيجته.',
            options: [
              { id: 'q8_ok', text: 'جفاف : ذبول', isCorrect: true },
              { id: 'q8_rev', text: 'ذوبان : حرارة', isCorrect: false, tag: 'REV' },
              { id: 'q8_echo', text: 'أرض : زلزال', isCorrect: false, tag: 'ECHO' },
              { id: 'q8_mix', text: 'مظلّة : مطر', isCorrect: false, tag: 'MIX' }
            ]
          },
          {
            num: 9, slot: 'A4', objective: 'ANA.BRIDGE', difficulty: 'medium',
            prompt: 'ميزان : وزن',
            explanation: 'الجملة: الميزان أداة تُستعمل للوزن. والمكنسة أداة تُستعمل للتنظيف، والأداة أولاً ثم عملها.',
            options: [
              { id: 'q9_ok', text: 'مكنسة : تنظيف', isCorrect: true },
              { id: 'q9_rev', text: 'قطع : مقصّ', isCorrect: false, tag: 'REV' },
              { id: 'q9_echo', text: 'وزن : ثقل', isCorrect: false, tag: 'ECHO' },
              { id: 'q9_mix', text: 'طبيب : علاج', isCorrect: false, tag: 'MIX' }
            ]
          },
          {
            num: 10, slot: 'A4', objective: 'ANA.BRIDGE', difficulty: 'medium',
            prompt: 'مفتاح : فتح',
            explanation: 'الجملة: المفتاح أداة تُستعمل للفتح. والقلم أداة تُستعمل للكتابة، والأداة أولاً ثم عملها.',
            options: [
              { id: 'q10_ok', text: 'قلم : كتابة', isCorrect: true },
              { id: 'q10_rev', text: 'حفر : معول', isCorrect: false, tag: 'REV' },
              { id: 'q10_echo', text: 'فتح : باب', isCorrect: false, tag: 'ECHO' },
              { id: 'q10_mix', text: 'نجّار : نجارة', isCorrect: false, tag: 'MIX' }
            ]
          },
          {
            num: 11, slot: 'A5', objective: 'ANA.BRIDGE', difficulty: 'hard',
            prompt: 'عسل : حلاوة',
            explanation: 'الجملة: العسل حلو دائماً، والحلاوة صفة لازمة له. والملح مالح دائماً. أما الشاي فقد يُحلّى وقد لا يُحلّى، فالحلاوة ليست لازمة له.',
            options: [
              { id: 'q11_ok', text: 'ملح : ملوحة', isCorrect: true },
              { id: 'q11_rev', text: 'حموضة : ليمون', isCorrect: false, tag: 'REV' },
              { id: 'q11_echo', text: 'نحل : عسل', isCorrect: false, tag: 'ECHO' },
              { id: 'q11_mix', text: 'شاي : حلاوة', isCorrect: false, tag: 'MIX' }
            ]
          },
          {
            num: 12, slot: 'A5', objective: 'ANA.BRIDGE', difficulty: 'hard',
            prompt: 'نار : حرارة',
            explanation: 'الجملة: النار حارة دائماً، والحرارة صفة لازمة لها. والحديد صلب دائماً. أما الحساء فقد يكون حاراً وقد يبرد، فالحرارة ليست لازمة له.',
            options: [
              { id: 'q12_ok', text: 'حديد : صلابة', isCorrect: true },
              { id: 'q12_rev', text: 'لمعان : ذهب', isCorrect: false, tag: 'REV' },
              { id: 'q12_echo', text: 'حطب : نار', isCorrect: false, tag: 'ECHO' },
              { id: 'q12_mix', text: 'حساء : حرارة', isCorrect: false, tag: 'MIX' }
            ]
          },
          {
            num: 13, slot: 'B1', objective: 'ANA.REFINE', difficulty: 'medium',
            prompt: 'طبيب : مستشفى',
            explanation: 'جملة «الطبيب يوجد في المستشفى» تصلح للمعلّم والتلميذ معاً. فنضيّقها: الطبيب يعمل في المستشفى. والمعلّم يعمل في المدرسة، أما التلميذ فيتعلّم فيها.',
            options: [
              { id: 'q13_ok', text: 'معلّم : مدرسة', isCorrect: true },
              { id: 'q13_jump', text: 'تلميذ : مدرسة', isCorrect: false, tag: 'JUMP' },
              { id: 'q13_rev', text: 'مصنع : عامل', isCorrect: false, tag: 'REV' },
              { id: 'q13_echo', text: 'دواء : مستشفى', isCorrect: false, tag: 'ECHO' }
            ]
          },
          {
            num: 14, slot: 'B1', objective: 'ANA.REFINE', difficulty: 'medium',
            prompt: 'طيّار : طائرة',
            explanation: 'جملة «الطيّار يركب الطائرة» تصلح للربّان والمسافر معاً. فنضيّقها: الطيّار يقود الطائرة. والربّان يقود السفينة، أما المسافر فيركب ولا يقود.',
            options: [
              { id: 'q14_ok', text: 'ربّان : سفينة', isCorrect: true },
              { id: 'q14_jump', text: 'مسافر : قطار', isCorrect: false, tag: 'JUMP' },
              { id: 'q14_rev', text: 'حافلة : سائق', isCorrect: false, tag: 'REV' },
              { id: 'q14_echo', text: 'مطار : طائرة', isCorrect: false, tag: 'ECHO' }
            ]
          },
          {
            num: 15, slot: 'B2', objective: 'ANA.REFINE', difficulty: 'medium',
            prompt: 'خوذة : رأس',
            explanation: 'جملة «الخوذة تُلبس على الرأس» تصلح للقفّاز والخاتم معاً. فنضيّقها: الخوذة تُلبس لتحمي الرأس. والقفّاز يحمي اليد، أما الخاتم فزينة لا حماية.',
            options: [
              { id: 'q15_ok', text: 'قفّاز : يد', isCorrect: true },
              { id: 'q15_jump', text: 'خاتم : إصبع', isCorrect: false, tag: 'JUMP' },
              { id: 'q15_rev', text: 'قدم : حذاء', isCorrect: false, tag: 'REV' },
              { id: 'q15_mix', text: 'شعر : رأس', isCorrect: false, tag: 'MIX' }
            ]
          },
          {
            num: 16, slot: 'B2', objective: 'ANA.REFINE', difficulty: 'medium',
            prompt: 'سياج : حديقة',
            explanation: 'جملة «السياج يحيط بالحديقة» تصلح للسور والحزام معاً. فنضيّقها: السياج يحيط بالحديقة ليحميها. والسور يحمي المدينة، أما الحزام فيشدّ الثوب ولا يحمي الخصر.',
            options: [
              { id: 'q16_ok', text: 'سور : مدينة', isCorrect: true },
              { id: 'q16_jump', text: 'حزام : خصر', isCorrect: false, tag: 'JUMP' },
              { id: 'q16_rev', text: 'قصر : حارس', isCorrect: false, tag: 'REV' },
              { id: 'q16_mix', text: 'زهرة : حديقة', isCorrect: false, tag: 'MIX' }
            ]
          },
          {
            num: 17, slot: 'B3', objective: 'ANA.REFINE', difficulty: 'hard',
            prompt: 'خبز : دقيق',
            explanation: 'جملة «الخبز له صلة بالدقيق» تصلح لبدائل كثيرة. فنضيّقها: الخبز يُصنع من الدقيق. والجبن يُصنع من الحليب، أما الشاي فيُعدّ في الإبريق ولا يُصنع منه.',
            options: [
              { id: 'q17_ok', text: 'جبن : حليب', isCorrect: true },
              { id: 'q17_jump', text: 'شاي : إبريق', isCorrect: false, tag: 'JUMP' },
              { id: 'q17_rev', text: 'قطن : قميص', isCorrect: false, tag: 'REV' },
              { id: 'q17_mix', text: 'قمح : سنبلة', isCorrect: false, tag: 'MIX' }
            ]
          },
          {
            num: 18, slot: 'B3', objective: 'ANA.REFINE', difficulty: 'hard',
            prompt: 'ورق : شجر',
            explanation: 'جملة «الورق يأتي من الشجر» واسعة. فنضيّقها: الورق يُصنع من الشجر. والزيت يُصنع من الزيتون، أما الطعام فيوضع في الصحن ولا يُصنع منه.',
            options: [
              { id: 'q18_ok', text: 'زيت : زيتون', isCorrect: true },
              { id: 'q18_jump', text: 'طعام : صحن', isCorrect: false, tag: 'JUMP' },
              { id: 'q18_rev', text: 'صوف : سترة', isCorrect: false, tag: 'REV' },
              { id: 'q18_mix', text: 'جذع : شجر', isCorrect: false, tag: 'MIX' }
            ]
          },
          {
            num: 19, slot: 'B4', objective: 'ANA.REFINE', difficulty: 'hard',
            prompt: 'إهمال : فشل',
            explanation: 'جملة «الإهمال يرتبط بالفشل» تصلح للمدرسة والنجاح أيضاً. فنضيّقها: الإهمال يسبب الفشل. والاجتهاد يسبب النجاح، أما المدرسة فمكان لا سبب.',
            options: [
              { id: 'q19_ok', text: 'اجتهاد : نجاح', isCorrect: true },
              { id: 'q19_jump', text: 'مدرسة : نجاح', isCorrect: false, tag: 'JUMP' },
              { id: 'q19_rev', text: 'ندم : خطأ', isCorrect: false, tag: 'REV' },
              { id: 'q19_mix', text: 'كسل : خمول', isCorrect: false, tag: 'MIX' }
            ]
          },
          {
            num: 20, slot: 'B4', objective: 'ANA.REFINE', difficulty: 'hard',
            prompt: 'رياح : أمواج',
            explanation: 'جملة «الرياح ترتبط بالأمواج» واسعة. فنضيّقها: الرياح تسبب الأمواج. والحرارة تسبب التبخّر، أما الغيوم فتوجد في السماء ولا تسببها.',
            options: [
              { id: 'q20_ok', text: 'حرارة : تبخّر', isCorrect: true },
              { id: 'q20_jump', text: 'غيوم : سماء', isCorrect: false, tag: 'JUMP' },
              { id: 'q20_rev', text: 'صدأ : رطوبة', isCorrect: false, tag: 'REV' },
              { id: 'q20_mix', text: 'بحر : أمواج', isCorrect: false, tag: 'MIX' }
            ]
          }
        ]
      },

      /* 15. REMEDIAL LOOP — Stage 7 (shown only when below 60% mastery) */
      {
        id: 'scr_mastery_remedial',
        type: 'mastery_remedial',
        template: 'reflect',
        stage: 'مراجعة علاجية',
        tag: 'دعم ومراجعة',
        title: 'مراجعة النقاط التي تحتاج تثبيتاً',
        cue: 'راجع الشروح المختصرة ثم أعد التحقق من الأسئلة الفائتة.',
        guideIntro: 'توقّف قصيراً عند الأسئلة التي لم تصبها، ولاحظ أين كان الاتجاه أو القيد، ثم جرّب محاولة ثانية.',
        voiceClipId: 'guide_scr_mastery_remedial'
      },

      /* 16. SUMMARY / FINALE — Stage 7 */
      {
        id: 'scr_summary',
        type: 'finale',
        template: 'summary',
        stage: 'الخلاصة',
        tag: 'نهاية الدرس',
        title: 'خلاصة الدرس 527 · جملة الربط',
        noTask: true,
        guideIntro: 'أنهيت درس جملة الربط. يمكنك مراجعة شروح الأسئلة العشرين في أي وقت لترسيخ المهارة.',
        voiceClipId: 'guide_scr_summary',
        recap: [
          'جملة الربط تُصاغ قبل النظر في الخيارات وتبدأ بالكلمة الأولى.',
          'الاتجاه جزء أصيل من العلاقة، وقلب الترتيب يفسد التناظر.',
          'إذا صلح خياران فالجملة واسعة وتحتاج قيداً يضيّقها.',
          'الموضوع المشترك لا يصنع علاقة؛ المعيار هو صلاحية الجملة وحدها.'
        ]
      }
    ]
  };

  global.LESSON_DATA = LESSON_DATA;
})(typeof window !== 'undefined' ? window : this);
