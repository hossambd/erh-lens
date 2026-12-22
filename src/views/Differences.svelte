<script lang="ts">
  import { studies, dimensions, studyById } from '../lib/data';
  import { pairSummaries, overlapOf, KIND_LABEL, KIND_EXPLAINER } from '../lib/differences';
  import { route, href } from '../lib/router.svelte';
  import { STUDY_COLOR } from '../lib/format';
  import type { Dimension, StudyId } from '../lib/types';
  import StudyChip from '../components/StudyChip.svelte';

  const pairs = pairSummaries(studies);
  const KINDS: Dimension['kind'][] = ['meaning', 'measurement', 'context'];

  let kinds = $state<Record<Dimension['kind'], boolean>>({ meaning: true, measurement: true, context: true });

  /** The selected pair lives in the URL: #/differences/sheath2015+pettersen2016 */
  const pairKey = $derived(route.param);
  const selectedPair = $derived(pairs.find((p) => `${p.a.id}+${p.b.id}` === pairKey) ?? null);

  function differs(dimKey: string, a: StudyId, b: StudyId) {
    return overlapOf(studyById[a].profile[dimKey].code, studyById[b].profile[dimKey].code);
  }

  const HEADLINES = [
    {
      title: 'What counts as an enemy',
      body: 'Sheath measure release against the native-range fauna, and 16 of 188 parasite species made the trip. Counting every parasite, including the local generalists the fishes picked up, the numbers per population no longer differ. The same data support the hypothesis or contradict it, depending on which enemies count.',
      items: ['sheath2015.e.retained', 'sheath2015.e.total', 'sheath2015.e.acquired'],
    },
    {
      title: 'What counts as release',
      body: 'Pettersen equate release with losing parasite species. Their introduced minnows carry fewer worms per fish, but that does not count. Under the 2024 definition of reduced enemy pressure, it would count as release.',
      items: ['pettersen2016.h.abstract', 'pettersen2016.e.abundance', 'pettersen2016.h.imprecise'],
    },
    {
      title: 'How strong the claim is',
      body: 'Sheath state ERH as a causal claim about establishment. Deng test only “one aspect”, parasite loss, and Pettersen a comparison of parasite species. None of the three measures performance or invasion success.',
      items: ['sheath2015.h.erh', 'deng2025.h.fundamental', 'deng2025.e.conclusion'],
    },
  ];
</script>

<div class="wrap page-head">
  <p class="eyebrow">Meaning vs measurement</p>
  <h1>What differs between the studies, and what kind of difference it is</h1>
  <p class="lead">
    Two studies can disagree because they measure the same thing differently, or because they are not testing the same
    thing at all. Each study is profiled on fourteen dimensions. A dimension’s kind decides whether a difference changes
    the meaning of the hypothesis, only the instrument, or only the setting.
  </p>
</div>

