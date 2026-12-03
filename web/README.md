# web

React + TypeScript single-page app, built with Vite. PDF.js draws quotes; the API's word map is drawn over them as click targets.

```
npm install
npm run dev               # http://localhost:5173, API calls go to the Compose stack on :8000
npm run build             # type-check and build into dist/
npm run check-alignment -- <quote.pdf> <wordmap.json>   # spike check: PDFBox boxes vs PDF.js
```

In Docker, `web/Dockerfile` builds the app and serves it with Caddy, which also forwards `/api` to the API (`web/Caddyfile`).
