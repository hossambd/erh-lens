<script lang="ts">
  import { hypothesis, studies } from '../lib/data';
  import { href } from '../lib/router.svelte';
  import { STUDY_COLOR, VERDICT_TONE } from '../lib/format';

  /** Which link of the chain each study tests, and the item that states its verdict. */
  const pins = studies.map((s) => ({
    study: s,
    verdict: s.verdict.authors,
    item: s.items.find((i) => i.aspect === 'verdict')!.id,
  }));

  const W = 1000;
  const nodeW = 210;
  const gap = (W - 4 * nodeW) / 3;
  const x = (i: number) => i * (nodeW + gap);
  const H = 300;
  const TONE_FILL: Record<string, string> = { ok: 'var(--ok)', mixed: 'var(--mixed)', no: 'var(--no)', na: 'var(--na)' };
</script>

<figure class="chain">
  <svg viewBox="0 0 {W} {H}" role="group" aria-labelledby="chain-title chain-desc">
    <title id="chain-title">All three studies test enemy loss; none tests invasion success</title>
    <desc id="chain-desc">
      The enemy release hypothesis as a causal chain of four steps, from introduction and enemy loss to rising
      performance and invasion success. All three studies test the link from introduction to enemy loss. None measures performance or
      invasion success.
    </desc>
    <defs>
      <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0L10 5L0 10z" fill="var(--ink-3)" />
      </marker>
      <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="8" stroke="var(--line-2)" stroke-width="2" />
      </pattern>
    </defs>

    <!-- tested span and untested span -->
    <rect x={x(0) - 10} y="6" width={x(1) + nodeW + 20} height={H - 12} rx="18" fill="color-mix(in srgb, var(--ok) 6%, transparent)" stroke="color-mix(in srgb, var(--ok) 30%, transparent)" />
    <rect x={x(2) - 10} y="6" width={x(3) - x(2) + nodeW + 20} height={H - 12} rx="18" fill="url(#hatch)" opacity="0.55" />
    <text x={x(0) + 6} y="32" class="zone ok">TESTED BY ALL THREE</text>
    <text x={x(2) + 6} y="32" class="zone">NOT MEASURED BY ANY OF THEM</text>

    {#each hypothesis.chain as node, i (node.id)}
      <g class="node" class:tested={i < 2} class:hot={i === 1}>
        <rect x={x(i)} y="58" width={nodeW} height="92" rx="14" />
        <text x={x(i) + nodeW / 2} y="94" class="nlabel">{node.label}</text>
        <text x={x(i) + nodeW / 2} y="117" class="ndetail">{node.detail[0]}</text>
        <text x={x(i) + nodeW / 2} y="135" class="ndetail">{node.detail[1]}</text>
      </g>
      {#if i < 3}
        <line x1={x(i) + nodeW + 6} y1="104" x2={x(i + 1) - 8} y2="104" stroke="var(--ink-3)" stroke-width="1.6" marker-end="url(#arr)" stroke-dasharray={i >= 1 ? '5 5' : undefined} />
      {/if}
    {/each}

    <!-- study pins on the enemy-loss link -->
    {#each pins as p, k (p.study.id)}
      {@const cx = x(0) + 74 + k * ((x(1) + nodeW - 148) / 2)}
      <a href={href('overview', '', p.item)} aria-label="{p.study.label}: {p.study.verdict.authorsText}">
        <g class="pin">
          <line x1={cx} y1="150" x2={cx} y2="196" stroke={STUDY_COLOR[p.study.id]} stroke-width="2" />
          <circle cx={cx} cy="206" r="10" fill={STUDY_COLOR[p.study.id]} />
          <circle cx={cx + 9} cy="198" r="5.5" fill={TONE_FILL[VERDICT_TONE[p.verdict]]} stroke="var(--surface)" stroke-width="2" />
          <text x={cx} y="240" class="plabel" fill={STUDY_COLOR[p.study.id]}>{p.study.label}</text>
          <text x={cx} y="259" class="pverdict">{p.verdict === 'supported' ? 'supports' : p.verdict === 'partial' ? 'partial support' : 'no support'}</text>
          <text x={cx} y="276" class="pverdict code">expert code {p.study.verdict.expert.code}</text>
        </g>
      </a>
    {/each}

    <text x={(x(2) + x(3) + nodeW) / 2} y="214" class="gap">the causal half of the hypothesis</text>
    <text x={(x(2) + x(3) + nodeW) / 2} y="236" class="gap sub">is left open by all three studies</text>
  </svg>
</figure>

<style>
  .chain {
    margin: 0;
    overflow-x: auto; /* on a phone the chain scrolls sideways and its text keeps its size */
  }
  @media (max-width: 860px) {
    .chain {
      /* fade the right edge to show that the chain continues */
      mask-image: linear-gradient(90deg, #000 calc(100% - 40px), transparent);
    }
  }
  svg {
    width: 100%;
    min-width: 780px;
    height: auto;
    font-family: var(--sans);
    overflow: visible;
  }
  .zone {
    font-size: 11.5px;
    font-weight: 700;
    letter-spacing: 0.1em;
    fill: var(--ink-3);
  }
  .zone.ok {
    fill: var(--ok);
  }
  .node rect {
    fill: var(--surface);
    stroke: var(--line-2);
    stroke-width: 1.4;
  }
  .node:not(.tested) rect {
    stroke-dasharray: 6 5;
    fill: var(--surface-2);
  }
  .node.hot rect {
    stroke: var(--ink);
    stroke-width: 2;
  }
  .nlabel {
    font-family: var(--serif);
    font-size: 19px;
    font-weight: 600;
    text-anchor: middle;
    fill: var(--ink);
  }
  .ndetail {
    font-size: 13px;
    text-anchor: middle;
    fill: var(--ink-3);
  }
  .pin {
    cursor: pointer;
    transition: transform 0.2s var(--ease);
  }
  .pin:hover {
    transform: translateY(-2px);
  }
  .plabel {
    font-size: 14px;
    font-weight: 650;
    text-anchor: middle;
  }
  .pverdict {
    font-size: 12.5px;
    text-anchor: middle;
    fill: var(--ink-2);
  }
  .pverdict.code {
    font-family: var(--mono);
    font-size: 11px;
    fill: var(--ink-3);
  }
  .gap {
    font-family: var(--serif);
    font-size: 17px;
    font-style: italic;
    text-anchor: middle;
    fill: var(--ink-2);
  }
  .gap.sub {
    font-size: 15px;
    fill: var(--ink-3);
  }
</style>
