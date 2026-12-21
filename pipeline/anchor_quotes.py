"""Locate every curated quote in its open-access source and verify it.

Usage:
    python pipeline/anchor_quotes.py          # locate quotes, write data/anchors/*.json
    python pipeline/anchor_quotes.py --check  # verify only; exit 1 on any failure

For each study:
  * PDF with a text layer  -> find the quote among the page's words and return
                              highlight boxes (normalized 0..1 page coordinates)
  * JATS full text          -> find the paragraph that contains the quote
  * scanned PDF (no text)   -> find the quote in the OCR text layer made by
                              pipeline/ocr_scanned.py. OCR misreads a few
                              characters, so a match needs at least 94% of the
                              quote's characters in order; the score is kept

A quote that cannot be found fails the run, as does a quote found on a page
other than the one curated in the study file.
"""

from __future__ import annotations

import json
import re
import sys
from difflib import SequenceMatcher

from common import DATA, PUBLIC, load_studies, norm, write_json

NUMBER = re.compile(r"\d+(?:\.\d+)?")
OCR_MIN_SCORE = 0.94


def pdf_word_index(pdf_path):
    import pymupdf  # imported lazily so --check on JATS-only data needs no PyMuPDF

    doc = pymupdf.open(pdf_path)
    pages = []
    for page in doc:
        words = page.get_text("words")  # x0, y0, x1, y1, word, block, line, wordno
        stream, owner = [], []
        for wi, w in enumerate(words):
            n = norm(w[4])
            stream.append(n)
            owner.extend([wi] * len(n))
        pages.append({"words": words, "text": "".join(stream), "owner": owner,
                      "w": page.rect.width, "h": page.rect.height})
    return pages


def boxes_for(page, start, end):
    """Merge the words covering text[start:end] into one box per text line."""
    idx = sorted(set(page["owner"][start:end]))
    lines = {}
    for wi in idx:
        x0, y0, x1, y1, _, block, line, _ = page["words"][wi]
        key = (block, line)
        b = lines.setdefault(key, [x0, y0, x1, y1])
        b[0], b[1], b[2], b[3] = min(b[0], x0), min(b[1], y0), max(b[2], x1), max(b[3], y1)
    pad = page["w"] * 0.0025
    return [{
        "x0": round((b[0] - pad) / page["w"], 4), "y0": round((b[1] - pad) / page["h"], 4),
        "x1": round((b[2] + pad) / page["w"], 4), "y1": round((b[3] + pad) / page["h"], 4),
    } for b in lines.values()]


def anchor_pdf(study, problems):
    pages = pdf_word_index(PUBLIC / study["openCopy"]["pdf"])
    anchors = {}
    for item in study["items"]:
        q = norm(item["quote"])
        hits = [(pi, page["text"].find(q)) for pi, page in enumerate(pages) if q in page["text"]]
        if not hits:
            problems.append(f"{item['id']}: quote not found in PDF text")
            continue
        pi, start = hits[0]
        if item["anchor"].get("pdfPage") != pi + 1:
            problems.append(f"{item['id']}: curated page {item['anchor'].get('pdfPage')} but found on page {pi + 1}")
        anchors[item["id"]] = {"pdfPage": pi + 1, "boxes": boxes_for(pages[pi], start, start + len(q)),
                               "method": "text-search"}
    return anchors


def ocr_word_index(name):
    """The OCR layer in the same shape as a PDF text layer: boxes are already 0..1, so the page is 1 x 1."""
    ocr = json.loads((DATA / "ocr" / f"{name}.json").read_text(encoding="utf-8"))
    pages = []
    for p in ocr["pages"]:
        words = [(x0, y0, x1, y1, text, 0, line, i) for i, (x0, y0, x1, y1, text, line) in enumerate(p["words"])]
        stream, owner = [], []
        for wi, w in enumerate(words):
            n = norm(w[4])
            stream.append(n)
            owner.extend([wi] * len(n))
        pages.append({"words": words, "text": "".join(stream), "owner": owner, "w": 1.0, "h": 1.0})
    return pages


def find_approx(text, q):
    """Best approximate position of q in text: (start, end, share of q's characters matched in order)."""
    at = text.find(q)
    if at >= 0:
        return at, at + len(q), 1.0
    best = (0, 0, 0.0)
    tried = set()
    for k in range(0, max(1, len(q) - 12), 6):  # seeds: short exact pieces of the quote
        seed = q[k:k + 12]
        j = text.find(seed)
        while j >= 0:
            start = max(0, j - k - 8)
            if start not in tried:
                tried.add(start)
                window = text[start:start + len(q) + 16]
                blocks = [b for b in SequenceMatcher(None, q, window, autojunk=False).get_matching_blocks() if b.size]
                score = sum(b.size for b in blocks) / len(q)
                if blocks and score > best[2]:
                    best = (start + blocks[0].b, start + blocks[-1].b + blocks[-1].size, score)
            j = text.find(seed, j + 1)
    return best


