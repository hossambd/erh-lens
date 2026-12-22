<script lang="ts">
  import { hik, hypothesis, studies, studyById } from '../lib/data';
  import { expertTone, STUDY_COLOR, shortAuthors } from '../lib/format';
  import { href, route } from '../lib/router.svelte';
  import StudyChip from '../components/StudyChip.svelte';

  const VERDICTS = ['Supported', 'Undecided', 'Questioned'] as const;
  const INDICATORS = [
    { key: 'I', label: 'Infestation', question: 'Are there fewer enemies?' },
    { key: 'D', label: 'Damage', question: 'Do enemies do less harm?' },
    { key: 'P', label: 'Performance', question: 'Does the invader do better?' },
  ] as const;
  const COMPARISONS = [
    { key: 'HA', label: 'Home vs away', detail: 'one species, native vs invaded range' },
    { key: 'AN', label: 'Aliens vs natives', detail: 'invader vs native species, same place' },
    { key: 'INi', label: 'Invasive vs non-invasive', detail: 'among introduced species' },
    { key: 'A', label: 'Aliens only', detail: 'no comparison group' },
  ] as const;

  type Counts = Record<string, number>;
  function stat(counts: Counts | undefined) {
    const total = VERDICTS.reduce((s, v) => s + (counts?.[v] ?? 0), 0);
    return {
      total,
      share: total ? (counts?.Supported ?? 0) / total : 0,
      parts: VERDICTS.map((v) => ({ v, n: counts?.[v] ?? 0, share: total ? (counts?.[v] ?? 0) / total : 0 })),
    };
  }
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  const sum = (list: (Counts | undefined)[]) => {
    const out: Counts = {};
    for (const c of list) for (const [k, n] of Object.entries(c ?? {})) out[k] = (out[k] ?? 0) + n;
    return out;
  };

  /** All habitats or freshwater only: the same grid, two scopes. */
  let scope = $state<'all' | 'freshwater'>('all');
  const cells = $derived(scope === 'all' ? hik.summary.byCell : hik.summary.byCellFreshwater);
  const rowTotal = (c: string) => stat(sum(INDICATORS.map((i) => cells[c]?.[i.key])));
  const colTotal = (i: string) => stat(sum(COMPARISONS.map((c) => cells[c.key]?.[i])));
  const grand = $derived(stat(sum(COMPARISONS.flatMap((c) => INDICATORS.map((i) => cells[c.key]?.[i.key])))));

  const all = hik.summary.byCell;
  const ourCell = stat(all.HA.I);
  const perf = stat(sum(COMPARISONS.map((c) => all[c.key]?.P)));
  const inf = stat(sum(COMPARISONS.map((c) => all[c.key]?.I)));

  /** The selected cell lives in the URL: #/sheet/HA-I */
  const selected = $derived.by(() => {
    const [c, i] = route.param.split('-');
    return COMPARISONS.some((x) => x.key === c) && INDICATORS.some((x) => x.key === i) ? { c, i } : null;
  });
  const isOn = (c: string, i: string) => selected?.c === c && selected?.i === i;
  const rows = $derived(hik.freshwater.filter((r) => !selected || (r.comparison === selected.c && r.indicator === selected.i)));
  const showDeng = $derived(!selected || isOn('HA', 'I'));
  const selectedLabel = $derived(
    selected
      ? `${COMPARISONS.find((c) => c.key === selected.c)!.label.toLowerCase()} × ${INDICATORS.find((i) => i.key === selected.i)!.label.toLowerCase()}`
      : '',
  );

  function ours(r: { authors: string; year: string }) {
    if (r.authors.startsWith('Sheath') && r.year === '2015') return studyById.sheath2015;
    if (r.authors.startsWith('Pettersen') && r.year === '2016') return studyById.pettersen2016;
    return null;
  }
  const deng = studyById.deng2025;
</script>

<div class="wrap page-head">
  <p class="eyebrow">Hi Knowledge expert sheet</p>
  <h1>How the experts coded {hik.summary.rows} tests of the hypothesis</h1>
  <p class="lead">
    Heger &amp; Jeschke (2014) split the enemy release hypothesis into a hierarchy of sub-hypotheses, defined by what
    is compared and which indicator is used. The expert sheet behind the Hi Knowledge network codes every test this way. All three
    studies in this app sit in one cell, home vs away × infestation, where {pct(ourCell.share)} of {ourCell.total} tests
    support the hypothesis. Only {pct(perf.share)} of the {perf.total} performance tests do.
  </p>
</div>

