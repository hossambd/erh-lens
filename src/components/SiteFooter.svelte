<script lang="ts">
  import { studies } from '../lib/data';
  import { doiUrl } from '../lib/format';
  import { REPO_URL } from '../lib/config';
  import { href } from '../lib/router.svelte';
</script>

<footer>
  <div class="wrap grid">
    <div>
      <p class="title serif">ERH Lens</p>
    </div>
    <div>
      <p class="h">Studies</p>
      <ul>
        {#each studies as s (s.id)}
          <li><a href={doiUrl(s)} target="_blank" rel="noopener">{s.short}, <i>{s.journal}</i></a></li>
        {/each}
      </ul>
    </div>
    <div>
      <p class="h">Sources</p>
      <ul>
        <li><a href="https://hi-knowledge.org/" target="_blank" rel="noopener">Hi Knowledge hypothesis network</a></li>
        <li><a href="https://doi.org/10.3897/rio.10.e107393" target="_blank" rel="noopener">Heger et al. 2024, ERH description</a></li>
        <li><a href={href('about')}>Method, licences and AI disclosure</a></li>
        <li><a href={REPO_URL} target="_blank" rel="noopener">Source code and data</a></li>
      </ul>
    </div>
  </div>
</footer>

<style>
  footer {
    border-top: 1px solid var(--line);
    background: var(--bg-2);
    padding: 36px 0 44px;
    margin-top: 40px;
  }
  .grid {
    display: grid;
    grid-template-columns: 1.4fr 1fr 1fr;
    gap: 32px;
  }
  .title {
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 6px;
  }
  .h {
    font-size: 12px;
    font-weight: 650;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ink-3);
    margin-bottom: 8px;
  }
  ul {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 6px;
    font-size: 13.5px;
  }
  a {
    color: var(--ink-2);
  }
  @media (max-width: 760px) {
    .grid {
      grid-template-columns: 1fr;
      gap: 20px;
    }
  }
</style>
