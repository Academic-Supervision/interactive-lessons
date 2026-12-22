"""Copy the shared lesson files (single source of truth) into every lesson that uses them:
the Guide Spark (js + css + the Noro engine js/vendor/compa.scorm.js), the SCORM bridge (js/scorm.js), the Lesson Kit (js + css), the LessonEngine (js/lesson-engine.js), the
Speech Engine Router (js/speech-engine-router.js), AjyalReader (js + css), the Writing Workshop (js + css + engine) and the
Arabic writing checker (rules + ladder js/css + spell loader, and its two vendor bundles when js/arabic-spell.js is loaded).

Usage (from the repository root):
  python scripts/sync_shared.py            copy the sources into each lesson that loads them; report what changed
  python scripts/sync_shared.py --check    change nothing; exit 1 if any lesson copy differs from its source (drift)
  python scripts/sync_shared.py --lesson ew5-u3-grammar    only that lesson
  python scripts/sync_shared.py --subject english          only that subject's lessons

Lessons live in subjects/<subject>/lessons/<lesson>/ (layout: subjects/README.md).
A lesson "uses" a shared file when its res/index.html references it (script src / link href).
An entry may name what triggers the copy in a third field: a text that must appear in res/index.html, or
'<file>::<text>' when the reference sits in another file of res/ (a stylesheet, the portal page).
Global sources (under .agents/skills/…) go to every subject; a source under subjects/<subject>/
goes only to that subject's lessons.
Never edit these copies inside a lesson: edit the source, then run this script.
SCORM packages must be self-contained, so each lesson keeps its own copy — this script keeps them identical.
"""
import argparse, glob, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SHARED = [
    # (source in the repo, path inside a lesson's res/ folder)
    ('.agents/skills/lab-module-skill/assets/guide-spark/guide-spark.js', 'js/guide-spark.js'),
    ('.agents/skills/lab-module-skill/assets/guide-spark/guide-spark.css', 'css/guide-spark.css'),
    ('.agents/skills/lab-module-skill/assets/guide-spark/vendor/compa.scorm.js', 'js/vendor/compa.scorm.js'),  # Noro engine (@bayan-edu/compa)
    ('.agents/skills/lab-module-skill/scripts/scorm.js', 'js/scorm.js'),   # SCORM bridge v2 (ARCHITECTURE §4.14)
    ('.agents/skills/lab-module-skill/assets/lesson-kit/lesson-kit.js', 'js/lesson-kit.js'),     # option order, task line, slots (§4.13)
    ('.agents/skills/lab-module-skill/assets/lesson-kit/lesson-kit.css', 'css/lesson-kit.css'),
    ('.agents/skills/lab-module-skill/assets/lesson-frame/lesson-frame.css', 'css/lesson-frame.css'),  # one look: 16:9 canvas, tokens, slide templates (§4.19)
    ('.agents/skills/lab-module-skill/assets/lesson-frame/lesson-frame.js', 'js/lesson-frame.js'),
    ('.agents/skills/lab-module-skill/assets/speech-engine/speech-engine-router.js', 'js/speech-engine-router.js'),  # on-device pronunciation match (§4.15)
    ('.agents/skills/lab-module-skill/assets/lesson-engine/lesson-engine.js', 'js/lesson-engine.js'),   # LessonEngine: shell + core screens (§4.21)
    ('.agents/skills/lab-module-skill/assets/lesson-engine/lesson-engine.css', 'css/lesson-engine.css'),  # its look (new lessons; older ones keep lesson.css)
    ('.agents/skills/lab-module-skill/assets/lesson-engine/lesson-engine-frame.css', 'css/lesson-engine-frame.css'),  # on the Lesson Frame (load last)
    ('.agents/skills/lab-module-skill/assets/lesson-engine/star_burst.mp4', 'assets/video/star_burst.mp4', 'css/lesson-engine.css'),  # the engine's finale burst
    ('.agents/skills/lab-module-skill/assets/reading-stage/ajyal-reader.js', 'js/ajyal-reader.js'),     # AjyalReader v1.5 (§4.11c, §4.17)
    ('.agents/skills/lab-module-skill/assets/reading-stage/ajyal-reader.css', 'css/ajyal-reader.css'),
    ('.agents/skills/lab-module-skill/assets/sim-board/sim-board-3d.js', 'js/sim-board-3d.js'),         # SimBoard 3D (§4.3)
    ('.agents/skills/lab-module-skill/assets/sim-board/sim-board-3d.css', 'css/sim-board-3d.css'),
    # Teacher report telemetry (one file; per-lesson storage key on the script tag). qd-v-527-bridge keeps its own
    # different tracker (AjyalTelemetry.create) until that lesson moves onto the engine.
    ('.agents/skills/lab-module-skill/assets/telemetry/telemetry.js', 'js/telemetry.js', 'js/telemetry.js" data-storage-key'),
    ('.agents/skills/lab-module-skill/assets/vendor/gsap/gsap.min.js', 'js/vendor/gsap.min.js'),         # GSAP 3.15.1, one copy for every lesson
    # The school's one Latin face (Lexend, OFL). The source sits with the video preset, which reads it from there too.
    ('.agents/presets/video-explainer/fonts/lexend-latin-wght.woff2', 'fonts/lexend-latin-wght.woff2', 'lexend-latin-wght.woff2'),
    ('.agents/skills/lab-module-skill/assets/brand/logo.png', 'assets/logo.png', 'assets/logo.png'),     # school logo (school-identity.md)
    # Portal (§4.1, §4.9): one shared page; each lesson keeps only its words, video and timings in intro/intro-config.js
    ('.agents/skills/lab-module-skill/assets/intro/intro.html', 'intro/intro.html', 'intro/intro-config.js::window.INTRO'),
    # Portal videos: copied when the lesson's portal settings name them
    ('.agents/skills/lab-module-skill/assets/intro/ajyal_portal.mp4', 'intro/ajyal_portal.mp4', 'intro/intro-config.js::ajyal_portal.mp4'),
    ('.agents/skills/lab-module-skill/assets/intro/bayan_portal.mp4', 'intro/bayan_portal.mp4', 'intro/intro-config.js::bayan_portal.mp4'),
    # Subject colour for the lesson frame: each subject's own file, copied only into that subject's lessons (§4.19)
    ('subjects/english/theme/lesson-theme.css', 'css/lesson-theme.css'),
    ('subjects/arabic/theme/lesson-theme.css', 'css/lesson-theme.css'),
    ('subjects/qudurat/theme/lesson-theme.css', 'css/lesson-theme.css'),
    # English only (Harper, en-GB): copied only into subjects/english lessons
    ('subjects/english/components/writing-workshop/writing-workshop.js', 'js/writing-workshop.js'),   # WritingWorkshop (§4.17)
    ('subjects/english/components/writing-workshop/writing-workshop.css', 'css/writing-workshop.css'),
    ('subjects/english/components/writing-workshop/writing-workshop-engine.js', 'js/writing-workshop-engine.js'),
    ('subjects/english/components/word-card/word-card.js', 'js/word-card.js'),   # WordCard, the four-beat vocabulary card (PEDAGOGY B2.3)
    ('subjects/english/components/word-card/word-card.css', 'css/word-card.css'),
    # Arabic only (copied only into subjects/arabic lessons): the Arabic writing checker (§4.18).
    # The two vendor bundles are loaded on demand, so index.html never names
    # them: they are copied whenever the lesson loads js/arabic-spell.js (third field = the file that triggers the copy).
    ('subjects/arabic/components/arabic-writing/arabic-writing-rules.js', 'js/arabic-writing-rules.js'),
    ('subjects/arabic/components/arabic-writing/arabic-writing-ladder.js', 'js/arabic-writing-ladder.js'),
    ('subjects/arabic/components/arabic-writing/arabic-writing-ladder.css', 'css/arabic-writing-ladder.css'),
    ('subjects/arabic/components/arabic-writing/arabic-spell.js', 'js/arabic-spell.js'),
    ('subjects/arabic/components/arabic-writing/vendor/hunspell-wasm.js', 'js/vendor/arabic-writing/hunspell-wasm.js', 'js/arabic-spell.js'),
    ('subjects/arabic/components/arabic-writing/vendor/ayaspell-ar.js', 'js/vendor/arabic-writing/ayaspell-ar.js', 'js/arabic-spell.js'),
]


