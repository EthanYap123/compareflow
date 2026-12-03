# 8. Prototype the screens in code instead of Figma

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

The Phase 3 plan called for six Figma screens, then a heuristic self-review of the prototype. By the time Design reached the screens, the Week 4 spike had already built a React and PDF.js app that draws a real word map over a real quote. Design is behind schedule (Sprint 1 was due to start on 30 November), and screens drawn in Figma would have to be rebuilt in React anyway.

## Decision

Build the six screens (requests list, request setup, quote workspace, comparison, approval, audit log) as a clickable prototype inside `web/src/prototype`, using static data from the fake quote set. The quote workspace uses the real word map of quote C1 from the API, so click-to-fill and source tracing work as they will in the product. The heuristic self-review is done against this prototype.

## Alternatives considered

| Option | Why not |
| --- | --- |
| Figma, as planned | Click-to-fill and the trace from a value to its source can only be faked in Figma; the screens would be drawn twice |
| Skip the prototype and design in Sprint 1 | Loses the review of the whole flow before building it, which is what the heuristic review is for |

## Consequences

- The prototype's styles, layout and components become the starting point of the Sprint 1 screens.
- There is no Figma file to show in a portfolio. Screenshots of the prototype take its place in the design docs.
- The prototype runs with `npm run dev` or `docker compose up`, and needs no account.
