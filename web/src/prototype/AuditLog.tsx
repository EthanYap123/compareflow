import { AUDIT } from "./data";

export function AuditLog() {
  return (
    <>
      <div className="crumbs">
        <a href="#/requests">Requests</a> / <a href="#/setup">Block 12 renovation</a> / History
      </div>
      <h1>History of this request</h1>
      <p className="soft">Entries cannot be edited or deleted. Newest first.</p>
      <div className="chain" role="status">
        <span aria-hidden="true">✓</span> Record intact: all {AUDIT[0].seq} entries for your company were checked on 3 Dec, 06:00.
      </div>
      <ol className="timeline" reversed>
        {AUDIT.map((e) => (
          <li key={e.seq}>
            <div className="when">
              {e.at}, entry {e.seq}
            </div>
            <div>
              <strong>{e.who}</strong> {e.action.charAt(0).toLowerCase() + e.action.slice(1)}
            </div>
            {e.detail && <p className="soft">{e.detail}</p>}
          </li>
        ))}
      </ol>
    </>
  );
}
