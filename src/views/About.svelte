<script lang="ts">
  import { studies } from '../lib/data';
  import { citation } from '../lib/format';
  import { REPO_URL } from '../lib/config';
  import { href } from '../lib/router.svelte';
  import StudyChip from '../components/StudyChip.svelte';

  const counts = studies.map((s) => ({ s, items: s.items.length, results: s.results.length }));
  const totalItems = counts.reduce((n, c) => n + c.items, 0);
</script>

<div class="wrap page-head">
  <p class="eyebrow">Method</p>
  <h1>How this was built, and how to check it</h1>
  <p class="lead">
    {totalItems} statements, each bound to a verbatim quote and a precise location, organised by the H-O-C-E framework
    and checked automatically against the open-access sources.
  </p>
</div>

<div class="wrap cols">
  <article class="prose">
    <h2 class="serif">1. Choosing the hypothesis</h2>
    <p>
      The enemy release hypothesis (ERH) comes from the
      <a href="https://hi-knowledge.org/" target="_blank" rel="noopener">Hi Knowledge</a> invasion biology network. It
      is the EcoAIRE project’s own worked example, its expert sheet codes 248 tests (19 freshwater) within a
      <a href="https://doi.org/10.1111/j.1600-0706.2013.01263.x" target="_blank" rel="noopener">hierarchy of sub-hypotheses</a>,
      and its meaning is formally contested. <a href="https://doi.org/10.3897/rio.10.e107393" target="_blank" rel="noopener">Heger et al. (2024)</a>
      revise its definition and list eleven formal variants with Wikidata identifiers. That gives a machine-readable
      anchor for “meaning”.
    </p>

    <h2 class="serif">2. Choosing the studies</h2>
    <p>
      Three freshwater studies that share one design, a comparison of a host’s native and introduced populations,
      but reach three different verdicts. Two are in the expert sheet with the same code (HAI) and different verdicts;
      the third (2025) postdates it and is coded here with the experts’ scheme. All three are open access under CC BY,
      so passages can be shown on the page.
    </p>

    <h2 class="serif">3. Extracting H, O, C and E</h2>
    <p>
      Each paper was read in full. Every statement records its facet, an alignment key (“aspect”), a one-line plain
      reading, a verbatim quote and its location (section, printed page, table or figure). Each evidence finding also
      records whether it supports the prediction of fewer enemies in the new range, contradicts it, or is neutral.
      The authors’ own verdicts are kept apart. Results are also stored in a normalized form (comparison, measure, enemy set, direction), so that any
      definition of the hypothesis can be applied to them.
    </p>

    <h2 class="serif">4. Verifying provenance</h2>
    <p>
      <span class="code">pipeline/anchor_quotes.py</span> locates every quote in its source after normalizing
      whitespace, hyphenation, quotation marks and ligatures. For Sheath et al. it finds the quote in the PDF text
      layer and computes highlight boxes from word positions. For Pettersen et al. it finds the paragraph in the PMC
      full text. The open copy of Deng et al. is a scanned PDF, so its pages were first read by OCR
      (<span class="code">pipeline/ocr_scanned.py</span>); a quote is accepted when at least 94% of its characters
      match in order, which allows for OCR misreadings, and the two hand-transcribed rows of Table 2 are re-read in
      the OCR text. The script also finds each table and figure by its caption, so that a cited table opens on its
      own page. It fails if a quote is missing or sits on a different page than curated, if a statement cites a
      table or figure the source does not contain, or if a number in a result does not appear in its evidence. It
      runs in CI on every push.
    </p>

    <h2 class="serif">5. Meaning vs measurement</h2>
    <p>
      Each study is profiled on fourteen dimensions, and each dimension’s kind is fixed in advance. What counts as an enemy,
      what “release” means, causal vs comparative claim and the comparison made are <strong>meaning</strong>; metric,
      baseline, sample-size correction, covariates and level are <strong>measurement</strong>; taxon, region,
      introduction distance, parasite life cycles and habitat are <strong>context</strong>. The
      <a href={href('lens')}>definition lens</a> makes the meaning test empirical. Judged under seven formal variants,
      the same results give different verdicts.
    </p>

    <h2 class="serif">Limitations</h2>
    <ul>
      <li>Three papers and a single annotator. Where the experts also coded a study, both codes are shown.</li>
      <li>A plain reading is an interpretation. The quote beside it is the evidence, and both are on every card.</li>
      <li>The Deng et al. quotes are checked against OCR text, not a publisher text layer. Eighteen of the 21 match exactly, and 3 within the OCR tolerance.</li>
      <li>None of the three studies measures host performance, so the causal half of ERH is not evaluated here.</li>
    </ul>
  </article>

  <aside class="side">
    <div class="card box">
      <h3>Data in this app</h3>
      <ul class="stats">
        {#each counts as c (c.s.id)}
          <li><StudyChip study={c.s} size="sm" /><span>{c.items} statements · {c.results} results</span></li>
        {/each}
      </ul>
      <p class="tiny muted">All data are plain JSON in <span class="code">data/</span>, validated against a JSON Schema in the test suite.</p>
    </div>

    <div class="card box">
      <h3>AI-assisted tools</h3>
      <p class="small">
        This project was built with the help of Claude (Anthropic), used through Claude Code. It was used to search the
        literature, draft the extraction and structuring of the H-O-C-E statements. A second pass with the same tool
        compared each plain reading with its quote and the surrounding text, and reviewed the interface code. No quote
        is generated. Every one is located verbatim in its source by the provenance check, which runs on every build.
        Interpretations and coding remain the author’s responsibility.
      </p>
    </div>

    <div class="card box">
      <h3>Sources and licences</h3>
      <ul class="refs small">
        {#each studies as s (s.id)}
          <li>{citation(s)} <span class="muted">({s.license})</span></li>
        {/each}
      </ul>
      <p class="tiny muted">
        Page images are rendered from the open-access copies and shown with attribution under their CC BY licences.
        Expert codes come from the Hi Knowledge file Hi-K_Enemy_release.xlsx, whose 19 freshwater rows and aggregate
        counts are reproduced.
      </p>
    </div>

    <a class="btn primary" href={REPO_URL} target="_blank" rel="noopener">Source code and data ↗</a>
  </aside>
</div>

<style>
  .cols {
    display: grid;
    grid-template-columns: 1.5fr 1fr;
    gap: 40px;
    padding-top: 24px;
    align-items: start;
  }
  .prose {
    display: grid;
    gap: 12px;
    max-width: 70ch;
  }
  .prose h2 {
    font-size: 21px;
    font-weight: 600;
    margin-top: 14px;
  }
  .prose p,
  .prose li {
    color: var(--ink-2);
    line-height: 1.7;
  }
  .prose ul {
    margin: 0;
    padding-left: 20px;
    display: grid;
    gap: 6px;
  }
  .side {
    display: grid;
    gap: 14px;
    position: sticky;
    top: 80px;
  }
  .box {
    padding: 18px 20px;
    display: grid;
    gap: 10px;
  }
  h3 {
    font-size: 14px;
    font-weight: 700;
  }
  .stats,
  .refs {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 8px;
  }
  .stats li {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    font-size: 13px;
  }
  .refs li {
    line-height: 1.5;
    color: var(--ink-2);
  }
  @media (max-width: 900px) {
    .cols {
      grid-template-columns: 1fr;
    }
    .side {
      position: static;
    }
  }
</style>
