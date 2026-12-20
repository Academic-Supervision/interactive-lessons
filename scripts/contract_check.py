"""Lesson data contract check (ARCHITECTURE §4.20).

Reads a lesson's res/js/lesson-data.js (through node, like instruction_lint.py) and checks its SHAPE against
.agents/skills/lab-module-skill/contract/lesson.schema.json and exceptions.json: required fields, allowed screen
types, ids and references. The words on screen are not checked here (that is instruction_lint.py).

Usage (from the repository root):
  python scripts/contract_check.py subjects/<subject>/lessons/<lesson>           report; exit 1 if any error
  python scripts/contract_check.py subjects/<subject>/lessons/<lesson> --json    machine-readable (used by lesson_check.py)
  python scripts/contract_check.py --all                                         every lesson under subjects/*/lessons

Rule ids:
  C1  screen type is neither a core type nor an approved exception
  C2  exception type used by a lesson the exception does not name
  C3  a field is missing or has the wrong shape (from the schema)
  C4  two screens (or a screen and a booster) share an id
  C5  objective_id names no objective of this lesson
  C6  recheckBank key names no objective of this lesson
  C7  screenOrder names no screen of this lesson
  C8  the lesson has no finale, or no mastery screen
  C9  screen id does not start with scr_ (warning for boosters: they start with boost_ or challenge_)
  C10 a wrong option names no misconception (ERR_… code), so the report cannot say what the learner thinks (A1.3, A9.4)
  C11 a wrong option in practice has no hint of its own (A5.1, A9.6)
  C12 an option in the final check or the second check carries a hint (A5.3, A9.7)
  C13 an objective (not affective) has no item in the final check (A5.3)
  C14 a type in ownTypes has the name of a core type
  C15 a type in ownTypes is not registered in res/js/lesson-player.js (E.registerScreen('<type>', …))
  C16 a type in ownTypes is used by no screen (warning)
  C17 a check item cannot be done as written: a target word or a trap is not among the build tiles
C10–C12 also read a check item (type "check"): each build trap and each listed wrong typed answer names its
misconception; in practice each has a hint (item.hints[code], wrong[].hint); in the final check none has.
A lesson listed in exceptions.json "lessons" may waive named rules ("waive", each with a reason), or defer them
("defer": reported as warnings until the lesson moves to the current contract; also with a reason).
Needs: python 3, node, jsonschema (pip install jsonschema).
"""
import argparse, glob, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
CONTRACT = os.path.join(ROOT, '.agents', 'skills', 'lab-module-skill', 'contract')
sys.path.insert(0, HERE)
from instruction_lint import load_data  # noqa: E402  (one loader for every lesson check)

RULES = {
    'C1': 'Screen type is a core type or an approved exception',
    'C2': 'An exception type is used only by the lessons it names',
    'C3': 'Fields required by the contract are present and well formed',
    'C4': 'Screen ids are unique',
    'C5': 'objective_id names an objective of this lesson',
    'C6': 'recheckBank keys name objectives of this lesson',
    'C7': 'screenOrder names screens of this lesson',
    'C8': 'The lesson has a finale and at least one mastery screen',
    'C9': 'Screen ids start with scr_',
    'C10': 'Every wrong option names its misconception',
    'C11': 'Every wrong option in practice has its own hint',
    'C12': 'No hints in the final check or the second check',
    'C13': 'Every objective is measured in the final check',
    'C14': 'A lesson\'s own type never takes a core type\'s name',
    'C15': 'A lesson\'s own type is registered by its player',
    'C16': 'A lesson\'s own type is used',
    'C17': 'A check item can be done as written',
}

# Where an item counts as the final check or the second check (no hints, A5.3): these screen types, pathType
# "mastery", and every recheckBank item. Everything else with options is practice (core, challenge, remedial).
CHECK_TYPES = {'mastery_recheck', 'mastery_gate', 'finale'}


