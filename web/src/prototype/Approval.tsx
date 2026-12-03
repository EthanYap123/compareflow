import { useState } from "react";
import type { Role } from "./App";
import { COMPARISON, ROUNDS } from "./data";

type Decision = "approve" | "send_back" | "reject";

const DONE: Record<Decision, string> = {
  approve: "Approved. Raj has been told, and the request is locked.",
  send_back: "Sent back to Raj with your comment. It returns to you when he resubmits.",
  reject: "Rejected. Raj has been told, and the request is locked.",
};

export function Approval({ role }: { role: Role }) {
  const [comment, setComment] = useState("");
  const [decided, setDecided] = useState<Decision | null>(null);
  const round = ROUNDS[0];
  const needsComment = (d: Decision) => d !== "approve" && comment.trim() === "";

  return (
    <div className="decide">
      <div className="crumbs">
        <a href="#/requests">Requests</a> / Decision
      </div>
      <h1>Cement, sand and rebar for Block 12</h1>
      <p className="soft">
        Sent by {round.by} on {round.at}
      </p>

      <h2>Recommended</h2>
      <div className="figure">S$2,801.00</div>
      <p>
        <strong>{round.recommended}</strong>, landed cost before GST. Cheapest of 3 quotes.
      </p>
      <p>&ldquo;{round.reason}&rdquo;</p>

      <h2>Rules</h2>
      <ul className="checks">
        <li>3 quotes for S$1,000 or more</li>
        <li>Every value traced to a quote or marked manual</li>
        <li>Not approving your own request</li>
      </ul>

      <h2>All quotes</h2>
      <ul className="quote-list">
        {COMPARISON.suppliers.map((s) => (
          <li key={s.id}>
            <span>
              <a href="#/compare">{s.name}</a>
              {s.flags > 0 && <div className="warn-text">1 check to look at</div>}
            </span>
            <span className="num">{s.landed}</span>
          </li>
        ))}
      </ul>
      <p className="soft" style={{ marginTop: 8 }}>
        <a href="#/audit">See the history of this request</a>
      </p>

      {role === "requester" ? (
        <p className="flagbox">You are viewing as the requester. Only an approver can decide.</p>
      ) : decided ? (
        <div className="decided" role="status">
          {DONE[decided]}
        </div>
      ) : (
        <>
          <label className="field" style={{ marginTop: 24 }}>
            <span>Comment (needed to send back or reject)</span>
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} />
          </label>
          <div className="actions">
            <button className="btn primary" onClick={() => setDecided("approve")}>
              Approve
            </button>
            <button className="btn" disabled={needsComment("send_back")} onClick={() => setDecided("send_back")}>
              Send back for changes
            </button>
            <button className="btn" disabled={needsComment("reject")} onClick={() => setDecided("reject")}>
              Reject
            </button>
          </div>
          {comment.trim() === "" && <p className="soft" style={{ marginTop: 8 }}>Write a comment to send back or reject.</p>}
        </>
      )}
    </div>
  );
}
