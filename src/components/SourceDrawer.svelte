<script lang="ts">
  import { fly, fade } from 'svelte/transition';
  import { itemById } from '../lib/data';
  import { route, closeItem, openItem } from '../lib/router.svelte';
  import { citation, doiUrl, locationParts, pdfAtPage, printedPage, STANCE_LABEL, STANCE_TONE } from '../lib/format';
  import StudyChip from './StudyChip.svelte';
  import FacetBadge from './FacetBadge.svelte';
  import PageViewer from './PageViewer.svelte';
  import ParagraphViewer from './ParagraphViewer.svelte';
  import { tour } from '../lib/tour.svelte';

  const item = $derived(route.item ? itemById[route.item] : undefined);
  const siblings = $derived(item ? item.study.items.map((i) => i.id) : []);
  const index = $derived(item ? siblings.indexOf(item.id) : -1);

  let closeBtn: HTMLButtonElement | undefined = $state();
  let copied = $state(false);

  $effect(() => {
    if (item) closeBtn?.focus({ preventScroll: true });
  });

  function step(d: number) {
    if (index < 0) return;
    const next = siblings[(index + d + siblings.length) % siblings.length];
    openItem(next);
  }

  function onkey(e: KeyboardEvent) {
    if (!item) return;
    if (e.key === 'Escape') closeItem();
    else if (e.key === 'ArrowRight' && !(e.target instanceof HTMLInputElement)) step(1);
    else if (e.key === 'ArrowLeft' && !(e.target instanceof HTMLInputElement)) step(-1);
  }

  async function copyRef() {
    if (!item) return;
    const where = locationParts(item.study, item.anchor).join(', ');
    await navigator.clipboard.writeText(`“${item.quote}” (${where}). ${citation(item.study)}`);
    copied = true;
    setTimeout(() => (copied = false), 1600);
  }
</script>

<svelte:window onkeydown={onkey} />

{#if item}
  <div class="scrim" transition:fade={{ duration: 160 }} onclick={closeItem} aria-hidden="true"></div>
  <div
    class="drawer"
    role="dialog"
    aria-modal="true"
    aria-labelledby="drawer-title"
    transition:fly={{ x: 40, duration: 260, opacity: 0 }}
  >
    <div class="head">
      <div class="who">
        <FacetBadge facet={item.facet} />
        <StudyChip study={item.study} />
        <span class="tiny muted">{index + 1} / {siblings.length}</span>
      </div>
      <div class="nav">
        <button class="btn ghost icon" onclick={() => step(-1)} aria-label="Previous passage">←</button>
        <button class="btn ghost icon" onclick={() => step(1)} aria-label="Next passage">→</button>
        <button class="btn ghost icon" bind:this={closeBtn} onclick={closeItem} aria-label="Close source">✕</button>
      </div>
    </div>

    <div class="body" class:touring={tour.active}>
      <h2 id="drawer-title">{item.label}</h2>
      <p class="summary">{item.summary}</p>

      <blockquote class="serif">
        <span class="q">“</span>{item.quote}<span class="q">”</span>
      </blockquote>

      <div class="loc">
        {#each locationParts(item.study, item.anchor) as part (part)}
          <span class="tag">{part}</span>
        {/each}
      </div>

      {#if item.stance}
        <p class="stance small">
          <span class="pill {STANCE_TONE[item.stance]}">{STANCE_LABEL[item.stance]}</span>
          <span class="muted">
            {item.stanceNote ?? (item.stance === 'supports'
              ? 'Fewer enemies in the new range, as the hypothesis predicts.'
              : 'No fewer enemies in the new range, against the prediction.')}
          </span>
        </p>
      {/if}

      {#if item.note}
        <p class="note"><strong>Note.</strong> {item.note}</p>
      {/if}

      {#if item.anchor.pdfPage && item.study.openCopy.pagePrefix}
        <PageViewer study={item.study} pdfPage={item.anchor.pdfPage} boxes={item.anchor.boxes ?? []} />
      {:else if item.anchor.para && item.study.openCopy.fulltext}
        <ParagraphViewer source={item.study.openCopy.fulltext} para={item.anchor.para} quote={item.quote} />
      {/if}

      {#if item.anchor.method === 'ocr-search'}
        <p class="method tiny muted">
          This open copy is a scanned PDF. The quote was located automatically in its OCR text
          ({item.anchor.score === 1 ? 'exact match' : `${((item.anchor.score ?? 0) * 100).toFixed(1)}% of characters match, and the rest are OCR misreadings`}),
          and the highlight is computed from the recognized word positions.
        </p>
      {:else if item.anchor.para}
        <p class="method tiny muted">Quote located automatically in the open-access full text ({item.study.openCopy.pmcid}).</p>
      {/if}

      <div class="actions">
        {#if pdfAtPage(item.study, item.anchor.pdfPage)}
          <a class="btn" href={pdfAtPage(item.study, item.anchor.pdfPage)} target="_blank" rel="noopener">
            Open PDF{printedPage(item.study, item.anchor.pdfPage) ? ` at ${printedPage(item.study, item.anchor.pdfPage)}` : ''} ↗
          </a>
        {/if}
        {#if item.study.openCopy.html}
          <a class="btn" href={item.study.openCopy.html} target="_blank" rel="noopener">Open full text ↗</a>
        {/if}
        <a class="btn" href={doiUrl(item.study)} target="_blank" rel="noopener">Publisher (DOI) ↗</a>
        <button class="btn ghost" onclick={copyRef}>{copied ? 'Copied ✓' : 'Copy quote + reference'}</button>
      </div>
    </div>
  </div>
{/if}

<style>
  .scrim {
    position: fixed;
    inset: 0;
    background: rgba(20, 19, 17, 0.32);
    z-index: 60;
  }
  .drawer {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    width: min(620px, 100vw);
    z-index: 61;
    background: var(--surface);
    border-left: 1px solid var(--line);
    box-shadow: var(--shadow-lg);
    display: flex;
    flex-direction: column;
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 14px 12px 20px;
    border-bottom: 1px solid var(--line);
  }
  .who {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .nav {
    display: flex;
    gap: 2px;
  }
  .icon {
    width: 36px;
    padding: 0;
    justify-content: center;
  }
  .body {
    overflow: auto;
    padding: 22px 22px 28px;
    display: grid;
    gap: 14px;
    align-content: start;
  }
  @media (max-width: 1060px) {
    /* leave room for the tour card, which sits over the drawer on narrow screens */
    .body.touring {
      padding-bottom: 260px;
    }
  }
  h2 {
    font-size: 20px;
    font-family: var(--serif);
    font-weight: 600;
  }
  .summary {
    color: var(--ink-2);
  }
  blockquote {
    margin: 4px 0 0;
    padding: 16px 18px;
    border-left: 3px solid var(--mark-strong);
    background: color-mix(in srgb, var(--mark) 45%, var(--surface));
    border-radius: 0 var(--r-sm) var(--r-sm) 0;
    font-size: 17px;
    line-height: 1.55;
  }
  .q {
    color: var(--ink-3);
  }
  .loc {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .stance {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  .note {
    font-size: 13.5px;
    padding: 10px 12px;
    border-radius: var(--r-sm);
    background: color-mix(in srgb, var(--mixed) 10%, var(--surface));
    border: 1px solid color-mix(in srgb, var(--mixed) 30%, transparent);
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
</style>
