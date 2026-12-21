<script lang="ts">
  import { studies, studyById } from '../lib/data';
  import { href, route } from '../lib/router.svelte';
  import { STUDY_COLOR, DIRECTION_GLYPH, DIRECTION_LABEL } from '../lib/format';
  import StudyChip from '../components/StudyChip.svelte';
  import SheathChart from '../components/SheathChart.svelte';
  import StripPlot from '../components/StripPlot.svelte';

  const sheath = studyById.sheath2015;
  const pettersen = studyById.pettersen2016;
  const deng = studyById.deng2025;

  type PRow = { pop: string; group: string; n: number; infected: number; worms: number };
  const prow = pettersen.evidenceData.rows as unknown as PRow[];
  const pGroups = (f: (r: PRow) => number) =>
    (['native', 'introduced'] as const).map((g) => ({
      label: g === 'native' ? 'Native' : 'Introduced',
      hollow: g === 'native',
      points: prow.filter((r) => r.group === g).map((r) => ({ v: f(r), label: r.pop, n: r.n })),
    }));

  type DRow = { pop: string; group: string; n: number; taxa: number; prevalenceSum: number };
  const drow = deng.evidenceData.rows as unknown as DRow[];
  const dGroups = (f: (r: DRow) => number) =>
    (['native', 'introduced'] as const).map((g) => ({
      label: g === 'native' ? 'China' : 'Europe',
      hollow: g === 'native',
      points: drow.filter((r) => r.group === g).map((r) => ({ v: f(r), label: r.pop, n: r.n })),
    }));
  const dMean = (g: string) => {
    const r = drow.filter((x) => x.group === g);
    return r.reduce((s, x) => s + x.prevalenceSum, 0) / r.length;
  };
  const ratio = dMean('native') / dMean('introduced');

  const MEASURE = { richness: 'Enemy species', prevalence: 'Prevalence', abundance: 'Enemies per host' };
  const ENEMIES = { 'native-range': 'native-range only', all: 'all parasites', specialist: 'specialists' };
  const COMP = { HA: 'Home vs away', AN: 'Invader vs natives' };
</script>

<div class="wrap page-head">
  <p class="eyebrow">Evidence</p>
  <h1>The numbers behind the verdicts</h1>
  <p class="lead">
    Each paper’s own data, redrawn. Native-range or native populations are hollow, introduced ones filled. Values come
    from the papers’ tables; anything computed here (shares, means) is labelled as such, and every panel links to its
    table.
  </p>
</div>

