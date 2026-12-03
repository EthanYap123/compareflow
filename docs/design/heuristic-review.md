# Heuristic self-review of the screen prototype

The six-screen prototype was reviewed against Nielsen's 10 usability heuristics. Ten issues were found and fixed in the prototype; seven minor ones are left for the sprints. No major issue (severity 3 or 4) is open. This is a self-review by the person who built the prototype, not a test with users, so it will miss problems a new user would find (risk R4).

| Item | Detail |
| --- | --- |
| Date | 3 December 2026 |
| Prototype | `web/src/prototype` ([ADR-0008](../adr/0008-coded-prototype-instead-of-figma.md)), run with `docker compose up` at http://localhost:8000 |
| Walked through | Scenario C from the [fake quote set](../../testdata/quotes/README.md): set up the request, fill Kranji Rock's quote by clicking, compare, approve on a phone, read the history |
| Checked at | 1536 px and 375 px wide, light and dark mode, in Chrome |
| Reviewed and accepted by | Ethan Yap, 3 December 2026 |

Severity follows Nielsen's scale: 1 cosmetic, 2 minor, 3 major, 4 catastrophe.

## Screens

| Screen | Main job | Capture |
| --- | --- | --- |
| Requests list | See every request; approvers see "Needs your decision" first | [1-requests.jpg](screens/1-requests.jpg) |
| Request setup | List the items needed and the quotes received | [2-request-setup.jpg](screens/2-request-setup.jpg) |
| Quote workspace | Fill a quote by clicking; a line traces each value to its place on the quote | [3-quote-workspace.jpg](screens/3-quote-workspace.jpg) |
| Comparison | Price per kg and landed cost on the buyer's GST basis; cheapest marked; failed checks in amber | [4-comparison.jpg](screens/4-comparison.jpg) |
| Approval | Decide on a phone: recommendation, rules, all quotes, approve or send back or reject | [5-approval-375px.jpg](screens/5-approval-375px.jpg) |
| Audit log | Read-only history with the result of the hash-chain check | [6-audit-log.jpg](screens/6-audit-log.jpg) |

## Findings by heuristic

| # | Heuristic | What works | Issues found |
| --- | --- | --- | --- |
| 1 | Visibility of system status | Statuses in plain words ("Waiting for approval"); the workspace says which cell is being filled; checks update as values are filled; the audit log says when the record was last checked | F8, O4 |
| 2 | Match with the real world | The buyer's words: quote, delivery, landed cost, "before GST"; units shown as the supplier wrote them, with the pack size ("1 bag = 50 kg") | None |
| 3 | User control and freedom | Any filled cell can be re-selected and clicked again; "Type it instead" for values that cannot be clicked | O1 |
| 4 | Consistency and standards | One accent for actions and links, one amber for problems; every figure right-aligned in the same monospaced font | F1, F3 |
| 5 | Error prevention | Send back and reject need a comment; the comparison shows both the price as printed and the converted price | F9 |
| 6 | Recognition rather than recall | The quote stays on screen while filling; units come from a list; the rules are listed on the approval screen | None |
| 7 | Flexibility and efficiency | Enter adds an item; after a click, the next empty cell is selected automatically | O3 |
| 8 | Aesthetic and minimalist design | Each screen leads with its answer ("Kranji Rock is cheapest at S$2,801.00"); no decoration beyond tables and rules | F2, F4, F6, O2 |
| 9 | Help users with errors | Failed checks say what was expected and what the quote says, in plain words | O5 |
| 10 | Help and documentation | One-line hints where a step is new (the workspace, the approval comment) | O6, O7 |

## Fixed in the prototype

| ID | Issue | Severity | Fix |
| --- | --- | --- | --- |
| F1 | Figures in tables were left-aligned: a table-cell rule overrode the right-align rule | 2 | Right-align rule made more specific |
| F2 | Every price on the comparison was underlined in link blue, so the table was noisy | 1 | Quiet dotted underline; blue only for the cheapest |
| F3 | Link-styled buttons were underlined, and "Review" used the figures font | 1 | Buttons never underline and always use the text font |
| F4 | After F2, the "Review" button text turned dark on blue (contrast failure) | 2 | Figure-link style limited to plain links; white on blue is 6.8 : 1 |
| F5 | Links in tables were under 24 px tall, too small to tap reliably on a phone | 2 | Minimum 24 px height |
| F6 | On a phone, the header took a quarter of the screen | 1 | "Viewing as" label hidden and the theme button made smaller below 640 px |
| F7 | A screen reader read comparison prices without saying which supplier they belong to | 2 | Each price link names the supplier and whether it is cheapest |
| F8 | On the approval screen, "1 check to look at" wrapped awkwardly beside the amount | 1 | Moved under the supplier's name |
| F9 | Send back and reject were disabled with no reason next to them | 2 | Hint under the buttons until a comment is written |
| F10 | Browsers kept loading the old build after a release, because Caddy let `index.html` be cached | 2 | `index.html` sent with `no-cache`; hashed assets cached for a year |

## Left for the sprints

| ID | Issue | Severity | Plan |
| --- | --- | --- | --- |
| O1 | No way to clear a filled cell except filling it again | 2 | Add "Clear" to the selected cell (Sprint 2, US-04) |
| O2 | The trace line crosses table text on its way to the quote | 1 | Route it behind the table, or along the gap between the panes (Sprint 2, US-05) |
| O3 | No keyboard shortcut to move between cells | 1 | Arrow keys and Tab between cells (Sprint 2) |
| O4 | The comparison has no state for an item a supplier did not quote (edge case E4) | 2 | "Not quoted" in the cell, and the quote marked incomplete (Sprint 3, US-09) |
| O5 | Server errors are not shown anywhere in the prototype | 2 | Messages for each error code in the [OpenAPI spec](openapi.yaml), shown next to the field or action (Sprint 1 onwards) |
| O6 | The trace line is hidden below 860 px; on a phone the source is only highlighted | 1 | Accepted: filling quotes is desk work; approvers on phones see sources by tapping a value |
| O7 | No first-use guide for the workspace beyond the hint bar | 1 | Short empty-state text on the first quote (Sprint 2) |

## Accessibility checks

| Check | Result |
| --- | --- |
| Colour contrast, light theme | Body 16.3 : 1, secondary text 7.2 : 1, links 6.8 : 1, button text 6.8 : 1, amber on its background 5.6 : 1 |
| Colour contrast, dark theme | Body 15.0 : 1, secondary text 8.1 : 1, links 7.2 : 1, button text 7.4 : 1, amber on its background 7.5 : 1 |
| No horizontal page scroll at 375 px | Pass on all six screens (wide tables scroll inside their own box) |
| Keyboard | Every control is a button, link or form field with a visible focus ring |
| Motion | The trace line's draw animation is off when the system asks for reduced motion |

Every pair meets WCAG AA (4.5 : 1). The automated axe check in CI (NFR-10) runs on the real screens from Sprint 1.
