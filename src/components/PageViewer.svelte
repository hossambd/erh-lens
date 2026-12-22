<script lang="ts">
  import { prefersReducedMotion } from 'svelte/motion';
  import type { Box, Study } from '../lib/types';
  import { pageImage } from '../lib/format';

  let { study, pdfPage, boxes = [] }: { study: Study; pdfPage: number; boxes?: Box[] } = $props();

  let scroller: HTMLDivElement | undefined = $state();
  let zoom = $state(false);
  /** The image that has finished loading. Highlights are drawn only on that page, never on the one before it. */
  let loadedSrc = $state('');

  const src = $derived(pageImage(study, pdfPage));
  const loaded = $derived(loadedSrc === src);
  const top = $derived(boxes.length ? Math.min(...boxes.map((b) => b.y0)) : 0);
  const left = $derived(boxes.length ? Math.min(...boxes.map((b) => b.x0)) : 0);

  // Bring the highlighted passage into view once the page has loaded, and again after zooming.
  $effect(() => {
    const zoomed = zoom;
    if (!loaded || !scroller) return;
    const img = scroller.querySelector('img');
    if (!img) return;
    scroller.scrollTo({
      top: Math.max(0, top * img.clientHeight - scroller.clientHeight * 0.32),
      left: zoomed ? Math.max(0, left * img.clientWidth - 24) : 0,
      behavior: prefersReducedMotion.current ? 'auto' : 'smooth',
    });
  });
</script>

<div class="viewer">
  <div class="toolbar">
    <span class="tiny muted">PDF page {pdfPage} of {study.openCopy.pageCount}</span>
    <button class="btn ghost zoom" onclick={() => (zoom = !zoom)} aria-pressed={zoom}>
      {zoom ? 'Fit width' : 'Zoom in'}
    </button>
  </div>
  <div class="scroller" bind:this={scroller}>
    <div class="page" class:zoom>
      {#key src}
        <img {src} alt="Page {pdfPage} of {study.short}" decoding="async" onload={() => (loadedSrc = src)} />
      {/key}
      {#if loaded}
        {#each boxes as b, i (i)}
          <span
            class="hl"
            style:left="{b.x0 * 100}%"
            style:top="{b.y0 * 100}%"
            style:width="{(b.x1 - b.x0) * 100}%"
            style:height="{(b.y1 - b.y0) * 100}%"
          ></span>
        {/each}
      {/if}
    </div>
  </div>
</div>

<style>
  .viewer {
    border: 1px solid var(--line);
    border-radius: var(--r);
    overflow: hidden;
    background: var(--bg-2);
  }
  .toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px 6px 4px 12px;
    border-bottom: 1px solid var(--line);
    background: var(--surface);
  }
  .zoom {
    height: 28px;
    font-size: 12.5px;
  }
  .scroller {
    height: min(62vh, 640px);
    overflow: auto;
    overscroll-behavior: contain;
  }
  .page {
    position: relative;
    width: 100%;
    min-height: 240px;
    background: white;
  }
  .page.zoom {
    width: 170%;
  }
  img {
    width: 100%;
    height: auto;
  }
  .hl {
    position: absolute;
    background: var(--mark);
    mix-blend-mode: multiply;
    border-radius: 3px;
    box-shadow: 0 0 0 2px var(--mark-strong);
    animation: pulse 1.6s var(--ease) 0.3s 1 both;
  }
  @keyframes pulse {
    0% {
      box-shadow: 0 0 0 0 var(--mark-strong);
    }
    50% {
      box-shadow: 0 0 0 7px rgba(255, 190, 0, 0);
    }
    100% {
      box-shadow: 0 0 0 2px var(--mark-strong);
    }
  }
  @media (prefers-color-scheme: dark) {
    img {
      filter: brightness(0.92);
    }
  }
</style>
