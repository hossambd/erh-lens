<script lang="ts">
  import type { Facet } from '../lib/types';

  let { facet, size = 22 }: { facet: Facet; size?: number } = $props();
  const NAMES = { H: 'Hypothesis', O: 'Operationalization', C: 'Context', E: 'Evidence' };
</script>

<span class="badge f-{facet}" style:--s="{size}px" role="img" title={NAMES[facet]} aria-label={NAMES[facet]}>{facet}</span>

<style>
  .badge {
    display: inline-grid;
    place-items: center;
    width: var(--s);
    height: var(--s);
    border-radius: 6px;
    font-family: var(--serif);
    font-weight: 650;
    font-size: calc(var(--s) * 0.58);
    line-height: 1;
    flex-shrink: 0;
    color: var(--ink);
    background: var(--surface);
    border: 1px solid var(--line-2);
  }
  .f-E {
    background: var(--ink);
    color: var(--bg);
    border-color: var(--ink);
  }
  .f-H {
    background: var(--bg-2);
  }
</style>
