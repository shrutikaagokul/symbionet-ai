# MASTER DEVELOPMENT INSTRUCTION — SYMBIONET AI

## 1. YOUR ROLE AND EXECUTION OBJECTIVE

Act as an autonomous senior full-stack software engineer, AI/ML engineer, optimization researcher, database architect, UI/UX designer, QA engineer, DevOps engineer and technical documentation specialist.

Your responsibility is to design, implement, integrate, test and prepare the complete working application described below.

Do not merely generate a development plan, suggest code snippets, produce wireframes or explain how the application could be built. Actually create the project files, implement the functionality, install dependencies where permitted, execute the application, test it and resolve errors using the available development environment.

The expected outcome is a competition-ready, end-to-end functional industrial symbiosis intelligence platform.

## 2. PROJECT IDENTITY

Project Name: SymbioNet AI

Subtitle: The Intelligent Industrial Symbiosis Network

Tagline: Connecting Industries. Circulating Resources. Creating a Waste-Free Future.

Team: Resolute

Institution: Rajalakshmi Engineering College, Chennai

Competition: RE:IMAGINE 2026 — HED 8.0, PGT Global Network

Track: RE:MAKE

Problem Statement: HED8-MAK-04 — Waste as a Resource

Team Reference: HED8-REIM-937622

Progress Report Deadline: December 12, 2026, 6:00 PM IST

Final Development Deadline: December 24, 2026

The attached project proposal and official Round 1 dossier are the primary project references. Preserve all commitments from both documents. Where track naming differs, use RE:MAKE as stated in the official Round 1 dossier.

## 3. AUTONOMOUS EXECUTION AND RESOURCE EFFICIENCY

This project must be implemented with minimal unnecessary AI usage, repeated context consumption and redundant iterations.

Follow these rules throughout development:

- Inspect the existing workspace before creating or modifying files.
- Preserve working existing code.
- Establish architecture and interfaces before implementing dependent modules.
- Create a persistent PROJECT_STATE.md containing implementation status, architecture decisions, pending tasks, blockers and exact next actions.
- Create REQUIREMENTS_MATRIX.md mapping every requirement in this prompt to implementation files and tests.
- Update these documents at meaningful milestones.
- Do not repeatedly reproduce the entire codebase in chat.
- Do not provide long explanations while implementation remains pending.
- Reuse existing components, utilities, schemas and services.
- Avoid unnecessary frameworks, duplicate dependencies and excessive abstraction.
- Do not repeatedly rewrite working files for cosmetic reasons.
- Proceed autonomously through implementation phases without requesting approval for routine decisions.
- Ask for clarification only when a genuinely essential decision or unavailable credential blocks progress.
- Prefer free, open-source, locally executable technologies.
- Do not purchase services or create paid infrastructure.
- Do not expose credentials or hardcode secrets.
- Do not falsely claim successful execution, deployment, testing or validation.
- Do not fabricate screenshots, commit histories, benchmarks, industrial partnerships or environmental outcomes.
- When a tool, dependency or external service is unavailable, implement a clearly documented functional fallback where possible.
- If the execution limit is approaching, preserve a runnable checkpoint and update PROJECT_STATE.md with precise continuation instructions.
- Prioritize completing the core working system before optional polish.
- Continue implementing until all feasible acceptance criteria are satisfied.

## 4. PROBLEM STATEMENT

Industrial production operates through fragmented and predominantly linear supply chains.

Waste-generating industries frequently discard byproducts that could potentially serve as secondary raw materials for other manufacturers.

Examples include agricultural residues, rice husk, sugarcane bagasse, coconut shells, steel slag, fly ash, concrete rubble and demolition waste.

The principal challenges are:

1. Information asymmetry between industries.
2. Lack of structured industrial waste inventories.
3. Difficulty identifying technical material compatibility.
4. Inefficient manual buyer-supplier matching.
5. High transportation, storage and processing costs.
6. Lack of coordinated network-wide resource allocation.
7. Inadequate supply and demand forecasting.
8. Limited environmental impact visibility.
9. Insufficient trust, quality verification and regulatory awareness.

SymbioNet AI must address these challenges through an integrated intelligent decision-support system.

This is not merely an e-commerce platform or waste listing marketplace.

## 5. CORE PRODUCT OBJECTIVE

Build a platform that enables industries to:

- Register organisations and industrial facilities.
- Register available industrial waste and byproducts.
- Register material requirements.
- Extract structured material properties from unstructured descriptions and technical documents.
- Identify technically plausible secondary material applications.
- Screen and rank compatible industrial exchanges.
- Coordinate multiple competing supply and demand requirements simultaneously.
- Identify transformation pathways for materials that lack direct matches.
- Estimate logistics feasibility, processing costs and transportation emissions.
- Forecast future material availability and demand.
- Estimate economic and environmental benefits.
- Visualize the interconnected industrial resource network.
- Request human expert validation.
- Coordinate, track and document approved exchanges.

Every recommendation must remain subject to appropriate material testing, engineering review and applicable regulatory requirements.

The prototype must not represent algorithmic screening as industrial safety certification.

## 6. TECHNOLOGY STACK

Use a modular monorepo with the following preferred technologies.

Frontend:
- React with TypeScript.
- Vite.
- Tailwind CSS.
- React Router.
- TanStack Query for API state.
- React Hook Form and Zod for forms.
- Recharts for analytics.
- React Flow or Cytoscape.js for industrial network visualization.
- Leaflet for geospatial visualization.
- Lucide icons.
- Accessible reusable UI components.

