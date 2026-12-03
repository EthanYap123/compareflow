import { useState } from "react";
import type { Role } from "./App";
import { REQUESTS, STATUS_LABEL, type Status } from "./data";

const TABS: { id: string; label: string; match: (s: Status) => boolean }[] = [
  { id: "open", label: "Open", match: (s) => !["approved", "rejected", "closed"].includes(s) },
  { id: "decided", label: "Decided", match: (s) => ["approved", "rejected", "closed"].includes(s) },
  { id: "all", label: "All", match: () => true },
];

export function RequestsList({ role }: { role: Role }) {
  const [tab, setTab] = useState("open");
  const waiting = REQUESTS.filter((r) => r.status === "pending_approval");
  const rows = REQUESTS.filter((r) => TABS.find((t) => t.id === tab)!.match(r.status));

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 16, flexWrap: "wrap" }}>
        <div>
          <h1>Purchase requests</h1>
          <p className="soft">Every request, its quotes and where it is in approval.</p>
        </div>
        {role === "requester" && (
          <a className="btn primary" href="#/setup">
            New request
          </a>
        )}
      </div>

      {role === "approver" && waiting.length > 0 && (
        <section aria-labelledby="needs-me">
          <h2 id="needs-me">Needs your decision</h2>
          <table className="grid">
            <tbody>
              {waiting.map((r) => (
                <tr key={r.id}>
                  <td>
                    <a className="row-link" href="#/approve">
                      {r.title}
                    </a>
                    <div className="soft">
                      {r.requester} recommends a quote of <span className="num">S${r.amount}</span> before GST
                    </div>
                  </td>
                  <td className="num" style={{ verticalAlign: "middle" }}>
                    <a className="btn primary" href="#/approve">
                      Review
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <div className="tabs" role="tablist" aria-label="Filter requests">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="scroll-x">
        <table className="grid">
          <thead>
            <tr>
              <th>Request</th>
              <th>Status</th>
              <th className="num">Quotes</th>
              <th className="hide-sm">Last change</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <a className="row-link" href={r.id === "c" ? "#/setup" : "#/requests"}>
                    {r.title}
                  </a>
                  <div className="soft">{r.requester}</div>
                </td>
                <td>
                  <span className={`status ${r.status}`}>{STATUS_LABEL[r.status]}</span>
                </td>
                <td className="num">{r.quotes}</td>
                <td className="hide-sm soft">{r.updated}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={4}>Nothing here. Requests move to Decided once they are approved, rejected or closed.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
