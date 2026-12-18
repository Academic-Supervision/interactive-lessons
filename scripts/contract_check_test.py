"""Proof that the lesson contract rejects what it should (scripts/contract_check.py).

Takes a real lesson's data, breaks it one way at a time, and checks that the expected rule fires — and that the
unbroken lesson passes. Run from the repository root:  python scripts/contract_check_test.py
"""
import copy, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import contract_check as cc  # noqa: E402

LESSON = os.path.join(os.path.dirname(HERE), 'subjects', 'english', 'lessons', 'ew5-u3-grammar')
NAME = os.path.basename(LESSON)


def first(data, t):
    return next(s for s in data['screens'] if s['type'] == t)


def drop_finale(d):
    d['screens'] = [s for s in d['screens'] if s['type'] != 'finale']


CASES = [
    ('unknown screen type', 'C1', lambda d: first(d, 'mcq').update(type='drag_and_dream')),
    ('exception type in a lesson it does not name', 'C2', lambda d: first(d, 'mcq').update(type='bluff_detector')),
    ('mcq without a prompt', 'C3', lambda d: first(d, 'mcq').pop('prompt')),
    ('option without isCorrect', 'C3', lambda d: first(d, 'mcq')['options'][0].pop('isCorrect')),
    ('mcq with one option', 'C3', lambda d: first(d, 'mcq').update(options=first(d, 'mcq')['options'][:1])),
    ('misconception code in the wrong form', 'C3', lambda d: first(d, 'mcq')['options'][1].update(misconception='plural mistake')),
    ('unknown pathType', 'C3', lambda d: first(d, 'mcq').update(pathType='bonus')),
    ('lesson language not en or ar', 'C3', lambda d: d['meta'].update(lang='fr')),
    ('lesson status not draft or ready', 'C3', lambda d: d['meta'].update(status='almost')),
    ('objective without a title', 'C3', lambda d: d['objectives'][0].pop('title_en')),
    ('mastery_recheck that is not dynamicOnly', 'C3', lambda d: first(d, 'mastery_recheck').update(dynamicOnly=False)),
    ('two screens with one id', 'C4', lambda d: d['screens'][2].update(id=d['screens'][1]['id'])),
    ('objective_id that names no objective', 'C5', lambda d: first(d, 'mcq').update(objective_id='EW5.U3.GRAM.O9')),
    ('recheckBank key that names no objective', 'C6', lambda d: d['recheckBank'].update({'EW5.U3.GRAM.O9': {}})),
    ('screenOrder with an unknown screen', 'C7', lambda d: d['screenOrder'].append('scr_missing')),
    ('no finale', 'C8', drop_finale),
    ('screen id without scr_', 'C9', lambda d: first(d, 'mcq').update(id='Q1')),
]


def main():
    schema, exceptions = cc.load_contract()
    base = cc.load_data(LESSON)
    fails = 0
    clean = [f for f in cc.check(base, NAME, schema, exceptions) if f[1] == 'error']
    print(('PASS' if not clean else 'FAIL') + f' unbroken {NAME} has no errors' + (f': {clean[:3]}' if clean else ''))
    fails += bool(clean)
    for label, rule, breaker in CASES:
        d = copy.deepcopy(base)
        breaker(d)
        got = [f for f in cc.check(d, NAME, schema, exceptions) if f[1] == 'error']
        hit = [f for f in got if f[0] == rule]
        ok = bool(hit)
        fails += not ok
        print(f"{'PASS' if ok else 'FAIL'} {rule} {label}" + (f' → {hit[0][3]}' if hit else f' (got {[f[0] for f in got]})'))
    print(f'{len(CASES) + 1 - fails} passed, {fails} failed')
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
