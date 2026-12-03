import { COMPARISON } from "./data";

export function Comparison() {
  const { suppliers, rows, flag } = COMPARISON;
  return (
    <>
      <div className="crumbs">
        <a href="#/requests">Requests</a> / <a href="#/setup">Block 12 renovation</a> / Compare
      </div>
      <h1>Compare 3 quotes</h1>
      <p>
        Kranji Rock is cheapest at <span className="num">S$2,801.00</span> landed, before GST. Your company is
        GST-registered, so quotes are ranked before GST. Prices are in SGD per kg.
      </p>

      <div className="scroll-x">
        <table className="grid">
          <thead>
            <tr>
              <th>Item</th>
              {suppliers.map((s) => (
                <th key={s.id} className="num">
                  <a href="#/quote">{s.name}</a>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.item}>
                <td>
                  {r.item}
                  <div className="soft">{r.qty}</div>
                </td>
                {r.prices.map((p, i) => (
                  <td key={i} className="num">
                    <a href="#/quote" className={i === r.cheapest ? "cheapest" : undefined} aria-label={`${p} from ${suppliers[i].name}${i === r.cheapest ? ", cheapest" : ""}. Open to see where on the quote.`}>
                      {p}
                    </a>
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td>Items</td>
              {suppliers.map((s) => (
                <td key={s.id} className="num">
                  {s.items}
                </td>
              ))}
            </tr>
            <tr>
              <td>Delivery</td>
              {suppliers.map((s) => (
                <td key={s.id} className="num">
                  {s.delivery}
                </td>
              ))}
            </tr>
            <tr className="total">
              <td>Landed cost before GST</td>
              {suppliers.map((s) => (
                <td key={s.id} className="num">
                  <span className={s.rank === 1 ? "cheapest" : undefined}>{s.landed}</span>
                </td>
              ))}
            </tr>
            <tr>
              <td className="soft">As printed on the quote</td>
              {suppliers.map((s) => (
                <td key={s.id} className="num soft">
                  {s.printed}
                  {s.note && <div style={{ fontFamily: "var(--sans)", fontSize: "0.8rem" }}>{s.note}</div>}
                </td>
              ))}
            </tr>
            <tr>
              <td>Checks</td>
              {suppliers.map((s) => (
                <td key={s.id} className={`num${s.flags ? " warn" : ""}`} style={{ fontFamily: "var(--sans)" }}>
                  {s.flags ? `${s.flags} to look at` : "All pass"}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <div className="flagbox" role="note">
        <strong>{suppliers[flag.supplier].name}:</strong> {flag.text} This does not change its rank, because ranking is
        before GST.
      </div>

      <h2>Send for approval</h2>
      <p className="soft">All 3 rules are met: 3 quotes for S$1,000 or more, every value confirmed, recommended quote is the cheapest.</p>
      <label className="field">
        <span>Recommended quote</span>
        <select defaultValue="c1">
          {suppliers.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}, S${s.landed}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Note for the approver (optional when you pick the cheapest)</span>
        <textarea defaultValue="Cheapest landed cost. Delivers in 5 working days." />
      </label>
      <div className="actions">
        <a className="btn primary" href="#/approve">
          Send for approval
        </a>
      </div>
    </>
  );
}
