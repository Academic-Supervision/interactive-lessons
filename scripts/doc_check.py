"""Documentation check: the instructions every model reads stay true to the repository.

1. Rules and guards. Every rule id in PEDAGOGY.md (`A9.4`, `B2.3`, `G.8`, ...) has a row in
   .agents/skills/lesson-authoring/references/guards.md with at least one guard, every row names a rule that
   exists, and every guard names something real: a script in scripts/, a shared tool folder, a rubric item R1-R10,
   `contract`, `plan` or `approval`.
2. Paths. Every repository path the entry docs, the rules and the two project skills write in backticks
   (`.agents/...`, `scripts/...`, `subjects/...`, `res/...`, root files) exists. Placeholders such as
   `subjects/<subject>/...` are skipped.
3. Rubric. references/rubric.md describes each item R1-R10 once (a "## R<n>" section with levels 4, 3, 2 and 1),
   and the REVIEW.md template scores the same ten items.

Usage (from the repository root):
  python scripts/doc_check.py          report; exit 1 if anything is wrong
"""
import glob, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PEDAGOGY = 'PEDAGOGY.md'
GUARDS = '.agents/skills/lesson-authoring/references/guards.md'
DOCS = ['AGENTS.md', 'CLAUDE.md', 'GEMINI.md', 'README.md', 'ARCHITECTURE.md', 'PEDAGOGY.md', 'subjects/README.md',
        'subjects/*/README.md', '.agents/rules/*.md', '.agents/skills/lesson-authoring/**/*.md',
        '.agents/skills/lab-module-skill/*.md', '.agents/skills/lab-module-skill/contract/README.md']
RULE_ID = re.compile(r'`((?:A|B)\d+\.(?:\d+|T)|G\.\d+)`')
TOOL_DIRS = ['.agents/skills/lab-module-skill/assets', 'subjects/*/components']
SKIP = re.compile(r'[<>*…{}$|\s]|\.\.\.')
ROOTS = ('.agents/', 'scripts/', 'subjects/', 'design/', 'archive/', '.github/', 'assets/')


def read(rel):
    with open(os.path.join(ROOT, rel), encoding='utf-8') as f:
        return f.read()


def check_rules(problems):
    ped = read(PEDAGOGY)
    ids = []
    for line in ped.splitlines():
        m = re.match(r'^\s*(?:- |\d+\. |)`((?:A|B)\d+\.(?:\d+|T)|G\.\d+)` ', line)
        if m:
            ids.append(m.group(1))
    dup = {i for i in ids if ids.count(i) > 1}
    for i in sorted(dup):
        problems.append(f'{PEDAGOGY}: rule id {i} is used twice')
    rows = {}
    for line in read(GUARDS).splitlines():
        m = re.match(r'^\| `([^`]+)` \|[^|]*\|(.*)\|\s*$', line)
        if m:
            rows[m.group(1)] = re.findall(r'`([^`]+)`', m.group(2))
    tools = {os.path.basename(p) for d in TOOL_DIRS for p in glob.glob(os.path.join(ROOT, d, '*')) if os.path.isdir(p)}
    for i in ids:
        if i not in rows:
            problems.append(f'{GUARDS}: rule {i} has no row (every PEDAGOGY rule needs a guard)')
        elif not rows[i]:
            problems.append(f'{GUARDS}: rule {i} has no guard')
    for i, guards in rows.items():
        if i not in ids:
            problems.append(f'{GUARDS}: row {i} names a rule that is not in {PEDAGOGY}')
        for g in guards:
            kind, _, rest = g.partition(':')
            if g in ('contract', 'plan', 'approval'):
                continue
            if kind == 'check':
                name = rest.split()[0] if rest else ''
                if not any(os.path.exists(os.path.join(ROOT, 'scripts', name + ext)) for ext in ('.py', '.js')):
                    problems.append(f'{GUARDS}: {i}: no script scripts/{name}.py or .js')
            elif kind == 'tool':
                if rest not in tools:
                    problems.append(f'{GUARDS}: {i}: no shared tool folder named {rest}')
            elif kind == 'rubric':
                if not re.fullmatch(r'R(10|[1-9])', rest):
                    problems.append(f'{GUARDS}: {i}: rubric item {rest} is not R1-R10')
            else:
                problems.append(f'{GUARDS}: {i}: unknown guard {g}')
    return len(ids)


