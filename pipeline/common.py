"""Shared helpers for the ERH Lens pipeline.

Quotes are matched on a normalized form: Unicode NFKC (which expands ligatures
such as "ﬁ"), lower case, and only the characters a-z and 0-9. This makes the
match robust to line breaks, hyphenation, curly quotes and dashes, while a
quote of more than a few words remains effectively unique on a page.
"""

from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
STUDIES = DATA / "studies"
PUBLIC = ROOT / "public"
SOURCES = ROOT / "sources"

_KEEP = re.compile(r"[a-z0-9]")


def norm(text: str) -> str:
    """Normalize text to lowercase ASCII letters and digits only."""
    text = unicodedata.normalize("NFKC", text).lower()
    return "".join(_KEEP.findall(text))


def load_studies() -> list[dict]:
    return [json.loads(p.read_text(encoding="utf-8")) for p in sorted(STUDIES.glob("*.json"))]


def write_json(path: Path, obj) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