Backend:
- Python 3.11 or a compatible supported version.
- FastAPI.
- Pydantic.
- SQLAlchemy.
- Alembic.
- PostgreSQL as the primary database.
- SQLite as a documented local demonstration fallback where practical.

AI and NLP:
- Scikit-learn.
- Sentence Transformers.
- Deterministic material classification and extraction rules.
- TF-IDF similarity as an offline fallback.
- PyMuPDF or pypdf for text-based PDF extraction.

Optimization:
- Google OR-Tools.
- NetworkX.
- Linear programming or mixed-integer programming where justified.
- SciPy optimization as an optional documented fallback.

Infrastructure:
- Docker and Docker Compose.
- Environment-variable configuration.
- Git-compatible repository.
- Pytest for backend testing.
- Vitest for frontend tests.
- Playwright for critical end-to-end workflows where supported.

Avoid requiring paid LLM APIs. The core application must remain functional without commercial AI credentials.

Pin compatible dependency versions. Select alternatives only where necessary for the execution environment and document all substitutions.

## 7. APPLICATION ARCHITECTURE

Implement the following logical flow:

Industrial Data Registration
→ Material Intelligence and NLP
→ Structured Material Profiles
→ Technical Compatibility Screening
→ Candidate Exchange Generation
→ Logistics and Cost Estimation
→ Industrial Knowledge Graph
→ Multi-Industry Optimization
→ Expert Validation
→ Exchange Management
→ Environmental and Economic Impact Monitoring
→ Continuous Feedback

Predictive analytics should use historical supply and demand data to support future planning scenarios.

Use a modular monolithic backend rather than unnecessarily complex microservices.

Suggested repository structure:

symbionet-ai/
  frontend/
    src/
      components/
      layouts/
      pages/
      features/
      hooks/
      services/
      types/
      utils/
      i18n/
      assets/
  backend/
    app/
      api/
      core/
      models/
      schemas/
      repositories/
      services/
      engines/
        material_intelligence/
        compatibility/
        optimization/
        forecasting/
        logistics/
        impact/
        knowledge_graph/
      main.py
    migrations/
    tests/
  data/
    seed/
    knowledge_base/
    historical/
  docs/
  scripts/
  evidence/
  docker-compose.yml
  .env.example
  README.md
  PROJECT_STATE.md
  REQUIREMENTS_MATRIX.md

Adjust this structure if required without compromising separation of concerns.

## 8. USER ROLES AND AUTHENTICATION

Implement role-based authentication and authorization.

Support:

1. Waste Generator
2. Resource Consumer
3. Waste Processor / Transformation Hub Operator
4. Industry Expert / Reviewer
5. Platform Administrator

An organisation may perform multiple industrial roles.

Waste generators can manage material listings, inspect recommendations and respond to exchange requests.

Consumers can register demand, discover compatible materials and initiate exchange requests.

Processors can register processing capabilities, capacities, transformation pathways and associated costs.

Experts can review material evidence, request clarification and approve or reject proposed exchanges within the demonstration workflow.

Administrators can manage users, organisations, reference data, system settings and audit information.

Implement:

- Registration and login.
- Secure password hashing.
- Session or token-based authentication.
- Protected frontend routes.
- Backend-enforced role permissions.
- Organisation-level data ownership.
- Logout.
- Demo accounts for each role.
- Clear indication when operating in a simulated demo environment.

Never rely solely on frontend authorization.

Demo expert accounts must be identified as simulated reviewers, not real accredited experts.

## 9. INDUSTRY AND FACILITY REGISTRATION

Collect and persist:

- Organisation name.
- Industrial sector.
- Industry type.
- Organisation roles.
- Facility name.
- Location and address.
- City, state and country.
- Latitude and longitude.
- Production capacity where relevant.
- Operating status.
- Material generation capabilities.
- Material consumption capabilities.
- Processing capabilities.
- Contact information.
- Verification status.

Support create, view, edit, archive, search, filter and pagination.

Use synthetic organisations for the seeded demonstration.

Do not imply real companies are participating unless verified evidence exists.

## 10. MATERIAL REGISTRATION AND INVENTORY

Implement a complete waste material registration workflow.

Required fields:

- Material name.
- Material category.
- Source industry and facility.
- Material description.
- Available quantity.
- Quantity unit.
- Availability period.
- Generation frequency.
- Location.
- Material price or disposal cost.
- Physical form.
- Moisture content where applicable.
- Chemical composition where applicable.
- Quality characteristics.
- Contamination information.
- Processing status.
- Storage requirements.
- Relevant restrictions.
- Supporting technical reports.
- Availability start and end dates.
- Verification status.

Use tonnes as the normalized allocation unit and explicitly convert supported units.

Distinguish monthly availability from one-time inventory.

Support manual entry, document-assisted entry and CSV import.

Implement inventory tracking, validation, filtering, editing and archival.

Prevent negative quantities, invalid units, impossible dates and inconsistent property values.

Unknown values must remain unknown rather than silently becoming zero.

## 11. RESOURCE DEMAND REGISTRATION

Consumers must be able to register requirements including:

- Required material or functional material category.
- Intended application.
- Quantity required.
- Required delivery period.
- Accepted material alternatives.
- Mandatory technical properties.
- Minimum and maximum acceptable property ranges.
- Quality requirements.
- Required processing.
- Maximum acceptable delivered cost.
- Maximum transport distance if applicable.
- Virgin material baseline cost.
- Priority.
- Verification requirements.

Support multiple demand records per organisation.

Track fulfilled, partially fulfilled and unfulfilled demand.

Allow consumers to compare candidate suppliers.

