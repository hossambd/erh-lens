<script lang="ts">
  import { fly } from 'svelte/transition';
  import { STOPS, tour, nextStop, previousStop, goToStop, endTour, startTour } from '../lib/tour.svelte';
  import { route } from '../lib/router.svelte';

  const stop = $derived(STOPS[tour.stop]);
  const last = $derived(tour.stop === STOPS.length - 1);

  // A link such as #/overview?tour=1 starts the tour.
  $effect(() => {
    if (route.tour && !tour.active) startTour();
  });
</script>

{#if tour.active}
  <aside class="tour" aria-label="Guided tour" transition:fly={{ y: 24, duration: 240 }}>
    <div class="top">
      <span class="eyebrow">Tour · {tour.stop + 1} of {STOPS.length}</span>
      <button class="x" onclick={endTour} aria-label="End the tour">✕</button>
    </div>
    {#key tour.stop}
      <div class="text" aria-live="polite">
        <h2 class="serif">{stop.title}</h2>
        <p>{stop.body}</p>
        {#if stop.hint}<p class="hint"><span aria-hidden="true">↳</span> {stop.hint}</p>{/if}
      </div>
    {/key}
    <div class="bottom">
      <div class="dots" role="group" aria-label="Tour stops">
        {#each STOPS as s, i (s.hash)}
          <button class:on={i === tour.stop} class:done={i < tour.stop} onclick={() => goToStop(i)} aria-label="Stop {i + 1}: {s.title}" aria-current={i === tour.stop ? 'step' : undefined}></button>
        {/each}
      </div>
      <div class="nav">
        <button class="b" onclick={previousStop} disabled={tour.stop === 0}>Back</button>
        <button class="b primary" onclick={nextStop}>{last ? 'Finish' : 'Next →'}</button>
      </div>
    </div>
  </aside>
{/if}

<style>
  /* Always dark, in both colour schemes, so it reads as a layer above the page. */
  .tour {
    position: fixed;
    left: 20px;
    bottom: 20px;
    z-index: 80;
    width: min(400px, calc(100vw - 24px));
    padding: 14px 16px 14px 18px;
    border-radius: 16px;
    background: #1b1a17;
    color: #f2efe8;
    border: 1px solid #45413a;
    box-shadow: 0 24px 64px -16px rgba(0, 0, 0, 0.55);
    display: grid;
    gap: 10px;
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .eyebrow {
    color: #a39c90;
    font-size: 11px;
  }
  .x {
    width: 28px;
    height: 28px;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: #c8c1b5;
    cursor: pointer;
  }
  .x:hover {
    background: #34312b;
  }
  .text {
    display: grid;
    gap: 6px;
  }
  h2 {
    font-size: 18px;
    line-height: 1.25;
    font-weight: 600;
  }
  p {
    font-size: 13.5px;
    line-height: 1.55;
    color: #d9d3c8;
  }
  .hint {
    color: #a39c90;
    font-size: 12.5px;
  }
  .bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 2px;
  }
  .dots {
    display: flex;
    gap: 6px;
  }
  .dots button {
    width: 8px;
    height: 8px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: #56514a;
    cursor: pointer;
    transition: width 0.2s var(--ease), background 0.2s;
  }
  .dots button.done {
    background: #a39c90;
  }
  .dots button.on {
    width: 22px;
    border-radius: 4px;
    background: #f2efe8;
  }
  .nav {
    display: flex;
    gap: 6px;
  }
  .b {
    height: 32px;
    padding: 0 13px;
    border-radius: 999px;
    border: 1px solid #56514a;
    background: transparent;
    color: #f2efe8;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .b:hover:not(:disabled) {
    border-color: #a39c90;
  }
  .b:disabled {
    opacity: 0.35;
    cursor: default;
  }
  .b.primary {
    background: #f2efe8;
    color: #1b1a17;
    border-color: #f2efe8;
  }
  .tour :focus-visible {
    outline-color: #f2efe8;
  }
  @media (max-width: 640px) {
    .tour {
      left: 12px;
      right: 12px;
      bottom: 12px;
      width: auto;
    }
  }
</style>
