# Jury FAQ

**Why isn't this only a marketplace?** The system checks mandatory material constraints, represents transformation capacity/yield and solves competing allocations jointly. Listings alone cannot resolve shared supply bottlenecks.

**Why AI?** Lightweight NLP turns descriptions into structured, traceable candidate profiles. Forecast regression finds trends/seasonality. Neither substitutes for testing; classification similarity is not a suitability probability.

**Why optimization?** Independent attractive pairs can consume scarce supply needed elsewhere. The deterministic two-supplier/two-demand test delivers 20 t jointly versus 10 t greedily.

**How does the algorithm work?** An OR-Tools continuous LP chooses input tonnes on eligible paths, constrained by remaining supply, output demand, hub input capacity, yield and budgets. Objectives and scales are documented and saved.

**How is compatibility screened?** Explicit categories, property ranges, contamination, availability, processing, quality, distance and costs. Missing mandatory evidence prevents eligibility. Ranking never overrides a failed constraint.

**Why a graph?** Typed database-backed relationships connect organisations, facilities, materials, demands, hubs and applications. NetworkX computes connectivity; React Flow makes paths inspectable. It is not described as a graph neural network.

**How are hubs represented?** Each hub is a capacity-limited entity. Input and output are separate via a yield ratio; processing residues and both transport legs enter accounting.

**How is impact calculated?** Defined disposal and virgin-production counterfactuals minus transport/processing. Factors are illustrative, not verified carbon claims. Internal payments cancel in the network economic total.

**What happens when data is missing?** Unknowns remain unknown. The candidate asks for information/review; it is not silently assigned zero moisture or full compatibility.

**How are unsafe recommendations prevented?** Hazardous, contaminated, unidentified or mandatory-failing material cannot be approved through the demonstration screening path. This is preliminary control, not an industrial safety certification.

**What is synthetic?** All seeded companies, properties, ranges, costs, yields, historical observations and impact factors. The 500 t/month rice husk example comes from the supplied project proposal but remains a fictional scenario here.

**How would it scale?** Validate PostgreSQL transactions, add curated sector requirements, index/cache larger candidate graphs, partition planning periods and regions, then introduce reliable industry integrations. The current all-pairs screen is appropriate for a small demo, not a national network.

**What pilot work remains?** Accredited material tests, engineering approval for intended uses, jurisdiction-specific regulatory interpretation, measured logistics/processing costs, validated emissions baselines, expert usability review and operational agreements.

**What hasn't been completed?** See SECURITY_AND_LIMITATIONS.md and REQUIREMENTS_MATRIX.md. PostgreSQL deployment, full technical translations, advanced extraction, notification and multi-membership workflows are not claimed complete.