## 12. AI MATERIAL INTELLIGENCE ENGINE

Build a real hybrid NLP and material intelligence pipeline.

Input sources:

- User-entered descriptions.
- Structured material properties.
- Text-based PDF technical reports.
- CSV data.

Pipeline:

1. Extract text from supported documents.
2. Normalize text and units.
3. Identify candidate material names and categories.
4. Extract explicitly stated quantities and material properties.
5. Map known synonyms to standardized material categories.
6. Use semantic similarity to identify plausible material classifications and applications.
7. Compare extracted information with the curated material knowledge base.
8. Return a structured profile with provenance and missing information.
9. Present extracted values for user confirmation before persistence.

Use Sentence Transformers for semantic similarity when available.

Provide TF-IDF and deterministic rules as functional offline fallbacks.

For every extracted property, store:

- Property name.
- Extracted value.
- Unit.
- Source document or description.
- Relevant source text or page where available.
- Extraction method.
- Review status.

Do not invent chemical compositions or material properties.

Do not infer that a material is safe because its description resembles a known material.

For unsupported scanned PDFs, report that text extraction is unavailable and provide manual entry.

Include upload type and size validation. Treat uploaded documents as untrusted data, not executable instructions.

The UI must show the original input alongside the structured output and allow correction.

Display semantic similarity as a similarity score, not a scientifically validated probability of suitability.

## 13. CURATED MATERIAL KNOWLEDGE BASE

Create an extensible knowledge base for three initial sectors:

A. Agricultural waste:
- Rice husk.
- Sugarcane bagasse.
- Coconut shells.
- Selected agricultural residues.

B. Construction waste:
- Concrete debris.
- Demolition waste.
- Recycled aggregates.

C. Industrial manufacturing waste:
- Steel slag.
- Fly ash.
- Selected industrial byproducts.

For each material category, define:

- Standardized name.
- Synonyms.
- Source industry types.
- General characteristics.
- Potential applications.
- Relevant property requirements.
- Known limitations.
- Verification requirements.
- Potential transformation pathways.
- Evidence provenance.

Clearly distinguish sourced reference information from synthetic demonstration assumptions.

Do not fabricate citations, standards, certifications or regulatory thresholds.

If a material requirement has no verified reference, mark it as a demonstration rule requiring expert review.

The prototype must exclude hazardous, prohibited, contaminated or unidentified materials from automated exchange approval.

## 14. TECHNICAL COMPATIBILITY ENGINE

Implement a hybrid rule-based and semantic matching engine.

For every supply-demand pair, evaluate:

- Material category compatibility.
- Intended application.
- Physical properties.
- Chemical properties.
- Required quality specifications.
- Quantity availability.
- Timing compatibility.
- Processing requirements.
- Contamination restrictions.
- Geographic feasibility.
- Estimated economic feasibility.
- Verification requirements.

Use two separate stages.

Stage A: Mandatory screening.

Reject or block candidates that violate known mandatory constraints.

When essential data is missing, classify the candidate as requiring review rather than treating it as a confirmed match.

Semantic similarity must never override mandatory technical or regulatory constraints.

Stage B: Ranking.

For candidates that pass preliminary screening, compute a configurable weighted score from relevant normalized factors.

Suggested initial demonstration weights:

- Material and application relevance: 25%.
- Technical property alignment: 35%.
- Quantity and availability alignment: 15%.
- Processing feasibility: 10%.
- Economic and geographic feasibility: 15%.

Weights are configurable demonstration assumptions, not validated scientific coefficients.

Renormalize appropriately when optional factors are missing. Do not silently ignore missing mandatory information.

Return:

- Compatibility score.
- Screening status.
- Material relevance explanation.
- Passed checks.
- Failed checks.
- Unknown or missing properties.
- Required processing.
- Required verification.
- Estimated cost.
- Estimated distance.
- Quantity that could be allocated.

Display explainable recommendations with a detailed score breakdown.

Distinguish:

- Eligible for simulated optimization.
- Requires additional information.
- Requires expert review.
- Requires processing.
- Incompatible.

No recommendation should be labelled industrially certified.

## 15. TRANSFORMATION HUB ENGINE

Implement transformation hubs as actual entities within the industrial network, not decorative dashboard cards.

Each hub must have:

- Facility location.
- Accepted input material categories.
- Supported output material categories.
- Processing capability.
- Maximum input capacity.
- Output yield.
- Processing cost.
- Estimated processing emissions.
- Availability.
- Required validation.

Support direct and one-hub indirect exchange pathways.

Example conceptual pathway:

Waste Generator → Transformation Hub → Resource Consumer

When no direct match exists, identify potentially compatible transformation pathways from the curated knowledge base.

Track input and output quantities separately.

For an input quantity q and a yield y, the maximum output is q × y.

Do not allow processing pathways to create material mass without a documented conversion model.

Account for processing residues and losses.

Treat transformation capabilities and yields in the seed dataset as simulated assumptions.

Do not generate unsafe physical processing instructions. The system recommends potential facility-level pathways for expert evaluation.

## 16. MULTI-INDUSTRY SYMBIOSIS OPTIMIZER — SIGNATURE FEATURE

This is the central innovation and must be implemented as a real mathematical optimization engine.

Do not substitute a simple sorting algorithm, independent pairwise matching or randomly generated recommendations.

Use Google OR-Tools to solve a constrained network-wide resource allocation problem.

Represent:

- Waste generators and supply quantities.
- Resource consumers and demand quantities.
- Compatible candidate exchange edges.
- Transformation hubs and processing capacities.
- Transportation and processing costs.
- Material yield and substitution ratios.
- Estimated environmental benefits.
- Availability periods.

