import { useEffect, useRef, useState } from "react";
import * as pdfjs from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { extract, type Word, type WordMap } from "./wordMap";
import "./styles.css";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

const ZOOMS = [0.75, 1, 1.5];

/**
 * Week 4 spike: upload a quote, draw the API's word map over it, click a word.
 * Proves that boxes stored as page fractions line up with the page at any zoom.
 */
export function SpikeWorkspace() {
  const [file, setFile] = useState<File | null>(null);
  const [map, setMap] = useState<WordMap | null>(null);
  const [zoom, setZoom] = useState(1);
  const [selected, setSelected] = useState<Word | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onFile(f: File) {
    setFile(f);
    setMap(null);
    setSelected(null);
    setError(null);
    try {
      setMap(await extract(f));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <main>
      <h1>CompareFlow spike: click-to-fill</h1>
      <p className="hint">Pick a file from testdata/quotes. Every outlined word came from the API.</p>
      <input type="file" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
      {error && <p className="error">{error}</p>}
      {map && (
        <p>
          {map.kind}: {map.pages.reduce((n, p) => n + p.words.length, 0)} words in {map.millis} ms.
          Zoom:{" "}
          {ZOOMS.map((z) => (
            <button key={z} aria-pressed={z === zoom} onClick={() => setZoom(z)}>
              {z * 100}%
            </button>
          ))}
        </p>
      )}
      <p className="selected">
        Selected: {selected ? `${selected.text} ${selected.cellRef ?? ""}` : "nothing yet"}
      </p>
      {file && map && <Viewer file={file} map={map} zoom={zoom} onPick={setSelected} />}
    </main>
  );
}

function Viewer({ file, map, zoom, onPick }: { file: File; map: WordMap; zoom: number; onPick: (w: Word) => void }) {
  const page = map.pages[0];
  if (map.kind === "XLSX") {
    return (
      <ul className="cells">
        {page.words.map((w) => (
          <li key={w.cellRef}>
            <button onClick={() => onPick(w)}>
              {w.cellRef}: {w.text}
            </button>
          </li>
        ))}
      </ul>
    );
  }
  if (map.kind === "PASTED_TEXT") {
    return (
      <p className="pasted">
        {page.words.map((w) => (
          <button key={w.charStart} className="word" onClick={() => onPick(w)}>
            {w.text}
          </button>
        ))}
      </p>
    );
  }
  return <PageWithBoxes file={file} words={page.words} zoom={zoom} isPdf={map.kind !== "IMAGE"} onPick={onPick} />;
}

function PageWithBoxes(props: { file: File; words: Word[]; zoom: number; isPdf: boolean; onPick: (w: Word) => void }) {
  const { file, words, zoom, isPdf, onPick } = props;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext("2d")!;
      if (isPdf) {
        const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
        const pdfPage = await doc.getPage(1);
        const viewport = pdfPage.getViewport({ scale: zoom * 1.25 });
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await pdfPage.render({ canvas, canvasContext: ctx, viewport }).promise;
        if (!cancelled) setSize({ w: viewport.width, h: viewport.height });
      } else {
        const bitmap = await createImageBitmap(file);
        const scale = (zoom * 900) / bitmap.width;
        canvas.width = bitmap.width * scale;
        canvas.height = bitmap.height * scale;
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        if (!cancelled) setSize({ w: canvas.width, h: canvas.height });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [file, zoom, isPdf]);

  return (
    <div className="page" style={size ? { width: size.w, height: size.h } : undefined}>
      <canvas ref={canvasRef} />
      {size &&
        words
          .filter((w) => w.box)
          .map((w, i) => (
            <button
              key={i}
              className="box"
              title={`${w.text}${w.confidence != null ? ` (${Math.round(w.confidence)}%)` : ""}`}
              style={{
                left: `${w.box!.x * 100}%`,
                top: `${w.box!.y * 100}%`,
                width: `${w.box!.w * 100}%`,
                height: `${w.box!.h * 100}%`,
              }}
              onClick={() => onPick(w)}
            />
          ))}
    </div>
  );
}
