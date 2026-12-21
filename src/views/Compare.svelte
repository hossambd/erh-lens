<script lang="ts">
  import { studies, FACETS } from '../lib/data';
  import type { Facet, Item } from '../lib/types';
  import { STUDY_COLOR, VERDICT_TONE, expertTone, STANCES, STANCE_LABEL, STANCE_TONE } from '../lib/format';
  import { route } from '../lib/router.svelte';
  import { VERDICT_LABEL } from '../lib/lens';
  import { normalize } from '../lib/textmatch';
  import ItemCard from '../components/ItemCard.svelte';
  import StudyChip from '../components/StudyChip.svelte';
  import FacetBadge from '../components/FacetBadge.svelte';

  /** Display order of aspects inside a facet, so that like sits next to like. */
  const ASPECT_ORDER = [
    'definition', 'question', 'critique',
    'comparison', 'metric', 'baseline', 'sampling', 'standardization', 'test', 'covariates',
    'system', 'setting', 'introduction', 'habitat', 'parasites', 'genetics', 'limitation',
    'result', 'cited', 'verdict',
  ];

  /** One facet can be opened on its own from the URL: #/compare/E */
  const only = (['H', 'O', 'C', 'E'] as Facet[]).find((f) => f === route.param);
  let shown = $state<Record<Facet, boolean>>({ H: !only || only === 'H', O: !only || only === 'O', C: !only || only === 'C', E: !only || only === 'E' });
  $effect(() => {
    const f = (['H', 'O', 'C', 'E'] as Facet[]).find((x) => x === route.param);
    if (f) shown = { H: f === 'H', O: f === 'O', C: f === 'C', E: f === 'E' };
  });

  /** How each study's evidence statements stand to the hypothesis: the task's question for E. */
  const tallies = studies.map((s) =>
    STANCES.map((st) => ({ st, n: s.items.filter((i) => i.stance === st).length })).filter((t) => t.n > 0),
  );
  let mode = $state<'summary' | 'quote'>('summary');
  let query = $state('');
  let hover = $state<{ facet: Facet; aspect: string } | null>(null);

  const q = $derived(normalize(query));

  function cell(studyIdx: number, facet: Facet): Item[] {
    return studies[studyIdx].items
      .filter((i) => i.facet === facet)
      .filter((i) => !q || normalize(`${i.label} ${i.summary} ${i.quote} ${i.aspect}`).includes(q))
      .sort((a, b) => ASPECT_ORDER.indexOf(a.aspect) - ASPECT_ORDER.indexOf(b.aspect));
  }

  function stateOf(item: Item): 'idle' | 'match' | 'dim' {
    if (!hover || hover.facet !== item.facet) return 'idle';
    return hover.aspect === item.aspect ? 'match' : 'dim';
  }

  const total = $derived(
    FACETS.filter((f) => shown[f.key]).reduce((n, f) => n + studies.reduce((m, _, k) => m + cell(k, f.key).length, 0), 0),
  );
</script>

<div class="wrap page-head">
  <p class="eyebrow">Hypothesis · Operationalization · Context · Evidence</p>
  <h1>The three studies, facet by facet</h1>
  <p class="lead">
    Each card is one statement drawn from a paper and bound to the passage that supports it. Hover a card to light up
    its counterparts in the other two studies; click it to open the source, highlighted on the page. Evidence cards
    also say whether the finding supports the hypothesis, contradicts it, or is neutral.
  </p>
</div>

