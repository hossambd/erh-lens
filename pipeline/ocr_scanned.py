"""Give a scanned open-access PDF a text layer, so its quotes can be verified.

Usage: python pipeline/ocr_scanned.py <study-id> <path/to/scanned.pdf>

The open copy of Deng et al. 2025 stores each page as an image. This script
renders the pages, recognizes them with the OCR engine built into Windows
(pipeline/winocr.ps1) and writes data/ocr/<study-id>.json: for every page, each
word and its box in normalized 0..1 page coordinates. A page that yields almost
no words (a table printed sideways) is recognized again turned by 90 degrees,
and its boxes are turned back.

It is a one-off step and needs Windows. Its output is committed, so the quote
check (pipeline/anchor_quotes.py) runs anywhere, including CI.
"""

from __future__ import annotations

import json
import subprocess
import sys
import tempfile
from pathlib import Path

from common import DATA

RENDER_WIDTH = 2480  # pixels; the scans are 300 dpi A4
SPARSE_PAGE = 150  # fewer words than this on a full page: probably printed sideways
HERE = Path(__file__).resolve().parent


def recognize(folder: str) -> dict:
    """Run Windows OCR on every PNG in a folder."""
    raw_path = Path(folder) / "ocr.json"
    subprocess.run(
        ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", str(HERE / "winocr.ps1"),
         "-InDir", folder, "-OutFile", str(raw_path)],
        capture_output=True, text=True, check=True,
    )
    return json.loads(raw_path.read_text(encoding="utf-8-sig"))


def normalized(page: dict) -> list[list]:
    w, h = page["width"], page["height"]
    return [[x0 / w, y0 / h, x1 / w, y1 / h, text, line] for x0, y0, x1, y1, text, line in page["words"]]


def turn_back(words: list[list], clockwise: bool) -> list[list]:
    """Map boxes found on a page image turned by 90 degrees back onto the upright page."""
    if clockwise:
        return [[y0, 1 - x1, y1, 1 - x0, text, line] for x0, y0, x1, y1, text, line in words]
    return [[1 - y1, x0, 1 - y0, x1, text, line] for x0, y0, x1, y1, text, line in words]


def main(study_id: str, pdf_path: str) -> None:
    import pymupdf
    from PIL import Image

    with tempfile.TemporaryDirectory() as tmp, tempfile.TemporaryDirectory() as tmp_turned:
        doc = pymupdf.open(pdf_path)
        for i, page in enumerate(doc):
            zoom = RENDER_WIDTH / page.rect.width
            page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), colorspace=pymupdf.csGRAY).save(f"{tmp}/p{i + 1:02d}.png")
        raw = recognize(tmp)
        pages = [normalized(p) for p in raw["pages"]]

        sparse = [i for i, words in enumerate(pages) if len(words) < SPARSE_PAGE]
        turned_pages = []
        for i in sparse:
            image = Image.open(f"{tmp}/p{i + 1:02d}.png")
            image.rotate(-90, expand=True).save(f"{tmp_turned}/p{i + 1:02d}_cw.png")
            image.rotate(90, expand=True).save(f"{tmp_turned}/p{i + 1:02d}_ccw.png")
        if sparse:
            for p in recognize(tmp_turned)["pages"]:
                i, clockwise = int(p["file"][1:3]) - 1, p["file"].endswith("_cw.png")
                words = turn_back(normalized(p), clockwise)
                if len(words) > len(pages[i]):
                    pages[i] = words
                    if i + 1 not in turned_pages:
                        turned_pages.append(i + 1)

    # One page per line keeps the file compact and its diffs readable.
    out_path = DATA / "ocr" / f"{study_id}.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    head = {
        "engine": raw["engine"],
        "note": "Machine-recognized text of a scanned PDF. Each word: x0, y0, x1, y1 (0..1 of the page), text, line number.",
        "turnedPages": turned_pages,
    }
    nl = chr(10)
    rounded = [{"words": [[round(a, 4), round(b, 4), round(c, 4), round(d, 4), t, ln] for a, b, c, d, t, ln in words]}
               for words in pages]
    body = ("," + nl).join(json.dumps(p, ensure_ascii=False, separators=(",", ":")) for p in rounded)
    text = json.dumps(head, ensure_ascii=False)[:-1] + ', "pages": [' + nl + body + nl + "]}" + nl
    out_path.write_text(text, encoding="utf-8")
    print(f"{sum(len(w) for w in pages)} words on {len(pages)} pages (turned: {turned_pages or 'none'}) -> data/ocr/{study_id}.json")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
