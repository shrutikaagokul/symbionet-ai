import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FileDown,
  FlaskConical,
  GitBranch,
  History,
  Info,
  Network,
  Package,
  Play,
  SlidersHorizontal,
  Workflow,
} from 'lucide-react';
import { api, downloadCsv, money, num, post } from '../api';
import { type Row, qc, useApp, useData } from '../context';
import {
  Badge,
  ChartCard,
  JsonDetails,
  Metric,
  Modal,
  Notice,
  SearchInput,
  SkeletonGroup,
  Table,
  Title,
  TooltipInfo,
} from '../components/ui';
import { Graph } from './graph';
import { Recommendation } from './matching';

const OBJECTIVE_MODES: { value: string; label: string; summary: string }[] = [
  {
    value: 'balanced',
    label: 'Balanced circularity',
    summary:
      'Maximizes weighted linear combination of yield recovery, normalized economic benefit, and normalized net CO₂e savings.',
  },
  {
    value: 'recovery',
    label: 'Maximum resource recovery',
    summary:
      'Maximizes total output tonnage delivered across direct and hub pathways (coefficient = yield_ratio).',
  },
  {
    value: 'cost',
    label: 'Minimum cost at maximum delivery',
    summary:
      'Two-stage solve: first maximizes total tonnage delivered, then minimizes total delivered cost at that delivery level.',
  },
  {
    value: 'emissions',
    label: 'Maximum estimated emissions benefit',
    summary:
      'Maximizes normalized net CO₂e emissions benefit (displaced virgin production + avoided disposal minus transport/processing).',
  },
];

interface ComparisonTooltipProps {
  active?: boolean;
  payload?: { name?: string; value?: number; color?: string; unit?: string }[];
  label?: string;
}

function ComparisonTooltip({ active, payload, label }: ComparisonTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="dash-chart-tooltip">
      <strong>{label}</strong>
      {payload.map(entry => (
        <div className="dash-chart-tooltip-row" key={entry.name}>
          <span>
            <i className="dash-chart-swatch" style={{ background: entry.color }} />
            {entry.name}
          </span>
          <b>
            {num(entry.value)}
            {entry.unit ? ` ${entry.unit}` : ''}
          </b>
        </div>
      ))}
    </div>
  );
}

function decodeBindingConstraint(
  raw: string,
  materialMap: Map<number, Row>,
  demandMap: Map<number, Row>,
  hubMap: Map<number, Row>
): { type: string; label: string; raw: string } {
  if (raw.startsWith('supply_')) {
    const id = Number(raw.slice(7));
    const mat = materialMap.get(id);
    return {
      type: 'Supply cap',
      label: mat ? `${mat.name} (#${id}) fully allocated` : `Supply #${id} limit reached`,
      raw,
    };
  }
  if (raw.startsWith('demand_')) {
    const id = Number(raw.slice(7));
    const dem = demandMap.get(id);
    return {
      type: 'Demand cap',
      label: dem ? `${dem.name} (#${id}) fully satisfied` : `Demand #${id} limit reached`,
      raw,
    };
  }
  if (raw.startsWith('hub_')) {
    const id = Number(raw.slice(4));
    const hub = hubMap.get(id);
    return {
      type: 'Hub capacity',
      label: hub ? `${hub.name} (#${id}) capacity saturated` : `Hub #${id} capacity reached`,
      raw,
    };
  }
  const specials: Record<string, { type: string; label: string }> = {
    forecast_supply: {
      type: 'Forecast cap',
      label: 'Forecast supply ceiling constrained category allocations',
    },
    forecast_demand: {
      type: 'Forecast cap',
      label: 'Forecast demand ceiling constrained category deliveries',
    },
    budget: {
      type: 'Budget limit',
      label: 'Total delivered budget ceiling restricted higher-cost pathways',
    },
    minimum_delivery: {
      type: 'Minimum delivery',
      label: 'Configured minimum delivery floor enforced solution feasibility',
    },
    maximum_service_first: {
      type: 'Delivery floor',
      label: 'Stage-1 maximum delivery lock constrained Stage-2 cost minimization',
    },
  };
  return specials[raw] ? { ...specials[raw], raw } : { type: 'Constraint', label: raw, raw };
}

