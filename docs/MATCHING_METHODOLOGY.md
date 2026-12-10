# Matching methodology

The engine evaluates every active supply-demand pair and applicable one-hub path. The same screened edges feed both optimization methods.

1. Mandatory checks: supported category and accepted alternatives; known contamination/hazard restrictions; overlapping periods; required property ranges; physical form/quality when specified; processing capability; remaining quantities; verification requirements; transport and delivered-cost limits. Unknown mandatory information blocks eligibility. Hub output properties are explicitly simulated assumptions, never inferred from its input name.
2. Ranking: material relevance 25%, technical alignment 35%, quantity coverage 15%, processing 10%, geographic/economic affordability 15%. These are demonstration weights, not experimentally validated coefficients. Mandatory unknowns are not renormalized away.

Each candidate records passed checks, failed checks, unknown properties, required verification, pathway, estimated cost, distance, max input quantity and score components. Incompatible items remain visible with reasons. Explicit synthetic supply/demand/hub inputs may enter simulated planning; ordinary unverified new records require review. Operational approval remains separate.

Statuses: eligible; requires processing; requires information; requires expert review; incompatible. Semantic classification supports material identity but cannot override mandatory constraints. The initial rank uses explicit category/application data rather than an independently trained industrial suitability model. Weighted scoring is fixed in code; optimizer objective weights are user-adjustable.

Distances are Haversine straight lines. Optional scenario multiplier is labelled an approximation. Direct tonne-km = input × distance. Hub tonne-km = input × first-leg distance + output × second-leg distance. Costs use INR/tonne-km and processing INR/input tonne. Limits apply to the delivered output basis.

## Intended-use screening milestone

`applications.py` defines a curated demonstration allowlist and aliases. Known unsupported material/use combinations are incompatible. Unlisted uses require expert review and remain excluded from both allocation and approval. Biomass energy includes an explicitly illustrative 20% moisture ceiling; demand limits can be stricter but cannot relax it. Hub paths screen the output category/properties. All application rules include DEMO-APPLICATION-001 provenance and are not validated industrial or legal thresholds. Demand forms now expose minimum/maximum moisture, silica and purity; hub forms expose output values.
