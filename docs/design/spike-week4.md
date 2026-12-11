# Week 4 spike: OCR and the stack

The spike shows that the chosen stack works end to end on a local machine, and that OCR reads clean scans of the fake quotes perfectly but cannot read the poor scan. Running the stack on the Oracle Cloud Ampere VMs was moved to the start of Phase 6 on 12 December 2026.

| Item | Detail |
| --- | --- |
| Date | 3 December 2026 |
| Machine | Windows laptop, Docker Desktop (x86_64), API container limited to 1.5 GB |
| Code | `api/` (Spring Boot 4.2, Java 25), `web/` (React 19, Vite 8, PDF.js 6), `compose.yaml` |
| Test data | [Fake quote set](../../testdata/quotes/README.md) |

## Questions and answers

| Question | Answer | Evidence |
| --- | --- | --- |
| Does Spring Boot 4.2 on Java 25 run with PostgreSQL 17 and Flyway? | Yes. The API starts in 2.9 s and applies the first migration | `docker compose up`, `/actuator/health` = UP, `/api/v1/spike/db` reads the migrated row |
| Does Caddy serve the SPA and forward `/api` to the API on one hostname? | Yes | `http://localhost:8000` serves the app; `/api/v1/spike/*` reaches the API |
| Is OCR accurate enough on clean scans (goal: 90% or more)? | Yes: 100% on both clean inputs | Table below |
| What happens on a poor scan? | OCR fails: 1 of 13 values read | Table below |
| Is OCR fast enough (NFR-02: one page in 10 s)? | Yes on this machine: 0.5 to 1.2 s a page | Table below; to repeat on the Ampere VM |
| Is a text PDF ready fast enough (NFR-02: 3 s)? | Yes: 0.1 to 0.2 s through the API, 3 pages included | `curl` timings |
| Do PDFBox word boxes line up with PDF.js? | Yes: 0.00% offset on all 6 text PDFs | `web/scripts/check-alignment.mjs` |
| Does the API fit in the VM's memory? | Yes: about 350 MB after OCR runs, against 6 GB per VM | `docker stats` |
| Does it build and run on ARM (Ampere)? | Yes: the ARM64 image builds and all 8 tests pass with the same OCR accuracy. Speed on ARM is not known yet | `docker buildx --platform linux/arm64` under emulation, about 10 times slower than native, so its timings are not used |

## OCR results

Accuracy is the share of the quote's quantities, unit prices, line totals, subtotal, delivery, GST and total that OCR reads exactly. Measured by `OcrSpikeTest`, which runs in the Docker test stage.

| File | Input | Values read | Time per page |
| --- | --- | --- | --- |
| C3 | Clean scan, PDF with no text layer, 200 dpi | 13 of 13 (100%) | 1.2 s |
| B2 | Phone photo of a printed quote, JPG | 11 of 11 (100%) | 0.5 s |
| E1 | Poor scan: blurry, tilted 2.5°, 110 dpi, heavy JPEG | 1 of 13 (8%) | 0.6 s |

Deskewing, sharpening and thresholding E1 before OCR were tried by hand, with Tesseract page modes 3 and 6. The best result read 3 values, and some of those wrongly (for example `83,075.28` for `3,075.28`). Pre-processing is not worth building for scans this poor.

**What this means for the goals.** The 90% target for clean scans is met. Poor scans are reported separately, as the plan already says, and fall back to typing the value by hand, marked "manual" (risk R2's mitigation). A quote that comes back with low OCR confidence should tell the requester so, rather than offer wrong values to click.

## Findings that change the design

1. **OCR runs the `tesseract` program, not Tess4J.** Tess4J 5.21 needs a newer Leptonica than Ubuntu 24.04 ships (1.82), and fails at runtime with a missing symbol. Calling the `tesseract` command and reading its TSV output gives the same words, boxes and confidence with no native-library coupling. It also works the same on ARM, and a crash in OCR cannot take the API down. Recorded in [ADR-0007](../adr/0007-run-tesseract-as-a-process.md).
2. **Columns can have no space between them.** PDFBox spaces words in its text output but not in the character positions the word map is built from, so "Lead time:" and "3 working days" first came out as `time:3`. The extractor now also splits on visible gaps, and a test covers it. This is exactly the kind of bug the alignment check exists to catch.
3. **Boxes are stored as fractions of the page.** The browser multiplies them by the rendered page size, so the same word map works at every zoom level and on phones. PDF.js and PDFBox agree to within 0.01 pt.

## Moved to later phases

| Item | Why | Next step |
| --- | --- | --- |
| Create both Ampere VMs in Singapore (risk R9) | Moved to the start of Phase 6 on 12 Dec 2026, so the spike does not hold up Sprint 1. The Oracle sign-up is started (email verified) | Finish the sign-up, then try for 2 × A1 (1 OCPU, 6 GB) and record any capacity errors |
| OCR speed and memory on a real Ampere CPU | ARM64 under emulation proves it runs, not how fast; moved to Phase 6 with the VMs | Run `OcrSpikeTest` on the staging VM |
| PDF summary, email, Object Storage | Not risky; standard libraries | Sprint work |

## Spike code that stays and goes

The extraction classes, their tests, the Dockerfiles, `compose.yaml` and the Vite setup become the start of Sprint 1. `SpikeController`, `SpikeWorkspace.tsx` and the `V1__spike_check.sql` migration are spike-only: the controller has no login or company isolation, and is deleted when the real quote upload is built.
