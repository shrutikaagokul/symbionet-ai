# Test report

Validation date: 10 December 2026, Asia/Kolkata. Tests were executed on macOS ARM64, Python 3.13.7, Node 24.8.0, SQLite and local Google Chrome.

| Check | Observed result | Evidence |
|---|---|---|
| Backend pytest | 61 passed | `evidence/backend-tests.txt` |
| Frontend Vitest | 6 passed | `evidence/frontend-tests.txt` |
| Production build | TypeScript + Vite passed | `evidence/frontend-build.txt` |
| Playwright workflows | 4 passed | `evidence/e2e-results.json` |
| npm audit after dependency updates | 0 known vulnerabilities reported at installation | `frontend/package-lock.json`; not a security certification |
| Initial seed optimizer | OPTIMAL, 19 allocations, 2,839.2 output t | Initial integration run; subsequent demo actions change live values |
| Controlled benchmark | Optimized 20 t, greedy 10 t | Unit/API tests; `evidence/controlled-benchmark.png` |
| Docker/PostgreSQL runtime | Not executed | Docker is absent on this host |

## Coverage

Authentication: good/bad login, logout, unauthenticated access, role checks, cross-organisation writes, restricted private documents and notifications, blocked self-registration as admin, blocked self-verification.

Materials: unit conversion, negative quantity, invalid units/dates, monthly-period validation, out-of-range properties, missing data, PDF extraction, unsupported/scanned PDFs, CSV import and all-or-nothing validation.

Screening: known-compatible pair, category/property/contamination/processing/timing/distance/budget failure, unknown mandatory properties, explicit simulation designation, ranking bounds, Haversine distance, negative impact values, intended-use rule rejection, unlisted-use review and mandatory application properties.

Optimization: known-solution benchmark; shared supply, demand and hub limits; yield/residue mass balance; nonnegative allocations; incompatible exclusion; budget; four modes; empty/infeasible problems; fair feasible baseline; saved results; changed supply scales and excluded reservations.

Forecasts: chronological split, actual MAE/RMSE, insufficient or discontinuous history, expected linear predictions and held-out-value sensitivity. Eight additional planning tests cover shared forecast caps, transformation yields, month availability, unchanged reservations, immutable saved forecast inputs, CSV provenance and invalid forecast requests.

Exchange: valid/invalid transitions, review permission, supporting evidence ownership, information requests, atomic capacity reservation, cancellation, completion, changed-evidence re-screening, duplicate transition rejection and concurrent competing reservations.

Browser: login; material and demand forms; NLP profiling; matching detail; exchange request and approval/completion; saved LP results; supply-disruption recalculation; graph; forecasts; CSV download; all workspaces; mobile overflow/navigation; Tamil navigation; paired technical bounds and null edit round trips; forecast scenario handoff, saved assumptions, planning-only actions and empty future inventory. Actual screenshots are captured from this running application.

Migrations: frozen revision DDL passes fresh SQLite upgrade, idempotent repeat upgrade with seed retention, downgrade/re-upgrade and PostgreSQL offline SQL compilation. Offline compilation does not validate PostgreSQL runtime.

## Failures found and corrected

- Sandbox initially blocked registry DNS, local port binding and Chrome launch; required commands were rerun through the approval mechanism.
- Initial dependency versions had npm advisories; patched versions now report zero in the npm installation audit.
- Duplicate form defaults and a Zod/resolver version mismatch initially failed TypeScript; fixed and build rerun.
- Browser selector for an implicit facility label initially timed out; explicit accessible names fixed the workflow.
- Vitest initially included Playwright specs after e2e files were added; a dedicated test include pattern separates the runners.
- Screenshot inspection found a graph capture during route loading; explicit route/render assertions fixed evidence capture.

- Null delivered-cost and distance limits became zero after reopening a demand; the payload builder now preserves null, with unit and browser regressions.
- Forecast controls needed explicit accessible names for reliable selection; added and browser-tested.

## Remaining validation limits

No PostgreSQL integration/concurrency test, Docker build, independent security audit, calibrated industrial emissions validation, real material test, Sentence Transformers model execution, comprehensive screen-reader/keyboard audit or full multilingual review was performed. Charts use illustrative seed history. Browser tests currently exercise an administrator for the continuous jury workflow; API tests cover separate role permissions. External Google Fonts may be unavailable offline; system sans-serif fallback preserves function.

Four backend deprecation warnings originate in installed AnyIO/Starlette and SWIG bindings. Build warnings concern removable pure-annotation comments in Zod; the production build succeeds. These are recorded rather than hidden.
