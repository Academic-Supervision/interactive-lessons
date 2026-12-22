"""Start a new lesson folder, wired to the shared toolbox, with no screens imposed (lesson-authoring stage 3).

Creates subjects/<subject>/lessons/<lesson-id>/ with:
  PLAN.md, REVIEW.md            from .agents/skills/lesson-authoring/templates/ (fill PLAN.md first: stage 2)
  res/index.html                loads the shared engine, Lesson Frame, subject colour, Noro, LessonKit, SCORM bridge
  res/js/lesson-data.js         meta + O1 + the required ending only: one final-check item, the mastery gate,
                                the remedial step, the second check and the finale (A5.3, A6.5). status "draft".
  res/js/lesson-player.js       empty: this lesson's own screens go here
  res/css/lesson.css            empty: styles for this lesson's own screens, from the frame tokens
  res/intro/intro-config.js     Bayan portal defaults
  res/js/audio-timings.js, voice_lines.json, VOICE_SCRIPT.md   empty until stage 4
then runs sync_shared.py (shared copies) and report_map.py (res/report-map.json).

Everything between the first screen and the final check is the lesson's own (PEDAGOGY A3.1): the plan decides it.
The starter words are placeholders marked «…»; replace each one from PLAN.md.

Usage (from the repository root):
  python scripts/new_lesson.py <subject> <lesson-id> --code EW5.U4.GRAM.P50 --title "Past Simple" \
      [--unit "Unit 4: …"] [--branch Grammar] [--course "English Language — Grade 5"] [--lang en|ar]
  python scripts/new_lesson.py --self-test       build a throwaway lesson in a temp copy and check it
"""
import argparse, json, os, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
TEMPLATES = os.path.join(ROOT, '.agents', 'skills', 'lesson-authoring', 'templates')

WORDS = {
    'en': {'SCHOOL': 'Ajyal Al-Mawaheb Schools', 'T_START': 'Start', 'T_SKIP': 'Skip Intro ⏭', 'T_EXIT_FS': 'Exit full screen',
           'T_INTRO': 'Intro', 'T_SOUND': 'Sound', 'T_REPORT': 'Teacher Report', 'T_MISSION': 'Mission'},
    'ar': {'SCHOOL': 'مدارس أجيال المواهب', 'T_START': 'ابدأ', 'T_SKIP': 'تخطَّ المقدّمة ⏭', 'T_EXIT_FS': 'اخرج من ملء الشاشة',
           'T_INTRO': 'المقدّمة', 'T_SOUND': 'الصوت', 'T_REPORT': 'تقرير المعلّم', 'T_MISSION': 'المهمّة'},
}

# The starter's placeholder words. Each one is replaced from PLAN.md before the build gate.
# A cue that names an engine button uses the button's words from WORDS in lesson-engine.js.
STARTER = {
    'en': {
        'objective': '«Can-do statement for O1, from PLAN.md»',
        'mast_badge': 'Final Check', 'mast_cue': 'Choose the right answer.', 'mast_guide': '«Guide line for this item.»',
        'prompt': '«Question for O1»', 'right': '«right answer»', 'wrong1': '«wrong answer 1»', 'wrong2': '«wrong answer 2»',
        'gate_badge': 'Final Check', 'gate_title': 'Ready for your next step?', 'gate_cue': 'Tap Check My Mission to see your next step.',
        'gate_guide': 'Tap Check My Mission to see your next step.',
        'rem_badge': 'Step-by-Step Review', 'rem_title': '«Title of the reteach»', 'rem_cue': 'Read the key, then tap Ready to Check Again.',
        'rem_guide': '«Guide line for the reteach.»', 'step_title': '«Step one»', 'step_detail': '«What the learner does in step one.»',
        'rc_badge': 'Second Check', 'rc_title': 'One more check', 'rc_cue': 'Choose the right answer.', 'rc_guide': 'One more check.',
        'rc_prompt': '«Second-check question for O1»',
        'fin_badge': 'Mission Complete', 'fin_title': 'Mission complete', 'fin_guide': 'Mission complete! Well done.',
    },
    'ar': {
        'objective': '«عبارة «أستطيع» للهدف O1 من PLAN.md»',
        'mast_badge': 'التحقّق الختامي', 'mast_cue': 'اختر الإجابة الصحيحة.', 'mast_guide': '«جملة المرشد لهذا البند.»',
        'prompt': '«سؤال الهدف O1»', 'right': '«الإجابة الصحيحة»', 'wrong1': '«إجابة خاطئة ١»', 'wrong2': '«إجابة خاطئة ٢»',
        'gate_badge': 'التحقّق الختامي', 'gate_title': 'هل أنت مستعدّ للخطوة التالية؟', 'gate_cue': 'اضغط «تحقّق من إتقاني» لترى خطوتك التالية.',
        'gate_guide': 'اضغط «تحقّق من إتقاني» لترى خطوتك التالية.',
        'rem_badge': 'مراجعة خطوة بخطوة', 'rem_title': '«عنوان المراجعة»', 'rem_cue': 'اقرأ المفتاح، ثم اضغط «أنا مستعدّ للتحقّق».',
        'rem_guide': '«جملة المرشد للمراجعة.»', 'step_title': '«الخطوة الأولى»', 'step_detail': '«ما يفعله المتعلّم في الخطوة الأولى.»',
        'rc_badge': 'تحقّق ثانٍ', 'rc_title': 'تحقّق أخير', 'rc_cue': 'اختر الإجابة الصحيحة.', 'rc_guide': 'تحقّق أخير.',
        'rc_prompt': '«سؤال التحقّق الثاني للهدف O1»',
        'fin_badge': 'اكتملت المهمّة', 'fin_title': 'اكتملت المهمّة', 'fin_guide': 'اكتملت المهمّة! أحسنت.',
    },
}


