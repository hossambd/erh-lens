<script lang="ts">
  /**
   * The statements arranged by place: one row per paper, one column per section,
   * each statement in the order a reader meets it. The H-O-C-E grid answers
   * "what does each study say"; this answers "where does it say it".
   */
  import { studies } from '../lib/data';
  import type { Facet, Item, Study } from '../lib/types';
  import { STUDY_COLOR, pdfAtPage, printedPage } from '../lib/format';
  import { href, route } from '../lib/router.svelte';
  import { PLACES, citedFloats, floatRefs, matches, placeOf, readingOrder, type PlaceKey } from '../lib/papermap';
  import StudyChip from './StudyChip.svelte';
  import FacetBadge from './FacetBadge.svelte';

  /** `query` is already normalized by the view that owns the filter box. */
  let { shown, query = '' }: { shown: Record<Facet, boolean>; query?: string } = $props();

  let hover = $state<{ facet: Facet; aspect: string } | null>(null);

  const ordered = studies.map((s) => ({ study: s, items: readingOrder(s), cited: citedFloats(s) }));

  const visible = (item: Item) => shown[item.facet] && matches(item, query);

  const at = (items: Item[], place: PlaceKey) => items.filter((i) => placeOf(i) === place && visible(i));
  const count = (place: PlaceKey) => ordered.reduce((n, o) => n + at(o.items, place).length, 0);

  function stateOf(item: Item): 'idle' | 'match' | 'dim' {
    if (!hover || hover.facet !== item.facet) return 'idle';
    return hover.aspect === item.aspect ? 'match' : 'dim';
  }

  /** The printed page as a reader would cite it, without the "of 13". */
  const pageOf = (study: Study, item: Item) => printedPage(study, item.anchor.pdfPage)?.replace(/ of \d+$/, '') ?? '';

  function copyOf(study: Study): string {
    const c = study.openCopy;
    if (c.kind === 'fulltext') return 'Open-access full text';
    return `${c.pageCount} pages, ${c.scanned ? 'scanned PDF' : 'PDF'}`;
  }
</script>

