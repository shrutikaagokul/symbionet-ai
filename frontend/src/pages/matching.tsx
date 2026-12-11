import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FilterX,
  GitBranch,
  MapPin,
  ShieldAlert,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { money, num, post } from '../api';
import { type Row, qc, useApp, useData } from '../context';
import {
  Badge,
  DetailGrid,
  DetailItem,
  DetailList,
  DetailSection,
  FilterBar,
  JsonDetails,
  Metric,
  Modal,
  Notice,
  Pagination,
  QueryView,
  SearchInput,
  Table,
  Title,
  TooltipInfo,
} from '../components/ui';

function objectEntriesSafe(value: unknown): [string, any][] {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return [];
  return Object.entries(value as Record<string, any>);
}

function formatLabel(key: string): string {
  return key.replaceAll('_', ' ').replace(/^\w/, c => c.toUpperCase());
}

const PCT_PROPERTIES = new Set(['moisture', 'silica', 'purity', 'ash_content', 'loss_on_ignition']);

function formatPropertyValue(key: string, value: unknown): React.ReactNode {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'number' && Number.isFinite(value)) {
    return PCT_PROPERTIES.has(key) ? `${num(value)} %` : num(value);
  }
  return value as React.ReactNode;
}

function formatRequirementRange(key: string, limits: unknown): string | null {
  if (!limits || typeof limits !== 'object' || Array.isArray(limits)) return null;
  const { min, max } = limits as { min?: unknown; max?: unknown };
  const unit = PCT_PROPERTIES.has(key) ? ' %' : '';
  const hasMin = typeof min === 'number' && Number.isFinite(min);
  const hasMax = typeof max === 'number' && Number.isFinite(max);
  if (hasMin && hasMax) return `${num(min)} – ${num(max)}${unit}`;
  if (hasMin) return `>= ${num(min)}${unit}`;
  if (hasMax) return `<= ${num(max)}${unit}`;
  return null;
}

function stringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string' && item.trim() !== '');
}

const SCREENING_STATUSES = [
  { value: '', label: 'All pathways' },
  { value: 'eligible', label: 'Eligible' },
  { value: 'requires_processing', label: 'Requires processing' },
  { value: 'requires_information', label: 'Requires info' },
  { value: 'requires_expert_review', label: 'Expert review' },
  { value: 'incompatible', label: 'Incompatible' },
];

