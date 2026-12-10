# Forecast methodology

Six synthetic streams have 24 monthly supply/demand observations, December 2024 through November 2026. Values are reproducible combinations of trend, seasonality and deterministic perturbations, generated in `backend/app/seed.py`.

A series must contain at least 18 contiguous unique months. The last six are held out chronologically. Candidate models: seasonal naive, trailing three-month average and linear regression on time plus annual sine/cosine features. Each is fitted using training data only. MAE and RMSE are actually computed against the holdout. The model with lowest MAE is selected; it is refitted on the full available history for future projections.

Forecast horizon is 1–24 months. Expected shortages and surpluses are supply-demand differences. Results disclose selected model, all model metrics, train/test split, input history and projected months. Sparse or discontinuous data yields an insufficient-data state.

These metrics measure behavior on constructed history. They are not evidence of real industrial accuracy. No probabilistic confidence interval is claimed; no forecast is treated as reserved or guaranteed inventory. User history upload remains an extension.


## Forecast-based allocation scenarios

Each outlook month links to the optimizer. The selected category's forecast supply and demand become additional aggregate caps on input and output tonnes respectively. Other categories keep their registered constraints. Supply disruption and demand scenario multipliers apply to both registered and forecast limits. Forecast totals never create material listings or increase registered supply.

Only supplies, demands and hubs whose availability intersects the selected month participate. Existing technical screening, yield, budget, reservations and completed quantities still apply. Both the LP and greedy baseline receive identical category caps. A month without registered resources returns an empty plan (or infeasible when a positive minimum is required).

The saved run includes the full history, selected model, holdout metrics, chosen month and caps. Later history changes do not alter it. Forecast allocation dialogs are marked planning-only and direct users to current Smart matching for exchange requests. This is a single-month sensitivity scenario using synthetic ecosystem totals, not a multi-period production or inventory forecast for individual facilities.
