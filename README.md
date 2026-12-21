# ERH Lens: one hypothesis, three freshwater studies

**Live app: https://hossambd.github.io/erh-lens/** · [start with the 2-minute tour](https://hossambd.github.io/erh-lens/#/overview?tour=1)

ERH Lens is an interactive comparison of how three freshwater studies interpret, operationalize and test the **enemy release hypothesis**, structured by the H-O-C-E framework (Hypothesis, Operationalization, Context, Evidence). Each of its 64 statements is a verbatim quote, traced to the passage, table or figure it comes from and highlighted on the page. Submitted for the EcoAIRE candidate screening task (TIB, Ref. 44/2026).

![Overview](docs/screenshots/01-overview.png)

## The finding in three sentences

Three studies compare a host's native and introduced populations and reach three verdicts: partial support, no support, support. The Hi Knowledge experts gave two of them the same code (HAI) and different verdicts. Most of the disagreement is about **meaning**, not measurement: which enemies count, and whether "release" means losing parasite species or carrying a lighter parasite load.

## What the app shows

| View | What you can do |
| --- | --- |
| **Tour** | Follow seven stops through the argument. Each stop is a real view of the app, so you can leave the tour at any point and keep exploring. |
| **Overview** | See the hypothesis (2012 and 2024 definitions), where each study sits on the causal chain, and each study's verdict from its authors and from the Hi Knowledge experts. |
| **H · O · C · E** | Read the three studies side by side, facet by facet. Hover a statement to light up its counterparts in the other studies; click it to open the source with the passage highlighted. Each evidence statement is marked as supporting the hypothesis, contradicting it, or neutral. |
| **Definition lens** | Pick one of seven formal ERH variants (Heger et al. 2024, with Wikidata IDs). Each study's results are re-judged under that variant's rule, with every counted and excluded result explained. |
| **Differences** | Compare the studies on 14 dimensions, each classified as a difference in **meaning**, **measurement** or **context**, with per-pair counts. |
| **Evidence** | See each paper's own data redrawn (host species, populations, prevalences), plus a ledger of every normalized result. |
| **Expert sheet** | See the 248 expert-coded ERH tests as a hierarchy of sub-hypotheses (what is compared × which indicator). Click a cell to list its freshwater tests. |
| **Method** | Read the method, data model, licences and AI disclosure. |

Every view and every open passage has its own URL, for example `#/lens/Q122204692`, `#/compare/E?item=deng2025.e.lost` or `#/sheet/HA-I`.

## Where each task requirement is met

