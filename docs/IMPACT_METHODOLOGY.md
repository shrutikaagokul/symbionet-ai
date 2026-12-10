# Impact and unit economics

All factors below are illustrative (ILLUSTRATIVE-DEMO-001), unreviewed and specific to the synthetic cluster. They are not statutory, official, lifecycle-verified or carbon-credit factors.

| Factor | Value | Unit |
|---|---:|---|
| Avoided disposal emissions | 20 | kg CO2e / diverted tonne |
| Avoided virgin production | 150 | kg CO2e / substituted tonne |
| Transport | 0.09 | kg CO2e / tonne-km |
| Transport cost | 4 | INR / tonne-km |
| Hub emissions | 25 seeded | kg CO2e / input tonne |

For path input q, yield y and substitution ratio r:

- Secondary output and diverted mass = q*y. Residues q*(1-y) remain disposed.
- Virgin substitution = q*y*r.
- Net emissions avoided = q*y*disposal_factor + q*y*r*virgin_factor − transport_emissions − q*hub_factor.
- Consumer savings = avoided virgin purchases − material price − transport − processing.
- Generator benefit = material revenue + avoided disposal costs.
- Network benefit = avoided virgin purchases + avoided disposal costs − transport − processing. Internal material payments cancel; they are not added again.

Leg quantities differ on hub paths: q on the inbound leg and q*y on the outbound leg. Negative net economic/emissions benefits are retained. No measured outcome, offset, avoided harmful material emission or independently audited claim is made.

The dashboard separates completed simulated diversion from projected allocation. Completed impact uses one snapshot per completed exchange, preventing repeated accumulation on status refreshes. Cancellation releases reserved quantities and contributes no completed impact. Saved runs preserve historical assumptions; current estimates must not be combined across overlapping scenarios.
