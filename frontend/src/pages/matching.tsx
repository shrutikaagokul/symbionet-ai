import React, { useState, useEffect, createContext, useContext, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, NavLink, Navigate, useNavigate, Link, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { ReactFlow, Background, Controls, MiniMap, MarkerType } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, LineChart, Line, Legend } from 'recharts';
import { LayoutDashboard, Factory, Package, FlaskConical, GitBranch, Network, Truck, ChartNoAxesCombined, Leaf, ArrowRightLeft, ShieldCheck, FileDown, Settings, HelpCircle, Bell, Menu, LogOut, ArrowUpRight, ArrowRight, Plus, Search, Play, Check, ChevronRight, MapPin, ArrowDownToLine, Workflow } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { api, post, num, money, resourcePayload } from '../api';
import { translations } from '../i18n';
import { type Row, qc, Context, useApp, useData } from '../context';
import { Logo, Notice, Loading, QueryView, Title, Badge, Metric, Table, DetailSection, DetailGrid, DetailItem, DetailList, JsonDetails, Modal } from '../components/ui';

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

export function Matching() { const [status, setStatus] = useState(''), [selected, setSelected] = useState<Row | null>(null); const q = useData('/matching?limit=2000&status=' + status); return <><Title title="Find the right resource connections." subtitle="Mandatory technical screening first. Transparent ranking second."/><section className="panel"><div className="toolbar"><h2>Candidate pathways</h2><select aria-label="Screening filter" value={status} onChange={e => setStatus(e.target.value)}><option value="">All screening results</option>{['eligible', 'requires_processing', 'requires_information', 'requires_expert_review', 'incompatible'].map(x => <option key={x}>{x}</option>)}</select></div><QueryView query={q}>{d => <OpportunityTable rows={d.items} onSelect={setSelected}/>}</QueryView></section>{selected && <Recommendation r={selected} close={() => setSelected(null)}/>}</>; }
export function Recommendation({ r, close }: {
    r: Row;
    close: () => void;
}) {
    const [quantity, setQuantity] = useState(Math.min(10, r.max_input || r.input_quantity || 0)), [error, setError] = useState(''), [success, setSuccess] = useState(false), { user, t } = useApp();
    async function request() {
        try {
            await post('/exchanges', { material_id: r.material_id, demand_id: r.demand_id, hub_id: r.hub_id, input_quantity: quantity });
            await qc.invalidateQueries();
            setSuccess(true);
        } catch (e) {
            setError((e as Error).message);
        }
    }
    const statusText = typeof r.status === 'string' && r.status ? r.status : 'unknown';
    const statusTone = statusText === 'eligible' ? 'ok' : statusText === 'incompatible' ? 'bad' : 'warn';
    const propertyEntries = objectEntriesSafe(r.material_properties);
    const requirementEntries = objectEntriesSafe(r.demand_requirements);
    const appScreening = r.application_screening && typeof r.application_screening === 'object' && !Array.isArray(r.application_screening) ? r.application_screening : null;
    const appStatus = typeof appScreening?.status === 'string' && appScreening.status ? appScreening.status : null;
    const appTone: 'ok' | 'bad' | 'warn' | 'muted' = ({ screened: 'ok', incompatible: 'bad', requires_information: 'warn', requires_expert_review: 'warn' } as Record<string, 'ok' | 'bad' | 'warn'>)[String(appStatus || '')] || 'muted';
    const reviewReasons = Array.from(new Set([...stringArray(appScreening?.review_reasons), ...stringArray(r.review_reasons)]));
    const passedChecks = stringArray(r.passed);
    const failedChecks = stringArray(r.failed);
    const unknownChecks = stringArray(r.unknown);
    const verificationChecks = stringArray(r.required_verification);
    const breakdownEntries = objectEntriesSafe(r.score_breakdown);

    return (
        <Modal title={(r.material || 'Material') + ' → ' + (r.demand || 'Demand')} close={close}>
            <DetailSection title="Compatibility overview" subtitle={typeof r.status_reason === 'string' ? r.status_reason : undefined} action={<Badge value={statusText}/>}>
                <div className="metrics compact">
                    <Metric label="Ranking score" value={num(r.score)} unit="/100"/>
                    <Metric label="Delivered estimate" value={r.cost_per_output != null ? money(r.cost_per_output) : '—'} unit={r.cost_per_output != null ? '/t' : ''}/>
                    <Metric label="Distance" value={r.distance_km != null ? num(r.distance_km) : '—'} unit={r.distance_km != null ? 'km' : ''}/>
                </div>
                <DetailGrid columns={3}>
                    <DetailItem label="Screening status" value={statusText.replaceAll('_', ' ')} tone={statusTone}/>
                    <DetailItem label="Auto-eligibility" value={r.eligible === true ? 'Eligible' : 'Not auto-eligible'} tone={r.eligible === true ? 'ok' : statusText === 'incompatible' ? 'bad' : 'warn'}/>
                    <DetailItem label="Ranking score" value={typeof r.score === 'number' ? `${num(r.score)} / 100` : null}/>
                </DetailGrid>
            </DetailSection>

            <DetailSection title="Material properties" subtitle={r.hub_id ? 'Evaluated hub output properties' : 'Evaluated material properties'}>
                {propertyEntries.length ? (
                    <DetailGrid columns={3}>
                        {propertyEntries.map(([k, v]) => <DetailItem key={k} label={formatLabel(k)} value={formatPropertyValue(k, v)}/>)}
                    </DetailGrid>
                ) : (
                    <DetailList items={[]} emptyText="No material properties recorded."/>
                )}
            </DetailSection>

            <DetailSection title="Demand requirements">
                {requirementEntries.length ? (
                    <DetailGrid columns={3}>
                        {requirementEntries.map(([k, limits]) => <DetailItem key={k} label={formatLabel(k)} value={formatRequirementRange(k, limits)}/>)}
                    </DetailGrid>
                ) : (
                    <DetailList items={[]} emptyText="No numeric property requirements specified."/>
                )}
            </DetailSection>

            <DetailSection title="Intended-use screening">
                <DetailGrid columns={3}>
                    <DetailItem label="Intended application" value={r.intended_application}/>
                    <DetailItem label="Matched rule" value={appScreening?.canonical}/>
                    <DetailItem label="Screening result" value={appStatus ? appStatus.replaceAll('_', ' ') : null} tone={appTone}/>
                </DetailGrid>
                {typeof appScreening?.provenance === 'string' && appScreening.provenance && <p className="note">{appScreening.provenance}</p>}
                <DetailList items={reviewReasons} tone="warning" emptyText="No intended-use expert review flags."/>
            </DetailSection>

            <DetailSection title="Technical screening">
                <DetailGrid columns={2}>
                    <div>
                        <small className="block">Passed checks</small>
                        <DetailList items={passedChecks} tone="passed" emptyText="No passed checks recorded."/>
                    </div>
                    <div>
                        <small className="block">Failed checks</small>
                        <DetailList items={failedChecks} tone="failed" emptyText="No failed checks."/>
                    </div>
                    <div>
                        <small className="block">Missing / unknown information</small>
                        <DetailList items={unknownChecks} tone="unknown" emptyText="No missing information."/>
                    </div>
                    <div>
                        <small className="block">Required verification</small>
                        <DetailList items={verificationChecks} tone="neutral" emptyText="No verification checks listed."/>
                    </div>
                </DetailGrid>
            </DetailSection>

            <DetailSection title="Score composition">
                {breakdownEntries.length ? breakdownEntries.map(([k, v]: [string, any]) => {
                    const val = typeof v?.value === 'number' && Number.isFinite(v.value) ? v.value : 0;
                    const wt = typeof v?.weight === 'number' && Number.isFinite(v.weight) ? v.weight : 0;
                    const contribution = val * wt * 100;
                    return (
                        <div className="pulse" key={k}>
                            <span>
                                {formatLabel(k)}
                                {typeof v?.reason === 'string' && v.reason && <small className="block">{v.reason}</small>}
                            </span>
                            <span>{num(val * 100)} × {num(wt * 100)}% = <strong>{num(contribution, 2)} pts</strong></span>
                        </div>
                    );
                }) : <DetailList items={[]} emptyText="Score breakdown unavailable."/>}
            </DetailSection>

            <DetailSection title="Commercial and logistics">
                <DetailGrid columns={2}>
                    <DetailItem
                        label="Delivered cost"
                        value={r.cost_per_output != null ? `${money(r.cost_per_output)} /t` : null}
                        description={r.cost_per_input != null ? `Input basis: ${money(r.cost_per_input)} /t (transport ${money(r.transport_cost_per_input)}, processing ${money(r.processing_cost_per_input)})` : undefined}
                    />
                    <DetailItem
                        label="Distance"
                        value={r.distance_km != null ? `${num(r.distance_km)} km` : null}
                        description={typeof r.distance_type === 'string' ? r.distance_type : undefined}
                    />
                    <DetailItem
                        label="Processing pathway"
                        value={r.required_processing || (r.hub_id ? `Hub #${r.hub_id}` : 'Direct pathway')}
                        description={typeof r.yield_ratio === 'number' ? `Yield ratio: ${num(r.yield_ratio * 100)}%` : undefined}
                    />
                    <DetailItem
                        label="Available quantity"
                        value={typeof r.max_input === 'number' ? `${num(r.max_input)} t max input` : typeof r.input_quantity === 'number' ? `${num(r.input_quantity)} t allocated` : null}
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
                <Notice>Forecast planning only. Use Smart matching to request an exchange against current screened inventory.</Notice>
            ) : success ? (
                <Notice>Exchange requested. Continue in Exchanges & review.</Notice>
            ) : (
                <div className="toolbar">
                    <label>Input tonnes<input type="number" min="0.001" max={r.max_input} step="any" value={quantity} onChange={e => setQuantity(+e.target.value)}/></label>
                    <button className="primary" disabled={r.status === 'incompatible' || !['admin', 'consumer', 'processor'].includes(user.role) || quantity <= 0} title="Consumers request exchanges against their own demands" onClick={request}>{t('Request exchange')}</button>
                </div>
            )}
            {error && <Notice error>{error}</Notice>}
        </Modal>
    );
}
export function OpportunityTable({ rows, onSelect }: {
    rows: Row[];
    onSelect?: (r: Row) => void;
}) { return <Table rows={rows} columns={[{ label: 'Resource → Requirement', render: r => <><strong>{r.material}</strong><small className="block">{r.demand}</small></> }, { label: 'Compatibility', render: r => <div className="score"><strong>{num(r.score)} / 100</strong><span style={{ width: r.score + '%' }}/></div> }, { label: 'Pathway', render: r => <Badge value={r.status}/> }, { label: 'Distance', render: r => num(r.distance_km) + ' km' }, { label: 'Delivered estimate', render: r => money(r.cost_per_output) + '/t' }, { label: 'Details', render: r => onSelect ? <button className="icon-button" aria-label={'Inspect ' + r.material} onClick={() => onSelect(r)}><ArrowUpRight size={18}/></button> : <Link to="/app/matching">Inspect</Link> }]}/>; }
