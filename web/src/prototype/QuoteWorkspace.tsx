import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import wordMapJson from "./c1-wordmap.json";
import type { WordMap } from "../wordMap";

const wordMap = wordMapJson as WordMap;
const WORDS = wordMap.pages[0].words;

type Field = "qty" | "price" | "total";
type CellKey = string; // "line:field" or "sum:subtotal" etc.
type Filled = { word: number } | { manual: string };

const LINES = [
  { item: "Portland cement", desc: "Portland cement, 50 kg bag", unit: "bag", pack: "50 kg" },
  { item: "Washed sand", desc: "Washed sand", unit: "ton", pack: null },
  { item: "Rebar T12", desc: "Rebar T12", unit: "kg", pack: null },
];
const FIELDS: { id: Field; label: string }[] = [
  { id: "qty", label: "Qty" },
  { id: "price", label: "Unit price" },
  { id: "total", label: "Line total" },
];
const SUMS = [
  { id: "subtotal", label: "Subtotal" },
  { id: "delivery", label: "Delivery" },
  { id: "gst", label: "GST 9%" },
  { id: "grand", label: "Total" },
];
const ORDER: CellKey[] = [
  ...LINES.flatMap((_, i) => FIELDS.map((f) => `${i}:${f.id}`)),
  ...SUMS.map((s) => `sum:${s.id}`),
];

function findWord(text: string, after = -1) {
  return WORDS.findIndex((w, i) => i > after && w.text === text);
}

/** Line 1 starts filled, as if the requester had already clicked it. */
function initialCells(): Record<CellKey, Filled> {
  return {
    "0:qty": { word: findWord("80") },
    "0:price": { word: findWord("7.20") },
    "0:total": { word: findWord("576.00") },
  };
}

function textOf(f: Filled | undefined) {
  if (!f) return "";
  return "word" in f ? WORDS[f.word].text : f.manual;
}

function num(s: string) {
  const n = Number(s.replace(/[^0-9.-]/g, ""));
  return Number.isFinite(n) && s.trim() !== "" ? n : null;
}

