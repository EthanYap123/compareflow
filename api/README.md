# api

Spring Boot REST API (`/api/v1`), Java 25. Everything builds and runs in Docker, so neither Maven nor Tesseract has to be installed locally.

```
docker build -f api/Dockerfile --target test .   # run all tests, including the OCR measurement
docker compose up --build                       # API + PostgreSQL + web on http://localhost:8000
```

Run both from the repo root. The test stage prints the OCR results at the end.

| Package | What it holds |
| --- | --- |
| `extraction` | Turns any quote document into a word map ([ADR-0005](../docs/adr/0005-extract-quote-text-on-the-server.md), [ADR-0007](../docs/adr/0007-run-tesseract-as-a-process.md)) |
| `spike` | Week 4 spike endpoints, local use only; removed in Sprint 1 |

Spike results: [docs/design/spike-week4.md](../docs/design/spike-week4.md).