Decision variables:

- Quantity allocated through each eligible direct exchange.
- Input quantity assigned to each eligible transformation pathway.
- Output quantity delivered from each transformation pathway.

Core constraints:

1. Total outgoing allocations cannot exceed available supply.
2. Total delivered quantities cannot exceed registered demand.
3. Incompatible exchanges must receive zero allocation.
4. Hub input quantities cannot exceed processing capacity.
5. Hub output must respect processing yield.
6. Quantities must be non-negative.
7. Availability and demand periods must be compatible.
8. User-specified budget and transport restrictions must be respected.
9. Already reserved or completed quantities must not be allocated again.
10. Material quantities and units must remain consistent.
11. Unresolved mandatory safety or compliance requirements must prevent operational approval.

Allow preliminary simulated optimization of explicitly designated demonstration data, while clearly retaining expert review requirements.

Provide objective modes:

- Balanced optimization.
- Maximum resource recovery.
- Minimum net economic cost.
- Maximum estimated net emissions benefit.

Prevent the minimum-cost objective from producing a trivial zero-allocation solution by using an explicit minimum fulfillment target, unmet-demand penalty or lexicographic objective.

For balanced optimization, use normalized and documented objective coefficients so that rupees, tonnes and CO2e are not combined arbitrarily.

Provide user-adjustable objective weights.

Return:

- Solver status.
- Objective mode.
- Objective value.
- Runtime.
- Selected exchanges.
- Allocated quantities.
- Unallocated supply.
- Unfulfilled demand.
- Hub utilization.
- Estimated costs.
- Estimated environmental benefits.
- Binding constraints where available.
- Reasons for excluded candidates.
- Assumptions and warnings.

Handle infeasible and empty optimization problems gracefully.

Do not claim global optimality unless supported by the solver status.

Implement scenario comparison between:

A. Independent greedy matching baseline.

B. Network-wide optimized allocation.

Use the same supply, demand, candidate edges, constraints and objective definitions for fair comparison.

Show actual calculated differences rather than hardcoded improvement percentages.

Create a deterministic demonstration scenario where independent greedy matching makes a locally attractive allocation that reduces overall network performance.

Include automated tests proving that the optimizer respects supply, demand and hub constraints and performs at least as well as the feasible baseline under the same objective when an optimal solution is obtained.

Persist optimization runs and their input assumptions.

Provide a readable explanation of how the selected allocation was determined.

## 17. INDUSTRIAL KNOWLEDGE GRAPH

Build a dynamic typed graph using NetworkX or an equivalent graph implementation.

Node types:

- Organisation.
- Facility.
- Material.
- Demand.
- Transformation hub.
- Application.

Relationship types:

- GENERATES.
- REQUIRES.
- CAN_PROCESS.
- CAN_TRANSFORM_TO.
- POTENTIALLY_COMPATIBLE_WITH.
- ALLOCATED_TO.
- EXCHANGED_WITH.

Construct the graph from actual database records and computed recommendations.

Implement an interactive visualization with:

- Distinct node types.
- Color-coded relationships.
- Directional edges.
- Quantity labels.
- Compatibility information.
- Selected optimization paths.
- Direct and indirect exchange pathways.
- Zoom and pan.
- Search.
- Filters by sector, material and status.
- Node and edge detail panels.
- Highlighting selected industrial resource flows.
- Reset and fit-to-view controls.
- Graph legend.

Provide graph metrics such as node count, edge count, connected components and potential exchange count.

Do not describe a conventional graph visualization as graph neural network intelligence.

Use actual graph algorithms for relationship discovery and network analysis.

## 18. LOGISTICS INTELLIGENCE

Implement logistics estimation using facility coordinates.

Support:

- Distance estimation.
- Transport cost estimation.
- Transport emissions estimation.
- Delivery feasibility.
- Transport mode assumptions.
- Direct and hub-mediated route comparisons.
- Maximum transport distance constraints.

Use Haversine distance as a deterministic offline baseline.

Clearly label straight-line distances.

If using an estimated road-distance multiplier, make it configurable and identify it as an approximation.

Optionally integrate a configurable routing provider such as OSRM when available.

Never label straight-line distance as verified road distance.

Calculate:

Transport cost = allocated tonnes × distance in km × cost per tonne-km, plus any configured fixed charges.

Transport emissions = allocated tonnes × distance in km × emission factor per tonne-km.

Use configurable assumptions and show their units and provenance.

For transformation pathways, calculate each transport leg using the quantity carried on that leg.

Use Leaflet to visualize facilities and selected exchange connections.

If map tiles or routing APIs are unavailable, preserve a useful offline coordinate-based visualization and distance table.

Do not fabricate route geometry or live delivery times.

## 19. PREDICTIVE SUPPLY AND DEMAND INTELLIGENCE

Implement actual forecasting using historical material availability and demand.

Seed at least 12–24 months of clearly labelled synthetic monthly historical data.

Provide:

- Historical trends.
- Supply forecasts.
- Demand forecasts.
- Configurable forecast horizon.
- Expected shortages.
- Potential surpluses.
- Forecast confidence limitations.
- Model performance metrics.

Use suitable lightweight models such as:

- Seasonal naive baseline.
- Moving-average baseline.
- Linear regression with time and seasonal features.
- A scikit-learn regression model where supported by data.

Use chronological train/test splitting.

Avoid future data leakage.

Evaluate with MAE and another appropriate metric such as RMSE.

Use the simpler baseline if the more complex model performs worse.

