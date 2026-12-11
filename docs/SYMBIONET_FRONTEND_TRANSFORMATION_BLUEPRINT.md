# SymbioNet AI — Complete Frontend Transformation Blueprint (Stage 1)

**Document Status:** Planning & Architecture Specification (No source code modified)  
**Target Design Identity:** **Premium Enterprise Industrial Intelligence**  
**Codebase Scope:** React 19 + TypeScript + Vite (`frontend/`) backed by existing FastAPI + SQLAlchemy/SQLite (`backend/`)  
**Reference Baseline:** Team Resolute · RE:IMAGINE 2026 / RE:MAKE · `HED8-REIM-937622`

---

## 1. Verified Current Architecture & Source Audit

All findings below were verified by direct inspection of every file in `frontend/` and cross-referenced with `backend/app/main.py`, `backend/app/schemas.py`, `backend/app/services.py`, `backend/app/auth.py`, `backend/app/db.py`, `docs/API_GUIDE.md`, and `docs/DEMO_SCRIPT.md`.

### 1.1 Entry, Authentication, and Routing Flow
- **HTML Entry** (`frontend/index.html`): Mounts `#root`, loads `/src/main.tsx`, sets `<meta name="theme-color" content="#123D2C"/>` (to be updated in Stage 2/3 to `#211D32`).
- **Application Entry** (`frontend/src/main.tsx`):
  - Wraps app in `React.StrictMode`, `QueryClientProvider` (`qc`), and `BrowserRouter`.
  - Top-level `<Routes>`:
    - `/app/*` → `<App />`
    - `*` → `<Auth />`
  - Inside `<App />`, `useData('/auth/me')` checks the HttpOnly `symbionet_session` cookie. While pending, `<Loading />` renders; on 401/error, `<Auth />` renders inline (preserving the URL so signing in keeps `/app/...` deep links).
  - Currently, visiting `/` when **already authenticated** still renders `<Auth />` rather than redirecting to `/app`.
- **Authentication Implementation** (`frontend/src/pages/auth.tsx`, `backend/app/auth.py`):
  - `POST /api/v1/auth/login` (credentials) and `POST /api/v1/auth/register` (new `generator`, `consumer`, or `processor` organisation + user).
  - Pre-fills demo admin credentials in `defaultValues` (`admin@symbionet.demo` + configured demo password).
  - Logout calls `POST /api/v1/auth/logout`, clears `qc`, and sets `window.location.href = '/'`.

### 1.2 Existing 20 Workspace Routes (`frontend/src/main.tsx`)

