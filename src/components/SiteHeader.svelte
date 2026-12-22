<script lang="ts">
  import { route, href, type View } from '../lib/router.svelte';
  import { startTour } from '../lib/tour.svelte';

  const NAV: { view: View; label: string }[] = [
    { view: 'overview', label: 'Overview' },
    { view: 'compare', label: 'H · O · C · E' },
    { view: 'lens', label: 'Definition lens' },
    { view: 'differences', label: 'Differences' },
    { view: 'evidence', label: 'Evidence' },
    { view: 'sheet', label: 'Expert sheet' },
    { view: 'about', label: 'Method' },
  ];

  // On a narrow screen the links scroll sideways: keep the current one in view.
  let nav: HTMLElement | undefined = $state();
  $effect(() => {
    route.view;
    nav?.querySelector('[aria-current=page]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  });
</script>

<header>
  <div class="wrap bar">
    <a class="brand" href={href('overview')} aria-label="ERH Lens, home">
      <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
        <circle cx="13" cy="13" r="9" fill="none" stroke="currentColor" stroke-width="2.6" />
        <path d="M20 20l7.5 7.5" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" />
        <circle cx="10" cy="11" r="2.1" fill="var(--sheath)" />
        <circle cx="15.6" cy="10.2" r="2.1" fill="var(--pettersen)" />
        <circle cx="13" cy="15.6" r="2.1" fill="var(--deng)" />
      </svg>
      <span class="name">ERH Lens</span>
    </a>
    <nav aria-label="Views" bind:this={nav}>
      {#each NAV as n (n.view)}
        <a href={href(n.view)} aria-current={route.view === n.view ? 'page' : undefined}>{n.label}</a>
      {/each}
    </nav>
    <button class="tourbtn" onclick={() => startTour()}>
      <svg viewBox="0 0 12 12" width="9" height="9" aria-hidden="true"><path d="M2 1l8 5-8 5z" fill="currentColor" /></svg>
      Tour
    </button>
  </div>
</header>

<style>
  header {
    position: sticky;
    top: 0;
    z-index: 40;
    background: color-mix(in srgb, var(--bg) 86%, transparent);
    backdrop-filter: saturate(1.4) blur(14px);
    -webkit-backdrop-filter: saturate(1.4) blur(14px);
    border-bottom: 1px solid var(--line);
  }
  .bar {
    display: flex;
    align-items: center;
    gap: 24px;
    height: 60px;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    text-decoration: none;
    flex-shrink: 0;
  }
  .name {
    font-family: var(--serif);
    font-size: 19px;
    font-weight: 620;
    letter-spacing: -0.01em;
  }
  nav {
    display: flex;
    gap: 2px;
    margin-left: auto;
    overflow-x: auto;
    scrollbar-width: none;
  }
  nav::-webkit-scrollbar {
    display: none;
  }
  nav a {
    padding: 7px 12px;
    border-radius: 999px;
    font-size: 13.5px;
    font-weight: 550;
    color: var(--ink-2);
    text-decoration: none;
    white-space: nowrap;
    transition: background 0.15s, color 0.15s;
  }
  nav a:hover {
    background: var(--bg-2);
    color: var(--ink);
  }
  nav a[aria-current='page'] {
    background: var(--ink);
    color: var(--bg);
  }
  .tourbtn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-left: -12px;
    padding: 0 12px;
    height: 32px;
    align-self: center;
    border-radius: 999px;
    border: 1px solid var(--line-2);
    background: var(--surface);
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .tourbtn:hover {
    border-color: var(--ink-3);
  }
  @media (max-width: 960px) {
    .bar {
      height: auto;
      flex-wrap: wrap;
      gap: 6px;
      padding-block: 10px 8px;
    }
    .tourbtn {
      order: 2;
      margin-left: auto;
    }
    nav {
      order: 3;
      margin-left: 0;
      width: 100%;
      /* fade the right edge to show that the row scrolls */
      mask-image: linear-gradient(90deg, #000 calc(100% - 36px), transparent);
      padding-right: 28px;
    }
  }
  @media (pointer: coarse) {
    nav a {
      padding-block: 11px;
    }
    .tourbtn {
      height: 40px;
    }
  }
</style>