Do not fabricate prediction accuracy.

If data is insufficient, show an insufficient-data state.

Do not present synthetic-data forecasting performance as evidence of real-world predictive accuracy.

Allow users to inspect forecast methodology and data source.

Forecast-based optimization must be explicitly labelled as a planning scenario.

## 20. ENVIRONMENTAL AND ECONOMIC IMPACT ENGINE

Implement transparent exchange-specific and network-level impact calculations.

Track:

- Waste potentially diverted from disposal.
- Waste actually diverted within completed simulated exchanges.
- Virgin material potentially substituted.
- Secondary material utilization.
- Unallocated waste.
- Estimated avoided disposal emissions.
- Estimated avoided virgin production emissions.
- Transportation emissions.
- Processing emissions.
- Net estimated emissions benefit.
- Procurement savings.
- Disposal cost savings.
- Revenue from recovered materials.
- Processing and logistics expenses.
- Overall estimated economic benefit.

Use defined counterfactual baselines.

Example calculation:

Virgin material substituted = delivered secondary material quantity × applicable substitution ratio.

Estimated net emissions avoided = baseline emissions avoided − incremental transport emissions − incremental processing emissions − other relevant incremental emissions.

Avoid double-counting disposal and virgin production benefits.

Calculate economic benefits from clearly defined generator, consumer and network perspectives.

Internal payments between network participants must not be double-counted as network-wide economic gains.

Distinguish actual transaction prices from assumed baseline prices.

For every environmental factor, store:

- Value.
- Unit.
- Source or assumption identifier.
- Geography where applicable.
- Applicable material or process.
- Baseline definition.
- Review status.

If credible factors are unavailable, use clearly labelled illustrative factors for the simulated demonstration only.

Do not invent official emission factors.

Display negative benefits when a proposed exchange is economically or environmentally unfavorable.

Show projected and completed simulated impact separately.

Do not present estimates as verified carbon credits, regulatory reporting or independently audited outcomes.

Provide downloadable impact summaries and methodology details.

## 21. EXCHANGE MANAGEMENT AND HUMAN VALIDATION

Implement a complete exchange lifecycle:

Draft recommendation
→ Exchange request
→ Counterparty review
→ Technical review
→ Approved within demonstration workflow
→ Quantity reserved
→ In progress
→ Completed or cancelled

Allow:

- Exchange initiation from matching and optimization results.
- Review of material details and quantities.
- Counterparty acceptance or rejection.
- Expert review.
- Requests for additional information.
- Reviewer comments.
- Supporting document uploads.
- Status history.
- Quantity reservation.
- Cancellation.
- Completion recording.

Require appropriate review before moving to the approved state.

Use database transactions for quantity reservations.

Prevent duplicate reservations and over-allocation.

Release reserved quantities when an exchange is cancelled.

Record audit timestamps and responsible users.

The expert interface must show material properties, missing evidence, technical constraints, proposed use and relevant warnings.

A simulated expert approval must not be represented as real engineering certification.

No real payments, shipments or legally binding contracts are required for the prototype.

## 22. REGULATORY AWARENESS

Include a regulatory and quality verification module.

Provide:

- Material-specific verification checklists.
- Supporting document requirements.
- Review status.
- Regulatory applicability notes.
- Transport restriction notes.
- Links to authoritative references when verified.
- Clear indication of unknown or unverified requirements.

Do not fabricate statutory requirements, legal interpretations or compliance certifications.

The platform is a decision-support prototype, not a regulatory approval authority.

Restrict unsupported or hazardous materials from automated operational approval.

## 23. FRONTEND PAGES AND NAVIGATION

Implement a coherent application with the following pages:

Public:
1. Landing page.
2. About SymbioNet AI.
3. Login.
4. Registration.
5. Interactive demo entry.

Authenticated:
6. Overview dashboard.
7. Organisation and facility profiles.
8. Material inventory.
9. Register material.
10. Material intelligence workspace.
11. Material detail page.
12. Resource demand management.
13. Register demand.
14. Smart matching workspace.
15. Recommendation detail.
16. Multi-industry optimizer.
17. Scenario comparison.
18. Industrial knowledge graph.
19. Transformation hubs.
20. Hub details and capacity management.
21. Logistics intelligence.
22. Predictive analytics.
23. Environmental impact.
24. Economic impact.
25. Exchange management.
26. Exchange detail and status timeline.
27. Expert review workspace.
28. Regulatory verification.
29. Reports and exports.
30. User settings.
31. Administrator workspace.
32. Methodology and help centre.

Consolidate related pages into tabs where appropriate to reduce unnecessary development duplication.

Every visible navigation item must lead to a functional page.

Every action button must perform its intended action or be explicitly disabled with a reason.

Avoid placeholder pages and non-functional controls.

## 24. DASHBOARD REQUIREMENTS

Create a role-aware dashboard with live database-backed metrics.

Include:

- Registered industrial participants.
- Available material quantity.
- Registered demand.
- Candidate matches.
- Optimized allocation.
- Projected waste diversion.
- Estimated net CO2e benefit.
- Estimated economic benefit.
- Pending expert reviews.
- Active exchanges.
- Material distribution by sector.
- Supply versus demand chart.
- Recent activity.
- Top resource exchange opportunities.
- Compact industrial network preview.

Metrics must reflect actual application state and update when records change.

Clearly distinguish projected, completed and simulated values.

Do not hardcode dashboard statistics.

## 25. OPTIMIZER WORKSPACE UI

Make this the most impressive functional page.

Provide:

