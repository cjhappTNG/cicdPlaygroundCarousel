<script>
  import { BASE_URL } from './s3.js';

  let { username, viewed, onclick, ontoggleviewed, refreshTick = 0 } = $props();

  const DESIGN_WIDTH = 1024;

  let container = $state(null);
  let iframe = $state(null);
  let scale = $state(0.1);
  let contentW = $state(DESIGN_WIDTH);
  let contentH = $state(768);
  let html = $state('');
  let loadError = $state(false);
  let loaded = $state(false);

  let srcdoc = $derived(
    `<base href="${BASE_URL}/${username}/">${html}`
  );

  async function loadHtml() {
    try {
      const res = await fetch(`/s3-list/${username}/index.html?t=${refreshTick}`);
      if (!res.ok) throw new Error(res.status);
      html = await res.text();
      loadError = false;
    } catch {
      loadError = true;
    } finally {
      loaded = true;
    }
  }

  function onIframeLoad() {
    const doc = iframe?.contentDocument;
    if (!doc) return;
    const body = doc.body;
    const htmlEl = doc.documentElement;
    // Render at the design width; measure how tall the content is.
    contentW = DESIGN_WIDTH;
    contentH = Math.max(body.scrollHeight, htmlEl.scrollHeight, 1);
    iframe.style.height = contentH + 'px';
    iframe.style.width = contentW + 'px';
    recompute();
  }

  function recompute() {
    if (!container) return;
    const cw = container.clientWidth;
    const ch = container.clientHeight;
    scale = Math.min(cw / contentW, ch / contentH);
  }

  let ro;
  $effect(() => {
    if (!container) return;
    ro = new ResizeObserver(recompute);
    ro.observe(container);
    return () => ro?.disconnect();
  });

  $effect(() => {
    // Re-fetch HTML whenever the listing refreshes (refreshTick changes).
    refreshTick;
    loadHtml();
  });
</script>

<div
  class="tile"
  role="button"
  tabindex="0"
  {onclick}
  onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && onclick?.()}
  bind:this={container}
>
  <div class="scaler" style="width:{contentW}px; height:{contentH}px; transform: scale({scale});">
    {#if loadError}
      <div class="err">failed to load</div>
    {:else if html}
      <iframe
        bind:this={iframe}
        {srcdoc}
        title={username}
        sandbox="allow-scripts allow-same-origin"
        onload={onIframeLoad}
      ></iframe>
    {:else if !loaded}
      <div class="loading">…</div>
    {/if}
  </div>
  <div class="overlay">
    <span class="name">{username}</span>
    {#if viewed.has(username)}
      <button
        class="check"
        title="Mark as not viewed"
        onclick={(e) => { e.stopPropagation(); ontoggleviewed?.(); }}
      >✓</button>
    {/if}
  </div>
</div>

<style>
  .tile {
    position: relative;
    aspect-ratio: 4 / 3;
    border: 1px solid var(--border);
    border-radius: 8px;
    overflow: hidden;
    cursor: pointer;
    background: #fff;
    transition: transform 0.15s, box-shadow 0.15s;
  }
  .tile:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow);
  }
  .scaler {
    transform-origin: top left;
    position: absolute;
    top: 0;
    left: 0;
  }
  iframe {
    display: block;
    border: 0;
    width: 1024px;
    background: #fff;
  }
  .overlay {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 4px 8px;
    background: rgba(0, 0, 0, 0.65);
    color: #fff;
    font-size: 13px;
    z-index: 2;
  }
  .name {
    font-family: var(--mono);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .check {
    color: #4ade80;
    font-weight: 700;
    background: none;
    border: none;
    cursor: pointer;
    font-size: inherit;
    padding: 0;
    line-height: 1;
  }
  .check:hover {
    color: #f87171;
  }
  .err,
  .loading {
    width: 1024px;
    padding: 16px;
    color: #888;
    font-family: var(--mono);
  }
</style>
