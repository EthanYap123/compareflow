# web

React + TypeScript single-page app, built with Vite. PDF.js draws quotes; the API's word map is drawn over them as click targets.

```
npm install
npm run dev               # http://localhost:5173, API calls go to the Compose stack on :8000
npm run build             # type-check and build into dist/
npm run check-alignment -- <quote.pdf> <wordmap.json>   # spike check: PDFBox boxes vs PDF.js
```

In Docker, `web/Dockerfile` builds the app and serves it with Caddy, which also forwards `/api` to the API (`web/Caddyfile`).

| Path | What it is |
| --- | --- |
| `src/prototype/` | Clickable prototype of the six v1 screens, with static data from the fake quote set ([ADR-0008](../docs/adr/0008-coded-prototype-instead-of-figma.md)). Opens at `/` |
| `src/SpikeWorkspace.tsx` | Week 4 spike page: upload a quote and see its word map. Opens at `/#/spike` |
