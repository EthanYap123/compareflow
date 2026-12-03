# Threat model

CompareFlow's biggest risks are one company seeing another's quotes, someone approving a purchase they should not, and a quote file attacking the server. This model lists the threats by STRIDE category for each part of the system, the control for each, and the test that proves the control works. Every control is planned for the build; none is in place yet.

| Item | Detail |
| --- | --- |
| Version | 1.0 |
| Date | 3 December 2026 |
| Method | STRIDE per element, on the data flows below |
| Based on | [Architecture](architecture.md), [data model](data-model.md), [OpenAPI spec](openapi.yaml), [Week 4 spike](spike-week4.md) |

## What is protected

| Asset | Why it matters |
| --- | --- |
| Supplier quotes and prices | Commercially sensitive; a competitor or supplier seeing them is the worst realistic leak |
| Approval decisions | They authorise spending; a forged approval is a direct money risk |
| Audit log | The record an auditor relies on; it must show the truth |
| User accounts | Names, emails and password hashes (PDPA) |
| Secrets | Database password, Object Storage keys, email credentials |

## Data flows and trust boundaries

Every arrow that crosses a dashed boundary is where input is untrusted.

```mermaid
flowchart LR
    subgraph internet["Internet (untrusted)"]
        user([Staff user<br/>browser])
        attacker([Attacker])
    end
    subgraph vm["Oracle Cloud VM"]
        caddy[Caddy<br/>HTTPS]
        api[API<br/>Spring Boot]
        ocr[tesseract<br/>process]
        db[(PostgreSQL)]
    end
    subgraph oci["Oracle Cloud services"]
        os[(Object Storage)]
        mail[Email Delivery]
        vault[Vault]
    end
    fx[Frankfurter<br/>exchange rates]

    user -- "1. login, requests, quote files" --> caddy
    attacker -. "1. same entry point" .-> caddy
    caddy -- "2. /api only" --> api
    api -- "3. page images" --> ocr
    api -- "4. SQL" --> db
    api -- "5. files, short-lived links" --> os
    user -- "6. file download by link" --> os
    api -- "7. invites, approval emails" --> mail
    vault -. "8. secrets at deploy" .-> api
    api -- "9. rate lookup" --> fx
```

| # | Flow | Crosses a boundary | Untrusted input |
| --- | --- | --- | --- |
| 1 | Browser to Caddy | Internet to VM | Everything: requests, cookies, uploaded files |
| 2 | Caddy to API | Inside the VM | Same as 1, after HTTPS ends |
| 3 | API to OCR | Process boundary | Page images rendered from uploaded files |
| 4 | API to database | Inside the VM | Values from users, already validated |
| 5, 6 | Object Storage | VM to cloud, internet to cloud | File links |
| 7 | Email | VM to cloud, then the internet | Names and request titles placed in emails |
| 9 | Exchange rates | VM to internet | The rate returned |

## Threats and controls

Likelihood (L) and impact (I) are rated High, Medium or Low. Every control has a test that runs in CI or a named manual check before release.

### Spoofing

| ID | Threat | L | I | Control | Verified by |
| --- | --- | --- | --- | --- | --- |
| S1 | Password guessing against an approver's account | M | H | bcrypt; login limited to 5 failures per email and 20 per IP in 15 minutes; same answer for wrong email or password | Integration test of the limiter; ZAP |
| S2 | Stolen or fixed session cookie | L | H | Session ID changed at login; cookie HTTP-only, Secure, SameSite=Lax; 8-hour idle timeout; logout ends the session on the server | Integration test; cookie flags checked by ZAP |
| S3 | Cross-site request forgery, for example a page that posts an approval | M | H | CSRF token header on every POST, PUT and DELETE (Spring Security), plus SameSite cookie | Integration test: request without the token gets 403 |
| S4 | Invite link forwarded or guessed | L | M | 32-byte random token, only its hash stored, single use, expires in 7 days | Unit test of token handling |
| S5 | Fake CompareFlow emails (phishing) | L | M | SPF and DKIM for the sending domain in OCI Email Delivery; emails link only to the app's own hostname | Manual check before release |

### Tampering

| ID | Threat | L | I | Control | Verified by |
| --- | --- | --- | --- | --- | --- |
| T1 | A requester edits a quote or value after sending or approval | M | H | API refuses edits unless the request is draft, collecting or changes_requested (`LOCKED`) | Integration test per edit endpoint |
| T2 | A client sends a value with a made-up source location | M | M | The API re-parses the value from the clicked text and checks the locator matches the stored word map | Unit test |
| T3 | Someone with database access edits or deletes audit rows | L | H | No UPDATE or DELETE grant for the app role; trigger blocks both; hash chain shows any change ([ADR-0006](../adr/0006-hash-chained-audit-log.md)) | Test that edits a row directly and expects the chain check to fail |
| T4 | Rules changed after a request is sent, to make it pass or fail | L | M | Each approval round stores a snapshot of the rules it was judged by; rule changes are logged | Integration test |
| T5 | A wrong exchange rate from the rate source | L | M | Rate shown to the user before use, can be overridden, and saved with its date and source | Manual check; unit test of saving |