<section class="wrap hier">
  <div class="card grid-card">
    <div class="ghead">
      <div>
        <h2 class="serif">The hypothesis as a hierarchy</h2>
        <p class="small muted">
          Each cell is one sub-hypothesis. The large number is the share of its tests that the experts coded as
          supporting ERH. Click a cell to list its freshwater tests.
        </p>
      </div>
      <div class="seg" role="group" aria-label="Scope">
        <button aria-pressed={scope === 'all'} onclick={() => (scope = 'all')}>All habitats · {hik.summary.rows}</button>
        <button aria-pressed={scope === 'freshwater'} onclick={() => (scope = 'freshwater')}>Freshwater · {hik.freshwater.length}</button>
      </div>
    </div>

    <div class="scroll">
      <div class="matrix" role="table" aria-label="Sub-hypotheses: comparison by indicator">
        <div class="mrow mhead" role="row">
          <span role="columnheader" class="corner tiny muted">compared ↓ &nbsp; indicator →</span>
          {#each INDICATORS as i (i.key)}
            <span role="columnheader" class="colh">
              <span class="lbl"><span class="code key">{i.key}</span> {i.label}</span>
              <span class="tiny muted">{i.question}</span>
            </span>
          {/each}
          <span role="columnheader" class="colh total tiny muted">All indicators</span>
        </div>

        {#each COMPARISONS as c (c.key)}
          <div class="mrow" role="row">
            <span role="rowheader" class="rowh">
              <span class="lbl"><span class="code key">{c.key}</span> {c.label}</span>
              <span class="tiny muted">{c.detail}</span>
            </span>
            {#each INDICATORS as i (i.key)}
              {@const s = stat(cells[c.key]?.[i.key])}
              {#if s.total}
                <span role="cell" class="cellwrap">
                <a
                  class="cell"
                  class:here={c.key === 'HA' && i.key === 'I'}
                  class:on={isOn(c.key, i.key)}
                  href={href('sheet', isOn(c.key, i.key) ? '' : `${c.key}-${i.key}`)}
                  aria-current={isOn(c.key, i.key) ? 'true' : undefined}
                  aria-label="{c.label}, {i.label}: {s.parts.map((p) => `${p.n} ${p.v}`).join(', ')}"
                >
                  <span class="big serif">{pct(s.share)}</span>
                  <span class="tiny muted">supported · {s.total} test{s.total === 1 ? '' : 's'}</span>
                  {@render bar(s, false)}
                  {#if c.key === 'HA' && i.key === 'I'}
                    <span class="dots">
                      {#each studies as st (st.id)}<i style:background={STUDY_COLOR[st.id]}></i>{/each}
                      <span class="tiny">the three studies</span>
                    </span>
                  {/if}
                </a>
                </span>
              {:else}
                <span role="cell" class="cell none tiny muted">no tests</span>
              {/if}
            {/each}
            <span role="cell" class="marg">{@render bar(rowTotal(c.key), true)}</span>
          </div>
        {/each}

        <div class="mrow mfoot" role="row">
          <span role="rowheader" class="rowh tiny muted">All comparisons</span>
          {#each INDICATORS as i (i.key)}
            <span role="cell" class="marg">{@render bar(colTotal(i.key), true)}</span>
          {/each}
          <span role="cell" class="marg">{@render bar(grand, true)}</span>
        </div>
      </div>
    </div>

    <div class="legend tiny">
      {#each VERDICTS as v (v)}<span class="pill {expertTone(v)}">{v}</span>{/each}
      <span class="muted">
        Counts from <a href={hik.summary.source} target="_blank" rel="noopener">Hi-K_Enemy_release.xlsx</a>, read by
        <span class="code">pipeline/hik_extract.py</span>. Hierarchy:
        <a href="https://doi.org/10.1111/j.1600-0706.2013.01263.x" target="_blank" rel="noopener">Heger &amp; Jeschke 2014</a>.
      </span>
    </div>
  </div>

  <div class="reading">
    <div class="card note">
      <p class="eyebrow">What the grid shows</p>
      <p class="body">
        Support falls from left to right. Showing that enemies are fewer is common
        (<strong>{pct(inf.share)}</strong> of infestation tests). Showing that the invader then performs better is
        rare (<strong>{pct(perf.share)}</strong>). The three studies stop at the first column.
      </p>
    </div>
    <div class="card note">
      <p class="eyebrow">Reading a code</p>
      <p class="small muted">
        A code joins a comparison, an indicator and sometimes an enemy type. <span class="code">HAI</span> is home vs
        away, infestation.
      </p>
      <dl>
        {#each Object.entries(hypothesis.codeGrammar.enemy ?? {}) as [code, meaning] (code)}
          <div><dt class="code">{code}</dt><dd class="small">{meaning}</dd></div>
        {/each}
      </dl>
    </div>
  </div>
</section>

<section class="wrap rows">
  <div class="thead">
    <h2 class="serif">
      {#if selected}
        Freshwater tests of {selectedLabel} <span class="muted">· {rows.length + (showDeng ? 1 : 0)}</span>
      {:else}
        The {hik.freshwater.length} freshwater rows, plus one coded here
      {/if}
    </h2>
    {#if selected}<a class="btn" href={href('sheet')}>Show all {hik.freshwater.length} rows</a>{/if}
  </div>
  <div class="table-scroll card">
    <table>
      <thead>
        <tr><th>Study</th><th>Code</th><th>Expert verdict</th><th>Compared</th><th>Host</th><th>Continent</th></tr>
      </thead>
      <tbody>
        {#each rows as r, i (i)}
          {@const s = ours(r)}
          <tr class:ours={s} style:--c={s ? STUDY_COLOR[s.id] : undefined}>
            <td>
              <div class="study">
                <span class="who">{shortAuthors(r.authors)} {r.year}</span>
                <span class="ttl tiny muted">{r.title}</span>
                {#if s}<a class="inapp tiny" href={href('compare')}>in this app →</a>{/if}
              </div>
            </td>
            <td><span class="code tag">{r.code}</span></td>
            <td><span class="pill {expertTone(r.verdict)}">{r.verdict}</span></td>
            <td class="small">{r.compared}</td>
            <td class="small"><i>{r.species}</i></td>
            <td class="small">{r.continents.join(', ')}</td>
          </tr>
        {/each}
        {#if rows.length === 0 && !showDeng}
          <tr><td colspan="6" class="small muted">No freshwater test was coded in this cell.</td></tr>
        {/if}
        {#if showDeng}
          <tr class="ours new" style:--c={STUDY_COLOR.deng2025}>
            <td>
              <div class="study">
                <span class="who">Deng et al. {deng.year}</span>
                <span class="ttl tiny muted">{deng.title}</span>
                <span class="tiny newtag">not in the sheet (published later), coded here with the experts’ scheme</span>
              </div>
            </td>
            <td><span class="code tag">{deng.verdict.expert.code}</span></td>
            <td><span class="pill {expertTone(deng.verdict.expert.verdict)}">{deng.verdict.expert.verdict}</span></td>
            <td class="small">Aliens in native and invaded range</td>
            <td class="small"><i>Sinanodonta woodiana, Corbicula fluminea</i></td>
            <td class="small">Asia, Europe</td>
          </tr>
        {/if}
      </tbody>
    </table>
  </div>
  <p class="tiny muted foot">
    Coloured rows are the studies compared in this app:
    {#each studies as s (s.id)}<StudyChip study={s} size="sm" />{/each}
  </p>
</section>

{#snippet bar(s: ReturnType<typeof stat>, labelled: boolean)}
  <span class="bar" class:labelled role="img" aria-label={s.parts.map((p) => `${p.n} ${p.v}`).join(', ')}>
    {#each s.parts as p (p.v)}
      {#if p.n > 0}
        <span class="seg-{expertTone(p.v)}" style:width="{p.share * 100}%" title="{p.v}: {p.n}">
          {#if labelled && p.share > 0.22}{pct(p.share)}{/if}
        </span>
      {/if}
    {/each}
  </span>
  {#if labelled}<span class="tiny muted">n = {s.total}</span>{/if}
{/snippet}

<style>
  .hier {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 270px;
    gap: 16px;
    align-items: start;
    padding-top: 22px;
    padding-bottom: 36px;
  }
  .grid-card {
    padding: 20px 22px 18px;
    display: grid;
    gap: 16px;
    min-width: 0;
  }
  .ghead {
    display: flex;
    justify-content: space-between;
    align-items: start;
    gap: 16px;
    flex-wrap: wrap;
  }
  .ghead > div:first-child {
    display: grid;
    gap: 4px;
    max-width: 56ch;
  }
  h2 {
    font-size: 20px;
    font-weight: 600;
  }
  .scroll {
    overflow-x: auto;
  }
  .matrix {
    display: grid;
    gap: 8px;
    min-width: 700px;
  }
  .mrow {
    display: grid;
    grid-template-columns: 172px repeat(3, minmax(0, 1fr)) 124px;
    gap: 8px;
    align-items: stretch;
  }
  .colh,
  .rowh {
    display: grid;
    gap: 1px;
    align-content: center;
  }
  .colh {
    padding: 0 4px 4px;
  }
  .colh.total,
  .corner {
    align-self: end;
    padding-bottom: 4px;
  }
  .key {
    font-weight: 700;
    color: var(--ink-3);
    margin-right: 3px;
  }
  .lbl {
    font-weight: 620;
    font-size: 14px;
  }
  .cellwrap {
    display: grid;
  }
  .cell {
    display: grid;
    gap: 4px;
    align-content: start;
    padding: 12px 14px;
    border-radius: 12px;
    border: 1px solid var(--line);
    background: var(--surface-2);
    text-decoration: none;
    min-height: 100px;
    transition: border-color 0.15s var(--ease), box-shadow 0.15s var(--ease);
  }
  a.cell:hover {
    border-color: var(--ink-3);
    box-shadow: var(--shadow);
  }
  .cell.here {
    background: var(--surface);
    border-color: var(--line-2);
  }
  .cell.on {
    border-color: var(--ink);
    box-shadow: 0 0 0 1px var(--ink);
  }
  .cell.none {
    place-items: center;
    align-content: center;
    border-style: dashed;
    background: transparent;
  }
  .big {
    font-size: 30px;
    line-height: 1;
    font-weight: 560;
    letter-spacing: -0.02em;
  }
  .dots {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-top: 3px;
    color: var(--ink-2);
    font-weight: 600;
  }
  .dots i {
    width: 9px;
    height: 9px;
    border-radius: 50%;
  }
  .dots span {
    margin-left: 3px;
  }
  .marg {
    display: grid;
    gap: 4px;
    align-content: center;
    padding: 0 2px;
  }
  .mfoot {
    padding-top: 8px;
    border-top: 1px dashed var(--line-2);
  }
  .bar {
    display: flex;
    height: 6px;
    border-radius: 3px;
    overflow: hidden;
    background: var(--bg-2);
  }
  .bar.labelled {
    height: 20px;
    border-radius: 6px;
  }
  .bar span {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 10.5px;
    font-weight: 650;
    color: white;
    white-space: nowrap;
    overflow: hidden;
  }
  @media (prefers-color-scheme: dark) {
    /* the dark theme's bar colours are light, so their labels turn dark */
    .bar span {
      color: var(--bg);
    }
  }
  .seg-ok {
    background: var(--ok);
  }
  .seg-mixed {
    background: var(--mixed);
  }
  .seg-no {
    background: var(--no);
  }
  .legend {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-wrap: wrap;
  }
  .reading {
    display: grid;
    gap: 14px;
  }
  .note {
    padding: 16px 18px;
    display: grid;
    gap: 8px;
  }
  .body {
    color: var(--ink-2);
    line-height: 1.6;
  }
  dl {
    margin: 0;
    display: grid;
    gap: 4px;
  }
  dl div {
    display: grid;
    grid-template-columns: 22px 1fr;
    gap: 8px;
  }
  dt {
    font-weight: 700;
  }
  dd {
    margin: 0;
    color: var(--ink-2);
  }
  .thead {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 12px;
  }
  .table-scroll {
    overflow-x: auto;
  }
  table {
    width: 100%;
    min-width: 900px;
    border-collapse: collapse;
    font-size: 13.5px;
  }
  th {
    text-align: left;
    font-size: 12px;
    color: var(--ink-3);
    font-weight: 650;
    padding: 10px 12px;
    border-bottom: 1px solid var(--line-2);
  }
  td {
    padding: 10px 12px;
    border-bottom: 1px solid var(--line);
    vertical-align: top;
  }
  .study {
    display: grid;
    gap: 2px;
    max-width: 420px;
  }
  .who {
    font-weight: 620;
  }
  tr.ours {
    background: color-mix(in srgb, var(--c) 7%, transparent);
    box-shadow: inset 3px 0 0 var(--c);
  }
  .inapp {
    color: var(--c);
    font-weight: 650;
    text-decoration: none;
  }
  .newtag {
    color: var(--c);
    font-weight: 650;
  }
  .foot {
    margin-top: 10px;
    display: flex;
    gap: 10px;
    align-items: center;
    flex-wrap: wrap;
  }
  @media (max-width: 1000px) {
    .hier {
      grid-template-columns: 1fr;
    }
    .reading {
      grid-template-columns: 1fr 1fr;
    }
  }
  @media (max-width: 640px) {
    .reading {
      grid-template-columns: 1fr;
    }
  }
</style>
