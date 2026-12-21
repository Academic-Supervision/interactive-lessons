"""Frame tokens (ARCHITECTURE §4.19, PEDAGOGY G.1). A lesson's own styles take colour and type from the Lesson Frame.

The shared stylesheets (lesson-frame.css, the subject's lesson-theme.css, lesson-engine.css, …) name every colour,
type size and type face once, as tokens (--lf-*). A lesson's own CSS uses those names, so every lesson keeps one
look and a change to the frame reaches every screen. A colour or face the frame does not have (a sentence-role
colour, say) is named once as the lesson's own custom property (--rp-obj: #2f6fd6;) and used through var().

Checked: every res/css/*.css that sync_shared.py does not copy in (lesson.css, frame-bridge.css, …) and the
<style> blocks of res/index.html.

Rules (each finding names the file, the line, the selector and the value):
  K1 error  a colour written as a value (#hex, rgb(), hsl(), a colour name) outside a custom-property definition;
            when it matches a frame token, the token is named
  K2 error  a font-size written in px, rem or pt instead of a type token (var(--lf-fs-…), or em / % of one)
  K3 error  a font-family written out instead of var(--lf-font) (or inherit); a font shorthand with a size counts as K2
  K4 error  the lesson redefines a frame token (--lf-…): the subject colour lives in subjects/<subject>/theme/
Allowed everywhere: transparent, currentColor, inherit, initial, unset, none; any value inside var(…).

Usage: python scripts/token_check.py <lesson folder>   Output: one line per finding, then "problems: N".
"""
import glob
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..'))
sys.path.insert(0, HERE)
from sync_shared import SHARED  # noqa: E402

FRAME = os.path.join(ROOT, '.agents', 'skills', 'lab-module-skill', 'assets', 'lesson-frame', 'lesson-frame.css')
NAMED = set('''black white red green blue yellow orange purple pink brown gray grey navy teal aqua cyan magenta
maroon olive lime silver gold fuchsia indigo violet crimson coral salmon tomato orchid khaki beige ivory lavender
plum tan wheat azure chocolate firebrick darkblue darkred darkgreen darkgray darkgrey lightblue lightgreen lightgray
lightgrey dimgray dimgrey slategray slategrey steelblue royalblue skyblue tan seagreen forestgreen goldenrod'''.split())
HEX = re.compile(r'#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b')
FUNC = re.compile(r'\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\([^)]*\)')
COLOUR_PROPS = re.compile(r'^(?:color|background(?:-color|-image)?|border(?:-[a-z]+)*|outline(?:-color)?|'
                          r'box-shadow|text-shadow|fill|stroke|caret-color|accent-color|text-decoration(?:-color)?|'
                          r'column-rule(?:-color)?|filter|stop-color|scrollbar-color)$')


def strip_var(value):
    """The value with every var(…) (and its fallback) removed, nested brackets included."""
    out, i = [], 0
    while i < len(value):
        if value.startswith('var(', i):
            depth, j = 0, i + 3
            while j < len(value):
                depth += value[j] == '('
                depth -= value[j] == ')'
                if depth == 0:
                    break
                j += 1
            out.append(' ')
            i = j + 1
        else:
            out.append(value[i])
            i += 1
    return ''.join(out)


def frame_tokens():
    """{'#1f4fbf': '--lf-primary', …}: the frame's colour tokens by their 6-digit hex value."""
    toks = {}
    try:
        css = open(FRAME, encoding='utf-8').read()
    except OSError:
        return toks
    for name, val in re.findall(r'(--lf-[\w-]+)\s*:\s*(#[0-9a-fA-F]{3,6})\s*;', css):
        old = toks.get(hex6(val))
        if old is None or ('primary' in old and 'primary' not in name):   # white is the surface, not 'on primary'
            toks[hex6(val)] = name
    return toks


def hex6(h):
    h = h.lower().lstrip('#')
    if len(h) in (3, 4):
        h = ''.join(c * 2 for c in h[:3])
    return '#' + h[:6]