def shared_dests():
    src = read('scripts/sync_shared.py')
    return re.findall(r"\(\s*'[^']+',\s*'([^']+)'", src)


def exists(token, doc):
    t = token.split('#')[0].rstrip('/').rstrip('.,;:')
    t = re.sub(r':\d+$', '', t)
    cands = [os.path.join(ROOT, t), os.path.join(ROOT, os.path.dirname(doc), t),
             os.path.join(ROOT, '.agents/skills/lab-module-skill', t)]  # `scripts/…`, `assets/…` of the toolbox skill
    if t.startswith('res/'):
        cands += glob.glob(os.path.join(ROOT, 'subjects/*/lessons/*', t))
        if t[4:].rstrip('/') and any(d.startswith(t[4:]) for d in shared_dests()):
            return True  # a shared file's place in a lesson, even if no lesson uses it yet
    return any(os.path.exists(c) for c in cands)


def looks_like_path(t):
    if SKIP.search(t) or '::' in t or t.startswith(('http', '--', '-')):
        return False
    if t.startswith(ROOTS) or (t.startswith('res/') and t.rstrip('/') != 'res'):
        return True
    return False  # bare file names (PLAN.md, SKILL.md) name a file in a lesson or a skill, not one place


def check_paths(problems):
    docs = sorted({p for pat in DOCS for p in glob.glob(os.path.join(ROOT, pat), recursive=True)})
    n = 0
    for path in docs:
        rel = os.path.relpath(path, ROOT)
        text = read(rel)
        for token in set(re.findall(r'`([^`\n]+)`', text)):
            if looks_like_path(token):
                n += 1
                if not exists(token, rel):
                    problems.append(f'{rel}: `{token}` does not exist')
    return len(docs), n


RUBRIC = '.agents/skills/lesson-authoring/references/rubric.md'
REVIEW_TEMPLATE = '.agents/skills/lesson-authoring/templates/REVIEW.md'


def check_rubric(problems):
    text = read(RUBRIC)
    sections = re.split(r'^## (R\d+)\b', text, flags=re.M)
    found = {sections[i]: sections[i + 1] for i in range(1, len(sections) - 1, 2)}
    for n in range(1, 11):
        item = f'R{n}'
        if item not in found:
            problems.append(f'{RUBRIC}: no section "## {item}"')
            continue
        for level in '4321':
            if not re.search(rf'^\| {level} \|', found[item], re.M):
                problems.append(f'{RUBRIC}: {item} has no level {level}')
    review = read(REVIEW_TEMPLATE)
    for n in range(1, 11):
        if not re.search(rf'^\| R{n} ', review, re.M):
            problems.append(f'{REVIEW_TEMPLATE}: no row for R{n}')
    return len(found)


def check_skills_index(problems):
    """Every skill folder is named on .agents/skills/README.md (system skills or general references)."""
    index = read('.agents/skills/README.md')
    folders = [d for d in sorted(os.listdir(os.path.join(ROOT, '.agents', 'skills')))
               if os.path.isfile(os.path.join(ROOT, '.agents', 'skills', d, 'SKILL.md'))]
    for d in folders:
        if f'`{d}`' not in index:
            problems.append(f'.agents/skills/README.md: skill {d} is not listed')
    return len(folders)


def main():
    problems = []
    skills = check_skills_index(problems)
    rules = check_rules(problems)
    docs, paths = check_paths(problems)
    items = check_rubric(problems)
    for p in problems:
        print('error ', p)
    print(f'rules: {rules} with guards; rubric: {items} items; skills listed: {skills}; paths: {paths} checked in {docs} docs; problems: {len(problems)}')
    sys.exit(1 if problems else 0)


if __name__ == '__main__':
    main()
