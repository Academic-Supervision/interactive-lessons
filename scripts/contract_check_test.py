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

# Contract 1.2 rules, on the starter data that scripts/new_lesson.py writes for a new lesson (ew5-u3-grammar defers
# them until it moves to the toolbox, so they are proved on a lesson that is not in exceptions.json).
import new_lesson  # noqa: E402
import argparse  # noqa: E402
STARTER = new_lesson.starter_data(argparse.Namespace(lang='en', code='ZZ.TEST.L1', code_base='ZZ.TEST', title='Test',
                                                     course='Test', unit='', branch=''))
PRACTICE = {'id': 'scr_p1', 'type': 'mcq', 'stage_id': 'stage_4_practice', 'pathType': 'core', 'objective_id': 'ZZ.TEST.O1',
            'badge': 'Practice', 'cue': 'Choose.', 'prompt': 'Q', 'options': [
                {'text': 'a', 'isCorrect': True}, {'text': 'b', 'isCorrect': False, 'misconception': 'ERR_B', 'hint': 'Look again.'}]}


PLAYER = {'text': ''}


def with_own(d, registered=True):
    """Declare and use a lesson-own type 'story_map'; the fake player registers it unless registered is False."""
    d['ownTypes'] = {'story_map': {'reason': 'A map the learner fills as the story moves.', 'approved': '2026-12-20'}}
    s = copy.deepcopy(PRACTICE)
    s.update(id='scr_map', type='story_map')
    d['screens'].insert(0, s)
    PLAYER['text'] = "E.registerScreen('story_map', { render() {}, isReady() { return true; } });" if registered else ''
    return s


def with_practice(d):
    d['screens'].insert(0, copy.deepcopy(PRACTICE))
    return d['screens'][0]


BUILD = {'id': 'scr_build_1', 'type': 'check', 'stage_id': 'stage_4_practice', 'pathType': 'core', 'objective_id': 'ZZ.TEST.O1',
         'badge': 'Practice', 'cue': 'Build the sentence.', 'guideIntro': 'Build the sentence.',
         'item': {'kind': 'build', 'tiles': ['is', 'The bridge', 'are', 'old.'], 'target': ['The bridge', 'is', 'old.'],
                  'traps': {'are': 'ERR_PLURAL_VERB'}, 'hints': {'ERR_PLURAL_VERB': 'One bridge: is it one thing or many?'},
                  'full': 'The bridge is old.'}}
TYPED = {'id': 'scr_type_1', 'type': 'check', 'stage_id': 'stage_4_practice', 'pathType': 'core', 'objective_id': 'ZZ.TEST.O1',
         'badge': 'Practice', 'cue': 'Type the missing word.', 'guideIntro': 'Type the missing word.',
         'item': {'kind': 'type', 'before': 'The bridge', 'after': 'old.', 'answer': 'is',
                  'wrong': [{'text': 'are', 'misconception': 'ERR_PLURAL_VERB', 'hint': 'One bridge: is it one thing or many?'}],
                  'full': 'The bridge is old.'}}


def with_check(d, which, mastery=False):
    scr = copy.deepcopy(BUILD if which == 'build' else TYPED)
    if mastery:
        scr.update(pathType='mastery', stage_id='stage_7_mastery', isMastery=True)
        scr['item'].pop('hints', None)
        for wr in scr['item'].get('wrong', []):
            wr.pop('hint', None)
    d['screens'].insert(0, scr)
    return scr['item']


