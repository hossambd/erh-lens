<script lang="ts">
  import type { Study } from '../lib/types';
  import { href } from '../lib/router.svelte';
  import { STUDY_COLOR, VERDICT_TONE, expertTone, doiUrl } from '../lib/format';
  import { VERDICT_LABEL } from '../lib/lens';
  import StudyChip from './StudyChip.svelte';

  let { study }: { study: Study } = $props();
  const verdictItem = $derived(study.items.find((i) => i.aspect === 'verdict')!);
  const claimItem = $derived(study.items.find((i) => i.aspect === 'definition')!);
</script>

<article class="card study" style:--c={STUDY_COLOR[study.id]}>
  <div class="top">
    <StudyChip {study} size="lg" />
    <span class="tiny muted">{study.journal} · {study.year}</span>
  </div>
  <h3 class="serif"><a href={doiUrl(study)} target="_blank" rel="noopener">{study.title}</a></h3>

  <dl>
    <div><dt>Hosts</dt><dd>{study.system.hosts}</dd></div>
    <div><dt>Where</dt><dd>{study.system.region}</dd></div>
    <div><dt>Design</dt><dd>{study.system.design}</dd></div>
  </dl>

  <p class="headline">{study.headline}</p>

  <a class="claim serif" href={href('overview', '', claimItem.id)}>“{claimItem.quote}”</a>

  <div class="verdicts">
    <a class="v" href={href('overview', '', verdictItem.id)}>
      <span class="tiny muted">Authors</span>
      <span class="pill {VERDICT_TONE[study.verdict.authors]}">{VERDICT_LABEL[study.verdict.authors]}</span>
    </a>
    <a class="v" href={href('sheet')}>
      <span class="tiny muted">{study.verdict.expert.inSheet ? 'Hi Knowledge experts' : 'Coded here (not in sheet)'}</span>
      <span class="row">
        <span class="code tag">{study.verdict.expert.code}</span>
        <span class="pill {expertTone(study.verdict.expert.verdict)}">{study.verdict.expert.verdict}</span>
      </span>
    </a>
  </div>
</article>

<style>
  .study {
    padding: 22px 22px 20px;
    display: grid;
    gap: 14px;
    align-content: start;
    border-top: 4px solid var(--c);
    position: relative;
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  h3 {
    font-size: 18px;
    line-height: 1.3;
    font-weight: 560;
  }
  h3 a {
    text-decoration: none;
  }
  h3 a:hover {
    text-decoration: underline;
  }
  dl {
    margin: 0;
    display: grid;
    gap: 4px;
    font-size: 13px;
  }
  dl div {
    display: grid;
    grid-template-columns: 56px 1fr;
    gap: 8px;
  }
  dt {
    color: var(--ink-3);
  }
  dd {
    margin: 0;
    color: var(--ink-2);
  }
  .headline {
    font-size: 14.5px;
    font-weight: 560;
    line-height: 1.45;
  }
  .claim {
    font-size: 14px;
    line-height: 1.5;
    color: var(--ink-2);
    text-decoration: none;
    padding-left: 12px;
    border-left: 2px solid color-mix(in srgb, var(--c) 50%, transparent);
  }
  .claim:hover {
    color: var(--ink);
  }
  .verdicts {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    padding-top: 12px;
    border-top: 1px dashed var(--line-2);
  }
  .v {
    display: grid;
    gap: 6px;
    text-decoration: none;
    align-content: start;
  }
  .v > .pill {
    justify-self: start;
  }
  .row {
    display: flex;
    gap: 6px;
    align-items: center;
    flex-wrap: wrap;
  }
</style>
