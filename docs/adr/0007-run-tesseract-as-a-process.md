# 7. Run Tesseract as a separate process

- **Status:** Accepted
- **Date:** 2026-12-03
- **Amends:** [ADR-0005](0005-extract-quote-text-on-the-server.md), which named Tess4J as the way to call Tesseract

## Context

ADR-0005 put OCR on the server with Tesseract, called from Java through Tess4J. In the Week 4 spike, Tess4J 5.21 failed at runtime on Ubuntu 24.04: its bundled Leptonica bindings call a function (`pixBackgroundNormTo1MinMax`) that the Ubuntu Leptonica 1.82 library does not have. It also loads the libraries by unversioned names that Ubuntu only provides in the `-dev` packages. Making it work would mean pinning an older Tess4J or building Leptonica by hand, on both x86 and ARM.

## Decision

The API runs the `tesseract` command-line program from Ubuntu's `tesseract-ocr` package, once per page image, and reads its TSV output (one row per word with its box and confidence). Each run has a 60-second timeout. The rest of ADR-0005 stands: OCR runs on the server, and every format becomes the same word map.

## Alternatives considered

| Option | Why not |
| --- | --- |
| Pin an older Tess4J that matches Leptonica 1.82 | Ties the API to an old library and to one distribution's versions; breaks again on the next base image update |
| Build Leptonica and Tesseract from source in the image | Slow builds and more to maintain, on two CPU architectures |
| A newer base image with newer Leptonica | Not offered for the Temurin JRE images used here; would still couple Java code to native versions |

## Consequences

- No native libraries are loaded into the JVM, so an OCR crash cannot take the API down, and the API image needs only the `tesseract-ocr` package.
- Each page starts a new process and writes a temporary image file, which adds a few tens of milliseconds per page. The spike measured 0.5 to 1.2 s per page in total, well under NFR-02's 10 s.
- The temporary file is deleted after each run, so no quote images stay on disk.
