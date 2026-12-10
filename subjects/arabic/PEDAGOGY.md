# Pedagogy — Arabic (subject rules)

> Adds to the root `PEDAGOGY.md`: Part A applies to Arabic lessons too. Rules here hold for Arabic lessons only.
> Technical side: `ARCHITECTURE.md` §4.18 and `components/arabic-writing/README.md`.

## Writing

- **Arabic writing feedback (`ArabicWritingLadder` v1.0):** Arabic writing tasks give feedback in four labelled kinds — **`إملاء`**, **`همزة`**, **`ترقيم`**, **`نحو`** — on the same hint-first ladder as English writing: the highlight shows the kind only; a tap gives a clue that names what to look at without the answer; the rule and the fix appear only after two tries on the same highlight, and every reveal is logged for the teacher. The offline checker flags only what it can confirm (a doubtful flag on a child's correct sentence costs more than a missed error); deeper grammar is left to the teacher or a later online layer. Engine and rules: ARCHITECTURE §4.18 (source `subjects/arabic/components/arabic-writing/`).