<div class="wrap controls">
  <div class="seg" role="group" aria-label="Facets shown">
    {#each FACETS as f (f.key)}
      <button aria-pressed={shown[f.key]} onclick={() => (shown[f.key] = !shown[f.key])}>
        {f.key} · {f.name}
      </button>
    {/each}
  </div>
  <div class="seg" role="group" aria-label="Card text">
    <button aria-pressed={mode === 'summary'} onclick={() => (mode = 'summary')}>Plain reading</button>
    <button aria-pressed={mode === 'quote'} onclick={() => (mode = 'quote')}>Verbatim quotes</button>
  </div>
  <label class="search">
    <span class="visually-hidden">Filter statements</span>
    <input type="search" placeholder="Filter, e.g. prevalence, host length, Table 2" bind:value={query} />
  </label>
  <span class="tiny muted count">{total} statements</span>
</div>

<div class="wrap grid-wrap">
  <div class="grid" role="table" aria-label="H-O-C-E comparison of three studies">
    <div class="row head" role="row">
      <div class="rail" role="columnheader"><span class="tiny muted">Facet</span></div>
      {#each studies as s (s.id)}
        <div class="colhead" role="columnheader" style:--c={STUDY_COLOR[s.id]}>
          <StudyChip study={s} size="lg" />
          <span class="sys small">{s.system.hosts} · {s.system.region}</span>
          <span class="verdicts">
            <span class="pill {VERDICT_TONE[s.verdict.authors]}">Authors: {VERDICT_LABEL[s.verdict.authors]}</span>
            <span class="pill {expertTone(s.verdict.expert.verdict)}">{s.verdict.expert.code}: {s.verdict.expert.verdict}</span>
          </span>
        </div>
      {/each}
    </div>

    {#each FACETS as f (f.key)}
      {#if shown[f.key]}
        <div class="row" role="row">
          <div class="rail" role="rowheader">
            <FacetBadge facet={f.key} size={34} />
            <span class="fname serif">{f.name}</span>
            <span class="fq small muted">{f.question}</span>
          </div>
          {#each studies as s, k (s.id)}
            <div class="cell" role="cell">
              {#if f.key === 'E' && !q}
                <div class="tally" aria-label="Evidence statements by stance">
                  <span class="tbar" aria-hidden="true">
                    {#each tallies[k] as t (t.st)}<i class={STANCE_TONE[t.st]} style:flex={t.n}></i>{/each}
                  </span>
                  <span class="tiny muted">
                    {tallies[k].map((t) => `${t.n} ${STANCE_LABEL[t.st].toLowerCase().replace(/s$/, t.n === 1 ? 's' : '')}`).join(' · ')}
                  </span>
                </div>
              {/if}
              {#each cell(k, f.key) as item (item.id)}
                <ItemCard
                  {item}
                  study={s}
                  showQuote={mode === 'quote'}
                  state={stateOf(item)}
                  onenter={() => (hover = { facet: item.facet, aspect: item.aspect })}
                  onleave={() => (hover = null)}
                />
              {:else}
                <p class="empty small muted">No statement matches.</p>
              {/each}
            </div>
          {/each}
        </div>
      {/if}
    {/each}
  </div>
</div>

<style>
  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    padding: 18px 0 14px;
  }
  .search {
    flex: 1 1 240px;
  }
  .search input {
    width: 100%;
    height: 38px;
    padding: 0 14px;
    border-radius: 999px;
    border: 1px solid var(--line-2);
    background: var(--surface);
    font: inherit;
    font-size: 13.5px;
    color: var(--ink);
  }
  .count {
    margin-left: auto;
  }
  @media (max-width: 1040px) {
    .grid-wrap {
      overflow-x: auto;
    }
    .row.head {
      position: static;
    }
    .rail {
      position: static;
    }
  }
  .grid {
    min-width: 980px;
    display: grid;
    gap: 0;
  }
  .row {
    display: grid;
    grid-template-columns: 170px repeat(3, minmax(0, 1fr));
    gap: 14px;
    padding: 16px 0;
    border-top: 1px solid var(--line);
  }
  .row.head {
    position: sticky;
    top: 60px;
    z-index: 5;
    background: color-mix(in srgb, var(--bg) 92%, transparent);
    backdrop-filter: blur(10px);
    border-top: 0;
    padding: 12px 0;
    border-bottom: 1px solid var(--line-2);
  }
  .colhead {
    display: grid;
    gap: 6px;
    padding: 4px 2px 2px 12px;
    border-left: 3px solid var(--c);
  }
  .sys {
    color: var(--ink-2);
  }
  .verdicts {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
  }
  .rail {
    display: grid;
    align-content: start;
    gap: 8px;
    position: sticky;
    top: 150px;
    align-self: start;
  }
  .fname {
    font-size: 19px;
    font-weight: 600;
  }
  .fq {
    line-height: 1.4;
  }
  .cell {
    display: grid;
    gap: 10px;
    align-content: start;
  }
  .empty {
    padding: 12px;
  }
  .tally {
    display: grid;
    gap: 5px;
    padding: 2px 2px 4px;
  }
  .tbar {
    display: flex;
    gap: 2px;
    height: 6px;
    border-radius: 3px;
    overflow: hidden;
  }
  .tbar i {
    background: var(--na);
    border-radius: 2px;
  }
  .tbar i.ok {
    background: var(--ok);
  }
  .tbar i.no {
    background: var(--no);
  }
</style>
