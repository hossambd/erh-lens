# ERH Lens

**Live app: https://hossambd.github.io/erh-lens/** · [start with the two-minute tour](https://hossambd.github.io/erh-lens/#/overview?tour=1)

ERH Lens compares how three freshwater studies interpret, operationalize and test the **enemy release hypothesis**, following the H-O-C-E framework (Hypothesis, Operationalization, Context, Evidence). Each of its 65 statements is a verbatim quote, traced to the passage, table or figure it comes from and highlighted on the page. Submitted for the EcoAIRE candidate screening task (TIB, Ref. 44/2026).

![The overview, with the hypothesis and the three studies on its causal chain](docs/screenshots/01-overview.png)

## A five-minute path through the app

Every state of the app has its own URL, so each step below opens exactly what it describes.

1. [Take the tour](https://hossambd.github.io/erh-lens/#/overview?tour=1). Eight stops walk through the argument, and each stop is a real view that you can leave and explore.
2. [Read the three studies side by side](https://hossambd.github.io/erh-lens/#/compare). Hover a statement to light up its counterparts in the other two studies.
3. [Open a statement on its page](https://hossambd.github.io/erh-lens/#/compare/E?item=sheath2015.e.retained). The quote is highlighted where it is printed. The arrow keys move to the next passage.
4. [Open the table that statement cites](https://hossambd.github.io/erh-lens/#/compare/map?item=sheath2015.e.retained&float=Table+1), on the page that carries it.
5. [See where every statement sits in its paper](https://hossambd.github.io/erh-lens/#/compare/map), section by section, with the tables and figures each one cites.
6. Judge the studies under [one definition](https://hossambd.github.io/erh-lens/#/lens/Q124288505), then under [another](https://hossambd.github.io/erh-lens/#/lens/Q122204692), and watch Pettersen's verdict change.
7. [Compare two studies dimension by dimension](https://hossambd.github.io/erh-lens/#/differences/sheath2015+pettersen2016). Each difference is classed as meaning, measurement or context.
8. [Find the three studies among 248 expert-coded tests](https://hossambd.github.io/erh-lens/#/sheet/HA-I).

## The finding in three sentences

Three studies compare a host's native and introduced populations and reach three verdicts: partial support, no support, support. The Hi Knowledge experts gave two of them the same code (HAI) and different verdicts. The studies differ in how they measure, but the split comes mostly from **meaning**: which enemies count, and whether "release" means losing parasite species or carrying a lighter parasite load.

## Where each task requirement is met

| The task asks for | Where to find it |
| --- | --- |
| One hypothesis from the Hi Knowledge network, with its expert sheet explored | **Overview** explains the hypothesis in its 2012 and 2024 wording. **Expert sheet** shows all 248 coded tests and the 19 freshwater rows. |
| Three freshwater studies that differ in how the hypothesis is interpreted, measured or tested | [The hypothesis and the studies](#the-hypothesis-and-the-studies), and the **Overview** cards |
| Where the information appears: text, figures, tables | **H · O · C · E → By place in the paper** arranges the statements by section. Every statement names its section, printed page, table and figure, and opens on that page. A cited table or figure opens on its own page. |
| The H-O-C-E framework | **H · O · C · E**: four rows, three columns, 65 statements. Each evidence finding is marked supports, contradicts or neutral. |
| Meaningful interactions, and links or precise references | Tour, hover alignment, text filter, source drawer, table and figure viewer, definition lens, pair selector, clickable hierarchy. Links lead to the PDF page, the full text and the DOI. |
| How the studies operationalize the hypothesis differently | **Differences**, measurement rows, and **Evidence** |
| Measurement differences told apart from differences in meaning | **Differences** (each dimension has a fixed kind) and **Definition lens** (same results, seven definitions) |
| Public URL, screenshots, references, extracted material | This README |
| Methodology, one page at most | [METHODOLOGY.md](METHODOLOGY.md) |
| AI disclosure | [AI-assisted tools](#ai-assisted-tools) |

## What the app shows

| View | What you can do |
| --- | --- |
| **Tour** | Follow eight stops through the argument. |
| **Overview** | See the hypothesis, where each study sits on the causal chain, and each study's verdict from its authors and from the Hi Knowledge experts. |
| **H · O · C · E**, by facet | Read the three studies side by side. Hover a statement to light up its counterparts, click it to open the source, or filter by a word or a table. |
| **H · O · C · E**, by place in the paper | See the same statements in reading order under Abstract, Introduction, Methods, Results and Discussion, with the tables and figures they cite. |
| **Definition lens** | Pick one of seven formal ERH variants (Heger et al. 2024, with Wikidata IDs). Each study's results are re-judged under that variant's rule, and every counted or excluded result is explained. |
| **Differences** | Compare the studies on 14 dimensions, each classified as a difference in **meaning**, **measurement** or **context**, with counts per pair. |
| **Evidence** | See each paper's own data redrawn (host species, populations, prevalences), and a ledger of every normalized result. |
| **Expert sheet** | See the 248 expert-coded ERH tests as a hierarchy of sub-hypotheses (what is compared × which indicator). Click a cell to list its freshwater tests. |
| **Method** | Read the method, data model, licences and AI disclosure. |

The app works with the keyboard, on a phone and in dark mode. A source that is open takes the keyboard focus and gives it back when it closes.

## The hypothesis and the studies

**Enemy release hypothesis.** The 2012 definition in the Hi Knowledge network reads "the absence of enemies in the exotic range is a cause of invasion success". [Heger et al. 2024](https://doi.org/10.3897/rio.10.e107393) revise it to "a reduced pressure by enemies in the non-native range contributes to invasion success".

| Study | System | Design | Authors' verdict | Expert code |
| --- | --- | --- | --- | --- |
| Sheath, Williams, Reading & Britton 2015. *Biological Invasions* 17: 2235–2246. [doi:10.1007/s10530-015-0857-8](https://doi.org/10.1007/s10530-015-0857-8) | 7 non-native fishes, England and Wales | Native-range literature vs introduced-range surveys | Partial ("aspects of enemy release") | HAI, Supported |
| Pettersen, Østbye, Holmen, Vøllestad & Mo 2016. *Parasites & Vectors* 9: 51. [doi:10.1186/s13071-016-1306-y](https://doi.org/10.1186/s13071-016-1306-y) | Minnow, 14 native and 29 introduced populations, Norway | Own sampling of one translocated species | "No support" | HAI, Undecided |
| Deng, Riccardi, Nie, Urbańska, Marjomäki, Andrzejewski, Ożgo, Nakamura & Taskinen 2025. *Ecography* e07847. [doi:10.1002/ecog.07847](https://doi.org/10.1002/ecog.07847) | 2 invasive bivalves, China vs Europe | Own sampling in both ranges | Supports "one aspect" | Not in the sheet; coded here as HAI, Supported |

## Findings

1. **What counts as an enemy.** Sheath's fishes kept 16 of 188 native-range parasite species (8.5%), and the specialists among those were significantly fewer per population than at home. Once the local parasites they acquired are counted, their parasite numbers per population are similar to those in the native range. The same data support or contradict ERH depending on which enemies count.
2. **What counts as release.** Pettersen's introduced minnows carry the same four *Gyrodactylus* species but fewer worms per fish (the paper reports 0.35 against 0.64). The authors define release as species loss, so this does not count. Under the 2024 "reduced pressure" definition, it does.
3. **How strong the claim is.** All three studies test only the enemy-loss link. None measures performance or invasion success. In the expert sheet, 22% of performance tests support ERH, against 48% of infestation tests.
4. **Where the studies sit.** All three test the same sub-hypothesis, home vs away × infestation. It is among the best-supported cells of the hierarchy (60% of 42 tests), and they still disagree.

Differences in **measurement** are real but secondary: literature vs own sampling, effort correction vs rarefaction vs bootstrap, and covariates such as host heterozygosity or host length.

Where a paper's own numbers differ from each other, the statement carries a note and the difference is left as it stands. Pettersen's captions give 11 native populations where the text and Table 1 give 14. The 0.35 worms per introduced fish in its text is closer to the figure for all introduced fish in Table 1 (0.36) than to the infected populations it describes (0.58).

## Methodology

See **[METHODOLOGY.md](METHODOLOGY.md)** (one page). In short:

1. Every statement is a verbatim quote with a location.
2. Results are normalized so that any definition can be applied to them.
3. A pipeline verifies every quote, table reference and figure reference against the open-access source on every build.

## How it fits together

```mermaid
flowchart LR
  S1["Sheath 2015<br/>PDF with a text layer"] --> A
  S2["Pettersen 2016<br/>JATS XML from PMC"] --> J["jats_to_json.py"] --> A
  S3["Deng 2025<br/>scanned PDF"] --> O["ocr_scanned.py"] --> A
  C["data/studies/*.json<br/>curated statements, profiles, results"] --> A["anchor_quotes.py<br/>locate and verify"]
  A --> G["data/anchors, data/floats<br/>highlight boxes, paragraphs, captions"]
  X["Hi-K_Enemy_release.xlsx"] --> H["hik_extract.py"] --> K["data/hik"]
  C --> W["Svelte app<br/>static, hash-routed"]
  G --> W
  K --> W
```

The curated files hold what a person decided: the quote, its plain reading, its facet and its location. Everything a script can derive is generated, and the build fails when the two disagree.

A statement, as stored in `data/studies/sheath2015.json`:

```json
{
  "id": "sheath2015.e.retained",
  "facet": "E",
  "aspect": "result",
  "label": "Native-range parasites retained",
  "summary": "Of 188 native-range parasite species across the seven fishes, 16 (8.5%) were found in England and Wales.",
  "quote": "only 8.5 % of the native parasite species recorded in both ranges (Table 1)",
  "anchor": { "section": "Results", "pdfPage": 5, "table": "Table 1", "figure": "Fig. 1a" },
  "stance": "supports"
}
```

The same finding, normalized so that a definition can be applied to it:

```json
{
  "id": "sheath2015.r.native",
  "comparison": "HA",
  "measure": "richness",
  "enemySet": "native-range",
  "direction": "lower",
  "evidence": ["sheath2015.e.retained"]
}
```

`aspect` aligns statements across studies, which is what the hover highlight uses. A lens rule in `data/hypothesis.json` states which comparisons, measures and enemy sets count as a test of one definition, and `src/lib/lens.ts` applies it to these results.

## Provenance and verification

```bash
pip install -r pipeline/requirements.txt
python pipeline/anchor_quotes.py --check
```

```
Quote anchoring (check only)
  deng2025        21/21 quotes anchored via OCR text layer of the scanned PDF (18 exact, 3 within OCR tolerance)
  pettersen2016   22/22 quotes anchored via full-text paragraph
  sheath2015      22/22 quotes anchored via PDF text layer
  deng2025        5 tables and figures located by caption; all 5 references to them resolve
  pettersen2016   5 tables and figures located by caption; all 7 references to them resolve
  sheath2015      5 tables and figures located by caption; all 9 references to them resolve
  deng2025        2 transcribed table rows match the OCR text (n taxa, prev. sum)

All quotes found verbatim (normalized) in their sources; all result numbers grounded;
all table and figure references resolve.
```

The open copy of Deng et al. is a scanned PDF. Its pages were read by OCR once (`pipeline/ocr_scanned.py`) and the recognized text is committed in `data/ocr/`, so the check runs anywhere. A quote passes when at least 94% of its characters match in order, which leaves room for OCR misreadings.

The test suite (`npm test`, 45 tests) checks:

- every study file against a JSON Schema, and every evidence link;
- the lens and difference rules;
- that each evidence stance agrees with the direction of its normalized result;
- that every statement has a place in its paper, and every cited table or figure was found;
- that the hierarchy grid accounts for all 248 expert-coded tests;
- that each transcribed table reproduces the totals its paper states: 8.5% retained, 1278 fish and 253 infected, and a ratio of 3.0.

`npm run smoke` drives the built site in a browser and checks 53 interactions, including keyboard use, broken links and a phone-sized screen. CI runs the quote check, the type check, the tests, the build and the browser test before each deployment (`.github/workflows/deploy.yml`).

## Extracted and processed material

| Path | Contents |
| --- | --- |
| `data/studies/*.json` | The curated H-O-C-E statements (quote, location, plain reading, stance), dimension profiles, normalized results, and the table values behind the charts |
| `data/hypothesis.json` | ERH definitions, the 11 formal variants (Wikidata IDs), the 7 lens rules, and the expert code grammar |
| `data/dimensions.json` | The 14 comparison dimensions and their kind: meaning, measurement or context |
| `data/anchors/*.json` | Generated highlight boxes and paragraph anchors (`pipeline/anchor_quotes.py`) |
| `data/floats/*.json` | Generated locations of the 15 tables and figures: page and caption box, or HTML anchor and caption text |
| `data/fulltext/pettersen2016.json` | Paragraph-level full text, tables and figures from the PMC JATS XML (`pipeline/jats_to_json.py`) |
| `data/ocr/deng2025.json` | OCR text layer of the scanned Deng et al. copy, with word positions (`pipeline/ocr_scanned.py`) |
| `data/hik/` | The 19 freshwater rows and the aggregate counts from the Hi Knowledge enemy release sheet (`pipeline/hik_extract.py`) |
| `data/schema/study.schema.json` | JSON Schema for a study file |
| `public/pages/`, `public/papers/` | Page images rendered from the open-access PDFs, and the Sheath PDF (CC BY) |

## Run locally

Requires Node 22 or later. Python 3.10 or later is needed only for the pipeline.

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # unit and data-integrity tests
npm run check        # type check
npm run build        # static site in dist/
npm run smoke        # browser test of the built site (Edge, or BROWSER_CHANNEL=chrome)
npm run screenshots  # regenerates docs/screenshots
```

The stack is Svelte 5, TypeScript and Vite. The site is fully static with hash routing, so it runs on GitHub Pages under any path. Charts are hand-written SVG, and there is no backend.

## Change a statement, or add a study

1. Edit `data/studies/<study>.json`. A statement needs a facet, an aspect, a plain reading, a verbatim quote and its section. Add the PDF page, and the table or figure if it cites one.
2. Run `python pipeline/anchor_quotes.py`. It finds the quote, writes its highlight boxes, and stops with a message if the quote is not in the source or sits on another page.
3. Run `npm test`. The schema, the links between results and evidence, and the stance of each finding are checked.

A fourth study needs its file in `data/studies/`, its open copy (a PDF in `public/papers/` with page images in `public/pages/`, or a JATS XML in `sources/`), its imports in `src/lib/data.ts`, its id in `src/lib/types.ts` and a colour in `src/lib/format.ts`. The paper map, the lens and the difference table read the list of studies. The H-O-C-E grid is laid out for three columns, and the Overview text and the Evidence charts are written per study, so those need editing by hand.

## Repository layout

```
data/            curated and generated data (see above)
pipeline/        Python: full-text conversion, OCR, quote and caption anchoring, expert-sheet extraction
src/lib/         data loading, lens rules, difference classifier, paper map, tour, router, text matching
src/views/       the seven views
src/components/  source drawer, page and paragraph viewers, paper map, tour, charts, cards
tests/           Vitest suites
scripts/         screenshot generation and browser test
```

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/02-tour.png" alt="The guided tour panel over the definition lens"></td>
    <td width="50%"><img src="docs/screenshots/03-grid.png" alt="The three studies side by side in the H-O-C-E grid, with matching statements lit"></td>
  </tr>
  <tr>
    <td valign="top">The guided tour, at the stop where one verdict changes with the definition</td>
    <td valign="top">The three studies side by side. A hovered statement lights up its counterparts</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/04-by-facet.png" alt="The evidence row of the grid with a stance on every finding"></td>
    <td width="50%"><img src="docs/screenshots/05-by-place.png" alt="The statements of each paper arranged from abstract to discussion"></td>
  </tr>
  <tr>
    <td valign="top">The evidence row, each finding marked as supporting, contradicting or neutral</td>
    <td valign="top">The same statements, placed where they sit in each paper</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/06-source-pdf.png" alt="Source panel showing a PDF page with the quoted passage highlighted"></td>
    <td width="50%"><img src="docs/screenshots/07-source-fulltext.png" alt="Source panel showing a paragraph of the full text with the quote highlighted"></td>
  </tr>
  <tr>
    <td valign="top">A statement opened on its PDF page, with the quote highlighted</td>
    <td valign="top">A quote highlighted in the open-access full text</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/08-source-scanned.png" alt="Source panel showing a scanned page with a highlight computed from OCR"></td>
    <td width="50%"><img src="docs/screenshots/09-table.png" alt="Source panel showing the page that carries Table 1"></td>
  </tr>
  <tr>
    <td valign="top">A quote found by OCR on a scanned page</td>
    <td valign="top">A cited table, opened on the page that carries it</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/10-lens-home-range.png" alt="Definition lens under the definition fewer enemies than at home"></td>
    <td width="50%"><img src="docs/screenshots/11-lens-invasion-success.png" alt="Definition lens under the 2024 wording of the hypothesis"></td>
  </tr>
  <tr>
    <td valign="top">Verdicts under the definition “fewer enemies than at home”</td>
    <td valign="top">Verdicts under the 2024 wording. Pettersen moves from not supported to mixed</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/12-differences.png" alt="Two studies compared dimension by dimension"></td>
    <td width="50%"><img src="docs/screenshots/13-evidence.png" alt="Charts and a table of the reported results"></td>
  </tr>
  <tr>
    <td valign="top">Two studies compared dimension by dimension, each difference classed as meaning, measurement or context</td>
    <td valign="top">The numbers the three papers report, redrawn on a common footing</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/14-expert-sheet.png" alt="Grid of the expert-coded tests with one cell selected, and the freshwater tests of that cell"></td>
    <td width="50%"><img src="docs/screenshots/15-dark.png" alt="The overview in the dark theme"></td>
  </tr>
  <tr>
    <td valign="top">The expert sheet as a hierarchy, with the cell that holds the three studies selected</td>
    <td valign="top">The overview in the dark theme</td>
  </tr>
</table>

On a phone the three studies stack, and a source fills the screen.

<table>
  <tr>
    <td width="33%"><img src="docs/screenshots/16-phone-overview.png" alt="The overview on a phone"></td>
    <td width="33%"><img src="docs/screenshots/17-phone-grid.png" alt="The H-O-C-E grid on a phone"></td>
    <td width="33%"><img src="docs/screenshots/18-phone-source.png" alt="A source opened on a phone"></td>
  </tr>
  <tr>
    <td valign="top">Overview</td>
    <td valign="top">H-O-C-E grid</td>
    <td valign="top">A source, opened on its page</td>
  </tr>
</table>

## References

- Heger T, Jeschke JM (2014). The enemy release hypothesis as a hierarchy of hypotheses. *Oikos* 123: 741–750. https://doi.org/10.1111/j.1600-0706.2013.01263.x
- Heger T, Jeschke JM, Bernard-Verdier M, Musseau CL, Mietchen D (2024). Hypothesis Description: Enemy Release Hypothesis. *Research Ideas and Outcomes* 10: e107393. https://doi.org/10.3897/rio.10.e107393
- Jeschke JM, Heger T (eds) (2018). *Invasion Biology: Hypotheses and Evidence*. CABI. https://doi.org/10.1079/9781780647647.0000
- Hi Knowledge, invasion biology hypothesis network and enemy release expert sheet. https://hi-knowledge.org/
- Sheath DJ, Williams CF, Reading AJ, Britton JR (2015). *Biological Invasions* 17: 2235–2246. https://doi.org/10.1007/s10530-015-0857-8
- Pettersen RA, Østbye K, Holmen J, Vøllestad LA, Mo TA (2016). *Parasites & Vectors* 9: 51. https://doi.org/10.1186/s13071-016-1306-y
- Deng B, Riccardi N, Nie P, Urbańska M, Marjomäki TJ, Andrzejewski W, Ożgo M, Nakamura K, Taskinen J (2025). *Ecography* e07847. https://doi.org/10.1002/ecog.07847

## AI-assisted tools

This project was built with the help of Claude (Anthropic), used through Claude Code. It was used to search the literature, draft the extraction and structuring of the H-O-C-E statements. A second pass with the same tool compared each plain reading with its quote and the surrounding text, and reviewed the interface code.

No quoted text is generated. Every quote is located in its open-access source by `pipeline/anchor_quotes.py`, which runs in CI, and every number in a result statement must appear in its evidence. The OCR text of the scanned paper comes from the recognizer built into Windows (Windows.Media.Ocr), not from a language model. Interpretations and coding decisions remain the author's responsibility.

## Limitations

- Three papers and one annotator. Where the experts coded a study too, both codes are shown.
- A plain reading is an interpretation. The quote beside it is the evidence, and the two can be compared on every card.
- Deng's quotes are checked against OCR text, not a publisher text layer.
- None of the three studies measures host performance, so the causal half of ERH is not evaluated here.

## Licences

The code is under the MIT licence. The curated data are CC BY 4.0. The papers and page images are reproduced under their own CC BY licences, with attribution. See [LICENSE](LICENSE).
