"""Source fidelity (PEDAGOGY A2.1, A2.2). Compares a lesson's texts with the book they come from.

The lesson keeps its sources beside res/ (they are not packaged):
  source/book.md       the book's reading texts, copied letter by letter (headings and paragraphs as in the book)
  source/workbook.md   optional: the Workbook items of this unit, so the lesson can be checked against them

Rules:
  F1 error  the lesson shows a reading text (an ajyal_reader screen) but has no source/book.md
  F2 error  a heading or sentence of a reading text is not in source/book.md, word for word
  F3 error  a Workbook sentence (6 words or more) appears in the lesson data (A2.2: no Workbook item copied)
Compared after only these changes: curly quotes and dashes made plain, spaces collapsed, Markdown marks
(#, >, **, _, paragraph signs, a leading number) removed. Letters, case, punctuation and diacritics must match.

Usage: python scripts/fidelity_check.py <lesson folder>   Output: one line per finding, then "problems: N".
"""
import difflib
import os
import re
import sys
import unicodedata

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from instruction_lint import load_data  # noqa: E402

MIN_WB_WORDS = 6


def norm(s):
    s = unicodedata.normalize('NFC', str(s))
    s = s.replace('\u2018', "'").replace('\u2019', "'").replace('\u201c', '"').replace('\u201d', '"')
    s = re.sub('[\u2013\u2014\u2212]', '-', s).replace('\u0640', '').replace('\u00a0', ' ')
    return re.sub(r'\s+', ' ', s).strip()


def strip_md(text):
    out = []
    for line in text.splitlines():
        t = re.sub(r'^\s*(#+|>+|[-*]\s|\d+[.)]\s)\s*', '', line)
        t = re.sub(r'\*\*|__|¶\s*\d*', '', t)
        t = re.sub(r'(?<![\w])_(?=\S)|(?<=\S)_(?![\w])', '', t)
        out.append(t)
    return norm(' '.join(out))


def sentences(text):
    return [x.strip() for x in re.split(r'(?<=[.!?؟])\s+', text) if x.strip()]


def strings(obj):
    if isinstance(obj, str):
        yield obj
    elif isinstance(obj, dict):
        for v in obj.values():
            yield from strings(v)
    elif isinstance(obj, list):
        for v in obj:
            yield from strings(v)


def nearest(needle, hay):
    words = hay.split(' ')
    n = len(needle.split(' '))
    best, best_r = '', 0.0
    for i in range(0, max(1, len(words) - n + 1)):
        cand = ' '.join(words[i:i + n])
        r = difflib.SequenceMatcher(None, needle, cand).ratio()
        if r > best_r:
            best, best_r = cand, r
    return best, best_r


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    lesson = os.path.abspath(sys.argv[1])
    data = load_data(lesson)
    findings = []
    book_p = os.path.join(lesson, 'source', 'book.md')
    wb_p = os.path.join(lesson, 'source', 'workbook.md')
    book = strip_md(open(book_p, encoding='utf-8').read()) if os.path.isfile(book_p) else None

    texts = []   # (where, text)
    for scr in data.get('screens') or []:
        if scr.get('type') != 'ajyal_reader':
            continue
        for sec in (scr.get('readerConfig') or {}).get('sections') or []:
            where = f"{scr.get('id')} › {sec.get('id')}"
            if sec.get('heading'):
                texts.append((where + ' heading', sec['heading']))
            for s in sec.get('sentences') or []:
                if s.get('text'):
                    texts.append((f"{where} › {s.get('id')}", s['text']))
    if texts and book is None:
        findings.append(('F1', 'error', 'lesson', 'shows a reading text but has no source/book.md (copy the book\'s text into it, letter by letter)'))
    elif book is not None:
        for where, t in texts:
            for piece in sentences(norm(t)) or [norm(t)]:
                if piece and piece not in book:
                    near, r = nearest(piece, book)
                    hint = f' — nearest in the book: "{near[:90]}"' if r >= 0.6 else ''
                    findings.append(('F2', 'error', where, f'"{piece[:90]}" is not in source/book.md{hint}'))

    if os.path.isfile(wb_p):
        lesson_text = norm(' '.join(strings(data))).lower()
        for s in sentences(strip_md(open(wb_p, encoding='utf-8').read())):
            core = s.rstrip('.!?؟').strip().lower()
            if len(core.split(' ')) >= MIN_WB_WORDS and core in lesson_text:
                findings.append(('F3', 'error', 'workbook', f'"{s[:90]}" from source/workbook.md is in the lesson (A2.2)'))

    for code, level, where, msg in findings:
        print(f'{level.upper():5} {code}  {where}: {msg}')
    print(f"checked {len(texts)} reading lines against {'source/book.md' if book is not None else 'no book source'}"
          f"{' and source/workbook.md' if os.path.isfile(wb_p) else ''}")
    print('problems:', sum(1 for f in findings if f[1] == 'error'))
    sys.exit(1 if any(f[1] == 'error' for f in findings) else 0)


if __name__ == '__main__':
    main()
