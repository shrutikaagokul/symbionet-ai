# SymbioNet AI project state

Updated 10 December 2026 (Asia/Kolkata). Continue from this repository; do not regenerate the application.

## Last verified checkpoint
- Integrated FastAPI/SQLAlchemy backend and React/TypeScript client; 20 functional workspace routes plus public authentication/onboarding.
- Local SQLite persistence; two Alembic revisions; PostgreSQL/Docker configuration prepared but not executed (Docker unavailable).
- Working registration, offline NLP/PDF/CSV, technical screening, OR-Tools LP and greedy baseline, transformation hubs, NetworkX graph, logistics, forecasts, impacts, exchange review/reservation lifecycle, supporting PDFs, notifications, saved language preferences and CSV exports.
- Synthetic seed: 15 organisations, 15 facilities, 20 materials, 15 demands, 3 hubs, six streams × 24 history months.
- Last tests: 61 backend passed; 6 frontend passed; 4 browser workflows passed. Production build passed after splitting frontend into feature modules.
- Actual screenshot evidence exists in evidence/. Browser tests create additional synthetic records; the live DB is not a pristine seed.
- Initial pristine-seed run: OPTIMAL, 19 allocations, 2,839.2 output t. The live controlled benchmark computes optimized 20 t vs greedy 10 t.
- Server launched at http://127.0.0.1:8000 without reload. Shared demo credentials are documented in README.md.

## Architecture decisions retained
Modular monolithic FastAPI, React/Vite, SQLAlchemy/Alembic, OR-Tools GLOP, NetworkX, cached TF-IDF with deterministic extraction, offline Haversine/Leaflet. Explicit simulation boundaries. Quantities normalize to tonnes; monthly records cover one calendar month; reserved/completed amounts cannot be reallocated. PostgreSQL remains the deployment target, SQLite the verified local fallback. No paid API, deployment or real industrial outcome is claimed.

## Completed development milestones
Completed application-specific screening and technical specification forms. Curated rules reject unsupported known uses; unlisted uses require review; unknown/missing properties prevent allocation and approval. Nullable delivered budgets no longer crash ranking. Demand forms edit both bounds for moisture/silica/purity; hubs edit output properties. 61 backend and 6 frontend tests pass; build passes. Both historical migration revisions now contain frozen DDL, with fresh upgrade/idempotence/downgrade and PostgreSQL offline SQL tests passing. Forecast-to-optimizer planning passes eight targeted tests and the browser handoff workflow. The six-page progress PDF is generated, rendered and visually checked. All milestone artifacts are current.

## Exact next implementation actions
1. Add user-supplied monthly history with dataset provenance and role/ownership controls, strict CSV validation, and an explicit source selector for forecasting. Preserve the existing synthetic series and saved run snapshots.
2. Extend common property forms only where required by the remaining matrix; keep unknown values null. Rehearse the demo using docs/DEMO_SCRIPT.md.
3. Preserve frozen historical migration DDL; use a new revision for future schema changes.
4. Remaining extensions: multi-membership accounts, fully normalized property/knowledge tables, broader extraction, full technical translation and deeper accessibility validation.
5. On a Docker-capable host, execute PostgreSQL/Compose and concurrency tests. Obtain domain review of material rules and impact assumptions before any industrial pilot.

## Evidence and limits
No public deployment, pushed commits, demo video, real industry partnerships or accredited validation. Documents under docs/ explain methodology and gaps. Requirements matrix maps the complete request and explicitly records partial scope and validation limits.

## Milestone: application-specific technical screening
New module backend/app/engines/applications.py integrates with matching, optimization exclusions and approval re-screening. Knowledge API exposes rule provenance. Existing scenarios remain functional. Expanded tests include unsupported applications, aliases, stricter property constraints, blank budgets, hub output evidence and review bypass prevention.

## Milestone: stable migrations
Revisions 001 and 002 retain their IDs and schemas but no longer import live ORM metadata. Migration target selection is independent from the application engine. Fresh SQLite upgrades, idempotent upgrades preserving seeded data, downgrade/re-upgrade, and PostgreSQL offline SQL compilation passed (2 targeted tests). PostgreSQL runtime remains untested.

## Browser-discovered regression fixed
Editing a demand with unknown cost/distance limits converted stored null to zero. frontend/src/api.ts now preserves null on create and edit; frontend/src/api.test.ts tests both null and blank inputs. Browser regression now asserts stored values after an unrelated application edit. At that milestone, backend suite passed 53 tests and frontend suite passed 6. The final totals above include forecast planning tests.

## Milestone: forecast-based planning
Forecast outlook links to optimizer scenarios with a category and month. The LP and greedy baseline enforce the same aggregate forecast caps, registered quantities, reservations and month availability. Saved runs retain full forecast history, model evaluation and assumptions. No future inventory is generated, and planning allocations cannot request an exchange from the result dialog. Eight targeted tests pass; full backend suite is 61 passed and production build passes. All four browser workflows pass, including forecast handoff, disabled exchange actions in forecast plans and the empty January scenario.

## Verified artifact checkpoint
Six-page report: output/pdf/symbionet-progress-report.pdf, generated from docs/PROGRESS_REPORT.md and four actual app captures. Every page was rendered and visually checked. The latest browser suite passes 4/4 with completed-render screenshot waits. scripts/start.sh passes bash syntax validation; git diff --check is clean. Local app remains running at http://127.0.0.1:8000. No public deployment or push was performed.