def options_in(node, path=''):
    """Yield (path, option) for every answer option (a dict with text and isCorrect) anywhere inside node."""
    if isinstance(node, dict):
        if 'isCorrect' in node and 'text' in node:
            yield path, node
        for k, v in node.items():
            if k != 'isCorrect':
                yield from options_in(v, f'{path}.{k}' if path else k)
    elif isinstance(node, list):
        for i, v in enumerate(node):
            yield from options_in(v, f'{path}[{i}]')


def check_item_findings(sid, node, is_check):
    """C10–C12 and C17 for a check item (contract 1.4): build traps and listed wrong typed answers."""
    out = []
    item = node.get('item') if isinstance(node, dict) and node.get('type') == 'check' else None
    if not isinstance(item, dict):
        return out
    hints = item.get('hints') if isinstance(item.get('hints'), dict) else {}
    if item.get('kind') == 'build':
        tiles = [t for t in item.get('tiles') or [] if isinstance(t, str)]
        left = list(tiles)
        for t in item.get('target') or []:
            if t in left:
                left.remove(t)
            else:
                out.append(('C17', 'error', sid, f"{sid} › item.target: {json.dumps(t, ensure_ascii=False)} is not among the tiles (or is needed more times than it appears)"))
        for trap, code in (item.get('traps') or {}).items():
            if trap not in tiles:
                out.append(('C17', 'error', sid, f"{sid} › item.traps: {json.dumps(trap, ensure_ascii=False)} is not a tile"))
            if not code:
                out.append(('C10', 'error', sid, f"{sid} › item.traps.{trap}: no misconception code"))
            elif not is_check and not (isinstance(hints.get(code), str) and hints[code].strip()):
                out.append(('C11', 'error', sid, f"{sid} › item.hints: trap {code} has no hint (add item.hints.{code})"))
        if is_check and hints:
            out.append(('C12', 'error', sid, f"{sid} › item.hints: the final check and the second check give no hints"))
    elif item.get('kind') == 'type':
        for i, wr in enumerate(item.get('wrong') or []):
            if not isinstance(wr, dict):
                continue
            label = json.dumps(wr.get('text'), ensure_ascii=False)[:40]
            if not wr.get('misconception'):
                out.append(('C10', 'error', sid, f"{sid} › item.wrong[{i}]: wrong answer {label} has no misconception code"))
            if is_check and wr.get('hint'):
                out.append(('C12', 'error', sid, f"{sid} › item.wrong[{i}]: {label} has a hint, but the final check gives none"))
            if not is_check and not (isinstance(wr.get('hint'), str) and wr['hint'].strip()):
                out.append(('C11', 'error', sid, f"{sid} › item.wrong[{i}]: wrong answer {label} has no hint aimed at its mistake"))
        if is_check and (item.get('hint') or hints):
            out.append(('C12', 'error', sid, f"{sid} › item: the final check and the second check give no hints"))
    return out