<div class="map" role="table" aria-label="Where each statement sits in its paper">
  <div class="mrow head" role="row">
    <div class="rail" role="columnheader"><span class="tiny muted">Paper</span></div>
    {#each PLACES as p (p.key)}
      <div class="place" role="columnheader">
        <span>{p.name}</span>
        <span class="n">{count(p.key)}</span>
      </div>
    {/each}
  </div>

  {#each ordered as o (o.study.id)}
    <div class="mrow" role="row" style:--c={STUDY_COLOR[o.study.id]}>
      <div class="rail" role="rowheader">
        <StudyChip study={o.study} size="lg" />
        <span class="small muted">{copyOf(o.study)}</span>
        <a class="small open" href={pdfAtPage(o.study) ?? o.study.openCopy.html} target="_blank" rel="noopener">Open the paper ↗</a>
        {#if o.cited.length}
          <div class="cited">
            <span class="tiny muted">Tables and figures cited</span>
            <div class="chips">
              {#each o.cited as f (f.key)}
                <a
                  class="tag float"
                  href={href(route.view, route.param, f.items[0].id, f.key)}
                  title="{f.key}, cited by {f.items.length} {f.items.length === 1 ? 'statement' : 'statements'}"
                >
                  {f.key}
                  {#if f.items.length > 1}<span class="times">×{f.items.length}</span>{/if}
                </a>
              {/each}
            </div>
          </div>
        {/if}
      </div>

      {#each PLACES as p (p.key)}
        <div class="cell" role="cell" class:empty={at(o.items, p.key).length === 0}>
          <span class="cellplace">{p.name}</span>
          {#each at(o.items, p.key) as item (item.id)}
            <a
              class="entry {stateOf(item)}"
              class:open={route.item === item.id}
              href={href(route.view, route.param, item.id)}
              onmouseenter={() => (hover = { facet: item.facet, aspect: item.aspect })}
              onmouseleave={() => (hover = null)}
              onfocus={() => (hover = { facet: item.facet, aspect: item.aspect })}
              onblur={() => (hover = null)}
            >
              <FacetBadge facet={item.facet} size={18} />
              <span class="text">
                <span class="lab">{item.label}</span>
                {#if pageOf(o.study, item) || floatRefs(item).length}
                  <span class="meta">
                    {#if pageOf(o.study, item)}<span class="pg">{pageOf(o.study, item)}</span>{/if}
                    {#each floatRefs(item) as ref (ref)}<span class="ref">{ref}</span>{/each}
                  </span>
                {/if}
              </span>
            </a>
          {:else}
            <span class="none" aria-label="No statement from this section"></span>
          {/each}
        </div>
      {/each}
    </div>
  {/each}
</div>

<p class="legend tiny muted">
  Statements run in reading order inside each section. The letter is the facet, and a boxed label is a table or figure
  the statement cites. Hover a statement to find its counterparts in the other papers.
</p>

<style>
  .map {
    min-width: 1020px;
    display: grid;
  }
  .mrow {
    display: grid;
    grid-template-columns: 190px 0.7fr 1fr 1.25fr 1fr 1fr;
    gap: 10px;
    padding: 16px 0;
    border-top: 1px solid var(--line);
  }
  .mrow.head {
    border-top: 0;
    padding: 10px 0;
    border-bottom: 1px solid var(--line-2);
    position: sticky;
    top: 60px;
    z-index: 5;
    background: color-mix(in srgb, var(--bg) 92%, transparent);
    backdrop-filter: blur(10px);
  }
  .place {
    display: flex;
    align-items: baseline;
    gap: 8px;
    padding-left: 10px;
    font-family: var(--serif);
    font-size: 16px;
    font-weight: 600;
  }
  .n {
    font-family: var(--sans);
    font-size: 12px;
    font-weight: 500;
    color: var(--ink-3);
    font-variant-numeric: tabular-nums;
  }
  .rail {
    display: grid;
    align-content: start;
    gap: 6px;
    padding: 2px 4px 2px 12px;
    border-left: 3px solid var(--c, transparent);
  }
  .mrow.head .rail {
    border-left-color: transparent;
  }
  .open {
    color: var(--ink-2);
    justify-self: start;
  }
  .cited {
    display: grid;
    gap: 6px;
    margin-top: 8px;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }
  .float {
    text-decoration: none;
    color: var(--ink);
    background: var(--surface);
    border-color: var(--line-2);
    transition: border-color 0.15s var(--ease);
  }
  .float:hover {
    border-color: var(--c);
  }
  .times {
    color: var(--ink-3);
    font-weight: 500;
  }
  .cell {
    display: grid;
    align-content: start;
    gap: 4px;
    padding: 6px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--c) 5%, var(--surface));
    border: 1px solid color-mix(in srgb, var(--c) 14%, var(--line));
    min-height: 44px;
  }
  .none {
    display: block;
    height: 100%;
    min-height: 30px;
    border-radius: 8px;
    background: repeating-linear-gradient(135deg, transparent 0 6px, color-mix(in srgb, var(--ink) 4%, transparent) 6px 7px);
  }
  .entry {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 8px;
    align-items: start;
    padding: 6px 8px;
    border-radius: 8px;
    border: 1px solid transparent;
    text-decoration: none;
    transition: opacity 0.2s var(--ease), background 0.15s var(--ease), border-color 0.15s var(--ease);
  }
  .entry:hover,
  .entry.match,
  .entry.open {
    background: var(--surface);
    border-color: color-mix(in srgb, var(--c) 45%, var(--line));
    box-shadow: var(--shadow-sm);
  }
  .entry.dim {
    opacity: 0.4;
  }
  .text {
    display: grid;
    gap: 3px;
    min-width: 0;
  }
  .lab {
    font-size: 13px;
    font-weight: 560;
    line-height: 1.3;
  }
  .meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 5px;
    font-size: 11.5px;
    color: var(--ink-3);
  }
  .pg {
    font-variant-numeric: tabular-nums;
  }
  .ref {
    padding: 0 5px;
    border-radius: 4px;
    border: 1px solid var(--line-2);
    background: var(--surface);
    color: var(--ink-2);
    font-weight: 600;
    font-size: 10.5px;
    line-height: 16px;
    white-space: nowrap;
  }
  .legend {
    padding: 12px 2px 0;
    max-width: 90ch;
  }
  .cellplace {
    display: none;
  }
  /* On a phone each paper becomes one column: its sections in order, the empty ones left out. */
  @media (max-width: 860px) {
    .map {
      min-width: 0;
    }
    .mrow {
      grid-template-columns: minmax(0, 1fr);
    }
    .mrow.head,
    .cell.empty {
      display: none;
    }
    .cellplace {
      display: block;
      padding: 2px 8px 4px;
      font-family: var(--serif);
      font-size: 15px;
      font-weight: 600;
    }
  }
</style>