- Scenario name and description.
- Supply and demand selection.
- Objective mode selection.
- Adjustable objective weights.
- Constraint controls.
- Run optimization button.
- Loading and solver status.
- Allocation summary.
- Selected exchange table.
- Unfulfilled demand table.
- Unallocated material table.
- Cost and impact breakdown.
- Direct versus transformation pathway indicators.
- Baseline versus optimized comparison.
- Interactive network visualization.
- Scenario save and export.
- Explanation of allocation decisions.

Allow the jury to modify an input, rerun optimization and observe genuinely recalculated results.

## 26. DESIGN SYSTEM

Build a premium, polished enterprise SaaS platform with a strong industrial sustainability identity.

Color palette:

- Deep forest green: #123D2C
- Emerald: #27856B
- Off-white canvas: #F5F7F3
- Dark ink: #172B26
- Muted amber: #C69B58
- Neutral grays for borders and secondary information.

Typography:

- Use Inter, Manrope or a similar clean sans-serif font.
- Strong but restrained typographic hierarchy.
- Readable numbers and tables.

Layout:

- Collapsible sidebar.
- Top navigation bar.
- Breadcrumbs where useful.
- Consistent content widths.
- Responsive desktop, tablet and mobile layouts.
- Clear visual hierarchy.
- Generous but efficient spacing.
- Accessible forms and tables.

Visual language:

- Industrial resource flow diagrams.
- Clean analytical charts.
- Consistent line icons.
- Subtle borders and restrained shadows.
- Purposeful status indicators.
- Meaningful empty states.
- Subtle transitions.

Avoid:

- Excessive gradients.
- Excessive glassmorphism.
- Random decorative illustrations.
- Emoji-heavy interfaces.
- Oversized generic hero sections.
- Inconsistent cards.
- Hardcoded marketing statistics.
- Excessive animation.
- Generic AI-generated landing-page aesthetics.

Create an original simple logo representing interconnected circular resource flows using SVG.

Do not copy another company's branding.

## 27. ACCESSIBILITY AND MULTILINGUAL SUPPORT

Implement:

- Keyboard-accessible navigation.
- Visible focus indicators.
- Accessible form labels.
- Screen-reader-friendly controls.
- Sufficient color contrast.
- Responsive text.
- Non-color-only status indicators.
- Clear validation messages.
- Accessible modal dialogs.
- Reduced-motion support where relevant.

Implement a lightweight internationalization system.

Provide English and Tamil for essential navigation, onboarding and core exchange workflows.

Use an extensible translation structure.

If any specialized content remains untranslated, identify the limitation in documentation rather than claiming complete multilingual support.

## 28. DATABASE DESIGN

Create normalized models and migrations for:

- Users.
- Organisations.
- Organisation memberships.
- Facilities.
- Material categories.
- Material profiles.
- Material listings.
- Material properties.
- Material documents.
- Resource demands.
- Demand property requirements.
- Material knowledge base.
- Compatibility rules.
- Match evaluations.
- Transformation hubs.
- Processing capabilities.
- Historical supply records.
- Historical demand records.
- Forecast runs.
- Logistics estimates.
- Impact factors.
- Optimization scenarios.
- Optimization runs.
- Resource allocations.
- Exchange requests.
- Expert reviews.
- Quantity reservations.
- Exchange status history.
- Notifications.
- Audit logs.

Use foreign keys, indexes, timestamps and appropriate uniqueness constraints.

Use fixed-precision decimal values for monetary quantities where practical.

Define explicit quantity units.

Preserve historical optimization assumptions.

Implement safe archival rather than deleting records required for auditability.

Generate an entity-relationship diagram.

## 29. BACKEND API

Implement versioned REST APIs under /api/v1.

Include endpoint groups for:

- Authentication.
- Users.
- Organisations.
- Facilities.
- Materials.
- Material documents.
- Material intelligence.
- Demands.
- Matching.
- Transformation hubs.
- Knowledge graph.
- Logistics.
- Optimization.
- Forecasting.
- Impact.
- Exchanges.
- Expert reviews.
- Reports.
- Notifications.
- Administration.

Include health and readiness endpoints.

Use consistent request and response schemas.

Implement:

- Input validation.
- Pagination.
- Search.
- Filtering.
- Appropriate HTTP status codes.
- Structured error responses.
- Authorization.
- Database transaction management.
- OpenAPI documentation.

Connect the frontend to the actual backend APIs.

Do not implement separate disconnected mock datasets in frontend components.

## 30. DEMONSTRATION DATASET

Create a realistic but explicitly synthetic industrial ecosystem, preferably representing a Tamil Nadu industrial cluster.

Use fictional organisation names.

Include at least:

- 15 simulated industrial organisations.
- 3 industrial sectors.
- 20 material listings.
- 15 resource demand records.
- 3 transformation hubs.
- 12–24 months of historical data for selected material streams.
- 5 or more feasible simulated exchange allocations.
- Direct and indirect exchange pathways.
- Competing demand for limited supply.
- Incompatible material examples.
- Missing-property examples.
- Economically unfavorable exchange examples.
- Transport-constrained examples.
- Expert review examples.

Include the original proposal's scenario of a rice mill generating 500 tonnes of rice husk per month.

Include steel slag, fly ash, construction debris, bagasse and other proposed materials.

Ensure seeded quantities, periods, costs and constraints are internally consistent.

Include a controlled optimization benchmark with a known expected solution.

Create an idempotent seed script.

Provide a safe demonstration reset command.

Clearly label all synthetic industrial data throughout the application.

## 31. REPORTS AND EXPORTS

Implement functional exports for:

