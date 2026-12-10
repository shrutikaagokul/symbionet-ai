# Local execution and optional deployment

Prerequisites: Python 3.11+ (verified here on 3.13), Node 22+ (verified on 24), npm and an internet connection for the first dependency installation. No AI/API subscription is required.

```bash
./scripts/start.sh
```

Then open http://127.0.0.1:8000. The script creates a venv, installs pinned dependencies once, migrates, seeds idempotently, builds React and starts FastAPI. Copy `.env.example` to `.env` to change local settings. `backend/requirements-lock.txt` records transitive versions resolved on this host; use the curated requirements file on other platforms.

Manual development:

```bash
.venv/bin/alembic -c backend/alembic.ini upgrade head
.venv/bin/python -m backend.app.seed
.venv/bin/uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
npm run dev --prefix frontend
```

For fresh environments first run `python3 -m venv .venv`, `.venv/bin/pip install -r backend/requirements.txt`, and `npm ci --prefix frontend`. Vite is on http://127.0.0.1:5173.

## PostgreSQL Compose

Docker is not installed on the implementation host, so this configuration has not been run there. Set a locally chosen POSTGRES_PASSWORD (URL-safe characters) in `.env`, then:

```bash
docker compose up --build
```

The app runs non-root, waits for PostgreSQL health, applies migrations and seeds. PostgreSQL data is in a named volume; the service binds only localhost by default. Health endpoints are `/health` and `/ready`. Before public hosting: replace demo credentials, configure trusted origins and HTTPS secure cookies, add a reverse proxy, validate concurrency/backups, and review the limitations. No hosting account or live URL has been created.

## Safe reset

Stop the running server first, then:

```bash
.venv/bin/python -m scripts.reset_demo --confirm-local-demo-reset
```

The reset is restricted to the default local SQLite path and creates a consistent timestamped backup under `tmp/`. It does not affect PostgreSQL or remote resources. Restart afterward.

## Tests

```bash
.venv/bin/python -m pytest backend/tests -q
npm run test --prefix frontend
npm run build --prefix frontend
npm run test:e2e --prefix frontend
```

Browser tests require the running port-8000 app and Chrome (`channel: chrome`). Install Chrome or adjust the Playwright channel for your local browser. They create synthetic records and exchanges; use a disposable seeded demo database. First-run browser/port access can require host approval in a sandbox. Report generation command is in `scripts/generate_progress_report.py`.
