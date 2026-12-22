"""Convert an open-access JATS XML article into paragraph-level JSON.

Usage: python pipeline/jats_to_json.py sources/pettersen2016.jats.xml pettersen2016

Every paragraph gets a stable id (section id + paragraph index) so that a quote
can be anchored to the exact paragraph and shown in context in the app. Tables
and figures are listed with their caption and their HTML anchor.
"""

from __future__ import annotations

import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

from common import DATA, ROOT, write_json


SUP = str.maketrans("0123456789+-", "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻")
SUB = str.maketrans("0123456789+-", "₀₁₂₃₄₅₆₇₈₉₊₋")
SKIP = {"table-wrap", "fig"}  # floats that JATS nests inside paragraphs


def _walk(el: ET.Element) -> str:
    """Paragraph text without nested floats, with sup/sub rendered as Unicode (χ²₁ rather than χ21)."""
    if el.tag in SKIP:
        return el.tail or ""
    inner = (el.text or "") + "".join(_walk(c) for c in el)
    if el.tag == "sup":
        inner = inner.translate(SUP)
    elif el.tag == "sub":
        inner = inner.translate(SUB)
    return inner + (el.tail or "")


def text_of(el: ET.Element) -> str:
    text = (el.text or "") + "".join(_walk(c) for c in el)
    return re.sub(r"\s+", " ", text).strip()


def main(src: str, study_id: str) -> None:
    root = ET.parse(ROOT / src).getroot()
    sections: list[dict] = []

    abstract = root.find(".//abstract")
    if abstract is not None:
        for i, sec in enumerate(abstract.findall("sec")):
            title = sec.findtext("title") or "Abstract"
            paras = [{"id": f"abs{i}.p{j}", "text": text_of(p)} for j, p in enumerate(sec.findall("p"))]
            sections.append({"id": f"abs{i}", "title": f"Abstract · {title}", "paragraphs": paras})

    body = root.find(".//body")
    for sec in body.iter("sec"):
        sid = sec.get("id") or f"s{len(sections)}"
        title = (sec.findtext("title") or "").strip()
        paras = [{"id": f"{sid}.p{j}", "text": text_of(p)} for j, p in enumerate(sec.findall("p"))]
        if paras:
            sections.append({"id": sid, "title": title, "paragraphs": paras})

    # Tables and figures, in document order. Their ids are the anchors of the
    # open-access HTML (…/PMC4730603/#Tab1), so the app can link straight to them.
    floats = []
    for el in root.iter():
        if el.tag not in SKIP:
            continue
        caption = el.find("caption")
        floats.append({
            "id": el.get("id"),
            "label": (el.findtext("label") or "").strip(),
            "kind": "table" if el.tag == "table-wrap" else "figure",
            "caption": text_of(caption) if caption is not None else "",
        })

    out = {"id": study_id, "source": src, "sections": sections, "floats": floats}
    write_json(DATA / "fulltext" / f"{study_id}.json", out)
    print(f"wrote data/fulltext/{study_id}.json: {len(sections)} sections, "
          f"{sum(len(s['paragraphs']) for s in sections)} paragraphs, {len(floats)} tables and figures")


if __name__ == "__main__":
    main(*sys.argv[1:3])
