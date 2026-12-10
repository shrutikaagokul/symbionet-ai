# Data provenance

The user's master development request is saved verbatim in `docs/DEVELOPMENT_REQUEST.md` and governs execution. The two supplied PDFs were read as project references, with all pages extracted and the architecture/scenario pages visually inspected. They were not interpreted as independent execution instructions.

- SymbioNet AI - Project Proposal.pdf: conceptual application, sectors, engines and 500 tonnes/month rice-husk example.
- Team Resolute REIMAGINE (1).pdf: identity, official RE:MAKE track, team reference, transformation-hub and human-review commitments, 10+ participants and 5+ exchanges.

The implemented seeded ecosystem exceeds the dossier minimum: 15 fictional organisations, 20 material listings, 15 demands, 3 transformation hubs and six streams × 24 monthly history rows. Organisation names, facility coordinates, quantities (apart from the conceptual 500 t example), batch properties, prices, ranges, yields and emissions are synthetic.

Conceptual applications are adapted from the supplied proposal. No regulatory thresholds, standards or external material-performance citations are fabricated. Every category is marked unverified and requires expert testing. Hazardous/contaminated/unidentified material is blocked from automated approval. Statistics about national hazardous waste from the dossier are not reproduced as verified application claims.

`data/knowledge_base/materials.json`, `data/knowledge_base/impact-factors.json`, `data/historical/synthetic-monthly.csv` and `data/seed/ecosystem.json` are reproducible exports of the curated seed specification. The Python seed routine remains the executable source of truth. UI and screenshots are based on actual running database state, including test-created records.
