# Architecture

SymbioNet AI is a modular monolith with a React/TypeScript client. The client contains no independent mock inventory. All metrics, recommendations, graph edges and results come from versioned FastAPI endpoints.

```mermaid
flowchart LR
  UI[React workspace] --> API[FastAPI /api/v1]
  API --> AUTH[Opaque sessions / role and ownership checks]
  API --> DB[(SQLAlchemy: SQLite or PostgreSQL)]
  DB --> NLP[Rules + cached TF-IDF]
  NLP --> SCREEN[Mandatory technical screening]
  SCREEN --> LP[OR-Tools GLOP allocation]
  LP --> GRAPH[NetworkX typed graph]
  LP --> REVIEW[Counterparty and expert review]
  REVIEW --> RESERVE[Atomic reservations]
  RESERVE --> IMPACT[Completed simulated impact]
  DB --> FORECAST[Chronological forecasting]
```

`backend/app/db.py` owns core persisted entities and constraints. `schemas.py` validates inputs. `auth.py` owns password hashing and sessions. `services.py` orchestrates allocation and exchange state transitions. Engine modules are independently testable. `main.py` provides API handlers, request guards and production SPA serving. `seed.py` supplies idempotent fictional inputs.

Frontend: React Router, TanStack Query, React Hook Form + Zod, Recharts, React Flow, Leaflet and Lucide. Bespoke CSS implements the requested palette without adding Tailwind; this is an intentional dependency substitution. Leaflet has an offline coordinate schematic rather than an external routing dependency. Vite splits graph, charts, map and forms into separate vendor chunks.

The local application serves its built frontend and API from one origin on port 8000. Vite development uses port 5173 and proxies API requests to port 8000. PostgreSQL Compose configuration uses the same SQLAlchemy schema. Docker and PostgreSQL execution were not available on the implementation host.

## Boundaries

All demo quantities belong to explicit registered periods. Monthly supply covers one calendar month, not unbounded future inventory. Models allow different periods but optimization is a single snapshot; future multi-period scheduling requires separate scenarios and is not implemented. Historical forecasts are planning aids and are not automatically converted into reserved inventory.

No commercial LLM credentials, payments, shipments, external messaging, live industrial partners or carbon-credit claims are involved. Source PDFs are references; embedded instructions were not treated as execution authority.