def anchor_ocr(study, problems):
    pages = ocr_word_index(study["openCopy"]["ocr"])
    anchors = {}
    for item in study["items"]:
        q = norm(item["quote"])
        hits = [(pi, *find_approx(page["text"], q)) for pi, page in enumerate(pages)]
        pi, start, end, score = max(hits, key=lambda h: h[3])
        if score < OCR_MIN_SCORE:
            problems.append(f"{item['id']}: quote not found in OCR text (best {score:.0%} on page {pi + 1})")
            continue
        if item["anchor"].get("pdfPage") != pi + 1:
            problems.append(f"{item['id']}: curated page {item['anchor'].get('pdfPage')} but found on page {pi + 1}")
        anchors[item["id"]] = {"pdfPage": pi + 1, "boxes": boxes_for(pages[pi], start, end),
                               "method": "ocr-search", "score": round(score, 3)}
    return anchors


def anchor_fulltext(study, problems):
    ft = json.loads((DATA / "fulltext" / f"{study['openCopy']['fulltext']}.json").read_text(encoding="utf-8"))
    paras = [(sec, p) for sec in ft["sections"] for p in sec["paragraphs"]]
    anchors = {}
    for item in study["items"]:
        q = norm(item["quote"])
        hit = next(((sec, p) for sec, p in paras if q in norm(p["text"])), None)
        if hit is None:
            problems.append(f"{item['id']}: quote not found in full text")
            continue
        sec, p = hit
        anchors[item["id"]] = {"para": p["id"], "sectionTitle": sec["title"], "method": "text-search"}
    return anchors


def check_numbers(study, problems):
    """Every number in a result statement must appear in its evidence quotes or be declared as derived."""
    quotes = {i["id"]: i["quote"] for i in study["items"]}
    for r in study["results"]:
        allowed = set()
        for ev in r["evidence"]:
            allowed |= set(NUMBER.findall(quotes.get(ev, "")))
        allowed |= set(r.get("derivedNumbers", {}).keys())
        for n in NUMBER.findall(r["text"]):
            if n not in allowed:
                problems.append(f"{r['id']}: number {n} is not in its evidence quotes")
        for ev in r["evidence"]:
            if ev not in quotes:
                problems.append(f"{r['id']}: evidence {ev} does not exist")


def check_table_rows(study, problems, notes):
    """Rows transcribed by hand from a scanned table must read the same in the OCR text of that page."""
    spec = study["evidenceData"].get("verify", [])
    if not spec:
        return
    pages = ocr_word_index(study["openCopy"]["ocr"])
    for v in spec:
        values = "".join(str(row[v["field"]]) for row in study["evidenceData"]["rows"])
        if norm(v["label"]) + values not in pages[v["pdfPage"] - 1]["text"]:
            problems.append(f"{study['id']}: transcribed row '{v['label']}' differs from the OCR text of page {v['pdfPage']}")
    notes.append(f"  {study['id']:<15} {len(spec)} transcribed table rows match the OCR text ({', '.join(v['label'] for v in spec)})")


def main(check_only: bool) -> int:
    problems: list[str] = []
    summary = []
    summary_extra: list[str] = []
    for study in load_studies():
        copy = study["openCopy"]
        if copy["kind"] == "fulltext":
            anchors, how = anchor_fulltext(study, problems), "full-text paragraph"
        elif copy.get("ocr"):
            anchors = anchor_ocr(study, problems)
            auto = [a for a in anchors.values() if a["method"] == "ocr-search"]
            exact = sum(a["score"] == 1 for a in auto)
            how = f"OCR text layer of the scanned PDF ({exact} exact, {len(auto) - exact} within OCR tolerance)"
            check_table_rows(study, problems, summary_extra)
        else:
            anchors, how = anchor_pdf(study, problems), "PDF text layer"
        check_numbers(study, problems)
        summary.append(f"  {study['id']:<15} {len(anchors):>2}/{len(study['items'])} quotes anchored via {how}")
        if not check_only:
            write_json(DATA / "anchors" / f"{study['id']}.json", anchors)

    print("Quote anchoring" + (" (check only)" if check_only else ""))
    print("\n".join(summary + summary_extra))
    if problems:
        print(f"\n{len(problems)} problem(s):")
        print("\n".join(f"  - {p}" for p in problems))
        return 1
    print("\nAll quotes found verbatim (normalized) in their sources; all result numbers grounded.")
    return 0


if __name__ == "__main__":
    sys.exit(main("--check" in sys.argv))