def subject_lang(subject):
    """The subject sheet says the language; English is the only subject taught in English."""
    return 'en' if subject == 'english' else 'ar'


def starter_data(a):
    w = STARTER[a.lang]
    o1 = f'{a.code_base}.O1'
    wrong = lambda text, code: {'text': text, 'isCorrect': False, 'misconception': code}
    item = lambda prompt: [{'text': w['right'], 'isCorrect': True},
                           wrong(w['wrong1'], 'ERR_REPLACE_FROM_PLAN_1'), wrong(w['wrong2'], 'ERR_REPLACE_FROM_PLAN_2')]
    title_key = 'title_en' if a.lang == 'en' else 'title_ar'
    meta = {'id': a.code, 'title': a.title, 'lang': a.lang, 'subject': a.course, 'status': 'draft'}
    if a.unit:
        meta['unit'] = a.unit
    if a.branch:
        meta['branch'] = a.branch
    return {
        'meta': meta,
        'objectives': [{'id': o1, 'code': 'O1', 'type': 'cognitive', title_key: w['objective']}],
        'screens': [
            # ---- The lesson's own screens go here, in the order PLAN.md gives (A3.1). Nothing is imposed. ----
            {'id': 'scr_mast_1', 'type': 'mcq', 'stage_id': 'stage_7_mastery', 'pathType': 'mastery', 'objective_id': o1,
             'isMastery': True, 'badge': w['mast_badge'], 'cue': w['mast_cue'], 'guideIntro': w['mast_guide'],
             'prompt': w['prompt'], 'maxAttempts': 1, 'options': item(w['prompt'])},
            {'id': 'scr_mastery_gate', 'type': 'mastery_gate', 'stage_id': 'stage_7_mastery', 'pathType': 'mastery',
             'badge': w['gate_badge'], 'title': w['gate_title'], 'cue': w['gate_cue'], 'guideIntro': w['gate_guide'],
             'passThreshold': 'all'},
            {'id': 'scr_mastery_remedial', 'type': 'mastery_remedial', 'stage_id': 'stage_7_mastery', 'pathType': 'remedial',
             'dynamicOnly': True, 'badge': w['rem_badge'], 'title': w['rem_title'], 'cue': w['rem_cue'], 'guideIntro': w['rem_guide'],
             'steps': [{'num': 1, 'title': w['step_title'], 'detail': w['step_detail']}]},
            {'id': 'scr_mastery_recheck', 'type': 'mastery_recheck', 'stage_id': 'stage_7_mastery', 'pathType': 'remedial',
             'dynamicOnly': True, 'objective_id': o1, 'badge': w['rc_badge'], 'title': w['rc_title'], 'cue': w['rc_cue'],
             'guideIntro': w['rc_guide'], 'prompt': w['rc_prompt'], 'options': item(w['rc_prompt'])},
            {'id': 'scr_finale', 'type': 'finale', 'stage_id': 'stage_7_mastery', 'pathType': 'mastery',
             'badge': w['fin_badge'], 'title': w['fin_title'], 'guideIntro': w['fin_guide']},
        ],
    }


