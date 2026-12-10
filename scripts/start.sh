#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ ! -x .venv/bin/python ]]; then python3 -m venv .venv; fi
dependency_hash="$(.venv/bin/python -c 'import hashlib; print(hashlib.sha256(open("backend/requirements.txt","rb").read()).hexdigest())')"
if [[ ! -f .venv/.symbionet-installed ]] || [[ "$(cat .venv/.symbionet-installed)" != "$dependency_hash" ]]; then
  .venv/bin/pip install -r backend/requirements.txt
  printf '%s\n' "$dependency_hash" > .venv/.symbionet-installed
fi
frontend_hash="$(.venv/bin/python -c 'import hashlib; print(hashlib.sha256(open("frontend/package-lock.json","rb").read()).hexdigest())')"
if [[ ! -f frontend/node_modules/.symbionet-installed ]] || [[ "$(cat frontend/node_modules/.symbionet-installed)" != "$frontend_hash" ]]; then
  npm ci --prefix frontend
  printf '%s\n' "$frontend_hash" > frontend/node_modules/.symbionet-installed
fi
if [[ -f .env ]]; then set -a; source .env; set +a; fi
.venv/bin/alembic -c backend/alembic.ini upgrade head
.venv/bin/python -m backend.app.seed
npm run build --prefix frontend
exec .venv/bin/uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
