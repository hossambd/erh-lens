<script lang="ts">
  import { hypothesis, studies, variantByQid } from '../lib/data';
  import { judge, VERDICT_LABEL } from '../lib/lens';
  import { route, href } from '../lib/router.svelte';
  import { STUDY_COLOR, VERDICT_TONE, DIRECTION_GLYPH, DIRECTION_LABEL } from '../lib/format';
  import StudyChip from '../components/StudyChip.svelte';
  import type { LensVariant } from '../lib/types';

  const lens = hypothesis.lens;
  const selected = $derived(lens.find((v) => v.qid === route.param) ?? lens.find((v) => v.qid === hypothesis.defaultLens)!);
  const formal = $derived(variantByQid[selected.qid]);
  const judgements = $derived(studies.map((s) => ({ study: s, j: judge(s, selected) })));

  const matrix = lens.map((v) => ({ v, row: studies.map((s) => judge(s, v)) }));

  const MEASURE: Record<string, string> = { richness: 'enemy species', prevalence: 'prevalence', abundance: 'enemies per host' };
  const COMP: Record<string, string> = { HA: 'home vs away range', AN: 'invader vs natives' };
</script>

<div class="wrap page-head">
  <p class="eyebrow">Definition lens</p>
  <h1>Change the definition, and the verdicts change with it</h1>
  <p class="lead">
    Heger et al. (2024) list eleven formal variants of the enemy release hypothesis, each with a Wikidata identifier.
    Seven can be applied to these studies. When you pick one, each study’s normalized results are re-judged under its
    rule, and you can see exactly which results count and why the others are set aside.
  </p>
</div>