### Repudiation

| ID | Threat | L | I | Control | Verified by |
| --- | --- | --- | --- | --- | --- |
| R1 | An approver denies approving | M | H | Every decision is an audit event with user, time and comment, in the hash chain | Integration test |
| R2 | An admin denies changing rules, roles or the self-approval setting | L | M | All admin changes are audit events with old and new values (FR-19) | Integration test per admin endpoint |
| R3 | A self-approval goes unnoticed | M | M | Self-approval blocked unless the admin allows it; each one flagged in its round and the audit log (FR-25) | Integration test |

### Information disclosure

| ID | Threat | L | I | Control | Verified by |
| --- | --- | --- | --- | --- | --- |
| I1 | Changing an ID in a URL shows another company's request or quote | H | H | Company ID from the session only; every query filtered by it; child rows reached through their parent; 404 for other companies' IDs | Cross-company test on every endpoint (NFR-03) |
| I2 | A quote file link is shared or leaked | M | M | Private bucket; links expire in 5 minutes; files stored under random keys, not names | Integration test of expiry |
| I3 | Supplier text in a quote runs as script in the browser (stored XSS) | M | H | React escapes all text; no `dangerouslySetInnerHTML`; Content-Security-Policy with no inline scripts; PDF.js renders without running PDF JavaScript | ZAP; CSP header test |
| I4 | Error messages or logs leak data | M | M | Errors use fixed codes and messages; stack traces never sent; logs hold IDs, not quote contents, names or emails | Review; ZAP |
| I5 | Account enumeration through sign-up (`409 email already registered`) | M | L | Accepted: sign-up is rate-limited; the impact is learning that an email has an account | Limiter test |
| I6 | Backups exposed | L | H | Nightly dumps go to the private bucket only; bucket access limited to the VM's credentials | Manual check of bucket policy |
| I7 | Secrets committed to the repo | M | H | Secrets in OCI Vault and GitHub environment secrets; gitleaks in CI | gitleaks in CI |

### Denial of service

| ID | Threat | L | I | Control | Verified by |
| --- | --- | --- | --- | --- | --- |
| D1 | Large or many uploads | M | M | 10 MB limit; type checked by content; uploads limited to 30 an hour per user | Integration test; k6 |
| D2 | A file built to exhaust OCR or memory: a PDF with hundreds of pages, a huge page size, or an XLSX "zip bomb" | M | H | Maximum 20 pages and a pixel limit per page before rendering; OCR in a bounded pool of 2 workers, each run limited to 60 s; POI zip-bomb limits kept on | Unit tests with crafted files |
| D3 | The rate source is down or slow | M | L | 5-second timeout; the user types a rate instead (`FX_UNAVAILABLE`) | Unit test |
| D4 | Oracle reclaims an idle VM (risk R9) | M | M | Uptime checks keep it active; Terraform rebuilds it; nightly dumps restore data | Restore drill before release (NFR-07) |

### Elevation of privilege

| ID | Threat | L | I | Control | Verified by |
| --- | --- | --- | --- | --- | --- |
| E1 | A requester calls the approve endpoint or an admin endpoint | M | H | Role checks on every endpoint in Spring Security, denying by default | Role test per endpoint: each role against each endpoint |
| E2 | A requester approves their own request | M | H | Blocked unless the company allows it (`SELF_APPROVAL`), and flagged when allowed | Integration test |
| E3 | Command injection through OCR | L | H | `tesseract` started with an argument list, never a shell; the file name is a random temp name, never user input ([ADR-0007](../adr/0007-run-tesseract-as-a-process.md)) | Code review; unit test with a hostile file name |
| E4 | The last admin removes their own admin role and locks the company out | L | M | API refuses to remove the last admin (`LAST_ADMIN`) | Integration test |
| E5 | A known flaw in a dependency or base image | M | H | Dependabot; Trivy scans images; CodeQL on the code; no high or critical findings open at release (NFR-05) | CI scans |

## Security headers

Caddy adds these to every response:

| Header | Value |
| --- | --- |
| `Strict-Transport-Security` | `max-age=31536000` |
| `Content-Security-Policy` | `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; connect-src 'self' https://*.objectstorage.ap-singapore-1.oci.customer-oci.com; frame-ancestors 'none'; object-src 'none'; worker-src 'self' blob:` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `same-origin` |

`connect-src` allows the Object Storage host because the browser fetches quote files directly through short-lived links. `worker-src blob:` is for the PDF.js worker.

## Accepted risks

- **I5, account enumeration:** low impact, and rate-limited.
- **Whole-database attacker:** someone with full control of the database could rebuild the audit hash chain. Copying the latest hash into each nightly backup makes this harder to hide but does not prevent it.
- **No real users test the app** (risk R4), so attacks that depend on how people use it, such as approval fatigue, are not tested.
