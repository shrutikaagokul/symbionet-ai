import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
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
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Factory,
  FlaskConical,
  GitBranch,
  Leaf,
  MapPin,
  Network,
  Package,
  ShieldCheck,
  Truck,
  Workflow,
} from 'lucide-react';
import { money, num } from '../api';
import { type Row, useApp, useData } from '../context';
import {
  Badge,
  ChartCard,
  Logo,
  Notice,
  SkeletonGroup,
  Title,
  TooltipInfo,
} from '../components/ui';
import { Recommendation } from './matching';

interface DistributionTooltipProps {
  active?: boolean;
  payload?: { name?: string; value?: number; color?: string; dataKey?: string }[];
  label?: string;
  categoryNames: Record<string, string>;
}

function DistributionTooltip({ active, payload, label, categoryNames }: DistributionTooltipProps) {
  if (!active || !payload?.length) return null;
  const title = (label && categoryNames[label]) || String(label || '').replaceAll('_', ' ');
  return (
    <div className="dash-chart-tooltip">
      <strong>{title}</strong>
      {payload.map(entry => (
        <div key={String(entry.dataKey || entry.name)} className="dash-chart-tooltip-row">
          <span className="dash-chart-swatch" style={{ background: entry.color }} />
          <span>{entry.name}:</span>
          <strong>{num(entry.value)} t</strong>
        </div>
      ))}
    </div>
  );
}

