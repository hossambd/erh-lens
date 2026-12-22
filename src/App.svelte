<script lang="ts">
  import { route } from './lib/router.svelte';
  import { findItem } from './lib/data';
  import SiteHeader from './components/SiteHeader.svelte';
  import SiteFooter from './components/SiteFooter.svelte';
  import SourceDrawer from './components/SourceDrawer.svelte';
  import Tour from './components/Tour.svelte';
  import { tour } from './lib/tour.svelte';
  import Overview from './views/Overview.svelte';
  import Compare from './views/Compare.svelte';
  import Lens from './views/Lens.svelte';
  import Differences from './views/Differences.svelte';
  import Evidence from './views/Evidence.svelte';
  import Sheet from './views/Sheet.svelte';
  import About from './views/About.svelte';

  const TITLES = {
    overview: 'Overview',
    compare: 'H-O-C-E comparison',
    lens: 'Definition lens',
    differences: 'Differences',
    evidence: 'Evidence',
    sheet: 'Expert sheet',
    about: 'Method',
  } as const;

  // Scroll to the top when the view changes, but not when a source opens over it.
  let lastView = route.view;
  $effect(() => {
    if (route.view !== lastView) {
      lastView = route.view;
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
    document.title = `${TITLES[route.view]} · ERH Lens`;
  });

  /** While a source is open, the page behind it is out of reach of the keyboard and of screen readers. */
  const sourceOpen = $derived(Boolean(findItem(route.item)));

  // "#main" would be read as a route, so the skip link moves the focus itself.
  function skip(e: MouseEvent) {
    e.preventDefault();
    document.getElementById('main')?.focus();
  }
</script>

<div class="app" inert={sourceOpen}>
  <a class="skip" href="#main" onclick={skip}>Skip to content</a>
  <SiteHeader />

  <main id="main" tabindex="-1" class:touring={tour.active}>
    {#if route.view === 'overview'}
      <Overview />
    {:else if route.view === 'compare'}
      <Compare />
    {:else if route.view === 'lens'}
      <Lens />
    {:else if route.view === 'differences'}
      <Differences />
    {:else if route.view === 'evidence'}
      <Evidence />
    {:else if route.view === 'sheet'}
      <Sheet />
    {:else}
      <About />
    {/if}
  </main>

  <SiteFooter />
</div>
<p class="visually-hidden" aria-live="polite">{TITLES[route.view]}</p>
<SourceDrawer />
<Tour />

<style>
  /* On a page shorter than the window, the footer stays at the bottom of the window. */
  .app {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    min-height: 100dvh;
  }
  main {
    flex: 1 0 auto;
    outline: none;
    padding-bottom: 40px;
  }
  main.touring {
    padding-bottom: 240px;
  }
  .skip {
    position: absolute;
    left: 12px;
    top: -60px;
    z-index: 100;
    background: var(--ink);
    color: var(--bg);
    padding: 8px 12px;
    border-radius: 8px;
  }
  .skip:focus {
    top: 12px;
  }
</style>