def option_findings(data, screens, boosters):
    """C10–C13: what every option and every objective must carry (contract 1.2)."""
    out = []
    items = [(s.get('id', '?'), s, s.get('pathType') == 'mastery' or s.get('type') in CHECK_TYPES) for s in screens]
    items += [(k, b, b.get('type') in CHECK_TYPES) for k, b in boosters.items() if isinstance(b, dict)]
    rb = data.get('recheckBank') if isinstance(data.get('recheckBank'), dict) else {}
    items += [(f'recheckBank.{k}', v, True) for k, v in rb.items()]
    for sid, node, is_check in items:
        for path, o in options_in(node):
            here = f"{sid} › {path}" if path else sid
            label = json.dumps(o.get('text'), ensure_ascii=False)[:40]
            if o.get('isCorrect') is False and not o.get('misconception'):
                out.append(('C10', 'error', sid, f"{here}: wrong option {label} has no misconception code "
                                                f"(e.g. \"misconception\": \"ERR_MISSING_BE_VERB\"); take it from the plan's ladder table"))
            if is_check and o.get('hint'):
                out.append(('C12', 'error', sid, f"{here}: option {label} has a hint, but the final check and the second check give none"))
            if not is_check and o.get('isCorrect') is False and not (isinstance(o.get('hint'), str) and o['hint'].strip()):
                out.append(('C11', 'error', sid, f"{here}: wrong option {label} has no hint aimed at its mistake"))
        out += check_item_findings(sid, node, is_check)
    measured = {s.get('objective_id') for s in screens
                if s.get('pathType') == 'mastery' and s.get('type') not in ('finale', 'mastery_gate')}
    for o in data.get('objectives') or []:
        if isinstance(o, dict) and o.get('type') != 'affective' and o.get('id') not in measured:
            out.append(('C13', 'error', 'lesson', f"objective {o.get('code', '?')} ({o.get('id')}) has no item in the final check "
                                                  f"(a screen with pathType \"mastery\" and this objective_id)"))
    return out


def load_contract():
    schema = json.load(open(os.path.join(CONTRACT, 'lesson.schema.json'), encoding='utf-8'))
    exceptions = json.load(open(os.path.join(CONTRACT, 'exceptions.json'), encoding='utf-8'))
    return schema, exceptions


def where(data, path):
    """Turn a schema error path into words a person can find: 'scr_x (mcq) › options[2].isCorrect'."""
    parts = list(path)
    if len(parts) >= 2 and parts[0] in ('screens', 'adaptiveBoosters'):
        coll = data.get(parts[0])
        scr = coll[parts[1]] if isinstance(coll, (list, dict)) else None
        head = f"{scr.get('id', parts[1])} ({scr.get('type', '?')})" if isinstance(scr, dict) else str(parts[1])
        rest = parts[2:]
    else:
        head, rest = 'lesson', parts
    tail = ''
    for p in rest:
        tail += f'[{p}]' if isinstance(p, int) else (f'.{p}' if tail else str(p))
    return head + (f' › {tail}' if tail else ''), head


def schema_findings(data, schema):
    try:
        from jsonschema import Draft202012Validator
    except ImportError:
        return [('C3', 'error', 'lesson', 'jsonschema is not installed: pip install jsonschema')]
    out, seen = [], set()
    for e in sorted(Draft202012Validator(schema).iter_errors(data), key=lambda e: list(map(str, e.absolute_path))):
        errs = [e]
        if e.validator == 'allOf' and e.context:
            errs = [c for c in e.context if c.validator not in ('if',)] or [e]
        for x in errs:
            loc, _ = where(data, x.absolute_path)
            if x.validator == 'required':
                missing = [k for k in x.validator_value if isinstance(x.instance, dict) and k not in x.instance]
                msg = f"{loc}: missing {', '.join(missing)}"
            elif x.validator in ('enum', 'const'):
                allowed = x.validator_value if x.validator == 'enum' else [x.validator_value]
                msg = f"{loc}: {json.dumps(x.instance, ensure_ascii=False)[:60]} is not allowed; use {' or '.join(json.dumps(v, ensure_ascii=False) for v in allowed)}"
            elif x.validator == 'pattern':
                msg = f"{loc}: {json.dumps(x.instance, ensure_ascii=False)[:60]} does not match the pattern {x.validator_value}"
            elif x.validator == 'minItems':
                msg = f"{loc}: needs at least {x.validator_value} items"
            elif x.validator in ('anyOf', 'oneOf') and all(c.validator == 'required' for c in x.context or []) and x.context:
                msg = f"{loc}: needs " + ' or '.join(', '.join(c.validator_value) for c in x.context)
            else:
                msg = f"{loc}: {x.message[:160]}"
            if msg not in seen:
                seen.add(msg)
                out.append(('C3', 'error', loc.split(' › ')[0], msg))
    return out