| The task asks for | Where to find it |
| --- | --- |
| One hypothesis from the Hi Knowledge network, with its expert sheet explored | **Overview** explains the hypothesis. **Expert sheet** shows all 248 coded tests and the 19 freshwater rows. |
| Three freshwater studies that differ in how the hypothesis is interpreted, measured or tested | [The hypothesis and the studies](#the-hypothesis-and-the-studies), and the **Overview** cards |
| Where the information appears: text, figures, tables | Every statement names its section, printed page, table and figure, and opens on that page |
| The H-O-C-E framework | **H · O · C · E**: four rows, three columns, 64 statements; evidence marked supports / contradicts / neutral |
| Meaningful interactions, and links or precise references | Tour, hover alignment, text filter, source drawer, definition lens, pair selector, clickable hierarchy; links to the PDF page, the full text and the DOI |
| How the studies operationalize the hypothesis differently | **Differences**, measurement rows; **Evidence** |
| Measurement differences told apart from differences in meaning | **Differences** (each dimension has a fixed kind) and **Definition lens** (same results, seven definitions) |
| Public URL, screenshots, references, extracted material | This README |
| Methodology, one page at most | [METHODOLOGY.md](METHODOLOGY.md) |
| AI disclosure | [AI-assisted tools](#ai-assisted-tools) |

## The hypothesis and the studies

**Enemy release hypothesis.** The 2012 definition in the Hi Knowledge network reads "the absence of enemies in the exotic range is a cause of invasion success". [Heger et al. 2024](https://doi.org/10.3897/rio.10.e107393) revise it to "a reduced pressure by enemies in the non-native range contributes to invasion success".

| Study | System | Design | Authors' verdict | Expert code |
| --- | --- | --- | --- | --- |
| Sheath, Williams, Reading & Britton 2015. *Biological Invasions* 17: 2235–2246. [doi:10.1007/s10530-015-0857-8](https://doi.org/10.1007/s10530-015-0857-8) | 7 non-native fishes, England and Wales | Native-range literature vs introduced-range surveys | Partial ("aspects of enemy release") | HAI, Supported |
| Pettersen, Østbye, Holmen, Vøllestad & Mo 2016. *Parasites & Vectors* 9: 51. [doi:10.1186/s13071-016-1306-y](https://doi.org/10.1186/s13071-016-1306-y) | Minnow, 14 native and 29 introduced populations, Norway | Own sampling of one translocated species | "No support" | HAI, Undecided |
| Deng, Riccardi, Nie, Urbańska, Marjomäki, Andrzejewski, Ożgo, Nakamura & Taskinen 2025. *Ecography* e07847. [doi:10.1002/ecog.07847](https://doi.org/10.1002/ecog.07847) | 2 invasive bivalves, China vs Europe | Own sampling in both ranges | Supports "one aspect" | Not in the sheet; coded here as HAI, Supported |

## Findings

1. **What counts as an enemy.** Sheath's fishes kept only 16 of 188 native-range parasite species (8.5%). Counting the local parasites they acquired, their totals match the native range. The same data support or contradict ERH depending on which enemies count.
2. **What counts as release.** Pettersen's introduced minnows carry the same four *Gyrodactylus* species but about half as many worms per fish (0.35 vs 0.64). The authors define release as species loss, so this does not count. Under the 2024 "reduced pressure" definition, it does.
3. **How strong the claim is.** All three studies test only the enemy-loss link. None measures performance or invasion success. In the expert sheet, 22% of performance tests support ERH, against 48% of infestation tests.
4. **Where the studies sit.** All three test the same sub-hypothesis, home vs away × infestation. It is among the best-supported cells of the hierarchy (60% of 42 tests), and they still disagree.

Differences in **measurement** are real but secondary: literature vs own sampling, effort correction vs rarefaction vs bootstrap, and covariates such as host heterozygosity or host length.

## Methodology

See **[METHODOLOGY.md](METHODOLOGY.md)** (one page). In short:

1. Every statement is a verbatim quote with a location.
2. Results are normalized so that any definition can be applied to them.
3. A pipeline verifies every quote against its open-access source on every build.

## Provenance and verification

```bash
pip install -r pipeline/requirements.txt
python pipeline/anchor_quotes.py --check
```

```
Quote anchoring (check only)
  deng2025        21/21 quotes anchored via OCR text layer of the scanned PDF (18 exact, 3 within OCR tolerance)
  pettersen2016   22/22 quotes anchored via full-text paragraph
  sheath2015      21/21 quotes anchored via PDF text layer
  deng2025        2 transcribed table rows match the OCR text (n taxa, prev. sum)

All quotes found verbatim (normalized) in their sources; all result numbers grounded.
```

The open copy of Deng et al. is a scanned PDF. Its pages were read by OCR once (`pipeline/ocr_scanned.py`) and the recognized text is committed in `data/ocr/`, so the check runs anywhere. A quote passes when at least 94% of its characters match in order, which leaves room for OCR misreadings.

The test suite (`npm test`, 32 tests) checks:

- every study file against a JSON Schema, and every evidence link;
- the lens and difference rules;
- that each evidence stance agrees with the direction of its normalized result;
- that the hierarchy grid accounts for all 248 expert-coded tests;
- that each transcribed table reproduces the totals its paper states: 8.5% retained, 1278 fish and 253 infected, and a 3.0× ratio.

`npm run smoke` drives the built site in a browser and checks 26 interactions. CI runs the quote check, the type check, the tests and the build before each deployment (`.github/workflows/deploy.yml`).

## Extracted and processed material

| Path | Contents |
| --- | --- |
| `data/studies/*.json` | The curated H-O-C-E statements (quote, location, plain reading, stance), dimension profiles, normalized results, and the table values behind the charts |
| `data/hypothesis.json` | ERH definitions, the 11 formal variants (Wikidata IDs), the 7 lens rules, and the expert code grammar |
| `data/dimensions.json` | The 14 comparison dimensions and their kind: meaning, measurement or context |
| `data/anchors/*.json` | Generated highlight boxes and paragraph anchors (`pipeline/anchor_quotes.py`) |
| `data/fulltext/pettersen2016.json` | Paragraph-level full text from the PMC JATS XML (`pipeline/jats_to_json.py`) |
| `data/ocr/deng2025.json` | OCR text layer of the scanned Deng et al. copy, with word positions (`pipeline/ocr_scanned.py`) |
| `data/hik/` | The 19 freshwater rows and the aggregate counts from the Hi Knowledge enemy release sheet (`pipeline/hik_extract.py`) |
| `data/schema/study.schema.json` | JSON Schema for a study file |
| `public/pages/`, `public/papers/` | Page images rendered from the open-access PDFs, and the Sheath PDF (CC BY) |

## Run locally

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # unit and data-integrity tests
npm run build        # static site in dist/
npm run smoke        # browser smoke test of the key interactions (after a build)
npm run screenshots  # regenerates docs/screenshots with a local Edge or Chrome
```

The stack is Svelte 5, TypeScript and Vite. The site is fully static with hash routing, so it runs on GitHub Pages under any path. Charts are hand-written SVG, and there is no backend.

## Repository layout

```
data/        curated and generated data (see above)
pipeline/    Python: full-text conversion, OCR, quote anchoring and verification, expert-sheet extraction
src/lib/     data loading, lens rules, difference classifier, tour, router, text matching
src/views/   the seven views
src/components/  source drawer, page and paragraph viewers, tour, charts, cards
tests/       Vitest suites
scripts/     screenshot generation and browser smoke test
```

## Screenshots

| | |
| --- | --- |
| ![Guided tour](docs/screenshots/11-tour.png) | ![H-O-C-E comparison](docs/screenshots/02-compare.png) |
| ![Evidence marked as supporting, contradicting or neutral](docs/screenshots/12-evidence-stance.png) | ![Source highlighted on the page](docs/screenshots/03-source-page.png) |
| ![Source highlighted in the full text](docs/screenshots/04-source-fulltext.png) | ![Source highlighted on a scanned page](docs/screenshots/13-source-scanned.png) |
| ![Definition lens](docs/screenshots/05-lens.png) | ![Differences](docs/screenshots/06-differences.png) |
| ![Evidence](docs/screenshots/07-evidence.png) | ![Expert sheet as a hierarchy](docs/screenshots/08-sheet.png) |
| ![Mobile](docs/screenshots/09-mobile.png) | ![Dark mode](docs/screenshots/10-dark.png) |

## References

- Heger T, Jeschke JM (2014). The enemy release hypothesis as a hierarchy of hypotheses. *Oikos* 123: 741–750. https://doi.org/10.1111/j.1600-0706.2013.01263.x
- Heger T, Jeschke JM, Bernard-Verdier M, Musseau CL, Mietchen D (2024). Hypothesis Description: Enemy Release Hypothesis. *Research Ideas and Outcomes* 10: e107393. https://doi.org/10.3897/rio.10.e107393
- Jeschke JM, Heger T (eds) (2018). *Invasion Biology: Hypotheses and Evidence*. CABI. https://doi.org/10.1079/9781780647647.0000
- Hi Knowledge, invasion biology hypothesis network and enemy release expert sheet. https://hi-knowledge.org/
- Sheath DJ, Williams CF, Reading AJ, Britton JR (2015). *Biological Invasions* 17: 2235–2246. https://doi.org/10.1007/s10530-015-0857-8
- Pettersen RA, Østbye K, Holmen J, Vøllestad LA, Mo TA (2016). *Parasites & Vectors* 9: 51. https://doi.org/10.1186/s13071-016-1306-y
- Deng B, Riccardi N, Nie P, Urbańska M, Marjomäki TJ, Andrzejewski W, Ożgo M, Nakamura K, Taskinen J (2025). *Ecography* e07847. https://doi.org/10.1002/ecog.07847

## AI-assisted tools

This project was built with the help of **Claude (Anthropic), used through Claude Code**. It was used to search the literature, draft the extraction and structuring of the H-O-C-E statements, and write the application, pipeline and tests.

No quoted text is generated. Every quote is located in its open-access source by `pipeline/anchor_quotes.py`, which runs in CI, and every number in a result statement must appear in its evidence. The OCR text of the scanned paper comes from the recognizer built into Windows (Windows.Media.Ocr), not from a language model. Interpretations and coding decisions remain the author's responsibility.

## Licences

The code is under the MIT licence. The curated data are CC BY 4.0. The papers and page images are reproduced under their own CC BY licences, with attribution. See [LICENSE](LICENSE).
