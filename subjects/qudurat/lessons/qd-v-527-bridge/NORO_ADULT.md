# طبقة نورو لطلاب المرحلة الثانوية والقدرات (`noro-adult`)

## ١. الدافع التربوي
صُمّمت الإعدادات الافتراضية لمكوّن **Guide Spark v3.3.0-noro** لتلائم طلاب المرحلة الابتدائية (٦–١١ عاماً): حجم حضور بارز في الترويسة (`76px`)، ونمط حركة لعوب (`motion-style="playful"`)، وإيماءات ثناء احتفالية (`high_five`، `applause`، `giving_star`)، ونبض متكرر للمؤشر (`scale(1.12)`).

أما طلاب المرحلة الثانوية المستعدون لاختبار **القدرات العامة** فيحتاجون إلى مرشد رقمي هادئ، وقور، ومختصر، يدعم التركيز الذهني دون مبالغة حركية أو نبرة طفولية.

## ٢. مبدأ العزل التام عن الملفات المشتركة
لم يُعدَّل أي حرف في الملفات المشتركة داخل الدرس:
- `res/js/guide-spark.js` — نسخة مطابقة حرفياً من `.agents/skills/lab-module-skill/assets/guide-spark/guide-spark.js`
- `res/css/guide-spark.css` — نسخة مطابقة حرفياً من `.agents/skills/lab-module-skill/assets/guide-spark/guide-spark.css`
- `res/js/vendor/compa.scorm.js` — نسخة مطابقة حرفياً من `.agents/skills/lab-module-skill/assets/guide-spark/vendor/compa.scorm.js`

نُفّذ التعديل كطبقة إضافية تُحمَّل **بعد** الملفات المشتركة مباشرة في `res/index.html`:
1. `res/css/noro-adult.css` (بعد `css/guide-spark.css`)
2. `res/js/noro-adult.js` (بعد `js/guide-spark.js`)

## ٣. جدول التغييرات التفصيلي

| البُعد | الإعداد الافتراضي (`guide-spark` v3.3.0) | طبقة البالغين (`noro-adult`) | الأثر على طالب الثانوية |
|---|---|---|---|
| **الحجم في الترويسة** | `76px × 76px` (`HOME_SIZE = 74`) | `54px × 54px` مع تحجيم نظيف `scale(0.72)` وظل خفيف | حضور متوازن لا ينافس عنوان الشاشة أو زوج التناظر |
| **نمط الحركة (`motion-style`)** | `playful` (حركة مرنة وارتدادية) | فرض `motion-style="calm"` (أو `minimal` مع تقليل الحركة) عبر تغليف `attachHome` و`MutationObserver` | إيقاع هادئ ووقور يليق ببيئة اختبار القدرات |
| **إيماءات الثناء** | ٥ إيماءات تشمل `high_five` و`applause` و`giving_star` | قصر الثناء أثناء التدريب على إيماءتين رزينتين: `12_thumbs_up` و`13_giving_like` بالتناوب دون تكرار متتالٍ (مع إبقاء `05_mastery` لشاشة الخلاصة عند الإتقان فقط وفق `PEDAGOGY A6`) | تعزيز محترم دون مبالغة احتفالية طفولية |
| **المؤشرات والتموجات** | حجم `44×30px` ونبض `scale(1.12)` وتموّج `62px` | حجم أصغر (`32×22px`) وظهور تدريجي هادئ `gsAdultFade` لمدة `220ms` دون ارتداد، وتموّج أخف (`42px` بشفافية `0.45`) | توجيه بصري ذكي بلا تشتيت للعين |
| **موضع زر إعادة الصوت وتسمية الوصول** | محاذاة يمينية ثابتة (`right: 1px`) وتسمية إنجليزية `"Hear Noro again"` | محاذاة منطقية `inset-inline-end: 0` للـ RTL وتسمية عربية `"إعادة الاستماع إلى إرشاد نورو"` | توافق كامل مع `arabic-rtl-direction.md` وقارئات الشاشة العربية |
| **النبرة التحريرية والصوتية** | تشجيع طفولي عام | عبارات تحليلية موجزة محترمة في `guideIntro` والتغذية الراجعة (مثل: «دقيق؛ الاتجاه محفوظ والعلاقة مطابقة») | تعامل الطالب كمتعلم بالغ ناضج |

## ٤. كيف يصبح خياراً مشتركاً في المستودع لاحقاً؟
بدلاً من تكرار ملفي `noro-adult.css` و`noro-adult.js` في كل درس ثانوي أو قدرات، يمكن ترقية `guide-spark.js` (إصدار `v3.4.0-noro`) و`guide-spark.css` بإضافة خيار ملف تعريف (Profile) رسمي:

1. **إعداد برمجي موحّد في `guide-spark.js`:**
   ```js
   GuideSpark.configure({
     profile: 'teen',          // 'child' (افتراضي) | 'teen' | 'adult'
     locale: 'ar',             // 'en' | 'ar' لتحديد aria-label وtitle تلقائياً
     motionStyle: 'calm',      // يمرَّر إلى <luminous-sprite motion-style="...">
     homeSize: 54,
     praiseGestures: ['12_thumbs_up', '13_giving_like']
   });
   ```
2. **سمة HTML اختيارية على الجذر أو المرحلة:**
   دعم `data-noro-profile="adult"` على `<html>` أو `#lfStage` في `guide-spark.css` لتفعيل الأبعاد الهادئة والانتقالات المخففة تلقائياً عبر متغيرات CSS (`--gs-home-size`، `--gs-ptr-w`) دون الحاجة إلى ملف CSS منفصل.
3. **الربط مع `STATE.json` و`PEDAGOGY.md A7`:**
   ينص `PEDAGOGY.md A7` بالفعل على: *«Motion tunes to age band (Young 6–11 vs. Teen 12–18)»*. اعتماد `GuideSpark.configure({ profile })` يترجم هذه القاعدة التربوية مباشرة إلى إعداد مشترك واحد يُزامن عبر `scripts/sync_shared.py`.
