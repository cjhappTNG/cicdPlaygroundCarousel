<script>
  import { fetchParticipants } from './lib/s3.js';
  import { loadViewed, saveViewed } from './lib/storage.js';
  import Tile from './lib/Tile.svelte';
  import FullView from './lib/FullView.svelte';

  let participants = $state([]);
  let viewed = $state(loadViewed());
  let active = $state(null);
  let error = $state(null);
  let loading = $state(true);
  let refreshTick = $state(0);
  let progress = $state(0);

  const REFRESH_MS = 30000;

  $effect(() => {
    saveViewed(viewed);
  });

  let intervalId;
  let rafId;
  let lastRefresh = $state(0);

  async function refresh() {
    try {
      const names = await fetchParticipants();
      participants = names;
      error = null;
    } catch (e) {
      error = e.message;
    } finally {
      loading = false;
    }
    refreshTick++;
    lastRefresh = performance.now();
  }

  refresh();

  $effect(() => {
    intervalId = setInterval(refresh, REFRESH_MS);
    const tick = () => {
      if (lastRefresh > 0) {
        progress = Math.min((performance.now() - lastRefresh) / REFRESH_MS, 1);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      clearInterval(intervalId);
      cancelAnimationFrame(rafId);
    };
  });

  function openFull(name) {
    active = name;
    viewed = new Set(viewed).add(name);
    viewed = viewed;
  }

  function closeFull() {
    active = null;
  }

  function toggleViewed(name) {
    const next = new Set(viewed);
    if (next.has(name)) {
      next.delete(name);
    } else {
      next.add(name);
    }
    viewed = next;
  }

  const viewedCount = $derived(participants.filter((p) => viewed.has(p)).length);
</script>

{#if active}
  <FullView username={active} onBack={closeFull} />
{:else}
  <header class="topbar">
    <h1>Intro Round</h1>
    <span class="counter">{viewedCount}/{participants.length} viewed</span>
    <button onclick={refresh}>↻ Refresh<div class="progress" style="width:{progress * 100}%"></div></button>
  </header>

  {#if loading}
    <p class="status">Loading…</p>
  {:else if error}
    <p class="status error">{error}</p>
  {:else if participants.length === 0}
    <p class="status">No participant pages found.</p>
  {:else}
    <main class="grid">
      {#each participants as name (name)}
        <Tile username={name} viewed={viewed} refreshTick={refreshTick} onclick={() => openFull(name)} ontoggleviewed={() => toggleViewed(name)} />
      {/each}
    </main>
  {/if}
{/if}

<style>
  .topbar {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 12px 24px;
    border-bottom: 1px solid var(--border);
    position: sticky;
    top: 0;
    background: var(--bg);
    z-index: 10;
  }
  .topbar h1 {
    font-size: 20px;
    margin: 0;
    flex: 1;
  }
  .counter {
    font-family: var(--mono);
    color: var(--text);
  }
  button {
    font: inherit;
    padding: 6px 12px;
    border-radius: 6px;
    border: 1px solid var(--border);
    background: var(--bg);
    color: var(--text-h);
    cursor: pointer;
    position: relative;
    overflow: hidden;
  }
  button:hover {
    border-color: var(--accent-border);
  }
  .progress {
    position: absolute;
    left: 0;
    bottom: 0;
    height: 2px;
    background: var(--accent);
    opacity: 0.5;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
    padding: 24px;
  }
  .status {
    padding: 40px;
    text-align: center;
    color: var(--text);
  }
  .status.error {
    color: #c00;
  }
</style>
