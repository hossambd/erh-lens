<script lang="ts">
  import type { Study } from '../lib/types';
  import { href, route } from '../lib/router.svelte';

  let { study }: { study: Study } = $props();
  type Row = { host: string; nativeRange: number; retained: number; allIntroduced: number };
  const rows = $derived(study.evidenceData.rows as unknown as Row[]);

  const W = 620;
  const L = 170;
  const R = 56;
  const top = 46;
  const rowH = 34;
  const max = 60;
  const H = $derived(top + rows.length * rowH + 30);
  const x = (v: number) => L + (v / max) * (W - L - R);
  const totals = $derived({
    native: rows.reduce((s, r) => s + r.nativeRange, 0),
    retained: rows.reduce((s, r) => s + r.retained, 0),
    all: rows.reduce((s, r) => s + r.allIntroduced, 0),
  });
  const c = 'var(--sheath)';
</script>

<figure>
  <svg viewBox="0 0 {W} {H}" role="img" aria-label="Parasite species per host fish: native range, retained in England and Wales, and all recorded there">
    <g class="legend">
      <circle cx={L} cy="14" r="6" fill="var(--surface)" stroke={c} stroke-width="1.8" />
      <text x={L + 12} y="18">native-range fauna</text>
      <circle cx={L + 140} cy="14" r="5" fill={c} />
      <text x={L + 152} y="18">of these, found in GB</text>
      <path d="M{L + 296} 8l6 6-6 6-6-6z" fill="var(--ink)" />
      <text x={L + 308} y="18">all parasites in GB</text>
    </g>
    {#each [0, 10, 20, 30, 40, 50, 60] as t (t)}
      <line x1={x(t)} x2={x(t)} y1={top - 10} y2={H - 26} class="grid" />
      <text x={x(t)} y={H - 10} class="tick">{t}</text>
    {/each}
    {#each rows as r, i (r.host)}
      {@const cy = top + i * rowH + rowH / 2}
      <a href={href(route.view, route.param, 'sheath2015.e.retained')} aria-label="{r.host}: {r.nativeRange} native-range parasite species, {r.retained} found in Great Britain, {r.allIntroduced} parasites recorded there in total">
        <g class="row">
          <rect x="0" y={cy - rowH / 2} width={W} height={rowH} class="band" />
          <text x={L - 14} y={cy + 4} class="host">{r.host}</text>
          <line x1={x(r.retained)} x2={x(r.nativeRange)} y1={cy} y2={cy} stroke={c} stroke-opacity="0.35" stroke-width="3" />
          {#if r.allIntroduced > r.retained}
            <line x1={x(r.retained)} x2={x(r.allIntroduced)} y1={cy} y2={cy} stroke="var(--ink)" stroke-width="1.4" stroke-dasharray="2 3" />
          {/if}
          <circle cx={x(r.nativeRange)} cy={cy} r="6.5" fill="var(--surface)" stroke={c} stroke-width="1.8" />
          <text x={x(r.nativeRange) + 12} y={cy + 4} class="val">{r.nativeRange}</text>
          <circle cx={x(r.retained)} cy={cy} r="5" fill={c} />
          <path d="M{x(r.allIntroduced)} {cy - 6}l6 6-6 6-6-6z" fill="var(--ink)" />
        </g>
      </a>
    {/each}
  </svg>
  <p class="totals small">
    <strong>{totals.retained} of {totals.native}</strong> native-range parasite species ({((totals.retained / totals.native) * 100).toFixed(1)}%) were
    found in Great Britain, yet the fishes carried <strong>{totals.all}</strong> parasite species there, most of them acquired locally.
  </p>
</figure>

<style>
  figure {
    margin: 0;
    display: grid;
    gap: 8px;
  }
  svg {
    width: 100%;
    max-width: 780px;
    height: auto;
    font-family: var(--sans);
    overflow: visible;
  }
  .legend text {
    font-size: 12px;
    fill: var(--ink-2);
  }
  .grid {
    stroke: var(--line);
  }
  .tick {
    font-size: 11px;
    fill: var(--ink-3);
    text-anchor: middle;
  }
  .band {
    fill: transparent;
  }
  .row:hover .band {
    fill: var(--bg-2);
  }
  .host {
    font-size: 13px;
    font-style: italic;
    text-anchor: end;
    fill: var(--ink);
  }
  .val {
    font-size: 11.5px;
    fill: var(--ink-3);
  }
  .totals {
    color: var(--ink-2);
  }
</style>
