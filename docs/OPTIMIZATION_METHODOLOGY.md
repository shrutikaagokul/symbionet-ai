# Multi-industry optimization

A real continuous linear program is solved with OR-Tools GLOP. This is not pair sorting or a simulated solver response.

For each eligible direct or one-hub edge e, x_e is input tonnes. Direct yield is 1; hub yield y_e is in (0,1]. Delivered output is y_e*x_e; residue is (1-y_e)*x_e. Constraints:

- For each supply s: sum(x_e leaving s) ≤ quantity − reserved − completed.
- For each demand d: sum(y_e*x_e arriving at d) ≤ demand − reserved − completed.
- For each hub h: sum(x_e through h) ≤ capacity − reserved − completed.
- x_e ≥ 0; incompatible/unknown mandatory edges never get a variable.
- Optional total delivered-cost budget and minimum delivery target.
- Forecast scenarios add aggregate input/output caps for the selected category and filter all records to the selected month. LP and greedy share these limits; registered supply is never increased by forecasts.
- Per-demand timing, transport and cost limits are screened before solving.

Recovery maximizes delivered secondary tonnes. Emissions maximizes estimated net kg CO2e benefit, divided by the largest absolute per-input factor for numerical scale. Negative-value allocations may be zero.

Balanced objective: sum x_e × [w_r*y_e + w_c*(network_benefit_per_input/max_abs_benefit) + w_g*(net_emissions_per_input/max_abs_emissions)]. Weights sum to one after normalization. Economic/emissions scales and weights are returned and saved. Coefficients are normalized relative to the candidate set, so cross-scenario objective values require care when the candidate set changes.

Cost uses a two-stage objective: maximize feasible delivery; constrain delivery to that optimum (tolerance 1e-6); minimize total procurement + transport + processing cost. This avoids trivial zero allocation. Failure to meet a user-supplied minimum gives INFEASIBLE, not a fabricated plan.

The greedy baseline gets identical edges, constraints, budget, coefficients and minimum target. It selects edges in descending coefficient then ranking score order. If greedy misses the shared minimum or lexicographic cost delivery target, it is marked infeasible/non-comparable; an objective improvement is not reported. When feasible and the solver is OPTIMAL, tests assert that the mathematical optimum is no worse.

## Controlled benchmark

Supplies S1=S2=10 t; demands D1=D2=10 t. Edges S1→D1 (highest tie-break score), S1→D2 and S2→D1 exist. Greedy assigns S1→D1 and delivers 10 t. Global allocation S1→D2 + S2→D1 delivers 20 t. This known result is tested, not hardcoded into application output.

Every run persists input resource snapshots, constraints, eligible/excluded edges and computed results. Selected allocations are planning recommendations, not reservations. Reservation requires a fresh screen and transactional expert approval. Solver status, runtime and nonzero-dual binding constraints are exposed. No integer truck scheduling, fixed-charge route selection or multi-period inventory carryover is modeled.

Primary implementation reference: [OR-Tools LP example](https://developers.google.com/optimization/lp/lp_example). Concurrent exchange transition guard: [SQLAlchemy version counters](https://docs.sqlalchemy.org/en/20/orm/versioning.html).