export function Matching() {
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [supplierFilter, setSupplierFilter] = useState('');
  const [receiverFilter, setReceiverFilter] = useState('');
  const [routeFilter, setRouteFilter] = useState<'all' | 'direct' | 'via_hub'>('all');
  const [minScoreFilter, setMinScoreFilter] = useState('0');
  const [maxDistanceFilter, setMaxDistanceFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Row | null>(null);

  const q = useData('/matching?limit=2000&status=' + status);
  const allPoolQ = useData('/matching?limit=2000');
  const facilitiesQ = useData('/resources/facilities?limit=200');
  const orgsQ = useData('/resources/organisations?limit=200');
  const knowledgeQ = useData('/knowledge');

  const facilityMap = useMemo(() => {
    const orgs = new Map<number, Row>();
    for (const o of orgsQ.data?.items || []) orgs.set(o.id, o);
    const facs = new Map<number, { name: string; orgName: string; orgId?: number }>();
    for (const f of facilitiesQ.data?.items || []) {
      const org = orgs.get(f.organisation_id);
      facs.set(f.id, {
        name: f.name,
        orgName: org?.name || `Organisation #${f.organisation_id}`,
        orgId: f.organisation_id,
      });
    }
    return facs;
  }, [facilitiesQ.data, orgsQ.data]);

  const categoryNames = useMemo(() => {
    const map: Record<string, string> = {};
    for (const m of knowledgeQ.data?.materials || []) map[m.category] = m.name;
    return map;
  }, [knowledgeQ.data]);

  const statusCounts = useMemo(() => {
    const items: Row[] = allPoolQ.data?.items || q.data?.items || [];
    const counts: {
      all: number;
      eligible: number;
      requires_processing: number;
      requires_information: number;
      requires_expert_review: number;
      incompatible: number;
      topScore: number;
      [key: string]: number;
    } = {
      all: items.length,
      eligible: 0,
      requires_processing: 0,
      requires_information: 0,
      requires_expert_review: 0,
      incompatible: 0,
      topScore: 0,
    };
    for (const item of items) {
      if (item.status && counts[item.status] !== undefined) counts[item.status] += 1;
      if (typeof item.score === 'number' && item.score > counts.topScore) counts.topScore = item.score;
    }
    return counts;
  }, [allPoolQ.data, q.data]);

  const enrichedItems = useMemo<Row[]>(() => {
    const rows: Row[] = q.data?.items || [];
    return rows.map(r => {
      const src = facilityMap.get(r.source_facility_id);
      const dst = facilityMap.get(r.target_facility_id);
      const hubFac = r.hub_facility_id ? facilityMap.get(r.hub_facility_id) : undefined;
      return {
        ...r,
        supplierName: src?.orgName || src?.name || (r.source_facility_id ? `Facility #${r.source_facility_id}` : '—'),
        supplierFacilityName: src?.name || '',
        receiverName: dst?.orgName || dst?.name || (r.target_facility_id ? `Facility #${r.target_facility_id}` : '—'),
        receiverFacilityName: dst?.name || '',
        hubFacilityName: hubFac?.name || '',
      };
    });
  }, [q.data, facilityMap]);

  const filterOptions = useMemo(() => {
    const categories = Array.from(new Set(enrichedItems.map(r => r.category).filter(Boolean))).sort();
    const suppliers = Array.from(new Set(enrichedItems.map(r => r.supplierName).filter(Boolean))).sort();
    const receivers = Array.from(new Set(enrichedItems.map(r => r.receiverName).filter(Boolean))).sort();
    return { categories, suppliers, receivers };
  }, [enrichedItems]);

  const filteredRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    const minScore = Number(minScoreFilter) || 0;
    const maxDist = maxDistanceFilter === 'all' ? Infinity : Number(maxDistanceFilter);

    return enrichedItems.filter(r => {
      if (categoryFilter && r.category !== categoryFilter) return false;
      if (supplierFilter && r.supplierName !== supplierFilter) return false;
      if (receiverFilter && r.receiverName !== receiverFilter) return false;
      if (routeFilter === 'direct' && r.hub_id) return false;
      if (routeFilter === 'via_hub' && !r.hub_id) return false;
      if ((Number(r.score) || 0) < minScore) return false;
      if ((Number(r.distance_km) || 0) > maxDist) return false;
      if (!term) return true;
      return (
        (r.material || '').toLowerCase().includes(term) ||
        (r.demand || '').toLowerCase().includes(term) ||
        (r.supplierName || '').toLowerCase().includes(term) ||
        (r.receiverName || '').toLowerCase().includes(term) ||
        (r.intended_application || '').toLowerCase().includes(term) ||
        (r.required_processing || '').toLowerCase().includes(term)
      );
    });
  }, [
    enrichedItems,
    search,
    categoryFilter,
    supplierFilter,
    receiverFilter,
    routeFilter,
    minScoreFilter,
    maxDistanceFilter,
  ]);

  const pageSize = 20;
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize);

  const hasExtraFilters =
    Boolean(search) ||
    Boolean(categoryFilter) ||
    Boolean(supplierFilter) ||
    Boolean(receiverFilter) ||
    routeFilter !== 'all' ||
    minScoreFilter !== '0' ||
    maxDistanceFilter !== 'all';

  function resetAllFilters() {
    setStatus('');
    setSearch('');
    setCategoryFilter('');
    setSupplierFilter('');
    setReceiverFilter('');
    setRouteFilter('all');
    setMinScoreFilter('0');
    setMaxDistanceFilter('all');
    setPage(1);
  }

  return (
    <div className="match-page">
      {/* A. Matching Overview */}
      <Title
        eyebrow="INTELLIGENT PATHWAY DISCOVERY"
        title="Smart Material Screening & Matching"
        subtitle="Mandatory technical, contamination, temporal, application, and budget gates run first; only unblocked pathways are ranked and eligible for optimization."
        action={
          <div className="match-header-actions">
            <Link className="secondary" to="/app/exchanges">
              <GitBranch size={15} aria-hidden="true" />
              Exchanges & review
            </Link>
            <Link className="primary" to="/app/optimizer">
              Open optimizer <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        }
      />

      <section className="match-summary-grid" aria-label="Screening summary metrics">
        <div className="metric match-kpi">
          <div className="dash-metric-top">
            <span>Candidate pathways</span>
            <TooltipInfo
              label="About candidate pathways"
              text="All material → demand direct pairs and compatible transformation hub routes across active facilities."
            />
          </div>
          <strong>{num(statusCounts.all, 0)}</strong>
          <small>Evaluated across direct & hub routes</small>
        </div>

        <div className="metric match-kpi">
          <div className="dash-metric-top">
            <span>Auto-eligible pathways</span>
            <CheckCircle2 size={16} aria-hidden="true" className="match-kpi-icon-ok" />
          </div>
          <strong>{num(statusCounts.eligible, 0)}</strong>
          <small>Passed every technical, budget & demo gate</small>
        </div>

        <div className="metric match-kpi">
          <div className="dash-metric-top">
            <span>Hub / review / info</span>
            <Workflow size={16} aria-hidden="true" className="match-kpi-icon-warn" />
          </div>
          <strong>
            {num(
              statusCounts.requires_processing +
                statusCounts.requires_information +
                statusCounts.requires_expert_review,
              0
            )}
          </strong>
          <small>
            {statusCounts.requires_processing} hub · {statusCounts.requires_information} missing data ·{' '}
            {statusCounts.requires_expert_review} review
          </small>
        </div>

        <div className="metric match-kpi">
          <div className="dash-metric-top">
            <span>Blocked / incompatible</span>
            <ShieldAlert size={16} aria-hidden="true" className="match-kpi-icon-bad" />
          </div>
          <strong>{num(statusCounts.incompatible, 0)}</strong>
          <small>
            {statusCounts.topScore > 0
              ? `Highest match score: ${num(statusCounts.topScore)} / 100`
              : 'Excluded from optimizer pool'}
          </small>
        </div>
      </section>

      {/* B. Screening Tabs & Faceted Filter Bar */}
      <section className="panel match-discovery-panel" aria-label="Candidate pathways and comparison table">
        <div className="section-head match-panel-head">
          <div>
            <h2>Candidate pathways</h2>
            <p className="muted">
              Select a screening gate pill or combine supplier, receiver, category, route, score, and distance
              filters.
            </p>
          </div>
          <span className="match-result-count">
            Showing <strong>{num(filteredRows.length, 0)}</strong> of {num(enrichedItems.length, 0)} pathways
          </span>
        </div>

        <div className="match-status-tabs" role="tablist" aria-label="Quick screening status filter">
          {SCREENING_STATUSES.map(opt => {
            const count = opt.value ? statusCounts[opt.value] || 0 : statusCounts.all || 0;
            const active = status === opt.value;
            return (
              <button
                key={opt.value || 'all'}
                type="button"
                role="tab"
                aria-selected={active}
                className={active ? 'match-status-pill active' : 'match-status-pill'}
                onClick={() => {
                  setStatus(opt.value);
                  setPage(1);
                }}
              >
                <span>{opt.label}</span>
                <b>{num(count, 0)}</b>
              </button>
            );
          })}
        </div>

        <FilterBar
          actions={
            (status !== '' || hasExtraFilters) && (
              <button type="button" className="secondary" onClick={resetAllFilters}>
                <FilterX size={14} aria-hidden="true" />
                Reset filters
              </button>
            )
          }
        >
          <SearchInput
            value={search}
            onChange={v => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search material, demand, org, or application…"
            ariaLabel="Search matching pathways"
          />

          <select
            aria-label="Screening filter"
            value={status}
            onChange={e => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All screening results</option>
            {['eligible', 'requires_processing', 'requires_information', 'requires_expert_review', 'incompatible'].map(
              x => (
                <option key={x} value={x}>
                  {x}
                </option>
              )
            )}
          </select>

          <select
            aria-label="Filter by material category"
            value={categoryFilter}
            onChange={e => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All categories</option>
            {filterOptions.categories.map(c => (
              <option key={c} value={c}>
                {categoryNames[c] || formatLabel(c)}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by supplier"
            value={supplierFilter}
            onChange={e => {
              setSupplierFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All suppliers</option>
            {filterOptions.suppliers.map(s => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by receiver"
            value={receiverFilter}
            onChange={e => {
              setReceiverFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All receivers</option>
            {filterOptions.receivers.map(r => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by processing route"
            value={routeFilter}
            onChange={e => {
              setRouteFilter(e.target.value as 'all' | 'direct' | 'via_hub');
              setPage(1);
            }}
          >
            <option value="all">All routes</option>
            <option value="direct">Direct only</option>
            <option value="via_hub">Via hub</option>
          </select>

          <select
            aria-label="Minimum compatibility score"
            value={minScoreFilter}
            onChange={e => {
              setMinScoreFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="0">Any compatibility score</option>
            <option value="60">Score ≥ 60 / 100</option>
            <option value="80">Score ≥ 80 / 100</option>
            <option value="90">Score ≥ 90 / 100</option>
          </select>

          <select
            aria-label="Maximum distance"
            value={maxDistanceFilter}
            onChange={e => {
              setMaxDistanceFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">Any distance</option>
            <option value="25">Within 25 km</option>
            <option value="50">Within 50 km</option>
            <option value="100">Within 100 km</option>
          </select>
        </FilterBar>

        {/* C. Opportunity Discovery Table & Mobile Cards */}
        <QueryView query={q}>
          {() => (
            <>
              <div className="dash-desktop-table">
                <OpportunityTable rows={pagedRows} onSelect={setSelected} />
              </div>

              <div className="dash-mobile-cards">
                {pagedRows.length ? (
                  pagedRows.map(r => (
                    <article className="dash-opp-card" key={r.id}>
                      <div className="dash-opp-card-head">
                        <div>
                          <strong>{r.material}</strong>
                          <small className="block">→ {r.demand}</small>
                        </div>
                        <Badge value={r.status} />
                      </div>
                      {(r.supplierName || r.receiverName) && (
                        <p className="dash-opp-card-orgs">
                          {r.supplierName} → {r.receiverName}
                        </p>
                      )}
                      <div className="dash-opp-card-meta">
                        <span>
                          Score <b>{num(r.score)}/100</b>
                        </span>
                        <span>{num(r.distance_km)} km</span>
                        <span>{r.cost_per_output != null ? `${money(r.cost_per_output)}/t` : '—'}</span>
                      </div>
                      <button
                        type="button"
                        className="secondary wide"
                        aria-label={'Inspect ' + r.material}
                        onClick={() => setSelected(r)}
                      >
                        Inspect pathway <ArrowUpRight size={14} aria-hidden="true" />
                      </button>
                    </article>
                  ))
                ) : (
                  <div className="empty">No candidate pathways match the active filters.</div>
                )}
              </div>

              {filteredRows.length > pageSize && (
                <Pagination
                  page={safePage}
                  total={filteredRows.length}
                  pageSize={pageSize}
                  onPageChange={setPage}
                  itemLabel="pathways"
                />
              )}
            </>
          )}
        </QueryView>
      </section>

      {selected && <Recommendation r={selected} close={() => setSelected(null)} />}
    </div>
  );
}

export function Recommendation({
  r,
  close,
}: {
  r: Row;
  close: () => void;
}) {
  const maxInput =
    typeof r.max_input === 'number' && Number.isFinite(r.max_input)
      ? r.max_input
      : typeof r.input_quantity === 'number' && Number.isFinite(r.input_quantity)
      ? r.input_quantity
      : 0;
  const initialQty = maxInput > 0 ? Math.min(10, maxInput) : 0;

  const [quantity, setQuantity] = useState(initialQty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const { user, t } = useApp();

  const facilitiesQ = useData('/resources/facilities?limit=200');
  const orgsQ = useData('/resources/organisations?limit=200');

  const routeActors = useMemo(() => {
    const orgs = new Map<number, string>();
    for (const o of orgsQ.data?.items || []) orgs.set(o.id, o.name);
    const facs = new Map<number, Row>();
    for (const f of facilitiesQ.data?.items || []) facs.set(f.id, f);

    const srcFac = facs.get(r.source_facility_id);
    const dstFac = facs.get(r.target_facility_id);
    const hubFac = r.hub_facility_id ? facs.get(r.hub_facility_id) : undefined;
    return {
      sourceLabel: srcFac ? `${orgs.get(srcFac.organisation_id) || ''} (${srcFac.name})` : null,
      targetLabel: dstFac ? `${orgs.get(dstFac.organisation_id) || ''} (${dstFac.name})` : null,
      targetOrgId: dstFac?.organisation_id as number | undefined,
      hubLabel: hubFac ? `${orgs.get(hubFac.organisation_id) || ''} (${hubFac.name})` : null,
    };
  }, [facilitiesQ.data, orgsQ.data, r.source_facility_id, r.target_facility_id, r.hub_facility_id]);

  const roleAllowed = ['admin', 'consumer', 'processor'].includes(user.role);
  const orgAllowed =
    user.role === 'admin' ||
    routeActors.targetOrgId == null ||
    user.organisation_id === routeActors.targetOrgId;
  const maxCap = typeof r.max_input === 'number' && Number.isFinite(r.max_input) ? r.max_input : undefined;
  const qtyValid =
    Number.isFinite(quantity) && quantity > 0 && (maxCap === undefined || quantity <= maxCap);
  const canRequest = r.status !== 'incompatible' && roleAllowed && orgAllowed && qtyValid && !busy;

  async function request() {
    setBusy(true);
    setError('');
    try {
      await post('/exchanges', {
        material_id: r.material_id,
        demand_id: r.demand_id,
        hub_id: r.hub_id,
        input_quantity: quantity,
      });
      await qc.invalidateQueries();
      setSuccess(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const statusText = typeof r.status === 'string' && r.status ? r.status : 'unknown';
  const statusTone = statusText === 'eligible' ? 'ok' : statusText === 'incompatible' ? 'bad' : 'warn';
  const propertyEntries = objectEntriesSafe(r.material_properties);
  const requirementEntries = objectEntriesSafe(r.demand_requirements);
  const alignmentKeys = Array.from(
    new Set([...propertyEntries.map(([k]) => k), ...requirementEntries.map(([k]) => k)])
  );

  const appScreening =
    r.application_screening &&
    typeof r.application_screening === 'object' &&
    !Array.isArray(r.application_screening)
      ? r.application_screening
      : null;
  const appStatus =
    typeof appScreening?.status === 'string' && appScreening.status ? appScreening.status : null;
  const appTone: 'ok' | 'bad' | 'warn' | 'muted' =
    (
      {
        screened: 'ok',
        incompatible: 'bad',
        requires_information: 'warn',
        requires_expert_review: 'warn',
      } as Record<string, 'ok' | 'bad' | 'warn'>
    )[String(appStatus || '')] || 'muted';
  const reviewReasons = Array.from(
    new Set([...stringArray(appScreening?.review_reasons), ...stringArray(r.review_reasons)])
  );
  const passedChecks = stringArray(r.passed);
  const failedChecks = stringArray(r.failed);
  const unknownChecks = stringArray(r.unknown);
  const verificationChecks = stringArray(r.required_verification);
  const breakdownEntries = objectEntriesSafe(r.score_breakdown);

  return (
    <Modal title={(r.material || 'Material') + ' → ' + (r.demand || 'Demand')} close={close}>
      {/* Pathway Route Strip */}
      {(routeActors.sourceLabel || routeActors.targetLabel || r.supplierName || r.receiverName) && (
        <div className="match-modal-route">
          <span>
            <MapPin size={14} aria-hidden="true" />{' '}
            {routeActors.sourceLabel || r.supplierName || `Facility #${r.source_facility_id}`}
          </span>
          <ArrowRight size={14} aria-hidden="true" />
          {r.hub_id && (
            <>
              <span className="match-modal-hub">
                <Workflow size={14} aria-hidden="true" />{' '}
                {r.required_processing || routeActors.hubLabel || `Hub #${r.hub_id}`}
              </span>
              <ArrowRight size={14} aria-hidden="true" />
            </>
          )}
          <span>{routeActors.targetLabel || r.receiverName || `Facility #${r.target_facility_id}`}</span>
        </div>
      )}

      <DetailSection
        title="Compatibility overview"
        subtitle={typeof r.status_reason === 'string' ? r.status_reason : undefined}
        action={<Badge value={statusText} />}
      >
        <div className="metrics compact">
          <Metric label="Ranking score" value={num(r.score)} unit="/100" />
          <Metric
            label="Delivered estimate"
            value={r.cost_per_output != null ? money(r.cost_per_output) : '—'}
            unit={r.cost_per_output != null ? '/t' : ''}
          />
          <Metric
            label="Distance"
            value={r.distance_km != null ? num(r.distance_km) : '—'}
            unit={r.distance_km != null ? 'km' : ''}
          />
        </div>
        <DetailGrid columns={3}>
          <DetailItem
            label="Screening status"
            value={statusText.replaceAll('_', ' ')}
            tone={statusTone}
          />
          <DetailItem
            label="Auto-eligibility"
            value={r.eligible === true ? 'Eligible' : 'Not auto-eligible'}
            tone={r.eligible === true ? 'ok' : statusText === 'incompatible' ? 'bad' : 'warn'}
          />
          <DetailItem
            label="Pathway route"
            value={r.required_processing ? `Via ${r.required_processing}` : 'Direct transfer'}
          />
        </DetailGrid>
      </DetailSection>

      {/* Side-by-Side Technical Alignment Comparison */}
      <DetailSection
        title="Technical alignment comparison"
        subtitle={
          r.hub_id
            ? 'Evaluated transformation hub output properties compared against demand tolerances'
            : 'Source material properties compared against demand tolerances'
        }
      >
        {alignmentKeys.length ? (
          <div className="match-align-table-wrap">
            <table className="match-align-table">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>{r.hub_id ? 'Hub output value' : 'Material value'}</th>
                  <th>Demand limit</th>
                  <th>Check</th>
                </tr>
              </thead>
              <tbody>
                {alignmentKeys.map(key => {
                  const val = r.material_properties?.[key];
                  const lim = r.demand_requirements?.[key];
                  const formattedVal = formatPropertyValue(key, val);
                  const formattedLim = formatRequirementRange(key, lim);
                  let checkStatus = 'recorded';
                  if (lim) {
                    if (val === null || val === undefined || val === '') checkStatus = 'unknown';
                    else if (
                      typeof val === 'number' &&
                      ((lim.min != null && val < lim.min) || (lim.max != null && val > lim.max))
                    ) {
                      checkStatus = 'out of range';
                    } else {
                      checkStatus = 'within spec';
                    }
                  }
                  return (
                    <tr key={key}>
                      <td>
                        <strong>{formatLabel(key)}</strong>
                      </td>
                      <td>{formattedVal ?? <span className="muted">Not recorded</span>}</td>
                      <td>{formattedLim ?? <span className="muted">No numeric limit</span>}</td>
                      <td>
                        <Badge value={checkStatus} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <DetailList
            items={[]}
            emptyText="No numeric material properties or demand tolerances recorded."
          />
        )}
      </DetailSection>

      {/* Score Composition Bars */}
      <DetailSection title="5-factor compatibility breakdown">
        {breakdownEntries.length ? (
          <div className="match-breakdown-list">
            {breakdownEntries.map(([k, v]: [string, any]) => {
              const val = typeof v?.value === 'number' && Number.isFinite(v.value) ? v.value : 0;
              const wt = typeof v?.weight === 'number' && Number.isFinite(v.weight) ? v.weight : 0;
              const contribution = val * wt * 100;
              return (
                <div className="match-breakdown-row" key={k}>
                  <div className="match-breakdown-top">
                    <span>
                      <strong>{formatLabel(k)}</strong> ({num(wt * 100, 0)}% weight)
                      {typeof v?.reason === 'string' && v.reason && (
                        <small className="block">{v.reason}</small>
                      )}
                    </span>
                    <span>
                      {num(val * 100, 0)}% → <strong>+{num(contribution, 2)} pts</strong>
                    </span>
                  </div>
                  <div className="dash-ratio-track" aria-hidden="true">
                    <span style={{ width: `${Math.min(100, Math.max(0, val * 100))}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <DetailList items={[]} emptyText="Score breakdown unavailable." />
        )}
      </DetailSection>

      <DetailSection title="Intended-use screening">
        <DetailGrid columns={3}>
          <DetailItem label="Intended application" value={r.intended_application} />
          <DetailItem label="Matched rule" value={appScreening?.canonical} />
          <DetailItem
            label="Screening result"
            value={appStatus ? appStatus.replaceAll('_', ' ') : null}
            tone={appTone}
          />
        </DetailGrid>
        {typeof appScreening?.provenance === 'string' && appScreening.provenance && (
          <p className="note">{appScreening.provenance}</p>
        )}
        <DetailList items={reviewReasons} tone="warning" emptyText="No intended-use expert review flags." />
      </DetailSection>

      <DetailSection title="Technical screening checklist">
        <DetailGrid columns={2}>
          <div>
            <small className="block">Passed checks</small>
            <DetailList items={passedChecks} tone="passed" emptyText="No passed checks recorded." />
          </div>
          <div>
            <small className="block">Failed checks</small>
            <DetailList items={failedChecks} tone="failed" emptyText="No failed checks." />
          </div>
          <div>
            <small className="block">Missing / unknown information</small>
            <DetailList items={unknownChecks} tone="unknown" emptyText="No missing information." />
          </div>
          <div>
            <small className="block">Required verification</small>
            <DetailList
              items={verificationChecks}
              tone="neutral"
              emptyText="No verification checks listed."
            />
          </div>
        </DetailGrid>
      </DetailSection>

      <DetailSection title="Commercial and logistics">
        <DetailGrid columns={2}>
          <DetailItem
            label="Delivered cost"
            value={r.cost_per_output != null ? `${money(r.cost_per_output)} /t` : null}
            description={
              r.cost_per_input != null
                ? `Input basis: ${money(r.cost_per_input)} /t (transport ${money(
                    r.transport_cost_per_input
                  )}, processing ${money(r.processing_cost_per_input)})`
                : undefined
            }
          />
          <DetailItem
            label="Distance"
            value={r.distance_km != null ? `${num(r.distance_km)} km` : null}
            description={typeof r.distance_type === 'string' ? r.distance_type : undefined}
          />
          <DetailItem
            label="Processing pathway"
            value={r.required_processing || (r.hub_id ? `Hub #${r.hub_id}` : 'Direct pathway')}
            description={
              typeof r.yield_ratio === 'number' ? `Yield ratio: ${num(r.yield_ratio * 100)}%` : undefined
            }
          />
          <DetailItem
            label="Available quantity"
            value={
              typeof r.max_input === 'number'
                ? `${num(r.max_input)} t max input`
                : typeof r.input_quantity === 'number'
                ? `${num(r.input_quantity)} t allocated`
                : null
            }
          />
        </DetailGrid>
      </DetailSection>

      <JsonDetails
        label="Technical details (raw JSON)"
        value={{
          status: r.status,
          properties: r.material_properties,
          input_properties: r.input_properties,
          requirements: r.demand_requirements,
          intended_use_screening: r.application_screening,
          score_breakdown: r.score_breakdown,
          checks: r.checks,
        }}
      />

      {r.warning && <Notice>{r.warning}</Notice>}
      {r.planning_only ? (
        <Notice>
          Forecast planning only. Use Smart matching to request an exchange against current screened inventory.
        </Notice>
      ) : success ? (
        <Notice>Exchange requested. Continue in Exchanges & review.</Notice>
      ) : (
        <div className="match-request-bar">
          <div className="toolbar">
            <label>
              Input tonnes {maxCap != null ? `(max ${num(maxCap)} t)` : ''}
              <input
                type="number"
                min="0.001"
                max={maxCap}
                step="any"
                value={Number.isFinite(quantity) ? quantity : ''}
                onChange={e => setQuantity(e.target.value === '' ? 0 : +e.target.value)}
              />
            </label>
            <button
              type="button"
              className="primary"
              disabled={!canRequest}
              title="Consumers and processors request exchanges against their own demands"
              onClick={request}
            >
              {busy ? 'Submitting request…' : t('Request exchange')}
            </button>
          </div>
          {!roleAllowed && (
            <p className="note">
              Your role ({user.role}) has read-only matching access; admin, consumer, or processor role
              required to request exchanges.
            </p>
          )}
          {roleAllowed && !orgAllowed && (
            <p className="note">
              Exchanges can only be requested for demands owned by your organisation.
            </p>
          )}
          {r.status !== 'incompatible' && roleAllowed && orgAllowed && !qtyValid && (
            <p className="note">Enter a valid quantity greater than 0 and within available capacity.</p>
          )}
        </div>
      )}
      {error && <Notice error>{error}</Notice>}
    </Modal>
  );
}

export function OpportunityTable({
  rows,
  onSelect,
}: {
  rows: Row[];
  onSelect?: (r: Row) => void;
}) {
  if (!rows.length) {
    return (
      <div className="empty">
        No candidate pathways match your current filters. Try clearing one or more filters above.
      </div>
    );
  }

  return (
    <Table
      rows={rows}
      columns={[
        {
          label: 'Resource → Requirement',
          render: r => (
            <div>
              <strong>{r.material}</strong>
              <small className="block">→ {r.demand}</small>
              {r.intended_application && (
                <small className="block match-app-tag">
                  <Sparkles size={11} aria-hidden="true" /> {r.intended_application}
                </small>
              )}
            </div>
          ),
        },
        {
          label: 'Supplier → Receiver',
          render: r => (
            <div className="match-actors-cell">
              <span>{r.supplierName || `Facility #${r.source_facility_id}`}</span>
              <small className="block">→ {r.receiverName || `Facility #${r.target_facility_id}`}</small>
              {r.required_processing && (
                <small className="block match-hub-tag">Via {r.required_processing}</small>
              )}
            </div>
          ),
        },
        {
          label: 'Compatibility',
          render: r => (
            <div className="score">
              <strong>{num(r.score)} / 100</strong>
              <span style={{ width: `${Math.min(100, Math.max(0, Number(r.score) || 0))}%` }} />
            </div>
          ),
        },
        {
          label: 'Pathway',
          render: r => (
            <div>
              <Badge value={r.status} />
              {(r.failed?.length > 0 || r.unknown?.length > 0) && (
                <small className="block match-reason-hint">
                  {(r.failed?.[0] || r.unknown?.[0]) as string}
                </small>
              )}
            </div>
          ),
        },
        {
          label: 'Distance',
          render: r => (r.distance_km != null ? `${num(r.distance_km)} km` : '—'),
        },
        {
          label: 'Delivered estimate',
          render: r => (r.cost_per_output != null ? `${money(r.cost_per_output)}/t` : '—'),
        },
        {
          label: 'Details',
          render: r =>
            onSelect ? (
              <button
                type="button"
                className="icon-button"
                aria-label={'Inspect ' + r.material}
                onClick={() => onSelect(r)}
              >
                <ArrowUpRight size={18} />
              </button>
            ) : (
              <Link to="/app/matching">Inspect</Link>
            ),
        },
      ]}
    />
  );
}
