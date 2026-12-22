"""One check before delivery (ARCHITECTURE Stage E). Runs every lesson check and sorts the findings into the four
QA layers: contract, functional, instructional, editorial, accessibility. Exit 1 if any layer has a problem.

Usage (from the repository root):
  python scripts/lesson_check.py subjects/<subject>/lessons/<lesson>               fast checks (no browser), about 5 seconds
  python scripts/lesson_check.py subjects/<subject>/lessons/<lesson> --browser     also the browser audits (type floor, reading comfort,
                                                                200 % zoom, Guide Spark), a few minutes
  python scripts/lesson_check.py subjects/<subject>/lessons/<lesson> --out report.md   also write the findings as a Markdown fix list

What runs:
  status         meta.status in the lesson data: "ready" (the default) or "draft". In a draft, voice-production
                 findings (G5 unrecorded guide clip, missing clip, missing or stale timings) are warnings, not
                 errors, so a lesson can be merged while its clips are recorded; "ready" lessons get them as errors.
  contract       contract_check (the lesson data against contract/lesson.schema.json + exceptions.json, §4.20)
  functional     shared files in sync · SCORM bridge test (strict fake LMS) · package check · report map ·
                 media (every clip present and timed, unused clips, size, outside hosts) ·
                 the player sends the final report · nothing but js/scorm.js talks to the LMS · test hook present
  instructional  instruction_lint Q rules (questions and options)
  editorial      instruction_lint T, H, G, L rules (task lines, titles, guide lines, language) · fidelity_check
                 (reading texts word for word against source/book.md, no Workbook item: PEDAGOGY A2.1, A2.2),
                 frame tokens (the lesson's own CSS uses the Lesson Frame's colour and type tokens: token_check.py, §4.19)
  accessibility  (--browser, in parallel) type_audit --a11y, spark_audit (every screen), gate_audit (every screen on
                 desktop and tablet sizes, Chromium + WebKit when installed, also after the right answer),
                 a11y_audit (contrast, 44 px targets, keyboard, control names, focus rings; PEDAGOGY A4.15)
Needs: python 3, node, jsonschema (pip install jsonschema); for --browser: pip install playwright (set CHROME to a Chrome / Chromium if needed).
"""
import argparse, json, os, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SKILL = os.path.join(ROOT, '.agents', 'skills', 'lab-module-skill', 'scripts')
HOOK = "if (/[?&]test=1\\b/.test(location.search)) global.__T = { STATE, DATA, renderCurrentScreen };\n"


def run(cmd, cwd=ROOT, timeout=900):
    try:
        # children print UTF-8 (emoji, arrows); on Windows the console code page (cp1252) would make them crash
        env = dict(os.environ, PYTHONIOENCODING='utf-8', PYTHONUTF8='1')
        p = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, encoding='utf-8', errors='replace',
                           timeout=timeout, env=env)
        return p.returncode, (p.stdout or '') + (p.stderr or '')
    except FileNotFoundError as e:
        return 127, str(e)
    except subprocess.TimeoutExpired:
        return 124, 'timed out'


def tail(text, n=12):
    lines = [l for l in text.strip().splitlines() if l.strip()]
    return lines[-n:]