<section class="wrap panels">
  <article class="card panel" style:--c={STUDY_COLOR.sheath2015}>
    <header>
      <StudyChip study={sheath} size="lg" />
      <a class="tag" href={href(route.view, route.param, 'sheath2015.e.retained')}>Tables 1 and 2 ↗</a>
    </header>
    <h2 class="serif">Release from the home fauna, then local acquisition</h2>
    <SheathChart study={sheath} />
    <p class="tiny muted">{sheath.evidenceData.caption}</p>
  </article>

  <article class="card panel" style:--c={STUDY_COLOR.pettersen2016}>
    <header>
      <StudyChip study={pettersen} size="lg" />
      <a class="tag" href={href(route.view, route.param, 'pettersen2016.o.sampling')}>Table 1 ↗</a>
    </header>
    <h2 class="serif">Same parasites, similar infection rates, fewer worms</h2>
    <div class="two">
      <StripPlot
        title="Share of fish infected with Gyrodactylus"
        groups={pGroups((r) => (r.infected / r.n) * 100)}
        max={100}
        ticks={[0, 25, 50, 75, 100]}
        format={(v) => `${Math.round(v)}%`}
        color="var(--pettersen)"
      />
      <StripPlot
        title="Gyrodactylus worms per fish"
        groups={pGroups((r) => r.worms / r.n)}
        max={3}
        ticks={[0, 1, 2, 3]}
        format={(v) => v.toFixed(2)}
        color="var(--pettersen)"
      />
    </div>
    <p class="tiny muted">
      Both panels are computed here from Table 1 (infected ÷ sampled; worms ÷ sampled). The paper’s own model, on infected
      populations, reports 0.64 vs 0.35 worms per host, and finds no difference in infection probability.
    </p>
  </article>

  <article class="card panel" style:--c={STUDY_COLOR.deng2025}>
    <header>
      <StudyChip study={deng} size="lg" />
      <a class="tag" href={href(route.view, route.param, 'deng2025.e.table2')}>Table 2 ↗</a>
    </header>
    <h2 class="serif">A third of the parasite pressure, and none at all for the Asian clam</h2>
    <div class="two">
      <StripPlot
        title="Summed prevalence of all parasite taxa in S. woodiana (%)"
        groups={dGroups((r) => r.prevalenceSum)}
        max={450}
        ticks={[0, 150, 300, 450]}
        format={(v) => `${Math.round(v)}`}
        color="var(--deng)"
      />
      <StripPlot
        title="Parasite taxa per S. woodiana population (unstandardized)"
        groups={dGroups((r) => r.taxa)}
        max={8}
        ticks={[0, 2, 4, 6, 8]}
        format={(v) => (Number.isInteger(v) ? String(v) : v.toFixed(1))}
        color="var(--deng)"
      />
    </div>
    <div class="ratio">
      <span class="big serif">{ratio.toFixed(1)}×</span>
      <span class="small">summed prevalence, China vs Europe, recomputed from Table 2. It matches the paper’s abstract.</span>
    </div>
    <a class="cfl" href={href(route.view, route.param, 'deng2025.e.cfluminea')}>
      <span class="small"><em>C. fluminea</em> in Europe</span>
      <span class="zeros" aria-hidden="true">{#each Array(7) as _, i (i)}<i></i>{/each}</span>
      <span class="small muted">7 populations, 418 clams, 0 parasites</span>
    </a>
  </article>
</section>

<section class="wrap section">
  <div class="card ledger">
    <div class="lhead">
      <h2 class="serif">Every result, normalized</h2>
      <p class="small muted">These are the rows the definition lens re-judges. Click one to open its evidence.</p>
    </div>
    <div class="table-scroll">
      <table>
        <thead>
          <tr><th>Study</th><th>Comparison</th><th>Measure</th><th>Enemies</th><th>Direction</th><th>Result</th></tr>
        </thead>
        <tbody>
          {#each studies as s (s.id)}
            {#each s.results as r (r.id)}
              <tr>
                <td><StudyChip study={s} size="sm" /></td>
                <td>{COMP[r.comparison]}</td>
                <td>{MEASURE[r.measure]}</td>
                <td>{ENEMIES[r.enemySet]}</td>
                <td><span class="dir {r.direction}" title={DIRECTION_LABEL[r.direction]}>{DIRECTION_GLYPH[r.direction]}</span> <span class="tiny muted">{DIRECTION_LABEL[r.direction]}</span></td>
                <td><a href={href(route.view, route.param, r.evidence[0])}>{r.text}</a></td>
              </tr>
            {/each}
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</section>

<style>
  .panels {
    display: grid;
    gap: 18px;
    padding-top: 24px;
  }
  .panel {
    padding: 22px 24px;
    display: grid;
    gap: 14px;
    border-left: 4px solid var(--c);
  }
  .panel header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .panel header .tag {
    text-decoration: none;
  }
  h2 {
    font-size: 21px;
    font-weight: 580;
  }
  .two {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 28px;
  }
  .ratio {
    display: flex;
    align-items: baseline;
    gap: 12px;
    padding: 12px 14px;
    background: var(--bg-2);
    border-radius: 12px;
  }
  .big {
    font-size: 30px;
    font-weight: 600;
    color: var(--deng);
  }
  .cfl {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-wrap: wrap;
    text-decoration: none;
    padding: 10px 14px;
    border: 1px dashed var(--line-2);
    border-radius: 12px;
  }
  .zeros {
    display: flex;
    gap: 6px;
  }
  .zeros i {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: 1.6px solid var(--deng);
  }
  .ledger {
    padding: 22px;
    display: grid;
    gap: 12px;
  }
  .lhead {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    flex-wrap: wrap;
  }
  .table-scroll {
    overflow-x: auto;
  }
  table {
    width: 100%;
    min-width: 820px;
    border-collapse: collapse;
    font-size: 13.5px;
  }
  th {
    text-align: left;
    font-size: 12px;
    color: var(--ink-3);
    font-weight: 650;
    padding: 8px 10px;
    border-bottom: 1px solid var(--line-2);
  }
  td {
    padding: 9px 10px;
    border-bottom: 1px solid var(--line);
    vertical-align: top;
  }
  td a {
    text-decoration: none;
  }
  td a:hover {
    text-decoration: underline;
  }
  .dir {
    display: inline-grid;
    place-items: center;
    width: 22px;
    height: 22px;
    border-radius: 6px;
    font-weight: 700;
    background: var(--bg-2);
  }
  .dir.lower,
  .dir.absent {
    background: color-mix(in srgb, var(--ok) 16%, transparent);
    color: var(--ok);
  }
  @media (max-width: 900px) {
    .two {
      grid-template-columns: 1fr;
    }
  }
</style>