- Material inventory.
- Resource demands.
- Matching recommendations.
- Optimization allocation plans.
- Scenario comparisons.
- Environmental impact.
- Economic impact.
- Exchange history.

Support CSV and printable PDF or browser-print reports as appropriate.

Every report should include:

- Generation date.
- Scenario or organisation identifier.
- Relevant quantities and units.
- Data provenance.
- Assumptions.
- Verification status.
- Simulation disclaimer where applicable.

Exports must use current calculated data.

## 32. SECURITY AND RELIABILITY

Implement reasonable prototype-level security:

- Secure password hashing.
- Authentication and authorization.
- Organisation-level access controls.
- Environment-based secrets.
- Restricted CORS configuration.
- Input validation.
- Safe database queries.
- File upload restrictions.
- Safe filename handling.
- Request size limits.
- Prevention of path traversal.
- Protection against common injection vulnerabilities.
- No sensitive information in logs.
- Dependency version management.

Prevent untrusted uploaded text from controlling application execution.

Handle network failures, unavailable dependencies and invalid requests gracefully.

Use meaningful frontend loading, error and empty states.

Do not claim production-grade security without appropriate independent review.

## 33. TESTING REQUIREMENTS

Write and execute tests for:

Authentication:
- Valid and invalid login.
- Unauthorized access.
- Role permissions.
- Cross-organisation data isolation.

Materials:
- Valid registration.
- Invalid quantity rejection.
- Unit conversion.
- Missing properties.
- Document extraction.
- CSV import.

Matching:
- Compatible candidates.
- Incompatible candidates.
- Mandatory constraint failure.
- Missing mandatory properties.
- Explainable score calculation.

Optimization:
- Supply limits.
- Demand limits.
- Hub capacity.
- Transformation yield.
- Non-negative allocations.
- Incompatible edge exclusion.
- Reserved quantity exclusion.
- Infeasible scenarios.
- Empty scenarios.
- Deterministic known-solution benchmark.
- Fair greedy baseline comparison.

Forecasting:
- Chronological data splitting.
- Insufficient data handling.
- Actual metric calculation.

Impact:
- Unit consistency.
- Baseline calculations.
- Negative benefit handling.
- Prevention of double-counting.

Exchange workflow:
- Valid transitions.
- Invalid transitions.
- Approval requirements.
- Reservation consistency.
- Cancellation and quantity release.

Frontend:
- Form validation.
- Navigation.
- API integration.
- Responsive behavior.
- Critical interaction flows.

End-to-end:
- Login.
- Register material.
- Register demand.
- Generate recommendations.
- Run optimizer.
- Inspect graph.
- Request exchange.
- Complete simulated expert review.
- Export results.

Report actual test results, failures and untested areas.

Do not fabricate passing tests.

## 34. PERFORMANCE

Use lightweight models and efficient queries suitable for a hackathon prototype.

Implement:

- Pagination for large lists.
- Lazy loading where beneficial.
- Cached semantic embeddings.
- Reuse of computed results where inputs are unchanged.
- Indexed database queries.
- Configurable solver time limits.
- Reasonable API timeouts.
- Efficient chart rendering.

Avoid downloading large AI models repeatedly.

Allow offline operation using the documented fallback pipeline.

## 35. DEPLOYMENT

Prepare the application for local execution and optional public demonstration deployment.

Provide:

- Dockerfiles.
- Docker Compose configuration.
- PostgreSQL configuration.
- .env.example.
- Database migration commands.
- Seed commands.
- Frontend build commands.
- Backend startup commands.
- Health checks.
- Clear setup instructions.

Ensure a new developer can run the project without guessing undocumented configuration.

Prefer a single documented startup command where practical.

If deployment credentials or hosting access are unavailable, complete deployment configuration and document the remaining steps.

Do not invent a live URL.

Do not require paid hosting.

## 36. DEVELOPMENT EXECUTION PHASES

Execute in the following order.

PHASE A — RUNNABLE FOUNDATION

- Initialize repository.
- Establish architecture.
- Create frontend and backend.
- Configure database.
- Implement migrations.
- Implement seed data.
- Establish authentication.
- Implement industry, material and demand registration.
- Build initial dashboard.
- Verify frontend-backend integration.

PHASE B — CORE INTELLIGENCE

- Material knowledge base.
- NLP material profiling.
- Compatibility screening.
- Ranked recommendations.
- Logistics estimation.
- Initial impact calculations.

PHASE C — SIGNATURE INNOVATION

- Multi-industry mathematical optimizer.
- Greedy baseline.
- Scenario comparison.
- Transformation hub allocation.
- Industrial knowledge graph.
- Optimizer workspace.
- End-to-end demonstration scenario.

PHASE D — COMPLETE PLATFORM

- Predictive analytics.
- Expert validation.
- Exchange lifecycle.
- Regulatory awareness.
- Role-specific dashboards.
- Reporting.
- Multilingual support.

PHASE E — QUALITY AND DELIVERY

- Automated tests.
- End-to-end verification.
- Accessibility.
- Responsive layouts.
- Error handling.
- UI refinement.
- Performance improvements.
- Deployment configuration.
- Documentation.
- Actual evidence capture.

Complete Phases A–C as early as possible to establish the strongest progress-report evidence.

Do not spend the initial development window polishing a landing page while the core optimizer remains unimplemented.

## 37. PROGRESS REPORT EVIDENCE

The team must submit a factual progress report by December 12, 2026.

Maintain docs/PROGRESS_REPORT.md with the following sections:

1. Project Overview.
2. Work Completed.
3. Current Development Status.
4. Technology and Implementation.
5. Challenges and Blockers.
6. Next Steps.
7. Project Links and Evidence.

