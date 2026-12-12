#!/usr/bin/env python3
"""
Builds subjects/english/knowledge/index.json from YAML frontmatter across all Markdown cards
and provides a fast CLI lookup for lesson-authoring agents.

Usage:
    python3 subjects/english/knowledge/build_index.py                       # Rebuild index.json
    python3 subjects/english/knowledge/build_index.py --query passive       # Search by keyword/topic
    python3 subjects/english/knowledge/build_index.py --category mechanics  # Filter by category
    python3 subjects/english/knowledge/build_index.py --cefr A2             # Filter by CEFR level
"""

import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
INDEX_PATH = ROOT / "index.json"
CARD_DIRS = ["l1-arabic", "grammar", "mechanics", "prompts", "standards", "curriculum"]


def parse_frontmatter(text: str) -> tuple[dict, str]:
    """Minimal zero-dependency YAML frontmatter parser for flat scalars and lists."""
    m = re.match(r"^---\s*\n(.*?)\n---\s*\n(.*)$", text, re.DOTALL)
    if not m:
        return {}, text
    raw_yaml, body = m.group(1), m.group(2)
    meta = {}
    current_list_key = None
    for line in raw_yaml.splitlines():
        if not line.strip() or line.strip().startswith("#"):
            continue
        list_item = re.match(r"^\s+-\s+(.*)$", line)
        if list_item and current_list_key:
            val = list_item.group(1).strip().strip('"').strip("'")
            meta[current_list_key].append(val)
            continue
        kv = re.match(r"^([A-Za-z0-9_-]+):\s*(.*)$", line)
        if kv:
            k, v = kv.group(1).strip(), kv.group(2).strip()
            if v == "":
                meta[k] = []
                current_list_key = k
            elif v.startswith("[") and v.endswith("]"):
                items = [x.strip().strip('"').strip("'") for x in v[1:-1].split(",") if x.strip()]
                meta[k] = items
                current_list_key = None
            else:
                meta[k] = v.strip('"').strip("'")
                current_list_key = None
    return meta, body


def extract_headings(body: str) -> list[str]:
    return [m.group(1).strip() for m in re.finditer(r"^##\s+(.+)$", body, re.MULTILINE)]


def build_index() -> dict:
    cards = []
    for folder in CARD_DIRS:
        dir_path = ROOT / folder
        if not dir_path.exists():
            continue
        for md in sorted(dir_path.glob("*.md")):
            text = md.read_text(encoding="utf-8")
            meta, body = parse_frontmatter(text)
            rel = str(md.relative_to(ROOT)).replace("\\", "/")
            card = {
                "id": meta.get("id", md.stem),
                "title": meta.get("title", md.stem.replace("-", " ").title()),
                "category": meta.get("category", folder),
                "path": rel,
                "topics": meta.get("topics", []),
                "cefr": meta.get("cefr", []),
                "age_bands": meta.get("age_bands", ["Young (6-11)", "Teen (12-18)"]),
                "skills": meta.get("skills", []),
                "mechanic_type": meta.get("mechanic_type", ""),
                "l1_arabic_relevance": meta.get("l1_arabic_relevance", ""),
                "sources": meta.get("sources", []),
                "summary": meta.get("summary", ""),
                "sections": extract_headings(body),
            }
            cards.append(card)

    payload = {
        "schema_version": "1.0.0",
        "wave": "Wave 1 + Wave 2 (Full Mechanics & Prompt Banks)",
        "card_count": len(cards),
        "categories": {d: sum(1 for c in cards if c["category"] == d) for d in CARD_DIRS},
        "cards": cards,
    }
    INDEX_PATH.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return payload


def search_cards(index: dict, query: str = "", category: str = "", cefr: str = "") -> list[dict]:
    q = query.lower().strip()
    results = []
    for c in index["cards"]:
        if category and c["category"].lower() != category.lower():
            continue
        if cefr and cefr.upper() not in [x.upper() for x in c.get("cefr", [])]:
            continue
        if q:
            haystack = " ".join([
                c["id"],
                c["title"],
                c["summary"],
                " ".join(c.get("topics", [])),
                " ".join(c.get("skills", [])),
                " ".join(c.get("sections", [])),
                c.get("mechanic_type", ""),
            ]).lower()
            if q not in haystack:
                continue
        results.append(c)
    return results


def main():
    parser = argparse.ArgumentParser(description="Build or query the ELT Pedagogy Knowledge Index.")
    parser.add_argument("--query", "-q", default="", help="Keyword or grammar topic to search")
    parser.add_argument("--category", "-c", default="", help="Filter by category: l1-arabic, grammar, mechanics, prompts, standards, curriculum")
    parser.add_argument("--cefr", default="", help="Filter by CEFR level: A1, A2, B1, B2")
    args = parser.parse_args()

    index = build_index()
    if args.query or args.category or args.cefr:
        hits = search_cards(index, query=args.query, category=args.category, cefr=args.cefr)
        print(f"Found {len(hits)} matching card(s):")
        for h in hits:
            print(f"  - [{h['category']}] {h['title']} ({h['path']})")
            if h["summary"]:
                print(f"    {h['summary']}")
    else:
        print(f"Built {INDEX_PATH} with {index['card_count']} cards: {index['categories']}")


if __name__ == "__main__":
    main()