export function QuoteWorkspace() {
  const [cells, setCells] = useState<Record<CellKey, Filled>>(initialCells);
  const [selected, setSelected] = useState<CellKey>("1:qty");
  const [typing, setTyping] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const boardRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<Record<CellKey, HTMLButtonElement | null>>({});
  const [trace, setTrace] = useState<{ d: string; x: number; y: number } | null>(null);
  const [traceKey, setTraceKey] = useState(0);

  const filled = cells[selected];
  const tracedWord = filled && "word" in filled ? filled.word : null;

  const pick = (wordIndex: number) => {
    const next = { ...cells, [selected]: { word: wordIndex } };
    setCells(next);
    const following = ORDER.slice(ORDER.indexOf(selected) + 1).find((k) => !next[k]);
    if (following) setSelected(following);
    setIsTyping(false);
  };

  const saveTyped = () => {
    if (typing.trim() === "") return;
    setCells({ ...cells, [selected]: { manual: typing.trim() } });
    setTyping("");
    setIsTyping(false);
  };

  // Draw the trace from the selected cell to its word on the quote.
  const measure = useCallback(() => {
    const board = boardRef.current;
    const sheet = sheetRef.current;
    const cell = cellRefs.current[selected];
    if (!board || !sheet || !cell || tracedWord === null) {
      setTrace(null);
      return;
    }
    const b = board.getBoundingClientRect();
    const s = sheet.getBoundingClientRect();
    const c = cell.getBoundingClientRect();
    const box = WORDS[tracedWord].box!;
    // End on the outline drawn around the word (2px offset + 2px outline)
    const wx = s.left - b.left + (box.x + box.w) * s.width + 4;
    const wy = s.top - b.top + (box.y + box.h / 2) * s.height;
    const cx = c.left - b.left - 4;
    const cy = c.top - b.top + c.height / 2;
    const mid = (wx + cx) / 2;
    setTrace({ d: `M ${cx} ${cy} C ${mid} ${cy}, ${mid} ${wy}, ${wx} ${wy}`, x: wx, y: wy });
  }, [selected, tracedWord]);

  useLayoutEffect(() => {
    measure();
    setTraceKey((k) => k + 1);
  }, [measure]);

  useEffect(() => {
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const checks = LINES.map((_, i) => {
    const q = num(textOf(cells[`${i}:qty`]));
    const p = num(textOf(cells[`${i}:price`]));
    const t = num(textOf(cells[`${i}:total`]));
    if (q === null || p === null || t === null) return { i, state: "waiting" as const };
    const expected = Math.round(q * p * 100) / 100;
    return { i, state: Math.abs(expected - t) <= 0.01 ? ("pass" as const) : ("flag" as const), expected, t };
  });
  const manualCount = Object.values(cells).filter((f) => "manual" in f).length;
  const filledCount = Object.keys(cells).length;

  return (
    <>
      <div className="crumbs">
        <a href="#/requests">Requests</a> / <a href="#/setup">Block 12 renovation</a> / Kranji Rock Building Supplies
      </div>
      <h1>Fill the quote from Kranji Rock</h1>
      <div className="hint-bar" role="status">
        {selected ? (
          <>
            Select a cell, then click its value on the quote. <strong>Now filling: {labelOf(selected)}.</strong>{" "}
            {!isTyping && (
              <button className="btn quiet" onClick={() => setIsTyping(true)}>
                Type it instead
              </button>
            )}
            {isTyping && (
              <span>
                <input
                  type="text"
                  autoFocus
                  aria-label={`Type ${labelOf(selected)}`}
                  value={typing}
                  onChange={(e) => setTyping(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && saveTyped()}
                  style={{ width: 120 }}
                />{" "}
                <button className="btn" onClick={saveTyped}>
                  Save as manual
                </button>
              </span>
            )}
          </>
        ) : (
          "Every cell is filled."
        )}
      </div>

      <div className="workspace" ref={boardRef}>
        <div className={`quote-sheet${selected ? " picking" : ""}`} ref={sheetRef}>
          <img src="/prototype/c1-kranji-rock.png" alt="Quote KR-26-5510 from Kranji Rock Building Supplies" onLoad={measure} />
          {WORDS.map((w, i) =>
            w.box ? (
              <button
                key={i}
                className={`word${i === tracedWord ? " traced" : ""}${usedWords(cells).has(i) ? " used" : ""}`}
                style={{ left: `${w.box.x * 100}%`, top: `${w.box.y * 100}%`, width: `${w.box.w * 100}%`, height: `${w.box.h * 100}%` }}
                aria-label={`Use ${w.text}`}
                onClick={() => pick(i)}
              />
            ) : null,
          )}
        </div>

        <div>
          <div className="scroll-x">
            <table className="grid fill">
              <thead>
                <tr>
                  <th>Quote line</th>
                  {FIELDS.map((f) => (
                    <th key={f.id} className="num">
                      {f.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {LINES.map((l, i) => (
                  <tr key={i}>
                    <td>
                      {l.desc}
                      <div className="soft" style={{ fontSize: "0.85rem" }}>
                        For: {l.item}. Unit {l.unit}
                        {l.pack ? `, 1 ${l.unit} = ${l.pack}` : ""}
                      </div>
                    </td>
                    {FIELDS.map((f) => (
                      <td key={f.id} className="cell">
                        <Cell
                          k={`${i}:${f.id}`}
                          filled={cells[`${i}:${f.id}`]}
                          selected={selected === `${i}:${f.id}`}
                          flagged={f.id === "total" && checks[i].state === "flag"}
                          onSelect={setSelected}
                          refs={cellRefs}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
                {SUMS.map((s) => (
                  <tr key={s.id} className={s.id === "grand" ? "total" : undefined}>
                    <td colSpan={3}>{s.label}</td>
                    <td className="cell">
                      <Cell k={`sum:${s.id}`} filled={cells[`sum:${s.id}`]} selected={selected === `sum:${s.id}`} flagged={false} onSelect={setSelected} refs={cellRefs} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2>Checks</h2>
          <ul className="checks" style={{ listStyle: "none" }}>
            {checks.map((c) =>
              c.state === "waiting" ? (
                <li key={c.i} className="soft" style={{ listStyle: "none" }}>
                  Line {c.i + 1}: waiting for quantity, price and total
                </li>
              ) : c.state === "pass" ? (
                <li key={c.i}>Line {c.i + 1}: quantity × price matches the line total</li>
              ) : (
                <li key={c.i} className="warn-text" style={{ listStyle: "none" }}>
                  Line {c.i + 1}: quantity × price is {c.expected!.toFixed(2)}, but the quote says {c.t!.toFixed(2)}
                </li>
              ),
            )}
          </ul>
          <p className="soft">
            {filledCount} of {ORDER.length} cells filled. {manualCount === 0 ? "No values typed by hand." : `${manualCount} typed by hand, marked manual.`} All 3 quote lines are matched to request items.
          </p>
          <div className="actions">
            <a className="btn" href="#/setup">
              Back to the request
            </a>
            <a className="btn primary" href="#/compare">
              Compare quotes
            </a>
          </div>
        </div>

        {trace && (
          <svg className="trace" aria-hidden="true" key={traceKey}>
            <path d={trace.d} />
            <circle cx={trace.x} cy={trace.y} r={4} />
          </svg>
        )}
      </div>
    </>
  );
}

function Cell(props: {
  k: CellKey;
  filled: Filled | undefined;
  selected: boolean;
  flagged: boolean;
  onSelect: (k: CellKey) => void;
  refs: React.MutableRefObject<Record<CellKey, HTMLButtonElement | null>>;
}) {
  const { k, filled, selected, flagged, onSelect, refs } = props;
  const text = textOf(filled);
  const source = !filled ? "Empty" : "word" in filled ? "From the quote, page 1" : "Typed by hand";
  return (
    <button
      ref={(el) => {
        refs.current[k] = el;
      }}
      className={`cellbtn${filled ? " filled" : ""}${selected ? " selected" : ""}${flagged ? " flagged" : ""}`}
      aria-pressed={selected}
      aria-label={`${labelOf(k)}: ${text || "empty"}. ${source}.`}
      onClick={() => onSelect(k)}
    >
      {text || " "}
      {filled && "manual" in filled && <span className="src">manual</span>}
    </button>
  );
}

function usedWords(cells: Record<CellKey, Filled>) {
  return new Set(Object.values(cells).flatMap((f) => ("word" in f ? [f.word] : [])));
}

function labelOf(k: CellKey) {
  const [a, b] = k.split(":");
  if (a === "sum") return SUMS.find((s) => s.id === b)!.label.toLowerCase();
  return `line ${Number(a) + 1} ${FIELDS.find((f) => f.id === b)!.label.toLowerCase()}`;
}