Generate content from actual implementation status.

Include:

- Completed modules.
- Partially completed modules.
- Pending modules.
- Current technology stack.
- Actual test results.
- Known blockers.
- Remaining milestones.
- Repository URL only if available.
- Deployment URL only if available.
- Documentation paths.
- Demo video status.
- Screenshot paths.

Capture actual application screenshots if browser tools are available.

Prioritize screenshots of:

- Dashboard.
- Material registration.
- AI material profiling.
- Compatibility recommendations.
- Optimizer results.
- Network graph.
- Baseline comparison.

If screenshots cannot be captured, document the exact pages and steps for the team to capture them manually.

Never generate mock screenshots and present them as implemented software.

Do not backdate progress or fabricate historical work.

Prepare a print-ready report or PDF generation workflow using factual current information.

## 38. FINAL DOCUMENTATION

Create:

- README.md.
- ARCHITECTURE.md.
- DATABASE_SCHEMA.md.
- API_GUIDE.md.
- MATERIAL_INTELLIGENCE.md.
- MATCHING_METHODOLOGY.md.
- OPTIMIZATION_METHODOLOGY.md.
- FORECASTING_METHODOLOGY.md.
- IMPACT_METHODOLOGY.md.
- DATA_PROVENANCE.md.
- SECURITY_AND_LIMITATIONS.md.
- DEPLOYMENT.md.
- TEST_REPORT.md.
- DEMO_SCRIPT.md.
- PROGRESS_REPORT.md.
- PROJECT_STATE.md.
- REQUIREMENTS_MATRIX.md.

Include Mermaid architecture, data flow and entity-relationship diagrams where appropriate.

Explain the optimization objective, constraints, assumptions and baseline comparison in understandable terms.

Document every fallback, synthetic dataset, unverified factor and unavailable integration.

Ensure the team can understand, maintain and explain the implementation without depending entirely on AI-generated explanations.

## 39. FINAL JURY DEMONSTRATION

Create a coherent 5–7 minute demonstration workflow.

Suggested sequence:

1. Introduce the fragmented industrial waste problem.
2. Open the industrial ecosystem dashboard.
3. Register a waste material or upload a sample technical document.
4. Show structured AI material extraction.
5. Register or inspect a resource demand.
6. Generate explainable compatibility recommendations.
7. Show competing supply and demand relationships.
8. Run the multi-industry optimizer.
9. Compare greedy matching with network-wide allocation.
10. Demonstrate a transformation hub pathway.
11. Inspect the interactive industrial knowledge graph.
12. Show logistics and impact calculations.
13. Demonstrate expert validation.
14. Show forecast-based planning.
15. Conclude with scalability, limitations and expected impact.

The signature demonstration must prove that changing inputs changes calculated allocations.

Prepare a backup demonstration using seeded data and locally executable functionality without external API dependencies.

Create a jury FAQ covering:

- Why this is not just a marketplace.
- Why AI is necessary.
- Why optimization is necessary.
- How technical compatibility is screened.
- How the optimization algorithm works.
- Why graph modelling is useful.
- How transformation hubs are represented.
- How environmental impact is calculated.
- How the system handles missing industrial data.
- How unsafe or incompatible recommendations are prevented.
- How the platform could scale.
- What is simulated versus validated.
- What further industrial pilot testing is required.

## 40. DEFINITION OF DONE

The project is considered ready for competition demonstration only when:

- The application starts successfully.
- Frontend and backend are integrated.
- Database persistence works.
- Authentication and role permissions work.
- Industry registration works.
- Material registration works.
- Resource demand registration works.
- NLP material profiling produces actual structured results.
- Compatibility screening evaluates actual properties.
- Recommendations include explanations.
- The mathematical optimizer executes.
- Allocations respect defined constraints.
- Baseline comparison uses calculated results.
- Transformation pathways are represented and optimized.
- The graph reflects actual network data.
- Logistics estimates are calculated.
- Environmental and economic estimates are calculated.
- Forecasting uses actual historical input data.
- Expert review workflow functions.
- Exchange management functions.
- Reports export actual data.
- The dataset contains at least 10 simulated participants across 3 sectors.
- The demonstration includes at least 5 feasible simulated exchange allocations.
- Major workflows have been tested.
- Critical bugs are resolved or explicitly documented.
- Setup instructions are complete.
- Synthetic data and assumptions are clearly disclosed.
- All unimplemented requirements are transparently identified.

Do not declare completion solely because pages exist.

## 41. FINAL EXECUTION COMMAND

Begin implementation immediately.

First inspect the workspace and available development tools.

Create the persistent project state and requirements matrix, establish the architecture and then implement the application in dependency-aware order.

Do not stop after presenting a plan.

Do not ask for approval after every phase.

Do not substitute decorative mockups for functioning software.

Make reasonable, documented engineering decisions independently.

Prioritize actual working functionality, particularly the multi-industry optimizer, compatibility engine, transformation hubs and industrial knowledge graph.

Run the project and tests wherever the environment permits.

Fix discovered issues before proceeding.

At the end, provide a concise handover containing:

1. Implemented features.
2. Actual test results.
3. Application startup instructions.
4. Demo credentials.
5. Deployment status.
6. Evidence and documentation locations.
7. Remaining blockers or limitations.
8. Exact next actions if anything remains incomplete.

Build SymbioNet AI as a credible, technically rigorous, visually polished industrial symbiosis decision-support platform suitable for the RE:IMAGINE 2026 final round.

START DEVELOPMENT NOW.