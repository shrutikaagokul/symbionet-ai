# Requirements matrix

Canonical detailed acceptance criteria: [development request](docs/DEVELOPMENT_REQUEST.md). Each row tracks the corresponding complete section, including all its bullets. Detailed exceptions will be recorded here after validation.

| Section | Requirement group | Status | Files / evidence |
|---|---|---|---|
| 1 | YOUR ROLE AND EXECUTION OBJECTIVE | Implemented prototype | README.md; docs/TEST_REPORT.md |
| 2 | PROJECT IDENTITY | Implemented | README.md; frontend/src/pages/auth.tsx |
| 3 | AUTONOMOUS EXECUTION AND RESOURCE EFFICIENCY | Ongoing | PROJECT_STATE.md; REQUIREMENTS_MATRIX.md |
| 4 | PROBLEM STATEMENT | Reference scope | docs/DEVELOPMENT_REQUEST.md |
| 5 | CORE PRODUCT OBJECTIVE | Implemented core / partial extensions | backend/app; frontend/src/pages; docs/SECURITY_AND_LIMITATIONS.md |
| 6 | TECHNOLOGY STACK | Implemented with documented fallbacks | backend/requirements.txt; frontend/package.json; docs/ARCHITECTURE.md |
| 7 | APPLICATION ARCHITECTURE | Implemented | backend/app; frontend/src/pages; docs/ARCHITECTURE.md |
| 8 | USER ROLES AND AUTHENTICATION | Implemented / one organisation per user | backend/app/auth.py; backend/tests/test_api.py |
| 9 | INDUSTRY AND FACILITY REGISTRATION | Implemented core / advanced form fields partial | backend/app/main.py; frontend/src/pages/resources.tsx; backend/tests/test_api.py |
| 10 | MATERIAL REGISTRATION AND INVENTORY | Implemented core / provenance and advanced fields partial | backend/app/schemas.py; frontend/src/api.ts; backend/tests/test_api.py |
| 11 | RESOURCE DEMAND REGISTRATION | Implemented percent bounds / arbitrary property UI partial | frontend/src/pages/resources.tsx; backend/app/schemas.py |
| 12 | AI MATERIAL INTELLIGENCE ENGINE | Implemented offline / optional semantic model untested | backend/app/engines/intelligence.py; backend/tests/test_engines.py |
| 13 | CURATED MATERIAL KNOWLEDGE BASE | Implemented illustrative KB / expert validation pending | data/knowledge_base; backend/app/engines/intelligence.py |
| 14 | TECHNICAL COMPATIBILITY ENGINE | Implemented and tested; curated rules remain unverified | backend/app/engines/matching.py; backend/tests/test_engines.py |
| 15 | TRANSFORMATION HUB ENGINE | Implemented with editable output properties | backend/app/engines/matching.py; backend/app/db.py; backend/tests/test_api.py |
| 16 | MULTI-INDUSTRY SYMBIOSIS OPTIMIZER — SIGNATURE FEATURE | Implemented and verified | backend/app/engines/optimization.py; backend/tests/test_engines.py; evidence/controlled-benchmark.png |
| 17 | INDUSTRIAL KNOWLEDGE GRAPH | Implemented | backend/app/main.py; frontend/src/pages/graph.tsx; evidence/knowledge-graph.png |
| 18 | LOGISTICS INTELLIGENCE | Implemented offline approximation | backend/app/engines/matching.py; frontend/src/pages/insights.tsx |
| 19 | PREDICTIVE SUPPLY AND DEMAND INTELLIGENCE | Implemented forecasts and constrained planning / history upload pending | backend/app/engines/forecast.py; backend/tests/test_engines.py |
| 20 | ENVIRONMENTAL AND ECONOMIC IMPACT ENGINE | Implemented illustrative estimates | backend/app/engines/matching.py; docs/IMPACT_METHODOLOGY.md; backend/tests/test_api.py |
| 21 | EXCHANGE MANAGEMENT AND HUMAN VALIDATION | Implemented and verified | backend/app/services.py; frontend/src/pages/exchanges.tsx; backend/tests/test_api.py |
| 22 | REGULATORY AWARENESS | Checklists implemented / authoritative validation pending | frontend/src/pages/help.tsx; docs/SECURITY_AND_LIMITATIONS.md |
| 23 | FRONTEND PAGES AND NAVIGATION | Implemented with related pages consolidated | frontend/src/main.tsx; frontend/e2e/platform.spec.ts |
| 24 | DASHBOARD REQUIREMENTS | Implemented core / richer role dashboards partial | frontend/src/pages/dashboard.tsx; backend/app/main.py |
| 25 | OPTIMIZER WORKSPACE UI | Implemented | frontend/src/pages/optimizer.tsx; frontend/e2e/platform.spec.ts |
| 26 | DESIGN SYSTEM | Implemented / desktop sidebar collapse partial | frontend/src/styles.css; frontend/src/components/ui.tsx; evidence/ |
| 27 | ACCESSIBILITY AND MULTILINGUAL SUPPORT | Essential Tamil implemented / full audit pending | frontend/src/i18n.ts; frontend/e2e/platform.spec.ts |
| 28 | DATABASE DESIGN | Core schema implemented / full normalization partial | backend/app/db.py; backend/migrations; docs/DATABASE_SCHEMA.md |
| 29 | BACKEND API | Implemented / normalized entity endpoint expansion partial | backend/app/main.py; docs/API_GUIDE.md; backend/tests/test_api.py |
| 30 | DEMONSTRATION DATASET | Implemented and verified | backend/app/seed.py; data/seed/ecosystem.json; backend/tests/test_api.py |
| 31 | REPORTS AND EXPORTS | CSV and browser print implemented | backend/app/main.py; frontend/src/pages/help.tsx; frontend/e2e/platform.spec.ts |
| 32 | SECURITY AND RELIABILITY | Prototype controls verified / independent audit pending | backend/app/auth.py; backend/app/main.py; backend/tests/test_api.py |
| 33 | TESTING REQUIREMENTS | 61 backend + 6 frontend + 4 browser passed; build passed | docs/TEST_REPORT.md; evidence/ |
| 34 | PERFORMANCE | Prototype performance implemented / load testing pending | backend/app/db.py; backend/app/engines; frontend/vite.config.ts |
| 35 | DEPLOYMENT | Local verified / Docker and PostgreSQL untested | scripts/start.sh; Dockerfile; docker-compose.yml; docs/DEPLOYMENT.md |
| 36 | DEVELOPMENT EXECUTION PHASES | A-C implemented; D-E substantially implemented | PROJECT_STATE.md; docs/PROGRESS_REPORT.md |
| 37 | PROGRESS REPORT EVIDENCE | Six-page PDF generated, rendered and visually verified | evidence/; docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py |
| 38 | FINAL DOCUMENTATION | Documentation reconciled with verified prototype | README.md; docs/; PROJECT_STATE.md |
| 39 | FINAL JURY DEMONSTRATION | Script and benchmark ready / video and rehearsal pending | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; evidence/ |
| 40 | DEFINITION OF DONE | Core demo functional; full acceptance not declared | docs/TEST_REPORT.md; docs/SECURITY_AND_LIMITATIONS.md |
| 41 | FINAL EXECUTION COMMAND | Implemented / continuation active | PROJECT_STATE.md |

## Active milestone

Sections 11, 14, 15, 19, 28 and 37 are advanced and verified: intended-use screening, technical forms, unknown-value preservation, forecast planning, durable migrations and printable progress evidence. Existing architecture and working modules are retained. Next implementation gap: user-supplied history with provenance and ownership controls.

### Verified milestone: intended-use screening

Application rules: `backend/app/engines/applications.py`; integration: matching/optimization engines and knowledge API. Regression tests in `backend/tests/test_engines.py`, `backend/tests/test_api.py`, `frontend/src/api.test.ts` verify unsupported use exclusion, unknown-use review, mandatory percent bounds, hub output properties and nullable budgets. Initial milestone: 51 backend / 5 frontend passed. Migration and forecast milestones below extend the verified coverage.

### Verified milestone: migration durability

Sections 7, 28 and 35: `backend/migrations/versions/001_foundation.py` and `002_account_workflow.py` use explicit frozen DDL; `env.py` selects its database independently. `backend/tests/test_migrations.py`: 2 passing tests exercise fresh upgrade, repeat upgrade, downgrade/re-upgrade, data retention and PostgreSQL offline compilation. This is not PostgreSQL runtime verification.

### Null preservation regression

Sections 10, 11, 14 and 33: explicit null price/cost/distance values now survive edit forms without becoming zero. `frontend/src/api.ts`, `frontend/src/api.test.ts`, and the technical-demand Playwright workflow cover the round trip.

### Forecast-to-optimizer milestone

Sections 19, 25 and 39: forecast outlook hands off a selected month/category to scenario controls. Shared aggregate caps constrain both LP and greedy plans, registered availability limits still apply, and saved scenarios retain forecast inputs and metrics. `backend/tests/test_planning.py`: 8 passed; forecast handoff browser workflow passed. User history upload remains an extension.

## Detailed acceptance traceability

