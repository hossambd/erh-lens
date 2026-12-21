<script lang="ts">
  import type { Item, Study } from '../lib/types';
  import { href, route } from '../lib/router.svelte';
  import { locationParts, STUDY_COLOR, STANCE_LABEL, STANCE_TONE } from '../lib/format';

  let {
    item,
    study,
    showQuote = false,
    state = 'idle',
    onenter,
    onleave,
  }: {
    item: Item;
    study: Study;
    showQuote?: boolean;
    state?: 'idle' | 'match' | 'dim';
    onenter?: () => void;
    onleave?: () => void;
  } = $props();

  const where = $derived(locationParts(study, item.anchor).slice(0, 3).join(' · '));
</script>

<a
  class="item {state}"
  class:open={route.item === item.id}
  style:--c={STUDY_COLOR[study.id]}
  href={href(route.view, route.param, item.id)}
  onmouseenter={onenter}
  onmouseleave={onleave}
  onfocus={onenter}
  onblur={onleave}
>
  <span class="top">
    <span class="aspect">{item.aspect}</span>
    {#if item.stance}
      <span class="stance {STANCE_TONE[item.stance]}" title={item.stanceNote ?? ''}>{STANCE_LABEL[item.stance]}</span>
    {/if}
  </span>
  <span class="label">{item.label}</span>
  {#if showQuote}
    <span class="quote serif">“{item.quote}”</span>
  {:else}
    <span class="summary">{item.summary}</span>
  {/if}
  <span class="where">
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M4 2h6l3 3v9H4z M10 2v3h3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" /></svg>
    {where}
    {#if item.note}<span class="flag" title={item.note}>note</span>{/if}
  </span>
</a>

<style>
  .item {
    display: grid;
    gap: 5px;
    padding: 12px 14px 11px;
    border-radius: 12px;
    background: var(--surface);
    border: 1px solid var(--line);
    text-decoration: none;
    position: relative;
    transition: opacity 0.2s var(--ease), border-color 0.2s var(--ease), box-shadow 0.2s var(--ease), transform 0.2s var(--ease);
  }
  .item::before {
    content: '';
    position: absolute;
    left: -1px;
    top: 12px;
    bottom: 12px;
    width: 3px;
    border-radius: 0 3px 3px 0;
    background: var(--c);
    opacity: 0;
    transition: opacity 0.2s;
  }
  .item:hover,
  .item.match,
  .item.open {
    border-color: color-mix(in srgb, var(--c) 45%, var(--line));
    box-shadow: var(--shadow);
  }
  .item:hover::before,
  .item.match::before,
  .item.open::before {
    opacity: 1;
  }
  .item.match {
    transform: translateY(-1px);
  }
  .item.dim {
    opacity: 0.38;
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .stance {
    --tone: var(--na);
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 11px;
    font-weight: 650;
    color: var(--tone);
  }
  .stance::before {
    content: '';
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--tone);
  }
  .stance.ok {
    --tone: var(--ok);
  }
  .stance.no {
    --tone: var(--no);
  }
  .aspect {
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  .label {
    font-weight: 620;
    font-size: 14px;
    line-height: 1.3;
  }
  .summary {
    font-size: 13.5px;
    color: var(--ink-2);
    line-height: 1.45;
  }
  .quote {
    font-size: 14px;
    line-height: 1.5;
    color: var(--ink);
  }
  .where {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 11.5px;
    color: var(--ink-3);
    margin-top: 2px;
  }
  .flag {
    margin-left: auto;
    font-size: 10.5px;
    font-weight: 650;
    padding: 1px 6px;
    border-radius: 5px;
    color: var(--mixed);
    background: color-mix(in srgb, var(--mixed) 12%, transparent);
  }
</style>