def declarations(css):
    """(line, selector, property, value) for every declaration; comments removed, line numbers kept."""
    css = re.sub(r'/\*.*?\*/', lambda m: re.sub(r'[^\n]', ' ', m.group(0)), css, flags=re.S)
    stack, buf, start = [], '', 1
    line = 1
    for ch in css:
        if ch == '{':
            stack.append(re.sub(r'\s+', ' ', buf).strip())
            buf, start = '', line
        elif ch in ';}':
            decl = buf.strip()
            if ':' in decl and stack and not stack[-1].startswith('@'):
                prop, val = decl.split(':', 1)
                yield start + buf[:len(buf) - len(buf.lstrip())].count('\n'), stack[-1], prop.strip().lower(), val.strip()
            elif ':' in decl and stack and stack[-1].startswith(('@font-face', '@page')):
                pass
            buf, start = '', line
            if ch == '}' and stack:
                stack.pop()
        else:
            buf += ch
        if ch == '\n':
            line += 1


def check_css(css, label, toks, out):
    for line, sel, prop, val in declarations(css):
        where = f'{label}:{line} {sel[:60]}'
        if sel.startswith('@font-face') or '@font-face' in sel:
            continue
        if prop.startswith('--'):
            if prop.startswith('--lf-'):
                out.append(('K4', f'{where} redefines the frame token {prop}: change it in the frame or the subject theme, not in the lesson'))
            continue
        bare = strip_var(val)
        low = bare.lower()
        if prop == 'font-size':
            if re.search(r'\d(?:\.\d+)?(?:px|rem|pt)\b', low) or re.search(r'\b(?:xx?-small|small|medium|large|xx?-large|smaller|larger)\b', low):
                out.append(('K2', f'{where} font-size: {val} → a type token, var(--lf-fs-display|title|focus|body|label|meta)'))
            continue
        if prop == 'font':
            if re.search(r'\d(?:\.\d+)?(?:px|rem|pt)\b', low):
                out.append(('K2', f'{where} font: {val} → a type token, var(--lf-fs-…), and var(--lf-font)'))
            continue
        if prop == 'font-family':
            if low.strip() not in ('', 'inherit', 'initial', 'unset') and re.search(r'[a-z"\']', low):
                out.append(('K3', f'{where} font-family: {val} → var(--lf-font)'))
            continue
        if not COLOUR_PROPS.match(prop):
            continue
        found = HEX.findall(bare) + FUNC.findall(bare)
        found += [w for w in re.findall(r'(?<![\w#.-])([a-z]+)(?![\w(-])', low) if w in NAMED]
        for c in found:
            tip = ''
            if c.startswith('#') and hex6(c) in toks:
                tip = f' (that is var({toks[hex6(c)]}))'
            out.append(('K1', f'{where} {prop}: {c}{tip} → a frame token, or name it once as the lesson\'s own --property'))


def main():
    if len(sys.argv) != 2:
        print(__doc__)
        return 2
    lesson = sys.argv[1].rstrip('/\\')
    res = os.path.join(lesson, 'res')
    shared = {os.path.normpath(s[1]) for s in SHARED if s[1].endswith('.css')}
    toks = frame_tokens()
    out, files = [], 0
    for f in sorted(glob.glob(os.path.join(res, 'css', '*.css'))):
        rel = os.path.relpath(f, res)
        if os.path.normpath(rel) in shared:
            continue
        files += 1
        check_css(open(f, encoding='utf-8', errors='replace').read(), rel, toks, out)
    idx = os.path.join(res, 'index.html')
    if os.path.isfile(idx):
        html = open(idx, encoding='utf-8', errors='replace').read()
        for m in re.finditer(r'<style[^>]*>(.*?)</style>', html, re.S | re.I):
            files += 1
            first = html[:m.start(1)].count('\n')
            check_css('\n' * first + m.group(1), 'index.html', toks, out)
    for rule, msg in out:
        print(f'ERROR {rule} {msg}')
    counts = {r: sum(1 for x in out if x[0] == r) for r in ('K1', 'K2', 'K3', 'K4')}
    print(f'checked {files} lesson stylesheet(s): ' + ', '.join(f'{k} {v}' for k, v in counts.items()))
    print(f'problems: {len(out)}')
    return 1 if out else 0


if __name__ == '__main__':
    sys.exit(main())