def fill(text, values):
    return re.sub(r'\{\{([A-Z_]+)\}\}', lambda m: values.get(m.group(1), m.group(0)), text)


def run(cmd, cwd):
    # The child scripts print '→' and Arabic: on Windows a piped child would write in the ANSI code page (cp1252)
    # and stop with UnicodeEncodeError, so the child writes UTF-8 and we read it as UTF-8.
    env = dict(os.environ, PYTHONIOENCODING='utf-8', PYTHONUTF8='1')
    p = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, encoding='utf-8', errors='replace', env=env)
    return p.returncode, (p.stdout or '') + (p.stderr or '')


def create(a, root=ROOT):
    lesson = os.path.join(root, 'subjects', a.subject, 'lessons', a.lesson_id)
    if not os.path.isdir(os.path.join(root, 'subjects', a.subject)):
        sys.exit(f'no subject folder subjects/{a.subject} (see subjects/README.md)')
    if os.path.exists(lesson):
        sys.exit(f'{os.path.relpath(lesson, root)} already exists; nothing was changed')
    values = dict(WORDS[a.lang])
    values.update({
        'LANG': a.lang, 'DIR': 'ltr' if a.lang == 'en' else 'rtl', 'TITLE': a.title, 'SUBJECT': a.course,
        'UNIT': a.unit or '', 'BRANCH': a.branch or '', 'LESSON_ID': a.lesson_id, 'CODE': a.code,
        'HEADER_TITLE': f'{a.unit} • {a.title}' if a.unit else a.title, 'HEADER_SUB': a.course,
        'STORAGE_KEY': 'ajyal_telemetry_' + a.code.replace('.', '_') + '_v1',
    })
    src = os.path.join(TEMPLATES, 'lesson')
    for base, _, files in os.walk(src):
        for f in files:
            rel = os.path.relpath(os.path.join(base, f), src)
            dst = os.path.join(lesson, rel)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            open(dst, 'w', encoding='utf-8').write(fill(open(os.path.join(base, f), encoding='utf-8').read(), values))
    for f in ('PLAN.md', 'REVIEW.md'):
        open(os.path.join(lesson, f), 'w', encoding='utf-8').write(
            fill(open(os.path.join(TEMPLATES, f), encoding='utf-8').read(), values))
    data = json.dumps(starter_data(a), ensure_ascii=False, indent=2)
    open(os.path.join(lesson, 'res', 'js', 'lesson-data.js'), 'w', encoding='utf-8').write(
        f'/**\n * {a.title} — the lesson data ({a.code}). Contract: .agents/skills/lab-module-skill/contract/.\n'
        ' * Started by scripts/new_lesson.py: replace every «…» from PLAN.md and add the lesson\'s own screens\n'
        ' * before the final check (scr_mast_1). Every objective needs a final-check item (C13); every wrong option\n'
        ' * a misconception code (C10) and, in practice, its own hint (C11).\n */\n'
        '(function (global) {\n  global.LESSON_DATA = ' + data.replace('\n', '\n  ') + ';\n})(window);\n')
    open(os.path.join(lesson, 'res', 'js', 'audio-timings.js'), 'w', encoding='utf-8').write(
        '/* Generated by scripts/audio_timings.py after the clips are recorded (stage 4). Empty until then. */\n'
        'window.AUDIO_ENV_HOP = 0.02;\nwindow.AUDIO_ENV = {};\nwindow.AUDIO_WORDS = {};\n')
    os.makedirs(os.path.join(lesson, 'res', 'audio'), exist_ok=True)
    open(os.path.join(lesson, 'res', 'audio', '.gitkeep'), 'w').close()
    open(os.path.join(lesson, 'voice_lines.json'), 'w', encoding='utf-8').write('[]\n')
    open(os.path.join(lesson, 'VOICE_SCRIPT.md'), 'w', encoding='utf-8').write(
        f'# Voice script — {a.title}\n\nWritten in stage 4 (`lesson-authoring` workflow): one line per clip, its id and its exact words.\n')
    py = sys.executable
    for cmd in ([py, os.path.join(root, 'scripts', 'sync_shared.py'), '--lesson', a.lesson_id],
                [py, os.path.join(root, 'scripts', 'report_map.py'), lesson]):
        code, out = run(cmd, root)
        if code:
            sys.exit(f'{os.path.basename(cmd[1])} failed:\n{out}')
    return lesson


