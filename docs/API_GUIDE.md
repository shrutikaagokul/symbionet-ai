# API guide

Interactive schema: http://127.0.0.1:8000/docs. Machine-readable schema: `/openapi.json`. Base path: `/api/v1`.

| Group | Endpoints |
|---|---|
| Authentication | POST `/auth/register`, `/auth/login`, `/auth/logout`; GET `/auth/me` |
| Catalog | GET/POST `/resources/{kind}`; PUT/DELETE `/resources/{kind}/{id}` |
| Knowledge | GET `/knowledge` |
| Intelligence | POST `/intelligence/profile`, multipart `/intelligence/document` |
| CSV import | POST multipart `/materials/import` |
| Screening | GET `/matching?status=eligible&offset=0&limit=200` |
| Optimization | POST `/optimization`; GET `/optimization` (saved runs) |
| Graph | GET `/graph?run_id=1` |
| Logistics | GET `/logistics` |
| Forecasting | GET `/forecast?category=rice_husk&horizon=6` |
| Impact | GET `/impact` |
| Exchange | GET/POST `/exchanges`; POST `/exchanges/{id}/transition` |
| Dashboard | GET `/dashboard` |
| Administration | GET `/admin`; POST `/admin/users/{id}/active?active=false` |
| Reports | GET `/reports/{kind}?run_id=1` |
| Infrastructure | GET `/health`, `/ready` (outside API prefix) |

Catalog kinds: `organisations`, `facilities`, `materials`, `demands`, `hubs`. Lists accept `q`, `category` where relevant, `mine`, `offset`, `limit` (maximum 200). Authenticated discovery fields are shared across the network; contact/document identifiers are redacted for nonowners where present in catalog responses. Writes always enforce roles and ownership server-side. Expert and administrator roles cannot be self-registered.

Login sets an HttpOnly, SameSite=Strict opaque session cookie with an eight-hour expiry. Only the SHA-256 token digest is stored. Logout deletes the server session. Set `COOKIE_SECURE=true` behind HTTPS. Mutation origins are checked. Use JSON for ordinary requests and multipart for supported files. Errors use a `detail` field and meaningful HTTP status codes (401, 403, 404, 409, 413, 415, 422).

## Example scenario

```json
{"name":"December disruption","mode":"balanced","supply_scale":0.5,
 "weights":{"recovery":0.4,"economic":0.3,"emissions":0.3},
 "budget":null,"minimum_delivery":0,"time_limit_ms":5000}
```

Modes: `balanced`, `recovery`, `cost`, `emissions`. Supply and demand ID lists optionally restrict the scenario. Supply scale can reduce usable inventory. Demand scale creates a hypothetical planning scenario; exchange requests are still checked against real remaining records. Server results expose solver status, baseline feasibility, allocation quantities, leftovers, hub use, objective normalization, excluded edges and warnings.

## Exchange lifecycle

`requested → counterparty_accepted → technical_review → approved → in_progress → completed`. Review may request information or reject; cancellation releases any existing reservations. Review decisions require comments. Supplier or admin accepts; expert/admin reviews; participants/admin execute later lifecycle steps. Simulated expert approval is not engineering certification.

Additional endpoints: GET/PUT `/settings?language=en`; GET `/notifications`; POST `/notifications/{id}/read`; GET `/documents/{id}`; GET/POST `/exchanges/{id}/evidence?document_id=...`; GET `/benchmark` for the actual solved abstract 20 t versus 10 t demonstration.


Forecast planning: POST `/optimization` with `{"name":"December forecast plan","forecast_category":"rice_husk","forecast_month":"2026-12"}`. Both fields must be present together; the month must belong to the next 24 projected months from at least 18 contiguous observations. Missing/invalid history returns 422 without saving a run. Results include `planning` with history, metrics, month and caps; allocations include `planning_only` and `forecast_month`, also included in CSV exports. See `FORECASTING_METHODOLOGY.md` for scope and limits.
