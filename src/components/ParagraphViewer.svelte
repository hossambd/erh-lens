<script lang="ts">
  import { fulltext } from '../lib/data';
  import { findQuote } from '../lib/textmatch';

  let { source, para, quote }: { source: string; para: string; quote: string } = $props();

  const doc = $derived(fulltext[source]);
  const located = $derived.by(() => {
    for (const sec of doc?.sections ?? []) {
      const i = sec.paragraphs.findIndex((p) => p.id === para);
      if (i >= 0) return { sec, i };
    }
    return null;
  });

  function parts(text: string) {
    const r = findQuote(text, quote);
    if (!r) return [{ text, hit: false }];
    return [
      { text: text.slice(0, r[0]), hit: false },
      { text: text.slice(r[0], r[1]), hit: true },
      { text: text.slice(r[1]), hit: false },
    ];
  }
</script>

{#if located}
  {@const { sec, i } = located}
  <div class="viewer">
    <div class="toolbar">
      <span class="tiny muted">Open full text · {sec.title} · paragraph {i + 1} of {sec.paragraphs.length}</span>
    </div>
    <div class="text serif">
      {#if i > 0}
        <p class="ctx">{sec.paragraphs[i - 1].text}</p>
      {/if}
      <p class="focus">
        {#each parts(sec.paragraphs[i].text) as part, k (k)}{#if part.hit}<mark>{part.text}</mark>{:else}{part.text}{/if}{/each}
      </p>
      {#if i < sec.paragraphs.length - 1}
        <p class="ctx">{sec.paragraphs[i + 1].text}</p>
      {/if}
    </div>
  </div>
{/if}

<style>
  .viewer {
    border: 1px solid var(--line);
    border-radius: var(--r);
    overflow: hidden;
    background: var(--surface);
  }
  .toolbar {
    padding: 8px 12px;
    border-bottom: 1px solid var(--line);
  }
  .text {
    max-height: min(62vh, 640px);
    overflow: auto;
    padding: 18px 20px;
    display: grid;
    gap: 14px;
    font-size: 15px;
    line-height: 1.65;
  }
  .ctx {
    color: var(--ink-3);
    font-size: 14px;
    display: -webkit-box;
    -webkit-line-clamp: 4;
    line-clamp: 4;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
</style>
