"""Write (or check) a lesson's res/report-map.json — the key the LMS template uses to name and colour the report
(PEDAGOGY A6, ARCHITECTURE §4.14). The lesson sends only codes and numbers (O1 · 65 · incomplete); this file,
shipped inside the package and read once by the template, gives each code its title in the lesson language
and fixes the colour bands. Nothing in it travels while the student works.

Usage (from the repository root):
  python scripts/report_map.py subjects/<subject>/lessons/<lesson>            write res/report-map.json from lesson-data.js
  python scripts/report_map.py subjects/<subject>/lessons/<lesson> --check    change nothing; exit 1 if missing or out of date
"""
import argparse, json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from instruction_lint import load_data  # noqa: E402

LABELS = {
    'en': {'achieved': 'Achieved', 'developing': 'Developing', 'needs-support': 'Needs support', 'skipped': 'Skipped', 'done': 'Done'},
    'ar': {'achieved': 'متحقّق', 'developing': 'قيد التطوّر', 'needs-support': 'يحتاج إلى دعم', 'skipped': 'لم يُحاوَل', 'done': 'أُنجِز'},
}


def build(data):
    meta = data.get('meta') or {}
    lang = meta.get('lang') if meta.get('lang') in LABELS else 'en'
    lab = LABELS[lang]
    objectives = []
    for o in data.get('objectives') or []:
        title = o.get('title') or o.get('title_' + lang) or ''
        objectives.append({'id': o.get('code'), 'full_id': o.get('id'), 'type': o.get('type'), 'title': title})
    return {
        'schema': 1,
        'lesson_id': meta.get('id'),
        'title': meta.get('title'),
        'lang': lang,
        'score': 'first-try final check, 0-100; 100 + passed = mastered first try; under 100 + passed = mastered after extra practice',
        'bands': [
            {'band': 'achieved', 'colour': 'green', 'min': 85, 'status': 'passed', 'label': lab['achieved']},
            {'band': 'developing', 'colour': 'amber', 'min': 45, 'status': 'incomplete', 'label': lab['developing']},
            {'band': 'needs-support', 'colour': 'red', 'min': 0, 'status': 'failed', 'label': lab['needs-support']},
            {'band': 'skipped', 'colour': 'grey', 'status': 'not attempted', 'label': lab['skipped']},
            {'band': 'done', 'colour': 'green', 'status': 'completed', 'label': lab['done'], 'for': 'affective objectives (no score)'},
        ],
        'order': 'show objectives that are not green first',
        'objectives': objectives,
    }


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument('lesson')
    ap.add_argument('--check', action='store_true')
    a = ap.parse_args()
    data = load_data(a.lesson)
    want = json.dumps(build(data), ensure_ascii=False, indent=1) + '\n'
    path = os.path.join(a.lesson, 'res', 'report-map.json')
    have = open(path, encoding='utf-8').read() if os.path.isfile(path) else None
    if a.check:
        if have != want:
            print(f'{path}: ' + ('missing' if have is None else 'out of date') + ' — run python scripts/report_map.py ' + a.lesson)
            sys.exit(1)
        print(f'{path}: up to date')
        return
    if have == want:
        print(f'{path}: up to date')
        return
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(want)
    print(f'{path}: written ({len(data.get("objectives") or [])} objectives)')


if __name__ == '__main__':
    main()
