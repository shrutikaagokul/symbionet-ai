# Database schema

```mermaid
erDiagram
  ORGANISATIONS ||--o{ USERS : has
  ORGANISATIONS ||--o{ FACILITIES : operates
  USERS ||--o{ SESSIONS : authenticates
  FACILITIES ||--o{ MATERIALS : generates
  FACILITIES ||--o{ DEMANDS : requires
  FACILITIES ||--o{ HUBS : processes
  MATERIALS ||--o{ EXCHANGES : supplies
  DEMANDS ||--o{ EXCHANGES : receives
  HUBS o|--o{ EXCHANGES : transforms
  EXCHANGES ||--o{ REVIEWS : reviewed
  EXCHANGES ||--o{ EXCHANGE_HISTORY : records
  USERS ||--o{ OPTIMIZATION_RUNS : saves
  USERS ||--o{ DOCUMENTS : uploads
  USERS ||--o{ AUDIT_LOGS : acts
```

Core tables: organisations, users, sessions, facilities, materials, demands, hubs, historical, optimization_runs, exchanges, reviews, exchange_history, documents, audit_logs, user_preferences, notifications and exchange_evidence. Each has an integer primary key and creation timestamp. Foreign keys and lookup indexes are declared in `backend/app/db.py`.

Resource quantity, reserved and completed columns are constrained to nonnegative values with `reserved + completed <= quantity`. Hubs use the analogous capacity constraint and a yield in (0, 1]. Conditional SQL updates reserve all three resources inside one transaction. SQLAlchemy exchange version counters catch stale concurrent transitions. Exceptions roll back every update in the transaction. SQLite foreign keys and WAL are enabled.

Properties, provenance, demand ranges, organization capabilities and profile evidence are extensible JSON fields. Optimization inputs, eligible/excluded edges and outputs are immutable saved JSON snapshots. Historical migrations contain explicit frozen DDL. Fresh upgrade, repeated upgrade, downgrade/re-upgrade and PostgreSQL offline SQL compilation are tested. Future model changes require a new migration revision.

## Deliberate prototype consolidation

The requested full enterprise schema is consolidated: one organisation per account, one login role per user (organisations can have multiple roles); category/rule knowledge is code-backed; allocations and scenarios live within saved runs; reservations live in resource counters and exchange records; forecast runs are calculated on demand. Separate memberships, property tables, impact-factor admin tables are not present. This is documented rather than represented as a fully normalized enterprise implementation.

Quantities and calculated money use floating point with 1e-6 feasibility tolerances, not fixed-precision ledger accounting. Financial settlement is outside scope. Archival preserves audit references; records with active reservations cannot be archived, and resources with active approved exchanges cannot be edited.
