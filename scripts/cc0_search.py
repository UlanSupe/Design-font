#!/usr/bin/env python3
"""Search the OpenGameArt-CC0 dataset (Hugging Face, ~15.7k CC0 assets) without downloading it.

usage: python cc0_search.py <query> [--type sound_effect|music|2d_art|3d_art|texture|concept_art|document] [--limit N] [--json]

Prints title, author, page URL and direct file URLs. Every result is licensed CC0
(attribution not required, still appreciated). Downloading the files is a separate, explicit step.
"""
import argparse
import ast
import json
import urllib.parse
import urllib.request

API = "https://datasets-server.huggingface.co/search"
DATASET = "nyuuzyou/OpenGameArt-CC0"
TYPES = ["sound_effect", "music", "2d_art", "3d_art", "texture", "concept_art", "document"]


def _list(value):
    # the dataset stores lists as Python-literal strings: "['a', 'b']"
    if isinstance(value, list):
        return value
    try:
        return ast.literal_eval(value or "[]")
    except (ValueError, SyntaxError):
        return []


def search(query, split, limit):
    params = urllib.parse.urlencode(
        {"dataset": DATASET, "config": "default", "split": split, "query": query, "offset": 0, "length": limit}
    )
    with urllib.request.urlopen(f"{API}?{params}", timeout=30) as resp:
        data = json.load(resp)
    out = []
    for item in data.get("rows", []):
        r = item["row"]
        out.append({
            "title": r["title"], "author": r["author"], "page": r["url"], "type": split,
            "licenses": _list(r["licenses"]), "tags": _list(r["tags"])[:8],
            "files": [{"name": f["name"], "url": f["url"], "size": f.get("size")} for f in _list(r["files"])],
            "previews": _list(r["preview_images"])[:2],
        })
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("query")
    ap.add_argument("--type", choices=TYPES, nargs="*", help="default: all types")
    ap.add_argument("--limit", type=int, default=5, help="results per type (max 100)")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()

    results = []
    for split in a.type or TYPES:
        try:
            results += search(a.query, split, min(a.limit, 100))
        except Exception as e:  # one failing split should not hide the others
            print(f"[warn] {split}: {e}")
    if a.json:
        print(json.dumps(results, ensure_ascii=False, indent=2))
        return
    if not results:
        print("no results; try a broader English keyword (e.g. 'click', 'coin', 'explosion', 'ui')")
    for r in results:
        print(f"\n[{r['type']}] {r['title']} by {r['author']} ({', '.join(r['licenses'])})\n  page: {r['page']}")
        for f in r["files"][:6]:
            print(f"  file: {f['name']} {f['size'] or ''} -> {f['url']}")


if __name__ == "__main__":
    main()
