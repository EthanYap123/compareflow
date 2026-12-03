import { useState, type KeyboardEvent } from "react";
import { REQUEST_C, UNITS, type Item } from "./data";

export function RequestSetup() {
  const [title, setTitle] = useState(REQUEST_C.title);
  const [items, setItems] = useState<Item[]>(REQUEST_C.items);
  const [draft, setDraft] = useState<Item>({ name: "", quantity: "", unit: "kg" });

  const canAdd = draft.name.trim() !== "" && Number(draft.quantity) > 0;

  function add() {
    if (!canAdd) return;
    setItems([...items, { ...draft, name: draft.name.trim() }]);
    setDraft({ name: "", quantity: "", unit: draft.unit });
  }

  function onEnter(e: KeyboardEvent) {
    if (e.key === "Enter") add();
  }

  function update(i: number, patch: Partial<Item>) {
    setItems(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  }

  return (
    <>
      <div className="crumbs">
        <a href="#/requests">Requests</a> / Block 12 renovation
      </div>
      <label className="field">
        <span>What is this request for?</span>
        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} style={{ width: "min(100%, 560px)" }} />
      </label>

      <h2>Items needed</h2>
      <p className="soft">Every quote is compared against this list, in these units.</p>
      <div className="scroll-x">
        <table className="grid">
          <thead>
            <tr>
              <th>Item</th>
              <th className="num">Quantity</th>
              <th>Unit</th>
              <th>
                <span className="hide-sm">Remove</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, i) => (
              <tr key={i}>
                <td>
                  <input type="text" aria-label="Item" value={it.name} onChange={(e) => update(i, { name: e.target.value })} />
                </td>
                <td className="num">
                  <input
                    type="number"
                    aria-label="Quantity"
                    className="num"
                    style={{ width: 110 }}
                    value={it.quantity}
                    onChange={(e) => update(i, { quantity: e.target.value })}
                  />
                </td>
                <td>
                  <select aria-label="Unit" value={it.unit} onChange={(e) => update(i, { unit: e.target.value })}>
                    {UNITS.map((u) => (
                      <option key={u}>{u}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <button className="btn quiet" onClick={() => setItems(items.filter((_, j) => j !== i))} aria-label={`Remove ${it.name}`}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
            <tr>
              <td>
                <input type="text" aria-label="New item" placeholder="Add an item" value={draft.name} onKeyDown={onEnter} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              </td>
              <td className="num">
                <input type="number" aria-label="New item quantity" className="num" style={{ width: 110 }} value={draft.quantity} onKeyDown={onEnter} onChange={(e) => setDraft({ ...draft, quantity: e.target.value })} />
              </td>
              <td>
                <select aria-label="New item unit" value={draft.unit} onChange={(e) => setDraft({ ...draft, unit: e.target.value })}>
                  {UNITS.map((u) => (
                    <option key={u}>{u}</option>
                  ))}
                </select>
              </td>
              <td>
                <button className="btn" onClick={add} disabled={!canAdd}>
                  Add
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Quotes</h2>
      <p className="soft">Your company needs 3 quotes for purchases of S$1,000 or more.</p>
      <table className="grid">
        <tbody>
          {REQUEST_C.quotes.map((q) => (
            <tr key={q.id}>
              <td>
                <a className="row-link" href="#/quote">
                  {q.supplier}
                </a>
                <div className="soft">
                  {q.source}. {q.state}.
                </div>
              </td>
              <td className="num" style={{ verticalAlign: "middle" }}>
                <a className="btn" href="#/quote">
                  Open
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="actions">
        <button className="btn">Upload a quote file</button>
        <button className="btn">Paste quote text</button>
        <button className="btn">Record a quote with no file</button>
        <a className="btn primary" href="#/compare" style={{ marginLeft: "auto" }}>
          Compare quotes
        </a>
      </div>
    </>
  );
}
