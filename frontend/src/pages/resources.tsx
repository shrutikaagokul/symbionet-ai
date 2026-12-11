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

const PCT_PROPS = new Set(['moisture', 'silica', 'purity', 'ash_content', 'loss_on_ignition']);

function objEntries(value: unknown): [string, any][] {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return [];
    return Object.entries(value as Record<string, any>);
}

function prettyLabel(key: string): string {
    return key.replaceAll('_', ' ').replace(/^\w/, c => c.toUpperCase());
}

function fmtCategory(val: unknown): string | null {
    return typeof val === 'string' && val.trim() ? val.replaceAll('_', ' ') : null;
}

function fmtQty(val: unknown, suffix = 't'): string | null {
    return typeof val === 'number' && Number.isFinite(val) ? `${num(val)} ${suffix}` : null;
}

function fmtMoneyPerTonne(val: unknown, suffix = '/t'): string | null {
    return typeof val === 'number' && Number.isFinite(val) ? `${money(val)} ${suffix}` : null;
}

function fmtPctRatio(val: unknown): string | null {
    return typeof val === 'number' && Number.isFinite(val) ? `${num(val * 100)} %` : null;
}

function fmtDateRange(start: unknown, end: unknown): string | null {
    const s = typeof start === 'string' && start.trim() ? start : null;
    const e = typeof end === 'string' && end.trim() ? end : null;
    if (s && e) return `${s} — ${e}`;
    return s || e || null;
}

function fmtPropVal(key: string, val: unknown): React.ReactNode {
    if (val === null || val === undefined || val === '') return null;
    if (typeof val === 'number' && Number.isFinite(val)) {
        return PCT_PROPS.has(key) ? `${num(val)} %` : num(val);
    }
    return val as React.ReactNode;
}

function fmtReqRange(key: string, limits: unknown): string | null {
    if (!limits || typeof limits !== 'object' || Array.isArray(limits)) return null;
    const { min, max } = limits as { min?: unknown; max?: unknown };
    const unit = PCT_PROPS.has(key) ? ' %' : '';
    const hasMin = typeof min === 'number' && Number.isFinite(min);
    const hasMax = typeof max === 'number' && Number.isFinite(max);
    if (hasMin && hasMax) return `${num(min)} – ${num(max)}${unit}`;
    if (hasMin) return `>= ${num(min)}${unit}`;
    if (hasMax) return `<= ${num(max)}${unit}`;
    return null;
}

function verificationTone(status: unknown): 'default' | 'warn' | 'bad' | 'muted' {
    const s = typeof status === 'string' ? status.trim().toLowerCase() : '';
    if (!s || s === 'unverified') return 'warn';
    if (s === 'rejected' || s === 'blocked') return 'bad';
    if (s === 'simulated' || s === 'simulated_reviewed') return 'default';
    return 'muted';
}

