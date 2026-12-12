# قاعدة إلزامية: اتجاه النص من اليمين إلى اليسار (RTL) في الدروس العربية
# Mandatory Rule: Right-to-Left (RTL) Direction in Arabic Lessons

> [!IMPORTANT]
> كل درس أو صفحة عربية في هذا المستودع تُبنى من اليمين إلى اليسار بالكامل: الصفحة، والقوالب، والجداول، والأزرار، والمؤشرات.
> هذا المستودع للدروس التفاعلية (HTML / SCORM 1.2) فقط. مستندات Word وPDF والتقارير والاختبارات خارج نطاقه (`ARCHITECTURE.md` §1، قاعدة العزل).

---

## 1. الصفحة (HTML)
* ضع `lang="ar"` و`dir="rtl"` على عنصر `<html>`: `<html lang="ar" dir="rtl">`. على الإطار الموحّد (Lesson Frame) يكفي هذا الوسم ليعكس كل القوالب ويبدّل حزمة الخط العربي وحجمه (`ARCHITECTURE.md` §4.19).
* النص الإنجليزي أو الأرقام أو المعادلات داخل جملة عربية تُعزل: `<bdi>…</bdi>` أو `<span dir="ltr" lang="en">…</span>`، أو `unicode-bidi: isolate` في CSS.

## 2. التخطيط (CSS)
* استعمل الخصائص المنطقية والشبكة: `margin-inline-start`، `padding-inline-end`، `inset-inline-start`، `text-align: start`، `grid`. لا `left` / `right` ثابتة في تخطيط الدرس.
* الجداول ترث الاتجاه من الصفحة؛ محاذاة الخلايا `th, td { text-align: start; }`.
* الأيقونات التي تدل على اتجاه (الأسهم، زر التالي، مؤشر نورو) تُعكس تحت `[dir="rtl"]` بـ `transform: scaleX(-1)`. اتجاهات مؤشر نورو في `.agents/skills/lab-module-skill/assets/guide-spark/README.md`.
* القالب الجديد في الإطار الموحّد يتبع *Adding a template* في `assets/lesson-frame/README.md` ويُجرَّب بالعربية في `showcase/index.html`.

## 3. الخط واللون
* لا تحددهما هذه القاعدة. على الإطار الموحّد: الخط العربي وحجمه (26 px، ارتفاع السطر 1.7) من رموز الإطار (`--lf-font-ar`: خط الجهاز العربي إلى أن يُضمَّن خط عربي)، ولون المادة من `subjects/<subject>/theme/lesson-theme.css`. ألوان المدرسة واسمها في `school-identity.md`.
* لا تستعمل خطوط أو ألوان هوية منتج آخر في دروس المدرسة.

## 4. الفحص
* `python scripts/lesson_check.py subjects/<subject>/lessons/<lesson> --browser`: لا تمرير أفقي ولا رأسي على كل الأجهزة (`gate_audit.py`).
* افتح الدرس بالعربية وتأكد أن العنوان والأزرار والمؤشرات معكوسة، وأن الإنجليزية والأرقام داخل الجمل في مكانها الصحيح.
