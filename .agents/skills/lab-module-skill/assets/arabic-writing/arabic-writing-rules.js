/*! ArabicWritingRules v1.0.0 — Ajyal rule pack for children's Arabic writing (offline, no server)
 *
 *   ArabicWritingRules.check(text, { dict, allowWords, requireEndMark }) → issues[]
 *
 * Every issue has the shape the hint-first ladder needs:
 *   { start, end, word, code, rule, title, clue, explain, answer, suggestions, allowKeep, source }
 *   code    'إملاء' | 'همزة' | 'ترقيم' | 'نحو'   (the only thing shown on the highlight)
 *   clue    what to look at — NEVER the answer (checked by clueLeaks(); a leaking clue falls back to the code clue)
 *   title / explain / answer   shown only after two tries + "أرني الإجابة"
 *
 * Two kinds of rules:
 *   - text rules (punctuation, separated و and ال, tanween shape, fixed words) need no dictionary;
 *   - dictionary rules build variants of a word the dictionary rejected (ة↔ه, ى↔ي, ا الفارقة,
 *     hamza seats, همزة الوصل والقطع, اللام الشمسية) and name the rule only if the dictionary
 *     accepts the variant. A rule that cannot be confirmed stays silent.
 * Conservative by design: children's writing is the input, so a doubtful flag is a wrong flag.
 * A word the dictionary rejects that no rule explains becomes a plain spelling flag with "كلمتي صحيحة".
 */
