<script lang="ts">
  import type { Study } from '../lib/types';
  import { STUDY_COLOR } from '../lib/format';

  let { study, size = 'md' }: { study: Study; size?: 'sm' | 'md' | 'lg' } = $props();
</script>

<span class="chip {size}" style:--c={STUDY_COLOR[study.id]}><i aria-hidden="true"></i>{study.label}</span>

<style>
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-weight: 650;
    font-size: 13px;
    color: var(--c);
    white-space: nowrap;
  }
  i {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--c);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--c) 18%, transparent);
  }
  .sm {
    font-size: 12px;
    gap: 6px;
  }
  .sm i {
    width: 7px;
    height: 7px;
  }
  .lg {
    font-size: 15px;
  }
</style>
