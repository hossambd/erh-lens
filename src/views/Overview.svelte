<script lang="ts">
  import { hypothesis, studies, hik } from '../lib/data';
  import { href } from '../lib/router.svelte';
  import { startTour } from '../lib/tour.svelte';
  import CausalChain from '../components/CausalChain.svelte';
  import StudyCard from '../components/StudyCard.svelte';
  import StudyChip from '../components/StudyChip.svelte';

  let def = $state<'network' | 'revised'>('revised');
  const shown = $derived(def === 'network' ? hypothesis.networkDefinition : hypothesis.revisedDefinition);
  const [sheath, pettersen] = studies;
  const total = studies.reduce((n, s) => n + s.items.length, 0);

  const EXPLORE = [
    { view: 'compare', title: 'H · O · C · E side by side', text: 'Every claim, measure, condition and result of the three studies, side by side, each traced to its passage and marked as supporting or contradicting.' },
    { view: 'lens', title: 'Definition lens', text: 'Pick one of seven formal definitions of ERH and watch each study’s verdict change.' },
    { view: 'differences', title: 'Meaning vs measurement', text: 'Fourteen dimensions, each classified as a difference in meaning, in measurement or in context.' },
    { view: 'evidence', title: 'The numbers', text: 'Each paper’s own data on host species, populations and prevalences, redrawn on a common footing.' },
    { view: 'sheet', title: 'Expert sheet', text: `How the Hi Knowledge experts coded ${hik.summary.rows} ERH tests, and where the three studies sit in the hierarchy of sub-hypotheses.` },
    { view: 'about', title: 'Method', text: 'How every quote was located and verified, the data model, licences and the AI disclosure.' },
  ] as const;
</script>