(function (global) {
  'use strict';

  const VERSION = '1.0.0';
  const LETTERS = 'ء-غف-يٱ-ۓ';
  const MARKS = 'ً-ٰٟـ';
  const WORD_RE = new RegExp(`[${LETTERS}][${LETTERS}${MARKS}]*`, 'g');
  const AR_CHAR = new RegExp(`[${LETTERS}]`);
  const bare = (w) => String(w || '').replace(new RegExp(`[${MARKS}]`, 'g'), '');
  const TANWEEN = /[ً-ٍ]$/;

  const CODES = {
    'إملاء': { name: 'إملاء', clue: 'اقرأ الكلمة حرفاً حرفاً بصوتٍ هادئ، وقارن ما تكتبه بما تسمعه.' },
    'همزة': { name: 'همزة', clue: 'انظر إلى الهمزة في هذه الكلمة: هل هي في أوّلها أم وسطها أم آخرها؟ وما الحركة التي قبلها؟' },
    'ترقيم': { name: 'ترقيم', clue: 'انظر إلى علامة الترقيم والمسافة حولها.' },
    'نحو': { name: 'نحو', clue: 'اقرأ الجملة كاملة: هل تتناسب هذه الكلمة مع الكلمات التي حولها؟' }
  };

  const SUN = 'تثدذرزسشصضطظلن';
  const CLITICS = ['وبال', 'فبال', 'وكال', 'فكال', 'ولل', 'فلل', 'وال', 'فال', 'بال', 'كال', 'لل', 'ال', 'وب', 'فب', 'ول', 'فل', 'وك', 'فك', 'و', 'ف', 'ب', 'ك', 'ل'];
  const ALLAH = /^(?:[وفب]?|تـ?)(?:الله|لله)$|^(?:و|ف)?(?:بالله|تالله|والله|فالله)$/;
  const INTERROG = ['هل', 'أين', 'متى', 'كيف', 'لماذا', 'ماذا', 'كم', 'أليس', 'أيهما', 'أيّهما', 'لمَ'];
  const PREPS = ['في', 'إلى', 'الى', 'على', 'عن', 'مع', 'بين', 'لدى', 'حول', 'عند', 'نحو', 'إن', 'أن', 'إنّ', 'أنّ', 'لكن', 'لكنّ', 'ليت', 'لعل', 'لعلّ', 'كأن', 'كأنّ'];
  const KANA = ['كان', 'أصبح', 'أضحى', 'أمسى', 'صار', 'ظل', 'ظلّ', 'بات', 'ليس'];
  const TENS = ['عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  // nouns ending in -ون that are not sound masculine plurals
  const WN_NOT_PLURAL = ['الزيتون', 'الليمون', 'القانون', 'الكانون', 'الفنون', 'العيون', 'الكون', 'اللون', 'العون', 'الشؤون', 'الحصون', 'السجون', 'البطون', 'الصابون', 'الطاحون', 'الماعون', 'الحلزون', 'التلفزيون', 'الصالون', 'الطاعون', 'الكمون', 'المأذون', 'المجنون', 'الميمون', 'المضمون', 'المكنون', 'المخزون', 'الماجون'];
  // feminine-looking (ة) words that refer to men
  const TA_MASC = ['الخليفة', 'العلامة', 'العلّامة', 'الرحالة', 'الرحّالة', 'الداعية', 'النابغة', 'الراوية', 'الفهامة'];
  const NUM_FEM = { 'ثلاثة': 'ثلاث', 'أربعة': 'أربع', 'خمسة': 'خمس', 'ستة': 'ست', 'سبعة': 'سبع', 'ثمانية': 'ثماني', 'تسعة': 'تسع', 'عشرة': 'عشر' };
  const REPEAT_OK = ['رويدا', 'رويداً', 'شيئا', 'جدا', 'جداً', 'نعم', 'لا', 'كلا', 'هيا', 'هيّا'];

  // Fixed words that children commonly write as they hear them. The dictionary accepts some of these
  // (ذالك, إبن), so they are listed, not inferred. Each entry: wrong → [right, rule, code].
  const FIXED = {
    'هاذا': ['هذا', 'alef_dropped', 'إملاء'], 'هاذه': ['هذه', 'alef_dropped', 'إملاء'], 'هاذان': ['هذان', 'alef_dropped', 'إملاء'],
    'هاذين': ['هذين', 'alef_dropped', 'إملاء'], 'هاؤلاء': ['هؤلاء', 'alef_dropped', 'إملاء'], 'هاكذا': ['هكذا', 'alef_dropped', 'إملاء'],
    'ذالك': ['ذلك', 'alef_dropped', 'إملاء'], 'لاكن': ['لكن', 'alef_dropped', 'إملاء'], 'لاكنّ': ['لكنّ', 'alef_dropped', 'إملاء'],
    'لاكنه': ['لكنه', 'alef_dropped', 'إملاء'], 'لاكنها': ['لكنها', 'alef_dropped', 'إملاء'], 'الاه': ['إله', 'alef_dropped', 'إملاء'],
    'طاها': ['طه', 'alef_dropped', 'إملاء'], 'داود': null, 'اللذي': ['الذي', 'relative_lam', 'إملاء'], 'اللتي': ['التي', 'relative_lam', 'إملاء'],
    'اللذين': null, // dual (اللذين) is correct
    'الذى': ['الذي', 'ya_maqsura', 'إملاء'], 'التى': ['التي', 'ya_maqsura', 'إملاء'], 'فى': ['في', 'ya_maqsura', 'إملاء'],
    'حتي': ['حتى', 'alef_maqsura', 'إملاء'], 'متي': ['متى', 'alef_maqsura', 'إملاء'], 'مستشفي': ['مستشفى', 'alef_maqsura', 'إملاء'],
    'مصطفي': ['مصطفى', 'alef_maqsura', 'إملاء'], 'موسي': ['موسى', 'alef_maqsura', 'إملاء'], 'عيسي': ['عيسى', 'alef_maqsura', 'إملاء'],
    'الي': ['إلى', 'alef_maqsura', 'إملاء'], 'الى': ['إلى', 'hamza_qat', 'همزة'], 'علي': null,
    'إبن': ['ابن', 'hamza_wasl', 'همزة'], 'إبنة': ['ابنة', 'hamza_wasl', 'همزة'], 'إسم': ['اسم', 'hamza_wasl', 'همزة'],
    'إثنان': ['اثنان', 'hamza_wasl', 'همزة'], 'إثنين': ['اثنين', 'hamza_wasl', 'همزة'], 'إثنتان': ['اثنتان', 'hamza_wasl', 'همزة'],
    'إمرأة': ['امرأة', 'hamza_wasl', 'همزة'], 'إمرأه': ['امرأة', 'hamza_wasl', 'همزة'], 'أمرأة': ['امرأة', 'hamza_wasl', 'همزة'],
    'شئ': ['شيء', 'hamza_seat', 'همزة'], 'شيئ': ['شيء', 'hamza_seat', 'همزة'], 'بطئ': ['بطيء', 'hamza_seat', 'همزة'], 'مجئ': ['مجيء', 'hamza_seat', 'همزة']
  };
  const PHRASES = [
    // wrong phrase (regex on the raw text) → right, rule, code
    [/(^|[^ء-ي])((?:إنشاء|انشاء|ان شاء|إنشاءالله|انشاءالله)\s*الله)(?=$|[^ء-ي])/g, 'إن شاء الله', 'in_shaa_allah', 'إملاء']
  ];

  const RULES = {
    alef_dropped: { title: 'ألفٌ تُنطق ولا تُكتب', explain: 'في كلمات قليلة نسمع ألفاً لا نكتبها، مثل: هذا، هذه، ذلك، لكن، هؤلاء.', clue: (w) => `في بعض الكلمات نسمع حرفاً لا نكتبه. اقرأ «${w}» وتذكّر كيف رأيتها مكتوبة في كتابك.` },
    relative_lam: { title: 'الاسم الموصول بلامٍ واحدة', explain: 'الذي والتي والذين تُكتب بلامٍ واحدة. أمّا المثنّى «اللذان، اللتان» فبلامين.', clue: (w) => `كم لاماً في «${w}»؟ هذا اسم موصول لمفرد.` },
    ya_maqsura: { title: 'الياء في آخر الكلمة', explain: 'هذه الكلمة تنتهي بياءٍ لها نقطتان، لا بألفٍ مقصورة.', clue: (w) => `انظر إلى الحرف الأخير في «${w}»: هل تحته نقطتان؟` },
    alef_maqsura: { title: 'الألف المقصورة (ى) والياء (ي)', explain: 'الألف التي تُنطق في آخر بعض الكلمات تُكتب على صورة ياءٍ بلا نقطتين (ى)، والياء المنطوقة ياءً تُكتب بنقطتين (ي).', clue: (w) => `اقرأ آخر «${w}» بصوتٍ مسموع: هل تسمع ألفاً ممدودة أم ياءً؟` },
    ta_marbuta: { title: 'التاء المربوطة (ة) والهاء (ه)', explain: 'التاء المربوطة تُنطق تاءً إذا وصلنا الكلمة بما بعدها، وهاءً إذا وقفنا عليها؛ فتُكتب (ة). والهاء الأصلية أو الضمير تبقى هاءً عند الوصل.', clue: (w) => `صِل «${w}» بكلمةٍ بعدها وانطقها: هل يتحوّل آخرها إلى صوت التاء؟` },
    ha_for_ta: { title: 'الهاء (ه) لا التاء المربوطة', explain: 'إذا بقي آخر الكلمة هاءً عند الوصل (مثل ضمير الغائب: له، منه) كُتب هاءً.', clue: (w) => `صِل «${w}» بكلمةٍ بعدها: هل تسمع في آخرها تاءً أم هاءً؟` },
    ta_open: { title: 'التاء المربوطة في آخر الاسم', explain: 'تاء الاسم المؤنّث التي نقف عليها هاءً تُكتب مربوطة (ة)، أمّا التاء المفتوحة فتبقى تاءً عند الوقف.', clue: (w) => `قِف على «${w}»: هل تنطق آخرها تاءً أم هاءً؟` },
    alef_fariqa: { title: 'الألف الفارقة بعد واو الجماعة', explain: 'إذا اتصلت واو الجماعة بالفعل الماضي أو الأمر أو المضارع المنصوب والمجزوم كُتبت بعدها ألفٌ لا تُنطق، مثل: ذهبوا، اكتبوا، لم يلعبوا.', clue: (w) => `«${w}» فعلٌ قام به جماعة. ماذا نكتب بعد واو الجماعة في آخر الفعل؟` },
    extra_alef: { title: 'لا ألف بعد واو الاسم', explain: 'الألف الفارقة تُكتب بعد واو الجماعة في الأفعال وحدها، لا بعد واو جمع المذكّر في الأسماء (معلمو المدرسة).', clue: (w) => `هل «${w}» فعلٌ أم اسم؟ الألف بعد الواو لها مكانٌ واحد.` },
    tanween_alef: { title: 'ألف تنوين الفتح', explain: 'تنوين الفتح تُكتب بعده ألف (كتاباً)، إلا إذا انتهت الكلمة بتاءٍ مربوطة (شجرةً) أو بهمزةٍ بعد ألف (سماءً) أو بألفٍ مقصورة (هدىً).', clue: (w) => `انظر إلى الحرف الأخير في «${w}» قبل تنوين الفتح. هل يحتاج إلى حرفٍ يحمل التنوين؟` },
    tanween_extra_alef: { title: 'لا ألف بعد التاء المربوطة أو همزة بعد ألف', explain: 'الكلمة المنتهية بتاءٍ مربوطة أو بهمزةٍ بعد ألف يُكتب تنوين الفتح على آخرها مباشرة: شجرةً، سماءً.', clue: (w) => `بِمَ تنتهي «${w}»؟ هل كل كلمةٍ منوّنة بالفتح تحتاج ألفاً؟` },
    tanween_nun: { title: 'التنوين لا يُكتب نوناً', explain: 'التنوين نونٌ ساكنة نسمعها ولا نكتبها، بل نرسمها حركةً مكرّرة فوق آخر الكلمة أو تحته: ٌ ً ٍ.', clue: (w) => `في آخر «${w}» صوتُ نون. هل هي نونٌ من أصل الكلمة أم تنوين؟` },
    tanween_with_al: { title: 'لا يجتمع التنوين و(ال)', explain: 'الاسم المعرّف بـ(ال) لا يُنوَّن: الكتابُ، لا الكتابٌ.', clue: (w) => `«${w}» تبدأ بـ(ال). هل يجتمع (ال) مع التنوين؟` },
    lam_shamsiya: { title: 'اللام الشمسية', explain: 'اللام الشمسية تُكتب ولا تُنطق، ويُشدَّد الحرف الذي بعدها: الشمس، الطالب.', clue: (w) => `إن كنت تقصد اسماً معرّفاً، فما الحرفان اللذان نكتبهما في أوّله حتى لو لم ننطق أحدهما؟ انظر إلى أوّل «${w}».` },
    lam_doubled: { title: 'لا يُكرَّر الحرف بعد اللام الشمسية', explain: 'بعد اللام الشمسية نسمع الحرف مشدّداً، لكنّا نكتبه مرّةً واحدة، وقد نضع عليه شدّة: الشّمس.', clue: (w) => `نسمع في «${w}» حرفاً مشدّداً بعد (ال). كم مرّةً نكتبه؟` },
    hamza_wasl: { title: 'همزة الوصل', explain: 'همزة الوصل تُنطق في أول الكلام وتسقط في وسطه، فتُكتب ألفاً بلا همزة: اسم، ابن، اثنان، امرأة، استمع، انتهى، الكتاب.', clue: (w) => `ضع كلمةً قبل «${w}» وصِلها بها: هل تسمع الهمزة في أوّلها؟` },
    hamza_qat: { title: 'همزة القطع', explain: 'همزة القطع تُنطق دائماً في أوّل الكلمة ووسط الكلام، فتُكتب: أ فوق الألف مع الفتح والضمّ، وإ تحتها مع الكسر.', clue: (w) => `ضع كلمةً قبل «${w}» وصِلها بها: هل تبقى الهمزة في أوّلها مسموعة؟` },
    hamza_seat: { title: 'كرسيّ الهمزة', explain: 'تُكتب الهمزة المتوسطة والمتطرفة على الحرف المناسب لأقوى الحركتين: الكسرة (ئ) ثم الضمّة (ؤ) ثم الفتحة (أ)، والسكون أضعفها؛ وفي آخر الكلمة تُكتب على حرفٍ يناسب حركة ما قبلها، أو على السطر بعد ساكن.', clue: (w) => `ما حركة الهمزة في «${w}»؟ وما حركة الحرف الذي قبلها؟ أيّهما أقوى؟` },
    in_shaa_allah: { title: '«إن شاء الله» ثلاث كلمات', explain: '«إن» حرفُ شرط، و«شاء» فعل، و«الله» لفظ الجلالة؛ فتُكتب ثلاث كلمات. أمّا «إنشاء» فمعناها البناء.', clue: () => 'كم كلمةً في هذه العبارة؟ وما معنى «إنشاء» إذا كُتبت كلمةً واحدة؟' },
    waw_joined: { title: 'واو العطف تتصل بما بعدها', explain: 'الحروف المفردة (و، ف، ب، ك، ل) تُكتب متصلةً بالكلمة التي بعدها: وذهبت، بالقلم.', clue: (w) => `«${w}» حرفٌ واحد. هل يُكتب حرفٌ واحدٌ وحده بين مسافتين؟` },
    al_joined: { title: '(ال) تتصل بالاسم', explain: '(ال) التعريف جزءٌ من الكلمة، فتُكتب متصلةً بها: الكتاب.', clue: () => '(ال) التعريف: هل هي كلمةٌ مستقلّة أم جزءٌ من الكلمة التي بعدها؟' },
    repeated_word: { title: 'كلمة مكرّرة', explain: 'كُتبت الكلمة نفسها مرّتين متتاليتين، فتُحذف إحداهما.', clue: (w) => `اقرأ الجملة ببطء وأشِر بإصبعك على كل كلمة. ماذا تلاحظ عند «${w}»؟` },
    latin_punct: { title: 'علامات الترقيم العربية', explain: 'الفاصلة العربية (،) والفاصلة المنقوطة (؛) وعلامة الاستفهام (؟) تختلف في شكلها عن الإنجليزية.', clue: () => 'هذه العلامة مكتوبة بشكلها في الإنجليزية. كيف يكون شكلها في الكتابة العربية؟' },
    space_before: { title: 'لا مسافة قبل علامة الترقيم', explain: 'علامة الترقيم تلتصق بالكلمة التي قبلها، وتأتي المسافة بعدها.', clue: () => 'أين نضع المسافة: قبل علامة الترقيم أم بعدها؟' },
    space_after: { title: 'مسافة بعد علامة الترقيم', explain: 'بعد علامة الترقيم نترك مسافة قبل الكلمة التالية.', clue: () => 'ماذا نترك بين علامة الترقيم والكلمة التي بعدها؟' },
    double_mark: { title: 'علامة مكرّرة', explain: 'تُكتب الفاصلة أو النقطة مرّةً واحدة.', clue: () => 'انظر إلى العلامة هنا: كم مرّةً كُتبت؟' },
    end_mark: { title: 'علامة في آخر الجملة', explain: 'تنتهي الجملة الخبرية بنقطة (.)، والسؤال بعلامة استفهام (؟)، والتعجّب بعلامة تعجّب (!).', clue: () => 'كيف نعرف أنّ الجملة انتهت؟ انظر إلى آخرها.' },
    question_mark: { title: 'علامة الاستفهام', explain: 'الجملة التي تبدأ بأداة استفهام (هل، أين، متى، كيف، لماذا…) تنتهي بعلامة استفهام (؟).', clue: () => 'بأيّ كلمةٍ تبدأ هذه الجملة؟ وماذا تطلب من القارئ: أن يعرف خبراً أم أن يجيب؟' },
    plural_after_jar: { title: 'جمع المذكّر السالم بعد حرف الجرّ أو (إنّ)', explain: 'يُرفع جمع المذكّر السالم بالواو (المعلمون)، ويُنصب ويُجرّ بالياء (إنّ المعلمين، مع المعلمين).', clue: (w, ctx) => `انظر إلى «${ctx.prev}» قبل «${w}». هل تغيّر هذه الكلمة آخرَ جمع المذكّر السالم؟` },
    plural_after_kana: { title: 'اسم كان مرفوع', explain: 'اسم كان وأخواتها مرفوع، وجمع المذكّر السالم يُرفع بالواو: كان المعلمون.', clue: (w, ctx) => `«${ctx.prev}» فعلٌ ناسخ. ما حكم الاسم الذي بعده: رفعٌ أم نصب؟ وكيف يظهر ذلك في آخر الجمع؟` },
    tens_after_jar: { title: 'ألفاظ العقود (عشرون… تسعون)', explain: 'ألفاظ العقود تُعرب إعراب جمع المذكّر السالم: تُرفع بالواو، وتُنصب وتُجرّ بالياء (في عشرين يوماً).', clue: (w, ctx) => `«${ctx.prev}» قبل «${w}». كيف يتغيّر آخر ألفاظ العقود بعد حرف الجرّ؟` },
    demonstrative_fem: { title: 'اسم الإشارة يوافق المشار إليه', explain: 'نشير إلى المفرد المذكّر بـ(هذا، ذلك)، وإلى المفرد المؤنّث بـ(هذه، تلك).', clue: (w, ctx) => `هل «${ctx.next}» مذكّر أم مؤنّث؟ وهل يناسبه «${w}»؟` },
    relative_fem: { title: 'الاسم الموصول يوافق ما قبله', explain: 'للمفرد المذكّر (الذي)، وللمفردة المؤنّثة (التي).', clue: (w, ctx) => `هل «${ctx.prev}» مذكّر أم مؤنّث؟ وهل يناسبه «${w}»؟` },
    number_gender: { title: 'العدد من ٣ إلى ١٠ يخالف المعدود', explain: 'الأعداد من ثلاثة إلى عشرة تخالف مفرد المعدود في التذكير والتأنيث: ثلاثة كتب، ثلاث سيارات.', clue: (w, ctx) => `ما مفرد «${ctx.next}»: مذكّر أم مؤنّث؟ والعدد من ٣ إلى ١٠ ماذا يفعل مع المعدود؟` },
    spelling: { title: 'إملاء الكلمة', explain: 'لم يجد القاموس هذه الكلمة. إن كانت اسماً أو كلمةً صحيحة تعرفها، فاضغط «كلمتي صحيحة».', clue: (w) => `اقرأ «${w}» حرفاً حرفاً بصوتٍ هادئ، وقارن ما تكتبه بما تسمعه.` }
  };

  // ---------- helpers ----------
  function tokenize(text) {
    const out = [];
    let m;
    WORD_RE.lastIndex = 0;
    while ((m = WORD_RE.exec(text))) out.push({ w: m[0], b: bare(m[0]), start: m.index, end: m.index + m[0].length });
    return out;
  }
  function splitClitic(b) {
    for (const c of CLITICS) {
      if (b.length - c.length >= 3 && b.startsWith(c)) return [c, b.slice(c.length)];
    }
    return ['', b];
  }
  function hasAl(b) {
    const [c] = splitClitic(b);
    return /ال$/.test(c) || /^لل/.test(c);
  }
  function makeDict(d) {
    if (!d || typeof d.spell !== 'function') return null;
    return { ok: (w) => { try { return !!d.spell(w); } catch (e) { return true; } }, suggest: (w) => { try { return (d.suggest ? d.suggest(w, 6) : []).filter((s) => s !== w); } catch (e) { return []; } } };
  }
  function clueLeaks(clue, answers) {
    const c = bare(clue);
    return (answers || []).some((a) => {
      const t = bare(a).trim();
      if (!t || t.length < 2) return false;
      return new RegExp(`(^|[^${LETTERS}])${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^${LETTERS}])`).test(c);
    });
  }
  function issue(rule, code, start, end, word, answer, extra) {
    const R = RULES[rule];
    const ctx = (extra && extra.ctx) || {};
    const suggestions = (extra && extra.suggestions) || (answer != null ? [answer] : []);
    let clue = R.clue(word, ctx);
    if (clueLeaks(clue, suggestions)) clue = CODES[code].clue;
    return {
      start, end, word, code, rule,
      title: R.title, explain: R.explain, clue,
      answer: answer != null ? answer : (suggestions[0] != null ? suggestions[0] : null),
      suggestions,
      allowKeep: !!(extra && extra.allowKeep),
      source: (extra && extra.source) || 'ajyal-ar'
    };
  }

  // Put the child's diacritics back on a variant built from the bare word: a letter swapped in place keeps
  // the marks around it (راءعاً → رائعاً); a change at the end keeps trailing tanween/shadda.
  function reMark(orig, newBare) {
    const ob = bare(orig);
    if (ob === orig) return newBare;
    if (newBare.length === ob.length) {
      let k = 0, out = '';
      for (const ch of orig) {
        if (new RegExp(`[${MARKS}]`).test(ch)) out += ch;
        else out += newBare[k++];
      }
      return out;
    }
    const tail = (orig.match(new RegExp(`[${MARKS}]+$`)) || [''])[0];
    return tail && !new RegExp(`[${MARKS}]$`).test(newBare) ? newBare + tail : newBare;
  }

  // ---------- dictionary-gated word rules ----------
  function wordRules(tok, D, prevTok, nextTok) {
    const b = tok.b;
    const [cl, stem] = splitClitic(b);
    const out = [];
    const ok = D ? D.ok : () => false;
    const rejected = D ? !ok(tok.w) : false;
    const mk = (rule, code, ans, extra) => {
      const marked = ans != null && !TANWEEN.test(ans) && !(extra && extra.raw) ? reMark(tok.w, ans) : ans;
      const ex = extra && extra.suggestions ? Object.assign({}, extra, { suggestions: extra.suggestions.map((x) => (TANWEEN.test(x) ? x : reMark(tok.w, x))) }) : extra;
      return issue(rule, code, tok.start, tok.end, tok.w, marked, ex);
    };

    // tanween with ال (no dictionary needed)
    if (hasAl(b) && TANWEEN.test(tok.w) && !ALLAH.test(b)) return [mk('tanween_with_al', 'إملاء', tok.w.replace(/[ً-ٍ]+$/, ''), { raw: true })];

    // tanween al-fath: missing or extra alef (text rule)
    if (/ً$/.test(tok.w) || /ًا$/.test(tok.w)) {
      const base = b.replace(/ا$/, '');
      const last = base.slice(-1);
      const beforeLast = base.slice(-2, -1);
      const endsAlefOk = b.endsWith('ا');
      const needsNoAlef = last === 'ة' || last === 'ى' || (last === 'ء' && beforeLast === 'ا');
      if (!needsNoAlef && !endsAlefOk && !/اً$/.test(tok.w)) return [mk('tanween_alef', 'إملاء', base + 'اً')];
      if (needsNoAlef && endsAlefOk) return [mk('tanween_extra_alef', 'إملاء', base + 'ً')];
    }
    if (/(ة|اء)ا$/.test(b) && D && rejected) return [mk('tanween_extra_alef', 'إملاء', b.slice(0, -1) + 'ً')];

    if (!D || !rejected) {
      // accepted by the dictionary (or no dictionary yet): only rules that hold without it
      // ال + …ه cannot be noun + pronoun, so ه here is a ة written as heard — if both readings check out
      // (والده is و + الد + ه? no: its bare stem "ده" has no ة form, so it stays clean).
      if (D && /ه$/.test(b) && hasAl(b) && !ALLAH.test(b) && ok(b.slice(0, -1) + 'ة') && ok(stem.slice(0, -1) + 'ة')) return [mk('ta_marbuta', 'إملاء', b.slice(0, -1) + 'ة')];
      return out;
    }

    const tryV = (s) => s !== b && ok(s);
    // ة / ه / ت
    // ه → ة, unless the word reads as noun + the pronoun ه (والده = his father) and has no ال
    if (/ه$/.test(b) && !ALLAH.test(b) && (hasAl(b) || !ok(b.slice(0, -1))) && tryV(b.slice(0, -1) + 'ة')) return [mk('ta_marbuta', 'إملاء', b.slice(0, -1) + 'ة')];
    if (/ة$/.test(b) && tryV(b.slice(0, -1) + 'ه')) return [mk('ha_for_ta', 'إملاء', b.slice(0, -1) + 'ه')];
    if (/ت$/.test(b) && stem.length >= 3 && tryV(b.slice(0, -1) + 'ة')) return [mk('ta_open', 'إملاء', b.slice(0, -1) + 'ة')];
    // ى / ي
    if (/ي$/.test(b) && tryV(b.slice(0, -1) + 'ى')) return [mk('alef_maqsura', 'إملاء', b.slice(0, -1) + 'ى')];
    if (/ى$/.test(b) && tryV(b.slice(0, -1) + 'ي')) return [mk('ya_maqsura', 'إملاء', b.slice(0, -1) + 'ي')];
    // ا الفارقة
    if (/[^ا]و$/.test(b) && b.length >= 3 && tryV(b + 'ا')) return [mk('alef_fariqa', 'إملاء', b + 'ا')];
    if (/وا$/.test(b) && b.length >= 4 && tryV(b.slice(0, -1))) return [mk('extra_alef', 'إملاء', b.slice(0, -1))];
    // اللام الشمسية is tried before همزة القطع: Ayaspell accepts the question hamza on any word
    // (أسيارة = "a car?"), so for اسيارة the hamza rule would also find a "valid" variant.
    // ا + sun letter (lam dropped), or ال + doubled sun letter
    {
      const m = b.match(/^([وفبك]?)ا([^ل])(.*)$/);
      if (m && SUN.includes(m[2])) {
        const fixed = m[1] + 'ال' + m[2] + m[3].replace(new RegExp('^' + m[2]), '');
        if (tryV(fixed)) return [mk('lam_shamsiya', 'إملاء', fixed)];
      }
      const d = b.match(/^(.*ال)([^ال])\2(.*)$/);
      if (d && SUN.includes(d[2]) && tryV(d[1] + d[2] + d[3])) return [mk('lam_doubled', 'إملاء', d[1] + d[2] + d[3])];
    }
    // التنوين نوناً
    if (/ن$/.test(b) && b.length >= 4 && !hasAl(b) && ok(b.slice(0, -1)) && !/[اوي]ن$/.test(b)) {
      const s = b.slice(0, -1);
      return [mk('tanween_nun', 'إملاء', s + 'ٌ', { suggestions: [s + 'ٌ', s + 'ٍ', s + 'اً'] })];
    }
    // two slips in one word (اخري → أخرى): a missing initial hamza plus one ending rule. Reported as a plain
    // spelling flag, because naming one rule would hide the other.
    if ('ا' === b[0]) {
      const ends = [[/ي$/, 'ى'], [/ى$/, 'ي'], [/ه$/, 'ة'], [/و$/, 'وا']];
      for (const h of 'أإ') {
        for (const [re, rp] of ends) {
          if (!re.test(b)) continue;
          const v = h + b.slice(1).replace(re, rp);
          if (tryV(v)) return [mk('spelling', 'إملاء', v, { suggestions: [v], allowKeep: false, source: 'ajyal-ar' })];
        }
      }
    }
    // همزة الوصل والقطع (first alef of the word, or right after a clitic)
    const starts = [0];
    if (cl && !/ال$/.test(cl)) starts.push(cl.length);
    if (cl && /ال$/.test(cl)) starts.push(cl.length);
    for (const p of starts) {
      const ch = b[p];
      if (!'اأإآ'.includes(ch)) continue;
      const hits = [];
      for (const r of 'اأإآ') {
        if (r === ch) continue;
        const v = b.slice(0, p) + r + b.slice(p + 1);
        if (tryV(v)) hits.push(v);
      }
      if (hits.length > 1) {
        const sg = D.suggest(b);
        hits.sort((x, y) => (sg.indexOf(x) === -1 ? 99 : sg.indexOf(x)) - (sg.indexOf(y) === -1 ? 99 : sg.indexOf(y)));
      }
      if (hits.length) {
        const rule = ch === 'ا' ? 'hamza_qat' : (hits[0][p] === 'ا' ? 'hamza_wasl' : 'hamza_qat');
        return [mk(rule, 'همزة', hits[0], { suggestions: hits })];
      }
    }
    // كرسيّ الهمزة (middle or end)
    {
      const hits = [];
      const seats = ['ء', 'أ', 'ؤ', 'ئ'];
      for (let i = Math.max(1, cl.length); i < b.length; i++) {
        const ch = b[i];
        if (!'ءأإؤئ'.includes(ch)) continue;
        for (const r of seats) {
          if (r === ch) continue;
          const v = b.slice(0, i) + r + b.slice(i + 1);
          if (tryV(v) && hits.indexOf(v) === -1) hits.push(v);
        }
        if (i === b.length - 1 && ch === 'ء' && b[i - 1] === 'ي') {
          const v = b.slice(0, i - 1) + 'ئ'; // الشاطيء → الشاطئ
          if (tryV(v) && hits.indexOf(v) === -1) hits.unshift(v);
        }
        if (i === b.length - 1 && ch === 'ئ') {
          const v = b.slice(0, i) + 'يء';
          if (tryV(v) && hits.indexOf(v) === -1) hits.unshift(v);
        }
      }
      // hamza written as alef/ya/waw without the hamza mark: راءع → رائع, مسوول → مسؤول
      for (let i = Math.max(1, cl.length); i < b.length && !hits.length; i++) {
        const ch = b[i];
        const map = { 'ا': ['أ'], 'ي': ['ئ'], 'و': ['ؤ'] };
        if (!map[ch]) continue;
        map[ch].forEach((r) => { const v = b.slice(0, i) + r + b.slice(i + 1); if (tryV(v)) hits.push(v); });
      }
      if (hits.length && hits.length <= 3) return [mk('hamza_seat', 'همزة', hits[0], { suggestions: hits })];
    }
    return out;
  }

  // ---------- main ----------
  function check(text, opts) {
    const o = opts || {};
    const src = String(text || '');
    const D = makeDict(o.dict);
    const allow = new Set((o.allowWords || []).map(bare));
    const issues = [];
    const toks = tokenize(src);
    const isArabic = AR_CHAR.test(src);
    if (!isArabic) return [];
    const push = (iss) => { if (iss) issues.push(iss); };
    const mkSpan = (rule, code, start, end, answer, extra) => issue(rule, code, start, end, src.slice(start, end), answer, extra);

    // 1. phrases
    PHRASES.forEach(([re, right, rule, code]) => {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(src))) {
        const s = m.index + m[1].length;
        push(mkSpan(rule, code, s, s + m[2].length, right));
      }
    });

    // 2. punctuation (text rules)
    {
      let m;
      const latin = /[,;?]/g;
      while ((m = latin.exec(src))) {
        const around = src.slice(Math.max(0, m.index - 12), m.index + 12);
        if (!AR_CHAR.test(around)) continue;
        if (m[0] === ',' && /\d,\d/.test(src.slice(m.index - 1, m.index + 2))) continue;
        const ar = { ',': '،', ';': '؛', '?': '؟' }[m[0]];
        push(mkSpan('latin_punct', 'ترقيم', m.index, m.index + 1, ar));
      }
      const before = new RegExp(`([${LETTERS}${MARKS}])([ \\t]+)([،؛؟!.:])(?!\\.)`, 'g');
      while ((m = before.exec(src))) {
        const s = m.index + 1;
        push(mkSpan('space_before', 'ترقيم', s, s + m[2].length + 1, m[3]));
      }
      const after = new RegExp(`([،؛؟!:])([${LETTERS}])|([${LETTERS}${MARKS}])(\\.)(?=[${LETTERS}])`, 'g');
      while ((m = after.exec(src))) {
        const markAt = m[1] ? m.index : m.index + 1;
        const mark = m[1] || m[4];
        push(mkSpan('space_after', 'ترقيم', markAt, markAt + 1, mark + ' '));
      }
      const dbl = /(،{2,}|(?<!\.)\.\.(?!\.))/g;
      while ((m = dbl.exec(src))) push(mkSpan('double_mark', 'ترقيم', m.index, m.index + m[0].length, m[0][0]));
    }

    // 3. sentences: question mark and end mark (an end mark waits until the last word itself is clean)
    const endMarks = [];
    {
      const sentRe = /[^.!؟?\n]+([.!؟?]+|(?=\n)|$)/g;
      let m;
      while ((m = sentRe.exec(src))) {
        if (!m[0].trim()) { if (sentRe.lastIndex === m.index) sentRe.lastIndex++; continue; }
        const body = m[0];
        const sToks = tokenize(body);
        if (!sToks.length) continue;
        const first = sToks[0].b.replace(/^[وف](?=(هل|أين|متى|كيف|لماذا|ماذا|كم))/, '');
        const endMark = (m[1] || '').trim();
        const lastTok = sToks[sToks.length - 1];
        const lastStart = m.index + lastTok.start;
        const lastEnd = m.index + lastTok.end;
        const isQ = INTERROG.indexOf(first) !== -1;
        if (isQ && endMark === '.') {
          const at = m.index + body.lastIndexOf('.');
          push(mkSpan('question_mark', 'ترقيم', at, at + 1, '؟'));
        } else if (!endMark && o.requireEndMark !== false && sToks.length >= 3) {
          // only where a sentence really ended: end of a line/paragraph or of the text
          const tail = src.slice(m.index + body.length);
          if (/^\s*(\n|$)/.test(tail)) endMarks.push(mkSpan('end_mark', 'ترقيم', lastStart, lastEnd, src.slice(lastStart, lastEnd) + (isQ ? '؟' : '.')));
        }
        if (sentRe.lastIndex === m.index) sentRe.lastIndex++;
      }
    }

    // 4. separated و / single letters / ال
    for (let i = 0; i < toks.length - 1; i++) {
      const t = toks[i], n = toks[i + 1];
      const gap = src.slice(t.end, n.start);
      if (!/^[ \t]+$/.test(gap)) continue;
      if (t.b.length === 1 && 'وفبكل'.includes(t.b)) push(mkSpan('waw_joined', 'إملاء', t.start, n.end, t.b + n.w));
      else if (t.b === 'ال' && n.b.length >= 2) push(mkSpan('al_joined', 'إملاء', t.start, n.end, 'ال' + n.w));
    }

    // 5. words
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      const prev = toks[i - 1], next = toks[i + 1];
      if (allow.has(t.b)) continue;
      if (t.b.length === 1) continue;
      const fx = Object.prototype.hasOwnProperty.call(FIXED, t.b) ? FIXED[t.b] : undefined;
      if (fx === null) continue;
      if (fx) { push(issue(fx[1], fx[2], t.start, t.end, t.w, fx[0])); continue; }

      // repeated word
      if (prev && prev.b === t.b && /^[ \t]+$/.test(src.slice(prev.end, t.start)) && REPEAT_OK.indexOf(t.b) === -1 && t.b.length > 1) {
        push(mkSpan('repeated_word', 'إملاء', prev.start, t.end, t.w));
        continue;
      }

      const wr = wordRules(t, D, prev, next);
      if (wr.length) { wr.forEach(push); continue; }

      // generic spelling flag: dictionary rejects, no rule explains it
      if (D && !D.ok(t.w) && !D.ok(t.b)) {
        const sugg = D.suggest(t.b).slice(0, 4);
        push(issue('spelling', 'إملاء', t.start, t.end, t.w, sugg[0] || null, { suggestions: sugg, allowKeep: true, source: 'ayaspell' }));
      }
    }

    // 6. grammar (نحو) — narrow patterns only
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i], prev = toks[i - 1], next = toks[i + 1];
      const adjacent = (a, c) => a && c && /^[ \t]*$/.test(src.slice(a.end, c.start));
      const prevB = prev ? prev.b.replace(/^[وف](?=.{2,})/, '') : '';
      // sound masculine plural after a preposition / إنّ and sisters, or with a joined ب ل ك
      const [cl, stem] = splitClitic(t.b);
      const isAlPlural = /ال$/.test(cl) && /ون$/.test(t.b) && WN_NOT_PLURAL.indexOf('ال' + stem) === -1;
      const sing = stem.slice(0, -2);
      const looksParticiple = sing.length >= 3 && (sing[0] === 'م' || sing[1] === 'ا');
      if (isAlPlural && looksParticiple) {
        const fixed = t.b.slice(0, -2) + 'ين';
        const joinedJar = /^(?:[وف]?)(?:بال|لل|كال)$/.test(cl);
        const confirm = !D || (D.ok(fixed) && D.ok('ال' + sing));
        if (confirm && (joinedJar || (prev && adjacent(prev, t) && PREPS.indexOf(prevB) !== -1 && prevB !== 'من'))) {
          push(issue('plural_after_jar', 'نحو', t.start, t.end, t.w, fixed, { ctx: { prev: joinedJar ? cl.replace(/ال$|ل$/, '') || cl : prev.w } }));
          continue;
        }
      }
      if (/ال$/.test(cl) && /ين$/.test(t.b) && prev && adjacent(prev, t) && KANA.indexOf(prevB) !== -1) {
        const s2 = stem.slice(0, -2);
        const fixed = t.b.slice(0, -2) + 'ون';
        if (s2.length >= 3 && (s2[0] === 'م' || s2[1] === 'ا') && (!D || (D.ok(fixed) && D.ok('ال' + s2)))) {
          push(issue('plural_after_kana', 'نحو', t.start, t.end, t.w, fixed, { ctx: { prev: prev.w } }));
          continue;
        }
      }
      if (TENS.indexOf(t.b) !== -1 && prev && adjacent(prev, t) && PREPS.indexOf(prevB) !== -1 && prevB !== 'من') {
        push(issue('tens_after_jar', 'نحو', t.start, t.end, t.w, t.b.slice(0, -2) + 'ين', { ctx: { prev: prev.w } }));
        continue;
      }
      // هذا/ذلك + المؤنّث بالتاء
      if ((t.b === 'هذا' || t.b === 'ذلك') && next && adjacent(t, next) && /^ال.{2,}ة$/.test(next.b) && TA_MASC.indexOf(next.b) === -1) {
        push(issue('demonstrative_fem', 'نحو', t.start, t.end, t.w, t.b === 'هذا' ? 'هذه' : 'تلك', { ctx: { next: next.w } }));
        continue;
      }
      // المؤنّث بالتاء + الذي (only when the feminine word is not the second part of an إضافة)
      if (t.b === 'الذي' && prev && adjacent(prev, t) && /^(?:[وفب]?ال|لل).{2,}ة$/.test(prev.b) && TA_MASC.indexOf(prev.b.replace(/^[وفب]/, '')) === -1) {
        const pp = toks[i - 2];
        // the word before must not be the head of an إضافة (كتابُ المعلمةِ الذي = the book … which): allow only
        // a sentence start, another ال word, a preposition, or a past verb (…ت / …نا / …وا, four letters or more)
        const ppOk = !pp || !adjacent(pp, prev) || /^(?:[وفب]?ال|لل)/.test(pp.b) || PREPS.indexOf(pp.b) !== -1 || pp.b === 'من' ||
          (pp.b.length >= 4 && /(ت|نا|وا)$/.test(pp.b));
        if (ppOk) { push(issue('relative_fem', 'نحو', t.start, t.end, t.w, 'التي', { ctx: { prev: prev.w } })); continue; }
      }
      // ثلاثة … عشرة + جمع مؤنّث سالم مفرده بالتاء
      if (NUM_FEM[t.b] && next && adjacent(t, next) && /^.{2,}ات$/.test(next.b) && !/^ال/.test(next.b)) {
        const single = next.b.slice(0, -2) + 'ة';
        if (D && D.ok(single)) push(issue('number_gender', 'نحو', t.start, t.end, t.w, NUM_FEM[t.b], { ctx: { next: next.w } }));
      }
    }

    endMarks.forEach((e) => { if (!issues.some((x) => x.start < e.end && e.start < x.end)) issues.push(e); });

    // 7. one issue per span: the first (most specific) wins; drop overlaps
    issues.sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));
    const kept = [];
    let lastEnd = -1;
    for (const iss of issues) {
      if (iss.start < lastEnd) continue;
      kept.push(iss);
      lastEnd = iss.end;
    }
    return kept;
  }

  // ---------- online layer (designed, not built) ----------
  // A later layer (e.g. a Supabase Edge Function that calls Gemini with the school's key) can add deeper
  // grammar. It receives the text and the offline issues and must return issues of the same shape.
  // Its result is validated here: unknown codes are dropped, a clue that contains the answer is replaced.
  let onlineLayer = null;
  function registerOnlineLayer(fn) { onlineLayer = typeof fn === 'function' ? fn : null; }
  function normalizeExternal(text, list) {
    const src = String(text || '');
    return (Array.isArray(list) ? list : []).map((x) => {
      if (!x || typeof x !== 'object') return null;
      const start = x.start | 0, end = x.end | 0;
      if (!(end > start && end <= src.length)) return null;
      const code = CODES[x.code] ? x.code : null;
      if (!code) return null;
      const suggestions = Array.isArray(x.suggestions) ? x.suggestions.map(String).slice(0, 4) : (x.answer ? [String(x.answer)] : []);
      let clue = String(x.clue || '');
      if (!clue || clueLeaks(clue, suggestions.concat(x.answer ? [String(x.answer)] : []))) clue = CODES[code].clue;
      return {
        start, end, word: src.slice(start, end), code, rule: String(x.rule || 'online'),
        title: String(x.title || CODES[code].name), explain: String(x.explain || ''), clue,
        answer: x.answer != null ? String(x.answer) : (suggestions[0] || null), suggestions,
        allowKeep: false, source: 'online'
      };
    }).filter(Boolean);
  }
  async function checkAll(text, opts) {
    const local = check(text, opts);
    if (!onlineLayer || (opts && opts.online === false)) return local;
    let extra = [];
    try { extra = normalizeExternal(text, await onlineLayer(String(text || ''), { offline: local })); } catch (e) { extra = []; }
    const all = local.concat(extra.filter((x) => !local.some((l) => x.start < l.end && l.start < x.end)));
    return all.sort((a, b) => a.start - b.start);
  }

  global.ArabicWritingRules = { VERSION, CODES, RULES, check, checkAll, registerOnlineLayer, normalizeExternal, clueLeaks, tokenize, bare };
})(typeof window !== 'undefined' ? window : globalThis);