export function Dashboard() {
  const { user } = useApp();
  const dashQ = useData('/dashboard');
  const graphQ = useData('/graph');
  const exchangesQ = useData('/exchanges');
  const notificationsQ = useData('/notifications');
  const impactQ = useData('/impact');
  const knowledgeQ = useData('/knowledge');
  const facilitiesQ = useData('/resources/facilities?limit=200');
  const orgsQ = useData('/resources/organisations?limit=200');

  const [selectedOpp, setSelectedOpp] = useState<Row | null>(null);
  const [activityTab, setActivityTab] = useState<'activity' | 'notifications'>('activity');

  const categoryNames = useMemo(() => {
    const map: Record<string, string> = {};
    const list: Row[] = knowledgeQ.data?.materials || [];
    for (const m of list) {
      if (m.category && m.name) map[m.category] = m.name;
    }
    return map;
  }, [knowledgeQ.data]);

  const orgLookup = useMemo(() => {
    const map: Record<number, string> = {};
    const items: Row[] = orgsQ.data?.items || [];
    for (const o of items) map[o.id] = o.name;
    return map;
  }, [orgsQ.data]);

  const facilityLookup = useMemo(() => {
    const map: Record<number, { name: string; orgName?: string }> = {};
    const items: Row[] = facilitiesQ.data?.items || [];
    for (const f of items) {
      map[f.id] = { name: f.name, orgName: orgLookup[f.organisation_id] };
    }
    return map;
  }, [facilitiesQ.data, orgLookup]);

  const networkStats = useMemo(() => {
    const nodes: Row[] = graphQ.data?.nodes || [];
    const edges: Row[] = graphQ.data?.edges || [];
    const metrics: Row = graphQ.data?.metrics || {};
    const byType = (type: string) => nodes.filter(n => n.type === type).length;
    const byKind = (kind: string) => edges.filter(e => e.kind === kind).length;
    return {
      organisations: byType('organisation'),
      facilities: byType('facility'),
      materials: byType('material'),
      demands: byType('demand'),
      hubs: byType('hub'),
      applications: byType('application'),
      totalNodes: metrics.nodes ?? nodes.length,
      totalEdges: metrics.edges ?? edges.length,
      components: metrics.components ?? 0,
      potentialExchanges: metrics.potential_exchanges ?? byKind('POTENTIALLY_COMPATIBLE_WITH'),
      hubTransformLinks: byKind('CAN_PROCESS') + byKind('CAN_TRANSFORM_TO'),
      completedLinks: byKind('EXCHANGED_WITH'),
    };
  }, [graphQ.data]);

  if (dashQ.isPending) {
    return (
      <>
        <Title
          eyebrow="EXECUTIVE ECOSYSTEM INTELLIGENCE"
          title="A connected industrial future."
          subtitle={`Your ${user.role || 'workspace'} workspace · Tamil Nadu demonstration ecosystem`}
        />
        <SkeletonGroup variant="page" count={4} label="Loading executive dashboard" />
      </>
    );
  }

  if (dashQ.error) {
    return (
      <>
        <Title
          eyebrow="EXECUTIVE ECOSYSTEM INTELLIGENCE"
          title="A connected industrial future."
          subtitle={`Your ${user.role || 'workspace'} workspace · Tamil Nadu demonstration ecosystem`}
        />
        <Notice error>{dashQ.error.message}</Notice>
      </>
    );
  }

  const d: Row = dashQ.data || {};
  const distribution: Row[] = d.distribution || [];
  const opportunities: Row[] = d.opportunities || [];
  const activity: Row[] = d.activity || [];
  const exchanges: Row[] = Array.isArray(exchangesQ.data) ? exchangesQ.data : [];
  const notifications: Row[] = Array.isArray(notificationsQ.data) ? notificationsQ.data : [];
  const unreadNotifications = notifications.filter(n => !n.read).length;

  const latestRun: Row | null = d.latest || null;
  const latestOpt: Row | null = latestRun?.optimized || null;
  const planningMonth: string | undefined = latestRun?.planning?.month;
  const completedImpact: Row | null = impactQ.data?.completed_simulated || null;

  const demandTotal = Number(d.demand_tonnes || 0);
  const supplyTotal = Number(d.supply_tonnes || 0);
  const supplyCoveragePct = demandTotal > 0 ? Math.min(100, (supplyTotal / demandTotal) * 100) : 0;

  const resolveParty = (facilityId?: number) => {
    if (!facilityId) return 'Unspecified';
    const fac = facilityLookup[facilityId];
    if (!fac) return `Facility #${facilityId}`;
    return fac.orgName || fac.name;
  };

  return (
    <div className="dash-page">
      {/* SECTION A — Executive Welcome & Overview */}
      <Title
        eyebrow={`EXECUTIVE ECOSYSTEM INTELLIGENCE · ${(user.role || 'workspace').toUpperCase()} WORKSPACE`}
        title="A connected industrial future."
        subtitle={`Your ${user.role} workspace · Tamil Nadu demonstration ecosystem${planningMonth ? ` · Planning period ${planningMonth}` : ' · Active registered period'}`}
        action={
          <div className="dash-header-actions">
            <Link className="secondary" to="/app/intelligence">
              <FlaskConical size={16} aria-hidden="true" />
              Profile material
            </Link>
            <Link className="secondary" to="/app/matching">
              <GitBranch size={16} aria-hidden="true" />
              Smart matching
            </Link>
            <Link className="primary" to="/app/optimizer">
              Open optimizer
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
        }
      />

      <section className="hero-panel dash-hero" aria-label="SymbioNet AI overview">
        <div className="dash-hero-copy">
          <span className="eyebrow">INDUSTRIAL SYMBIOSIS DECISION SUPPORT</span>
          <h2>
            See the potential.
            <br />
            Optimize the whole network.
          </h2>
          <p>
            Coordinate unavoidable industrial byproducts, transformation hub capacities, and
            competing demand tolerances under mandatory technical screening and mathematical LP allocation.
          </p>
          <div className="dash-hero-actions">
            <Link className="light-button" to="/app/optimizer">
              Explore network optimization
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link className="dash-hero-ghost" to="/app/graph">
              Inspect knowledge graph
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="hero-network" aria-label="Network topology snapshot">
          <div className="network-orbit">
            <Factory size={16} aria-hidden="true" />
            <span>{networkStats.organisations || d.participants || 0} Participants</span>
          </div>
          <div className="network-orbit">
            <Workflow size={16} aria-hidden="true" />
            <span>{networkStats.hubs} Transformation hubs</span>
          </div>
          <div className="network-center">
            <Logo />
          </div>
          <div className="network-orbit">
            <Leaf size={16} aria-hidden="true" />
            <span>{d.candidates ?? 0} Eligible paths</span>
          </div>
        </div>
      </section>

      {/* SECTION B — Ecosystem KPI Overview */}
      <section className="dash-section" aria-label="Ecosystem KPI overview">
        <div className="metrics dash-metrics">
          <div className="metric dash-metric">
            <div className="dash-metric-top">
              <span>Industrial participants</span>
              <div className="dash-metric-icons">
                <TooltipInfo
                  label="About industrial participants"
                  text="Active, non-archived organisations registered across Agriculture, Construction, and Manufacturing."
                />
                <Building2 size={16} aria-hidden="true" className="dash-kpi-icon" />
              </div>
            </div>
            <strong>{num(d.participants, 0)}</strong>
            <p>Across active industrial sectors</p>
          </div>

          <div className="metric dash-metric">
            <div className="dash-metric-top">
              <span>Available resources</span>
              <div className="dash-metric-icons">
                <TooltipInfo
                  label="About available resources"
                  text="Unreserved secondary material supply remaining in active availability windows (excludes reserved and completed tonnes)."
                />
                <Package size={16} aria-hidden="true" className="dash-kpi-icon" />
              </div>
            </div>
            <strong>
              {num(d.supply_tonnes)} <small>t</small>
            </strong>
            <p>Vs. {num(d.demand_tonnes)} t registered demand</p>
          </div>

          <div className="metric dash-metric">
            <div className="dash-metric-top">
              <span>Screened pathways</span>
              <div className="dash-metric-icons">
                <TooltipInfo
                  label="About screened pathways"
                  text="Direct and via-hub pathways passing mandatory category, property range, contamination, date, distance, and budget gates."
                />
                <GitBranch size={16} aria-hidden="true" className="dash-kpi-icon" />
              </div>
            </div>
            <strong>{num(d.candidates, 0)}</strong>
            <p>Eligible for simulated planning</p>
          </div>

          <div className="metric dash-metric">
            <div className="dash-metric-top">
              <span>Completed exchanges</span>
              <div className="dash-metric-icons">
                <TooltipInfo
                  label="About completed exchanges"
                  text="Simulated output tonnes delivered through exchanges that completed counterparty acceptance, expert review, and completion."
                />
                <CheckCircle2 size={16} aria-hidden="true" className="dash-kpi-icon" />
              </div>
            </div>
            <strong>
              {num(d.completed_tonnes)} <small>t</small>
            </strong>
            <p>{d.active_exchanges ?? 0} active exchanges in pipeline</p>
          </div>
        </div>
      </section>

      {/* SECTION C — Resource Intelligence */}
      <section className="dash-section" aria-label="Resource intelligence">
        <div className="two-col">
          <ChartCard
            title="Resource balance by material category"
            description="Available unreserved supply versus unmet registered demand (tonnes)."
            empty={!distribution.length}
            emptyText="No active material or demand categories registered yet."
            actions={
              <div className="dash-card-actions">
                <Badge value="tonnes" />
                <Link className="dash-inline-link" to="/app/materials">
                  Inventory <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
            }
          >
            <ResponsiveContainer width="100%" height={295}>
              <BarChart data={distribution} margin={{ top: 10, right: 12, left: 22, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#DCE3EE" />
                <XAxis
                  dataKey="category"
                  tick={{ fontSize: 12, fill: '#586075' }}
                  tickFormatter={s => categoryNames[s] || String(s).replaceAll('_', ' ')}
                  interval={0}
                  angle={-25}
                  textAnchor="end"
                  height={66}
                />
                <YAxis width={46} tick={{ fontSize: 12, fill: '#586075' }} />
                <Tooltip content={<DistributionTooltip categoryNames={categoryNames} />} />
                <Legend wrapperStyle={{ fontSize: 13, paddingTop: 6 }} />
                <Bar
                  isAnimationActive={false}
                  name="Available supply (t)"
                  dataKey="supply"
                  fill="#211D32"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  isAnimationActive={false}
                  name="Unmet demand (t)"
                  dataKey="demand"
                  fill="#C16B3C"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <section className="panel dash-balance-panel">
            <div className="section-head">
              <div>
                <h2>Allocation & balance intelligence</h2>
                <p className="muted">Aggregate inventory coverage and latest optimizer run</p>
              </div>
              <span className="live">LIVE DATABASE</span>
            </div>

            <div className="dash-ratio-box">
              <div className="dash-ratio-head">
                <span>Supply-to-demand coverage</span>
                <strong>{demandTotal > 0 ? `${num(supplyCoveragePct, 0)}%` : 'No demand'}</strong>
              </div>
              <div className="dash-ratio-track" aria-hidden="true">
                <span style={{ width: `${supplyCoveragePct}%` }} />
              </div>
              <small>
                {num(supplyTotal)} t supply available across {distribution.length} categories vs.{' '}
                {num(demandTotal)} t demand
              </small>
            </div>

            <div className="pulse">
              <span>Latest optimizer run</span>
              {latestRun ? (
                <Badge value={String(latestRun.status || 'completed')} />
              ) : (
                <strong>None yet</strong>
              )}
            </div>

            {latestOpt ? (
              <>
                <div className="pulse">
                  <span>Projected delivery ({latestRun?.mode || 'balanced'})</span>
                  <strong>{num(latestOpt.delivered_tonnes)} t</strong>
                </div>
                <div className="pulse">
                  <span>LP vs. greedy delivery delta</span>
                  <strong>
                    {latestRun?.delivery_delta != null
                      ? `${latestRun.delivery_delta >= 0 ? '+' : ''}${num(latestRun.delivery_delta)} t`
                      : 'N/A'}
                  </strong>
                </div>
                <div className="dash-panel-foot">
                  <p className="note">
                    Latest saved scenario output. Projections do not reserve inventory until approved.
                  </p>
                  <Link className="secondary" to="/app/optimizer">
                    Inspect scenario <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </>
            ) : (
              <div className="dash-empty-box">
                <p>No optimization scenario saved for your account yet.</p>
                <Link className="primary" to="/app/optimizer">
                  Run first scenario <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            )}
          </section>
        </div>
      </section>

      {/* SECTION D — Ecosystem Network Overview */}
      <section className="dash-network-band" aria-label="Ecosystem network overview">
        <div className="dash-band-head">
          <div>
            <span className="eyebrow">GRAPH & CLUSTER TOPOLOGY</span>
            <h2>Ecosystem network connectivity</h2>
            <p className="muted">
              Typed relationships linking organisations, facilities, material streams, transformation hubs, and end-use demands.
            </p>
          </div>
          <div className="dash-header-actions">
            <Link className="secondary" to="/app/logistics">
              <Truck size={15} aria-hidden="true" />
              Logistics schematic
            </Link>
            <Link className="primary" to="/app/graph">
              <Network size={15} aria-hidden="true" />
              Explore Knowledge Graph
            </Link>
          </div>
        </div>

        {graphQ.isPending ? (
          <SkeletonGroup variant="cards" count={4} label="Loading network topology" />
        ) : graphQ.error ? (
          <Notice error>{graphQ.error.message}</Notice>
        ) : (
          <div className="dash-topology-grid">
            <div className="dash-topology-cell">
              <span className="dash-topology-label">
                <MapPin size={14} aria-hidden="true" /> Registered facilities
              </span>
              <strong>{num(networkStats.facilities, 0)}</strong>
              <small>Across {num(networkStats.organisations, 0)} organisations</small>
            </div>
            <div className="dash-topology-cell">
              <span className="dash-topology-label">
                <Package size={14} aria-hidden="true" /> Material & demand nodes
              </span>
              <strong>{num(networkStats.materials + networkStats.demands, 0)}</strong>
              <small>
                {networkStats.materials} supplies · {networkStats.demands} demands
              </small>
            </div>
            <div className="dash-topology-cell">
              <span className="dash-topology-label">
                <Workflow size={14} aria-hidden="true" /> Transformation hubs
              </span>
              <strong>{num(networkStats.hubs, 0)}</strong>
              <small>{num(networkStats.hubTransformLinks, 0)} hub processing edges</small>
            </div>
            <div className="dash-topology-cell">
              <span className="dash-topology-label">
                <Network size={14} aria-hidden="true" /> Graph structure
              </span>
              <strong>{num(networkStats.totalEdges, 0)} edges</strong>
              <small>
                {num(networkStats.totalNodes, 0)} nodes · {num(networkStats.components, 0)} components
              </small>
            </div>
          </div>
        )}
      </section>

      {/* SECTION E — Priority Opportunities */}
      <section className="panel dash-section" aria-label="Priority opportunities">
        <div className="section-head">
          <div>
            <h2>Priority resource exchange opportunities</h2>
            <p className="muted">
              Top eligible pathways passing mandatory technical, distance, and budget screening. Select a row to inspect evidence or request an exchange.
            </p>
          </div>
          <Link to="/app/matching">
            View all pathways <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>

        {opportunities.length ? (
          <>
            <div className="table-wrap dash-desktop-table">
              <table>
                <thead>
                  <tr>
                    <th>Material → Requirement</th>
                    <th>Supplier → Receiver</th>
                    <th>Compatibility</th>
                    <th>Screening status</th>
                    <th>Distance</th>
                    <th>Delivered est.</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {opportunities.map((r: Row) => (
                    <tr key={r.id}>
                      <td>
                        <button
                          type="button"
                          className="text-button row-title"
                          onClick={() => setSelectedOpp(r)}
                        >
                          {r.material}
                        </button>
                        <small className="block">
                          → {r.demand}
                          {r.required_processing ? ` (via ${r.required_processing})` : ''}
                        </small>
                      </td>
                      <td>
                        <strong>{resolveParty(r.source_facility_id)}</strong>
                        <small className="block">→ {resolveParty(r.target_facility_id)}</small>
                      </td>
                      <td>
                        <div className="score">
                          <strong>{num(r.score)} / 100</strong>
                          <span style={{ width: `${Math.min(100, Math.max(0, Number(r.score || 0)))}%` }} />
                        </div>
                      </td>
                      <td>
                        <Badge value={r.status} />
                      </td>
                      <td>{num(r.distance_km)} km</td>
                      <td>{r.cost_per_output != null ? `${money(r.cost_per_output)}/t` : '—'}</td>
                      <td>
                        <button
                          type="button"
                          className="secondary"
                          aria-label={`Inspect ${r.material}`}
                          onClick={() => setSelectedOpp(r)}
                        >
                          Inspect
                          <ArrowUpRight size={15} aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="dash-mobile-cards">
              {opportunities.map((r: Row) => (
                <article key={r.id} className="dash-opp-card">
                  <div className="dash-opp-card-head">
                    <div>
                      <strong>{r.material}</strong>
                      <small className="block">→ {r.demand}</small>
                    </div>
                    <Badge value={r.status} />
                  </div>
                  <div className="dash-opp-card-meta">
                    <span>
                      {resolveParty(r.source_facility_id)} → {resolveParty(r.target_facility_id)}
                    </span>
                    <span>
                      Score <strong>{num(r.score)}/100</strong> · {num(r.distance_km)} km ·{' '}
                      {r.cost_per_output != null ? `${money(r.cost_per_output)}/t` : '—'}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="secondary wide"
                    aria-label={`Inspect ${r.material} mobile`}
                    onClick={() => setSelectedOpp(r)}
                  >
                    Inspect pathway <ArrowUpRight size={15} aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          </>
        ) : (
          <div className="empty">
            No eligible pathways currently pass all mandatory screening rules. Review missing parameters in{' '}
            <Link to="/app/matching">Smart matching</Link>.
          </div>
        )}
      </section>

      {/* SECTION F — Operations & Activity */}
      <section className="dash-section" aria-label="Operations and activity">
        <div className="two-col dash-ops-grid">
          <section className="panel">
            <div className="section-head">
              <div>
                <h2>Operations & exchange pipeline</h2>
                <p className="muted">Counterparty reviews, reservations, and verification queue</p>
              </div>
              <Link to="/app/exchanges">
                Open exchanges <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <div className="dash-ops-pills">
              <Link to="/app/exchanges" className="dash-ops-pill">
                <span>Active exchanges</span>
                <strong>{d.active_exchanges ?? 0}</strong>
              </Link>
              <Link to="/app/exchanges" className="dash-ops-pill">
                <span>Awaiting technical review</span>
                <strong>{d.pending_reviews ?? 0}</strong>
              </Link>
              <Link to="/app/verification" className="dash-ops-pill">
                <span>Verification checklists</span>
                <strong>
                  <ShieldCheck size={16} aria-hidden="true" /> Review
                </strong>
              </Link>
            </div>

            {exchangesQ.isPending ? (
              <SkeletonGroup variant="table" count={3} label="Loading exchanges" />
            ) : exchangesQ.error ? (
              <Notice error>{exchangesQ.error.message}</Notice>
            ) : exchanges.length ? (
              <div className="dash-exchange-list">
                {exchanges.slice(0, 4).map((ex: Row) => (
                  <Link key={ex.id} to="/app/exchanges" className="dash-exchange-row">
                    <div>
                      <strong>
                        #{ex.id} · {ex.snapshot?.material || `Material #${ex.material_id}`}
                      </strong>
                      <small className="block">
                        → {ex.snapshot?.demand || `Demand #${ex.demand_id}`} · {num(ex.output_quantity)} t
                      </small>
                    </div>
                    <Badge value={ex.status} />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="empty">
                No exchange requests yet. Inspect an eligible pathway above or in{' '}
                <Link to="/app/matching">Smart matching</Link>.
              </div>
            )}
          </section>

          <section className="panel">
            <div className="section-head">
              <div>
                <h2>Activity & notifications</h2>
                <p className="muted">Recent account audit trail and exchange alerts</p>
              </div>
              <div className="dash-tab-group" role="tablist" aria-label="Activity feed view">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activityTab === 'activity'}
                  className={activityTab === 'activity' ? 'dash-tab active' : 'dash-tab'}
                  onClick={() => setActivityTab('activity')}
                >
                  <Activity size={14} aria-hidden="true" />
                  Audit ({activity.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activityTab === 'notifications'}
                  className={activityTab === 'notifications' ? 'dash-tab active' : 'dash-tab'}
                  onClick={() => setActivityTab('notifications')}
                >
                  Alerts ({unreadNotifications})
                </button>
              </div>
            </div>

            {activityTab === 'activity' ? (
              activity.length ? (
                <div className="dash-feed-list">
                  {activity.slice(0, 6).map((a: Row) => (
                    <div className="pulse" key={a.id}>
                      <span>
                        <strong>{a.action}</strong> · {a.entity} #{a.entity_id}
                      </span>
                      <time className="muted">{new Date(a.created_at).toLocaleString()}</time>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty">
                  Register a resource or progress an exchange to see audit activity here.
                </div>
              )
            ) : notificationsQ.isPending ? (
              <SkeletonGroup variant="table" count={3} label="Loading notifications" />
            ) : notificationsQ.error ? (
              <Notice error>{notificationsQ.error.message}</Notice>
            ) : notifications.length ? (
              <div className="dash-feed-list">
                {notifications.slice(0, 6).map((n: Row) => (
                  <div className="pulse" key={n.id}>
                    <Link to="/app/exchanges">
                      {!n.read && <span className="dash-unread-dot" aria-label="Unread" />}
                      {n.message}
                    </Link>
                    <time className="muted">{new Date(n.created_at).toLocaleDateString()}</time>
                  </div>
                ))}
                <div className="dash-feed-foot">
                  <Link to="/app/notifications">
                    Manage all notifications <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="empty">No notifications yet.</div>
            )}
          </section>
        </div>
      </section>

      {/* SECTION G — Impact Snapshot */}
      <section className="panel dash-impact-section" aria-label="Impact snapshot">
        <div className="section-head">
          <div>
            <h2>Environmental & economic impact snapshot</h2>
            <p className="muted">
              Completed simulated exchange outcomes are strictly separated from unapproved scenario projections.
            </p>
          </div>
          <Link className="secondary" to="/app/impact">
            Full impact breakdown <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>

        {impactQ.isPending ? (
          <SkeletonGroup variant="cards" count={2} label="Loading impact snapshot" />
        ) : impactQ.error ? (
          <Notice error>{impactQ.error.message}</Notice>
        ) : (
          <div className="dash-impact-grid">
            <div className="dash-impact-card">
              <div className="dash-impact-head">
                <strong>Completed simulated outcomes</strong>
                <Badge value="completed" />
              </div>
              <div className="dash-impact-stats">
                <div>
                  <small>Diverted (less residues)</small>
                  <strong>{num(completedImpact?.diverted_tonnes)} t</strong>
                </div>
                <div>
                  <small>Virgin substituted</small>
                  <strong>{num(completedImpact?.virgin_substituted_tonnes)} t</strong>
                </div>
                <div>
                  <small>Net CO₂e benefit</small>
                  <strong>{num((completedImpact?.net_emissions_kg || 0) / 1000)} t</strong>
                </div>
                <div>
                  <small>Network economic benefit</small>
                  <strong>{money(completedImpact?.network_benefit || 0)}</strong>
                </div>
              </div>
              <p className="note">
                {impactQ.data?.warning ||
                  'Completed within a simulated workflow, not measured industrial outcomes.'}
              </p>
            </div>

            <div className="dash-impact-card dash-impact-projected">
              <div className="dash-impact-head">
                <strong>Projected scenario estimates</strong>
                <Badge value="requires_review" />
              </div>
              {latestOpt ? (
                <>
                  <div className="dash-impact-stats">
                    <div>
                      <small>Projected delivery</small>
                      <strong>{num(latestOpt.delivered_tonnes)} t</strong>
                    </div>
                    <div>
                      <small>Processing residues</small>
                      <strong>{num(latestOpt.residue_tonnes)} t</strong>
                    </div>
                    <div>
                      <small>Projected CO₂e benefit</small>
                      <strong>{num((latestOpt.net_emissions_kg || 0) / 1000)} t</strong>
                    </div>
                    <div>
                      <small>Projected network benefit</small>
                      <strong>{money(latestOpt.network_benefit || 0)}</strong>
                    </div>
                  </div>
                  <p className="note">
                    Planning estimate from your latest saved scenario ({latestRun?.name || 'Scenario'}). Not yet realized.
                  </p>
                </>
              ) : (
                <div className="dash-empty-box">
                  <p>Run an optimization scenario to compute projected environmental and economic impact.</p>
                  <Link className="secondary" to="/app/optimizer">
                    Open Network Optimizer <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {selectedOpp && <Recommendation r={selectedOpp} close={() => setSelectedOpp(null)} />}
    </div>
  );
}