function ResourceDetails({ kind, record }: { kind: string; record: Row }) {
    const d = record.details && typeof record.details === 'object' && !Array.isArray(record.details) ? record.details : {};
    const verificationStatus = typeof d.verification_status === 'string' && d.verification_status.trim() ? d.verification_status : null;
    const syntheticFlag = typeof d.synthetic === 'boolean' ? (d.synthetic ? 'Synthetic demonstration record' : 'Participant / non-synthetic record') : null;
    const provenanceNotes = [
        typeof d.provenance === 'string' ? d.provenance : '',
        typeof d.validation === 'string' ? d.validation : '',
        typeof d.document_id === 'number' ? `Linked supporting document #${d.document_id}` : '',
    ].filter(Boolean);

    const remainingQty = typeof record.quantity === 'number'
        ? Math.max(0, record.quantity - (Number(record.reserved) || 0) - (Number(record.completed) || 0))
        : null;
    const remainingCap = typeof record.capacity === 'number'
        ? Math.max(0, record.capacity - (Number(record.reserved) || 0) - (Number(record.completed) || 0))
        : null;

    if (kind === 'materials') {
        const propEntries = objEntries(d.properties);
        const contam = typeof d.contamination === 'string' ? d.contamination.trim().toLowerCase() : '';
        const contamTone: 'default' | 'warn' | 'bad' | 'muted' = d.hazardous || (contam && !['none', 'tested-clear', 'unknown'].includes(contam))
            ? 'bad'
            : (!contam || contam === 'unknown' ? 'warn' : 'default');
        const extractionItems = Array.isArray(d.extraction)
            ? d.extraction.map((ex: any) => `${ex?.property || 'property'}: ${ex?.value ?? '—'} ${ex?.unit || ''} (${ex?.review_status || 'unconfirmed'}${ex?.source ? ` · ${ex.source}` : ''})`)
            : [];

        return <>
            <DetailSection title="Material identity" action={<Badge value={verificationStatus || (d.synthetic ? 'synthetic_demo' : 'unverified')}/>}>
                <DetailGrid columns={3}>
                    <DetailItem label="Material name" value={record.name}/>
                    <DetailItem label="Category" value={fmtCategory(record.category)}/>
                    <DetailItem label="Facility" value={record.facility_id != null ? `Facility #${record.facility_id}` : null}/>
                </DetailGrid>
                {typeof d.description === 'string' && d.description.trim() && <p className="note">{d.description}</p>}
            </DetailSection>

            <DetailSection title="Quantity, availability and pricing">
                <DetailGrid columns={3}>
                    <DetailItem label="Available quantity" value={fmtQty(remainingQty)} description={record.quantity != null ? `Registered: ${num(record.quantity)} t · Reserved: ${num(record.reserved || 0)} t · Completed: ${num(record.completed || 0)} t` : undefined}/>
                    <DetailItem label="Availability period" value={fmtDateRange(record.start_date, record.end_date)} description={typeof d.frequency === 'string' ? `Frequency: ${d.frequency}` : undefined}/>
                    <DetailItem label="Material price" value={fmtMoneyPerTonne(d.price)} description={d.disposal_cost != null ? `Avoided disposal cost: ${money(d.disposal_cost)} /t` : undefined}/>
                </DetailGrid>
            </DetailSection>

            <DetailSection title="Physical and chemical properties">
                {propEntries.length ? (
                    <DetailGrid columns={3}>
                        {propEntries.map(([k, v]) => <DetailItem key={k} label={prettyLabel(k)} value={fmtPropVal(k, v)}/>)}
                    </DetailGrid>
                ) : (
                    <DetailList items={[]} emptyText="No physical or chemical properties recorded."/>
                )}
            </DetailSection>

            <DetailSection title="Handling, safety and verification">
                <DetailGrid columns={3}>
                    <DetailItem label="Contamination" value={d.hazardous ? 'Hazardous material' : d.contamination} tone={contamTone}/>
                    <DetailItem label="Processing status" value={d.processing_status}/>
                    <DetailItem label="Physical form" value={d.physical_form} description={typeof d.quality === 'string' && d.quality ? `Quality: ${d.quality}` : undefined}/>
                    <DetailItem label="Storage requirements" value={d.storage}/>
                    <DetailItem label="Restrictions" value={d.restrictions}/>
                    <DetailItem label="Verification status" value={verificationStatus ? verificationStatus.replaceAll('_', ' ') : null} tone={verificationTone(verificationStatus)} description={syntheticFlag || undefined}/>
                </DetailGrid>
                {(provenanceNotes.length > 0 || extractionItems.length > 0) && <DetailList items={[...provenanceNotes, ...extractionItems]} tone="neutral"/>}
            </DetailSection>
        </>;
    }

    if (kind === 'organisations') {
        const contactVal = d.contact || d.contact_information || [d.email, d.phone].filter(Boolean).join(' · ') || null;
        return <>
            <DetailSection title="Organisation overview" action={<Badge value={verificationStatus || (d.synthetic ? 'synthetic_demo' : 'unverified')}/>}>
                <DetailGrid columns={2}>
                    <DetailItem label="Organisation name" value={record.name}/>
                    <DetailItem label="Sector" value={record.sector}/>
                    <DetailItem label="Industrial role" value={Array.isArray(record.roles) && record.roles.length ? record.roles : null}/>
                    <DetailItem label="Industry type" value={d.industry_type}/>
                </DetailGrid>
            </DetailSection>

            <DetailSection title="Contact and provenance">
                <DetailGrid columns={3}>
                    <DetailItem label="Contact information" value={contactVal}/>
                    <DetailItem label="Location" value={[d.state, d.country].filter(Boolean).join(', ') || null}/>
                    <DetailItem label="Verification status" value={verificationStatus ? verificationStatus.replaceAll('_', ' ') : null} tone={verificationTone(verificationStatus)} description={syntheticFlag || undefined}/>
                </DetailGrid>
            </DetailSection>
        </>;
    }

    if (kind === 'facilities') {
        const coords = typeof record.latitude === 'number' && typeof record.longitude === 'number'
            ? `${record.latitude.toFixed(4)}, ${record.longitude.toFixed(4)}`
            : null;
        return <>
            <DetailSection title="Facility identity" action={<Badge value={verificationStatus || (d.synthetic ? 'synthetic_demo' : 'unverified')}/>}>
                <DetailGrid columns={3}>
                    <DetailItem label="Facility name" value={record.name}/>
                    <DetailItem label="Organisation" value={record.organisation_id != null ? `Organisation #${record.organisation_id}` : null}/>
                    <DetailItem label="Operating status" value={d.operating_status}/>
                </DetailGrid>
            </DetailSection>

            <DetailSection title="Location and coordinates">
                <DetailGrid columns={3}>
                    <DetailItem label="Location" value={[d.city, d.state, d.country].filter(Boolean).join(', ') || null}/>
                    <DetailItem label="Address" value={d.address}/>
                    <DetailItem label="Coordinates" value={coords}/>
                </DetailGrid>
                <DetailGrid columns={2}>
                    <DetailItem label="Verification status" value={verificationStatus ? verificationStatus.replaceAll('_', ' ') : null} tone={verificationTone(verificationStatus)} description={syntheticFlag || undefined}/>
                    <DetailItem label="Created" value={typeof record.created_at === 'string' ? new Date(record.created_at).toLocaleDateString() : null}/>
                </DetailGrid>
            </DetailSection>
        </>;
    }

    if (kind === 'demands') {
        const reqEntries = objEntries(d.requirements);
        const alternatives = Array.isArray(d.alternatives) ? d.alternatives.map((a: unknown) => String(a).replaceAll('_', ' ')) : [];
        return <>
            <DetailSection title="Requirement identity" action={<Badge value={verificationStatus || (d.synthetic ? 'synthetic_demo' : 'unverified')}/>}>
                <DetailGrid columns={3}>
                    <DetailItem label="Requirement name" value={record.name}/>
                    <DetailItem label="Category" value={fmtCategory(record.category)}/>
                    <DetailItem label="Intended application" value={d.application}/>
                    <DetailItem label="Facility" value={record.facility_id != null ? `Facility #${record.facility_id}` : null}/>
                    <DetailItem label="Accepted alternatives" value={alternatives.length ? alternatives : null}/>
                    <DetailItem label="Priority" value={d.priority != null ? `Priority ${d.priority}` : null}/>
                </DetailGrid>
            </DetailSection>

            <DetailSection title="Quantity and delivery period">
                <DetailGrid columns={3}>
                    <DetailItem label="Remaining required" value={fmtQty(remainingQty)} description={record.quantity != null ? `Total: ${num(record.quantity)} t · Reserved: ${num(record.reserved || 0)} t · Completed: ${num(record.completed || 0)} t` : undefined}/>
                    <DetailItem label="Required delivery period" value={fmtDateRange(record.start_date, record.end_date)}/>
                    <DetailItem label="Substitution ratio" value={typeof d.substitution_ratio === 'number' ? num(d.substitution_ratio, 2) : null}/>
                </DetailGrid>
            </DetailSection>

            <DetailSection title="Property requirements">
                {reqEntries.length ? (
                    <DetailGrid columns={3}>
                        {reqEntries.map(([k, limits]) => <DetailItem key={k} label={prettyLabel(k)} value={fmtReqRange(k, limits)}/>)}
                    </DetailGrid>
                ) : (
                    <DetailList items={[]} emptyText="No numeric property bounds specified."/>
                )}
            </DetailSection>

            <DetailSection title="Cost, distance and processing constraints">
                <DetailGrid columns={3}>
                    <DetailItem label="Maximum delivered cost" value={fmtMoneyPerTonne(d.max_cost)} description={d.virgin_cost != null ? `Virgin baseline: ${money(d.virgin_cost)} /t` : undefined}/>
                    <DetailItem label="Maximum transport distance" value={typeof d.max_distance === 'number' ? `${num(d.max_distance)} km` : null}/>
                    <DetailItem label="Required processing" value={d.required_processing}/>
                    <DetailItem label="Physical form / quality" value={[d.physical_form, d.quality].filter(Boolean).join(' · ') || null}/>
                    <DetailItem label="Verification required" value={typeof d.verification_required === 'boolean' ? d.verification_required : null}/>
                    <DetailItem label="Record status" value={verificationStatus ? verificationStatus.replaceAll('_', ' ') : null} tone={verificationTone(verificationStatus)} description={syntheticFlag || undefined}/>
                </DetailGrid>
            </DetailSection>
        </>;
    }

    // Transformation hubs (default fallback for hubs)
    const outEntries = objEntries(d.output_properties);
    return <>
        <DetailSection title="Transformation pathway and capacity" action={<Badge value={verificationStatus || (d.synthetic ? 'synthetic_demo' : 'unverified')}/>}>
            <DetailGrid columns={3}>
                <DetailItem label="Hub name" value={record.name}/>
                <DetailItem label="Accepted input" value={fmtCategory(record.input_category)}/>
                <DetailItem label="Produced output" value={fmtCategory(record.output_category)}/>
                <DetailItem label="Available input capacity" value={fmtQty(remainingCap)} description={record.capacity != null ? `Capacity: ${num(record.capacity)} t · Reserved: ${num(record.reserved || 0)} t · Completed: ${num(record.completed || 0)} t` : undefined}/>
                <DetailItem label="Yield ratio" value={fmtPctRatio(record.yield_ratio)}/>
                <DetailItem label="Availability" value={d.available === false ? 'Unavailable' : fmtDateRange(d.start_date, d.end_date) || (d.available === true ? 'Available' : null)} tone={d.available === false ? 'bad' : 'default'}/>
            </DetailGrid>
        </DetailSection>

        <DetailSection title="Processing cost, emissions and capability">
            <DetailGrid columns={3}>
                <DetailItem label="Processing cost" value={fmtMoneyPerTonne(record.cost, '/input t')}/>
                <DetailItem label="Processing emissions" value={typeof record.emissions === 'number' ? `${num(record.emissions)} kg CO₂e/input t` : null}/>
                <DetailItem label="Processing capability" value={d.capability}/>
                <DetailItem label="Facility" value={record.facility_id != null ? `Facility #${record.facility_id}` : null}/>
                <DetailItem label="Verification status" value={verificationStatus ? verificationStatus.replaceAll('_', ' ') : null} tone={verificationTone(verificationStatus)} description={syntheticFlag || undefined}/>
            </DetailGrid>
            {provenanceNotes.length > 0 && <DetailList items={provenanceNotes} tone="neutral"/>}
        </DetailSection>

        <DetailSection title="Output properties">
            {outEntries.length ? (
                <DetailGrid columns={3}>
                    {outEntries.map(([k, v]) => <DetailItem key={k} label={prettyLabel(k)} value={fmtPropVal(k, v)}/>)}
                </DetailGrid>
            ) : (
                <DetailList items={[]} emptyText="No output properties recorded."/>
            )}
        </DetailSection>
    </>;
}
const kindTitles: Row = { organisations: 'Organisations', facilities: 'Facilities', materials: 'Material inventory', demands: 'Resource demands', hubs: 'Transformation hubs' };
export function Resources({ kind }: {
    kind: string;
}) { const [search, setSearch] = useState(''), [page, setPage] = useState(0), [edit, setEdit] = useState<Row | null>(null), [view, setView] = useState<Row | null>(null), [error, setError] = useState(''), { user, t } = useApp(); const q = useData(`/resources/${kind}?limit=20&offset=${page * 20}&q=${encodeURIComponent(search)}`); const canCreate = user.role === 'admin' || kind === 'facilities' || (kind === 'materials' && ['generator', 'processor'].includes(user.role)) || (kind === 'demands' && ['consumer', 'processor'].includes(user.role)) || (kind === 'hubs' && user.role === 'processor'); async function archive(r: Row) { try {
    await api(`/resources/${kind}/${r.id}`, { method: 'DELETE' });
    await qc.invalidateQueries();
    setView(null);
}
catch (e) {
    setError((e as Error).message);
} } return <><Title title={t(kindTitles[kind])} subtitle={kind === 'hubs' ? 'Capacity, yield and transformation pathways are part of the allocation model.' : 'Live network directory · quantities are tonnes within the registered availability period.'} action={canCreate && <button className="primary" onClick={() => setEdit({})}><Plus size={17}/> Add {kind === 'facilities' ? 'facility' : kind === 'demands' ? 'demand' : kind === 'materials' ? 'material' : kind === 'hubs' ? 'hub' : 'organisation'}</button>}/>{error && <Notice error>{error}</Notice>}<section className="panel"><div className="toolbar"><div className="search"><Search size={17}/><input aria-label="Search records" placeholder="Search the network…" value={search} onChange={e => { setSearch(e.target.value); setPage(0); }}/></div>{kind === 'materials' && <label className="file-label">Import CSV<input type="file" accept=".csv" onChange={async (e) => { if (!e.target.files?.[0])
    return; const f = new FormData(); f.append('file', e.target.files[0]); try {
    const result = await api('/materials/import', { method: 'POST', body: f });
    setError('');
    await qc.invalidateQueries();
    alert(`Imported ${result.imported} materials`);
}
catch (e) {
    setError((e as Error).message);
} }}/></label>}</div><QueryView query={q}>{d => <><Table rows={d.items} columns={[{ label: 'Name', render: r => <button className="text-button row-title" onClick={() => setView(r)}>{r.name}</button> }, { label: 'Category / sector', render: r => (r.category || r.sector || r.input_category || r.details.city || 'Facility').replaceAll('_', ' ') }, { label: 'Availability', render: r => r.quantity != null ? <><strong>{num(r.quantity - r.reserved - r.completed)} t</strong><small className="block">{r.details.frequency || 'one-time'} · {r.start_date} — {r.end_date}</small></> : r.capacity ? `${num(r.capacity - r.reserved - r.completed)} t input capacity` : r.roles?.join(', ') || 'Registered facility' }, { label: 'Status', render: r => <Badge value={r.details.verification_status || (r.details.synthetic ? 'synthetic_demo' : 'unverified')}/> }, { label: 'Manage', render: r => <button className="secondary" onClick={() => setEdit(r)}>Edit</button> }]}/><div className="pagination"><span>{d.total} records</span><button disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page + 1}</span><button disabled={(page + 1) * 20 >= d.total} onClick={() => setPage(page + 1)}>Next</button></div></>}</QueryView></section>{edit && <ResourceForm kind={kind} record={edit} close={() => setEdit(null)}/>} {view && <Modal title={view.name} close={() => setView(null)}><ResourceDetails kind={kind} record={view}/><JsonDetails label="Raw record details (JSON)" value={view.details}/><Notice>All synthetic properties and processing yields require independent engineering validation.</Notice><button className="danger" onClick={() => archive(view)}>Archive record</button></Modal>}</>; }
export function ResourceForm({ kind, record, close }: {
    kind: string;
    record: Row;
    close: () => void;
}) {
    const { user, t } = useApp(), facilities = useData('/resources/facilities?mine=true'), orgs = useData('/resources/organisations?mine=true'), kb = useData('/knowledge'), [error, setError] = useState(''), [busy, setBusy] = useState(false);
    const draft = kind === 'materials' ? JSON.parse(sessionStorage.getItem('materialDraft') || '{}') : {};
    const d = record.details || {};
    const defaults = { name: '', synthetic: true, facility_id: '', organisation_id: user.organisation_id, quantity: 100, unit: 'tonnes', category: 'rice_husk', sector: 'Agriculture', role: 'generator', start_date: '2026-12-01', end_date: '2026-12-31', frequency: 'one-time', description: '', moisture: '', silica: '', purity: '', price: '', disposal_cost: 0, contamination: 'unknown', verification_status: 'unverified', physical_form: 'solid', storage: '', processing_status: 'unprocessed', restrictions: '', application: '', virgin_cost: 2000, max_cost: 5000, max_distance: 200, priority: 1, latitude: 13.0, longitude: 80.0, city: '', address: '', operating_status: 'active', input_category: 'bagasse', output_category: 'biomass_fuel', capacity: 100, yield_ratio: .8, cost: 300, emissions: 25, capability: '', ...draft, ...record, ...d, ...d.properties, ...Object.fromEntries(['moisture','silica','purity'].flatMap(k=>[['min_'+k,d.requirements?.[k]?.min??''],['max_'+k,d.requirements?.[k]?.max??''],['out_'+k,d.output_properties?.[k]??'']])), alternatives: (d.alternatives || []).join(', ') };
    const { register, handleSubmit } = useForm<Row>({ defaultValues: defaults });
    const field = (name: string, label: string, type = 'text', opts: Row = {}) => <label key={name}>{label}<input type={type} {...register(name)} required={['name', 'quantity', 'start_date', 'end_date', 'latitude', 'longitude'].includes(name)} step={type === 'number' ? 'any' : undefined} {...opts}/></label>;
    const select = (name: string, label: string, options: {
        value: string | number;
        label: string;
    }[]) => <label key={name}>{label}<select aria-label={label} required {...register(name)}>{options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select></label>;
    const catOptions = (kb.data?.materials || []).map((x: Row) => ({ value: x.category, label: x.name }));
    async function save(values: Row) { setBusy(true); try {
        const payload = resourcePayload(kind, values, { ...record, details: { ...draft.details, ...record.details } });
        await api(`/resources/${kind}${record.id ? '/' + record.id : ''}`, { method: record.id ? 'PUT' : 'POST', body: JSON.stringify(payload) });
        sessionStorage.removeItem('materialDraft');
        await qc.invalidateQueries();
        close();
    }
    catch (e) {
        setError((e as Error).message);
    }
    finally {
        setBusy(false);
    } }
    return <Modal title={`${record.id ? 'Edit' : 'Register'} ${kindTitles[kind].toLowerCase()}`} close={close}><form onSubmit={handleSubmit(save)}><div className="form-grid">{field('name', 'Name')}{kind === 'organisations' ? <>{select('sector', 'Sector', ['Agriculture', 'Construction', 'Manufacturing'].map(x => ({ value: x, label: x })))}{select('role', 'Industrial role', ['generator', 'consumer', 'processor'].map(x => ({ value: x, label: x })))}{field('industry_type', 'Industry type')}{field('contact', 'Contact information')}</> : kind === 'facilities' ? <>{select('organisation_id', 'Organisation', (orgs.data?.items || []).map((x: Row) => ({ value: x.id, label: x.name })))}{field('latitude', 'Latitude', 'number', { min: -90, max: 90 })}{field('longitude', 'Longitude', 'number', { min: -180, max: 180 })}{field('city', 'City')}{field('address', 'Address')}{select('operating_status', 'Operating status', ['active', 'inactive'].map(x => ({ value: x, label: x })))}</> : <>{select('facility_id', 'Source facility', [{ value: '', label: 'Select a facility' }, ...(facilities.data?.items || []).map((x: Row) => ({ value: x.id, label: x.name }))])}{kind === 'hubs' ? <>{select('input_category', 'Accepted input', catOptions)}{select('output_category', 'Produced output', catOptions)}{field('capacity', 'Input capacity (t)', 'number', { min: .001 })}{field('yield_ratio', 'Output yield (0–1)', 'number', { min: .001, max: 1 })}{field('cost', 'Processing cost (₹/input t)', 'number', { min: 0 })}{field('emissions', 'Processing emissions (kg CO₂e/input t)', 'number', { min: 0 })}{field('capability', 'Processing capability')}{['moisture','silica','purity'].map(k=>field('out_'+k,'Output '+k+' (%) - blank if unknown','number',{min:0,max:100}))}</> : <>{select('category', 'Material category', catOptions)}{field('quantity', 'Quantity', 'number', { min: .001 })}{select('unit', 'Quantity unit', [{ value: 'tonnes', label: 'Tonnes' }, { value: 'kg', label: 'Kilograms' }])}{field('start_date', 'Available / required from', 'date')}{field('end_date', 'Available / required until', 'date')}{kind === 'materials' ? <>{select('frequency', 'Inventory frequency', [{ value: 'one-time', label: 'One-time inventory' }, { value: 'monthly', label: 'Monthly (one explicit calendar month)' }])}{field('price', 'Price (₹/t)', 'number', { min: 0 })}{field('disposal_cost', 'Avoided disposal cost (₹/t)', 'number', { min: 0 })}{field('moisture', 'Moisture (%) — blank if unknown', 'number', { min: 0, max: 100 })}{field('silica', 'Silica (%) — blank if unknown', 'number', { min: 0, max: 100 })}{field('purity', 'Purity (%) — blank if unknown', 'number', { min: 0, max: 100 })}{select('contamination', 'Contamination status', [{ value: 'unknown', label: 'Unknown — needs review' }, { value: 'none', label: 'Declared none' }, { value: 'tested-clear', label: 'Tested clear (evidence required)' }, { value: 'contaminated', label: 'Contaminated — blocked' }])}{user.role === 'admin' && select('verification_status', 'Simulated evidence status', [{ value: 'unverified', label: 'Unverified' }, { value: 'simulated_reviewed', label: 'Reviewed in simulation (not certification)' }])}{field('physical_form', 'Physical form')}{field('processing_status', 'Processing status')}{field('storage', 'Storage requirements')}{field('restrictions', 'Restrictions')}<label className="full">Description<textarea rows={3} {...register('description')}/></label></> : <>{field('application', 'Intended application', 'text', { required: true, list:'known-applications' })}<datalist id="known-applications">{Object.keys(kb.data?.applications||{}).map(a=><option key={a} value={a}/>)}</datalist><p className="note full">Listed uses are demonstration rules, not safety approvals. Unlisted uses require expert review and cannot enter allocation automatically.</p>{field('alternatives', 'Accepted alternative category codes (comma separated)')}{['moisture','silica','purity'].flatMap(k=>[field('min_'+k,'Minimum '+k+' (%)','number',{min:0,max:100}),field('max_'+k,'Maximum '+k+' (%)','number',{min:0,max:100})])}{field('max_cost', 'Maximum delivered cost (₹/t)', 'number', { min: 0 })}{field('max_distance', 'Maximum distance (km)', 'number', { min: 0 })}{field('virgin_cost', 'Virgin baseline cost (₹/t)', 'number', { min: 0 })}{field('required_processing', 'Required processing capability')}{field('priority', 'Priority', 'number', { min: 1, max: 5 })}</>}</>}</>}</div>{user.role === 'admin' && ['materials', 'demands', 'hubs'].includes(kind) && <label className="check"><input type="checkbox" {...register('synthetic')}/>Explicit synthetic demonstration record (allows simulated planning only)</label>}<p className="note">Unknown properties remain unknown. New participant records require review before simulated optimization. Monthly quantities are limited to one calendar month.</p>{error && <Notice error>{error}</Notice>}<div className="form-actions"><button type="button" onClick={close}>{t('Cancel')}</button><button className="primary" disabled={busy}>{busy ? 'Saving…' : t('Save')}</button></div></form></Modal>;
}