<div class="wrap layout">
  <nav class="variants" aria-label="Definitions">
    <p class="eyebrow">Comparative</p>
    {#each lens.filter((v) => variantByQid[v.qid].type === 'comparative') as v (v.qid)}
      {@render option(v)}
    {/each}
    <p class="eyebrow gapped">Causal</p>
    {#each lens.filter((v) => variantByQid[v.qid].type === 'causal') as v (v.qid)}
      {@render option(v)}
    {/each}
  </nav>

  <section class="main">
    <div class="card statement">
      <div class="triple serif" aria-label="Formal statement">
        <span class="part subj">{formal.subject}</span>
        <span class="rel">{formal.relation}</span>
        <span class="part obj">{formal.object}</span>
      </div>
      <p class="plain">{selected.plain}</p>
      <div class="meta">
        <span class="tag">{formal.type}</span>
        <a class="tag code" href="https://www.wikidata.org/wiki/{formal.qid}" target="_blank" rel="noopener">{formal.qid} ↗</a>
        <span class="tag">based on {formal.basedOn}</span>
      </div>
      <div class="rule small">
        <span class="muted">Counts as a test</span>
        <span class="tag">{selected.rule.comparisons.map((c) => COMP[c]).join(' or ')}</span>
        <span class="tag">{selected.rule.measures.map((m) => MEASURE[m]).join(', ')}</span>
        <span class="tag">{selected.rule.enemySets ? `${selected.rule.enemySets.join(', ')} enemies only` : 'any enemies'}</span>
        {#if selected.rule.requireAbsent}<span class="tag strong">enemies must be absent</span>{/if}
        {#if selected.rule.outcome}<span class="tag strong">needs {selected.rule.outcome}</span>{/if}
      </div>
    </div>

    <div class="judgements">
      {#each judgements as { study, j } (study.id)}
        <article class="card judge" style:--c={STUDY_COLOR[study.id]}>
          <header>
            <StudyChip {study} />
            {#key selected.qid}
              <span class="verdict {VERDICT_TONE[j.enemy]}">{VERDICT_LABEL[j.enemy]}</span>
            {/key}
          </header>
          {#if j.outcome && j.enemy !== 'not-tested'}
            <p class="outcome tiny">enemy side only · <strong>{j.outcome} not measured</strong></p>
          {/if}
          <p class="explain small">{j.explanation}</p>

          {#if j.matched.length}
            <p class="sub tiny">Counted</p>
            <ul class="results">
              {#each j.matched as m (m.result.id)}
                <li>
                  <a href={href('lens', selected.qid, m.result.evidence[0])} class:isrel={m.release}>
                    <span class="glyph" title={DIRECTION_LABEL[m.result.direction]}>{DIRECTION_GLYPH[m.result.direction]}</span>
                    <span>{m.result.text}</span>
                  </a>
                </li>
              {/each}
            </ul>
          {/if}
          {#if j.excluded.length}
            <details>
              <summary class="tiny">Set aside by this definition ({j.excluded.length})</summary>
              <ul class="results excluded">
                {#each j.excluded as x (x.result.id)}
                  <li>
                    <a href={href('lens', selected.qid, x.result.evidence[0])}>
                      <span class="glyph">{DIRECTION_GLYPH[x.result.direction]}</span>
                      <span>{x.result.text} <em class="muted">Set aside because it {x.reason}.</em></span>
                    </a>
                  </li>
                {/each}
              </ul>
            </details>
          {/if}
        </article>
      {/each}
    </div>

    <div class="card matrix-card">
      <div class="mhead">
        <h2 class="serif">All definitions at once</h2>
        <p class="small muted">Enemy-side verdict for each study. Hatched cells need an outcome none of the studies measured.</p>
      </div>
      <div class="table-scroll">
        <table class="matrix">
          <thead>
            <tr>
              <th scope="col">Definition</th>
              {#each studies as s (s.id)}<th scope="col"><StudyChip study={s} size="sm" /></th>{/each}
            </tr>
          </thead>
          <tbody>
            {#each matrix as { v, row } (v.qid)}
              <tr class:sel={v.qid === selected.qid}>
                <th scope="row"><a href={href('lens', v.qid)}>{v.short}<span class="code muted qid">{v.qid}</span></a></th>
                {#each row as j, k (k)}
                  <td>
                    <a class="cellv {VERDICT_TONE[j.enemy]}" class:hatch={j.outcomeUntested && j.enemy !== 'not-tested'} href={href('lens', v.qid)}>
                      {VERDICT_LABEL[j.enemy]}
                    </a>
                  </td>
                {/each}
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
      <p class="tiny muted">
        Rules live in <span class="code">src/lib/lens.ts</span>; the normalized results are in each study file under
        <span class="code">results</span>, each linked to its quoted evidence.
      </p>
    </div>
  </section>
</div>

{#snippet option(v: LensVariant)}
  <a class="opt" class:on={v.qid === selected.qid} href={href('lens', v.qid)} aria-current={v.qid === selected.qid ? 'true' : undefined}>
    <span class="oname">{v.short}</span>
    <span class="omini">
      {#each studies as s (s.id)}
        {@const j = judge(s, v)}
        <i class="dot {VERDICT_TONE[j.enemy]}" title="{s.label}: {VERDICT_LABEL[j.enemy]}"></i>
        <span class="visually-hidden">{s.label} {VERDICT_LABEL[j.enemy].toLowerCase()}.</span>
      {/each}
      <span class="code tiny muted">{v.qid}</span>
    </span>
  </a>
{/snippet}

<style>
  .layout {
    display: grid;
    grid-template-columns: 270px 1fr;
    gap: 28px;
    padding-top: 22px;
    align-items: start;
  }
  .variants {
    position: sticky;
    top: 80px;
    display: grid;
    gap: 6px;
  }
  .gapped {
    margin-top: 12px;
  }
  .opt {
    position: relative; /* keeps the hidden verdict labels inside the scrolling row on a phone */
    display: grid;
    gap: 5px;
    padding: 11px 13px;
    border-radius: 12px;
    border: 1px solid var(--line);
    background: var(--surface);
    text-decoration: none;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .opt:hover {
    border-color: var(--line-2);
  }
  .opt.on {
    border-color: var(--ink);
    box-shadow: var(--shadow);
  }
  .oname {
    font-weight: 620;
    font-size: 14px;
  }
  .omini {
    display: flex;
    gap: 5px;
    align-items: center;
  }
  .omini .code {
    margin-left: auto;
  }
  /* Full, half, empty and dash: the mark reads without its colour. */
  .dot {
    --tone: var(--na);
    box-sizing: border-box;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    border: 1.6px solid var(--tone);
    background: var(--tone);
  }
  .dot.mixed {
    background: linear-gradient(90deg, var(--tone) 50%, transparent 50%);
  }
  .dot.no {
    background: transparent;
  }
  .dot.na {
    height: 0;
    border-width: 1.6px 0 0;
    border-radius: 0;
    background: transparent;
  }
  .ok {
    --tone: var(--ok);
  }
  .mixed {
    --tone: var(--mixed);
  }
  .no {
    --tone: var(--no);
  }
  .na {
    --tone: var(--na);
  }
  .main {
    display: grid;
    gap: 18px;
  }
  .statement {
    padding: 24px;
    display: grid;
    gap: 14px;
  }
  .triple {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    font-size: clamp(20px, 2.4vw, 27px);
    line-height: 1.25;
  }
  .part {
    padding: 4px 12px;
    border-radius: 10px;
    background: var(--bg-2);
    border: 1px solid var(--line);
  }
  .rel {
    font-style: italic;
    color: var(--ink-3);
    font-size: 0.8em;
  }
  .plain {
    color: var(--ink-2);
    font-size: 15.5px;
  }
  .meta,
  .rule {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
  }
  .meta a {
    text-decoration: none;
  }
  .tag.strong {
    background: color-mix(in srgb, var(--mixed) 14%, transparent);
    border-color: color-mix(in srgb, var(--mixed) 35%, transparent);
    color: var(--ink);
  }
  .judgements {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 14px;
  }
  .judge {
    padding: 18px;
    display: grid;
    gap: 10px;
    align-content: start;
    border-top: 3px solid var(--c);
  }
  .judge header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }
  .verdict {
    font-family: var(--serif);
    font-size: 21px;
    font-weight: 600;
    color: var(--tone);
    animation: pop 0.35s var(--ease);
  }
  @keyframes pop {
    from {
      opacity: 0;
      transform: translateY(5px) scale(0.98);
    }
  }
  .outcome {
    padding: 6px 9px;
    border-radius: 8px;
    background: var(--bg-2);
    color: var(--ink-2);
  }
  .explain {
    color: var(--ink-2);
  }
  .sub {
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  .results {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 6px;
  }
  .results a {
    display: grid;
    grid-template-columns: 22px 1fr;
    gap: 6px;
    font-size: 13px;
    line-height: 1.4;
    text-decoration: none;
    padding: 7px 8px;
    border-radius: 8px;
    background: var(--surface-2);
    border: 1px solid var(--line);
  }
  .results a:hover {
    border-color: var(--line-2);
  }
  .glyph {
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    border-radius: 6px;
    background: var(--bg-2);
    font-weight: 700;
    font-size: 13px;
  }
  .results a.isrel .glyph {
    background: color-mix(in srgb, var(--ok) 18%, transparent);
    color: var(--ok);
  }
  .excluded a {
    opacity: 0.75;
  }
  details summary {
    cursor: pointer;
    color: var(--ink-3);
    margin-bottom: 6px;
  }
  .matrix-card {
    padding: 22px;
    display: grid;
    gap: 12px;
  }
  .mhead {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    flex-wrap: wrap;
  }
  h2 {
    font-size: 20px;
    font-weight: 600;
  }
  .table-scroll {
    overflow-x: auto;
  }
  .matrix {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0 4px;
    font-size: 13.5px;
  }
  .matrix th {
    text-align: left;
    font-weight: 600;
    padding: 4px 10px;
  }
  .matrix tbody th a {
    text-decoration: none;
  }
  .qid {
    margin-left: 8px;
    font-size: 11px;
  }
  .matrix tr.sel th,
  .matrix tr.sel td {
    background: var(--bg-2);
  }
  .matrix tr.sel th {
    border-radius: 8px 0 0 8px;
  }
  .matrix tr.sel td:last-child {
    border-radius: 0 8px 8px 0;
  }
  .matrix td {
    padding: 3px 6px;
  }
  .cellv {
    display: block;
    text-align: center;
    padding: 6px 8px;
    border-radius: 7px;
    font-weight: 600;
    font-size: 12.5px;
    text-decoration: none;
    color: var(--tone);
    background: color-mix(in srgb, var(--tone) 13%, transparent);
    border: 1px solid color-mix(in srgb, var(--tone) 30%, transparent);
  }
  .cellv.hatch {
    background-image: repeating-linear-gradient(
      -45deg,
      transparent 0 5px,
      color-mix(in srgb, var(--tone) 14%, transparent) 5px 7px
    );
  }
  @media (max-width: 1000px) {
    .layout {
      grid-template-columns: 1fr;
    }
    .variants {
      position: static;
      grid-auto-flow: column;
      grid-auto-columns: minmax(210px, 1fr);
      overflow-x: auto;
      padding-bottom: 6px;
      scroll-snap-type: x mandatory;
    }
    .variants .eyebrow {
      display: none;
    }
    .opt {
      scroll-snap-align: start;
    }
    .judgements {
      grid-template-columns: 1fr;
    }
  }
</style>