def own_type_findings(data, core, screens, boosters, player):
    """C14–C16: screen types a lesson declares as its own (contract 1.3, decision 2026-12-20)."""
    out, own = [], data.get('ownTypes') if isinstance(data.get('ownTypes'), dict) else {}
    used = {s.get('type') for s in screens} | {b.get('type') for b in boosters.values() if isinstance(b, dict)}
    for t in own:
        if t in core:
            out.append(('C14', 'error', 'ownTypes', f"ownTypes.{t}: '{t}' is a core type; use it as it is, or give your own type another name"))
        elif player is not None and not re.search(r"registerScreen\(\s*['\"]" + re.escape(t) + r"['\"]", player):
            out.append(('C15', 'error', 'ownTypes', f"ownTypes.{t}: res/js/lesson-player.js does not register it (E.registerScreen('{t}', {{ render, isReady }}))"))
        if t not in used:
            out.append(('C16', 'warn', 'ownTypes', f"ownTypes.{t}: no screen uses this type; remove it or use it"))
    return out


def check(data, lesson, schema=None, exceptions=None, player=None):
    """Return [(rule, level, screen, message)] for one lesson's data. `lesson` is the lesson folder name; `player` is the
    text of its res/js/lesson-player.js (None: C15 is not checked)."""
    if schema is None or exceptions is None:
        schema, exceptions = load_contract()
    core = set(schema.get('x-core-types', {}))
    special = exceptions.get('types', {})
    own = set(data.get('ownTypes') or {}) if isinstance(data, dict) and isinstance(data.get('ownTypes'), dict) else set()
    entry = exceptions.get('lessons', {}).get(lesson) or {}
    waived, deferred = set(entry.get('waive', [])), set(entry.get('defer', []))
    out = schema_findings(data, schema) if isinstance(data, dict) else [('C3', 'error', 'lesson', 'LESSON_DATA is not an object')]
    if not isinstance(data, dict):
        return out
    screens = [s for s in data.get('screens') or [] if isinstance(s, dict)]
    boosters = data.get('adaptiveBoosters') if isinstance(data.get('adaptiveBoosters'), dict) else {}
    objectives = {o.get('id') for o in data.get('objectives') or [] if isinstance(o, dict)}

    # C1 / C2 — screen types
    for kind, items in (('screen', screens), ('booster', [b for b in boosters.values() if isinstance(b, dict)])):
        for s in items:
            t, sid = s.get('type'), s.get('id', '?')
            if not t or t in core or t in own:
                continue
            if t not in special:
                out.append(('C1', 'error', sid, f"{sid}: type '{t}' is not a contract type. Use one of: {', '.join(sorted(core))}; "
                                                f"or declare it in ownTypes with a reason and the date the plan that proposed it was approved"))
            elif lesson not in special[t].get('lessons', []):
                out.append(('C2', 'error', sid, f"{sid}: type '{t}' is approved only for {', '.join(special[t].get('lessons', []))}; "
                                                f"use a contract type, or ask to add this lesson to its entry in contract/exceptions.json"))
    # C4 — unique ids
    seen = {}
    for s in screens + [b for b in boosters.values() if isinstance(b, dict)]:
        sid = s.get('id')
        if sid in seen:
            out.append(('C4', 'error', sid, f'{sid}: the id is used twice'))
        seen[sid] = True
    for key, b in boosters.items():
        if isinstance(b, dict) and b.get('id') and b['id'] != key:
            out.append(('C4', 'error', key, f"adaptiveBoosters.{key}: its id is '{b['id']}'; the key and the id must match"))
    # C5 — objective references
    for s in screens + [b for b in boosters.values() if isinstance(b, dict)]:
        o = s.get('objective_id')
        if o is not None and o not in objectives:
            out.append(('C5', 'error', s.get('id', '?'), f"{s.get('id', '?')}: objective_id '{o}' is not in objectives[] ({', '.join(sorted(objectives))})"))
    # C6 — recheckBank keys
    for k in (data.get('recheckBank') or {}) if isinstance(data.get('recheckBank'), dict) else []:
        if k not in objectives:
            out.append(('C6', 'error', 'recheckBank', f"recheckBank.{k}: no objective has this id"))
    # C7 — screenOrder
    ids = {s.get('id') for s in screens}
    for sid in data.get('screenOrder') or []:
        if sid not in ids:
            out.append(('C7', 'error', 'screenOrder', f"screenOrder: '{sid}' is not a screen id"))
    # C8 — finale and mastery
    if not any(s.get('type') == 'finale' for s in screens):
        out.append(('C8', 'error', 'lesson', "no finale screen (type 'finale'); the finale sends the LMS report"))
    if not any(s.get('pathType') == 'mastery' and s.get('type') != 'finale' for s in screens):
        out.append(('C8', 'error', 'lesson', 'no mastery screen (pathType "mastery"); every lesson ends with a final check'))
    # C9 — id style
    for s in screens:
        sid = str(s.get('id', ''))
        if sid and not sid.startswith('scr_'):
            out.append(('C9', 'error', sid, f"{sid}: screen ids start with scr_ (e.g. scr_{sid.lower()})"))
    for key in boosters:
        if not str(key).startswith(('boost_', 'challenge_')):
            out.append(('C9', 'warn', key, f"adaptiveBoosters.{key}: booster ids start with boost_ or challenge_"))
    # C10–C13 — options and objectives; C14–C16 — the lesson's own types
    out += option_findings(data, screens, boosters)
    out += own_type_findings(data, core, screens, boosters, player)
    out = [f for f in out if f[0] not in waived]
    return [(r, 'warn', s, m + ' [deferred until the lesson moves to this contract]') if r in deferred and lv == 'error'
            else (r, lv, s, m) for r, lv, s, m in out]