def main():
    ap = argparse.ArgumentParser(description='Run every lesson check (four QA layers)')
    ap.add_argument('lesson')
    ap.add_argument('--browser', action='store_true')
    ap.add_argument('--out')
    a = ap.parse_args()
    lesson = os.path.abspath(a.lesson)
    name = os.path.basename(lesson)
    res = os.path.join(lesson, 'res')
    layers = {k: [] for k in ('contract', 'functional', 'instructional', 'editorial', 'accessibility')}
    ok_lines = []

    def finding(layer, level, check, msg):
        layers[layer].append({'level': level, 'check': check, 'msg': msg})

    py = sys.executable
    # ---- contract: the shape of the lesson data (types, required fields, references)
    code, out = run([py, os.path.join(HERE, 'contract_check.py'), lesson, '--json'])
    try:
        contract = json.loads(out[out.index('{'):])
        for f in contract['findings']:
            finding('contract', f['level'], f['rule'], f['msg'])
        if not any(f['level'] == 'error' for f in contract['findings']):
            ok_lines.append(f"contract v{contract['contract']}")
    except ValueError:
        finding('contract', 'error', 'contract', 'contract_check.py did not finish: ' + ' '.join(tail(out, 2)))
    # ---- functional
    code, out = run([py, os.path.join(HERE, 'sync_shared.py'), '--check', '--lesson', name])
    if code:
        for l in out.splitlines():
            if ': ' in l and 'checked' not in l:
                finding('functional', 'error', 'shared files', l.strip())
    else:
        ok_lines.append('shared files in sync')
    bridge = os.path.join(res, 'js', 'scorm.js')
    code, out = run(['node', os.path.join(HERE, 'scorm_bridge_test.js'), bridge])
    if code:
        fails = [l[5:] for l in out.splitlines() if l.startswith('FAIL ')]
        finding('functional', 'error', 'SCORM bridge', f'{len(fails)} bridge tests fail (e.g. {"; ".join(fails[:3])})')
    else:
        ok_lines.append(tail(out, 1)[0])
    code, out = run([py, os.path.join(SKILL, 'make_scorm.py'), lesson, '--check'])
    for l in out.splitlines():
        if l.startswith('PROBLEM:'):
            finding('functional', 'error', 'package', l[9:])
        elif l.startswith('note:') and 'data:,' not in l:
            finding('functional', 'warn', 'package', l[6:])
    if not code:
        ok_lines.append(tail(out, 1)[0])
    code, out = run([py, os.path.join(HERE, 'report_map.py'), lesson, '--check'])
    if code:
        finding('functional', 'error', 'report map', tail(out, 1)[0])
    code, out = run([py, os.path.join(HERE, 'media_check.py'), lesson, '--json'])
    try:
        media = json.loads(out[out.index('{'):])
        for f in media['findings']:
            finding('functional', f['level'], 'media', f['msg'])
        if not any(f['level'] == 'error' for f in media['findings']):
            ok_lines.append(f"media: {media['clips']} clips, {media['size_mb']} MB")
    except ValueError:
        finding('functional', 'error', 'media', 'media_check.py did not finish: ' + ' '.join(tail(out, 2)))
    # The player is the lesson's own lesson-player.js plus, when the lesson runs on it, the shared LessonEngine (§4.21)
    src = ''
    for js_name in ('lesson-engine.js', 'lesson-player.js'):
        f = os.path.join(res, 'js', js_name)
        if os.path.isfile(f):
            src += open(f, encoding='utf-8', errors='replace').read() + '\n'
    if 'SCORM.report(' not in src:
        finding('functional', 'error', 'LMS report', 'the player never calls SCORM.report(SCORM.buildReport(telemetry.getSnapshot())) at the end')
    for f in sorted(os.listdir(os.path.join(res, 'js'))) if os.path.isdir(os.path.join(res, 'js')) else []:
        if f.endswith('.js') and f != 'scorm.js' and os.path.isfile(os.path.join(res, 'js', f)):
            body = open(os.path.join(res, 'js', f), encoding='utf-8', errors='replace').read()
            if re.search(r'LMS(SetValue|Commit|GetValue|Initialize|Finish)\s*\(', body):
                finding('functional', 'error', 'LMS contacts', f'{f} talks to the LMS directly; only js/scorm.js may (four contact points)')
    if re.search(r'setInterval\([^)]*(saveProgress|SCORM\.)', src):
        finding('functional', 'error', 'LMS contacts', 'the player saves to the LMS on a timer')
    has_hook = 'test=1' in src and '__T' in src
    if not has_hook:
        finding('functional', 'warn', 'test hook', 'no window.__T behind ?test=1; browser audits run on a copy with the hook added')
    # ---- instructional + editorial
    code, out = run([py, os.path.join(HERE, 'instruction_lint.py'), lesson, '--json'])
    try:
        lint = json.loads(out[out.index('{'):])
    except ValueError:
        lint = None
        finding('editorial', 'error', 'instruction lint', 'could not run: ' + ' '.join(tail(out, 2)))
    if lint:
        for f in lint['findings']:
            layer = 'instructional' if f['rule'].startswith('Q') else ('functional' if f['rule'] == 'G5' else 'editorial')
            finding(layer, f['level'], f['rule'], f"{f['screen']}: {f['msg']}")
        # One missing clip, one error: drop the media line when the G5 line already names the same file
        g5_files = {m.group(1) for x in layers['functional'] if x['check'] == 'G5'
                    for m in [re.search(r'(res/audio/\S+\.mp3)', x['msg'])] if m}
        layers['functional'] = [x for x in layers['functional'] if not (
            x['check'] == 'media' and any(f'{p} does not exist' in x['msg'] for p in g5_files))]
    # ---- editorial: the reading texts against the book, and no Workbook item (PEDAGOGY A2.1, A2.2)
    try:
        exc = json.load(open(os.path.join(ROOT, '.agents', 'skills', 'lab-module-skill', 'contract', 'exceptions.json'), encoding='utf-8'))
        deferred = set(((exc.get('lessons') or {}).get(name) or {}).get('defer', []))
    except (OSError, ValueError):
        deferred = set()
    code, out = run([py, os.path.join(HERE, 'fidelity_check.py'), lesson])
    if not re.search(r'^problems:', out, re.M):
        finding('editorial', 'error', 'fidelity', 'fidelity_check.py did not finish: ' + ' '.join(tail(out, 2)))
    for l in out.splitlines():
        m = re.match(r'^(ERROR|WARN)\s+(F\d)\s+(.*)$', l.strip())
        if m:
            late = 'A2.1' in deferred   # built before the check: warnings until it moves to the toolbox (stage 5)
            finding('editorial', 'warn' if late or m.group(1) == 'WARN' else 'error', m.group(2), ('[deferred A2.1] ' if late else '') + m.group(3))
        elif l.startswith('checked ') and 'reading lines' in l and code == 0:
            ok_lines.append('fidelity: ' + l[8:])
    # ---- editorial: the lesson's own CSS takes colour and type from the Lesson Frame tokens (ARCHITECTURE §4.19, PEDAGOGY G.1)
    code, out = run([py, os.path.join(HERE, 'token_check.py'), lesson])
    if not re.search(r'^problems:', out, re.M):
        finding('editorial', 'error', 'frame tokens', 'token_check.py did not finish: ' + ' '.join(tail(out, 2)))
    elif 'K' in deferred:
        # built before the check: one warning with the counts, not hundreds of lines (they move in stage 5)
        if code != 0:
            counts = next((l[l.index(':') + 1:].strip() for l in out.splitlines() if l.startswith('checked ')), '')
            n = re.search(r'^problems:\s*(\d+)', out, re.M).group(1)
            finding('editorial', 'warn', 'K', f'[deferred K] {n} raw values in the lesson\'s own CSS ({counts}); '
                    f'list them with: python scripts/token_check.py {os.path.relpath(lesson, ROOT)}')
    else:
        for l in out.splitlines():
            m = re.match(r'^ERROR\s+(K\d)\s+(.*)$', l.strip())
            if m:
                finding('editorial', 'error', m.group(1), m.group(2))
        if code == 0:
            ok_lines.append('frame tokens: ' + next((l[8:] for l in out.splitlines() if l.startswith('checked ')), 'ok'))
    # ---- draft lessons: voice production is still open, so its findings are warnings (ARCHITECTURE §4.20)
    status = 'ready'
    try:
        sys.path.insert(0, HERE)
        from instruction_lint import load_data
        status = ((load_data(lesson).get('meta') or {}).get('status') or 'ready')
    except SystemExit:
        pass
    if status == 'draft':
        voice = re.compile(r'is used by the lesson but res/audio/|have no timing entry|changed after their timings|audio-timings\.js is missing')
        n = 0
        for x in layers['functional']:
            if x['level'] == 'error' and (x['check'] == 'G5' or (x['check'] == 'media' and voice.search(x['msg']))):
                x['level'] = 'warn'
                x['msg'] = '[draft] ' + x['msg']
                n += 1
        ok_lines.append(f'status draft: {n} voice findings counted as warnings' if n else 'status draft')
    # ---- accessibility (browser): three audits in parallel (each picks its own free port)
    if a.browser:
        tmp = None
        target = res
        if not has_hook:
            tmp = tempfile.mkdtemp(prefix='lesson_check_')
            target = os.path.join(tmp, 'res')
            shutil.copytree(res, target)
            p = os.path.join(target, 'js', 'lesson-player.js')
            body = open(p, encoding='utf-8', errors='replace').read()
            plain_hook = HOOK.replace('if (/[?&]test=1\\b/.test(location.search)) ', '')
            for anchor in ("document.addEventListener('DOMContentLoaded', init);", "\n  init();\n})(window);"):
                if anchor in body:
                    k = body.rindex(anchor)
                    body = body[:k] + ('\n  ' if anchor.startswith('\n') else '') + plain_hook + body[k:]
                    open(p, 'w', encoding='utf-8').write(body)
                    break
            else:
                finding('accessibility', 'error', 'test hook', 'could not add the test hook to a copy (no init anchor found)')
        audio_dir = os.path.join(res, 'audio')
        # a draft whose guide lines are not all recorded yet: the screens where Noro would replay a line or nudge a
        # pointer may be the silent ones, so those two checks are voice-production findings (warnings) until it is ready
        try:
            guide_ids = {x.get('guideAudio') for x in (load_data(lesson).get('screens') or []) if x.get('guideAudio')}
        except SystemExit:
            guide_ids = set()
        recorded = {f[:-4] for f in os.listdir(audio_dir) if f.endswith('.mp3')} if os.path.isdir(audio_dir) else set()
        silent_draft = status == 'draft' and (not recorded or bool(guide_ids - recorded))
        jobs = (('type_audit.py', ['--a11y'], 'type and reading'), ('spark_audit.py', [], 'Guide Spark'),
                ('gate_audit.py', [], 'screen gate'), ('a11y_audit.py', [], 'access'))
        # A lesson built before the access rule (PEDAGOGY A4.15) may defer it in exceptions.json: its findings stay
        # visible as warnings until the lesson moves to the toolbox (system plan stage 5).
        access_deferred = False
        try:
            exc = json.load(open(os.path.join(ROOT, '.agents', 'skills', 'lab-module-skill', 'contract', 'exceptions.json'), encoding='utf-8'))
            access_deferred = 'A4.15' in ((exc.get('lessons') or {}).get(os.path.basename(lesson.rstrip('/\\'))) or {}).get('defer', [])
        except (OSError, ValueError):
            pass
        from concurrent.futures import ThreadPoolExecutor
        with ThreadPoolExecutor(max_workers=4) as ex:
            results = list(ex.map(lambda j: run([py, os.path.join(HERE, j[0]), target] + j[1], timeout=2400), jobs))
        for (script, _, label), (code, out) in zip(jobs, results):
            m = re.search(r'^problems:\s*(\d+)', out, re.M)
            if not m:
                finding('accessibility', 'error', label, 'did not finish: ' + ' '.join(tail(out, 3))[:400])
                continue
            n = 0
            for l in out.splitlines():
                t = l.strip()
                if script == 'type_audit.py' and re.match(r'^(1366|1024|683)\s', t):
                    finding('accessibility', 'error', label, t[:300]); n += 1
                elif script == 'type_audit.py' and t.startswith(('COMFORT', 'ZOOM200')):
                    finding('accessibility', 'warn', 'reading comfort', t[:300])
                elif script == 'spark_audit.py' and l.startswith('   ') and t:
                    if silent_draft and re.search(r'(replay|nudge) check not reached', t):
                        # a draft with no recorded clip yet: Noro has no line to replay and no pointer to nudge
                        finding('accessibility', 'warn', label, '[draft, guide clips missing] ' + t[:300])
                    else:
                        finding('accessibility', 'error', label, t[:300])
                    n += 1
                elif script == 'spark_audit.py' and re.match(r'^\d{3,4}( reduced-motion)?:', t):
                    ok_lines.append(f'{label} {t}')
                elif script == 'gate_audit.py' and t.startswith('GATE '):
                    parts = t.split(' ', 2)
                    finding('accessibility', 'error' if parts[1] == 'error' else 'warn', label, parts[2][:300]); n += parts[1] == 'error'
                elif script == 'a11y_audit.py' and t.startswith(('CONTRAST ', 'TARGET ', 'KEYBOARD ', 'NAME ')):
                    finding('accessibility', 'warn' if access_deferred else 'error', label, ('[deferred A4.15] ' if access_deferred else '') + t[:300])
                    n += 1
                elif script == 'a11y_audit.py' and t.startswith('FOCUS '):
                    finding('accessibility', 'warn', label, t[:300])
                elif script == 'gate_audit.py' and t.startswith('SUMMARY '):
                    ok_lines.append(f'{label} {t[8:]}')
            if int(m.group(1)) and not n:
                finding('accessibility', 'error', label, f'reported {m.group(1)} problems that this check could not read; run scripts/{script} alone')
            if not int(m.group(1)):
                ok_lines.append(f'{label}: 0 problems')
        if tmp:
            shutil.rmtree(tmp, ignore_errors=True)
    else:
        ok_lines.append('browser audits skipped (add --browser)')

    # ---- report
    errors = sum(f['level'] == 'error' for L in layers.values() for f in L)
    warns = sum(f['level'] == 'warn' for L in layers.values() for f in L)
    md = [f'# Lesson check — {name}', '', '| Layer | Errors | Warnings |', '|---|---|---|']
    for k, L in layers.items():
        md.append(f"| {k} | {sum(f['level'] == 'error' for f in L)} | {sum(f['level'] == 'warn' for f in L)} |")
    md += ['', 'Passed: ' + '; '.join(ok_lines), '']
    for k, L in layers.items():
        if not L:
            continue
        md += [f'## {k.capitalize()}', '']
        for f in sorted(L, key=lambda x: (x['level'] != 'error', x['check'])):
            md.append(f"- **{f['level']}** `{f['check']}` {f['msg']}")
        md.append('')
    text = '\n'.join(md)
    if a.out:
        with open(a.out, 'w', encoding='utf-8', newline='\n') as fh:
            fh.write(text + '\n')
    print('\n'.join(md[:4 + len(layers)] + ['', md[5 + len(layers)]]))
    print(f'\n{errors} errors, {warns} warnings' + (f' — full list in {a.out}' if a.out else ' — add --out report.md for the full list'))
    sys.exit(1 if errors else 0)


if __name__ == '__main__':
    main()