<section class="wrap hero">
  <div class="intro">
    <h1 class="serif">One hypothesis.<br />Three freshwater studies.<br /><span class="three">Three verdicts.</span></h1>
    <p class="lead">
      Three studies, of fishes in Britain, minnows in Norway and Asian bivalves in Europe, test whether invaders escape
      their parasites. All three compare a host’s native and introduced populations, and they still disagree on the
      answer. This app traces that disagreement to the exact passages, tables and figures, and shows that most of
      it comes from what each study <em>means</em> by “enemy” and “release”.
    </p>
    <div class="cta">
      <button class="btn primary" onclick={startTour}>
        <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><path d="M2 1l8 5-8 5z" fill="currentColor" /></svg>
        Take the 2-minute tour
      </button>
      <a class="btn" href={href('compare')}>Compare the studies</a>
      <a class="btn" href={href('lens')}>Try the definition lens</a>
    </div>
    <p class="proof tiny muted">
      <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="var(--ok)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
      {total} statements, <a href={href('about')}>how they are checked?</a>
    </p>
  </div>

  <aside class="card def">
    <div class="def-head">
      <p class="eyebrow">The hypothesis</p>
      <div class="seg" role="group" aria-label="Definition">
        <button aria-pressed={def === 'network'} onclick={() => (def = 'network')}>2012 network</button>
        <button aria-pressed={def === 'revised'} onclick={() => (def = 'revised')}>2024 revision</button>
      </div>
    </div>
    {#key def}
      <blockquote class="serif">{shown.text}</blockquote>
      <p class="tiny muted">
        <a href={shown.url} target="_blank" rel="noopener">{shown.source}</a>
      </p>
    {/key}
    <p class="why small">
      {#if def === 'revised'}
        {hypothesis.revisedDefinition.why}
      {:else}
        “Absence” is strict, since enemies are rarely gone entirely. The 2024 revision replaces it with “reduced pressure”.
      {/if}
    </p>
  </aside>
</section>

<section class="wrap section">
  <div class="card chain-card">
    <div class="chain-head">
      <h2 class="serif">Where the three studies sit on the causal chain</h2>
    </div>
    <CausalChain />
  </div>
</section>

<section class="wrap studies" aria-label="The three studies">
  {#each studies as s (s.id)}
    <StudyCard study={s} />
  {/each}
</section>

<section class="wrap section">
  <div class="puzzle">
    <div>
      <p class="eyebrow">The puzzle</p>
      <h2 class="serif">Same expert code, opposite verdicts</h2>
      <p>
        The Hi Knowledge experts coded both <StudyChip study={sheath} size="sm" /> and
        <StudyChip study={pettersen} size="sm" /> as <span class="code tag">HAI</span>, a home-vs-away comparison of
        infestation. Sheath was coded <span class="pill ok">Supported</span>, Pettersen
        <span class="pill mixed">Undecided</span>, and Pettersen’s own authors say <em>no support</em>. The measurements
        barely differ, but the meanings do. Sheath counts only the parasites a fish brought from home, while Pettersen
        counts parasite species and sets aside the fact that introduced minnows carry half as many worms.
      </p>
    </div>
    <div class="puzzle-cta">
      <a class="btn primary" href={href('differences')}>See every difference →</a>
      <a class="btn" href={href('lens', 'Q124288505')}>Test it under each definition</a>
    </div>
  </div>
</section>

<section class="wrap section explore" aria-label="Explore">
  {#each EXPLORE as e (e.view)}
    <a class="card tile" href={href(e.view)}>
      <span class="t serif">{e.title}</span>
      <span class="small muted">{e.text}</span>
      <span class="arrow" aria-hidden="true">→</span>
    </a>
  {/each}
</section>

<style>
  .hero {
    display: grid;
    grid-template-columns: 1.35fr 1fr;
    gap: 48px;
    align-items: end;
    padding-top: 56px;
    padding-bottom: 16px;
  }
  .intro {
    display: grid;
    gap: 18px;
  }
  h1 {
    font-size: clamp(38px, 5.4vw, 68px);
    line-height: 1.02;
    font-weight: 540;
    letter-spacing: -0.03em;
  }
  .three {
    background: linear-gradient(90deg, var(--sheath), var(--pettersen) 55%, var(--deng));
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
  .lead {
    font-size: 17.5px;
    line-height: 1.6;
    color: var(--ink-2);
    max-width: 62ch;
  }
  .cta {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
  }
  .proof {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }
  .def {
    padding: 22px;
    display: grid;
    gap: 12px;
  }
  .def-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
  }
  .def blockquote {
    margin: 0;
    font-size: 24px;
    line-height: 1.3;
    font-weight: 480;
    animation: rise 0.4s var(--ease);
  }
  .why {
    color: var(--ink-2);
    padding-top: 12px;
    border-top: 1px dashed var(--line-2);
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
  }
  .chain-card {
    padding: 24px 28px 20px;
    display: grid;
    gap: 14px;
  }
  .chain-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 16px;
    flex-wrap: wrap;
  }
  h2 {
    font-size: 24px;
    font-weight: 560;
  }
  .studies {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 18px;
  }
  .puzzle {
    display: grid;
    grid-template-columns: 1.6fr auto;
    gap: 32px;
    align-items: center;
    padding: 30px 32px;
    border-radius: var(--r-lg);
    background: #1b1a17;
    color: #f6f4ef;
    --ink-3: #a7a096;
    --line: #3a3732;
    --bg-2: #2a2824;
    --surface: #1b1a17;
  }
  .puzzle p {
    margin-top: 10px;
    line-height: 1.65;
    color: #d9d3c8;
    max-width: 78ch;
  }
  .puzzle .tag {
    color: #f6f4ef;
  }
  .puzzle-cta {
    display: grid;
    gap: 10px;
  }
  .puzzle .btn.primary {
    background: #f6f4ef;
    color: #1b1a17;
    border-color: #f6f4ef;
  }
  .puzzle .btn:not(.primary) {
    background: transparent;
    color: #f6f4ef;
    border-color: #55514a;
  }
  .explore {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 14px;
  }
  .tile {
    padding: 20px 22px 18px;
    display: grid;
    gap: 6px;
    text-decoration: none;
    position: relative;
    transition: transform 0.2s var(--ease), box-shadow 0.2s var(--ease);
  }
  .tile:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow);
  }
  .t {
    font-size: 18px;
    font-weight: 600;
  }
  .arrow {
    position: absolute;
    right: 18px;
    top: 18px;
    color: var(--ink-3);
  }
  @media (prefers-color-scheme: dark) {
    .puzzle {
      background: #24221e;
      border: 1px solid #45413a;
    }
  }
  @media (max-width: 1000px) {
    .hero,
    .puzzle {
      grid-template-columns: 1fr;
    }
    .studies,
    .explore {
      grid-template-columns: 1fr;
    }
  }
</style>
