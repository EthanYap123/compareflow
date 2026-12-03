// Week 4 spike check: do the API's PDFBox word boxes line up with where PDF.js draws the text?
// Usage: node scripts/check-alignment.mjs <quote.pdf> <wordmap.json>
// For each text run PDF.js finds, it compares the left edge and baseline of the first word
// with the matching PDFBox word. Both are page fractions, so zoom does not change the result.
import { readFile } from "node:fs/promises";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

const [pdfPath, mapPath] = process.argv.slice(2);
const wordMap = JSON.parse(await readFile(mapPath, "utf8"));
const doc = await getDocument({ data: new Uint8Array(await readFile(pdfPath)) }).promise;
const page = await doc.getPage(1);
const { width, height } = page.getViewport({ scale: 1 });
const content = await page.getTextContent();
const boxes = wordMap.pages[0].words;

let worst = 0;
let compared = 0;
for (const item of content.items) {
  const first = item.str.trim().split(/\s+/)[0];
  if (!first) continue;
  const left = item.transform[4] / width;
  const baseline = (height - item.transform[5]) / height;
  const candidates = boxes.filter((b) => b.text === first);
  if (candidates.length === 0) continue;
  const best = candidates
    .map((b) => ({ dx: Math.abs(b.box.x - left), dy: Math.abs(b.box.y + b.box.h - baseline) }))
    .sort((a, b) => a.dx + a.dy - (b.dx + b.dy))[0];
  worst = Math.max(worst, best.dx, best.dy);
  compared++;
}
const pct = (worst * 100).toFixed(2);
console.log(`${pdfPath}: ${compared} words compared, worst offset ${pct}% of the page (${(worst * width).toFixed(1)} pt)`);
process.exit(worst < 0.005 ? 0 : 1);