export function Optimizer() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);

  const [forecastCategory, setForecastCategory] = useState(params.get('forecast_category') || '');
  const [forecastMonth, setForecastMonth] = useState(params.get('forecast_month') || '');
  const [mode, setMode] = useState('balanced');
  const [name, setName] = useState('Tamil Nadu · December 2026');
  const [scale, setScale] = useState(1);
  const [budget, setBudget] = useState('');
  const [minDelivery, setMinDelivery] = useState(0);
  const [weights, setWeights] = useState({ recovery: 0.4, economic: 0.3, emissions: 0.3 });
  const [supplyIds, setSupplyIds] = useState<number[]>([]);
  const [demandIds, setDemandIds] = useState<number[]>([]);
  const [supplyQuery, setSupplyQuery] = useState('');
  const [demandQuery, setDemandQuery] = useState('');

  const [result, setResult] = useState<Row | null>(null);
  const [busy, setBusy] = useState(false);
  const [benchmarkBusy, setBenchmarkBusy] = useState(false);
  const [exportError, setExportError] = useState('');
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<Row | null>(null);
  const [benchmark, setBenchmark] = useState<Row | null>(null);

  const [allocSearch, setAllocSearch] = useState('');
  const [allocRouteFilter, setAllocRouteFilter] = useState<'all' | 'direct' | 'via_hub'>('all');
  const [excludedQuery, setExcludedQuery] = useState('');

  const forecastData = useData('/forecast?category=' + (forecastCategory || 'rice_husk') + '&horizon=24');
  const knowledge = useData('/knowledge');
  const supplies = useData('/resources/materials?limit=200');
  const demands = useData('/resources/demands?limit=200');
  const hubs = useData('/resources/hubs?limit=200');
  const facilities = useData('/resources/facilities?limit=200');
  const organisations = useData('/resources/organisations?limit=200');
  const history = useData('/optimization');
  const matchingQ = useData('/matching?limit=2000');
  const { t } = useApp();

  const materialList: Row[] = supplies.data?.items || [];
  const demandList: Row[] = demands.data?.items || [];
  const hubList: Row[] = hubs.data?.items || [];

  const materialMap = useMemo(() => {
    const map = new Map<number, Row>();
    for (const item of materialList) map.set(item.id, item);
    return map;
  }, [materialList]);

  const demandMap = useMemo(() => {
    const map = new Map<number, Row>();
    for (const item of demandList) map.set(item.id, item);
    return map;
  }, [demandList]);

  const hubMap = useMemo(() => {
    const map = new Map<number, Row>();
    for (const item of hubList) map.set(item.id, item);
    return map;
  }, [hubList]);

  const facilityOrgMap = useMemo(() => {
    const orgs = new Map<number, string>();
    for (const o of organisations.data?.items || []) orgs.set(o.id, o.name);
    const facs = new Map<number, { name: string; orgName: string }>();
    for (const f of facilities.data?.items || []) {
      facs.set(f.id, { name: f.name, orgName: orgs.get(f.organisation_id) || '' });
    }
    return facs;
  }, [facilities.data, organisations.data]);

  const networkConstraints = useMemo(() => {
    const availableSupply = materialList.reduce(
      (acc, m) => acc + Math.max(0, (m.quantity || 0) - (m.reserved || 0) - (m.completed || 0)),
      0
    );
    const registeredDemand = demandList.reduce(
      (acc, d) => acc + Math.max(0, (d.quantity || 0) - (d.reserved || 0) - (d.completed || 0)),
      0
    );
    const hubCapacity = hubList.reduce(
      (acc, h) => acc + Math.max(0, (h.capacity || 0) - (h.reserved || 0) - (h.completed || 0)),
      0
    );
    const allEdges: Row[] = matchingQ.data?.items || [];
    const eligibleCount = allEdges.filter(e => e.eligible).length;
    return {
      availableSupply,
      scaledSupply: availableSupply * scale,
      registeredDemand,
      hubCapacity,
      hubCount: hubList.length,
      supplyCount: materialList.length,
      demandCount: demandList.length,
      eligibleCount,
      totalCandidateCount: allEdges.length,
    };
  }, [materialList, demandList, hubList, matchingQ.data, scale]);

  const filteredSupplies = useMemo(() => {
    const q = supplyQuery.trim().toLowerCase();
    if (!q) return materialList;
    return materialList.filter(
      m =>
        (m.name || '').toLowerCase().includes(q) ||
        (m.category || '').toLowerCase().includes(q)
    );
  }, [materialList, supplyQuery]);

  const filteredDemands = useMemo(() => {
    const q = demandQuery.trim().toLowerCase();
    if (!q) return demandList;
    return demandList.filter(
      d =>
        (d.name || '').toLowerCase().includes(q) ||
        (d.category || '').toLowerCase().includes(q)
    );
  }, [demandList, demandQuery]);

  const normalizedWeightShares = useMemo(() => {
    const sum = (weights.recovery || 0) + (weights.economic || 0) + (weights.emissions || 0);
    if (sum <= 0) return { recovery: 33.3, economic: 33.3, emissions: 33.3 };
    return {
      recovery: ((weights.recovery || 0) / sum) * 100,
      economic: ((weights.economic || 0) / sum) * 100,
      emissions: ((weights.emissions || 0) / sum) * 100,
    };
  }, [weights]);

  const activeObjectiveMeta = useMemo(
    () => OBJECTIVE_MODES.find(m => m.value === mode) || OBJECTIVE_MODES[0],
    [mode]
  );

  async function run() {
    setBusy(true);
    setError('');
    setExportError('');
    try {
      const payload = await post('/optimization', {
        name,
        mode,
        forecast_category: forecastCategory || null,
        forecast_month: forecastCategory
          ? forecastMonth || forecastData.data?.future?.[0]?.month
          : null,
        supply_scale: scale,
        weights,
        budget: budget === '' ? null : +budget,
        minimum_delivery: minDelivery,
        supply_ids: supplyIds.length ? supplyIds : null,
        demand_ids: demandIds.length ? demandIds : null,
      });
      setResult(payload);
      await qc.invalidateQueries();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function runBenchmark() {
    setBenchmarkBusy(true);
    setError('');
    try {
      setBenchmark(await api('/benchmark'));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBenchmarkBusy(false);
    }
  }

  async function handleExport(kind: 'comparison' | 'allocations', runId: number) {
    setExportError('');
    try {
      await downloadCsv(`/reports/${kind}?run_id=${runId}`, {
        filename: `symbionet-${kind}-run-${runId}.csv`,
      });
    } catch (e) {
      setExportError((e as Error).message);
    }
  }

  function toggleId(current: number[], setList: (next: number[]) => void, id: number) {
    if (current.includes(id)) setList(current.filter(x => x !== id));
    else setList([...current, id]);
  }

  const comparisonChartData = useMemo(() => {
    if (!result) return [];
    return [
      {
        metric: 'Delivered (t)',
        greedy: Number(result.baseline?.delivered_tonnes || 0),
        optimized: Number(result.optimized?.delivered_tonnes || 0),
        unit: 't',
      },
      {
        metric: 'Input processed (t)',
        greedy: Number(result.baseline?.input_tonnes || 0),
        optimized: Number(result.optimized?.input_tonnes || 0),
        unit: 't',
      },
      {
        metric: 'Net CO₂e (t)',
        greedy: Number((result.baseline?.net_emissions_kg || 0) / 1000),
        optimized: Number((result.optimized?.net_emissions_kg || 0) / 1000),
        unit: 't',
      },
    ];
  }, [result]);

  const filteredAllocations = useMemo(() => {
    const rows: Row[] = result?.optimized?.allocations || [];
    const q = allocSearch.trim().toLowerCase();
    return rows.filter(a => {
      if (allocRouteFilter === 'direct' && a.hub_id) return false;
      if (allocRouteFilter === 'via_hub' && !a.hub_id) return false;
      if (!q) return true;
      const src = facilityOrgMap.get(a.source_facility_id)?.orgName || '';
      const dst = facilityOrgMap.get(a.target_facility_id)?.orgName || '';
      return (
        (a.material || '').toLowerCase().includes(q) ||
        (a.demand || '').toLowerCase().includes(q) ||
        (a.required_processing || '').toLowerCase().includes(q) ||
        src.toLowerCase().includes(q) ||
        dst.toLowerCase().includes(q)
      );
    });
  }, [result, allocSearch, allocRouteFilter, facilityOrgMap]);

  const decodedBindings = useMemo(() => {
    const rawList: string[] = result?.binding_constraints || [];
    return rawList.map(c => decodeBindingConstraint(c, materialMap, demandMap, hubMap));
  }, [result, materialMap, demandMap, hubMap]);

  const filteredExcluded = useMemo(() => {
    const list: Row[] = result?.excluded || [];
    const q = excludedQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      ex =>
        (ex.id || '').toLowerCase().includes(q) ||
        (ex.status || '').toLowerCase().includes(q) ||
        (ex.reasons || []).some((r: string) => r.toLowerCase().includes(q))
    );
  }, [result, excludedQuery]);

  const unfulfilledRows = useMemo(
    () => (result?.optimized?.unfulfilled_demand || []).filter((r: Row) => r.tonnes > 1e-4),
    [result]
  );

  const unallocatedRows = useMemo(
    () => (result?.optimized?.unallocated_supply || []).filter((r: Row) => r.tonnes > 1e-4),
    [result]
  );

  const savedRuns: Row[] = history.data || [];

  return (
    <div className="opt-page">
      {/* A. Optimizer Introduction */}
      <Title
        eyebrow="SIGNATURE INTELLIGENCE · OR-TOOLS GLOP"
        title="Symbiosis Network Optimizer"
        subtitle="Coordinate unavoidable industrial supplies, transformation hub capacities, and competing demand tolerances under mandatory screening and mathematical LP allocation."
        action={
          <div className="opt-header-actions">
            <Link className="secondary" to="/app/matching">
              <GitBranch size={15} aria-hidden="true" />
              Smart matching
            </Link>
            <button
              type="button"
              className="secondary"
              disabled={benchmarkBusy}
              onClick={runBenchmark}
            >
              <FlaskConical size={15} aria-hidden="true" />
              {benchmarkBusy ? 'Running benchmark…' : 'Run known-solution benchmark'}
            </button>
          </div>
        }
      />

      {/* Flagship Solver Introduction Banner */}
      <section className="opt-intro-banner" aria-label="Solver architecture and active run status">
        <div className="opt-intro-main">
          <div className="opt-intro-chips">
            <span className="opt-chip opt-chip-core">OR-Tools GLOP Linear Program</span>
            <span className="opt-chip">{activeObjectiveMeta.label}</span>
            {result && <Badge value={result.status} />}
          </div>
          <h2>Network-wide continuous mass allocation vs. independent greedy matching</h2>
          <p>
            Unlike pairwise greedy matching—which claims shared supplies greedily and can starve downstream demands—the
            LP solver evaluates every eligible direct and hub-mediated pathway jointly against supply bounds, hub
            capacities, demand requirements, budget limits, and forecast caps.
          </p>
        </div>
        <div className="opt-intro-meta">
          <div className="opt-intro-stat">
            <span>Solver runtime status</span>
            <strong>{busy ? 'Solving…' : result ? `${result.status} · ${num(result.runtime_ms)} ms` : 'Ready to solve'}</strong>
          </div>
          <div className="opt-intro-stat">
            <span>Active saved runs</span>
            <strong>{num(savedRuns.length, 0)} scenarios</strong>
          </div>
        </div>
      </section>

      {/* B. Live Network State & Constraints Strip */}
      <section className="opt-constraints-strip" aria-label="Network state and constraints">
        <div className="opt-constraint-card">
          <div className="opt-constraint-top">
            <span>Available supply ({num(scale * 100, 0)}% scale)</span>
            <TooltipInfo
              label="About available supply constraint"
              text="Sum of active unreserved supply quantities scaled by the Supply availability disruption slider."
            />
          </div>
          <strong>{num(networkConstraints.scaledSupply)} t</strong>
          <small>
            Across {num(supplyIds.length || networkConstraints.supplyCount, 0)} of{' '}
            {num(networkConstraints.supplyCount, 0)} supplies (base {num(networkConstraints.availableSupply)} t)
          </small>
        </div>

        <div className="opt-constraint-card">
          <div className="opt-constraint-top">
            <span>Registered demand cap</span>
            <TooltipInfo
              label="About registered demand cap"
              text="Unreserved demand ceiling across participating facilities."
            />
          </div>
          <strong>{num(networkConstraints.registeredDemand)} t</strong>
          <small>
            Across {num(demandIds.length || networkConstraints.demandCount, 0)} of{' '}
            {num(networkConstraints.demandCount, 0)} registered demands
          </small>
        </div>

        <div className="opt-constraint-card">
          <div className="opt-constraint-top">
            <span>Transformation hub capacity</span>
            <TooltipInfo
              label="About transformation hub capacity"
              text="Remaining available monthly input processing tonnage across active regional hubs."
            />
          </div>
          <strong>{num(networkConstraints.hubCapacity)} t</strong>
          <small>{num(networkConstraints.hubCount, 0)} active processing hubs</small>
        </div>

        <div className="opt-constraint-card">
          <div className="opt-constraint-top">
            <span>Screened eligible pathways</span>
            <TooltipInfo
              label="About pre-solver screening gates"
              text="Only candidate edges passing technical properties, contamination, dates, application rules, distance, and budget enter the LP."
            />
          </div>
          <strong>
            {num(networkConstraints.eligibleCount, 0)} / {num(networkConstraints.totalCandidateCount, 0)}
          </strong>
          <small>Technical, distance & budget gates enforced pre-solve</small>
        </div>
      </section>

      {/* Main Two-Column Optimizer Workspace */}
      <div className="optimizer-layout opt-workspace">
        {/* C & D. Configuration Control Rail */}
        <aside className="panel scenario opt-control-rail" aria-label="Optimization scenario configuration">
          <div className="section-head">
            <div>
              <h2>Scenario controls</h2>
              <p className="muted">Configure objective, disruptions & limits</p>
            </div>
            <SlidersHorizontal size={18} aria-hidden="true" />
          </div>

          <div className="opt-config-group">
            <h3>1. Scenario & Objective</h3>
            <label>
              Scenario name
              <input value={name} onChange={e => setName(e.target.value)} />
            </label>

            <label>
              Objective
              <select value={mode} onChange={e => setMode(e.target.value)}>
                {OBJECTIVE_MODES.map(m => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>
            <p className="note opt-mode-note">{activeObjectiveMeta.summary}</p>

            <label>
              Forecast category (optional)
              <select
                aria-label="Forecast category (optional)"
                value={forecastCategory}
                onChange={e => {
                  setForecastCategory(e.target.value);
                  setForecastMonth('');
                }}
              >
                <option value="">Registered inventory only</option>
                {knowledge.data?.materials?.map((m: Row) => (
                  <option key={m.category} value={m.category}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>

            {forecastCategory && (
              <div className="opt-forecast-box">
                <label>
                  Planning month
                  <select
                    aria-label="Planning month"
                    value={forecastMonth || forecastData.data?.future?.[0]?.month || ''}
                    onChange={e => setForecastMonth(e.target.value)}
                  >
                    {forecastData.data?.future?.map((r: Row) => (
                      <option key={r.month} value={r.month}>
                        {r.month}
                      </option>
                    ))}
                  </select>
                </label>
                <p className="note">
                  Forecast totals cap this category. Only registered records overlapping the selected month
                  participate; forecasts do not create inventory.
                </p>
                {forecastData.data?.status === 'insufficient_data' && (
                  <Notice>Insufficient history for this category.</Notice>
                )}
              </div>
            )}
          </div>

          <div className="opt-config-group">
            <h3>2. Disruption & Weights</h3>
            <label>
              Supply availability · {num(scale * 100, 0)}%
              <input
                type="range"
                min=".1"
                max="1"
                step=".05"
                value={scale}
                onChange={e => setScale(+e.target.value)}
              />
            </label>
            <p className="note">
              Simulates supply curtailment ({num(networkConstraints.scaledSupply)} t effective supply). Rerunning
              recalculates LP and greedy plans.
            </p>

            <div className={mode === 'balanced' ? 'opt-weights-box active' : 'opt-weights-box inactive'}>
              <div className="opt-weights-head">
                <span>Multi-factor weights</span>
                <small>{mode === 'balanced' ? 'Active in Balanced mode' : 'Ignored in single-criterion mode'}</small>
              </div>
              <div className="form-grid">
                {Object.entries(weights).map(([k, v]) => (
                  <label key={k}>
                    {k} weight ({num(normalizedWeightShares[k as keyof typeof normalizedWeightShares], 0)}%)
                    <input
                      type="number"
                      min="0"
                      step=".1"
                      value={v}
                      onChange={e => setWeights({ ...weights, [k]: +e.target.value })}
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="opt-config-group">
            <h3>3. Global Constraints</h3>
            <label>
              Total delivered budget (₹, optional)
              <input
                type="number"
                min="0"
                placeholder="No ceiling"
                value={budget}
                onChange={e => setBudget(e.target.value)}
              />
            </label>
            <label>
              Minimum delivery target (t)
              <input
                type="number"
                min="0"
                value={minDelivery}
                onChange={e => setMinDelivery(+e.target.value)}
              />
            </label>
          </div>

          <details className="opt-subset-details">
            <summary>
              Select supplies and demands
              {(supplyIds.length > 0 || demandIds.length > 0) && (
                <Badge value={`${supplyIds.length}S · ${demandIds.length}D`} />
              )}
            </summary>
            <p className="note">Leave empty to include all active records in the cluster.</p>

            <div className="opt-subset-block">
              <div className="opt-subset-head">
                <strong>Supplies ({supplyIds.length || 'All'})</strong>
                {supplyIds.length > 0 && (
                  <button type="button" className="text-button" onClick={() => setSupplyIds([])}>
                    Clear
                  </button>
                )}
              </div>
              <SearchInput
                value={supplyQuery}
                onChange={setSupplyQuery}
                placeholder="Filter supplies…"
                ariaLabel="Filter supply subset"
              />
              <div className="opt-checklist" role="group" aria-label="Select supplies">
                {filteredSupplies.map(r => (
                  <label className="opt-check-item" key={r.id}>
                    <input
                      type="checkbox"
                      checked={supplyIds.includes(r.id)}
                      onChange={() => toggleId(supplyIds, setSupplyIds, r.id)}
                    />
                    <span>
                      {r.name}
                      <small>{num(r.quantity)} t</small>
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="opt-subset-block">
              <div className="opt-subset-head">
                <strong>Demands ({demandIds.length || 'All'})</strong>
                {demandIds.length > 0 && (
                  <button type="button" className="text-button" onClick={() => setDemandIds([])}>
                    Clear
                  </button>
                )}
              </div>
              <SearchInput
                value={demandQuery}
                onChange={setDemandQuery}
                placeholder="Filter demands…"
                ariaLabel="Filter demand subset"
              />
              <div className="opt-checklist" role="group" aria-label="Select demands">
                {filteredDemands.map(r => (
                  <label className="opt-check-item" key={r.id}>
                    <input
                      type="checkbox"
                      checked={demandIds.includes(r.id)}
                      onChange={() => toggleId(demandIds, setDemandIds, r.id)}
                    />
                    <span>
                      {r.name}
                      <small>{num(r.quantity)} t</small>
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </details>

          <button
            className="primary wide"
            onClick={run}
            disabled={busy || (!!forecastCategory && forecastData.data?.status !== 'ok')}
          >
            <Play size={16} aria-hidden="true" />
            {busy ? 'Solving the allocation…' : t('Run optimization')}
          </button>
          <p className="note">
            OR-Tools GLOP · continuous mass allocation · every run persists its exact snapshot.
          </p>

          <details className="opt-history-details">
            <summary>
              <span>
                <History size={14} aria-hidden="true" /> Saved scenarios ({savedRuns.length})
              </span>
            </summary>
            {savedRuns.length ? (
              <div className="opt-history-list">
                {savedRuns.map((r: Row) => (
                  <button
                    type="button"
                    className={
                      result?.run_id === r.id ? 'saved-run active' : 'saved-run'
                    }
                    key={r.id}
                    onClick={() => {
                      setError('');
                      setResult({ ...r.result, run_id: r.id, name: r.name });
                    }}
                  >
                    <span>
                      <strong>{r.name}</strong>
                      <small>
                        #{r.id} · {r.result?.mode || 'balanced'} ·{' '}
                        {num(r.result?.optimized?.delivered_tonnes)} t
                      </small>
                    </span>
                    <Badge value={r.result?.status || 'UNKNOWN'} />
                  </button>
                ))}
              </div>
            ) : (
              <p className="note">No saved optimization scenarios yet.</p>
            )}
          </details>
        </aside>

        {/* E–H. Optimization Results Stage */}
        <div className="opt-results-stage">
          {error && <Notice error>{error}</Notice>}
          {exportError && <Notice error>{exportError}</Notice>}

          {busy && (
            <section className="panel" aria-live="polite" aria-label="Solving network allocation">
              <div className="section-head">
                <h2>Solving continuous GLOP LP & greedy baseline…</h2>
                <span className="live">RUNNING SOLVER</span>
              </div>
              <SkeletonGroup variant="cards" count={4} label="Running optimization solver" />
            </section>
          )}

          {!result && !busy ? (
            <section className="panel optimizer-empty opt-empty-stage">
              <div className="opt-empty-icon">
                <Network size={44} aria-hidden="true" />
              </div>
              <h2>Your coordinated resource allocation starts here.</h2>
              <p>
                Review the live supply, demand, and hub constraints above, configure your scenario in the control
                rail, and execute GLOP linear programming alongside the greedy matching baseline.
              </p>
              <div className="steps">
                <span>01 Screen technical gates</span>
                <span>02 Solve GLOP LP vs. greedy</span>
                <span>03 Inspect bindings & export</span>
              </div>
              {savedRuns.length > 0 && (
                <div className="opt-quick-load">
                  <span>Or resume your latest saved scenario:</span>
                  <button
                    type="button"
                    className="secondary"
                    onClick={() =>
                      setResult({
                        ...savedRuns[0].result,
                        run_id: savedRuns[0].id,
                        name: savedRuns[0].name,
                      })
                    }
                  >
                    Load #{savedRuns[0].id} · {savedRuns[0].name}
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              )}
            </section>
          ) : result ? (
            <div className="opt-results-stack">
              {result.planning && (
                <section className="panel opt-planning-banner">
                  <div className="section-head">
                    <h2>Forecast planning · {result.planning.month}</h2>
                    <Badge value="planning_only" />
                  </div>
                  <Notice>{result.planning.warning}</Notice>
                  <p className="muted">
                    Category: <strong>{result.planning.category.replaceAll('_', ' ')}</strong> · Supply cap{' '}
                    <strong>{num(result.planning.supply_cap)} t</strong> · Demand cap{' '}
                    <strong>{num(result.planning.demand_cap)} t</strong>
                  </p>
                  <details>
                    <summary>Saved forecast inputs and evaluation</summary>
                    <JsonDetails value={result.planning.projection} />
                  </details>
                </section>
              )}

              {/* Result Header Banner */}
              <div className="result-banner opt-result-banner">
                <div className="opt-banner-left">
                  <Badge value={result.status} />
                  <div>
                    <strong>{result.name}</strong>
                    <small className="block">
                      Mode: {result.mode} · Runtime: {num(result.runtime_ms)} ms · Run #{result.run_id}
                    </small>
                  </div>
                </div>
                <div className="opt-banner-actions">
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => handleExport('comparison', result.run_id)}
                  >
                    <FileDown size={15} aria-hidden="true" /> Comparison CSV
                  </button>
                  <button
                    type="button"
                    className="primary"
                    onClick={() => handleExport('allocations', result.run_id)}
                  >
                    <ArrowDownToLine size={15} aria-hidden="true" /> Export plan CSV
                  </button>
                </div>
              </div>

              {/* E. Executive Solver Metrics */}
              <div className="metrics opt-result-kpis">
                <Metric
                  label="Secondary material delivered"
                  value={num(result.optimized.delivered_tonnes)}
                  unit="t"
                  note={`Input processed: ${num(result.optimized.input_tonnes)} t · Residues: ${num(result.optimized.residue_tonnes)} t`}
                />
                <Metric
                  label="Estimated network benefit"
                  value={money(result.optimized.network_benefit)}
                  note="Internal payments excluded"
                />
                <Metric
                  label="Net estimated CO₂e benefit"
                  value={num(result.optimized.net_emissions_kg / 1000)}
                  unit="t"
                  note="Illustrative net avoided emissions"
                />
                <Metric
                  label="Total delivered cost"
                  value={money(result.optimized.cost)}
                  note={`${num(result.optimized.allocations?.length || 0, 0)} active pathways selected`}
                />
              </div>

              {/* F. LP vs Greedy Baseline Comparison */}
              <section className="opt-comparison-grid" aria-label="LP versus greedy baseline comparison">
                <div className="panel">
                  <div className="section-head">
                    <div>
                      <h2>Independent matching vs. network optimization</h2>
                      <p className="muted">
                        Same graph, supply caps, hub limits, budget, and scoring coefficients
                      </p>
                    </div>
                    <a
                      href={'/api/v1/reports/comparison?run_id=' + result.run_id}
                      className="dash-inline-link"
                    >
                      <FileDown size={15} aria-hidden="true" /> CSV
                    </a>
                  </div>

                  <Table
                    rows={[
                      { id: 'Greedy baseline', ...result.baseline },
                      { id: 'Network optimized', ...result.optimized },
                    ]}
                    columns={[
                      { label: 'Allocation method', render: r => <strong>{r.id}</strong> },
                      { label: 'Delivered', render: r => `${num(r.delivered_tonnes)} t` },
                      { label: 'Estimated cost', render: r => money(r.cost) },
                      { label: 'Objective', render: r => num(r.objective, 3) },
                      {
                        label: 'Comparable',
                        render: r =>
                          r.feasible === false ? (
                            <Badge value="Target not met" />
                          ) : (
                            <Badge value="Yes" />
                          ),
                      },
                    ]}
                  />

                  <div className="opt-delta-strip">
                    <div>
                      <span>Delivery difference (LP − Greedy)</span>
                      <strong>
                        {result.delivery_delta >= 0 ? '+' : ''}
                        {num(result.delivery_delta)} t
                      </strong>
                    </div>
                    <div>
                      <span>Objective difference</span>
                      <strong>
                        {result.objective_delta == null
                          ? 'Non-comparable'
                          : `${result.objective_delta >= 0 ? '+' : ''}${num(result.objective_delta, 3)}`}
                      </strong>
                    </div>
                  </div>

                  <Notice>
                    {result.objective_delta == null
                      ? 'The greedy baseline does not meet the same fulfillment target, or no feasible optimized solution exists. Objective comparison is unavailable.'
                      : `Calculated objective difference: ${num(result.objective_delta, 3)}. Delivery difference: ${num(result.delivery_delta)} tonnes.`}
                  </Notice>
                </div>

                <ChartCard
                  title="LP vs. greedy outcome comparison"
                  description="Tonnage delivered, input mass processed, and illustrative net CO₂e savings."
                  empty={!comparisonChartData.length}
                >
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={comparisonChartData} margin={{ top: 10, right: 12, left: 6, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#DCE3EE" />
                      <XAxis dataKey="metric" tick={{ fontSize: 12, fill: '#586075' }} />
                      <YAxis width={48} tick={{ fontSize: 12, fill: '#586075' }} />
                      <Tooltip content={<ComparisonTooltip />} />
                      <Legend wrapperStyle={{ fontSize: 12, paddingTop: 6 }} />
                      <Bar
                        isAnimationActive={false}
                        name="Greedy baseline"
                        dataKey="greedy"
                        fill="#C16B3C"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        isAnimationActive={false}
                        name="Network optimized (LP)"
                        dataKey="optimized"
                        fill="#211D32"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>
              </section>

              {/* G. Selected Allocations */}
              <section className="panel" aria-label="Selected allocations">
                <div className="section-head">
                  <div>
                    <h2>Selected allocations</h2>
                    <p className="muted">
                      Click any pathway to inspect technical tolerances, cost basis, and score breakdown.
                    </p>
                  </div>
                  <div className="opt-alloc-controls">
                    <SearchInput
                      value={allocSearch}
                      onChange={setAllocSearch}
                      placeholder="Filter pathways or facilities…"
                      ariaLabel="Filter selected allocations"
                    />
                    <select
                      aria-label="Route type filter"
                      value={allocRouteFilter}
                      onChange={e => setAllocRouteFilter(e.target.value as 'all' | 'direct' | 'via_hub')}
                    >
                      <option value="all">All routes ({result.optimized.allocations?.length || 0})</option>
                      <option value="direct">Direct</option>
                      <option value="via_hub">Via hub</option>
                    </select>
                    <a
                      href={'/api/v1/reports/allocations?run_id=' + result.run_id}
                      className="secondary opt-export-link"
                    >
                      Export plan <ArrowDownToLine size={15} aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="dash-desktop-table">
                  <Table
                    rows={filteredAllocations}
                    columns={[
                      {
                        label: 'Resource pathway',
                        render: r => {
                          const srcOrg = facilityOrgMap.get(r.source_facility_id)?.orgName;
                          const dstOrg = facilityOrgMap.get(r.target_facility_id)?.orgName;
                          return (
                            <button
                              type="button"
                              className="text-button row-title"
                              onClick={() => setSelected(r)}
                            >
                              {r.material}
                              <small className="block">→ {r.demand}</small>
                              {(srcOrg || dstOrg) && (
                                <small className="block opt-facility-meta">
                                  {srcOrg || `Facility #${r.source_facility_id}`} →{' '}
                                  {dstOrg || `Facility #${r.target_facility_id}`}
                                </small>
                              )}
                            </button>
                          );
                        },
                      },
                      {
                        label: 'Path',
                        render: r => (
                          <div>
                            <Badge value={r.hub_id ? 'via_hub' : 'direct'} />
                            {r.required_processing && (
                              <small className="block opt-facility-meta">{r.required_processing}</small>
                            )}
                          </div>
                        ),
                      },
                      {
                        label: 'Input → Output',
                        render: r => `${num(r.input_quantity)} → ${num(r.output_quantity)} t`,
                      },
                      {
                        label: 'Residues',
                        render: r => `${num(r.residue_quantity)} t`,
                      },
                      {
                        label: 'Cost',
                        render: r => money(r.cost),
                      },
                      {
                        label: 'Inspect',
                        render: r => (
                          <button
                            type="button"
                            className="secondary opt-inspect-btn"
                            onClick={() => setSelected(r)}
                          >
                            Details <ArrowUpRight size={14} aria-hidden="true" />
                          </button>
                        ),
                      },
                    ]}
                  />
                </div>

                {/* Mobile card view */}
                <div className="dash-mobile-cards">
                  {filteredAllocations.map(r => (
                    <article className="dash-opp-card" key={r.id}>
                      <div className="dash-opp-card-head">
                        <div>
                          <strong>{r.material}</strong>
                          <small className="block">→ {r.demand}</small>
                        </div>
                        <Badge value={r.hub_id ? 'via_hub' : 'direct'} />
                      </div>
                      <div className="dash-opp-card-meta">
                        <span>
                          <b>{num(r.input_quantity)} → {num(r.output_quantity)} t</b>
                        </span>
                        <span>Residues {num(r.residue_quantity)} t</span>
                        <span>{money(r.cost)}</span>
                      </div>
                      <button
                        type="button"
                        className="secondary wide"
                        onClick={() => setSelected(r)}
                      >
                        Inspect allocation <ArrowUpRight size={14} aria-hidden="true" />
                      </button>
                    </article>
                  ))}
                </div>
              </section>

              {/* Embedded Compact Knowledge Graph */}
              <section className="panel" aria-label="Optimized resource graph">
                <div className="section-head">
                  <div>
                    <h2>Optimized resource graph</h2>
                    <p className="muted">Allocated pathways highlighted in context of the full network topology.</p>
                  </div>
                  <Link className="secondary" to="/app/graph">
                    <Network size={15} aria-hidden="true" /> Full topology explorer
                  </Link>
                </div>
                <Graph runId={result.run_id} compact />
              </section>

              {/* Resource Utilization & Slack Gaps */}
              <div className="opt-gaps-grid">
                <section className="panel">
                  <div className="section-head">
                    <h2>Unfulfilled demand</h2>
                    <Package size={17} aria-hidden="true" />
                  </div>
                  {unfulfilledRows.length ? (
                    <Table
                      rows={unfulfilledRows}
                      columns={[
                        {
                          label: 'Demand',
                          render: r => {
                            const dem = demandMap.get(r.id);
                            return dem ? (
                              <>
                                <strong>{dem.name}</strong>
                                <small className="block">#{r.id}</small>
                              </>
                            ) : (
                              `#${r.id}`
                            );
                          },
                        },
                        { label: 'Remaining', render: r => `${num(r.tonnes)} t` },
                      ]}
                    />
                  ) : (
                    <div className="empty">All eligible active demands were fulfilled within this scenario.</div>
                  )}
                </section>

                <section className="panel">
                  <div className="section-head">
                    <h2>Unallocated supply</h2>
                    <Activity size={17} aria-hidden="true" />
                  </div>
                  {unallocatedRows.length ? (
                    <Table
                      rows={unallocatedRows}
                      columns={[
                        {
                          label: 'Material',
                          render: r => {
                            const mat = materialMap.get(r.id);
                            return mat ? (
                              <>
                                <strong>{mat.name}</strong>
                                <small className="block">#{r.id}</small>
                              </>
                            ) : (
                              `#${r.id}`
                            );
                          },
                        },
                        { label: 'Remaining', render: r => `${num(r.tonnes)} t` },
                      ]}
                    />
                  ) : (
                    <div className="empty">All scoped active supply tonnage was allocated in this run.</div>
                  )}
                </section>

                <section className="panel">
                  <div className="section-head">
                    <h2>Hub input utilization</h2>
                    <Workflow size={17} aria-hidden="true" />
                  </div>
                  {result.optimized.hub_utilization?.length ? (
                    <div className="opt-hub-meters">
                      {result.optimized.hub_utilization.map((h: Row) => {
                        const hub = hubMap.get(h.id);
                        const cap = Math.max(Number(h.capacity || 0), 0);
                        const pct = cap > 0 ? Math.min(100, (Number(h.input_tonnes || 0) / cap) * 100) : 0;
                        return (
                          <div className="opt-hub-meter" key={h.id}>
                            <div className="opt-hub-meter-top">
                              <span>
                                <strong>{hub ? hub.name : `Hub #${h.id}`}</strong>
                                <small>#{h.id}</small>
                              </span>
                              <span>
                                {num(h.input_tonnes)} / {num(h.capacity)} t ({num(pct, 0)}%)
                              </span>
                            </div>
                            <div className="dash-ratio-track" aria-hidden="true">
                              <span style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="empty">No transformation hubs configured in scope.</div>
                  )}
                </section>
              </div>

              {/* H. Explainability & Solver Diagnostics */}
              <section className="panel opt-explain-panel" aria-label="Solver explainability and exclusions">
                <div className="section-head">
                  <div>
                    <h2>Explainability, exclusions & solver assumptions</h2>
                    <p className="muted">
                      Actual GLOP dual-value binding constraints, pre-solve pathway exclusions, and normalization scales.
                    </p>
                  </div>
                  <Info size={18} aria-hidden="true" />
                </div>

                <div className="opt-explain-grid">
                  <div>
                    <h3>Binding constraints ({decodedBindings.length})</h3>
                    <p className="note">
                      Nonzero GLOP dual values identify limits that directly capped further objective improvement.
                    </p>
                    {decodedBindings.length ? (
                      <ul className="opt-binding-list">
                        {decodedBindings.map(b => (
                          <li key={b.raw}>
                            <Badge value={b.type} />
                            <span>
                              <strong>{b.label}</strong>
                              <code>{b.raw}</code>
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="empty">No active binding constraints reported for this solution.</div>
                    )}
                  </div>

                  <div>
                    <h3>Solver normalization & caveats</h3>
                    <div className="opt-norm-cards">
                      <div>
                        <span>Economic scale factor</span>
                        <strong>{money(result.normalization?.economic_scale || 0)}</strong>
                      </div>
                      <div>
                        <span>Emissions scale factor</span>
                        <strong>{num(result.normalization?.emissions_scale || 0)} kg</strong>
                      </div>
                    </div>
                    {Array.isArray(result.warnings) && result.warnings.length > 0 && (
                      <ul className="opt-warning-list">
                        {result.warnings.map((w: string, idx: number) => (
                          <li key={idx}>
                            <CheckCircle2 size={14} aria-hidden="true" />
                            <span>{w}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <details className="opt-excluded-details">
                  <summary>
                    Excluded candidate pathways ({result.excluded?.length || 0}) & raw solver diagnostics
                  </summary>
                  <p className="note">
                    These candidate edges failed mandatory screening or verification checks before linear
                    programming, so they received zero capacity in GLOP.
                  </p>
                  {result.excluded?.length > 0 && (
                    <div className="opt-excluded-wrap">
                      <SearchInput
                        value={excludedQuery}
                        onChange={setExcludedQuery}
                        placeholder="Search excluded reason or status…"
                        ariaLabel="Filter excluded pathways"
                      />
                      <div className="opt-excluded-list">
                        {filteredExcluded.slice(0, 30).map((ex: Row, i: number) => (
                          <div className="opt-excluded-item" key={`${ex.id}-${i}`}>
                            <div>
                              <code>{ex.id}</code>
                              <Badge value={ex.status} />
                            </div>
                            <p>{(ex.reasons || []).join(' · ') || 'Not eligible for auto-optimization'}</p>
                          </div>
                        ))}
                        {filteredExcluded.length > 30 && (
                          <p className="note">
                            Showing 30 of {filteredExcluded.length} excluded candidate edges. Inspect raw JSON below
                            for the complete list.
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                  <JsonDetails
                    value={{
                      binding: result.binding_constraints,
                      normalization: result.normalization,
                      warnings: result.warnings,
                      excluded: result.excluded,
                    }}
                  />
                </details>
              </section>
            </div>
          ) : null}
        </div>
      </div>

      {selected && <Recommendation r={selected} close={() => setSelected(null)} />}

      {benchmark && (
        <Modal title="Why network optimization matters" close={() => setBenchmark(null)}>
          <div className="opt-benchmark-modal">
            <div className="opt-benchmark-top">
              <Badge value={benchmark.status} />
              <span>Abstract GLOP vs. Greedy Verification Benchmark</span>
            </div>
            <p>{benchmark.explanation}</p>
            <Table
              rows={[
                { id: 'Greedy', ...benchmark.baseline },
                { id: 'Optimized', ...benchmark.optimized },
              ]}
              columns={[
                { label: 'Plan', render: r => <strong>{r.id}</strong> },
                { label: 'Delivered', render: r => `${num(r.delivered_tonnes)} t` },
                {
                  label: 'Paths',
                  render: r =>
                    r.allocations
                      .map((a: Row) => `${a.id} (${num(a.input_quantity)} t)`)
                      .join(', '),
                },
              ]}
            />
            <p className="note">These are actual solver outputs from the displayed abstract input graph.</p>
            <JsonDetails value={benchmark.inputs} />
          </div>
        </Modal>
      )}
    </div>
  );
}
