import { useEffect, useState } from "react";
import "./prototype.css";
import { RequestsList } from "./RequestsList";
import { RequestSetup } from "./RequestSetup";
import { QuoteWorkspace } from "./QuoteWorkspace";
import { Comparison } from "./Comparison";
import { Approval } from "./Approval";
import { AuditLog } from "./AuditLog";

export type Role = "requester" | "approver";

/**
 * Clickable prototype of the six v1 screens (Phase 3, ADR-0008).
 * Data is static and comes from the fake quote set; nothing is saved.
 */
export function PrototypeApp() {
  const route = useHashRoute();
  const [role, setRole] = useState<Role>("approver");
  const [theme, setTheme] = useTheme();

  const screen = route.split("/")[1] ?? "requests";
  const wide = screen === "quote";

  return (
    <>
      <header className="topbar">
        <a className="brand" href="#/requests">
          CompareFlow<small>Tembusu Build &amp; Renovation</small>
        </a>
        <nav className="topnav" aria-label="Main">
          <a href="#/requests" aria-current={screen === "requests" ? "page" : undefined}>
            Requests
          </a>
          <a href="#/audit" aria-current={screen === "audit" ? "page" : undefined}>
            Audit log
          </a>
        </nav>
        <label>
          <span className="soft hide-sm">Viewing as </span>
          <select aria-label="Viewing as" value={role} onChange={(e) => setRole(e.target.value as Role)}>
            <option value="requester">Raj (requester)</option>
            <option value="approver">Tan (approver)</option>
          </select>
        </label>
        <button className="btn theme-toggle" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </button>
      </header>
      <main className={`content${wide ? " wide" : ""}`}>
        {screen === "requests" && <RequestsList role={role} />}
        {screen === "setup" && <RequestSetup />}
        {screen === "quote" && <QuoteWorkspace />}
        {screen === "compare" && <Comparison />}
        {screen === "approve" && <Approval role={role} />}
        {screen === "audit" && <AuditLog />}
      </main>
    </>
  );
}

function useHashRoute() {
  const [hash, setHash] = useState(window.location.hash || "#/requests");
  useEffect(() => {
    const onChange = () => {
      setHash(window.location.hash || "#/requests");
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return hash.slice(1);
}

function useTheme(): [string, (t: string) => void] {
  const [theme, setThemeState] = useState(() => {
    try {
      return localStorage.getItem("cf-theme") ?? "light";
    } catch {
      return "light";
    }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("cf-theme", theme);
    } catch {
      /* storage blocked: theme still applies for this visit */
    }
  }, [theme]);
  return [theme, setThemeState];
}