def lesson_dirs(all_lessons, lesson):
    if all_lessons:
        return sorted(os.path.dirname(os.path.dirname(os.path.dirname(p)))
                      for p in glob.glob(os.path.join(ROOT, 'subjects', '*', 'lessons', '*', 'res', 'js', 'lesson-data.js')))
    return [os.path.abspath(lesson)]


def main():
    ap = argparse.ArgumentParser(description=RULES['C3'])
    ap.add_argument('lesson', nargs='?')
    ap.add_argument('--all', action='store_true', help='every lesson under subjects/*/lessons')
    ap.add_argument('--json', action='store_true')
    a = ap.parse_args()
    if not a.lesson and not a.all:
        ap.error('give a lesson folder or --all')
    schema, exceptions = load_contract()
    total_err, report = 0, {}
    for d in lesson_dirs(a.all, a.lesson):
        name = os.path.basename(d)
        pf = os.path.join(d, 'res', 'js', 'lesson-player.js')
        player = open(pf, encoding='utf-8', errors='replace').read() if os.path.isfile(pf) else ''
        findings = check(load_data(d), name, schema, exceptions, player)
        report[name] = [{'rule': r, 'level': lv, 'screen': s, 'msg': m} for r, lv, s, m in findings]
        total_err += sum(lv == 'error' for _, lv, _, _ in findings)
    if a.json:
        if len(report) == 1:
            name = next(iter(report))
            print(json.dumps({'lesson': name, 'contract': schema.get('version'), 'findings': report[name]}, ensure_ascii=False))
        else:
            print(json.dumps({'contract': schema.get('version'), 'lessons': report}, ensure_ascii=False))
    else:
        for name, fs in report.items():
            errs = sum(f['level'] == 'error' for f in fs)
            print(f"{name}: {errs} errors, {len(fs) - errs} warnings (contract v{schema.get('version')})")
            for f in fs:
                print(f"  {f['level']:5} {f['rule']}  {f['msg']}")
    sys.exit(1 if total_err else 0)


if __name__ == '__main__':
    main()