| # | Path | Nav Label | Component (`frontend/src/pages/`) | Role Gate in Sidebar / Backend |
|---|---|---|---|---|
| 1 | `/app` | Overview | `Dashboard` (`dashboard.tsx`) | All authenticated roles |
| 2 | `/app/organisations` | Organisations | `Resources kind="organisations"` (`resources.tsx`) | Read: all; Create: `admin`; Edit/Archive: owner or `admin` |
| 3 | `/app/facilities` | Facilities | `Resources kind="facilities"` (`resources.tsx`) | Read: all; Write: owner org or `admin` |
| 4 | `/app/materials` | Material inventory | `Resources kind="materials"` (`resources.tsx`) | Read: all; Write/CSV import: `generator`, `processor`, `admin` |
| 5 | `/app/intelligence` | Material intelligence | `Intelligence` (`intelligence.tsx`) | All authenticated roles |
| 6 | `/app/demands` | Resource demands | `Resources kind="demands"` (`resources.tsx`) | Read: all; Write: `consumer`, `processor`, `admin` |
| 7 | `/app/matching` | Smart matching | `Matching` (`matching.tsx`) | Read: all; Request exchange: `consumer`, `processor`, `admin` |
| 8 | `/app/optimizer` | Network optimizer | `Optimizer` (`optimizer.tsx`) | All authenticated roles (`OPTIMIZATION_RUN` scoped by `user_id` unless `admin`) |
| 9 | `/app/graph` | Knowledge graph | `GraphPage` (`graph.tsx`) | All authenticated roles |
| 10 | `/app/hubs` | Transformation hubs | `Resources kind="hubs"` (`resources.tsx`) | Read: all; Write: `processor`, `admin` |
| 11 | `/app/logistics` | Logistics | `Logistics` (`insights.tsx`) | All authenticated roles |
| 12 | `/app/forecasts` | Forecasts | `Forecasts` (`insights.tsx`) | All authenticated roles |
| 13 | `/app/impact` | Impact | `Impact` (`insights.tsx`) | All authenticated roles (scoped to visible completed exchanges) |
| 14 | `/app/exchanges` | Exchanges & review | `Exchanges` (`exchanges.tsx`) | Visible to counterparty orgs, `expert`, `admin`; role-specific transitions |
| 15 | `/app/verification` | Verification | `Verification` (`help.tsx`) | All authenticated roles |
| 16 | `/app/reports` | Reports | `Reports` (`help.tsx`) | All authenticated roles (`mine=true` for inventory/demands; user's runs) |
| 17 | `/app/notifications` | Notifications | `Notifications` (`exchanges.tsx`) | Scoped to `user_id` |
| 18 | `/app/settings` | Settings | `UserSettings` (`exchanges.tsx`) | Scoped to `user_id` |
| 19 | `/app/admin` | Administration | `Admin` (`help.tsx`) | Hidden in sidebar unless `admin`; backend requires `admin` |
| 20 | `/app/help` | Help & methodology | `Help` (`help.tsx`) | All authenticated roles |

### 1.3 Existing Shared Components, State, API Layer & Styling
- **Shared Components** (`frontend/src/components/ui.tsx`): `Logo`, `Notice`, `Loading`, `QueryView`, `Title`, `Badge`, `Metric`, `Table`, `JsonDetails`, `Modal` (native `<dialog>`).
- **API Layer** (`frontend/src/api.ts`): `api()`, `post()`, `num()` (`en-IN` locale formatting), `money()` (`₹`), `resourcePayload()` (preserves `null` for unknown numeric bounds/costs/distances).
- **State & Caching** (`frontend/src/context.tsx`): Global `QueryClient` (`retry: 1`, `staleTime: 15000`, `refetchOnWindowFocus: false`), `Context` (`user`, `lang`, `t`), `useApp()`, `useData(path)`.
- **Styling** (`frontend/src/styles.css`): Single stylesheet formatted across 8 dense lines; uses Google Fonts `@import` (`DM Sans` + `Manrope`), CSS variables `--green`, `--emerald`, `--border`, `--muted`, fixed `252px` left sidebar, and breakpoints at `>=1600px`, `<=1200px`, `<=900px`, `<=700px`.
- **Tests**:
  - Unit tests (`frontend/src/api.test.ts`, Vitest): 6 tests covering `resourcePayload()` null preservation, unit pass-through, demand bounds, and hub output properties.
  - E2E tests (`frontend/e2e/platform.spec.ts`, Playwright): 4 workflows covering full jury demonstration flow, all 20 workspaces + `390x844` mobile nav + Tamil toggle, technical demand bounds round-trip + unknown-use review + hub creation, and forecast-to-optimizer month handoff.

### 1.4 Verified Frontend Bugs & Architectural Inconsistencies
1. **Language preference desync** (`main.tsx`, `exchanges.tsx`): `App()` initializes `lang` only from `localStorage`, ignoring `GET /api/v1/settings` on boot and failing to set `document.documentElement.lang` on mount.
2. **Stale `materialDraft` in `sessionStorage`** (`resources.tsx`, `intelligence.tsx`): `sessionStorage.materialDraft` is only cleared inside `save()`. Closing or canceling `ResourceForm` leaves the draft behind, leaking into future `Add` or `Edit` dialogs. Navigating from `Intelligence` to `/app/materials` also does not auto-open the registration modal.
3. **Permissive UI actions that trigger backend 403/409** (`resources.tsx`, `exchanges.tsx`, `help.tsx`):
   - `Edit`, `Archive record`, and `Import CSV` render for non-owners and ineligible roles.
   - `counterparty accepted` is enabled for `consumer` and unrelated `generator` accounts (backend requires supply organisation or `admin`).
   - `rejected` from `requested` is enabled for non-experts (backend requires `expert` or `admin` + comment).
   - `Attach technical PDF` remains active on `completed`, `cancelled`, and `rejected` exchanges (creates an orphan `Document` via `/intelligence/document` before failing 409 on `/evidence`).
   - `Deactivate` renders on the current admin's own account (`Admin`).
4. **`NaN` initial quantity bug in `Recommendation`** (`matching.tsx`): `Math.min(10, r.max_input || r.input_quantity)` evaluates to `NaN` when `r.max_input === 0` and `r.input_quantity` is undefined; `quantity <= 0` is `false` for `NaN`, leaving `Request exchange` enabled.
5. **Missing client route guard for `/app/admin`** (`main.tsx`): Sidebar hides the link for non-admins, but direct navigation renders `Admin` and triggers a 403 error state.
6. **Direct `<a href>` CSV report navigation** (`help.tsx`): Clicking `allocations`, `comparison`, or `economic` when no optimization run exists navigates the SPA tab to raw JSON `404` error text.
7. **Silent 100-record dropdown truncation** (`resources.tsx`, `optimizer.tsx`): `/resources/facilities?mine=true`, `/resources/organisations?mine=true`, `/resources/materials`, and `/resources/demands` rely on backend default `limit=100` with no pagination or `?limit=200`.
8. **Hardcoded assumptions & static header identity** (`insights.tsx`, `main.tsx`, `api.ts`): `Logistics` notice hardcodes `₹4` and `0.09 kg` instead of reading `d.assumptions`; header avatar statically shows `"TR"`; `ResourceForm` facility payload hardcodes `state: 'Tamil Nadu', country: 'India'`.
9. **Massive import duplication & fragile CSS** (`src/**/*.tsx`, `styles.css`): All 11 `.tsx` files duplicate a 17-line import block of unused heavy libraries (`ReactFlow`, `Recharts`, `Leaflet`, `zod`, etc.); `styles.css` uses `nav a:nth-child(8)` to highlight Optimizer, has undersized text (`7px–11px`), and lacks a mobile drawer backdrop or `Escape` handler.
10. **Registration Zod gap** (`auth.tsx`): `organisation` is `.optional()` in the Zod schema, allowing 1-character inputs through to backend 422.
11. **Incomplete Tamil coverage** (`i18n.ts`): Only ~46 navigation/auth/status strings are translated; headings, forms, notices, and tables remain hardcoded English.

---

## 2. Design System, Palette & Typography

### 2.1 Visual Direction: Premium Enterprise Industrial Intelligence
- **Aesthetic principles**: High-contrast editorial precision, structured multi-column analytical grids, tactile warm porcelain surfaces, crisp 1px stone hairlines, disciplined `4px–8px` radii, zero decorative fluff, and zero generic AI gradients or glassmorphism.
- **No dull grey-green or plain `#FFFFFF` everywhere**: Replace flat white cards over cool grey-green with layered Warm Porcelain (`#F5F1EC`) canvas, Crisp Alabaster (`#FCFBF9`) primary panels, Soft Linen (`#EFEAE3`) recessed bands/headers, and Midnight Ink (`#211D32`) command surfaces.

### 2.2 Design Tokens (`--sn-*` CSS Custom Properties)

| Category | Token | Hex / Value | Usage |
|---|---|---|---|
| **Primary Palette** | `--sn-ink` | `#211D32` | Midnight Ink: top navigation bar, primary CTAs, H1/H2 headings, primary data series |
| | `--sn-porcelain` | `#F5F1EC` | Warm Porcelain: global viewport background, recessed subtle tracks |
| | `--sn-copper` | `#C16B3C` | Burnt Copper: active nav indicator, primary focal accent, CTA hover/highlight, demand/optimized series |
| | `--sn-stone` | `#D9D0C6` | Stone: 1px structural borders, table dividers, secondary button borders |
| **Surface Hierarchy** | `--sn-surface` | `#FCFBF9` | Primary card, panel, modal, and dropdown background |
| | `--sn-surface-alt` | `#EFEAE3` | Table header background, subtle callout strips, hover rows |
| | `--sn-ink-elevated` | `#2E2945` | Hover state on Midnight Ink header dropdown triggers & dark buttons |
| | `--sn-copper-soft` | `#F7EAE2` | Active tab tint, subtle copper highlight pill |
| **Typography Ink** | `--sn-text` | `#211D32` | Primary body copy (contrast > 13:1 on `#FCFBF9`) |
| | `--sn-text-muted` | `#5E586D` | Secondary descriptions, captions, timestamps (contrast > 5.7:1 on `#FCFBF9`) |
| | `--sn-text-on-dark` | `#F5F1EC` | Text on Midnight Ink nav bar |
| | `--sn-text-on-dark-muted` | `#BEB7CC` | Secondary labels in Midnight Ink nav dropdowns/subtext |
| **Semantic States** | `--sn-success` / `-bg` / `-bd` | `#1E6B52` / `#E7F3EE` / `#BBD9CD` | Eligible, OPTIMAL, approved, completed, active |
| | `--sn-warning` / `-bg` / `-bd` | `#9A5B13` / `#FBF2E4` / `#E8D1AD` | Requires review, requires info, processing, simulated notices |
| | `--sn-error` / `-bg` / `-bd` | `#A6382E` / `#FCECEB` / `#E8C1BD` | Incompatible, rejected, cancelled, INFEASIBLE, validation errors |
| | `--sn-info` / `-bg` / `-bd` | `#3A547A` / `#ECF1F7` / `#C4D2E4` | Informational banners, planning-only badges |
| **Data Visualization** | `--sn-viz-1` (Supply / Actual) | `#211D32` | Midnight Ink |
| | `--sn-viz-2` (Demand / Optimized) | `#C16B3C` | Burnt Copper |
| | `--sn-viz-3` (Hub / Secondary) | `#3B7A6C` | Mineral Slate-Teal |
| | `--sn-viz-4` (Baseline / Neutral) | `#7D758F` | Muted Plum-Stone |
| | `--sn-viz-5` (Residue / Aux) | `#A67C46` | Burnished Ochre |
| **Geometry & Motion** | `--sn-radius-sm` / `-md` / `-lg` | `4px` / `6px` / `8px` | Crisp enterprise corners (never pill-heavy cards) |
| | `--sn-shadow-dropdown` | `0 12px 32px rgba(33,29,50,0.12)` | Dropdowns & command palette |
| | `--sn-shadow-modal` | `0 24px 64px rgba(33,29,50,0.22)` | Native `<dialog>` overlay |
| | `--sn-ease` | `150ms cubic-bezier(0.2, 0.8, 0.2, 1)` | Hover, dropdown, drawer transitions (`prefers-reduced-motion` disables) |

### 2.3 Editorial Typography Scale
- **Fonts**: Keep `Manrope` (600/700/800) for display headings & KPI numerals (`font-variant-numeric: tabular-nums`) and `DM Sans` (400/500/600) for body/tables/forms, with robust `system-ui, -apple-system, sans-serif` fallback when offline.
- **Readable Enterprise Scale** (eliminating current `7px–10px` micro-text):
  - **Eyebrow / Category Overline**: `11px` (`0.6875rem`), weight `700`, `letter-spacing: 0.12em`, uppercase.
  - **Page H1**: `30px` (`1.875rem`), `line-height: 1.2`, `letter-spacing: -0.025em`, `Manrope` `700`.
  - **Section H2**: `18px` (`1.125rem`), `line-height: 1.35`, `Manrope` `700`.
  - **Card / Modal H3**: `15px` (`0.9375rem`), `Manrope` `600`.
  - **Body / Form / Button**: `14px` (`0.875rem`), `line-height: 1.55`.
  - **Table Cells & Metadata**: `13px` (`0.8125rem`) minimum for table rows; `12px` (`0.75rem`) absolute floor for badges, timestamps, and footnotes.
  - **KPI Value**: `30px` (`1.875rem`), `Manrope` `700`, `tabular-nums`.

---

## 3. Redesigned Information Architecture & Horizontal Navigation

### 3.1 Evaluation of the Proposed 5-Group Horizontal Navigation
The proposed 5-group structure covers **all 20 existing workspace routes** cleanly and logically separates static asset management from analytical engines, transactional workflows, and governance:

1. **OVERVIEW** → Direct link (or single-item menu) to **Dashboard** (`/app`)
2. **ECOSYSTEM** (Dropdown — 5 routes):
   - Organisations (`/app/organisations`)
   - Facilities (`/app/facilities`)
   - Material Inventory (`/app/materials`)
   - Resource Demands (`/app/demands`)
   - Transformation Hubs (`/app/hubs`)
3. **INTELLIGENCE** (Dropdown — 6 routes):
   - Material Intelligence (`/app/intelligence`)
   - Smart Matching (`/app/matching`)
   - Network Optimizer (`/app/optimizer`) — *highlighted with subtle `CORE` copper tag*
   - Knowledge Graph (`/app/graph`)
   - Forecasts (`/app/forecasts`)
   - Impact (`/app/impact`)
4. **OPERATIONS** (Dropdown — 4 routes):
   - Exchanges (`/app/exchanges`)
   - Logistics (`/app/logistics`)
   - Reports (`/app/reports`)
   - Notifications (`/app/notifications`)
5. **GOVERNANCE** (Dropdown — 4 routes; 3 for non-admin):
   - Verification (`/app/verification`)
   - Settings (`/app/settings`)
   - Administration (`/app/admin` — rendered only when `user.role === 'admin'`)
   - Help & Methodology (`/app/help`)

**IA Recommendation & Refinement**:
- **Keep `OVERVIEW` as a direct clickable top-level link** (no redundant 1-item dropdown) so returning to `/app` takes 1 click.
- **Expose dual utility triggers in the top-right bar**: Keep `/app/notifications` inside `OPERATIONS` and `/app/settings` inside `GOVERNANCE` (so all 20 routes remain explicitly accessible in navigation and E2E selectors), **while also** providing a top-bar **Notification Bell popover** (unread count badge + recent 5 items + `"View all"` → `/app/notifications`) and a **User Profile menu** (user initials derived from `user.email`, role pill, org `#id`, quick links to Settings & Logout).
- **Preserve every exact route path**: Do not rename `/app/materials`, `/app/exchanges`, etc. Keep existing link text recognizable or maintain `aria-label` / exact link titles so Playwright E2E selectors remain compatible or cleanly updateable.

### 3.2 Horizontal Shell Layout Specification
- **Primary Top Bar (`height: 64px`, sticky `top: 0`, background `#211D32` Midnight Ink, bottom border `1px solid #352F4D`)**:
  - **Left**: Brand mark (`SymbioNet AI`) linking to `/app` + active cluster context pill (`Tamil Nadu · Synthetic Demo`).
  - **Center-Left**: 5 top-level navigation triggers (`Overview`, `Ecosystem ▾`, `Intelligence ▾`, `Operations ▾`, `Governance ▾`) with `3px` Burnt Copper (`#C16B3C`) bottom indicator on the active group.
  - **Right**:
    1. **Global Search / Command Trigger** (`Search network… ⌘K` compact button).
    2. **Language Selector** (`EN` / `தமிழ்` — synced with `/api/v1/settings` on mount).
    3. **Notification Centre Popover** (Bell icon + unread count badge from `GET /api/v1/notifications`).
    4. **User Profile Dropdown** (Dynamic initials avatar, role badge, org ID, Settings link, Sign out button).
    5. **Mobile Menu Button** (visible `<= 900px`).
- **Secondary Sub-Header Strip (`height: 44px`, background `#FCFBF9`, border-bottom `1px solid #D9D0C6`)**:
  - **Left**: Contextual Breadcrumbs (`Workspace / Group / Current Page` — plus optional scenario/run context when inspecting an optimization run).
  - **Right**: Persistent non-intrusive simulation indicator (`Simulated Demonstration · Non-Certified Estimates`).
- **Dropdown Menu Behavior**:
  - Each dropdown item displays: concise title, 1-line functional subtitle (e.g., *"OR-Tools GLOP network allocation"*), and optional badge (`CORE` on Network Optimizer, unread count on Notifications).
  - Opens on click (and optionally keyboard ArrowDown/Enter; avoid jittery pure-hover traps on touch/mouse edges), closes on `Escape`, outside click, or route change.
- **Global Search / Command Palette (`⌘K` / `Ctrl+K`)**:
  - *Backend constraint transparency*: The existing backend has **no** unified `/api/v1/search` endpoint.
  - *Stage 2/3 Frontend Implementation using existing APIs*: Instant local fuzzy search across all 20 permitted pages + quick actions (e.g., `"Run optimizer"`, `"Register material"`, `"Open benchmark"`), **plus** debounced (`250ms`) queries against `GET /api/v1/resources/{materials,demands,organisations,facilities,hubs}?q=<term>&limit=5` (only when query length >= 2).
  - *Future Backend Enhancement*: A dedicated `GET /api/v1/search?q=` endpoint would eliminate multi-request fan-out.
- **Mobile Navigation (`<= 900px`)**:
  - Full-height slide-over drawer from left/right with `#211D32` backdrop (`rgba(33,29,50,0.45)`), explicit `Close` (`×`) button, `Escape` key handler, accordion/grouped lists of all 5 categories, plus quick access to Language & Sign Out.

---

## 4. Public Website and Authentication Flow Recommendation

### 4.1 Current Behavior (`frontend/src/main.tsx`, `frontend/src/pages/auth.tsx`)
- Both `/` and any unauthenticated `/app/*` path render `<Auth />`.
- `frontend/e2e/platform.spec.ts` relies on `await page.goto('/')` directly showing `Email`, `Password`, and `Sign in`.
- Logout redirects via `window.location.href = '/'`.

### 4.2 Architectural Options & Recommendation

| Option | Entry Experience | Pros | Cons / Impact |
|---|---|---|---|
| **Option A (Recommended for Hackathon & Zero E2E Breakage): Editorial Split-Screen Public Entry on `/`, Dedicated `/login` & `/register` Aliases, Redirect on Auth** | `/` presents an authoritative **SymbioNet AI Public Overview** in the left editorial column (problem statement, industrial symbiosis 3-step workflow, RE:MAKE / Team Resolute credentials, synthetic scope notice) paired directly with the **Sign-In / Create Organisation Account** panel in the right column. `/login` and `/register` map to the same component with the corresponding tab pre-selected. If already authenticated on `/`, auto-redirect to `/app`. | 1. Preserves 100% compatibility with existing `e2e/platform.spec.ts` (`goto('/')` finds Email/Password/Sign in immediately).<br>2. Deep links (`/app/optimizer?...`) still prompt inline auth and resolve straight to the target page.<br>3. Looks like a cohesive, serious enterprise portal on first impression. | Less room for multi-section long-form marketing copy above the fold (mitigated by clean expandable methodology/capabilities sections below the fold or `/docs` link). |
| **Option B: Multi-Section Corporate Homepage on `/` + Separate `/login` & `/register` Routes** | `/` is a standalone public homepage (hero, value proposition, 3-engine architecture preview, synthetic dataset overview, CTAs to `/login` and `/register`). Unauthenticated `/app/*` redirects or renders `/login`. Authenticated `/` redirects to `/app` (or shows "Enter Workspace" CTA). | Classic SaaS marketing separation; strong visual storytelling for judges browsing `/` before logging in. | **Breaks existing `frontend/e2e/platform.spec.ts` `login()` helper** unless updated to navigate to `/login` or click `"Sign in"` first. Requires updating logout redirect to `/login` or `/`. |

**Recommendation**: Adopt **Option A** as the baseline (upgrading `/` into an executive editorial split entry + scrollable platform capabilities section below, while adding `/login` and `/register` routes and redirecting authenticated `/` visits to `/app`). If the team explicitly wants a pure marketing homepage before login (Option B), approve updating `frontend/e2e/platform.spec.ts` line 5 (`await page.goto('/login')`) during Stage 4.

---

## 5. Executive Dashboard Redesign (`Overview` — `/app`)

Transform `Dashboard` (`frontend/src/pages/dashboard.tsx`) from isolated cards into an **Executive Industrial Ecosystem Overview** arranged in 6 progressive narrative sections. Every metric strictly uses existing APIs (`GET /api/v1/dashboard`, supplemented only by read-only `GET /api/v1/graph`, `GET /api/v1/logistics`, and `GET /api/v1/notifications`).

### Section Hierarchy
1. **SECTION A — HERO / INTRODUCTION**
   - **Content**: Workspace role eyebrow (`{USER ROLE} WORKSPACE · TAMIL NADU CLUSTER`), strong H1 (`"Coordinate circular resource flows across industries."`), concise 2-sentence explanation of industrial symbiosis & mandatory technical screening, and explicit `"Synthetic Demonstration Environment"` indicator.
   - **Quick Actions**: Primary CTA `"Open Network Optimizer"` (`/app/optimizer`), Secondary CTAs `"Profile Material"` (`/app/intelligence`) and `"Review Matching"` (`/app/matching`). *(Drop decorative CSS `.hero-network` orbital graphic that currently competes with metrics.)*
2. **SECTION B — KEY ECOSYSTEM METRICS** *(4-column KPI strip from `/api/v1/dashboard`)*
   - `Industrial Participants` (`d.participants`) — active organisations across 3 sectors.
   - `Available Resources` (`d.supply_tonnes` t) — unreserved inventory in active period (with secondary comparison to `d.demand_tonnes` t registered demand).
   - `Screened Pathways` (`d.candidates`) — eligible material→demand pathways passing mandatory technical checks.
   - `Completed Exchanges` (`d.completed_tonnes` t) — simulated diverted mass (`d.active_exchanges` active).
   - Each KPI card includes an info tooltip explaining exact scope (e.g., *"Excludes reserved/completed quantities and failed screenings"*).
3. **SECTION C — RESOURCE INTELLIGENCE** *(2-column asymmetric split: 1.5fr / 1fr)*
   - **Left (Chart)**: Recharts grouped `BarChart` of `d.distribution` (`supply` in Midnight Ink `#211D32` vs. `demand` in Burnt Copper `#C16B3C`), interactive hover tooltips, clean horizontal/angled labels, and explicit category mapping from `GET /api/v1/knowledge` instead of hardcoded dictionary.
   - **Right (Network Balance & Latest Run Summary)**: Registered Demand (`d.demand_tonnes`), Supply/Demand coverage ratio (derived strictly from `supply_tonnes / demand_tonnes`), and Latest Optimization Snapshot (`d.latest.optimized.delivered_tonnes` + `d.latest.status` + link to `/app/optimizer`), or clean empty state CTA `"Run your first scenario"`.
4. **SECTION D — ECOSYSTEM NETWORK** *(Powered by read-only `GET /api/v1/graph` metrics + `GET /api/v1/logistics` facility/route summary)*
   - Displays verified network topology KPIs (`nodes`, `edges`, `components`, `potential_exchanges` from `/graph` `metrics`), facility cluster count (`facilities.length` from `/logistics`), and a compact embedded preview or quick-launch cards to **Knowledge Graph** (`/app/graph`) and **Logistics Schematic** (`/app/logistics`).
   - *Data note*: Uses real API responses from `/graph` and `/logistics`; no invented connectivity percentages.
5. **SECTION E — RESOURCE EXCHANGE OPPORTUNITIES** *(From `d.opportunities`)*
   - Top 5 eligible pathways rendered via enhanced `OpportunityTable` with Compatibility Score bar (`0–100`), Screening `Badge`, Distance (`km`), Delivered Estimate (`₹/t`), and **working inline `<Recommendation>` inspection modal** (fixing the current bug where Dashboard's `Inspect` button merely links away to `/app/matching`). Footer link: `"View all screened pathways →"` (`/app/matching`).
6. **SECTION F — ACTIVITY AND OPERATIONS** *(2-column split: Operations Pulse + Audit/Notifications)*
   - **Left**: Exchange operational counters (`d.active_exchanges`, `d.pending_reviews` awaiting simulated expert review) with direct action links to `/app/exchanges`.
   - **Right**: Recent user audit activity (`d.activity` from `/dashboard`) tabbed/paired with unread alerts (`GET /api/v1/notifications`).

---

## 6. Complete Page-by-Page Redesign Specification (All 20 Routes)

### Route 1: `/app` — Overview (`Dashboard`)
1. **New Title**: `Executive Ecosystem Overview`
2. **Purpose**: Unified operational & analytical entry view of network supply, demand, topology, opportunities, and pending reviews.
3. **Intro Description**: `"Monitor available industrial byproducts, screened symbiosis pathways, optimization progress, and active exchange reviews across the cluster."`
4. **Section Hierarchy**: Sections A–F defined in Section 5 above.
5. **Data Displayed**: Participant count, available supply/demand tonnes, eligible candidates, completed tonnes, category distribution, latest optimization summary, graph metrics, top-5 eligible pathways, pending reviews, recent audit logs & notifications.
6. **Actions**: Primary: `Open Network Optimizer`; Secondary: `Profile Material`, `Inspect Opportunity`, `View All Matching`, `Review Exchanges`.
7. **Visualizations/Tables**: 4 `MetricCard`s, Recharts grouped `BarChart`, compact network topology/map summary card, top-5 `OpportunityTable`, activity timeline.
8. **Interactions**: Bar chart hover tooltip, KPI methodology tooltip, row click/Inspect opens `<Recommendation>` modal directly on dashboard, activity tab switch (`My Audit Trail` / `Notifications`).
9. **APIs Preserved**: `GET /api/v1/dashboard` (+ optional read-only `GET /api/v1/graph`, `GET /api/v1/logistics`, `GET /api/v1/notifications`, `GET /api/v1/knowledge`, `POST /api/v1/exchanges` via modal).
10. **Issues to Fix**: Pass `onSelect` into `OpportunityTable` so Inspect opens the modal instead of redirecting; remove hardcoded category tick map and decorative `.hero-network` clutter; make subtitle/guidance role-aware without faking role-specific metrics.

---

### Route 2: `/app/organisations` — Organisations (`Resources kind="organisations"`)
1. **New Title**: `Ecosystem Organisations`
2. **Purpose**: Browse and manage registered industrial participants (generators, consumers, processors).
3. **Intro Description**: `"Directory of industrial participants across Agriculture, Construction, and Manufacturing sectors within the network."`
4. **Section Hierarchy**: Page Header & Create CTA → Search & Sector Filter Bar → Directory Table & Pagination → Detail Drawer/Modal & Form Modal.
5. **Data Displayed**: Organisation name, sector, roles list, verification status (`synthetic_demo` / `simulated` / `unverified`), private contact details (visible only to owner/`admin`/`expert`).
6. **Actions**: Primary (`admin` only): `Register Organisation`; Secondary: `Search`, `Inspect Details`, `Edit` (owner/`admin` only), `Archive` (owner/`admin` only).
7. **Visualizations/Tables**: Paginated `DataTable` (`limit=20`), `Modal` with detail grid + `JsonDetails` + Archive confirmation, `ResourceForm` modal.
8. **Interactions**: Live debounced search, row name click opens detail modal, Archive triggers explicit confirmation dialog before `DELETE`.
9. **APIs Preserved**: `GET/POST /api/v1/resources/organisations`, `PUT/DELETE /api/v1/resources/organisations/{id}`.
10. **Issues to Fix**: Hide/disable `Edit` and `Archive` for non-owners/non-admins; add explicit confirmation modal before archive; note multi-role UI (`roles` array) currently restricted to single select (`future enhancement` if multi-role checkboxes added cleanly to match existing `OrganisationIn.roles` list schema).

---

### Route 3: `/app/facilities` — Facilities (`Resources kind="facilities"`)
1. **New Title**: `Industrial Facilities`
2. **Purpose**: Manage geolocated plant/site records that anchor materials, demands, and transformation hubs.
3. **Intro Description**: `"Registered production sites and coordinates used for Haversine transport distance and cluster mapping."`
4. **Section Hierarchy**: Page Header → Search Toolbar → Facilities Table & Pagination → Detail & Registration Modals.
5. **Data Displayed**: Facility name, parent organisation ID/name, latitude/longitude, city, operating status, verification badge.
6. **Actions**: Primary: `Add Facility` (all participants for own org / `admin`); Secondary: `Inspect`, `Edit` (owner/`admin`), `Archive` (owner/`admin`).
7. **Visualizations/Tables**: Paginated `DataTable`, Facility Detail Modal (including mini coordinate badge), Facility Form Modal (`organisation_id`, `lat`, `lng`, `city`, `address`, `operating_status`).
8. **Interactions**: Search reset to page 0, modal focus management, archive confirmation.
9. **APIs Preserved**: `GET/POST/PUT/DELETE /api/v1/resources/facilities`, `GET /api/v1/resources/organisations?mine=true&limit=200`.
10. **Issues to Fix**: Fetch `organisations?mine=true&limit=200` (fix silent 100 truncation); gate `Edit`/`Archive` by ownership (`owner_id == user.organisation_id` or `admin`); stop hardcoding `state: 'Tamil Nadu', country: 'India'` silently without displaying or exposing fields in form.

---

### Route 4: `/app/materials` — Material Inventory (`Resources kind="materials"`)
1. **New Title**: `Material Inventory & Byproducts`
2. **Purpose**: Register, inspect, edit, archive, and CSV-import secondary material supply batches.
3. **Intro Description**: `"Available industrial byproduct streams in tonnes within explicit availability windows. Reserved and completed quantities are locked from reallocation."`
4. **Section Hierarchy**: Page Header (`Add Material` + `Import CSV`) → Search & Category Filter Toolbar → Inventory Table (showing `Available / Total t`, `Reserved`, `Completed`, `Frequency`, `Dates`, `Status`) → Registration/Edit Modal & Detail Modal.
5. **Data Displayed**: Material name, category, available vs. total tonnes, reserved/completed breakdown, availability dates, frequency (`one-time` / `monthly`), contamination status, moisture/silica/purity `%`, price/disposal cost (`₹/t`).
6. **Actions**: Primary (`generator`/`processor`/`admin`): `Add Material`; Secondary: `Import CSV` (`generator`/`processor`/`admin`), `Edit` (owner/`admin`), `Archive` (owner/`admin` when `reserved === 0`).
7. **Visualizations/Tables**: Paginated `DataTable` with inline capacity utilization indicator (`available / quantity`), `ResourceForm` modal with grouped subsections (*Identity & Facility*, *Quantity & Period*, *Technical Properties*, *Commercial & Handling*).
8. **Interactions**: Auto-detect `sessionStorage.materialDraft` banner/auto-open when coming from Material Intelligence; inline `<Notice>` on CSV import success/failure instead of `window.alert()`.
9. **APIs Preserved**: `GET/POST/PUT/DELETE /api/v1/resources/materials`, `POST /api/v1/materials/import`, `GET /api/v1/resources/facilities?mine=true&limit=200`, `GET /api/v1/knowledge`.
10. **Issues to Fix**: Clear `sessionStorage.materialDraft` on `Cancel`/close; prevent `materialDraft` from merging into `Edit` mode of existing records; hide `Import CSV` for `consumer`/`expert`; expose `hazardous` boolean checkbox (checked by `matching.py`) in form; use `limit=200` for facilities dropdown; add Zod validation.

---

### Route 5: `/app/intelligence` — Material Intelligence (`Intelligence`) *(Hackathon Core)*
1. **New Title**: `AI Material Intelligence`
2. **Purpose**: Extract structured physical/chemical properties and classify raw material descriptions or technical PDFs with full source provenance.
3. **Intro Description**: `"Deterministic rule extraction and offline TF-IDF classification surface stated batch metrics, flag missing evidence, and hand off unconfirmed drafts to inventory registration."`
4. **Section Hierarchy**: Page Header → Two-Column Split (`Evidence Input Panel` | `Structured Extraction & Classification Panel`) → Extracted Provenance Table & Missing Data Checklist → Registration Handoff CTA.
5. **Data Displayed**: Original text (or extracted PDF text with `[Page N]` markers), top classified category + method badge (`TF-IDF offline similarity` / `Local Sentence Transformers similarity`), top-3 similarity scores (`0–100`), extracted properties (`property`, `value`, `unit`, `source_text` quote, `page`, `review_status: unconfirmed`), missing tracked properties (`moisture`, `silica`, `purity`), suggested applications from KB.
6. **Actions**: Primary: `Analyze Material`, `Upload Technical PDF` (`.pdf`, max 5 MB / 50 pages); Handoff CTA: `Review & Register Material` (`/app/materials`).
7. **Visualizations/Tables**: Confidence/similarity horizontal progress bars for top-3 categories, Provenance `DataTable` showing quoted evidence snippets, Missing-property warning chips.
8. **Interactions**: Drag-and-drop or file-picker PDF upload with size/type client pre-check, editable sample text presets, direct handoff that opens registration cleanly with extracted draft.
9. **APIs Preserved**: `POST /api/v1/intelligence/profile`, `POST /api/v1/intelligence/document`.
10. **Issues to Fix**: Auto-open registration modal (or display a clear `"Continue draft"` banner) upon navigating to `/app/materials`; add client-side PDF extension & 5 MB pre-validation before upload; preserve `page` field from extracted property objects in the UI table (currently backend returns `page` and UI doesn't display it!).

---

### Route 6: `/app/demands` — Resource Demands (`Resources kind="demands"`)
1. **New Title**: `Resource Demands & Specifications`
2. **Purpose**: Register and manage consumer/processor material requirements, intended applications, technical property bounds, and cost/distance ceilings.
3. **Intro Description**: `"Specify target material categories, mandatory moisture/silica/purity tolerances, intended end-use rules, and economic limits."`
4. **Section Hierarchy**: Page Header → Search Toolbar → Demands Table & Pagination → Technical Specification Modal (`Identity & Quantity`, `Intended Application & Alternatives`, `Property Min/Max Bounds`, `Economic & Logistics Limits`).
5. **Data Displayed**: Demand name, category, accepted alternatives, intended application, remaining vs. total tonnes, property requirement ranges, `max_cost`, `max_distance`, `virgin_cost`, priority.
6. **Actions**: Primary (`consumer`/`processor`/`admin`): `Add Demand`; Secondary: `Inspect`, `Edit` (owner/`admin`), `Archive` (owner/`admin`).
7. **Visualizations/Tables**: Paginated `DataTable`, paired Min/Max range inputs in `ResourceForm` preserving explicit `null` when left blank.
8. **Interactions**: Application `<input list="known-applications">` autocomplete powered by `GET /api/v1/knowledge`, inline helper warning when entering an unlisted application (requires expert review).
9. **APIs Preserved**: `GET/POST/PUT/DELETE /api/v1/resources/demands`, `GET /api/v1/knowledge`, `GET /api/v1/resources/facilities?mine=true&limit=200`.
10. **Issues to Fix**: Gate `Edit`/`Archive` by ownership; expose `physical_form`, `quality`, `substitution_ratio`, and `frequency` fields supported by `schemas.py`/`matching.py` cleanly in an `"Advanced specifications"` collapsible section; keep `null` preservation regression tests intact.

---

### Route 7: `/app/matching` — Smart Matching (`Matching`) *(Hackathon Core)*
1. **New Title**: `Smart Material Screening & Matching`
2. **Purpose**: Evaluate every material → demand (direct and via-hub) pathway through mandatory technical gates and transparent multi-factor scoring.
3. **Intro Description**: `"Mandatory technical, contamination, temporal, application, and budget checks run first; only unblocked pathways are ranked and eligible for optimization."`
4. **Section Hierarchy**: Page Header → Filter & Summary Strip (`All`, `Eligible`, `Requires Processing`, `Requires Information`, `Requires Expert Review`, `Incompatible` + live counts) → Screened Pathways Table (with client-side search & pagination) → `<Recommendation>` Deep-Inspection Modal.
5. **Data Displayed**: Material → Demand pathway, hub route badge, compatibility score (`0–100`) with 5-factor breakdown (`relevance` 25%, `technical` 35%, `quantity` 15%, `processing` 10%, `economic` 15%), screening `Badge`, distance (`km`), delivered cost (`₹/t`), passed/failed/unknown/review reasons/verification checks, properties vs. requirements comparison.
6. **Actions**: Primary (inside modal, `consumer`/`processor`/`admin` owning demand or `admin`): `Request Exchange`; Secondary: `Filter by Status`, `Search Pathway`, `Inspect Evidence`.
7. **Visualizations/Tables**: Filterable/paginated `OpportunityTable`, Score composition bar chart/progress rows inside modal, side-by-side Material Properties vs. Demand Requirements comparison table (replacing raw JSON dump as primary view, keeping JSON in expandable `<details>`).
8. **Interactions**: Clicking any row or `Inspect` opens `<Recommendation>`; live quantity validation (`0 < q <= max_input`); clear warning if status is `requires_information` / `requires_expert_review`.
9. **APIs Preserved**: `GET /api/v1/matching?limit=2000&status=...`, `POST /api/v1/exchanges`.
10. **Issues to Fix**: Fix `NaN` initial quantity when `r.max_input === 0` (clamp cleanly `r.max_input > 0 ? Math.min(10, r.max_input) : 0` and disable submit when `!(quantity > 0 && quantity <= r.max_input)`); disable `Request exchange` when user's org does not own the demand (unless `admin`); add client-side pagination/search over the returned items so 200+ candidate rows remain responsive.

---

### Route 8: `/app/optimizer` — Network Optimizer (`Optimizer`) *(Hackathon Signature Feature)*
1. **New Title**: `Symbiosis Network Optimizer`
2. **Purpose**: Solve global continuous linear programming (OR-Tools GLOP) allocations across competing demands, supplies, transformation hubs, budgets, and optional forecast caps, benchmarked against a fair greedy baseline.
3. **Intro Description**: `"Coordinate shared industrial supplies and transformation capacity jointly under mathematical constraints, and compare network-wide optimization against independent greedy matching."`
4. **Section Hierarchy**: Page Header (`Benchmark` button + Saved Runs selector) → Two-Pane Workspace:
   - **Left Control Rail (`320px`)**: Scenario Name, Objective Mode (`Balanced`, `Recovery`, `Cost`, `Emissions`), Forecast Handoff Controls (`forecast_category`, `forecast_month`), Supply Availability Disruption Slider (`10%–100%`), Objective Weights (visible/active for `Balanced`), Budget & Minimum Delivery constraints, Searchable Supply/Demand Subset Pickers (collapsible), Primary CTA `Run Optimization`.
   - **Right Results Stage**:
     1. Empty/Ready State (explaining 3-step solver flow before first run).
     2. Forecast Planning Banner (when `result.planning` exists, with expandable historical metrics).
     3. Solver Status Banner (`OPTIMAL` / `INFEASIBLE`, runtime `ms`, run `#id`) + 3 Executive KPIs (`Delivered Tonnes`, `Network Benefit`, `Net CO₂e Benefit`).
     4. **Greedy Baseline vs. Network Optimized Comparison** (table + Recharts side-by-side bar comparison + `Objective Delta` / `Delivery Delta` callout + CSV export).
     5. **Selected Allocations Table** (direct vs. `via_hub` badge, input → output tonnes, residues, cost, row click opens `<Recommendation>` with `planning_only` guard) + CSV export.
     6. **Embedded Compact Knowledge Graph** (`<Graph runId={result.run_id} compact/>`).
     7. **Unfulfilled Demand, Unallocated Supply & Hub Utilization** (3-panel grid + expandable binding constraints dual values, normalization scales, excluded edges, and warnings).
5. **Data Displayed**: All solver outputs, dual-value binding constraints, greedy comparability status (`GREEDY_FAILED_FULFILLMENT_TARGET` vs `FEASIBLE`), benchmark modal (`20 t` vs `10 t`).
6. **Actions**: `Run Optimization`, `Run Known-Solution Benchmark`, `Load Saved Scenario`, `Export Plan CSV`, `Export Comparison CSV`, `Inspect Allocation`.
7. **Visualizations/Tables**: Recharts comparison chart (new visual enhancement using existing `baseline` vs `optimized` data), Allocation `DataTable`, React Flow compact graph, Hub utilization meters.
8. **Interactions**: URL query param handoff (`?forecast_category=...&forecast_month=...`), supply disruption slider, modal benchmark comparison, saved run switching.
9. **APIs Preserved**: `POST /api/v1/optimization`, `GET /api/v1/optimization`, `GET /api/v1/benchmark`, `GET /api/v1/forecast`, `GET /api/v1/knowledge`, `GET /api/v1/resources/{materials,demands}`, `GET /api/v1/graph?run_id=...`, `GET /api/v1/reports/{allocations,comparison}`.
10. **Issues to Fix**: Replace cramped `<select multiple>` with searchable checkbox lists + `"Clear selection"` button and fetch `limit=200`; use fetch+blob download helper for CSV links; highlight `weights` as active only when `mode === 'balanced'` (avoiding user confusion when weights don't affect `recovery`/`cost`/`emissions` modes).

---

### Route 9: `/app/graph` — Knowledge Graph (`GraphPage` + `Graph`) *(Hackathon Core)*
1. **New Title**: `Industrial Symbiosis Knowledge Graph`
2. **Purpose**: Visually explore typed entities (`organisation`, `facility`, `material`, `hub`, `demand`, `application`) and relationships (`OPERATES`, `GENERATES`, `REQUIRES`, `INTENDED_FOR`, `CAN_PROCESS`, `CAN_TRANSFORM_TO`, `POTENTIALLY_COMPATIBLE_WITH`, `ALLOCATED_TO`, `EXCHANGED_WITH`).
3. **Intro Description**: `"Interactive database-backed network topology. Filter by scenario, sector, material, or relationship and select any node or edge to inspect evidence."`
4. **Section Hierarchy**: Page Header (Scenario Selector) → Multi-Facet Filter Toolbar → Full-Width Interactive `@xyflow/react` Canvas + Legend & Visible/Total Metrics Strip → Node/Edge Inspector Drawer/Modal.
5. **Data Displayed**: Nodes colored by entity type (harmonized with Midnight Ink / Burnt Copper / Mineral Teal palette), edges styled by type (bold Burnt Copper `#C16B3C` for `ALLOCATED_TO`, dashed/thin Stone for potential), graph metrics (`nodes`, `edges`, `components`, `potential_exchanges`).
6. **Actions**: Select Optimization Run, Search Node Label, Filter by Node Type / Sector / Material / Relationship, Toggle `"Allocated edges only"`, Zoom/Fit/Pan, Click Node/Edge to inspect.
7. **Visualizations/Tables**: `@xyflow/react` interactive canvas with `Background`, `Controls`, `MiniMap`.
8. **Interactions**: Click node/edge opens structured Inspector Modal (with formatted key-value attributes + expandable JSON); keyboard-accessible node list fallback or clear ARIA controls; filtered node/edge counts displayed alongside total backend graph counts.
9. **APIs Preserved**: `GET /api/v1/graph` (and `?run_id=...`), `GET /api/v1/optimization`.
10. **Issues to Fix**: Improve node spacing/vertical distribution (e.g., pack connected subgraphs or compact y-spacing + auto-fit on filter change) so columns don't stretch to 1800px height; include hub `input_category`/`output_category` in the material filter dropdown; display *both* visible filtered counts and total backend graph counts in the legend.

---

### Route 10: `/app/hubs` — Transformation Hubs (`Resources kind="hubs"`)
1. **New Title**: `Transformation Hubs`
2. **Purpose**: Manage intermediary processing facilities that convert input materials into higher-value or spec-compliant outputs (with explicit yield loss and processing cost/emissions).
3. **Intro Description**: `"Processing units that transform raw byproducts into compliant outputs. Mass balance strictly enforces output = input × yield_ratio."`
4. **Section Hierarchy**: Page Header → Search Toolbar → Hubs Table & Pagination → Detail & Edit/Create Modals.
5. **Data Displayed**: Hub name, `input_category → output_category`, remaining vs. total input capacity (`t`), `yield_ratio` (`%`), processing cost (`₹/input t`), emissions (`kg CO₂e/input t`), capability, output properties (`moisture`, `silica`, `purity` `%`).
6. **Actions**: Primary (`processor`/`admin`): `Add Hub`; Secondary: `Inspect`, `Edit` (owner/`admin`), `Archive` (owner/`admin` when `reserved === 0`).
7. **Visualizations/Tables**: Paginated `DataTable` with capacity progress bar and yield badge; `ResourceForm` modal.
8. **Interactions**: Search, inspect modal, archive confirmation.
9. **APIs Preserved**: `GET/POST/PUT/DELETE /api/v1/resources/hubs`, `GET /api/v1/resources/facilities?mine=true&limit=200`, `GET /api/v1/knowledge`.
10. **Issues to Fix**: Expose optional `start_date` and `end_date` fields in the hub form (validated in `HubIn` and used by forecast planning in `services.py`); gate `Edit`/`Archive` by ownership.

---

### Route 11: `/app/logistics` — Logistics (`Logistics` + `LogisticsMap`) *(Hackathon Core)*
1. **New Title**: `Logistics & Transport Schematics`
2. **Purpose**: Visualize facility geographic clustering and compare Haversine distances, multi-leg hub detours, transport costs, and transport CO₂e per input tonne.
3. **Intro Description**: `"Offline facility coordinate schematic and quantity-sensitive transport estimates. Straight-line Haversine distances are shown; road routing is not integrated."`
4. **Section Hierarchy**: Page Header → Assumptions KPI Banner (dynamically populated from `d.assumptions`) → Interactive Schematic Map (`LogisticsMap`) → Searchable/Sortable Screened Route Comparisons Table.
5. **Data Displayed**: Facility markers (lat/lng), eligible direct & via-hub polylines (capped cleanly or toggleable), `distance_km`, `transport_cost_per_input`, `transport_emissions_per_input`, per-leg breakdown (`km × quantity_ratio`).
6. **Actions**: Click facility marker popup, click route row to highlight/focus route on map, search/filter routes.
7. **Visualizations/Tables**: Offline Leaflet `L.map` with Midnight Ink / Burnt Copper markers & polylines over refined Warm Porcelain coordinate grid; Route Comparison `DataTable`.
8. **Interactions**: Clicking a route row pans/highlights the corresponding polyline and facility markers on Leaflet; toggling `"Show all eligible routes"` vs `"Top 30"`.
9. **APIs Preserved**: `GET /api/v1/logistics`.
10. **Issues to Fix**: Read `cost_per_tonne_km` and `kg_co2e_per_tonne_km` dynamically from `d.assumptions` instead of hardcoding `₹4` and `0.09` in the `<Notice>`; add search/pagination to the route table.

---

### Route 12: `/app/forecasts` — Forecasts (`Forecasts`) *(Hackathon Core)*
1. **New Title**: `Predictive Supply & Demand Intelligence`
2. **Purpose**: Evaluate chronological forecasting models on 24 months of synthetic history and hand off selected future category/month caps to the Network Optimizer.
3. **Intro Description**: `"Chronological 6-month holdout backtesting across seasonal naive, moving average, and seasonal regression models. Lowest MAE selects the projection."`
4. **Section Hierarchy**: Page Header (Material Selector + Horizon Selector `3/6/12/24 months`) → Time-Series Projection Chart → Model Evaluation Holdout Tables (`Supply` & `Demand`) → Monthly Planning Outlook Table with Optimizer Handoff.
5. **Data Displayed**: 24-month historical supply/demand, future projected supply/demand, calculated `shortage` / `surplus`, winning model name, MAE & RMSE across all 3 models, transparent synthetic warning.
6. **Actions**: Change Material Category, Change Horizon, `"Plan this month"` (`Link` to `/app/optimizer?forecast_category=...&forecast_month=...`).
7. **Visualizations/Tables**: Recharts `LineChart` (solid `#211D32` / `#C16B3C` history, dashed projections, clear axis formatting & tooltips), 2 model-comparison tables highlighting winning lowest-MAE model, Outlook `DataTable`.
8. **Interactions**: Hover tooltips comparing supply/demand/surplus/shortage; highlight winning model row; clear empty-state message for categories without 18+ contiguous months (`biomass_fuel`, `recycled_aggregate`).
9. **APIs Preserved**: `GET /api/v1/forecast?category=...&horizon=...`, `GET /api/v1/knowledge`.
10. **Issues to Fix**: Annotate categories in the selector dropdown that have no historical series (or explain cleanly in the empty state which 6 seeded categories contain 24-month history).

---

### Route 13: `/app/impact` — Impact (`Impact`) *(Hackathon Core)*
1. **New Title**: `Environmental & Economic Impact`
2. **Purpose**: Separate verified-workflow **completed simulated** outcomes from **latest scenario projected** estimates, with transparent calculation boundaries and factors.
3. **Intro Description**: `"Counterfactual accounting of avoided disposal, virgin material substitution, transport, and hub processing impacts. Internal payments are excluded from network totals."`
4. **Section Hierarchy**: Page Header (`Export Completed Impact CSV`) → Section 1: Completed Simulated Exchanges (4 KPI cards + warning banner) → Section 2: Latest Scenario Projected Impact (explicitly naming the run `#id` & name) → Section 3: Calculation Boundaries & Illustrative Factors (`d.factors`).
5. **Data Displayed**: `diverted_tonnes`, `virgin_substituted_tonnes`, `net_emissions_kg`, `network_benefit`, latest optimization run projected delivery/residues/emissions/benefit, `FACTORS` (`disposal: 20`, `virgin: 150`, `transport: 0.09`, `source`).
6. **Actions**: Primary: `Export Completed Impact CSV` (via error-aware download helper); Secondary: `Open Optimizer` if no run exists.
7. **Visualizations/Tables**: 4 `MetricCard`s, Projected vs. Completed comparison panel, structured Factor Table (alongside expandable JSON).
8. **Interactions**: Expandable formula breakdown showing exact positive/negative terms; negative economic/emissions outcomes remain clearly highlighted in crimson rather than hidden.
9. **APIs Preserved**: `GET /api/v1/impact`, `GET /api/v1/optimization`, `GET /api/v1/reports/impact`.
10. **Issues to Fix**: Display the name, `#id`, and solver `status` of `runs.data[0]` in the Projected Impact panel so a 0-allocation or `INFEASIBLE` run is never misread; use fetch+blob helper for CSV download.

---

### Route 14: `/app/exchanges` — Exchanges & Review (`Exchanges` + `Evidence`) *(Hackathon Core)*
1. **New Title**: `Exchanges & Technical Review`
2. **Purpose**: Manage the end-to-end exchange lifecycle (`requested → counterparty_accepted → technical_review → approved → in_progress → completed`, plus `information_requested`, `rejected`, `cancelled`) with atomic capacity reservation and PDF evidence attachment.
3. **Intro Description**: `"Traceable lifecycle from request to counterparty acceptance, simulated expert review, atomic inventory reservation, and completion."`
4. **Section Hierarchy**: Page Header → Role Context Banner → Status Filter Tabs (`All`, `Active`, `Needs Review`, `Completed`, `Closed`) → Exchanges Table → Traceable Detail Modal (Lifecycle Stepper + Evidence Panel + Timeline + Comment & Transition Controls).
5. **Data Displayed**: Exchange `#id`, Material → Demand summary, input/output tonnes, status `Badge`, created date, snapshot evaluation details, attached PDF documents (`Evidence`), full `history` timeline, reviewer comments.
6. **Actions**: Inspect Exchange, Attach Technical PDF (`POST /intelligence/document` + `POST /exchanges/{id}/evidence`), Transition Status (`counterparty_accepted`, `technical_review`, `information_requested`, `approved`, `in_progress`, `completed`, `rejected`, `cancelled`).
7. **Visualizations/Tables**: Exchanges `DataTable`, visual 6-step lifecycle progress bar inside modal, chronological vertical `timeline`, structured `snapshot` breakdown.
8. **Interactions**: Role-accurate transition buttons (with disabled tooltips explaining *why* a specific role is required), required-comment validation before reviewer transitions (`approved`, `information_requested`, `rejected`), confirmation modal before destructive `cancelled`/`rejected` transitions.
9. **APIs Preserved**: `GET /api/v1/exchanges`, `POST /api/v1/exchanges/{id}/transition`, `GET/POST /api/v1/exchanges/{id}/evidence`, `POST /api/v1/intelligence/document`, `GET /api/v1/documents/{id}`.
10. **Issues to Fix**:
    - Fix `counterparty_accepted` button gating: check user belongs to the **supply facility's organisation** (or `admin`), not merely `user.role !== 'expert'` (note: frontend currently receives `snapshot.source_facility_id`; matching via `facilities` lookup or keeping helpful message + disabling when known non-supplier prevents unnecessary 403s).
    - Fix `rejected` gating: in `services.py`, `rejected` (from `requested` or `technical_review`) requires `expert` or `admin` + non-empty comment.
    - Disable/hide `"Attach technical PDF"` when `selected.status` is `completed`, `cancelled`, or `rejected` so orphan `Document` records are never uploaded before a 409 failure.

---

### Route 15: `/app/verification` — Verification (`Verification`)
1. **New Title**: `Verification Standards & Checklists`
2. **Purpose**: Surface material-specific testing checklists, limitations, provenance notes, and curated application rules.
3. **Intro Description**: `"Review required laboratory/engineering evidence before endorsing material reuse. All rules shown are unverified synthetic baselines."`
4. **Section Hierarchy**: Page Header → Regulatory Disclaimer Notice → Material Category Checklist Card Grid (3 columns) → Curated Application Rules Reference Table (`applications` from `/knowledge`).
5. **Data Displayed**: Material name, `expert_review_required` badge, required checks list, limitations, provenance, supported applications; plus `APPLICATION_RULES` categories, moisture ceilings, and `application_provenance`.
6. **Actions**: Expand provenance details; filter/search material checklists.
7. **Visualizations/Tables**: 3-column card grid + Application Rules reference `DataTable` (newly surfacing `applications` already returned by `GET /api/v1/knowledge`).
8. **Interactions**: Expandable provenance accordions.
9. **APIs Preserved**: `GET /api/v1/knowledge`.
10. **Issues to Fix**: Surface `d.applications` and `d.application_provenance` (already returned by `/knowledge` but currently ignored on this page).

---

### Route 16: `/app/reports` — Reports (`Reports`)
1. **New Title**: `Reports & Evidence Exports`
2. **Purpose**: Download formula-safe CSV exports of live database/optimizer records and print formatted workspace snapshots.
3. **Intro Description**: `"Export current inventory, matching, optimization, impact, and exchange records with explicit synthetic provenance headers."`
4. **Section Hierarchy**: Page Header (`Print / Save as PDF`) → 8-Card Categorized Export Grid (*Inventory*, *Analytics & Optimization*, *Operations & Impact*) → Inline Error/Status Feedback Area → Export Scope Notes.
5. **Data Displayed**: 8 CSV export cards (`materials`, `demands`, `matching`, `allocations`, `comparison`, `impact`, `economic`, `exchanges`).
6. **Actions**: Download CSV (via async `fetch` + Blob download with inline `<Notice error>` handling), Print Workspace (`window.print()`).
7. **Visualizations/Tables**: 4-column card grid.
8. **Interactions**: Loading spinner on active download card; inline error notice if `allocations`/`comparison`/`economic` has no saved run (404).
9. **APIs Preserved**: `GET /api/v1/reports/{kind}`.
10. **Issues to Fix**: Replace raw `<a href="/api/v1/reports/...">` links with error-aware `downloadCsv()` helper so 404/401/403 responses never dump raw JSON into the browser tab.

---

### Route 17: `/app/notifications` — Notifications (`Notifications`)
1. **New Title**: `Notifications & Activity Alerts`
2. **Purpose**: View and acknowledge in-app notifications generated by exchange requests, evidence uploads, and status transitions.
3. **Intro Description**: `"Real-time in-app updates for your organisation's exchanges and technical review queue."`
4. **Section Hierarchy**: Page Header (`Unread count` badge) → Filter Tabs (`All` / `Unread`) → Notifications List / Table.
5. **Data Displayed**: Exchange update message, timestamp, read/unread indicator.
6. **Actions**: `Mark read` per item, navigate to `/app/exchanges`. *(Note: `"Mark all as read"` would require either sequential client calls to `/notifications/{id}/read` or a future batch backend endpoint.)*
7. **Visualizations/Tables**: Clean notification list / `DataTable`.
8. **Interactions**: Clicking a notification marks read (optional) and opens Exchanges; synced with top-bar Notification Bell popover.
9. **APIs Preserved**: `GET /api/v1/notifications`, `POST /api/v1/notifications/{id}/read`.
10. **Issues to Fix**: Add unread count badge in top-bar bell & `OPERATIONS` dropdown; pass `?exchange_id=` or state to `/app/exchanges` (optional UI enhancement) to jump directly to the relevant exchange modal.

---

### Route 18: `/app/settings` — Settings (`UserSettings`)
1. **New Title**: `Account & Workspace Preferences`
2. **Purpose**: Inspect authenticated account identity and manage persisted language preference.
3. **Intro Description**: `"View your active account role, organisation binding, and saved interface language."`
4. **Section Hierarchy**: Page Header → Account Identity Card (`Email`, `Role`, `Organisation #ID`) → Language Preference Selector (`EN` / `தமிழ்`) → Reviewer & Security Disclosures.
5. **Data Displayed**: `d.user.email`, `d.user.role`, `d.user.organisation_id`, `d.language`.
6. **Actions**: Change Language (`PUT /api/v1/settings?language=...`), Sign Out.
7. **Visualizations/Tables**: Structured key-value summary panel.
8. **Interactions**: Changing language here and in the header stays 100% synchronized via shared `Context` and `PUT /api/v1/settings`.
9. **APIs Preserved**: `GET /api/v1/settings`, `PUT /api/v1/settings?language=...`.
10. **Issues to Fix**: Load initial `language` from `GET /api/v1/settings` inside `App` on login/mount so DB preference overrides stale/empty `localStorage` and updates `document.documentElement.lang`.

---

### Route 19: `/app/admin` — Administration (`Admin`)
1. **New Title**: `Workspace Administration`
2. **Purpose**: Manage user account activation states and inspect the platform audit trail (`admin` role only).
3. **Intro Description**: `"Control participant access and audit create, update, archive, and exchange transition events."`
4. **Section Hierarchy**: Page Header → Two-Tab or Stacked Layout (`Users & Access` | `Audit Trail (Last 100 Events)`) → Searchable Tables.
5. **Data Displayed**: User email, role, organisation `#ID`, explicit `Active`/`Inactive` status badge, audit timestamp, user `#ID`, action, entity + `#ID`.
6. **Actions**: `Activate` / `Deactivate` user (`POST /api/v1/admin/users/{id}/active?active=...`) with confirmation dialog on deactivation.
7. **Visualizations/Tables**: Users `DataTable` + Audit `DataTable` with client search filter.
8. **Interactions**: Disable `Deactivate` on the currently logged-in admin (`r.id === user.id`) with tooltip `"Cannot deactivate current account"`.
9. **APIs Preserved**: `GET /api/v1/admin`, `POST /api/v1/admin/users/{id}/active?active=...`.
10. **Issues to Fix**: Add route guard in `main.tsx` so non-admins hitting `/app/admin` see an explicit access-denied card or redirect to `/app`; add explicit `Active`/`Inactive` `Badge` column; prevent self-deactivation click.

---

### Route 20: `/app/help` — Help & Methodology (`Help`)
1. **New Title**: `Methodology, Boundaries & Project Guide`
2. **Purpose**: Document the 5-stage engineering pipeline, mathematical LP objective modes, prototype limits, and OpenAPI access.
3. **Intro Description**: `"Transparent documentation of SymbioNet AI’s screening gates, optimization math, synthetic data limits, and Team Resolute handover references."`
4. **Section Hierarchy**: Page Header (`OpenAPI Explorer ↗` `/docs`) → 2×2 Editorial Grid (*How the Platform Works*, *Optimization Objectives*, *Prototype Boundaries & Limitations*, *Team Resolute & Pilot Readiness*).
5. **Data Displayed**: Static methodology text, objective definitions (`Balanced`, `Recovery`, `Cost`, `Emissions`), Team Resolute / RE:MAKE metadata.
6. **Actions**: Open `/docs` in new tab.
7. **Visualizations/Tables**: Numbered step list + structured methodology cards.
8. **Interactions**: External link to `/docs`; printable via `@media print`.
9. **APIs Preserved**: None (`/docs` backend OpenAPI UI).
10. **Issues to Fix**: Replace cramped text sizing with readable editorial spacing and translate core section headings via `t(...)`.

---

## 7. Reusable Component & File Architecture

### 7.1 Target `frontend/src/` Organization (Incremental Refactor)
Preserve existing filenames and exports so imports remain clean and tests never break:

- `frontend/src/styles/tokens.css` & `frontend/src/styles.css` — Formatted, modular CSS with `--sn-*` tokens replacing the current 8-line minified file.
- `frontend/src/api.ts` — Add `downloadCsv(path, filename)` (error-aware blob download) alongside `api()`, `post()`, `num()`, `money()`, `resourcePayload()`.
- `frontend/src/context.tsx` — Extend `Context` with `setLang`, `unreadCount`, and initial `/settings` sync.
- `frontend/src/components/ui.tsx` — Retain and polish:
  - `Logo`, `Title`, `Metric` (add optional `tooltip` / `trend` slot), `Badge`, `Notice`, `Loading` (plus `SkeletonBlock` / `TableSkeleton`), `QueryView`, `Table` (add optional `emptyMessage` / `onRowClick`), `Pagination`, `SearchInput`, `FilterBar`, `JsonDetails`, `Modal`, `ConfirmDialog` (new reusable confirmation wrapper over `<dialog>`), `TooltipInfo`, `ChartCard` (consistent wrapper for Recharts/ReactFlow/Leaflet).
- `frontend/src/components/NavShell.tsx` — Extracted horizontal top bar, 5 categorized dropdowns, Command Palette (`⌘K`), Notification Centre popover, User Profile menu, Breadcrumbs strip, and Mobile Navigation Drawer.
- `frontend/src/components/ResourceFormFields.tsx` — Split `ResourceForm` cleanly into per-kind sub-sections (`OrganisationFields`, `FacilityFields`, `MaterialFields`, `DemandFields`, `HubFields`) with shared Zod schemas.
- `frontend/src/pages/*` — Clean every page file to import **only** the modules it actually uses (eliminating the copied 17-line import boilerplate across 11 files).

---

## 8. Interaction & UX Specifications

- **Navigation Dropdowns**: Click to toggle; `Escape` or outside click closes; `ArrowDown`/`ArrowUp` moves focus through menu links; route change closes all menus automatically.
- **Global Search (`⌘K` / `Ctrl+K`)**: Opens centered `<dialog>` palette; searches 20 workspace routes instantaneously + queries `resources/{materials,demands,organisations,facilities,hubs}?q=` on `>= 2` chars; `Enter` navigates, `Escape` closes.
- **KPI Explanations**: Small `(i)` info trigger on Metric cards shows methodology definition on hover/focus/click without cluttering card text.
- **Chart Tooltips**: Custom styled Recharts tooltip (`#211D32` border, `#FCFBF9` surface, tabular numbers + `t` / `₹` units).
- **Table Row Actions**: Permission-gated (`Edit`, `Archive`, `Transition`) — hide or disable with descriptive `title` / tooltip when the user's role or org does not own the record.
- **Opportunity Inspection**: Works identically from Dashboard, Smart Matching, and Optimizer Selected Allocations (`planning_only` disables exchange creation with explicit explanation).
- **Graph Node Selection**: Clicking a node or edge opens a structured side/modal inspector showing typed fields before raw JSON; filtered node/edge counts update live.
- **Map Interactions**: Clicking a route row in `Logistics` highlights that polyline in Burnt Copper (`#C16B3C`, weight 3) and fits bounds / opens popup; facility markers support keyboard-navigable table/list parity.
- **Form Submission & Validation**: Inline Zod field errors beneath invalid inputs + server `detail` error banner; submit buttons show busy state and prevent double submit.
- **Confirmation Dialogs**: Mandatory before `Archive record`, `Deactivate user`, `Cancel exchange`, and `Reject exchange`.
- **Loading & Error States**: Standardized `QueryView` using structured `TableSkeleton` / `CardSkeleton` during initial fetch and accessible `role="alert"` `<Notice error>` with retry button on failure.
- **Mobile Navigation**: Hamburger opens full-height drawer (`max-width: 900px`) with backdrop click and `Escape` dismissal, zero horizontal overflow at `390×844`.

---

## 9. Functionality Preservation & Bug Remediation Checklist

### 9.1 Preservation Checklist (Mandatory)
- [ ] `POST /api/v1/auth/login`, `/register`, `/logout`, and `GET /auth/me` cookie sessions (`HttpOnly`, `SameSite=Strict`) remain untouched.
- [ ] All 20 `/app/*` routes retain exact URL paths and role-based access rules (`admin` visibility, owner-only edits).
- [ ] Zero changes to `backend/`, `symbionet.db`, Alembic migrations, OR-Tools GLOP, NetworkX graph builder, TF-IDF/regex extractor, or matching screening gates.
- [ ] Material Intelligence PDF upload (`<= 5 MB / 50 pages`) and `/app/materials` CSV import remain intact.
- [ ] Demand `null` preservation for `max_cost` / `max_distance` and `resourcePayload()` unit contract (`tonnes` / `kg`) remain 100% compatible with `frontend/src/api.test.ts`.
- [ ] Forecast-to-optimizer URL query handoff (`?forecast_category=...&forecast_month=...`) and `planning_only` lock remain intact.
- [ ] Full Exchange lifecycle (`requested` → `completed` / `cancelled` / `rejected`) and PDF evidence linking remain intact.
- [ ] English / Tamil switcher (`i18n.ts` + `PUT /api/v1/settings`) preserved and extended.
- [ ] `frontend/src/api.test.ts` (6 tests) and `frontend/e2e/platform.spec.ts` (4 workflows) remain valid and passing.

### 9.2 Prioritized Bug Remediation List
- **P0.1**: Fix `Recommendation` `NaN` initial quantity when `r.max_input === 0` (`matching.tsx`).
- **P0.2**: Fix `Exchanges` transition gating (`counterparty_accepted` supplier check, `rejected` expert/admin check) and disable evidence upload on closed exchanges (`exchanges.tsx`).
- **P0.3**: Clear `sessionStorage.materialDraft` on modal cancel/close and prevent draft bleeding into `Edit` mode (`resources.tsx`).
- **P0.4**: Sync `App` language state from `GET /api/v1/settings` on boot and set `document.documentElement.lang` (`main.tsx`).
- **P0.5**: Replace raw `<a href="/api/v1/reports/...">` downloads with error-handling blob fetch (`help.tsx`, `insights.tsx`, `optimizer.tsx`).
- **P1.1**: Gate `Edit`, `Archive`, `Import CSV`, and self-`Deactivate` UI controls by role/ownership (`resources.tsx`, `help.tsx`).
- **P1.2**: Add `/app/admin` route guard for non-admins (`main.tsx`).
- **P1.3**: Auto-open material registration modal when arriving from `Intelligence` with a draft, and replace `window.alert()` on CSV import with inline `<Notice>` (`resources.tsx`).
- **P1.4**: Fetch `limit=200` for facility/org/supply/demand dropdowns and add `"Clear selection"` + searchable picker in `Optimizer` (`resources.tsx`, `optimizer.tsx`).
- **P1.5**: Fix `Logistics` `<Notice>` to read dynamic `d.assumptions` (`insights.tsx`), `Auth` Zod `organisation` `min(2)` (`auth.tsx`), and add mobile drawer backdrop + `Escape` close (`main.tsx`).
- **P2.1**: Remove duplicated 17-line imports across all 11 `.tsx` files, un-minify `styles.css` with `--sn-*` tokens, replace `nav a:nth-child(8)`, and raise sub-`11px` font sizes.

---

## 10. Dependency-Aware Implementation Roadmap

| Stage | Scope & Deliverables | Dependencies | Primary Risks & Mitigation |
|---|---|---|---|
| **Stage 1** *(Current)* | Complete Source Audit & Transformation Blueprint (`docs/SYMBIONET_FRONTEND_TRANSFORMATION_BLUEPRINT.md`). | None | Scope creep into backend features → *Mitigated by marking backend-dependent items as future enhancements.* |
| **Stage 2** | Design System & Component Foundation: `--sn-*` tokens, clean `styles.css`, `ui.tsx` primitives (`ConfirmDialog`, `Skeleton`, `Pagination`, `SearchInput`), `api.ts` `downloadCsv()`, clean unused imports across `.tsx` files. | Stage 1 approval | Breaking E2E CSS/role selectors → *Preserve accessible labels, `data-testid` / semantic roles, and `.badge`/`.metric` semantics.* |
| **Stage 3** | Application Shell & Horizontal Navigation: Midnight Ink top bar, 5 categorized dropdowns, Global Search (`⌘K`), Notification Centre popover, User Profile menu, Breadcrumbs, Mobile drawer, `/settings` language sync, `/app/admin` guard. | Stage 2 | Playwright tests clicking sidebar links (`getByRole('link', {name:...})`) → *Ensure dropdowns or accessible links preserve exact route link labels when opened, or update E2E selectors deliberately.* |
| **Stage 4** | Public Entry & Auth Flow: Upgrade `Auth` page to Option A (or Option B if E2E update approved) with Midnight Ink / Warm Porcelain split editorial layout & fixed Zod validation. | Stage 2–3 | Breaking Playwright `login()` at `/` → *Option A keeps Email/Password/Sign in directly at `/`.* |
| **Stage 5** | Executive Dashboard (`/app`): Implement Sections A–F using `/dashboard`, `/graph`, `/logistics`, `/notifications`; fix Dashboard `OpportunityTable` modal inspection. | Stage 2–3 | Slow initial load if extra queries block render → *Render core `/dashboard` immediately; load auxiliary `/graph` & `/logistics` independently.* |
| **Stage 6** | Core Intelligence & Optimization Pages: Redesign `Intelligence`, `Matching`, `Optimizer`, `Graph`, `Logistics`, `Forecasts`, `Impact`, `Exchanges` + fix all P0/P1 bugs on these hackathon-critical pages. | Stage 2–3 | Regression in `platform.spec.ts` jury workflow or `api.test.ts` null preservation → *Run Vitest + Playwright after each page group.* |
| **Stage 7** | Remaining Workspace Pages: Polish `Resources` (5 routes), `Verification`, `Reports`, `Notifications`, `Settings`, `Admin`, `Help`; expand Tamil `i18n.ts` coverage. | Stage 2–3, 6 | `ResourceForm` regression on `null` handling → *Keep `resourcePayload()` intact and run `vitest` continuously.* |
| **Stage 8** | Responsive Refinement, Accessibility & Interaction Polish: Audit `390×844`, `768×1024`, `1440×900`, keyboard nav, focus traps, `@media print`, contrast ratios. | Stage 3–7 | Horizontal scroll overflow in wide tables/charts → *Enforce `min-width: 0` on grid panels and `.table-wrap` scroll.* |
| **Stage 9** | Regression Testing & Hackathon Demo Readiness: Run `npm run test --prefix frontend`, `npm run build --prefix frontend`, `npm run test:e2e --prefix frontend`, `pytest backend/tests`, and rehearse `docs/DEMO_SCRIPT.md`. | Stage 8 | Stale demo DB state from Playwright runs → *Reset cleanly using `scripts/reset_demo.py --confirm-local-demo-reset` with backup.* |

---

## 11. Testing & Verification Strategy

1. **Unit Tests (`npm run test --prefix frontend`)**: Retain all 6 existing tests in `frontend/src/api.test.ts` and add tests for `downloadCsv` error handling, `Quantity` clamping (`max_input === 0`), and `ResourceForm` Zod validation helpers.
2. **TypeScript & Production Build (`npm run build --prefix frontend`)**: Verify zero `tsc -b` errors across cleaned imports and modularized components; confirm Vite manual vendor chunks (`charts`, `graph`, `map`, `forms`) build cleanly.
3. **End-to-End Playwright Workflows (`npm run test:e2e --prefix frontend`)**: Execute all 4 existing scenarios against `http://127.0.0.1:8000` (built SPA) and extend assertions for horizontal dropdown navigation, `⌘K` search, and fixed Exchange role gating.
4. **Backend Regression Guard (`.venv/bin/python -m pytest backend/tests -q`)**: Confirm all 61 backend tests continue passing untouched.

---

## 12. Explicitly Deferred / Future Backend-Dependent Enhancements

The following capabilities **cannot** be implemented purely in the frontend without backend/schema changes and are therefore out of scope for Stages 2–9 unless separately requested:
- Unified server-side full-text search endpoint (`GET /api/v1/search`) and server-side filtering/sorting for `matching` and `logistics` routes.
- Batch `"Mark all notifications as read"` endpoint (`POST /api/v1/notifications/read-all`).
- User-uploaded monthly historical CSV datasets for forecasting (noted as next backend milestone in `PROJECT_STATE.md`).
- Multi-organisation user memberships, email/push notifications, scanned PDF OCR, and live road-routing APIs.