<section class="wrap headlines" aria-label="Three differences in meaning">
  {#each HEADLINES as h, i (h.title)}
    <article class="card hl">
      <span class="num serif">{i + 1}</span>
      <h2 class="serif">{h.title}</h2>
      <p>{h.body}</p>
      <div class="refs">
        {#each h.items as id (id)}
          <a class="tag" href={href('differences', pairKey, id)}>{id.split('.').slice(1).join('.')} · {studyById[id.split('.')[0] as StudyId].label}</a>
        {/each}
      </div>
    </article>
  {/each}
</section>

<section class="wrap section">
  <div class="pairbar">
    <div class="pairs" role="group" aria-label="Study pair">
      <a class="pairbtn" class:on={!selectedPair} href={href('differences')} aria-current={!selectedPair ? 'true' : undefined}>
        <span class="pname">All three</span>
        <span class="tiny muted">every dimension</span>
      </a>
      {#each pairs as p (p.a.id + p.b.id)}
        <a class="pairbtn" class:on={selectedPair === p} href={href('differences', `${p.a.id}+${p.b.id}`)} aria-current={selectedPair === p ? 'true' : undefined}>
          <span class="pname">
            <i style:background={STUDY_COLOR[p.a.id]}></i>{p.a.label.split(' ')[0]}
            <span class="muted">vs</span>
            <i style:background={STUDY_COLOR[p.b.id]}></i>{p.b.label.split(' ')[0]}
          </span>
          <span class="stack" role="img" aria-label="{p.counts.meaning} meaning, {p.counts.measurement} measurement, {p.counts.context} context differences">
            {#each KINDS as k (k)}
              {#each Array(p.counts[k]) as _, n (n)}<b class="k-{k}"></b>{/each}
            {/each}
          </span>
          <span class="tiny muted">{p.counts.meaning} meaning · {p.counts.measurement} measurement · {p.counts.context} context</span>
        </a>
      {/each}
    </div>
    <div class="seg" role="group" aria-label="Kinds shown">
      {#each KINDS as k (k)}
        <button aria-pressed={kinds[k]} onclick={() => (kinds[k] = !kinds[k])}><b class="k-{k} key"></b>{KIND_LABEL[k]}</button>
      {/each}
    </div>
  </div>

  <div class="table-scroll">
    <table class="diff">
      <thead>
        <tr>
          <th scope="col" class="dimcol">Dimension</th>
          {#each studies as s (s.id)}
            <th scope="col" class:faded={selectedPair && selectedPair.a !== s && selectedPair.b !== s}><StudyChip study={s} /></th>
          {/each}
        </tr>
      </thead>
      {#each KINDS as k (k)}
        {#if kinds[k]}
          <tbody>
            <tr class="group">
              <th colspan="4" scope="colgroup">
                <b class="k-{k} key"></b>{KIND_LABEL[k]} <span class="muted small explain">{KIND_EXPLAINER[k]}</span>
              </th>
            </tr>
            {#each dimensions.filter((d) => d.kind === k) as d (d.key)}
              {@const ov = selectedPair ? differs(d.key, selectedPair.a.id, selectedPair.b.id) : null}
              <tr class:same={ov === 'same'}>
                <th scope="row" class="dimcol">
                  <div class="dimcell">
                    <span class="dname">{d.label}</span>
                    <span class="why tiny muted">{d.why}</span>
                    {#if ov}<span class="ov {ov}">{ov === 'same' ? 'same' : ov === 'overlap' ? 'partly shared' : 'differs'}</span>{/if}
                  </div>
                </th>
                {#each studies as s (s.id)}
                  {@const pv = s.profile[d.key]}
                  <td class:faded={selectedPair && selectedPair.a !== s && selectedPair.b !== s} style:--c={STUDY_COLOR[s.id]}>
                    <a href={href('differences', pairKey, pv.items[0])}>{pv.text}</a>
                    <span class="codes">{#each pv.code as c (c)}<span class="code">{c}</span>{/each}</span>
                  </td>
                {/each}
              </tr>
            {/each}
          </tbody>
        {/if}
      {/each}
    </table>
  </div>
  <p class="tiny muted foot">
    Each value is backed by the passage it links to. Codes are compared as sets, which can be identical, partly shared or different.
    The classifier is in <span class="code">src/lib/differences.ts</span>; the dimensions and their kinds are in
    <span class="code">data/dimensions.json</span>.
  </p>
</section>

<style>
  .headlines {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 14px;
    padding-top: 24px;
  }
  .hl {
    padding: 22px;
    display: grid;
    gap: 10px;
    align-content: start;
    position: relative;
  }
  .num {
    font-size: 40px;
    line-height: 1;
    font-weight: 500;
    color: var(--line-2);
    position: absolute;
    right: 18px;
    top: 14px;
  }
  .hl h2 {
    font-size: 20px;
    font-weight: 600;
    padding-right: 36px;
  }
  .hl p {
    color: var(--ink-2);
    font-size: 14.5px;
    line-height: 1.6;
  }
  .refs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .refs a {
    text-decoration: none;
  }
  .pairbar {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
    justify-content: space-between;
    align-items: end;
    margin-bottom: 16px;
  }
  .pairs {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  .pairbtn {
    display: grid;
    gap: 6px;
    padding: 10px 14px;
    border-radius: 12px;
    border: 1px solid var(--line);
    background: var(--surface);
    text-decoration: none;
    min-width: 150px;
  }
  .pairbtn.on {
    border-color: var(--ink);
    box-shadow: var(--shadow);
  }
  .pname {
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: 620;
    font-size: 14px;
  }
  .pname i {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }
  .stack {
    display: flex;
    gap: 2px;
  }
  .stack b {
    width: 10px;
    height: 10px;
    border-radius: 3px;
  }
  .k-meaning {
    background: var(--kind-meaning);
  }
  .k-measurement {
    background: var(--kind-measurement);
  }
  .k-context {
    background: var(--kind-context);
  }
  .key {
    display: inline-block;
    width: 10px;
    height: 10px;
    border-radius: 3px;
    margin-right: 7px;
  }
  .table-scroll {
    overflow-x: auto;
  }
  .diff {
    width: 100%;
    min-width: 900px;
    border-collapse: collapse;
    font-size: 13.5px;
  }
  .diff thead th {
    text-align: left;
    padding: 10px 12px;
    border-bottom: 1px solid var(--line-2);
  }
  .group th {
    text-align: left;
    padding: 22px 12px 8px;
    font-size: 15px;
    font-weight: 650;
  }
  .dimcol {
    width: 24%;
  }
  tbody th[scope='row'] {
    text-align: left;
    vertical-align: top;
    padding: 12px;
    font-weight: 400;
  }
  .dimcell {
    display: grid;
    gap: 4px;
  }
  .dname {
    font-weight: 620;
  }
  .why {
    line-height: 1.4;
  }
  td {
    vertical-align: top;
    padding: 12px;
    border-left: 1px solid var(--line);
    transition: opacity 0.2s;
  }
  tbody tr {
    border-top: 1px solid var(--line);
  }
  td a {
    display: block;
    text-decoration: none;
    line-height: 1.45;
    padding-left: 10px;
    border-left: 2px solid color-mix(in srgb, var(--c) 55%, transparent);
  }
  td a:hover {
    text-decoration: underline;
  }
  .codes {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-top: 6px;
    padding-left: 12px;
  }
  .codes .code {
    font-size: 10.5px;
    color: var(--ink-3);
    background: var(--bg-2);
    border-radius: 4px;
    padding: 1px 5px;
  }
  .faded {
    opacity: 0.28;
  }
  tr.same td {
    opacity: 0.45;
  }
  .ov {
    justify-self: start;
    font-size: 11px;
    font-weight: 700;
    padding: 1px 7px;
    border-radius: 5px;
    margin-top: 2px;
  }
  .ov.different {
    background: var(--ink);
    color: var(--bg);
  }
  .ov.overlap {
    background: var(--bg-2);
    border: 1px solid var(--line-2);
  }
  .ov.same {
    color: var(--ink-3);
    border: 1px dashed var(--line-2);
  }
  .foot {
    margin-top: 12px;
  }
  .seg button {
    display: inline-flex;
    align-items: center;
  }
  @media (max-width: 1000px) {
    .headlines {
      grid-template-columns: 1fr;
    }
  }
  .explain {
    margin-left: 8px;
    font-weight: 400;
  }
</style>
