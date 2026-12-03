"""Package a lesson as SCORM 1.2 for the Ajyal LMS (everything under res/), after checking it.

Usage:
  python make_scorm.py <lesson_dir> <out.zip> ["<lesson title>"]   check, then write the package
  python make_scorm.py <lesson_dir> --check                         check only (used by scripts/lesson_check.py)
<lesson_dir> is the lesson folder (holding res/) or, as before, the res folder itself.

Checks (ARCHITECTURE §4.14): res/index.html exists and loads js/scorm.js; every local file that index.html
references exists; res/report-map.json exists; the lesson's own imsmanifest.xml (if kept) lists every res file.
The manifest identifier is stable: it is copied from the lesson's own imsmanifest.xml (or built from the folder
name for a new lesson), so re-uploading a lesson updates it instead of creating a new course. No masteryscore: the lesson itself sets passed / completed.
After writing: the zip is re-read (testzip), and imsmanifest.xml + res/index.html must sit at its root.
"""
import os, re, sys, zipfile
from xml.sax.saxutils import escape


def find_res(path):
    path = os.path.abspath(path)
    if os.path.isfile(os.path.join(path, 'res', 'index.html')):
        return path, os.path.join(path, 'res')
    if os.path.isfile(os.path.join(path, 'index.html')):
        return os.path.dirname(path), path
    sys.exit(f'no res/index.html under {path}')


def lesson_files(res):
    return sorted(os.path.relpath(os.path.join(r, x), res).replace(os.sep, '/')
                  for r, d, f in os.walk(res) for x in f if not x.startswith('.'))


def check(lesson, res, files):
    problems, notes = [], []
    html = open(os.path.join(res, 'index.html'), encoding='utf-8', errors='replace').read()
    if 'js/scorm.js' not in html:
        problems.append('index.html does not load js/scorm.js')
    for ref in re.findall(r'''(?:src|href)\s*=\s*["']([^"'#?]+)''', html):
        if re.match(r'^(https?:|data:|mailto:|//)', ref):
            notes.append(f'external reference in index.html: {ref}')
            continue
        if ref.lstrip('./') not in files:
            problems.append(f'index.html references a missing file: {ref}')
    if 'report-map.json' not in files:
        problems.append('res/report-map.json missing — run python scripts/report_map.py <lesson>')
    own = os.path.join(lesson, 'imsmanifest.xml')
    if os.path.isfile(own):
        listed = set(re.findall(r'<file\s+href="res/([^"]+)"', open(own, encoding='utf-8', errors='replace').read()))
        missing = [f for f in files if f not in listed]
        extra = sorted(listed - set(files))
        if missing:
            notes.append(f'lesson imsmanifest.xml does not list {len(missing)} res files (e.g. {", ".join(missing[:3])}); the package manifest is generated, so this only matters if the folder is zipped by hand')
        if extra:
            problems.append(f'lesson imsmanifest.xml lists {len(extra)} files that do not exist (e.g. {", ".join(extra[:3])})')
    return problems, notes


def ident(lesson):
    """Keep the identifier the LMS already knows (from the lesson's own imsmanifest.xml); otherwise build one from the folder name."""
    own = os.path.join(lesson, 'imsmanifest.xml')
    if os.path.isfile(own):
        m = re.search(r'<manifest[^>]*\sidentifier="([^"]+)"', open(own, encoding='utf-8', errors='replace').read())
        if m:
            return m.group(1)
    slug = re.sub(r'[^A-Za-z0-9]+', '_', os.path.basename(os.path.normpath(lesson))).strip('_').lower()
    return 'ajyal_' + (slug or 'lesson')


def default_title(lesson):
    own = os.path.join(lesson, 'imsmanifest.xml')
    if os.path.isfile(own):
        m = re.search(r'<title>([^<]+)</title>', open(own, encoding='utf-8', errors='replace').read())
        if m:
            return m.group(1)
    return os.path.basename(os.path.normpath(lesson))


def main(argv):
    if len(argv) < 2:
        sys.exit(__doc__)
    lesson, res = find_res(argv[0])
    files = lesson_files(res)
    problems, notes = check(lesson, res, files)
    for n in notes:
        print('note:', n)
    for p in problems:
        print('PROBLEM:', p)
    if argv[1] == '--check':
        print(f'package check: {len(files)} files, {len(problems)} problems')
        sys.exit(1 if problems else 0)
    if problems:
        sys.exit(f'not packaged: {len(problems)} problems')
    out = argv[1]
    title = escape(argv[2] if len(argv) > 2 else default_title(lesson))
    fx = '\n'.join(f'      <file href="res/{escape(p)}"/>' for p in files)
    man = f'''<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="{ident(lesson)}" version="1.0" xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2" xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2">
  <metadata><schema>ADL SCORM</schema><schemaversion>1.2</schemaversion></metadata>
  <organizations default="org1"><organization identifier="org1"><title>{title}</title>
    <item identifier="item1" identifierref="res1" isvisible="true"><title>{title}</title></item></organization></organizations>
  <resources><resource identifier="res1" type="webcontent" adlcp:scormtype="sco" href="res/index.html">
{fx}
  </resource></resources>
</manifest>
'''
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        z.writestr('imsmanifest.xml', man)
        for p in files:
            z.write(os.path.join(res, p), 'res/' + p)
    with zipfile.ZipFile(out) as z:
        bad = z.testzip()
        names = set(z.namelist())
        listed = set('res/' + p for p in files)
        if bad or 'imsmanifest.xml' not in names or 'res/index.html' not in names or not listed <= names:
            sys.exit(f'package re-read failed (bad entry: {bad})')
    print(f'{out}: {len(files)} files, {os.path.getsize(out) / 1048576:.1f} MB, identifier {ident(lesson)}')


if __name__ == '__main__':
    main(sys.argv[1:])
