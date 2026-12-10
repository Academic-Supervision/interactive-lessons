"""Media check (ARCHITECTURE §4.6, §4.16). Fast, no browser. For one lesson it reports:
  error  a clip the lesson asks for (data audio fields, STUDIO_AUDIO_IDS) has no file in res/audio
  error  a clip has no entry in res/js/audio-timings.js (run scripts/audio_timings.py)
  error  a clip's timing no longer matches its recording (length differs by more than 0.25 s: the clip was
         re-generated after the timings were made)
  warn   a clip in res/audio that nothing in the lesson mentions (dead weight in the package)
  warn   the package (res/) is over the size budget
  warn   the lesson reaches an outside host (allowed since 2026-12-09, but each needs a fallback)

Usage: python scripts/media_check.py subjects/<subject>/lessons/<lesson> [--json]
Needs ffprobe (part of ffmpeg) for the timing check; without it that check is skipped with a warning.
"""
import json
import os
import re
import shutil
import subprocess
import sys

PACKAGE_BUDGET_MB = 60.0          # ARCHITECTURE §4.16
TIMING_TOLERANCE_S = 0.25
IGNORED_HOSTS = {'www.w3.org', 'w3.org'}
AUDIO_KEY = re.compile(r'(^audio$|Audio$|^clip$|^audioId$)')


def load_data(lesson):
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from instruction_lint import load_data as _load  # noqa: E402
    return _load(lesson)


def walk(obj):
    if isinstance(obj, dict):
        for k, v in obj.items():
            if isinstance(v, str) and AUDIO_KEY.search(k) and re.fullmatch(r'[a-z][a-z0-9_]+', v):
                yield v
            else:
                yield from walk(v)
    elif isinstance(obj, list):
        for v in obj:
            yield from walk(v)


def duration(path):
    try:
        out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                             capture_output=True, text=True, timeout=30)
        return float(out.stdout.strip())
    except Exception:
        return None


def check(lesson):
    res = os.path.join(lesson, 'res')
    js = os.path.join(res, 'js')
    out = []

    def add(level, msg):
        out.append({'level': level, 'msg': msg})

    audio_dir = os.path.join(res, 'audio')
    clips = {f[:-4] for f in os.listdir(audio_dir) if f.endswith('.mp3')} if os.path.isdir(audio_dir) else set()
    code = ''
    for root, _, files in os.walk(res):
        for f in files:
            if f.endswith(('.js', '.html')) and 'vendor' not in root and f != 'audio-timings.js':
                code += open(os.path.join(root, f), encoding='utf-8', errors='replace').read()

    wanted = set(walk(load_data(lesson)))
    m = re.search(r'STUDIO_AUDIO_IDS\s*=\s*new Set\(\[(.*?)\]\)', code, re.S)
    if m:
        wanted |= set(re.findall(r"'([a-z][a-z0-9_]+)'", m.group(1)))
    for c in sorted(wanted - clips):
        add('error', f'clip "{c}" is used by the lesson but res/audio/{c}.mp3 does not exist')

    env = {}
    tpath = os.path.join(js, 'audio-timings.js')
    if os.path.isfile(tpath):
        t = open(tpath, encoding='utf-8').read()
        mm = re.search(r'AUDIO_ENV\s*=\s*(\{.*?\});', t, re.S)
        hop = re.search(r'AUDIO_ENV_HOP\s*=\s*([0-9.]+)', t)
        hop = float(hop.group(1)) if hop else 0.02
        if mm:
            env = json.loads(mm.group(1))
    if clips and not os.path.isfile(tpath):
        add('error', 'res/js/audio-timings.js is missing; run python scripts/audio_timings.py ' + res)
    # a word-bank sprite (res/js/wordbank.js → AJYAL_WORDBANK.src) carries its own word offsets, not an envelope
    sprites = set(re.findall(r'audio/([a-z][a-z0-9_]+)\.mp3', open(os.path.join(js, 'wordbank.js'), encoding='utf-8').read())) \
        if os.path.isfile(os.path.join(js, 'wordbank.js')) else set()
    sprites |= {c for c in clips if c.endswith('_wordbank')}
    missing_t = sorted(clips - set(env) - sprites)
    if missing_t:
        add('error', f'{len(missing_t)} clips have no timing entry ({", ".join(missing_t[:6])}{"…" if len(missing_t) > 6 else ""}); '
                     f'run python scripts/audio_timings.py {res} --clips <ids>')
    if env and shutil.which('ffprobe'):
        stale = []
        for c in sorted(clips & set(env)):
            d = duration(os.path.join(audio_dir, c + '.mp3'))
            if d is not None and abs(d - len(env[c]) * hop) > TIMING_TOLERANCE_S:
                stale.append(f'{c} ({len(env[c]) * hop:.1f} s vs {d:.1f} s)')
        if stale:
            add('error', f'{len(stale)} clips changed after their timings were made: {", ".join(stale[:5])}{"…" if len(stale) > 5 else ""}')
    elif env:
        add('warn', 'ffprobe not found, so timings were not compared with the recordings')

    data_text = open(os.path.join(js, 'lesson-data.js'), encoding='utf-8', errors='replace').read() if os.path.isfile(os.path.join(js, 'lesson-data.js')) else ''
    unused = sorted(c for c in clips if c not in code and c not in data_text)
    if unused:
        add('warn', f'{len(unused)} clips are never used ({", ".join(unused[:6])}{"…" if len(unused) > 6 else ""}); remove them from res/audio')

    size = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(res) for f in fs) / 1e6
    if size > PACKAGE_BUDGET_MB:
        add('warn', f'package is {size:.1f} MB, over the {PACKAGE_BUDGET_MB:.0f} MB budget')
    live = re.sub(r'/\*.*?\*/', '', code, flags=re.S)            # block comments
    live = re.sub(r'(?<![:\'"\\])//[^\n]*', '', live)            # line comments (not the // inside a URL)
    hosts = sorted({h for h in re.findall(r'https?://([a-zA-Z0-9.\-]+)', live) if h not in IGNORED_HOSTS})
    for h in hosts:
        add('warn', f'reaches the outside host {h} (allowed; make sure the screen still works without it)')
    return out, size, len(clips)


def main():
    lesson = sys.argv[1]
    out, size, n = check(lesson)
    if '--json' in sys.argv:
        print(json.dumps({'findings': out, 'size_mb': round(size, 1), 'clips': n}))
        return
    for f in out:
        print(f"MEDIA {f['level']} {f['msg']}")
    print(f'media: {n} clips, package {size:.1f} MB')
    print('problems:', sum(f['level'] == 'error' for f in out))
    sys.exit(1 if any(f['level'] == 'error' for f in out) else 0)


if __name__ == '__main__':
    main()
