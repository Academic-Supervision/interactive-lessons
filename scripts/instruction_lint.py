"""Instruction and question lint (PEDAGOGY A8 + A9, ARCHITECTURE §4.13).

Reads a lesson's res/js/lesson-data.js (through node) and checks every screen's words against the rules:
the task line (`cue`), the title, the spoken guide line (`guideIntro` + its clip), the question stem,
the answer options with their feedback and hints, and the lesson language.

Usage (from the repository root):
  python scripts/instruction_lint.py subjects/<subject>/lessons/<lesson>            report; exit 1 if any error
  python scripts/instruction_lint.py subjects/<subject>/lessons/<lesson> --json     machine-readable (used by lesson_check.py)
  python scripts/instruction_lint.py subjects/<subject>/lessons/<lesson> --rule T2  only some rules (repeatable)

Rule ids (T = task line, H = title, G = guide line, Q = questions, L = language) are listed in RULES below
and in ARCHITECTURE §4.13. Errors break the rules; warnings ask a person to look.
"""
import argparse, json, os, re, subprocess, sys
from collections import Counter

RULES = {
    'T1': 'Every screen where the learner acts has one task line (cue)',
    'T2': 'Task line: 10 words or fewer',
    'T3': 'Task line starts with an approved verb',
    'T4': 'Task line is one sentence ending with a full stop',
    'T5': 'Task line avoids banned words (click, press, please, let us, just, simply, easy)',
    'T6': 'Task line has no quotation marks, ALL CAPS, "&" or emoji',
    'H1': 'Title: sentence case (names keep their capitals), no "!" or "&", 6 words or fewer',
    'G1': 'Every screen with a task line has a guide line (or a noGuide reason)',
    'G2': 'Guide line: 30 words or fewer',
    'G3': 'Guide line uses the task line\'s verb',
    'G4': 'Guide line: "Let\'s" not "Let us"; no ALL CAPS (the voice would shout or spell it)',
    'G5': 'Guide line has a recorded clip in res/audio',
    'Q1': 'Exactly one correct option',
    'Q2': '2 to 4 options',
    'Q3': 'Options of similar length',
    'Q4': 'No "all of the above" / "none of the above"',
    'Q5': 'Practice item: every wrong option has a hint, the right option has feedback',
    'Q6': 'Final-check and second-check items: no hints',
    'Q7': 'A hint never contains the right answer',
    'Q8': 'Feedback and hints: 20 words or fewer, no blame words',
    'Q9': 'The right answer is not usually the longest option',
    'Q10': 'Blanks use one style: ___',
    'Q11': 'Options in one item all end with a full stop or none do',
    'Q12': 'Question stem has no ALL CAPS emphasis',
    'L1': 'meta.lang is set (en or ar)',
    'L2': 'An English lesson has no Arabic except approved remedial hints (hint_ar)',
}
ERROR_RULES = {'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'G1', 'G5', 'Q1', 'Q2', 'Q4', 'Q5', 'Q6', 'Q7', 'Q10', 'L2'}

VERBS = {'tap', 'play', 'drag', 'type', 'choose', 'build', 'put', 'order', 'match', 'listen', 'watch', 'read', 'look',
         'say', 'record', 'compare', 'answer', 'find', 'fix', 'spot', 'write', 'check', 'complete', 'think',
         'decide', 'use', 'sort', 'hear', 'fill', 'review', 'try', 'explore', 'judge', 'continue', 'make',
         'skim', 'scan', 'open', 'label', 'highlight', 'underline', 'circle', 'plan', 'draft', 'revise', 'edit',
         'share', 'publish', 'describe', 'explain', 'predict', 'guess', 'notice', 'connect', 'select', 'move',
         'place', 'trace', 'repeat', 'practise', 'practice', 'design', 'imagine', 'learn', 'discover'}
# Arabic task verbs (imperative, written without diacritics: the cue's first word is compared after they are removed)
VERBS_AR = {'اضغط', 'انقر', 'اختر', 'اسحب', 'اكتب', 'اقرا', 'استمع', 'شاهد', 'انظر', 'رتب', 'طابق', 'صل', 'املا',
            'اكمل', 'قارن', 'اجب', 'ابحث', 'صحح', 'فكر', 'قرر', 'استخدم', 'صنف', 'راجع', 'حاول', 'استكشف', 'احكم',
            'تابع', 'اصنع', 'افتح', 'ضع', 'حدد', 'لون', 'ارسم', 'خطط', 'صف', 'اشرح', 'توقع', 'لاحظ', 'انقل', 'كرر',
            'تدرب', 'تامل', 'تعلم', 'ابن', 'قل', 'سجل', 'تحقق', 'تخيل', 'اكتشف', 'عين', 'ميز', 'استخرج', 'اعرب',
            'حلل', 'لخص', 'اربط', 'ادخل', 'انطق', 'ردد', 'اقرأ', 'العب'}
DIACRITICS = re.compile('[\u0610-\u061A\u064B-\u065F\u0670\u0640]')


def plain_ar(s):
    """Arabic without diacritics or tatweel, and with the hamza forms of alif written as a bare alif."""
    return re.sub('[أإآ]', 'ا', DIACRITICS.sub('', s or ''))


BANNED_TASK = re.compile(r"\b(click|clicks|press|please|let us|let's|just|simply|easy)\b", re.I)
BLAME = re.compile(r"^\s*(wrong|incorrect|no[!.,]|that's wrong|false)", re.I)
CAPS = re.compile(r"\b(?!V[123]\b|OK\b|TV\b|UK\b|USA\b|I\b)[A-Z]{2,}\b")
EMOJI = re.compile('[\U0001F300-\U0001FAFF☀-➿]')
ARABIC = re.compile('[؀-ۿ]')
QUOTES = re.compile('["“”‘’]|(?<![A-Za-z])\'|\'(?![A-Za-z])')
NO_TASK_TYPES = {'finale', 'mission_break'}
MEDIA_KEYS = re.compile(r'(^id$|^type$|_id$|^stage|^pathType$|^image$|^audio|Audio$|^iconKey$|^misconception$|^animPreset$|'
                        r'^videoSrc$|^youtube$|^media$|^mode$|Src$|^svg|^role$|^rightId$|^cls$|^hint_ar$)')

DUMP_JS = r"""
const fs = require('fs'), vm = require('vm');
const file = process.argv[1];
const sb = { console, document: { addEventListener(){} }, navigator: {}, location: { search: '' } };
sb.window = sb; sb.globalThis = sb; sb.self = sb;
vm.createContext(sb);
vm.runInContext(fs.readFileSync(file, 'utf8'), sb, { filename: file });
const data = Object.values(sb).find(v => v && typeof v === 'object' && Array.isArray(v.screens));
if (!data) { console.error('no lesson data object with screens[] in ' + file); process.exit(2); }
process.stdout.write(JSON.stringify(data));
"""


def load_data(lesson_dir):
    path = os.path.join(lesson_dir, 'res', 'js', 'lesson-data.js')
    if not os.path.isfile(path):
        sys.exit(f'missing {path}')
    # node writes UTF-8; read it as UTF-8 so a Windows code page (cp1252) cannot break on curly quotes or dashes
    out = subprocess.run(['node', '-e', DUMP_JS, path], capture_output=True, text=True, encoding='utf-8', errors='replace')
    if out.returncode:
        sys.exit(out.stderr.strip() or 'node failed')
    return json.loads(out.stdout)


def words(s):
    return [w for w in re.split(r'\s+', s or '') if re.search(r'[A-Za-z0-9؀-ۿ]', w)]


def first_word(s):
    w = words(s)
    if not w:
        return ''
    if ARABIC.search(w[0]):
        return re.sub('[^\u0621-\u064A]', '', plain_ar(w[0]))
    return re.sub(r'[^A-Za-z]', '', w[0]).lower()


PROPER = set()   # filled per lesson: words written with a capital in the middle of sentences (names, places)


def collect_proper_nouns(data):
    PROPER.clear()
    PROPER.update((data.get('meta') or {}).get('properNouns') or [])
    for _, text in walk_strings(data):
        for sent in re.split(r'(?<=[.!?])\s+', text):
            for w in re.findall(r"(?<=[a-z,;:] )([A-Z][a-z]{2,})", sent):
                PROPER.add(w)


def is_title_case(s):
    ws = [re.sub(r'[^A-Za-z]', '', w) for w in words(s)[1:]]
    ws = [w for w in ws if len(w) > 3 and w not in PROPER]
    caps = [w for w in ws if w[0].isupper() and not w.isupper()]
    return len(ws) >= 2 and len(caps) >= max(2, len(ws) // 2 + 1)


def options_of(scr):
    """Yield (key, options list) for every choose-type item on a screen (objects with text + isCorrect)."""
    for key in ('options', 'questionOptions'):
        v = scr.get(key)
        if isinstance(v, list) and v and isinstance(v[0], dict) and 'isCorrect' in v[0]:
            yield key, v
    for key in ('items', 'questions', 'tasks'):
        for i, it in enumerate(scr.get(key) or []):
            if isinstance(it, dict) and isinstance(it.get('options'), list) and it['options'] and isinstance(it['options'][0], dict) \
                    and 'isCorrect' in it['options'][0]:
                yield f'{key}[{i}].options', it['options']


def walk_strings(obj, path=''):
    if isinstance(obj, dict):
        for k, v in obj.items():
            if MEDIA_KEYS.search(k):
                continue
            yield from walk_strings(v, f'{path}.{k}' if path else k)
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            yield from walk_strings(v, f'{path}[{i}]')
    elif isinstance(obj, str):
        yield path, obj


def lint(lesson_dir, data):
    res = os.path.join(lesson_dir, 'res')
    audio_dir = os.path.join(res, 'audio')
    audio = set(os.listdir(audio_dir)) if os.path.isdir(audio_dir) else None
    out = []

    def add(rule, where, msg):
        out.append({'rule': rule, 'level': 'error' if rule in ERROR_RULES else 'warn', 'screen': where, 'msg': msg})

    if audio is None:
        add('G5', 'lesson', 'no res/audio folder here, so guide clips were not checked')
    collect_proper_nouns(data)
    lang = (data.get('meta') or {}).get('lang')
    if lang not in ('en', 'ar'):
        add('L1', 'meta', 'meta.lang is not set; assuming "en"')
        lang = 'en'

    order = data.get('screenOrder') or [s['id'] for s in data['screens']]
    screens = {s['id']: s for s in data['screens']}
    seq = [screens[i] for i in order if i in screens] + [s for s in data['screens'] if s['id'] not in order]
    for booster in (data.get('adaptiveBoosters') or {}).values():
        if isinstance(booster, dict) and booster.get('id'):
            seq.append(booster)

    longest_right, choice_items = 0, 0
    for scr in seq:
        sid, typ = scr.get('id', '?'), scr.get('type', '')
        cue = (scr.get('cue') or '').strip()
        acts = typ not in NO_TASK_TYPES and not scr.get('noTask')
        # --- task line
        if acts and not cue:
            add('T1', sid, f'no task line (type {typ}); add `cue`, or `noTask: true` if the learner only watches')
        if cue:
            n = len(words(cue))
            if n > 10:
                add('T2', sid, f'{n} words: "{cue}"')
            fw = first_word(cue)
            if fw not in VERBS and fw not in {plain_ar(v) for v in VERBS_AR}:
                add('T3', sid, f'starts with "{fw}": "{cue}"')
            ends = re.findall(r'[.!?](?=\s|$)', cue)
            if not cue.endswith('.') or len(ends) > 1:
                add('T4', sid, f'"{cue}"')
            m = BANNED_TASK.search(cue)
            if m:
                add('T5', sid, f'"{m.group(0)}" in "{cue}"')
            bad = [x for x, r in (('quotes', QUOTES), ('ALL CAPS', CAPS), ('emoji', EMOJI)) if r.search(cue)]
            if '&' in cue:
                bad.append('&')
            if bad:
                add('T6', sid, f'{", ".join(bad)} in "{cue}"')
        # --- title
        title = (scr.get('title') or '').strip()
        if title:
            why = []
            if is_title_case(title): why.append('Title Case')
            if '!' in title: why.append('"!"')
            if '&' in title: why.append('"&"')
            if len(words(title)) > 6: why.append(f'{len(words(title))} words')
            if why:
                add('H1', sid, f'{", ".join(why)}: "{title}"')
        # --- guide line
        guide = (scr.get('guideIntro') or '').strip()
        if cue and not guide and not scr.get('noGuide'):
            add('G1', sid, 'task line but no guide line; add `guideIntro`, or `noGuide: "<reason>"`')
        if guide:
            n = len(words(guide))
            if n > 30:
                add('G2', sid, f'{n} words')
            v = first_word(cue)
            if cue and (v in VERBS or v in {plain_ar(x) for x in VERBS_AR}) and not re.search(r'\b' + v, plain_ar(guide), re.I):
                add('G3', sid, f'task verb "{v}" not in the guide line')
            if re.search(r'\blet us\b', guide, re.I):
                add('G4', sid, '"Let us" → "Let\'s"')
            caps = CAPS.findall(guide)
            if caps:
                add('G4', sid, f'ALL CAPS {sorted(set(caps))}')
            clip = scr.get('guideAudio') or f'guide_{sid}'
            if audio is not None and not clip.startswith('off_') and f'{clip}.mp3' not in audio:
                add('G5', sid, f'no recorded clip res/audio/{clip}.mp3')
        # --- question stem
        for key in ('prompt', 'question'):
            stem = scr.get(key)
            if isinstance(stem, str) and stem:
                if re.search(r'_{4,}|_ _', stem) or (re.search(r'_{1,2}(?!_)', stem) and '___' not in stem):
                    add('Q10', sid, f'blank style in {key}: "{stem}"')
                caps = CAPS.findall(stem)
                if caps:
                    add('Q12', sid, f'ALL CAPS {sorted(set(caps))} in {key}')
        for it in (scr.get('items') or []):
            if isinstance(it, dict) and isinstance(it.get('prompt'), str) and re.search(r'_{4,}', it['prompt']):
                add('Q10', sid, f'blank style: "{it["prompt"]}"')
        # --- options
        mastery = bool(scr.get('isMastery')) or typ in ('mastery_recheck',)
        for key, opts in options_of(scr):
            where = f'{sid} {key}'
            right = [o for o in opts if o.get('isCorrect')]
            if len(right) != 1:
                add('Q1', where, f'{len(right)} correct options')
            if not 2 <= len(opts) <= 4:
                add('Q2', where, f'{len(opts)} options')
            texts = [str(o.get('text', '')) for o in opts]
            if any(re.search(r'\b(all|none) of the above\b', t, re.I) for t in texts):
                add('Q4', where, 'all/none of the above')
            multi = [t for t in texts if len(words(t)) >= 2]
            if len(multi) == len(texts) and min(map(len, texts)) and max(map(len, texts)) / min(map(len, texts)) > 1.6:
                add('Q3', where, ' | '.join(texts))
            if right:
                choice_items += 1
                rt = str(right[0].get('text', ''))
                if len(rt) == max(map(len, texts)) and texts.count(rt) == 1 and sum(len(t) == len(rt) for t in texts) == 1:
                    longest_right += 1
            dots = [t.rstrip().endswith('.') for t in texts if t.strip()]
            if dots and 0 < sum(dots) < len(dots):
                add('Q11', where, ' | '.join(texts))
            for o in opts:
                hint, fb = (o.get('hint') or '').strip(), (o.get('feedback') or '').strip()
                if mastery and hint:
                    add('Q6', where, f'"{o.get("text")}" has a hint')
                if not mastery and not o.get('isCorrect') and not hint:
                    add('Q5', where, f'wrong option "{o.get("text")}" has no hint')
                if not mastery and o.get('isCorrect') and not fb and key == 'options':
                    add('Q5', where, f'right option "{o.get("text")}" has no feedback')
                for label, txt in (('hint', hint), ('feedback', fb)):
                    if txt and len(words(txt)) > 20:
                        add('Q8', where, f'{label} {len(words(txt))} words: "{txt[:60]}…"')
                    if txt and BLAME.search(txt):
                        add('Q8', where, f'{label} starts with blame: "{txt[:40]}"')
                if hint and right:
                    rt = str(right[0].get('text', '')).strip()
                    # a one-word answer of three letters or fewer (is, are) only counts when the hint points to it
                    short = len(rt.split()) == 1 and len(rt) <= 3
                    pat = (r'(→|=|\buse|\btakes?|\bchoose|\bpick)\s*["“]?' if short else r'(?<![A-Za-z])') + re.escape(rt) + r'(?![A-Za-z])'
                    if rt and re.search(pat, hint, re.I):
                        add('Q7', where, f'hint "{hint[:60]}" contains the answer "{rt}"')
        # --- language
        if lang == 'en':
            for path, s in walk_strings(scr):
                if ARABIC.search(s):
                    add('L2', sid, f'Arabic in {path}: "{s[:40]}"')
    if choice_items >= 4 and longest_right / choice_items > 0.5:
        add('Q9', 'lesson', f'the right answer is the longest option in {longest_right} of {choice_items} items')
    if lang == 'en':
        for o in data.get('objectives') or []:
            for k, v in o.items():
                if isinstance(v, str) and ARABIC.search(v):
                    add('L2', f'objective {o.get("code")}', f'Arabic in {k}; the teacher report uses the lesson language')
    return out


def main():
    ap = argparse.ArgumentParser(description='Instruction and question lint (PEDAGOGY A8 + A9)')
    ap.add_argument('lesson', help='lesson folder, e.g. subjects/english/lessons/ew5-u3-grammar')
    ap.add_argument('--json', action='store_true')
    ap.add_argument('--rule', action='append', help='only these rule ids')
    a = ap.parse_args()
    data = load_data(a.lesson)
    found = lint(a.lesson, data)
    if a.rule:
        found = [f for f in found if f['rule'] in set(a.rule)]
    errors = sum(f['level'] == 'error' for f in found)
    if a.json:
        print(json.dumps({'lesson': os.path.basename(os.path.normpath(a.lesson)), 'errors': errors,
                          'warnings': len(found) - errors, 'findings': found}, ensure_ascii=False, indent=1))
    else:
        for f in found:
            print(f"{f['level'].upper():5} {f['rule']:4} {f['screen']}: {f['msg']}")
        by = Counter(f['rule'] for f in found)
        print('\nby rule: ' + ', '.join(f'{r} {n} ({RULES[r]})' for r, n in sorted(by.items(), key=lambda x: (x[0][0], int(x[0][1:])))))
        print(f'{errors} errors, {len(found) - errors} warnings')
    sys.exit(1 if errors else 0)


if __name__ == '__main__':
    main()
