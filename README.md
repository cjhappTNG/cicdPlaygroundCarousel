# CI/CD Workshop — Intro Round Carousel

A Svelte web app that shows a tiled overview of participant introduction
pages deployed to an S3 bucket, for use in code workshop intro rounds.

Each participant deploys a small `index.html` into their own folder in a
shared S3 bucket. This app lists those folders and displays each page as
a scaled-down preview tile.

## Features

- **Tiled grid view** — all participant pages shown side by side, scaled
  to fit their tiles without scrollbars.
- **Full view** — click a tile to view the page in a viewport-filling
  iframe; navigate back to the grid via a back button.
- **Viewed checkmark** — opening a page in full view marks it with a ✓
  overlay. The checkmark can be toggled off by clicking it. Viewed state
  is persisted in `localStorage` and survives refreshes.
- **Background refresh** — every 30s the bucket listing is re-fetched
  (new participants appear, removed ones drop off) and each tile
  re-fetches its page content so edits show up. A thin progress bar on
  the refresh button indicates the time to the next refresh.
- **Manual refresh** — the ↻ button triggers an immediate refresh.

## Getting started

```sh
npm install
npm run dev
```

The app runs against the S3 bucket `cicd-workshop-playground`
(`eu-central-1`). The bucket listing is fetched via a Vite dev proxy
(`/s3-list`) to avoid browser CORS restrictions during development.

## How it works

- **Bucket listing** — `src/lib/s3.js` fetches the bucket via the S3
  ListObjectsV2 API (`?list-type=2&delimiter=/`). Each `CommonPrefixes`
  entry corresponds to one participant's folder (their GitHub username).
- **Tile previews** — `src/lib/Tile.svelte` fetches each page's HTML
  through the proxy, injects a `<base>` tag so relative asset URLs
  resolve to S3, and renders it in a `srcdoc` iframe. The iframe's
  content height is measured and a CSS `scale()` transform shrinks it
  to fit the tile.
- **Full view** — `src/lib/FullView.svelte` loads the page directly from
  the S3 URL in a full-viewport iframe.
- **Persistence** — `src/lib/storage.js` saves the set of viewed
  usernames to `localStorage`.

## Production deployment

Deploy the built app into the same S3 bucket (e.g. under a `carousel/`
prefix) so that it is same-origin with the participant pages, avoiding
the need for the dev proxy. Alternatively, configure CORS on the bucket.

```sh
npm run build
# upload dist/ to the bucket
```

## Tech stack

- [Svelte 5](https://svelte.dev/) (runes mode)
- [Vite](https://vite.dev/)

## Credits

This app was entirely vibe-coded with [opencode](https://opencode.ai),
powered by [zai-org/GLM-5.2](https://huggingface.co/zai-org/GLM-5.2)
via [trustedtokens.eu](https://trustedtokens.eu) — not a single line
was written by a human. 🤖
