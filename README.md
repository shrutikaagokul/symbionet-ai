# SymbioNet AI

**The Intelligent Industrial Symbiosis Network** — Team Resolute, Rajalakshmi Engineering College, Chennai. RE:IMAGINE 2026 / HED 8.0 / RE:MAKE / HED8-MAK-04. Team reference HED8-REIM-937622.

A working local industrial symbiosis decision-support prototype with material profiling, mandatory compatibility screening, a real OR-Tools network allocator, transformation hubs, graph/logistics views, forecasting, human review, transactional reservations and exports. All industrial data is synthetic; recommendations are not safety certifications.

## Run

Requires Python 3.11+ and Node 22+. First installation needs registry access.

```bash
./scripts/start.sh
```

Open **http://127.0.0.1:8000**. API explorer: http://127.0.0.1:8000/docs.

Demo logins: `admin@symbionet.demo`, `generator@symbionet.demo`, `consumer@symbionet.demo`, `processor@symbionet.demo`, `expert@symbionet.demo`.

Demo password for each: **`Demo-Resolute-2026!`**. The expert is a simulated reviewer. Change these credentials before any public deployment.

## What's implemented

- React/TypeScript/Vite workspace with live FastAPI APIs, SQLAlchemy persistence and Alembic initialization.
- Secure hashed passwords, revocable opaque sessions, role permissions and organisation ownership.
- Organisation/facility/material/demand/hub registration, edit, archive, pagination and CSV import.
- Explicit NLP extraction, synonym classification, cached TF-IDF fallback, PDF provenance and missing-data states.
- Explainable screening and ranking; hazardous, contaminated, unsupported and mandatory-failing paths blocked.
- OR-Tools GLOP allocation with supply/demand/hub constraints, yield, reservations, budgets, four objectives and fair greedy comparison.
- Dynamic NetworkX/React Flow graph, offline Leaflet coordinate map, quantity-sensitive transport costs/emissions.
- Chronologically evaluated forecasts from 24 months of synthetic history, constrained forecast-to-optimizer scenarios, and transparent completed/projected impact.
- Counterparty/expert review, information requests, atomic reservations, cancellation/release and completion history.
- Current-data CSV reports, browser printing, in-app notifications, supporting PDF evidence, saved preferences and essential Tamil navigation/onboarding.

The seed has 15 fictional organisations across 3 sectors, 20 supplies, 15 demands and 3 hubs. The original rice-mill scenario has 500 t for December 2026. Initial baseline run produced 19 feasible simulated allocations. Subsequent demo interactions change the database and calculated results.

## Verification and handover

See [test report](docs/TEST_REPORT.md), [current state](PROJECT_STATE.md), [requirements matrix](REQUIREMENTS_MATRIX.md), [progress report](docs/PROGRESS_REPORT.md), [demo script](docs/DEMO_SCRIPT.md) and [jury FAQ](docs/JURY_FAQ.md). Actual screenshots and browser-test output are in `evidence/`. The six-page [printable progress report](output/pdf/symbionet-progress-report.pdf) includes actual application captures.

Latest verification: **61 backend tests, 6 frontend tests and 4 browser workflows passed**, plus the production build.

```bash
.venv/bin/python -m pytest backend/tests -q
npm run test --prefix frontend
npm run build --prefix frontend
npm run test:e2e --prefix frontend
```

Playwright requires the running app and local Chrome. It creates demo records. For a clean demo, stop the server and run `.venv/bin/python -m scripts.reset_demo --confirm-local-demo-reset`; a backup is preserved.

## Architecture and deployment

[Architecture](docs/ARCHITECTURE.md) · [Database](docs/DATABASE_SCHEMA.md) · [API guide](docs/API_GUIDE.md) · [Optimization](docs/OPTIMIZATION_METHODOLOGY.md) · [Impact](docs/IMPACT_METHODOLOGY.md) · [Deployment](docs/DEPLOYMENT.md).

SQLite is the tested local fallback. PostgreSQL and Docker Compose are prepared, but Docker is unavailable on the implementation host, so that runtime has not been verified. No public deployment was created. The configured Git remote is https://github.com/shrutikaagokul/symbionet-ai; local changes have not been pushed.

[Security and limitations](docs/SECURITY_AND_LIMITATIONS.md) and [data provenance](docs/DATA_PROVENANCE.md) distinguish implementation from remaining commitments. This is a functional prototype with documented gaps, not a declaration that every master requirement or industrial validation is complete.
