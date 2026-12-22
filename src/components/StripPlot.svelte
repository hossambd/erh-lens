<script lang="ts">
  /**
   * One dot per population, one row per group, a tick at the group mean.
   * Native populations are drawn hollow and introduced ones filled, matching the
   * convention used throughout the evidence view.
   */
  interface Point {
    v: number;
    label: string;
    n?: number;
  }
  interface Group {
    label: string;
    hollow: boolean;
    points: Point[];
  }

  let {
    title,
    groups,
    max,
    ticks,
    format = (v: number) => String(v),
    color,
    meanLabel = 'mean of populations',
  }: {
    title: string;
    groups: Group[];
    max: number;
    ticks: number[];
    format?: (v: number) => string;
    color: string;
    meanLabel?: string;
  } = $props();

  const W = 560;
  const L = 112;
  const R = 24;
  const rowH = 64;
  const top = 40;
  const H = $derived(top + groups.length * rowH + 26);
  const x = (v: number) => L + (Math.min(v, max) / max) * (W - L - R);
  const jitter = (i: number) => (((i * 37) % 13) - 6) * 2.6;
  const radius = (n?: number) => (n ? Math.max(3.2, Math.min(8, Math.sqrt(n) * 0.95)) : 4.5);
  const mean = (g: Group) => g.points.reduce((s, p) => s + p.v, 0) / g.points.length;

  let hover = $state<{ g: number; i: number } | null>(null);
</script>

<figure>
  <figcaption class="small">{title}</figcaption>
  <div class="scroll">
  <svg viewBox="0 0 {W} {H}" role="img" aria-label="{title}. {groups.map((g) => `${g.label}, mean ${format(mean(g))} across ${g.points.length} populations`).join('. ')}.">
    {#each ticks as t (t)}
      <line x1={x(t)} x2={x(t)} y1={top - 8} y2={H - 22} class="grid" />
      <text x={x(t)} y={H - 6} class="tick">{format(t)}</text>
    {/each}
    {#each groups as g, gi (g.label)}
      {@const cy = top + gi * rowH + rowH / 2}
      {@const m = mean(g)}
      <text x={L - 14} y={cy + 4} class="glabel">{g.label}</text>
      <text x={L - 14} y={cy + 19} class="gsub">{g.points.length} populations</text>
      <line x1={x(m)} x2={x(m)} y1={cy - 24} y2={cy + 24} stroke={color} stroke-width="2.5" stroke-linecap="round" />
      <text x={x(m)} y={cy - 29} class="mean" fill={color}>{format(m)}</text>
      {#each g.points as p, i (p.label)}
        <circle
          cx={x(p.v)}
          cy={cy + jitter(i)}
          r={radius(p.n)}
          fill={g.hollow ? 'var(--surface)' : color}
          fill-opacity={g.hollow ? 1 : 0.78}
          stroke={color}
          stroke-width="1.6"
          role="presentation"
          onmouseenter={() => (hover = { g: gi, i })}
          onmouseleave={() => (hover = null)}
        >
          <title>{p.label}: {format(p.v)}{p.n ? ` (n = ${p.n})` : ''}</title>
        </circle>
      {/each}
      {#if hover && hover.g === gi}
        {@const p = g.points[hover.i]}
        <text x={x(p.v)} y={cy + jitter(hover.i) + 22} class="hov">{p.label} · {format(p.v)}</text>
      {/if}
    {/each}
  </svg>
  </div>
  <p class="tiny muted legend">Tall tick = {meanLabel}. Dot size reflects the number of hosts sampled.</p>
</figure>

<style>
  figure {
    margin: 0;
    display: grid;
    gap: 6px;
  }
  figcaption {
    font-weight: 620;
  }
  .scroll {
    overflow-x: auto;
  }
  svg {
    width: 100%;
    min-width: 460px;
    height: auto;
    overflow: visible;
    font-family: var(--sans);
  }
  .grid {
    stroke: var(--line);
  }
  .tick {
    font-size: 11px;
    fill: var(--ink-3);
    text-anchor: middle;
  }
  .glabel {
    font-size: 13px;
    font-weight: 620;
    text-anchor: end;
    fill: var(--ink);
  }
  .gsub {
    font-size: 11px;
    text-anchor: end;
    fill: var(--ink-3);
  }
  .mean {
    font-size: 12px;
    font-weight: 700;
    text-anchor: middle;
    paint-order: stroke;
    stroke: var(--surface);
    stroke-width: 4px;
  }
  .hov {
    font-size: 11.5px;
    text-anchor: middle;
    fill: var(--ink);
    font-weight: 600;
    paint-order: stroke;
    stroke: var(--surface);
    stroke-width: 4px;
  }
  circle {
    transition: r 0.15s;
  }
  .legend {
    margin-top: -2px;
  }
</style>