def version_of(data):
    m = re.search(rb'(?:@version|v)\s*(\d+\.\d+\.\d+)', data[:600])
    return m.group(1).decode() if m else '?'


def subject_of(src_rel):
    """'english' for a source under subjects/english/…, None for a global source."""
    parts = src_rel.split('/')
    return parts[1] if len(parts) > 2 and parts[0] == 'subjects' else None


def uses(res, trigger):
    """True when the lesson references the shared file: `trigger` in res/index.html, or '<file>::<text>' in res/<file>.
    A text without '::' is also looked for in the portal page and the lesson's stylesheets, where fonts are named."""
    if '::' in trigger:
        rel, needle = trigger.split('::', 1)
        files = [os.path.join(res, rel)]
    else:
        needle = trigger
        files = [os.path.join(res, 'index.html'), os.path.join(res, 'intro', 'intro.html')] + sorted(glob.glob(os.path.join(res, 'css', '*.css')))
    for f in files:
        if os.path.isfile(f) and needle in open(f, 'rb').read().decode('utf-8', 'replace'):
            return True
    return False


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument('--check', action='store_true', help='report drift and exit 1; change nothing')
    ap.add_argument('--lesson', help='only this lesson folder name')
    ap.add_argument('--subject', help='only this subject (folder name under subjects/)')
    a = ap.parse_args()

    lessons = sorted(glob.glob(os.path.join(ROOT, 'subjects', a.subject or '*', 'lessons', a.lesson or '*', 'res', 'index.html')))
    if not lessons:
        sys.exit('no lessons found')
    drift, copied, checked = [], [], 0
    for entry in SHARED:
        src_rel, dest_rel = entry[0], entry[1]
        trigger = entry[2] if len(entry) > 2 else dest_rel
        src = os.path.join(ROOT, src_rel)
        if not os.path.isfile(src):
            sys.exit(f'missing source: {src_rel}')
        data = open(src, 'rb').read()
        for index in lessons:
            res = os.path.dirname(index)
            lesson = os.path.basename(os.path.dirname(res))
            if subject_of(src_rel) and os.path.basename(os.path.dirname(os.path.dirname(os.path.dirname(res)))) != subject_of(src_rel):
                continue  # a subject's own component never goes into another subject's lessons
            if not uses(res, trigger):
                continue  # this lesson does not use the file
            checked += 1
            dest = os.path.join(res, dest_rel)
            current = open(dest, 'rb').read() if os.path.isfile(dest) else None
            if current == data:
                continue
            label = f'{lesson}/res/{dest_rel}: ' + ('missing' if current is None else f'v{version_of(current)} differs from source v{version_of(data)}')
            if a.check:
                drift.append(label)
            else:
                os.makedirs(os.path.dirname(dest), exist_ok=True)
                open(dest, 'wb').write(data)
                copied.append(label + ' → updated')
    for line in drift + copied:
        print(line)
    if a.check:
        print(f'checked {checked} lesson copies: ' + ('no drift' if not drift else f'{len(drift)} out of date — run python scripts/sync_shared.py'))
        sys.exit(1 if drift else 0)
    print(f'checked {checked} lesson copies, updated {len(copied)}')


if __name__ == '__main__':
    main()
