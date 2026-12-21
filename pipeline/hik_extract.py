"""Extract the freshwater rows and summary counts from the Hi Knowledge expert sheet.

Usage: python pipeline/hik_extract.py [path/to/Hi-K_Enemy_release.xlsx]

Without a path, the sheet is downloaded from the Hi Knowledge site. Only the
19 freshwater rows and aggregate counts are committed; the full sheet stays at
its source.
"""

from __future__ import annotations

import collections
import sys
import tempfile
import urllib.request
from pathlib import Path

from common import DATA, write_json

URL = "https://v2020.hi-knowledge.org/invasion-biology/excel/Hi-K_Enemy_release.xlsx"


def main(path: str | None) -> None:
    import openpyxl

    if path is None:
        path = str(Path(tempfile.gettempdir()) / "Hi-K_Enemy_release.xlsx")
        urllib.request.urlretrieve(URL, path)

    ws = openpyxl.load_workbook(path, read_only=True, data_only=True)["Relevant papers"]
    rows = list(ws.iter_rows(values_only=True))
    header_at = next(i for i, r in enumerate(rows) if r and r[0] and str(r[0]).strip() == "Author(s)")
    header = [str(c).strip() if c else "" for c in rows[header_at]]
    data = [r for r in rows[header_at + 1:] if r and r[0]]

    col = {name: header.index(name) for name in header if name}
    continents = header[26:33]
    taxa = header[9:25]

    def clean(v):
        return str(v).strip() if v is not None else ""

    def indicator(code: str) -> str:
        return "P" if code.startswith("P") else code.rstrip("sg")[-1]

    def comparison(code: str) -> str:
        c = code.replace("P ", "").rstrip("sg")
        if c.startswith("INi") or c.startswith("INI") or c.startswith("Ini"):
            return "INi"
        if c.startswith("HA"):
            return "HA"
        if c.startswith("AN") or c.startswith("An"):
            return "AN"
        return "A"

    records = []
    for r in data:
        code = clean(r[col["Sub-hypothesis"]])
        records.append({
            "authors": clean(r[0]), "year": clean(r[1]), "title": clean(r[2]), "journal": clean(r[3]),
            "code": code, "comparison": comparison(code), "indicator": indicator(code),
            "verdict": clean(r[col["Supported / Undecided / Questioned"]]),
            "compared": clean(r[col["Which species are compared?"]]),
            "enemies": clean(r[col["Release of which kind of enemies?"]]),
            "species": clean(r[col["Species name(s)"]]),
            "habitat": clean(r[col["Terrestrial/Freshwater/Marine"]]).capitalize(),
            "design": clean(r[col["Experimental/Observational or correlational"]]).replace("Experiment", "Experimental").replace("Experimentalal", "Experimental"),
            "realism": clean(r[col["Realism: Lab/Enclosure/Field"]]),
            "continents": [continents[i] for i in range(len(continents)) if r[26 + i]],
            "taxa": [taxa[i] for i in range(len(taxa)) if r[9 + i] and not taxa[i].startswith("Any")],
        })

    by = lambda key: {k: dict(collections.Counter(x["verdict"] for x in records if x[key] == k))
                      for k in sorted({x[key] for x in records})}
    # The hierarchy of hypotheses as a grid: comparison x indicator -> verdict counts.
    cells = lambda rows: {c: {i: dict(collections.Counter(x["verdict"] for x in rows if x["comparison"] == c and x["indicator"] == i))
                              for i in "IDP" if any(x["comparison"] == c and x["indicator"] == i for x in rows)}
                          for c in ("HA", "AN", "INi", "A")}
    summary = {
        "source": URL,
        "rows": len(records),
        "verdicts": dict(collections.Counter(x["verdict"] for x in records)),
        "byIndicator": by("indicator"),
        "byComparison": by("comparison"),
        "byHabitat": by("habitat"),
        "byCell": cells(records),
        "byCellFreshwater": cells([x for x in records if x["habitat"] == "Freshwater"]),
    }
    freshwater = [x for x in records if x["habitat"] == "Freshwater"]
    write_json(DATA / "hik" / "summary.json", summary)
    write_json(DATA / "hik" / "freshwater.json", freshwater)
    print(f"{len(records)} rows; {len(freshwater)} freshwater; verdicts {summary['verdicts']}")
    print("by indicator:", summary["byIndicator"])


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else None)