NEW_CASES = [
    ('wrong option without a misconception', 'C10', lambda d: first(d, 'mcq')['options'][1].pop('misconception')),
    ('wrong option in the second check without a misconception', 'C10',
     lambda d: first(d, 'mastery_recheck')['options'][2].pop('misconception')),
    ('practice wrong option without a hint', 'C11', lambda d: with_practice(d)['options'][1].pop('hint')),
    ('practice wrong option with an empty hint', 'C11', lambda d: with_practice(d)['options'][1].update(hint=' ')),
    ('final-check option with a hint', 'C12', lambda d: first(d, 'mcq')['options'][1].update(hint='Look again.')),
    ('second-check option with a hint', 'C12', lambda d: first(d, 'mastery_recheck')['options'][1].update(hint='Look again.')),
    ('own type with a core type\'s name', 'C14', lambda d: d.update(ownTypes={'mcq': {'reason': 'A reason long enough.', 'approved': '2026-12-20'}})),
    ('own type without a reason', 'C3', lambda d: (with_own(d), d['ownTypes']['story_map'].pop('reason'))),
    ('own type with a malformed approval date', 'C3', lambda d: (with_own(d), d['ownTypes']['story_map'].update(approved='soon'))),
    ('own type the player does not register', 'C15', lambda d: with_own(d, registered=False)),
    ('screen type neither core, exception nor declared', 'C1', lambda d: d['screens'][0].update(type='story_map')),
    ('practice build trap without a hint', 'C11', lambda d: with_check(d, 'build')['hints'].clear()),
    ('practice typed wrong answer without a hint', 'C11', lambda d: with_check(d, 'type')['wrong'][0].pop('hint')),
    ('typed wrong answer without a misconception', 'C10', lambda d: with_check(d, 'type')['wrong'][0].pop('misconception')),
    ('final-check build item with hints', 'C12', lambda d: with_check(d, 'build', True).update(hints={'ERR_PLURAL_VERB': 'Look again.'})),
    ('final-check typed answer with a hint', 'C12', lambda d: with_check(d, 'type', True)['wrong'][0].update(hint='Look again.')),
    ('build target word missing from the tiles', 'C17', lambda d: with_check(d, 'build')['target'].append('today')),
    ('build trap that is not a tile', 'C17', lambda d: with_check(d, 'build')['traps'].update(were='ERR_PAST')),
    ('build item without tiles', 'C3', lambda d: with_check(d, 'build').pop('tiles')),
    ('typed item without an answer', 'C3', lambda d: with_check(d, 'type').pop('answer')),
    ('check item of an unknown kind', 'C3', lambda d: with_check(d, 'type').update(kind='drag')),
    ('objective with no final-check item', 'C13', lambda d: d['objectives'].append(
        {'id': 'ZZ.TEST.O2', 'code': 'O2', 'type': 'skill', 'title_en': 'Second objective'})),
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
    clean = [f for f in cc.check(STARTER, 'zz-starter', schema, exceptions) if f[1] == 'error']
    print(('PASS' if not clean else 'FAIL') + ' the new-lesson starter has no errors' + (f': {clean[:3]}' if clean else ''))
    fails += bool(clean)
    with_p = copy.deepcopy(STARTER)
    with_practice(with_p)
    clean = [f for f in cc.check(with_p, 'zz-starter', schema, exceptions) if f[1] == 'error']
    print(('PASS' if not clean else 'FAIL') + ' the starter with a well-formed practice item has no errors' + (f': {clean[:3]}' if clean else ''))
    fails += bool(clean)
    with_o = copy.deepcopy(STARTER)
    with_own(with_o)
    clean = [f for f in cc.check(with_o, 'zz-starter', schema, exceptions, PLAYER['text']) if f[1] == 'error']
    print(('PASS' if not clean else 'FAIL') + ' the starter with a declared, registered own type has no errors' + (f': {clean[:3]}' if clean else ''))
    fails += bool(clean)
    for which in ('build', 'type'):
        for mastery in (False, True):
            d = copy.deepcopy(STARTER)
            with_check(d, which, mastery)
            clean = [f for f in cc.check(d, 'zz-starter', schema, exceptions) if f[1] == 'error']
            print(('PASS' if not clean else 'FAIL') + f" the starter with a well-formed {'final-check' if mastery else 'practice'} {which} item has no errors" + (f': {clean[:3]}' if clean else ''))
            fails += bool(clean)
    for label, rule, breaker in NEW_CASES:
        d = copy.deepcopy(STARTER)
        PLAYER['text'] = ''
        breaker(d)
        got = [f for f in cc.check(d, 'zz-starter', schema, exceptions, PLAYER['text']) if f[1] == 'error']
        hit = [f for f in got if f[0] == rule]
        fails += not hit
        print(f"{'PASS' if hit else 'FAIL'} {rule} {label}" + (f' → {hit[0][3]}' if hit else f' (got {[f[0] for f in got]})'))
    d = cc.load_data(LESSON)
    deferred = [f for f in cc.check(d, NAME, schema, exceptions) if f[0] == 'C10']
    ok = bool(deferred) and all(f[1] == 'warn' for f in deferred)
    fails += not ok
    print(f"{'PASS' if ok else 'FAIL'} defer: {NAME}'s C10 findings are warnings ({len(deferred)})")
    total = len(CASES) + len(NEW_CASES) + 9
    print(f'{total - fails} passed, {fails} failed')
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
