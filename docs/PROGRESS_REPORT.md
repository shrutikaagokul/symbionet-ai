# SymbioNet AI - Progress Report

Prepared 10 December 2026 (IST). Team Resolute, Rajalakshmi Engineering College, Chennai. RE:IMAGINE 2026 - HED 8.0, PGT Global Network. Track RE:MAKE. Problem HED8-MAK-04, Waste as a Resource. Team reference HED8-REIM-937622.

Submission target: 12 December 2026, 6:00 PM IST. Final development target: 24 December 2026.

## 1. Project Overview

SymbioNet AI is an industrial symbiosis decision-support prototype that identifies and coordinates potential waste-to-resource exchanges. It combines structured inventories, material intelligence, technical screening, mathematical allocation, transformation hubs, human review and impact accounting. All demonstration participants and industrial outcomes are synthetic. Algorithmic screening is not industrial certification.

## 2. Work Completed

A local React/TypeScript frontend is integrated with a FastAPI/SQLAlchemy backend and SQLite persistence. Authentication has hashed passwords, revocable sessions and server-side role/ownership checks. Organisations, facilities, material supplies, demands and transformation hubs can be registered, edited and archived.

Offline material profiling extracts explicit quantities and selected properties from descriptions or text PDFs, preserves provenance and shows unknowns. Compatibility checks enforce categories, mandatory properties, contamination restrictions, dates, processing, cost and distance constraints before ranking. Intended-use rules block known unsupported applications and route unlisted uses to review. Demand forms expose moisture, silica and purity bounds; hub forms expose output properties.

The real OR-Tools GLOP optimizer allocates direct and one-hub pathways under shared supply/demand/hub capacity, yield, reservation and budget constraints. Four objectives, actual greedy comparisons, editable scenario controls, saved runs and CSV exports are implemented. A controlled benchmark computes 20 tonnes delivered globally versus 10 tonnes by greedy matching. Initial pristine-seed integration returned OPTIMAL with 19 allocations and 2,839.2 tonnes delivered; subsequent interactions alter live results.

NetworkX/React Flow displays typed resource relationships and selected allocations. Leaflet supplies an offline coordinate schematic, with calculated Haversine distance, transport costs and emissions. Forecasts use 24 months of synthetic history and chronological validation. The exchange lifecycle supports counterparty review, simulated expert decisions, evidence attachments, transactional reservations, information requests, cancellation/release, completion and in-app notifications.

Forecast outlooks now feed single-month optimizer scenarios with shared category caps for both the LP and greedy plans. Dated inventory and reservation limits remain enforced. Saved scenarios preserve forecast history, evaluation and assumptions. Frozen database migrations have verified upgrade/downgrade paths, and demand edits preserve unknown cost and distance limits.

## 3. Current Development Status

The locally executable core demonstration is functional. The reproducible dataset contains 15 fictional organisations across agriculture, construction and manufacturing; 20 material listings; 15 demands; 3 hubs; and six streams with 24 monthly observations. It includes the proposed 500-tonne/month rice mill.

Actual validation: 61 backend tests passed, 6 frontend tests passed, 4 browser workflows passed, and TypeScript/Vite production build passed. Tests cover constrained allocation, role/ownership boundaries, concurrent reservation safety and the end-to-end jury journey. Screenshots were captured from the running app and visually reviewed.

Partial commitments remain explicit: full schema normalization, multiple memberships/login roles, arbitrary property-entry forms, broader NLP/OCR, full technical Tamil translation and forecast-history upload. PostgreSQL/Docker runtime, real engineering review and industrial pilot validation are pending.

## 4. Technology and Implementation

Frontend: React, TypeScript, Vite, React Router, TanStack Query, React Hook Form, Zod, Recharts, React Flow, Leaflet and Lucide; custom CSS implements the specified design palette. Backend: Python 3.13, FastAPI, Pydantic, SQLAlchemy and Alembic. Intelligence: deterministic extraction, scikit-learn TF-IDF and regression. Allocation: OR-Tools GLOP. Graph: NetworkX. Validation: pytest, Vitest and Playwright.

SQLite is the verified local fallback. PostgreSQL and a non-root Docker/Compose deployment are configured. A local Sentence Transformers model can be optionally enabled, but was not installed or tested. No paid AI credentials are required.

## 5. Challenges and Blockers

Sandbox restrictions initially blocked dependency downloads, local sockets and browser launch; the required actions were run using the approval mechanism. Dependency advisories were addressed; the latest npm installation audit reported zero known vulnerabilities. This does not constitute an independent security review.

Docker is not installed on this host, so the PostgreSQL deployment has not been executed. Verified industrial composition data, regulatory applicability, accredited material testing and measured environmental factors are unavailable. The prototype therefore discloses synthetic rules and illustrative coefficients throughout. No real partnerships, verified environmental outcomes, public deployment or historical progress have been fabricated.

## 6. Next Steps

Before submission: rehearse the 6-7 minute demo, review the captured evidence, record the demo video and review the generated progress PDF. Use the safe local reset command for a clean rehearsal.

Before the final development deadline: execute PostgreSQL/Compose and concurrency tests on a Docker-capable host; review material rules and impact factors with qualified domain experts; prioritize the remaining matrix gaps; conduct an accessibility and Tamil-language review; validate a small industrial pilot only after appropriate testing and regulatory review.

## 7. Project Links and Evidence

Configured repository remote: https://github.com/shrutikaagokul/symbionet-ai. Implementation files are local and have not been pushed. Public deployment URL: none. Local application: http://127.0.0.1:8000. Demo video: not recorded.

Key documents: README.md, PROJECT_STATE.md, REQUIREMENTS_MATRIX.md, docs/ARCHITECTURE.md, docs/OPTIMIZATION_METHODOLOGY.md, docs/TEST_REPORT.md, docs/DEMO_SCRIPT.md and docs/JURY_FAQ.md.

Actual captures: evidence/dashboard.png, material-registration.png, material-intelligence.png, recommendations.png, optimizer.png, baseline-comparison.png, controlled-benchmark.png, knowledge-graph.png, exchange-review.png, forecasts.png, forecast-planning.png, technical-requirements.png, application-review.png and mobile-dashboard.png. Test/CSV evidence: evidence/backend-tests.txt, frontend-tests.txt, frontend-build.txt, e2e-results.json and allocation-export.csv.

Print-ready PDF: output/pdf/symbionet-progress-report.pdf. Regenerate with `.venv/bin/python scripts/generate_progress_report.py`. No mock screenshots are used.
