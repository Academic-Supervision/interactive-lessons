/**
 * Lesson Data — القدرات العامة · القسم اللفظي · الدرس 527: جملة الربط (التناظر اللفظي)
 * 100% grounded in lesson-527-jumlat-alrabt.md (zero invented questions).
 * Follows PEDAGOGY.md A3, A5, A6, A8, A9 and ARCHITECTURE.md §4.13–4.14.
 */
(function (global) {
  'use strict';

  const LESSON_DATA = {
    meta: {
      id: 'QD.V.527.BRIDGE',
      slug: 'qd-v-527-bridge',
      number: '527',
      lang: 'ar',
      dir: 'rtl',
      ageGroup: 'teen',
      subject: 'القدرات العامة · القسم اللفظي',
      unit: 'التناظر اللفظي',
      title: 'جملة الربط',
      passThresholdPct: 60,
      examMinutes: 12
    },

    objectives: [
      {
        id: 'QD.V.527.O1',
        code: 'O1',
        domainCode: 'ANA.BRIDGE',
        type: 'skill',
        title: 'صياغة جملة ربط دقيقة بالاتجاه الصحيح تبدأ بالكلمة الأولى'
      },
      {
        id: 'QD.V.527.O2',
        code: 'O2',
        domainCode: 'ANA.REFINE',
        type: 'skill',
        title: 'تضييق جملة الربط بإضافة قيد دقيق حين يصلح لها أكثر من خيار'
      },
      {
        id: 'QD.V.527.A1',
        code: 'A1',
        domainCode: 'QD.V.527.A1',
        type: 'affective',
        title: 'الالتزام بصياغة جملة الربط قبل النظر في الخيارات وإدارة وقت السؤال بهدوء'
      }
    ],

    screenOrder: [
      'scr_hook_intro',
      'scr_discover_direction',
      'scr_discover_narrowing',
      'scr_common_bridges',
      'scr_errors_clinic',
      'scr_prac_1',
      'scr_prac_2',
      'scr_prac_3',
      'scr_hots_distractors',
      'scr_values_recall',
      'scr_mastery_intro',
      'scr_mastery_test',
      'scr_mastery_gate',
      'scr_mastery_remedial',
      'scr_mastery_recheck',
      'scr_finale'
    ],

    screens: [
      {
        id: 'scr_hook_intro',
        slideNo: 1,
        stage: 'stage_1_hook',
        phase: 'discover',
        badge: '١ · التمهيد والمهارة',
        pathType: 'core',
        type: 'hook_cards',
        title: 'ما هي جملة الربط',
        cue: 'اضغط على البطاقات الثلاث لاكتشاف فكرة جملة الربط.',
        guideAudio: 'guide_scr_hook_intro',
        guideForm: 'speaking',
        guideIntro: 'في التناظر اللفظي نصوغ جملة قصيرة قبل النظر في الخيارات. افتح البطاقات الثلاث لتعرف القاعدة الأساسية.',
        lead: 'في سؤال التناظر اللفظي زوج من الكلمات بينهما علاقة، والمطلوب زوج آخر يحمل العلاقة نفسها. والمهارة كلها في جملة قصيرة نصوغها قبل النظر في الخيارات نسمّيها جملة الربط.',
        cards: [
          {
            id: 'card_skill',
            tag: 'بطاقة المهارة',
            heading: 'تعريف جملة الربط',
            body: 'جملة الربط جملة تامة تجمع الكلمتين بعلاقتهما، وتبدأ بالكلمة الأولى. وفي هذا الدرس أمران: أن نصوغها بالاتجاه الصحيح، وأن نضيّقها حين يصلح لها خياران.'
          },
          {
            id: 'card_question',
            tag: 'السؤال الفارق',
            heading: 'كيف أصوغها؟',
            body: 'ماذا تفعل الكلمة الأولى بالثانية؟ أو ما هي بالنسبة إليها؟'
          },
          {
            id: 'card_time',
            tag: 'إدارة الوقت',
            heading: 'ثوانٍ قليلة توفّر الدقيقة',
            body: 'وقت السؤال في الاختبار نحو دقيقة واحدة، والجملة تأخذ منه ثواني قليلة، وتوفّر الباقي.'
          }
        ],
        oneLineIdea: 'العلاقة جملة لها اتجاه، والجواب هو الزوج الذي يملؤها وحده.'
      },

      {
        id: 'scr_discover_direction',
        slideNo: 2,
        stage: 'stage_2_discovery',
        phase: 'discover',
        badge: '٢ · الاستكشاف: الاتجاه',
        pathType: 'core',
        type: 'worked_direction',
        objectiveId: 'QD.V.527.O1',
        title: 'مثال محلول: الاتجاه',
        cue: 'جرّب جملة الربط على كل خيار بالضغط عليه.',
        guideAudio: 'guide_scr_discover_direction',
        guideForm: 'insight',
        guideIntro: 'لاحظ كيف نبدأ بالكلمة الأولى: الكاتب يصنع الرواية. جرّب الجملة على كل خيار لتكتشف أثر الاتجاه.',
        stem: 'كاتب : رواية',
        wordA: 'كاتب',
        wordB: 'رواية',
        bridgeSentence: 'الكاتب يكتب الرواية، أي يصنعها.',
        options: [
          {
            id: 'dir_1',
            text: 'قصيدة : شاعر',
            verdict: 'reject',
            tag: 'مقلوب',
            diagnosis: 'من الحقل الصحيح، لكنه مقلوب: القصيدة لا تصنع الشاعر.'
          },
          {
            id: 'dir_2',
            text: 'رسّام : لوحة',
            verdict: 'accept',
            tag: 'الجواب الصحيح',
            diagnosis: 'يصلح تماماً: الرسّام يصنع اللوحة. وهذا هو الجواب.'
          },
          {
            id: 'dir_3',
            text: 'قارئ : كتاب',
            verdict: 'reject',
            tag: 'علاقة قريبة',
            diagnosis: 'علاقة أخرى قريبة: القارئ يقرأ الكتاب ولا يصنعه.'
          },
          {
            id: 'dir_4',
            text: 'حبر : قلم',
            verdict: 'reject',
            tag: 'جوار الموضوع',
            diagnosis: 'من جوار الموضوع فقط: الحبر لا يصنع القلم.'
          }
        ]
      },

      {
        id: 'scr_discover_narrowing',
        slideNo: 3,
        stage: 'stage_2_discovery',
        phase: 'discover',
        badge: '٢ · الاستكشاف: التضييق',
        pathType: 'core',
        type: 'worked_narrowing',
        objectiveId: 'QD.V.527.O2',
        title: 'مثال محلول: التضييق',
        cue: 'جرّب الجملة الأولى، ثم اضغط لتضييقها بقيد أدق.',
        guideAudio: 'guide_scr_discover_narrowing',
        guideForm: 'insight',
        guideIntro: 'عندما يصلح خياران معاً فالمشكلة في اتساع الجملة لا في السؤال. جرّب الجملة الواسعة ثم ضيّقها.',
        stem: 'قنفذ : شوك',
        broadSentence: 'للقنفذ شوك.',
        broadNote: 'تصلح للسلحفاة والطاووس معاً، فهي واسعة.',
        narrowSentence: 'شوك القنفذ غطاء يحميه.',
        narrowNote: 'الآن تصلح للسلحفاة وحدها، فصدفتها تحميها.',
        options: [
          {
            id: 'nar_1',
            text: 'سلحفاة : صدفة',
            fitsBroad: true,
            fitsNarrow: true,
            tagNarrow: 'الجواب الصحيح',
            diagnosis: 'تصلح وحدها بعد التضييق: صدفتها غطاء يحميها.'
          },
          {
            id: 'nar_2',
            text: 'طاووس : ريش',
            fitsBroad: true,
            fitsNarrow: false,
            tagNarrow: 'زينة لا حماية',
            diagnosis: 'صلحت للجملة الواسعة، لكن ريش الطاووس زينة لا حماية.'
          },
          {
            id: 'nar_3',
            text: 'درع : جندي',
            fitsBroad: false,
            fitsNarrow: false,
            tagNarrow: 'مقلوب',
            diagnosis: 'مقلوب الترتيب، إذ بدأ بالدرع قبل الجندي.'
          },
          {
            id: 'nar_4',
            text: 'غابة : قنفذ',
            fitsBroad: false,
            fitsNarrow: false,
            tagNarrow: 'تكرار الكلمة',
            diagnosis: 'يعيد كلمة السؤال ولا يحمل العلاقة.'
          }
        ]
      },

      {
        id: 'scr_common_bridges',
        slideNo: 4,
        stage: 'stage_2_discovery',
        phase: 'discover',
        badge: '٢ · خريطة العلاقات',
        pathType: 'core',
        type: 'bridge_explorer',
        title: 'أشهر الجمل في التناظر',
        cue: 'تصفّح أشهر جمل الربط لتتدرّب على صياغتها.',
        guideAudio: 'guide_scr_common_bridges',
        guideForm: 'speaking',
        guideIntro: 'تعرّف أشهر صيغ الربط في التناظر اللفظي، وتذكّر أنها أمثلة تساعدك وليست قوالب جامدة.',
        items: [
          { relation: 'يصنع', pair: 'صائغ : خاتم', example: 'الصائغ يصنع الخاتم.' },
          { relation: 'جزء من', pair: 'عجلة : درّاجة', example: 'العجلة جزء من الدرّاجة.' },
          { relation: 'نوع من', pair: 'صقر : طائر', example: 'الصقر نوع من الطيور.' },
          { relation: 'يسبب', pair: 'برد : زكام', example: 'البرد يسبب الزكام.' },
          { relation: 'يُستعمل لـ', pair: 'مثقاب : ثقب', example: 'المثقاب يُستعمل للثقب.' },
          { relation: 'يُصنع من', pair: 'مربّى : فاكهة', example: 'المربّى يُصنع من الفاكهة.' },
          { relation: 'يتّصف دائماً بـ', pair: 'فحم : سواد', example: 'الفحم يتّصف دائماً بالسواد.' },
          { relation: 'يحمي', pair: 'قشرة : بيضة', example: 'القشرة تحمي البيضة.' },
          { relation: 'يعيش في', pair: 'نحلة : خليّة', example: 'النحلة تعيش في الخليّة.' }
        ],
        principle: 'وهذه أمثلة لا قوالب. فالجملة تُصاغ من الزوج الذي أمامنا، ثم تُقارن بها.'
      },

      {
        id: 'scr_errors_clinic',
        slideNo: 5,
        stage: 'stage_3_check',
        phase: 'discover',
        badge: '٣ · التحقق وكشف الأخطاء',
        pathType: 'core',
        type: 'errors_clinic',
        title: 'أخطاء شائعة وكيف نتجنّبها',
        cue: 'افتح كل خطأ شائع لتعرف كيف تتجنّبه.',
        guideAudio: 'guide_scr_errors_clinic',
        guideForm: 'question',
        guideIntro: 'كثير من الأخطاء في التناظر تتكرر بالصورة نفسها. افتح كل عبارة لتكشف الخطأ وقاعدة تصحيحه.',
        errors: [
          {
            id: 'err_1',
            myth: 'أختار الزوج الأقرب إلى موضوع السؤال.',
            truth: 'يبدو معقولاً لأن الكلمات مألوفة، لكن التناظر يقيس العلاقة لا الموضوع. في «طبّاخ : طعام» يغري «قدر : مطبخ» لأنه من المطبخ، والجملة «يُعدّ» لا تصلح له. فنسأل: أتصلح جملتي لهذا الزوج؟'
          },
          {
            id: 'err_2',
            myth: 'العلاقة واضحة، فلا حاجة إلى جملة.',
            truth: 'الإحساس بالعلاقة يكفي في السهل، ويخذل عند أول خيارين متقاربين. فالجملة تُقال في الذهن ولو كانت العلاقة ظاهرة.'
          },
          {
            id: 'err_3',
            myth: 'ترتيب الكلمتين لا يهم.',
            truth: 'يبدو ذلك لأن الكلمتين في الخيار المقلوب من الحقل نفسه، لكن الاتجاه جزء من العلاقة. «القلم للكتابة» صحيحة، و«الكتابة للقلم» لا معنى لها. فنضع الكلمة الأولى من الخيار في أول الجملة دائماً.'
          },
          {
            id: 'err_4',
            myth: 'جملة مثل: بينهما صلة، تكفي.',
            truth: 'هي صحيحة لكنها واسعة، فتصلح لكل الخيارات تقريباً. والجملة النافعة تصلح لخيار واحد. فإن صلحت لاثنين ضيّقناها.'
          },
          {
            id: 'err_5',
            myth: 'إذا صلح خياران فالسؤال فيه خطأ.',
            truth: 'السؤال سليم غالباً، والجملة هي الواسعة. فنضيف إليها قيداً حتى يبقى خيار واحد.'
          }
        ]
      },

      {
        id: 'scr_prac_1',
        slideNo: 6,
        stage: 'stage_4_practice',
        phase: 'practice',
        badge: '٤ · تدريب متدرّج (سهل)',
        pathType: 'core',
        type: 'practice_mcq',
        objectiveId: 'QD.V.527.O1',
        difficulty: 'سهل',
        title: 'التدريب ١: صيّاد : شبكة',
        cue: 'صُغ جملة الربط في ذهنك ثم اختر الزوج المطابق.',
        guideAudio: 'guide_scr_prac_1',
        guideForm: 'question',
        guideIntro: 'ابدأ بالكلمة الأولى: ماذا يفعل الصيّاد بالشبكة؟ صُغ جملة الربط ثم اختر الزوج المطابق.',
        stem: 'صيّاد : شبكة',
        solutionBridge: 'الصيّاد يستعمل الشبكة أداة لعمله.',
        options: [
          {
            id: 'p1_a',
            text: 'حطّاب : فأس',
            isCorrect: true,
            feedback: 'صحيح: الصيّاد يستعمل الشبكة أداة لعمله، والحطّاب يستعمل الفأس.'
          },
          {
            id: 'p1_b',
            text: 'سمك : صيّاد',
            isCorrect: false,
            misconception: 'REV',
            hint: 'الاتجاه معكوس؛ ضع الكلمة الأولى في أول الجملة وتحقق هل هي صاحب الأداة.'
          },
          {
            id: 'p1_c',
            text: 'بحر : شبكة',
            isCorrect: false,
            misconception: 'ECHO',
            hint: 'هذا من جوار الموضوع فقط؛ جرّب جملة الأداة على الكلمتين.'
          },
          {
            id: 'p1_d',
            text: 'طبّاخ : مطعم',
            isCorrect: false,
            misconception: 'MIX',
            hint: 'العلاقة هنا مكان عمل لا أداة عمل؛ راجع الفعل الدقيق في جملتك.'
          }
        ]
      },

      {
        id: 'scr_prac_2',
        slideNo: 7,
        stage: 'stage_4_practice',
        phase: 'practice',
        badge: '٤ · تدريب متدرّج (متوسط)',
        pathType: 'core',
        type: 'practice_mcq',
        objectiveId: 'QD.V.527.O1',
        difficulty: 'متوسط',
        title: 'التدريب ٢: بركان : حمم',
        cue: 'صُغ جملة الربط بالاتجاه الصحيح ثم اختر الجواب.',
        guideAudio: 'guide_scr_prac_2',
        guideForm: 'question',
        guideIntro: 'انتبه إلى الاتجاه في «بركان : حمم»: ماذا يُخرج البركان من داخله؟ اختر الزوج المطابق.',
        stem: 'بركان : حمم',
        solutionBridge: 'البركان يُخرج الحمم من داخله.',
        options: [
          {
            id: 'p2_a',
            text: 'نبع : ماء',
            isCorrect: true,
            feedback: 'أحسنت: البركان يُخرج الحمم من داخله، والنبع يُخرج الماء.'
          },
          {
            id: 'p2_b',
            text: 'رماد : نار',
            isCorrect: false,
            misconception: 'REV',
            hint: 'هذا الزوج مقلوب؛ ابدأ بالمصدر الذي يُخرج الشيء أولاً.'
          },
          {
            id: 'p2_c',
            text: 'جبل : بركان',
            isCorrect: false,
            misconception: 'ECHO',
            hint: 'هذا الخيار يعيد كلمة السؤال ولا يحمل علاقة الإخراج.'
          },
          {
            id: 'p2_d',
            text: 'مطر : سحاب',
            isCorrect: false,
            misconception: 'REV',
            hint: 'الاتجاه مقلوب أيضاً؛ أيهما المصدر الذي يُخرج الآخر؟'
          }
        ]
      },

      {
        id: 'scr_prac_3',
        slideNo: 8,
        stage: 'stage_4_practice',
        phase: 'practice',
        badge: '٤ · تدريب متدرّج (صعب)',
        pathType: 'core',
        type: 'practice_mcq',
        objectiveId: 'QD.V.527.O2',
        difficulty: 'صعب',
        title: 'التدريب ٣: ساعة : وقت',
        cue: 'ضيّق جملة الربط بقيد دقيق ثم اختر الجواب.',
        guideAudio: 'guide_scr_prac_3',
        guideForm: 'question',
        guideIntro: 'جملة «الساعة لها صلة بالوقت» واسعة جداً. ضيّقها بوظيفة الساعة الدقيقة ثم اختر الجواب.',
        stem: 'ساعة : وقت',
        solutionBridge: 'الساعة أداة لقياس الوقت.',
        options: [
          {
            id: 'p3_a',
            text: 'مسطرة : طول',
            isCorrect: true,
            feedback: 'ممتاز: الساعة أداة لقياس الوقت، والمسطرة أداة لقياس الطول.'
          },
          {
            id: 'p3_b',
            text: 'ساعة : معصم',
            isCorrect: false,
            misconception: 'ECHO',
            hint: 'هذا يعيد كلمة السؤال ويذكر مكان اللبس لا وظيفة القياس.'
          },
          {
            id: 'p3_c',
            text: 'حرارة : مقياس',
            isCorrect: false,
            misconception: 'REV',
            hint: 'العلاقة قريبة لكن الاتجاه معكوس؛ ضع الأداة أولاً في الجملة.'
          },
          {
            id: 'p3_d',
            text: 'منبّه : نوم',
            isCorrect: false,
            misconception: 'JUMP',
            hint: 'هنا صلة عامة لا قياس؛ أضف قيد القياس إلى جملة الربط.'
          }
        ]
      },

      {
        id: 'scr_hots_distractors',
        slideNo: 9,
        stage: 'stage_5_hots',
        phase: 'hots',
        badge: '٥ · تشريح المشتّتات',
        pathType: 'challenge',
        type: 'distractor_match',
        objectiveId: 'QD.V.527.O2',
        title: 'تشريح المشتّتات الأربعة',
        cue: 'طابق كل نوع مشتّت بطريقة كشفه الدقيقة.',
        guideAudio: 'guide_scr_hots_distractors',
        guideForm: 'insight',
        guideIntro: 'في التناظر أربعة أنواع رئيسة من المشتّتات. اختر نوع المشتّت ثم طابقه بطريقة كشفه الصحيحة.',
        pairs: [
          {
            id: 'dist_echo',
            code: 'ECHO',
            name: 'الجار في الموضوع',
            desc: 'زوج من حقل السؤال نفسه، لا تصلح له الجملة.',
            method: 'يُكشف بتجربة الجملة عليه.'
          },
          {
            id: 'dist_mix',
            code: 'MIX',
            name: 'العلاقة القريبة',
            desc: 'زوج بينهما علاقة حقيقية لكنها غير علاقة السؤال، مثل «نوع من» مكان «جزء من».',
            method: 'يُكشف بالفعل الدقيق في الجملة.'
          },
          {
            id: 'dist_rev',
            code: 'REV',
            name: 'الاتجاه المعكوس',
            desc: 'زوج صحيح العلاقة، مقلوب الترتيب.',
            method: 'يُكشف بوضع الكلمة الأولى في أول الجملة.'
          },
          {
            id: 'dist_jump',
            code: 'JUMP',
            name: 'الجملة الواسعة',
            desc: 'زوج يصلح لجملة عامة ولا يصلح للجملة الدقيقة.',
            method: 'يُكشف بإضافة قيد إلى الجملة.'
          }
        ]
      },

      {
        id: 'scr_values_recall',
        slideNo: 10,
        stage: 'stage_6_values',
        phase: 'hots',
        badge: '٦ · للتذكّر والانضباط',
        pathType: 'core',
        type: 'values_recall',
        objectiveId: 'QD.V.527.A1',
        title: 'قواعد للتذكّر قبل الاختبار',
        cue: 'راجع القواعد الأربع ثم اختر عادتك في الاختبار.',
        guideAudio: 'guide_scr_values_recall',
        guideForm: 'speaking',
        guideIntro: 'قبل الدخول إلى فحص الإتقان، راجع القواعد الأربع وحدّد الخطوة الأولى التي ستلتزم بها في كل سؤال.',
        rules: [
          'الجملة قبل الخيارات.',
          'الكلمة الأولى في أول الجملة.',
          'إن صلح خياران فالجملة واسعة.',
          'الموضوع المشترك ليس علاقة.'
        ],
        commitmentPrompt: 'عندما أرى سؤال تناظر لفظي في اختبار القدرات ومدته نحو دقيقة، سأبدأ بـ:',
        commitments: [
          'صياغة جملة ربط تبدأ بالكلمة الأولى في ذهني قبل النظر إلى الخيارات.',
          'تضييق جملتي بقيد إضافي فوراً إذا وجدتُ خيارين يصلحان لها.',
          'فحص اتجاه الكلمتين واستبعاد المشتّت القريب في الموضوع بلا تسرّع.'
        ]
      },

      {
        id: 'scr_mastery_intro',
        slideNo: 11,
        stage: 'stage_7_mastery',
        phase: 'mastery',
        badge: '٧ · فحص الإتقان',
        pathType: 'mastery',
        type: 'mastery_intro',
        title: 'اختبار: جملة الربط',
        cue: 'اقرأ التعليمات ثم ابدأ فحص الإتقان.',
        guideAudio: 'guide_scr_mastery_intro',
        guideForm: 'speaking',
        guideIntro: 'أنت الآن مستعد لفحص الإتقان المكوّن من عشرين سؤالاً دون تلميحات وبمحاولة واحدة لكل سؤال. ابدأ بهدوء.',
        specs: [
          { label: 'عدد الأسئلة', value: '٢٠ سؤالاً (محاولة واحدة لكل سؤال)' },
          { label: 'الزمن الإرشادي', value: '١٢ دقيقة' },
          { label: 'عتبة الإتقان', value: '٦٠٪ فأعلى' },
          { label: 'التغطية', value: 'هدفان: صياغة الجملة (١٢ سؤالاً) · التضييق (٨ أسئلة)' }
        ]
      },

      {
        id: 'scr_mastery_test',
        slideNo: 12,
        stage: 'stage_7_mastery',
        phase: 'mastery',
        badge: '٧ · فحص الإتقان',
        pathType: 'mastery',
        type: 'mastery_runner',
        title: 'فحص الإتقان: جملة الربط',
        cue: 'اختر الزوج المطابق للعلاقة دون تلميحات.',
        guideAudio: 'guide_scr_mastery_test',
        guideForm: 'question',
        guideIntro: 'صُغ جملة الربط في ذهنك أولاً ثم اختر الإجابة الأدق.'
      },

      {
        id: 'scr_mastery_gate',
        slideNo: 13,
        stage: 'stage_7_mastery',
        phase: 'mastery',
        badge: '٧ · التحقق من الإتقان',
        pathType: 'mastery',
        type: 'mastery_gate',
        title: 'اعتماد فحص الإتقان',
        cue: 'اضغط للتحقق من إجاباتك والانتقال للخطوة التالية.',
        guideAudio: 'guide_scr_mastery_gate',
        guideForm: 'speaking',
        guideIntro: 'أنهيت جميع أسئلة فحص الإتقان. اضغط على الزر أدناه للتحقق من النتيجة وتحديد خطوتك التالية.'
      },

      {
        id: 'scr_mastery_remedial',
        slideNo: 14,
        stage: 'stage_7_mastery',
        phase: 'mastery',
        badge: '٧ · مراجعة علاجية موجّهة',
        pathType: 'remedial',
        type: 'mastery_remedial',
        title: 'مراجعة الأخطاء والتضييق',
        cue: 'راجع شرح الأسئلة التي تحتاج إلى تثبيت ثم أعد المحاولة.',
        guideAudio: 'guide_scr_mastery_remedial',
        guideForm: 'encourage',
        guideIntro: 'لا بأس، هذه المراجعة السريعة تريك جملة الربط الدقيقة لكل سؤال فاتك قبل إعادة التحقق.'
      },

      {
        id: 'scr_mastery_recheck',
        slideNo: 15,
        stage: 'stage_7_mastery',
        phase: 'mastery',
        badge: '٧ · إعادة التحقق',
        pathType: 'remedial',
        type: 'mastery_recheck',
        title: 'إعادة التحقق على الأسئلة الفائتة',
        cue: 'أجب عن الأسئلة التي راجعتها لتأكيد الإتقان.',
        guideAudio: 'guide_scr_mastery_recheck',
        guideForm: 'question',
        guideIntro: 'طبّق ما راجعته الآن على الأسئلة التي فاتتك لتؤكد إتقانك للمهارة.'
      },

      {
        id: 'scr_finale',
        slideNo: 16,
        stage: 'stage_7_mastery',
        phase: 'mastery',
        badge: '٧ · ختام الدرس',
        pathType: 'mastery',
        type: 'finale',
        noTask: true,
        title: 'ختام الدرس ٥٢٧',
        cue: '',
        guideAudio: 'guide_scr_finale_pass',
        guideForm: 'mastery',
        guideIntro: 'أحسنت! أتممت درس جملة الربط بنجاح وحققت معيار الإتقان.'
      }
    ],

    // Exact 20 questions from lesson-527-jumlat-alrabt.md (اختبار: جملة الربط) — ZERO added/altered questions
    masteryQuestions: [
      {
        id: 'q01',
        num: 1,
        slot: 'A1',
        domainCode: 'ANA.BRIDGE',
        objectiveId: 'QD.V.527.O1',
        difficulty: 'easy',
        stem: 'نجّار : خزانة',
        options: [
          { id: 'q01_a', text: 'خيّاط : ثوب', isCorrect: true },
          { id: 'q01_b', text: 'كتاب : مؤلّف', isCorrect: false, misconception: 'REV' },
          { id: 'q01_c', text: 'منشار : خشب', isCorrect: false, misconception: 'ECHO' },
          { id: 'q01_d', text: 'بائع : سلعة', isCorrect: false, misconception: 'MIX' }
        ],
        explanation: 'الجملة: النجّار يصنع الخزانة. والخيّاط يصنع الثوب، والصانع أولاً في الزوجين.'
      },
      {
        id: 'q02',
        num: 2,
        slot: 'A1',
        domainCode: 'ANA.BRIDGE',
        objectiveId: 'QD.V.527.O1',
        difficulty: 'easy',
        stem: 'إسكافي : حذاء',
        options: [
          { id: 'q02_a', text: 'فخّاري : جرّة', isCorrect: true },
          { id: 'q02_b', text: 'لوحة : رسّام', isCorrect: false, misconception: 'REV' },
          { id: 'q02_c', text: 'رباط : حذاء', isCorrect: false, misconception: 'ECHO' },
          { id: 'q02_d', text: 'تاجر : بضاعة', isCorrect: false, misconception: 'MIX' }
        ],
        explanation: 'الجملة: الإسكافي يصنع الحذاء. والفخّاري يصنع الجرّة، والصانع أولاً في الزوجين.'
      },
      {
        id: 'q03',
        num: 3,
        slot: 'A6',
        domainCode: 'ANA.BRIDGE',
        objectiveId: 'QD.V.527.O1',
        difficulty: 'easy',
        stem: 'نسر : طائر',
        options: [
          { id: 'q03_a', text: 'سلمون : سمك', isCorrect: true },
          { id: 'q03_b', text: 'زاحف : تمساح', isCorrect: false, misconception: 'REV' },
          { id: 'q03_c', text: 'عشّ : نسر', isCorrect: false, misconception: 'ECHO' },
          { id: 'q03_d', text: 'جناح : طائر', isCorrect: false, misconception: 'MIX' }
        ],
        explanation: 'الجملة: النسر نوع من الطيور. والسلمون نوع من الأسماك، والنوع أولاً ثم فئته.'
      },
      {
        id: 'q04',
        num: 4,
        slot: 'A6',
        domainCode: 'ANA.BRIDGE',
        objectiveId: 'QD.V.527.O1',
        difficulty: 'easy',
        stem: 'قمح : حبوب',
        options: [
          { id: 'q04_a', text: 'عدس : بقول', isCorrect: true },
          { id: 'q04_b', text: 'فاكهة : موز', isCorrect: false, misconception: 'REV' },
          { id: 'q04_c', text: 'خبز : قمح', isCorrect: false, misconception: 'ECHO' },
          { id: 'q04_d', text: 'سنبلة : قمح', isCorrect: false, misconception: 'MIX' }
        ],
        explanation: 'الجملة: القمح نوع من الحبوب. والعدس نوع من البقول، والنوع أولاً ثم فئته.'
      },
      {
        id: 'q05',
        num: 5,
        slot: 'A2',
        domainCode: 'ANA.BRIDGE',
        objectiveId: 'QD.V.527.O1',
        difficulty: 'medium',
        stem: 'غصن : شجرة',
        options: [
          { id: 'q05_a', text: 'إصبع : يد', isCorrect: true },
          { id: 'q05_b', text: 'كتاب : صفحة', isCorrect: false, misconception: 'REV' },
          { id: 'q05_c', text: 'ظلّ : شجرة', isCorrect: false, misconception: 'ECHO' },
          { id: 'q05_d', text: 'ذهب : معدن', isCorrect: false, misconception: 'MIX' }
        ],
        explanation: 'الجملة: الغصن جزء من الشجرة. والإصبع جزء من اليد. أما الذهب فنوع من المعادن لا جزء منها.'
      },
      {
        id: 'q06',
        num: 6,
        slot: 'A2',
        domainCode: 'ANA.BRIDGE',
        objectiveId: 'QD.V.527.O1',
        difficulty: 'medium',
        stem: 'شاشة : حاسوب',
        options: [
          { id: 'q06_a', text: 'عدسة : كاميرا', isCorrect: true },
          { id: 'q06_b', text: 'سفينة : شراع', isCorrect: false, misconception: 'REV' },
          { id: 'q06_c', text: 'كهرباء : حاسوب', isCorrect: false, misconception: 'ECHO' },
          { id: 'q06_d', text: 'تفاح : فاكهة', isCorrect: false, misconception: 'MIX' }
        ],
        explanation: 'الجملة: الشاشة جزء من الحاسوب. والعدسة جزء من الكاميرا. أما التفاح فنوع من الفاكهة لا جزء منها.'
      },
      {
        id: 'q07',
        num: 7,
        slot: 'A3',
        domainCode: 'ANA.BRIDGE',
        objectiveId: 'QD.V.527.O1',
        difficulty: 'medium',
        stem: 'تدخين : سعال',
        options: [
          { id: 'q07_a', text: 'إسراف : فقر', isCorrect: true },
          { id: 'q07_b', text: 'تعب : جهد', isCorrect: false, misconception: 'REV' },
          { id: 'q07_c', text: 'دخان : رئة', isCorrect: false, misconception: 'ECHO' },
          { id: 'q07_d', text: 'دواء : مرض', isCorrect: false, misconception: 'MIX' }
        ],
        explanation: 'الجملة: التدخين يسبب السعال. والإسراف يسبب الفقر، والسبب أولاً ثم نتيجته.'
      },
      {
        id: 'q08',
        num: 8,
        slot: 'A3',
        domainCode: 'ANA.BRIDGE',
        objectiveId: 'QD.V.527.O1',
        difficulty: 'medium',
        stem: 'زلزال : دمار',
        options: [
          { id: 'q08_a', text: 'جفاف : ذبول', isCorrect: true },
          { id: 'q08_b', text: 'ذوبان : حرارة', isCorrect: false, misconception: 'REV' },
          { id: 'q08_c', text: 'أرض : زلزال', isCorrect: false, misconception: 'ECHO' },
          { id: 'q08_d', text: 'مظلّة : مطر', isCorrect: false, misconception: 'MIX' }
        ],
        explanation: 'الجملة: الزلزال يسبب الدمار. والجفاف يسبب الذبول، والسبب أولاً ثم نتيجته.'
      },
      {
        id: 'q09',
        num: 9,
        slot: 'A4',
        domainCode: 'ANA.BRIDGE',
        objectiveId: 'QD.V.527.O1',
        difficulty: 'medium',
        stem: 'ميزان : وزن',
        options: [
          { id: 'q09_a', text: 'مكنسة : تنظيف', isCorrect: true },
          { id: 'q09_b', text: 'قطع : مقصّ', isCorrect: false, misconception: 'REV' },
          { id: 'q09_c', text: 'وزن : ثقل', isCorrect: false, misconception: 'ECHO' },
          { id: 'q09_d', text: 'طبيب : علاج', isCorrect: false, misconception: 'MIX' }
        ],
        explanation: 'الجملة: الميزان أداة تُستعمل للوزن. والمكنسة أداة تُستعمل للتنظيف، والأداة أولاً ثم عملها.'
      },
      {
        id: 'q10',
        num: 10,
        slot: 'A4',
        domainCode: 'ANA.BRIDGE',
        objectiveId: 'QD.V.527.O1',
        difficulty: 'medium',
        stem: 'مفتاح : فتح',
        options: [
          { id: 'q10_a', text: 'قلم : كتابة', isCorrect: true },
          { id: 'q10_b', text: 'حفر : معول', isCorrect: false, misconception: 'REV' },
          { id: 'q10_c', text: 'فتح : باب', isCorrect: false, misconception: 'ECHO' },
          { id: 'q10_d', text: 'نجّار : نجارة', isCorrect: false, misconception: 'MIX' }
        ],
        explanation: 'الجملة: المفتاح أداة تُستعمل للفتح. والقلم أداة تُستعمل للكتابة، والأداة أولاً ثم عملها.'
      },
      {
        id: 'q11',
        num: 11,
        slot: 'A5',
        domainCode: 'ANA.BRIDGE',
        objectiveId: 'QD.V.527.O1',
        difficulty: 'hard',
        stem: 'عسل : حلاوة',
        options: [
          { id: 'q11_a', text: 'ملح : ملوحة', isCorrect: true },
          { id: 'q11_b', text: 'حموضة : ليمون', isCorrect: false, misconception: 'REV' },
          { id: 'q11_c', text: 'نحل : عسل', isCorrect: false, misconception: 'ECHO' },
          { id: 'q11_d', text: 'شاي : حلاوة', isCorrect: false, misconception: 'MIX' }
        ],
        explanation: 'الجملة: العسل حلو دائماً، والحلاوة صفة لازمة له. والملح مالح دائماً. أما الشاي فقد يُحلّى وقد لا يُحلّى، فالحلاوة ليست لازمة له.'
      },
      {
        id: 'q12',
        num: 12,
        slot: 'A5',
        domainCode: 'ANA.BRIDGE',
        objectiveId: 'QD.V.527.O1',
        difficulty: 'hard',
        stem: 'نار : حرارة',
        options: [
          { id: 'q12_a', text: 'حديد : صلابة', isCorrect: true },
          { id: 'q12_b', text: 'لمعان : ذهب', isCorrect: false, misconception: 'REV' },
          { id: 'q12_c', text: 'حطب : نار', isCorrect: false, misconception: 'ECHO' },
          { id: 'q12_d', text: 'حساء : حرارة', isCorrect: false, misconception: 'MIX' }
        ],
        explanation: 'الجملة: النار حارة دائماً، والحرارة صفة لازمة لها. والحديد صلب دائماً. أما الحساء فقد يكون حاراً وقد يبرد، فالحرارة ليست لازمة له.'
      },
      {
        id: 'q13',
        num: 13,
        slot: 'B1',
        domainCode: 'ANA.REFINE',
        objectiveId: 'QD.V.527.O2',
        difficulty: 'medium',
        stem: 'طبيب : مستشفى',
        options: [
          { id: 'q13_a', text: 'معلّم : مدرسة', isCorrect: true },
          { id: 'q13_b', text: 'تلميذ : مدرسة', isCorrect: false, misconception: 'JUMP' },
          { id: 'q13_c', text: 'مصنع : عامل', isCorrect: false, misconception: 'REV' },
          { id: 'q13_d', text: 'دواء : مستشفى', isCorrect: false, misconception: 'ECHO' }
        ],
        explanation: 'جملة «الطبيب يوجد في المستشفى» تصلح للمعلّم والتلميذ معاً. فنضيّقها: الطبيب يعمل في المستشفى. والمعلّم يعمل في المدرسة، أما التلميذ فيتعلّم فيها.'
      },
      {
        id: 'q14',
        num: 14,
        slot: 'B1',
        domainCode: 'ANA.REFINE',
        objectiveId: 'QD.V.527.O2',
        difficulty: 'medium',
        stem: 'طيّار : طائرة',
        options: [
          { id: 'q14_a', text: 'ربّان : سفينة', isCorrect: true },
          { id: 'q14_b', text: 'مسافر : قطار', isCorrect: false, misconception: 'JUMP' },
          { id: 'q14_c', text: 'حافلة : سائق', isCorrect: false, misconception: 'REV' },
          { id: 'q14_d', text: 'مطار : طائرة', isCorrect: false, misconception: 'ECHO' }
        ],
        explanation: 'جملة «الطيّار يركب الطائرة» تصلح للربّان والمسافر معاً. فنضيّقها: الطيّار يقود الطائرة. والربّان يقود السفينة، أما المسافر فيركب ولا يقود.'
      },
      {
        id: 'q15',
        num: 15,
        slot: 'B2',
        domainCode: 'ANA.REFINE',
        objectiveId: 'QD.V.527.O2',
        difficulty: 'medium',
        stem: 'خوذة : رأس',
        options: [
          { id: 'q15_a', text: 'قفّاز : يد', isCorrect: true },
          { id: 'q15_b', text: 'خاتم : إصبع', isCorrect: false, misconception: 'JUMP' },
          { id: 'q15_c', text: 'قدم : حذاء', isCorrect: false, misconception: 'REV' },
          { id: 'q15_d', text: 'شعر : رأس', isCorrect: false, misconception: 'MIX' }
        ],
        explanation: 'جملة «الخوذة تُلبس على الرأس» تصلح للقفّاز والخاتم معاً. فنضيّقها: الخوذة تُلبس لتحمي الرأس. والقفّاز يحمي اليد، أما الخاتم فزينة لا حماية.'
      },
      {
        id: 'q16',
        num: 16,
        slot: 'B2',
        domainCode: 'ANA.REFINE',
        objectiveId: 'QD.V.527.O2',
        difficulty: 'medium',
        stem: 'سياج : حديقة',
        options: [
          { id: 'q16_a', text: 'سور : مدينة', isCorrect: true },
          { id: 'q16_b', text: 'حزام : خصر', isCorrect: false, misconception: 'JUMP' },
          { id: 'q16_c', text: 'قصر : حارس', isCorrect: false, misconception: 'REV' },
          { id: 'q16_d', text: 'زهرة : حديقة', isCorrect: false, misconception: 'MIX' }
        ],
        explanation: 'جملة «السياج يحيط بالحديقة» تصلح للسور والحزام معاً. فنضيّقها: السياج يحيط بالحديقة ليحميها. والسور يحمي المدينة، أما الحزام فيشدّ الثوب ولا يحمي الخصر.'
      },
      {
        id: 'q17',
        num: 17,
        slot: 'B3',
        domainCode: 'ANA.REFINE',
        objectiveId: 'QD.V.527.O2',
        difficulty: 'hard',
        stem: 'خبز : دقيق',
        options: [
          { id: 'q17_a', text: 'جبن : حليب', isCorrect: true },
          { id: 'q17_b', text: 'شاي : إبريق', isCorrect: false, misconception: 'JUMP' },
          { id: 'q17_c', text: 'قطن : قميص', isCorrect: false, misconception: 'REV' },
          { id: 'q17_d', text: 'قمح : سنبلة', isCorrect: false, misconception: 'MIX' }
        ],
        explanation: 'جملة «الخبز له صلة بالدقيق» تصلح لبدائل كثيرة. فنضيّقها: الخبز يُصنع من الدقيق. والجبن يُصنع من الحليب، أما الشاي فيُعدّ في الإبريق ولا يُصنع منه.'
      },
      {
        id: 'q18',
        num: 18,
        slot: 'B3',
        domainCode: 'ANA.REFINE',
        objectiveId: 'QD.V.527.O2',
        difficulty: 'hard',
        stem: 'ورق : شجر',
        options: [
          { id: 'q18_a', text: 'زيت : زيتون', isCorrect: true },
          { id: 'q18_b', text: 'طعام : صحن', isCorrect: false, misconception: 'JUMP' },
          { id: 'q18_c', text: 'صوف : سترة', isCorrect: false, misconception: 'REV' },
          { id: 'q18_d', text: 'جذع : شجر', isCorrect: false, misconception: 'MIX' }
        ],
        explanation: 'جملة «الورق يأتي من الشجر» واسعة. فنضيّقها: الورق يُصنع من الشجر. والزيت يُصنع من الزيتون، أما الطعام فيوضع في الصحن ولا يُصنع منه.'
      },
      {
        id: 'q19',
        num: 19,
        slot: 'B4',
        domainCode: 'ANA.REFINE',
        objectiveId: 'QD.V.527.O2',
        difficulty: 'hard',
        stem: 'إهمال : فشل',
        options: [
          { id: 'q19_a', text: 'اجتهاد : نجاح', isCorrect: true },
          { id: 'q19_b', text: 'مدرسة : نجاح', isCorrect: false, misconception: 'JUMP' },
          { id: 'q19_c', text: 'ندم : خطأ', isCorrect: false, misconception: 'REV' },
          { id: 'q19_d', text: 'كسل : خمول', isCorrect: false, misconception: 'MIX' }
        ],
        explanation: 'جملة «الإهمال يرتبط بالفشل» تصلح للمدرسة والنجاح أيضاً. فنضيّقها: الإهمال يسبب الفشل. والاجتهاد يسبب النجاح، أما المدرسة فمكان لا سبب.'
      },
      {
        id: 'q20',
        num: 20,
        slot: 'B4',
        domainCode: 'ANA.REFINE',
        objectiveId: 'QD.V.527.O2',
        difficulty: 'hard',
        stem: 'رياح : أمواج',
        options: [
          { id: 'q20_a', text: 'حرارة : تبخّر', isCorrect: true },
          { id: 'q20_b', text: 'غيوم : سماء', isCorrect: false, misconception: 'JUMP' },
          { id: 'q20_c', text: 'صدأ : رطوبة', isCorrect: false, misconception: 'REV' },
          { id: 'q20_d', text: 'بحر : أمواج', isCorrect: false, misconception: 'MIX' }
        ],
        explanation: 'جملة «الرياح ترتبط بالأمواج» واسعة. فنضيّقها: الرياح تسبب الأمواج. والحرارة تسبب التبخّر، أما الغيوم فتوجد في السماء ولا تسببها.'
      }
    ]
  };

  global.LESSON_DATA = LESSON_DATA;
})(window);
