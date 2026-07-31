<script>
  let { username, onBack } = $props();
  let cacheBust = $state(Date.now());
</script>

<div class="fullview">
  <header>
    <button onclick={onBack}>← Back to grid</button>
    <span class="name">{username}</span>
    <a href={`https://cicd-workshop-playground.s3.eu-central-1.amazonaws.com/${username}/index.html`} target="_blank" rel="noreferrer">Open in new tab ↗</a>
  </header>
  <iframe src={`https://cicd-workshop-playground.s3.eu-central-1.amazonaws.com/${username}/index.html?t=${cacheBust}`} title={username} key={cacheBust}></iframe>
</div>

<style>
  .fullview {
    position: fixed;
    inset: 0;
    display: flex;
    flex-direction: column;
    background: var(--bg);
    z-index: 100;
  }
  header {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 8px 16px;
    border-bottom: 1px solid var(--border);
    background: var(--code-bg);
  }
  .name {
    font-family: var(--mono);
    font-weight: 600;
    color: var(--text-h);
    flex: 1;
  }
  button,
  a {
    font: inherit;
    padding: 6px 12px;
    border-radius: 6px;
    border: 1px solid var(--border);
    background: var(--bg);
    color: var(--text-h);
    cursor: pointer;
    text-decoration: none;
  }
  button:hover,
  a:hover {
    border-color: var(--accent-border);
  }
  iframe {
    flex: 1;
    border: 0;
    width: 100%;
  }
</style>