Every enumerated or bulleted requirement from the master request is mapped below. Paragraph requirements remain mapped by the 41 section rows above. These pointers identify implementation and relevant checks; they do not assert that every requirement is complete. Partial sections and validation gaps retain their status above and in SECURITY_AND_LIMITATIONS.md.

| ID | Requirement | Implementation / documentation | Validation / limit |
|---|---|---|---|
| 3.01 | Inspect the existing workspace before creating or modifying files. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 3.02 | Preserve working existing code. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 3.03 | Establish architecture and interfaces before implementing dependent modules. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 3.04 | Create a persistent PROJECT_STATE.md containing implementation status, architecture decisions, pending tasks, blockers and exact next actions. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 3.05 | Create REQUIREMENTS_MATRIX.md mapping every requirement in this prompt to implementation files and tests. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 3.06 | Update these documents at meaningful milestones. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 3.07 | Do not repeatedly reproduce the entire codebase in chat. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 3.08 | Do not provide long explanations while implementation remains pending. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 3.09 | Reuse existing components, utilities, schemas and services. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 3.10 | Avoid unnecessary frameworks, duplicate dependencies and excessive abstraction. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 3.11 | Do not repeatedly rewrite working files for cosmetic reasons. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 3.12 | Proceed autonomously through implementation phases without requesting approval for routine decisions. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 3.13 | Ask for clarification only when a genuinely essential decision or unavailable credential blocks progress. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 3.14 | Prefer free, open-source, locally executable technologies. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 3.15 | Do not purchase services or create paid infrastructure. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 3.16 | Do not expose credentials or hardcode secrets. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 3.17 | Do not falsely claim successful execution, deployment, testing or validation. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 3.18 | Do not fabricate screenshots, commit histories, benchmarks, industrial partnerships or environmental outcomes. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 3.19 | When a tool, dependency or external service is unavailable, implement a clearly documented functional fallback where possible. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 3.20 | If the execution limit is approaching, preserve a runnable checkpoint and update PROJECT_STATE.md with precise continuation instructions. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 3.21 | Prioritize completing the core working system before optional polish. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 3.22 | Continue implementing until all feasible acceptance criteria are satisfied. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 4.01 | Information asymmetry between industries. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 4.02 | Lack of structured industrial waste inventories. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 4.03 | Difficulty identifying technical material compatibility. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 4.04 | Inefficient manual buyer-supplier matching. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 4.05 | High transportation, storage and processing costs. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 4.06 | Lack of coordinated network-wide resource allocation. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 4.07 | Inadequate supply and demand forecasting. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 4.08 | Limited environmental impact visibility. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 4.09 | Insufficient trust, quality verification and regulatory awareness. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 5.01 | Register organisations and industrial facilities. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 5.02 | Register available industrial waste and byproducts. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 5.03 | Register material requirements. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 5.04 | Extract structured material properties from unstructured descriptions and technical documents. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 5.05 | Identify technically plausible secondary material applications. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 5.06 | Screen and rank compatible industrial exchanges. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 5.07 | Coordinate multiple competing supply and demand requirements simultaneously. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 5.08 | Identify transformation pathways for materials that lack direct matches. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 5.09 | Estimate logistics feasibility, processing costs and transportation emissions. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 5.10 | Forecast future material availability and demand. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 5.11 | Estimate economic and environmental benefits. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 5.12 | Visualize the interconnected industrial resource network. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 5.13 | Request human expert validation. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 5.14 | Coordinate, track and document approved exchanges. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.01 | React with TypeScript. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.02 | Vite. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.03 | Tailwind CSS. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.04 | React Router. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.05 | TanStack Query for API state. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.06 | React Hook Form and Zod for forms. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.07 | Recharts for analytics. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.08 | React Flow or Cytoscape.js for industrial network visualization. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.09 | Leaflet for geospatial visualization. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.10 | Lucide icons. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.11 | Accessible reusable UI components. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.12 | Python 3.11 or a compatible supported version. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.13 | FastAPI. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.14 | Pydantic. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.15 | SQLAlchemy. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.16 | Alembic. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.17 | PostgreSQL as the primary database. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.18 | SQLite as a documented local demonstration fallback where practical. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.19 | Scikit-learn. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.20 | Sentence Transformers. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.21 | Deterministic material classification and extraction rules. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.22 | TF-IDF similarity as an offline fallback. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.23 | PyMuPDF or pypdf for text-based PDF extraction. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.24 | Google OR-Tools. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.25 | NetworkX. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.26 | Linear programming or mixed-integer programming where justified. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.27 | SciPy optimization as an optional documented fallback. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.28 | Docker and Docker Compose. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.29 | Environment-variable configuration. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.30 | Git-compatible repository. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.31 | Pytest for backend testing. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.32 | Vitest for frontend tests. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 6.33 | Playwright for critical end-to-end workflows where supported. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 8.01 | Waste Generator | backend/app/auth.py; backend/app/main.py | backend/tests/test_api.py |
| 8.02 | Resource Consumer | backend/app/auth.py; backend/app/main.py | backend/tests/test_api.py |
| 8.03 | Waste Processor / Transformation Hub Operator | backend/app/auth.py; backend/app/main.py | backend/tests/test_api.py |
| 8.04 | Industry Expert / Reviewer | backend/app/auth.py; backend/app/main.py | backend/tests/test_api.py |
| 8.05 | Platform Administrator | backend/app/auth.py; backend/app/main.py | backend/tests/test_api.py |
| 8.06 | Registration and login. | backend/app/auth.py; backend/app/main.py | backend/tests/test_api.py |
| 8.07 | Secure password hashing. | backend/app/auth.py; backend/app/main.py | backend/tests/test_api.py |
| 8.08 | Session or token-based authentication. | backend/app/auth.py; backend/app/main.py | backend/tests/test_api.py |
| 8.09 | Protected frontend routes. | backend/app/auth.py; backend/app/main.py | backend/tests/test_api.py |
| 8.10 | Backend-enforced role permissions. | backend/app/auth.py; backend/app/main.py | backend/tests/test_api.py |
| 8.11 | Organisation-level data ownership. | backend/app/auth.py; backend/app/main.py | backend/tests/test_api.py |
| 8.12 | Logout. | backend/app/auth.py; backend/app/main.py | backend/tests/test_api.py |
| 8.13 | Demo accounts for each role. | backend/app/auth.py; backend/app/main.py | backend/tests/test_api.py |
| 8.14 | Clear indication when operating in a simulated demo environment. | backend/app/auth.py; backend/app/main.py | backend/tests/test_api.py |
| 9.01 | Organisation name. | backend/app/db.py; frontend/src/pages/resources.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 9.02 | Industrial sector. | backend/app/db.py; frontend/src/pages/resources.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 9.03 | Industry type. | backend/app/db.py; frontend/src/pages/resources.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 9.04 | Organisation roles. | backend/app/db.py; frontend/src/pages/resources.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 9.05 | Facility name. | backend/app/db.py; frontend/src/pages/resources.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 9.06 | Location and address. | backend/app/db.py; frontend/src/pages/resources.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 9.07 | City, state and country. | backend/app/db.py; frontend/src/pages/resources.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 9.08 | Latitude and longitude. | backend/app/db.py; frontend/src/pages/resources.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 9.09 | Production capacity where relevant. | backend/app/db.py; frontend/src/pages/resources.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 9.10 | Operating status. | backend/app/db.py; frontend/src/pages/resources.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 9.11 | Material generation capabilities. | backend/app/db.py; frontend/src/pages/resources.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 9.12 | Material consumption capabilities. | backend/app/db.py; frontend/src/pages/resources.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 9.13 | Processing capabilities. | backend/app/db.py; frontend/src/pages/resources.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 9.14 | Contact information. | backend/app/db.py; frontend/src/pages/resources.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 9.15 | Verification status. | backend/app/db.py; frontend/src/pages/resources.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 10.01 | Material name. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts |
| 10.02 | Material category. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts |
| 10.03 | Source industry and facility. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts |
| 10.04 | Material description. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts |
| 10.05 | Available quantity. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts |
| 10.06 | Quantity unit. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts |
| 10.07 | Availability period. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts |
| 10.08 | Generation frequency. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts |
| 10.09 | Location. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts |
| 10.10 | Material price or disposal cost. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts |
| 10.11 | Physical form. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts |
| 10.12 | Moisture content where applicable. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts |
| 10.13 | Chemical composition where applicable. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts |
| 10.14 | Quality characteristics. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts |
| 10.15 | Contamination information. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts |
| 10.16 | Processing status. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts |
| 10.17 | Storage requirements. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts |
| 10.18 | Relevant restrictions. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts |
| 10.19 | Supporting technical reports. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts |
| 10.20 | Availability start and end dates. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts |
| 10.21 | Verification status. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts |
| 11.01 | Required material or functional material category. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts; frontend/e2e/platform.spec.ts |
| 11.02 | Intended application. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts; frontend/e2e/platform.spec.ts |
| 11.03 | Quantity required. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts; frontend/e2e/platform.spec.ts |
| 11.04 | Required delivery period. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts; frontend/e2e/platform.spec.ts |
| 11.05 | Accepted material alternatives. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts; frontend/e2e/platform.spec.ts |
| 11.06 | Mandatory technical properties. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts; frontend/e2e/platform.spec.ts |
| 11.07 | Minimum and maximum acceptable property ranges. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts; frontend/e2e/platform.spec.ts |
| 11.08 | Quality requirements. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts; frontend/e2e/platform.spec.ts |
| 11.09 | Required processing. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts; frontend/e2e/platform.spec.ts |
| 11.10 | Maximum acceptable delivered cost. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts; frontend/e2e/platform.spec.ts |
| 11.11 | Maximum transport distance if applicable. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts; frontend/e2e/platform.spec.ts |
| 11.12 | Virgin material baseline cost. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts; frontend/e2e/platform.spec.ts |
| 11.13 | Priority. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts; frontend/e2e/platform.spec.ts |
| 11.14 | Verification requirements. | backend/app/schemas.py; frontend/src/pages/resources.tsx; frontend/src/api.ts | backend/tests/test_api.py; frontend/src/api.test.ts; frontend/e2e/platform.spec.ts |
| 12.01 | User-entered descriptions. | backend/app/engines/intelligence.py; frontend/src/pages/intelligence.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 12.02 | Structured material properties. | backend/app/engines/intelligence.py; frontend/src/pages/intelligence.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 12.03 | Text-based PDF technical reports. | backend/app/engines/intelligence.py; frontend/src/pages/intelligence.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 12.04 | CSV data. | backend/app/engines/intelligence.py; frontend/src/pages/intelligence.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 12.05 | Extract text from supported documents. | backend/app/engines/intelligence.py; frontend/src/pages/intelligence.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 12.06 | Normalize text and units. | backend/app/engines/intelligence.py; frontend/src/pages/intelligence.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 12.07 | Identify candidate material names and categories. | backend/app/engines/intelligence.py; frontend/src/pages/intelligence.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 12.08 | Extract explicitly stated quantities and material properties. | backend/app/engines/intelligence.py; frontend/src/pages/intelligence.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 12.09 | Map known synonyms to standardized material categories. | backend/app/engines/intelligence.py; frontend/src/pages/intelligence.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 12.10 | Use semantic similarity to identify plausible material classifications and applications. | backend/app/engines/intelligence.py; frontend/src/pages/intelligence.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 12.11 | Compare extracted information with the curated material knowledge base. | backend/app/engines/intelligence.py; frontend/src/pages/intelligence.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 12.12 | Return a structured profile with provenance and missing information. | backend/app/engines/intelligence.py; frontend/src/pages/intelligence.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 12.13 | Present extracted values for user confirmation before persistence. | backend/app/engines/intelligence.py; frontend/src/pages/intelligence.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 12.14 | Property name. | backend/app/engines/intelligence.py; frontend/src/pages/intelligence.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 12.15 | Extracted value. | backend/app/engines/intelligence.py; frontend/src/pages/intelligence.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 12.16 | Unit. | backend/app/engines/intelligence.py; frontend/src/pages/intelligence.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 12.17 | Source document or description. | backend/app/engines/intelligence.py; frontend/src/pages/intelligence.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 12.18 | Relevant source text or page where available. | backend/app/engines/intelligence.py; frontend/src/pages/intelligence.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 12.19 | Extraction method. | backend/app/engines/intelligence.py; frontend/src/pages/intelligence.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 12.20 | Review status. | backend/app/engines/intelligence.py; frontend/src/pages/intelligence.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 13.01 | Rice husk. | backend/app/engines/intelligence.py; data/knowledge_base | backend/tests/test_engines.py; domain validation pending |
| 13.02 | Sugarcane bagasse. | backend/app/engines/intelligence.py; data/knowledge_base | backend/tests/test_engines.py; domain validation pending |
| 13.03 | Coconut shells. | backend/app/engines/intelligence.py; data/knowledge_base | backend/tests/test_engines.py; domain validation pending |
| 13.04 | Selected agricultural residues. | backend/app/engines/intelligence.py; data/knowledge_base | backend/tests/test_engines.py; domain validation pending |
| 13.05 | Concrete debris. | backend/app/engines/intelligence.py; data/knowledge_base | backend/tests/test_engines.py; domain validation pending |
| 13.06 | Demolition waste. | backend/app/engines/intelligence.py; data/knowledge_base | backend/tests/test_engines.py; domain validation pending |
| 13.07 | Recycled aggregates. | backend/app/engines/intelligence.py; data/knowledge_base | backend/tests/test_engines.py; domain validation pending |
| 13.08 | Steel slag. | backend/app/engines/intelligence.py; data/knowledge_base | backend/tests/test_engines.py; domain validation pending |
| 13.09 | Fly ash. | backend/app/engines/intelligence.py; data/knowledge_base | backend/tests/test_engines.py; domain validation pending |
| 13.10 | Selected industrial byproducts. | backend/app/engines/intelligence.py; data/knowledge_base | backend/tests/test_engines.py; domain validation pending |
| 13.11 | Standardized name. | backend/app/engines/intelligence.py; data/knowledge_base | backend/tests/test_engines.py; domain validation pending |
| 13.12 | Synonyms. | backend/app/engines/intelligence.py; data/knowledge_base | backend/tests/test_engines.py; domain validation pending |
| 13.13 | Source industry types. | backend/app/engines/intelligence.py; data/knowledge_base | backend/tests/test_engines.py; domain validation pending |
| 13.14 | General characteristics. | backend/app/engines/intelligence.py; data/knowledge_base | backend/tests/test_engines.py; domain validation pending |
| 13.15 | Potential applications. | backend/app/engines/intelligence.py; data/knowledge_base | backend/tests/test_engines.py; domain validation pending |
| 13.16 | Relevant property requirements. | backend/app/engines/intelligence.py; data/knowledge_base | backend/tests/test_engines.py; domain validation pending |
| 13.17 | Known limitations. | backend/app/engines/intelligence.py; data/knowledge_base | backend/tests/test_engines.py; domain validation pending |
| 13.18 | Verification requirements. | backend/app/engines/intelligence.py; data/knowledge_base | backend/tests/test_engines.py; domain validation pending |
| 13.19 | Potential transformation pathways. | backend/app/engines/intelligence.py; data/knowledge_base | backend/tests/test_engines.py; domain validation pending |
| 13.20 | Evidence provenance. | backend/app/engines/intelligence.py; data/knowledge_base | backend/tests/test_engines.py; domain validation pending |
| 14.01 | Material category compatibility. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.02 | Intended application. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.03 | Physical properties. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.04 | Chemical properties. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.05 | Required quality specifications. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.06 | Quantity availability. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.07 | Timing compatibility. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.08 | Processing requirements. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.09 | Contamination restrictions. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.10 | Geographic feasibility. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.11 | Estimated economic feasibility. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.12 | Verification requirements. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.13 | Material and application relevance: 25%. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.14 | Technical property alignment: 35%. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.15 | Quantity and availability alignment: 15%. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.16 | Processing feasibility: 10%. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.17 | Economic and geographic feasibility: 15%. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.18 | Compatibility score. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.19 | Screening status. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.20 | Material relevance explanation. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.21 | Passed checks. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.22 | Failed checks. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.23 | Unknown or missing properties. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.24 | Required processing. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.25 | Required verification. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.26 | Estimated cost. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.27 | Estimated distance. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.28 | Quantity that could be allocated. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.29 | Eligible for simulated optimization. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.30 | Requires additional information. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.31 | Requires expert review. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.32 | Requires processing. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 14.33 | Incompatible. | backend/app/engines/applications.py; backend/app/engines/matching.py | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 15.01 | Facility location. | backend/app/db.py; backend/app/engines/matching.py; frontend/src/pages/resources.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 15.02 | Accepted input material categories. | backend/app/db.py; backend/app/engines/matching.py; frontend/src/pages/resources.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 15.03 | Supported output material categories. | backend/app/db.py; backend/app/engines/matching.py; frontend/src/pages/resources.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 15.04 | Processing capability. | backend/app/db.py; backend/app/engines/matching.py; frontend/src/pages/resources.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 15.05 | Maximum input capacity. | backend/app/db.py; backend/app/engines/matching.py; frontend/src/pages/resources.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 15.06 | Output yield. | backend/app/db.py; backend/app/engines/matching.py; frontend/src/pages/resources.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 15.07 | Processing cost. | backend/app/db.py; backend/app/engines/matching.py; frontend/src/pages/resources.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 15.08 | Estimated processing emissions. | backend/app/db.py; backend/app/engines/matching.py; frontend/src/pages/resources.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 15.09 | Availability. | backend/app/db.py; backend/app/engines/matching.py; frontend/src/pages/resources.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 15.10 | Required validation. | backend/app/db.py; backend/app/engines/matching.py; frontend/src/pages/resources.tsx | backend/tests/test_engines.py; backend/tests/test_api.py |
| 16.01 | Waste generators and supply quantities. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.02 | Resource consumers and demand quantities. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.03 | Compatible candidate exchange edges. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.04 | Transformation hubs and processing capacities. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.05 | Transportation and processing costs. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.06 | Material yield and substitution ratios. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.07 | Estimated environmental benefits. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.08 | Availability periods. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.09 | Quantity allocated through each eligible direct exchange. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.10 | Input quantity assigned to each eligible transformation pathway. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.11 | Output quantity delivered from each transformation pathway. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.12 | Total outgoing allocations cannot exceed available supply. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.13 | Total delivered quantities cannot exceed registered demand. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.14 | Incompatible exchanges must receive zero allocation. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.15 | Hub input quantities cannot exceed processing capacity. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.16 | Hub output must respect processing yield. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.17 | Quantities must be non-negative. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.18 | Availability and demand periods must be compatible. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.19 | User-specified budget and transport restrictions must be respected. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.20 | Already reserved or completed quantities must not be allocated again. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.21 | Material quantities and units must remain consistent. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.22 | Unresolved mandatory safety or compliance requirements must prevent operational approval. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.23 | Balanced optimization. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.24 | Maximum resource recovery. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.25 | Minimum net economic cost. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.26 | Maximum estimated net emissions benefit. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.27 | Solver status. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.28 | Objective mode. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.29 | Objective value. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.30 | Runtime. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.31 | Selected exchanges. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.32 | Allocated quantities. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.33 | Unallocated supply. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.34 | Unfulfilled demand. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.35 | Hub utilization. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.36 | Estimated costs. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.37 | Estimated environmental benefits. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.38 | Binding constraints where available. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.39 | Reasons for excluded candidates. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 16.40 | Assumptions and warnings. | backend/app/engines/optimization.py; backend/app/services.py; frontend/src/pages/optimizer.tsx | backend/tests/test_engines.py; backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 17.01 | Organisation. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.02 | Facility. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.03 | Material. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.04 | Demand. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.05 | Transformation hub. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.06 | Application. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.07 | GENERATES. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.08 | REQUIRES. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.09 | CAN_PROCESS. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.10 | CAN_TRANSFORM_TO. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.11 | POTENTIALLY_COMPATIBLE_WITH. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.12 | ALLOCATED_TO. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.13 | EXCHANGED_WITH. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.14 | Distinct node types. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.15 | Color-coded relationships. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.16 | Directional edges. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.17 | Quantity labels. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.18 | Compatibility information. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.19 | Selected optimization paths. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.20 | Direct and indirect exchange pathways. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.21 | Zoom and pan. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.22 | Search. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.23 | Filters by sector, material and status. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.24 | Node and edge detail panels. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.25 | Highlighting selected industrial resource flows. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.26 | Reset and fit-to-view controls. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 17.27 | Graph legend. | backend/app/main.py graph; frontend/src/pages/graph.tsx | frontend/e2e/platform.spec.ts; evidence/knowledge-graph.png |
| 18.01 | Distance estimation. | backend/app/engines/matching.py; frontend/src/pages/insights.tsx | backend/tests/test_engines.py; frontend/e2e/platform.spec.ts |
| 18.02 | Transport cost estimation. | backend/app/engines/matching.py; frontend/src/pages/insights.tsx | backend/tests/test_engines.py; frontend/e2e/platform.spec.ts |
| 18.03 | Transport emissions estimation. | backend/app/engines/matching.py; frontend/src/pages/insights.tsx | backend/tests/test_engines.py; frontend/e2e/platform.spec.ts |
| 18.04 | Delivery feasibility. | backend/app/engines/matching.py; frontend/src/pages/insights.tsx | backend/tests/test_engines.py; frontend/e2e/platform.spec.ts |
| 18.05 | Transport mode assumptions. | backend/app/engines/matching.py; frontend/src/pages/insights.tsx | backend/tests/test_engines.py; frontend/e2e/platform.spec.ts |
| 18.06 | Direct and hub-mediated route comparisons. | backend/app/engines/matching.py; frontend/src/pages/insights.tsx | backend/tests/test_engines.py; frontend/e2e/platform.spec.ts |
| 18.07 | Maximum transport distance constraints. | backend/app/engines/matching.py; frontend/src/pages/insights.tsx | backend/tests/test_engines.py; frontend/e2e/platform.spec.ts |
| 19.01 | Historical trends. | backend/app/engines/forecast.py; frontend/src/pages/insights.tsx | backend/tests/test_engines.py; frontend/e2e/platform.spec.ts |
| 19.02 | Supply forecasts. | backend/app/engines/forecast.py; frontend/src/pages/insights.tsx | backend/tests/test_engines.py; frontend/e2e/platform.spec.ts |
| 19.03 | Demand forecasts. | backend/app/engines/forecast.py; frontend/src/pages/insights.tsx | backend/tests/test_engines.py; frontend/e2e/platform.spec.ts |
| 19.04 | Configurable forecast horizon. | backend/app/engines/forecast.py; frontend/src/pages/insights.tsx | backend/tests/test_engines.py; frontend/e2e/platform.spec.ts |
| 19.05 | Expected shortages. | backend/app/engines/forecast.py; frontend/src/pages/insights.tsx | backend/tests/test_engines.py; frontend/e2e/platform.spec.ts |
| 19.06 | Potential surpluses. | backend/app/engines/forecast.py; frontend/src/pages/insights.tsx | backend/tests/test_engines.py; frontend/e2e/platform.spec.ts |
| 19.07 | Forecast confidence limitations. | backend/app/engines/forecast.py; frontend/src/pages/insights.tsx | backend/tests/test_engines.py; frontend/e2e/platform.spec.ts |
| 19.08 | Model performance metrics. | backend/app/engines/forecast.py; frontend/src/pages/insights.tsx | backend/tests/test_engines.py; frontend/e2e/platform.spec.ts |
| 19.09 | Seasonal naive baseline. | backend/app/engines/forecast.py; frontend/src/pages/insights.tsx | backend/tests/test_engines.py; frontend/e2e/platform.spec.ts |
| 19.10 | Moving-average baseline. | backend/app/engines/forecast.py; frontend/src/pages/insights.tsx | backend/tests/test_engines.py; frontend/e2e/platform.spec.ts |
| 19.11 | Linear regression with time and seasonal features. | backend/app/engines/forecast.py; frontend/src/pages/insights.tsx | backend/tests/test_engines.py; frontend/e2e/platform.spec.ts |
| 19.12 | A scikit-learn regression model where supported by data. | backend/app/engines/forecast.py; frontend/src/pages/insights.tsx | backend/tests/test_engines.py; frontend/e2e/platform.spec.ts |
| 20.01 | Waste potentially diverted from disposal. | backend/app/engines/matching.py; backend/app/main.py impact | backend/tests/test_engines.py; backend/tests/test_api.py |
| 20.02 | Waste actually diverted within completed simulated exchanges. | backend/app/engines/matching.py; backend/app/main.py impact | backend/tests/test_engines.py; backend/tests/test_api.py |
| 20.03 | Virgin material potentially substituted. | backend/app/engines/matching.py; backend/app/main.py impact | backend/tests/test_engines.py; backend/tests/test_api.py |
| 20.04 | Secondary material utilization. | backend/app/engines/matching.py; backend/app/main.py impact | backend/tests/test_engines.py; backend/tests/test_api.py |
| 20.05 | Unallocated waste. | backend/app/engines/matching.py; backend/app/main.py impact | backend/tests/test_engines.py; backend/tests/test_api.py |
| 20.06 | Estimated avoided disposal emissions. | backend/app/engines/matching.py; backend/app/main.py impact | backend/tests/test_engines.py; backend/tests/test_api.py |
| 20.07 | Estimated avoided virgin production emissions. | backend/app/engines/matching.py; backend/app/main.py impact | backend/tests/test_engines.py; backend/tests/test_api.py |
| 20.08 | Transportation emissions. | backend/app/engines/matching.py; backend/app/main.py impact | backend/tests/test_engines.py; backend/tests/test_api.py |
| 20.09 | Processing emissions. | backend/app/engines/matching.py; backend/app/main.py impact | backend/tests/test_engines.py; backend/tests/test_api.py |
| 20.10 | Net estimated emissions benefit. | backend/app/engines/matching.py; backend/app/main.py impact | backend/tests/test_engines.py; backend/tests/test_api.py |
| 20.11 | Procurement savings. | backend/app/engines/matching.py; backend/app/main.py impact | backend/tests/test_engines.py; backend/tests/test_api.py |
| 20.12 | Disposal cost savings. | backend/app/engines/matching.py; backend/app/main.py impact | backend/tests/test_engines.py; backend/tests/test_api.py |
| 20.13 | Revenue from recovered materials. | backend/app/engines/matching.py; backend/app/main.py impact | backend/tests/test_engines.py; backend/tests/test_api.py |
| 20.14 | Processing and logistics expenses. | backend/app/engines/matching.py; backend/app/main.py impact | backend/tests/test_engines.py; backend/tests/test_api.py |
| 20.15 | Overall estimated economic benefit. | backend/app/engines/matching.py; backend/app/main.py impact | backend/tests/test_engines.py; backend/tests/test_api.py |
| 20.16 | Value. | backend/app/engines/matching.py; backend/app/main.py impact | backend/tests/test_engines.py; backend/tests/test_api.py |
| 20.17 | Unit. | backend/app/engines/matching.py; backend/app/main.py impact | backend/tests/test_engines.py; backend/tests/test_api.py |
| 20.18 | Source or assumption identifier. | backend/app/engines/matching.py; backend/app/main.py impact | backend/tests/test_engines.py; backend/tests/test_api.py |
| 20.19 | Geography where applicable. | backend/app/engines/matching.py; backend/app/main.py impact | backend/tests/test_engines.py; backend/tests/test_api.py |
| 20.20 | Applicable material or process. | backend/app/engines/matching.py; backend/app/main.py impact | backend/tests/test_engines.py; backend/tests/test_api.py |
| 20.21 | Baseline definition. | backend/app/engines/matching.py; backend/app/main.py impact | backend/tests/test_engines.py; backend/tests/test_api.py |
| 20.22 | Review status. | backend/app/engines/matching.py; backend/app/main.py impact | backend/tests/test_engines.py; backend/tests/test_api.py |
| 21.01 | Exchange initiation from matching and optimization results. | backend/app/services.py; backend/app/main.py; frontend/src/pages/exchanges.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 21.02 | Review of material details and quantities. | backend/app/services.py; backend/app/main.py; frontend/src/pages/exchanges.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 21.03 | Counterparty acceptance or rejection. | backend/app/services.py; backend/app/main.py; frontend/src/pages/exchanges.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 21.04 | Expert review. | backend/app/services.py; backend/app/main.py; frontend/src/pages/exchanges.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 21.05 | Requests for additional information. | backend/app/services.py; backend/app/main.py; frontend/src/pages/exchanges.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 21.06 | Reviewer comments. | backend/app/services.py; backend/app/main.py; frontend/src/pages/exchanges.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 21.07 | Supporting document uploads. | backend/app/services.py; backend/app/main.py; frontend/src/pages/exchanges.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 21.08 | Status history. | backend/app/services.py; backend/app/main.py; frontend/src/pages/exchanges.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 21.09 | Quantity reservation. | backend/app/services.py; backend/app/main.py; frontend/src/pages/exchanges.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 21.10 | Cancellation. | backend/app/services.py; backend/app/main.py; frontend/src/pages/exchanges.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 21.11 | Completion recording. | backend/app/services.py; backend/app/main.py; frontend/src/pages/exchanges.tsx | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 22.01 | Material-specific verification checklists. | backend/app/engines/intelligence.py; frontend/src/pages/help.tsx | Checklists inspected; legal/domain validation pending |
| 22.02 | Supporting document requirements. | backend/app/engines/intelligence.py; frontend/src/pages/help.tsx | Checklists inspected; legal/domain validation pending |
| 22.03 | Review status. | backend/app/engines/intelligence.py; frontend/src/pages/help.tsx | Checklists inspected; legal/domain validation pending |
| 22.04 | Regulatory applicability notes. | backend/app/engines/intelligence.py; frontend/src/pages/help.tsx | Checklists inspected; legal/domain validation pending |
| 22.05 | Transport restriction notes. | backend/app/engines/intelligence.py; frontend/src/pages/help.tsx | Checklists inspected; legal/domain validation pending |
| 22.06 | Links to authoritative references when verified. | backend/app/engines/intelligence.py; frontend/src/pages/help.tsx | Checklists inspected; legal/domain validation pending |
| 22.07 | Clear indication of unknown or unverified requirements. | backend/app/engines/intelligence.py; frontend/src/pages/help.tsx | Checklists inspected; legal/domain validation pending |
| 23.01 | Landing page. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.02 | About SymbioNet AI. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.03 | Login. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.04 | Registration. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.05 | Interactive demo entry. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.06 | Overview dashboard. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.07 | Organisation and facility profiles. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.08 | Material inventory. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.09 | Register material. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.10 | Material intelligence workspace. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.11 | Material detail page. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.12 | Resource demand management. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.13 | Register demand. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.14 | Smart matching workspace. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.15 | Recommendation detail. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.16 | Multi-industry optimizer. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.17 | Scenario comparison. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.18 | Industrial knowledge graph. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.19 | Transformation hubs. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.20 | Hub details and capacity management. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.21 | Logistics intelligence. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.22 | Predictive analytics. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.23 | Environmental impact. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.24 | Economic impact. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.25 | Exchange management. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.26 | Exchange detail and status timeline. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.27 | Expert review workspace. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.28 | Regulatory verification. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.29 | Reports and exports. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.30 | User settings. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.31 | Administrator workspace. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 23.32 | Methodology and help centre. | frontend/src/main.tsx; frontend/src/pages | frontend/e2e/platform.spec.ts |
| 24.01 | Registered industrial participants. | backend/app/main.py dashboard; frontend/src/pages/dashboard.tsx | frontend/e2e/platform.spec.ts; evidence/dashboard.png |
| 24.02 | Available material quantity. | backend/app/main.py dashboard; frontend/src/pages/dashboard.tsx | frontend/e2e/platform.spec.ts; evidence/dashboard.png |
| 24.03 | Registered demand. | backend/app/main.py dashboard; frontend/src/pages/dashboard.tsx | frontend/e2e/platform.spec.ts; evidence/dashboard.png |
| 24.04 | Candidate matches. | backend/app/main.py dashboard; frontend/src/pages/dashboard.tsx | frontend/e2e/platform.spec.ts; evidence/dashboard.png |
| 24.05 | Optimized allocation. | backend/app/main.py dashboard; frontend/src/pages/dashboard.tsx | frontend/e2e/platform.spec.ts; evidence/dashboard.png |
| 24.06 | Projected waste diversion. | backend/app/main.py dashboard; frontend/src/pages/dashboard.tsx | frontend/e2e/platform.spec.ts; evidence/dashboard.png |
| 24.07 | Estimated net CO2e benefit. | backend/app/main.py dashboard; frontend/src/pages/dashboard.tsx | frontend/e2e/platform.spec.ts; evidence/dashboard.png |
| 24.08 | Estimated economic benefit. | backend/app/main.py dashboard; frontend/src/pages/dashboard.tsx | frontend/e2e/platform.spec.ts; evidence/dashboard.png |
| 24.09 | Pending expert reviews. | backend/app/main.py dashboard; frontend/src/pages/dashboard.tsx | frontend/e2e/platform.spec.ts; evidence/dashboard.png |
| 24.10 | Active exchanges. | backend/app/main.py dashboard; frontend/src/pages/dashboard.tsx | frontend/e2e/platform.spec.ts; evidence/dashboard.png |
| 24.11 | Material distribution by sector. | backend/app/main.py dashboard; frontend/src/pages/dashboard.tsx | frontend/e2e/platform.spec.ts; evidence/dashboard.png |
| 24.12 | Supply versus demand chart. | backend/app/main.py dashboard; frontend/src/pages/dashboard.tsx | frontend/e2e/platform.spec.ts; evidence/dashboard.png |
| 24.13 | Recent activity. | backend/app/main.py dashboard; frontend/src/pages/dashboard.tsx | frontend/e2e/platform.spec.ts; evidence/dashboard.png |
| 24.14 | Top resource exchange opportunities. | backend/app/main.py dashboard; frontend/src/pages/dashboard.tsx | frontend/e2e/platform.spec.ts; evidence/dashboard.png |
| 24.15 | Compact industrial network preview. | backend/app/main.py dashboard; frontend/src/pages/dashboard.tsx | frontend/e2e/platform.spec.ts; evidence/dashboard.png |
| 25.01 | Scenario name and description. | frontend/src/pages/optimizer.tsx | frontend/e2e/platform.spec.ts; evidence/optimizer.png |
| 25.02 | Supply and demand selection. | frontend/src/pages/optimizer.tsx | frontend/e2e/platform.spec.ts; evidence/optimizer.png |
| 25.03 | Objective mode selection. | frontend/src/pages/optimizer.tsx | frontend/e2e/platform.spec.ts; evidence/optimizer.png |
| 25.04 | Adjustable objective weights. | frontend/src/pages/optimizer.tsx | frontend/e2e/platform.spec.ts; evidence/optimizer.png |
| 25.05 | Constraint controls. | frontend/src/pages/optimizer.tsx | frontend/e2e/platform.spec.ts; evidence/optimizer.png |
| 25.06 | Run optimization button. | frontend/src/pages/optimizer.tsx | frontend/e2e/platform.spec.ts; evidence/optimizer.png |
| 25.07 | Loading and solver status. | frontend/src/pages/optimizer.tsx | frontend/e2e/platform.spec.ts; evidence/optimizer.png |
| 25.08 | Allocation summary. | frontend/src/pages/optimizer.tsx | frontend/e2e/platform.spec.ts; evidence/optimizer.png |
| 25.09 | Selected exchange table. | frontend/src/pages/optimizer.tsx | frontend/e2e/platform.spec.ts; evidence/optimizer.png |
| 25.10 | Unfulfilled demand table. | frontend/src/pages/optimizer.tsx | frontend/e2e/platform.spec.ts; evidence/optimizer.png |
| 25.11 | Unallocated material table. | frontend/src/pages/optimizer.tsx | frontend/e2e/platform.spec.ts; evidence/optimizer.png |
| 25.12 | Cost and impact breakdown. | frontend/src/pages/optimizer.tsx | frontend/e2e/platform.spec.ts; evidence/optimizer.png |
| 25.13 | Direct versus transformation pathway indicators. | frontend/src/pages/optimizer.tsx | frontend/e2e/platform.spec.ts; evidence/optimizer.png |
| 25.14 | Baseline versus optimized comparison. | frontend/src/pages/optimizer.tsx | frontend/e2e/platform.spec.ts; evidence/optimizer.png |
| 25.15 | Interactive network visualization. | frontend/src/pages/optimizer.tsx | frontend/e2e/platform.spec.ts; evidence/optimizer.png |
| 25.16 | Scenario save and export. | frontend/src/pages/optimizer.tsx | frontend/e2e/platform.spec.ts; evidence/optimizer.png |
| 25.17 | Explanation of allocation decisions. | frontend/src/pages/optimizer.tsx | frontend/e2e/platform.spec.ts; evidence/optimizer.png |
| 26.01 | Deep forest green: #123D2C | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.02 | Emerald: #27856B | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.03 | Off-white canvas: #F5F7F3 | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.04 | Dark ink: #172B26 | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.05 | Muted amber: #C69B58 | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.06 | Neutral grays for borders and secondary information. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.07 | Use Inter, Manrope or a similar clean sans-serif font. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.08 | Strong but restrained typographic hierarchy. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.09 | Readable numbers and tables. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.10 | Collapsible sidebar. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.11 | Top navigation bar. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.12 | Breadcrumbs where useful. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.13 | Consistent content widths. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.14 | Responsive desktop, tablet and mobile layouts. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.15 | Clear visual hierarchy. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.16 | Generous but efficient spacing. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.17 | Accessible forms and tables. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.18 | Industrial resource flow diagrams. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.19 | Clean analytical charts. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.20 | Consistent line icons. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.21 | Subtle borders and restrained shadows. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.22 | Purposeful status indicators. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.23 | Meaningful empty states. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.24 | Subtle transitions. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.25 | Excessive gradients. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.26 | Excessive glassmorphism. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.27 | Random decorative illustrations. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.28 | Emoji-heavy interfaces. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.29 | Oversized generic hero sections. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.30 | Inconsistent cards. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.31 | Hardcoded marketing statistics. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.32 | Excessive animation. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 26.33 | Generic AI-generated landing-page aesthetics. | frontend/src/styles.css; frontend/src/components/ui.tsx | Actual desktop/mobile screenshot inspection |
| 27.01 | Keyboard-accessible navigation. | frontend/src/i18n.ts; frontend/src/pages/auth.tsx; frontend/src/components/ui.tsx | Mobile/Tamil browser test; complete accessibility review pending |
| 27.02 | Visible focus indicators. | frontend/src/i18n.ts; frontend/src/pages/auth.tsx; frontend/src/components/ui.tsx | Mobile/Tamil browser test; complete accessibility review pending |
| 27.03 | Accessible form labels. | frontend/src/i18n.ts; frontend/src/pages/auth.tsx; frontend/src/components/ui.tsx | Mobile/Tamil browser test; complete accessibility review pending |
| 27.04 | Screen-reader-friendly controls. | frontend/src/i18n.ts; frontend/src/pages/auth.tsx; frontend/src/components/ui.tsx | Mobile/Tamil browser test; complete accessibility review pending |
| 27.05 | Sufficient color contrast. | frontend/src/i18n.ts; frontend/src/pages/auth.tsx; frontend/src/components/ui.tsx | Mobile/Tamil browser test; complete accessibility review pending |
| 27.06 | Responsive text. | frontend/src/i18n.ts; frontend/src/pages/auth.tsx; frontend/src/components/ui.tsx | Mobile/Tamil browser test; complete accessibility review pending |
| 27.07 | Non-color-only status indicators. | frontend/src/i18n.ts; frontend/src/pages/auth.tsx; frontend/src/components/ui.tsx | Mobile/Tamil browser test; complete accessibility review pending |
| 27.08 | Clear validation messages. | frontend/src/i18n.ts; frontend/src/pages/auth.tsx; frontend/src/components/ui.tsx | Mobile/Tamil browser test; complete accessibility review pending |
| 27.09 | Accessible modal dialogs. | frontend/src/i18n.ts; frontend/src/pages/auth.tsx; frontend/src/components/ui.tsx | Mobile/Tamil browser test; complete accessibility review pending |
| 27.10 | Reduced-motion support where relevant. | frontend/src/i18n.ts; frontend/src/pages/auth.tsx; frontend/src/components/ui.tsx | Mobile/Tamil browser test; complete accessibility review pending |
| 28.01 | Users. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.02 | Organisations. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.03 | Organisation memberships. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.04 | Facilities. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.05 | Material categories. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.06 | Material profiles. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.07 | Material listings. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.08 | Material properties. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.09 | Material documents. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.10 | Resource demands. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.11 | Demand property requirements. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.12 | Material knowledge base. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.13 | Compatibility rules. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.14 | Match evaluations. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.15 | Transformation hubs. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.16 | Processing capabilities. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.17 | Historical supply records. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.18 | Historical demand records. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.19 | Forecast runs. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.20 | Logistics estimates. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.21 | Impact factors. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.22 | Optimization scenarios. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.23 | Optimization runs. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.24 | Resource allocations. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.25 | Exchange requests. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.26 | Expert reviews. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.27 | Quantity reservations. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.28 | Exchange status history. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.29 | Notifications. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 28.30 | Audit logs. | backend/app/db.py; backend/migrations | backend/tests/test_migrations.py; backend/tests/test_api.py |
| 29.01 | Authentication. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.02 | Users. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.03 | Organisations. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.04 | Facilities. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.05 | Materials. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.06 | Material documents. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.07 | Material intelligence. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.08 | Demands. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.09 | Matching. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.10 | Transformation hubs. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.11 | Knowledge graph. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.12 | Logistics. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.13 | Optimization. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.14 | Forecasting. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.15 | Impact. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.16 | Exchanges. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.17 | Expert reviews. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.18 | Reports. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.19 | Notifications. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.20 | Administration. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.21 | Input validation. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.22 | Pagination. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.23 | Search. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.24 | Filtering. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.25 | Appropriate HTTP status codes. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.26 | Structured error responses. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.27 | Authorization. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.28 | Database transaction management. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 29.29 | OpenAPI documentation. | backend/app/main.py; docs/API_GUIDE.md | backend/tests/test_api.py |
| 30.01 | 15 simulated industrial organisations. | backend/app/seed.py; data/seed/ecosystem.json; data/historical | backend/tests/test_api.py; backend/tests/test_engines.py |
| 30.02 | 3 industrial sectors. | backend/app/seed.py; data/seed/ecosystem.json; data/historical | backend/tests/test_api.py; backend/tests/test_engines.py |
| 30.03 | 20 material listings. | backend/app/seed.py; data/seed/ecosystem.json; data/historical | backend/tests/test_api.py; backend/tests/test_engines.py |
| 30.04 | 15 resource demand records. | backend/app/seed.py; data/seed/ecosystem.json; data/historical | backend/tests/test_api.py; backend/tests/test_engines.py |
| 30.05 | 3 transformation hubs. | backend/app/seed.py; data/seed/ecosystem.json; data/historical | backend/tests/test_api.py; backend/tests/test_engines.py |
| 30.06 | 12–24 months of historical data for selected material streams. | backend/app/seed.py; data/seed/ecosystem.json; data/historical | backend/tests/test_api.py; backend/tests/test_engines.py |
| 30.07 | 5 or more feasible simulated exchange allocations. | backend/app/seed.py; data/seed/ecosystem.json; data/historical | backend/tests/test_api.py; backend/tests/test_engines.py |
| 30.08 | Direct and indirect exchange pathways. | backend/app/seed.py; data/seed/ecosystem.json; data/historical | backend/tests/test_api.py; backend/tests/test_engines.py |
| 30.09 | Competing demand for limited supply. | backend/app/seed.py; data/seed/ecosystem.json; data/historical | backend/tests/test_api.py; backend/tests/test_engines.py |
| 30.10 | Incompatible material examples. | backend/app/seed.py; data/seed/ecosystem.json; data/historical | backend/tests/test_api.py; backend/tests/test_engines.py |
| 30.11 | Missing-property examples. | backend/app/seed.py; data/seed/ecosystem.json; data/historical | backend/tests/test_api.py; backend/tests/test_engines.py |
| 30.12 | Economically unfavorable exchange examples. | backend/app/seed.py; data/seed/ecosystem.json; data/historical | backend/tests/test_api.py; backend/tests/test_engines.py |
| 30.13 | Transport-constrained examples. | backend/app/seed.py; data/seed/ecosystem.json; data/historical | backend/tests/test_api.py; backend/tests/test_engines.py |
| 30.14 | Expert review examples. | backend/app/seed.py; data/seed/ecosystem.json; data/historical | backend/tests/test_api.py; backend/tests/test_engines.py |
| 31.01 | Material inventory. | backend/app/main.py reports; frontend/src/pages/help.tsx; frontend/src/styles.css | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 31.02 | Resource demands. | backend/app/main.py reports; frontend/src/pages/help.tsx; frontend/src/styles.css | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 31.03 | Matching recommendations. | backend/app/main.py reports; frontend/src/pages/help.tsx; frontend/src/styles.css | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 31.04 | Optimization allocation plans. | backend/app/main.py reports; frontend/src/pages/help.tsx; frontend/src/styles.css | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 31.05 | Scenario comparisons. | backend/app/main.py reports; frontend/src/pages/help.tsx; frontend/src/styles.css | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 31.06 | Environmental impact. | backend/app/main.py reports; frontend/src/pages/help.tsx; frontend/src/styles.css | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 31.07 | Economic impact. | backend/app/main.py reports; frontend/src/pages/help.tsx; frontend/src/styles.css | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 31.08 | Exchange history. | backend/app/main.py reports; frontend/src/pages/help.tsx; frontend/src/styles.css | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 31.09 | Generation date. | backend/app/main.py reports; frontend/src/pages/help.tsx; frontend/src/styles.css | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 31.10 | Scenario or organisation identifier. | backend/app/main.py reports; frontend/src/pages/help.tsx; frontend/src/styles.css | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 31.11 | Relevant quantities and units. | backend/app/main.py reports; frontend/src/pages/help.tsx; frontend/src/styles.css | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 31.12 | Data provenance. | backend/app/main.py reports; frontend/src/pages/help.tsx; frontend/src/styles.css | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 31.13 | Assumptions. | backend/app/main.py reports; frontend/src/pages/help.tsx; frontend/src/styles.css | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 31.14 | Verification status. | backend/app/main.py reports; frontend/src/pages/help.tsx; frontend/src/styles.css | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 31.15 | Simulation disclaimer where applicable. | backend/app/main.py reports; frontend/src/pages/help.tsx; frontend/src/styles.css | backend/tests/test_api.py; frontend/e2e/platform.spec.ts |
| 32.01 | Secure password hashing. | backend/app/auth.py; backend/app/main.py; backend/app/schemas.py | backend/tests/test_api.py; dependency audit; independent review pending |
| 32.02 | Authentication and authorization. | backend/app/auth.py; backend/app/main.py; backend/app/schemas.py | backend/tests/test_api.py; dependency audit; independent review pending |
| 32.03 | Organisation-level access controls. | backend/app/auth.py; backend/app/main.py; backend/app/schemas.py | backend/tests/test_api.py; dependency audit; independent review pending |
| 32.04 | Environment-based secrets. | backend/app/auth.py; backend/app/main.py; backend/app/schemas.py | backend/tests/test_api.py; dependency audit; independent review pending |
| 32.05 | Restricted CORS configuration. | backend/app/auth.py; backend/app/main.py; backend/app/schemas.py | backend/tests/test_api.py; dependency audit; independent review pending |
| 32.06 | Input validation. | backend/app/auth.py; backend/app/main.py; backend/app/schemas.py | backend/tests/test_api.py; dependency audit; independent review pending |
| 32.07 | Safe database queries. | backend/app/auth.py; backend/app/main.py; backend/app/schemas.py | backend/tests/test_api.py; dependency audit; independent review pending |
| 32.08 | File upload restrictions. | backend/app/auth.py; backend/app/main.py; backend/app/schemas.py | backend/tests/test_api.py; dependency audit; independent review pending |
| 32.09 | Safe filename handling. | backend/app/auth.py; backend/app/main.py; backend/app/schemas.py | backend/tests/test_api.py; dependency audit; independent review pending |
| 32.10 | Request size limits. | backend/app/auth.py; backend/app/main.py; backend/app/schemas.py | backend/tests/test_api.py; dependency audit; independent review pending |
| 32.11 | Prevention of path traversal. | backend/app/auth.py; backend/app/main.py; backend/app/schemas.py | backend/tests/test_api.py; dependency audit; independent review pending |
| 32.12 | Protection against common injection vulnerabilities. | backend/app/auth.py; backend/app/main.py; backend/app/schemas.py | backend/tests/test_api.py; dependency audit; independent review pending |
| 32.13 | No sensitive information in logs. | backend/app/auth.py; backend/app/main.py; backend/app/schemas.py | backend/tests/test_api.py; dependency audit; independent review pending |
| 32.14 | Dependency version management. | backend/app/auth.py; backend/app/main.py; backend/app/schemas.py | backend/tests/test_api.py; dependency audit; independent review pending |
| 33.01 | Valid and invalid login. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.02 | Unauthorized access. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.03 | Role permissions. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.04 | Cross-organisation data isolation. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.05 | Valid registration. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.06 | Invalid quantity rejection. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.07 | Unit conversion. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.08 | Missing properties. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.09 | Document extraction. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.10 | CSV import. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.11 | Compatible candidates. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.12 | Incompatible candidates. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.13 | Mandatory constraint failure. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.14 | Missing mandatory properties. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.15 | Explainable score calculation. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.16 | Supply limits. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.17 | Demand limits. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.18 | Hub capacity. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.19 | Transformation yield. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.20 | Non-negative allocations. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.21 | Incompatible edge exclusion. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.22 | Reserved quantity exclusion. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.23 | Infeasible scenarios. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.24 | Empty scenarios. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.25 | Deterministic known-solution benchmark. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.26 | Fair greedy baseline comparison. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.27 | Chronological data splitting. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.28 | Insufficient data handling. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.29 | Actual metric calculation. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.30 | Unit consistency. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.31 | Baseline calculations. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.32 | Negative benefit handling. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.33 | Prevention of double-counting. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.34 | Valid transitions. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.35 | Invalid transitions. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.36 | Approval requirements. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.37 | Reservation consistency. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.38 | Cancellation and quantity release. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.39 | Form validation. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.40 | Navigation. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.41 | API integration. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.42 | Responsive behavior. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.43 | Critical interaction flows. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.44 | Login. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.45 | Register material. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.46 | Register demand. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.47 | Generate recommendations. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.48 | Run optimizer. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.49 | Inspect graph. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.50 | Request exchange. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.51 | Complete simulated expert review. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 33.52 | Export results. | backend/tests; frontend/src/api.test.ts; frontend/e2e | docs/TEST_REPORT.md; evidence |
| 34.01 | Pagination for large lists. | backend/app/db.py; backend/app/engines; frontend/vite.config.ts | Prototype runtime tests; scale/load tests pending |
| 34.02 | Lazy loading where beneficial. | backend/app/db.py; backend/app/engines; frontend/vite.config.ts | Prototype runtime tests; scale/load tests pending |
| 34.03 | Cached semantic embeddings. | backend/app/db.py; backend/app/engines; frontend/vite.config.ts | Prototype runtime tests; scale/load tests pending |
| 34.04 | Reuse of computed results where inputs are unchanged. | backend/app/db.py; backend/app/engines; frontend/vite.config.ts | Prototype runtime tests; scale/load tests pending |
| 34.05 | Indexed database queries. | backend/app/db.py; backend/app/engines; frontend/vite.config.ts | Prototype runtime tests; scale/load tests pending |
| 34.06 | Configurable solver time limits. | backend/app/db.py; backend/app/engines; frontend/vite.config.ts | Prototype runtime tests; scale/load tests pending |
| 34.07 | Reasonable API timeouts. | backend/app/db.py; backend/app/engines; frontend/vite.config.ts | Prototype runtime tests; scale/load tests pending |
| 34.08 | Efficient chart rendering. | backend/app/db.py; backend/app/engines; frontend/vite.config.ts | Prototype runtime tests; scale/load tests pending |
| 35.01 | Dockerfiles. | Dockerfile; docker-compose.yml; scripts/start.sh; backend/migrations | Local startup and migrations verified; Docker/PostgreSQL runtime pending |
| 35.02 | Docker Compose configuration. | Dockerfile; docker-compose.yml; scripts/start.sh; backend/migrations | Local startup and migrations verified; Docker/PostgreSQL runtime pending |
| 35.03 | PostgreSQL configuration. | Dockerfile; docker-compose.yml; scripts/start.sh; backend/migrations | Local startup and migrations verified; Docker/PostgreSQL runtime pending |
| 35.04 | .env.example. | Dockerfile; docker-compose.yml; scripts/start.sh; backend/migrations | Local startup and migrations verified; Docker/PostgreSQL runtime pending |
| 35.05 | Database migration commands. | Dockerfile; docker-compose.yml; scripts/start.sh; backend/migrations | Local startup and migrations verified; Docker/PostgreSQL runtime pending |
| 35.06 | Seed commands. | Dockerfile; docker-compose.yml; scripts/start.sh; backend/migrations | Local startup and migrations verified; Docker/PostgreSQL runtime pending |
| 35.07 | Frontend build commands. | Dockerfile; docker-compose.yml; scripts/start.sh; backend/migrations | Local startup and migrations verified; Docker/PostgreSQL runtime pending |
| 35.08 | Backend startup commands. | Dockerfile; docker-compose.yml; scripts/start.sh; backend/migrations | Local startup and migrations verified; Docker/PostgreSQL runtime pending |
| 35.09 | Health checks. | Dockerfile; docker-compose.yml; scripts/start.sh; backend/migrations | Local startup and migrations verified; Docker/PostgreSQL runtime pending |
| 35.10 | Clear setup instructions. | Dockerfile; docker-compose.yml; scripts/start.sh; backend/migrations | Local startup and migrations verified; Docker/PostgreSQL runtime pending |
| 36.01 | Initialize repository. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.02 | Establish architecture. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.03 | Create frontend and backend. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.04 | Configure database. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.05 | Implement migrations. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.06 | Implement seed data. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.07 | Establish authentication. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.08 | Implement industry, material and demand registration. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.09 | Build initial dashboard. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.10 | Verify frontend-backend integration. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.11 | Material knowledge base. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.12 | NLP material profiling. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.13 | Compatibility screening. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.14 | Ranked recommendations. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.15 | Logistics estimation. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.16 | Initial impact calculations. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.17 | Multi-industry mathematical optimizer. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.18 | Greedy baseline. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.19 | Scenario comparison. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.20 | Transformation hub allocation. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.21 | Industrial knowledge graph. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.22 | Optimizer workspace. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.23 | End-to-end demonstration scenario. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.24 | Predictive analytics. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.25 | Expert validation. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.26 | Exchange lifecycle. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.27 | Regulatory awareness. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.28 | Role-specific dashboards. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.29 | Reporting. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.30 | Multilingual support. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.31 | Automated tests. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.32 | End-to-end verification. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.33 | Accessibility. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.34 | Responsive layouts. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.35 | Error handling. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.36 | UI refinement. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.37 | Performance improvements. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.38 | Deployment configuration. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.39 | Documentation. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 36.40 | Actual evidence capture. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 37.01 | Project Overview. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.02 | Work Completed. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.03 | Current Development Status. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.04 | Technology and Implementation. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.05 | Challenges and Blockers. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.06 | Next Steps. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.07 | Project Links and Evidence. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.08 | Completed modules. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.09 | Partially completed modules. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.10 | Pending modules. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.11 | Current technology stack. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.12 | Actual test results. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.13 | Known blockers. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.14 | Remaining milestones. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.15 | Repository URL only if available. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.16 | Deployment URL only if available. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.17 | Documentation paths. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.18 | Demo video status. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.19 | Screenshot paths. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.20 | Dashboard. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.21 | Material registration. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.22 | AI material profiling. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.23 | Compatibility recommendations. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.24 | Optimizer results. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.25 | Network graph. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 37.26 | Baseline comparison. | docs/PROGRESS_REPORT.md; scripts/generate_progress_report.py; evidence | Actual screenshots and print PDF inspection |
| 38.01 | README.md. | README.md; docs; PROJECT_STATE.md; REQUIREMENTS_MATRIX.md | Document/source consistency review |
| 38.02 | ARCHITECTURE.md. | README.md; docs; PROJECT_STATE.md; REQUIREMENTS_MATRIX.md | Document/source consistency review |
| 38.03 | DATABASE_SCHEMA.md. | README.md; docs; PROJECT_STATE.md; REQUIREMENTS_MATRIX.md | Document/source consistency review |
| 38.04 | API_GUIDE.md. | README.md; docs; PROJECT_STATE.md; REQUIREMENTS_MATRIX.md | Document/source consistency review |
| 38.05 | MATERIAL_INTELLIGENCE.md. | README.md; docs; PROJECT_STATE.md; REQUIREMENTS_MATRIX.md | Document/source consistency review |
| 38.06 | MATCHING_METHODOLOGY.md. | README.md; docs; PROJECT_STATE.md; REQUIREMENTS_MATRIX.md | Document/source consistency review |
| 38.07 | OPTIMIZATION_METHODOLOGY.md. | README.md; docs; PROJECT_STATE.md; REQUIREMENTS_MATRIX.md | Document/source consistency review |
| 38.08 | FORECASTING_METHODOLOGY.md. | README.md; docs; PROJECT_STATE.md; REQUIREMENTS_MATRIX.md | Document/source consistency review |
| 38.09 | IMPACT_METHODOLOGY.md. | README.md; docs; PROJECT_STATE.md; REQUIREMENTS_MATRIX.md | Document/source consistency review |
| 38.10 | DATA_PROVENANCE.md. | README.md; docs; PROJECT_STATE.md; REQUIREMENTS_MATRIX.md | Document/source consistency review |
| 38.11 | SECURITY_AND_LIMITATIONS.md. | README.md; docs; PROJECT_STATE.md; REQUIREMENTS_MATRIX.md | Document/source consistency review |
| 38.12 | DEPLOYMENT.md. | README.md; docs; PROJECT_STATE.md; REQUIREMENTS_MATRIX.md | Document/source consistency review |
| 38.13 | TEST_REPORT.md. | README.md; docs; PROJECT_STATE.md; REQUIREMENTS_MATRIX.md | Document/source consistency review |
| 38.14 | DEMO_SCRIPT.md. | README.md; docs; PROJECT_STATE.md; REQUIREMENTS_MATRIX.md | Document/source consistency review |
| 38.15 | PROGRESS_REPORT.md. | README.md; docs; PROJECT_STATE.md; REQUIREMENTS_MATRIX.md | Document/source consistency review |
| 38.16 | PROJECT_STATE.md. | README.md; docs; PROJECT_STATE.md; REQUIREMENTS_MATRIX.md | Document/source consistency review |
| 38.17 | REQUIREMENTS_MATRIX.md. | README.md; docs; PROJECT_STATE.md; REQUIREMENTS_MATRIX.md | Document/source consistency review |
| 39.01 | Introduce the fragmented industrial waste problem. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.02 | Open the industrial ecosystem dashboard. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.03 | Register a waste material or upload a sample technical document. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.04 | Show structured AI material extraction. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.05 | Register or inspect a resource demand. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.06 | Generate explainable compatibility recommendations. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.07 | Show competing supply and demand relationships. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.08 | Run the multi-industry optimizer. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.09 | Compare greedy matching with network-wide allocation. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.10 | Demonstrate a transformation hub pathway. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.11 | Inspect the interactive industrial knowledge graph. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.12 | Show logistics and impact calculations. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.13 | Demonstrate expert validation. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.14 | Show forecast-based planning. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.15 | Conclude with scalability, limitations and expected impact. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.16 | Why this is not just a marketplace. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.17 | Why AI is necessary. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.18 | Why optimization is necessary. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.19 | How technical compatibility is screened. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.20 | How the optimization algorithm works. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.21 | Why graph modelling is useful. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.22 | How transformation hubs are represented. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.23 | How environmental impact is calculated. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.24 | How the system handles missing industrial data. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.25 | How unsafe or incompatible recommendations are prevented. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.26 | How the platform could scale. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.27 | What is simulated versus validated. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 39.28 | What further industrial pilot testing is required. | docs/DEMO_SCRIPT.md; docs/JURY_FAQ.md; frontend/src/pages/optimizer.tsx | Browser workflow and computed benchmark; video pending |
| 40.01 | The application starts successfully. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.02 | Frontend and backend are integrated. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.03 | Database persistence works. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.04 | Authentication and role permissions work. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.05 | Industry registration works. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.06 | Material registration works. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.07 | Resource demand registration works. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.08 | NLP material profiling produces actual structured results. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.09 | Compatibility screening evaluates actual properties. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.10 | Recommendations include explanations. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.11 | The mathematical optimizer executes. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.12 | Allocations respect defined constraints. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.13 | Baseline comparison uses calculated results. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.14 | Transformation pathways are represented and optimized. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.15 | The graph reflects actual network data. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.16 | Logistics estimates are calculated. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.17 | Environmental and economic estimates are calculated. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.18 | Forecasting uses actual historical input data. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.19 | Expert review workflow functions. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.20 | Exchange management functions. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.21 | Reports export actual data. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.22 | The dataset contains at least 10 simulated participants across 3 sectors. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.23 | The demonstration includes at least 5 feasible simulated exchange allocations. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.24 | Major workflows have been tested. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.25 | Critical bugs are resolved or explicitly documented. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.26 | Setup instructions are complete. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.27 | Synthetic data and assumptions are clearly disclosed. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 40.28 | All unimplemented requirements are transparently identified. | README.md; PROJECT_STATE.md; docs/SECURITY_AND_LIMITATIONS.md | docs/TEST_REPORT.md; partial requirements remain explicit |
| 41.01 | Implemented features. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 41.02 | Actual test results. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 41.03 | Application startup instructions. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 41.04 | Demo credentials. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 41.05 | Deployment status. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 41.06 | Evidence and documentation locations. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 41.07 | Remaining blockers or limitations. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
| 41.08 | Exact next actions if anything remains incomplete. | docs/DEVELOPMENT_REQUEST.md; README.md; PROJECT_STATE.md | Process/reference requirement; inspect section status above |