def self_test():
    """Build an English and an Arabic lesson in a temporary copy of the repository; run the contract and the instruction lint on each."""
    tmp = tempfile.mkdtemp(prefix='new-lesson-')
    try:
        repo = os.path.join(tmp, 'repo')
        shutil.copytree(ROOT, repo, ignore=shutil.ignore_patterns('.git', 'node_modules', '__pycache__', 'lessons'))
        fails = 0
        for subject, lang, lid, code in (('english', 'en', 'zz-self-test', 'ZZ.SELF.TEST'), ('arabic', 'ar', 'zz-self-test-ar', 'ZZ.SELF.AR')):
            os.makedirs(os.path.join(repo, 'subjects', subject, 'lessons'), exist_ok=True)
            a = argparse.Namespace(subject=subject, lesson_id=lid, code=code, code_base=code, title='Self test',
                                   unit='Unit 0', branch='Test', course='Test course', lang=lang)
            lesson = create(a, repo)
            code_, out = run([sys.executable, os.path.join(repo, 'scripts', 'contract_check.py'), lesson], repo)
            print(('PASS' if code_ == 0 else 'FAIL') + f' {lid}: contract — ' + out.strip().splitlines()[0])
            fails += code_ != 0
            # The starter's own words must pass the instruction lint in either language; only the clips are missing in a draft
            _, out = run([sys.executable, os.path.join(repo, 'scripts', 'instruction_lint.py'), lesson], repo)
            errs = [l.strip() for l in out.splitlines() if l.startswith('ERROR') and not re.match(r'ERROR\s+G5\b', l)]
            print(('PASS' if not errs else 'FAIL') + f' {lid}: instruction lint — {len(errs)} errors besides missing clips')
            for l in errs:
                print('   ' + l)
            fails += bool(errs)
        sys.exit(1 if fails else 0)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main():
    ap = argparse.ArgumentParser(description='Start a new lesson folder wired to the shared toolbox')
    ap.add_argument('subject', nargs='?')
    ap.add_argument('lesson_id', nargs='?', help='kebab-case, starting with the course code, e.g. ew5-u4-grammar')
    ap.add_argument('--code', help='lesson code, e.g. EW5.U4.GRAM.P50 (objectives become <code without the last part>.O1)')
    ap.add_argument('--title')
    ap.add_argument('--unit', default='')
    ap.add_argument('--branch', default='')
    ap.add_argument('--course', default='', help='course and grade as the learner sees it; default: the subject name')
    ap.add_argument('--lang', choices=('en', 'ar'))
    ap.add_argument('--self-test', action='store_true')
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    if not (a.subject and a.lesson_id and a.code and a.title):
        ap.error('give <subject> <lesson-id> --code … --title …')
    if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)+', a.lesson_id):
        ap.error('lesson-id is kebab-case and starts with the course code, e.g. ew5-u4-grammar')
    if not re.fullmatch(r'[A-Z0-9]+(\.[A-Z0-9]+)+', a.code):
        ap.error('--code looks like EW5.U4.GRAM.P50')
    a.lang = a.lang or subject_lang(a.subject)
    a.course = a.course or a.subject.capitalize()
    parts = a.code.split('.')
    a.code_base = '.'.join(parts[:-1]) if len(parts) > 2 else a.code
    lesson = create(a)
    rel = os.path.relpath(lesson, ROOT)
    print(f'created {rel}\n'
          f'next: fill {rel}/PLAN.md and stop for «نفّذ» / Approve (stage 2);\n'
          f'then build the screens in res/js/lesson-data.js and check: python scripts/lesson_check.py {rel}')


if __name__ == '__main__':
    main()
