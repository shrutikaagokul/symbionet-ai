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
import { Logo, Notice, Loading, QueryView, Title, Badge, Metric, Table, JsonDetails, Modal } from '../components/ui';
export function Matching() { const [status, setStatus] = useState(''), [selected, setSelected] = useState<Row | null>(null); const q = useData('/matching?limit=2000&status=' + status); return <><Title title="Find the right resource connections." subtitle="Mandatory technical screening first. Transparent ranking second."/><section className="panel"><div className="toolbar"><h2>Candidate pathways</h2><select aria-label="Screening filter" value={status} onChange={e => setStatus(e.target.value)}><option value="">All screening results</option>{['eligible', 'requires_processing', 'requires_information', 'requires_expert_review', 'incompatible'].map(x => <option key={x}>{x}</option>)}</select></div><QueryView query={q}>{d => <OpportunityTable rows={d.items} onSelect={setSelected}/>}</QueryView></section>{selected && <Recommendation r={selected} close={() => setSelected(null)}/>}</>; }
export function Recommendation({ r, close }: {
    r: Row;
    close: () => void;
}) { const [quantity, setQuantity] = useState(Math.min(10, r.max_input || r.input_quantity)), [error, setError] = useState(''), [success, setSuccess] = useState(false), { user, t } = useApp(); async function request() { try {
    await post('/exchanges', { material_id: r.material_id, demand_id: r.demand_id, hub_id: r.hub_id, input_quantity: quantity });
    await qc.invalidateQueries();
    setSuccess(true);
}
catch (e) {
    setError((e as Error).message);
} } return <Modal title={r.material + ' → ' + r.demand} close={close}><Badge value={r.status}/><div className="metrics compact"><Metric label="Ranking score" value={num(r.score)} unit="/100"/><Metric label="Delivered estimate" value={money(r.cost_per_output)} unit="/t"/><Metric label="Distance" value={num(r.distance_km)} unit="km"/></div><p>{r.distance_type} · {r.required_processing || 'Direct pathway'}</p><h3>Material properties and intended use</h3><p>{r.intended_application}</p><JsonDetails value={{ properties: r.material_properties, requirements: r.demand_requirements, intended_use_screening:r.application_screening }}/><h3>Technical screening</h3>{['passed', 'failed', 'unknown', 'review_reasons', 'required_verification'].map(k => <div key={k}><strong>{k.replaceAll('_', ' ')}</strong><ul>{(r[k] || []).map((v: string) => <li key={v}>{v}</li>)}</ul></div>)}<h3>Score composition</h3>{Object.entries(r.score_breakdown || {}).map(([k, v]: any) => <div className="pulse" key={k}><span>{k}</span><span>{num(v.value * 100)} × {num(v.weight * 100)}% weight</span></div>)}<Notice>{r.warning}</Notice>{r.planning_only ? <Notice>Forecast planning only. Use Smart matching to request an exchange against current screened inventory.</Notice> : success ? <Notice>Exchange requested. Continue in Exchanges & review.</Notice> : <div className="toolbar"><label>Input tonnes<input type="number" min="0.001" max={r.max_input} step="any" value={quantity} onChange={e => setQuantity(+e.target.value)}/></label><button className="primary" disabled={r.status === 'incompatible' || !['admin', 'consumer', 'processor'].includes(user.role) || quantity <= 0} title="Consumers request exchanges against their own demands" onClick={request}>{t('Request exchange')}</button></div>}{error && <Notice error>{error}</Notice>}</Modal>; }
export function OpportunityTable({ rows, onSelect }: {
    rows: Row[];
    onSelect?: (r: Row) => void;
}) { return <Table rows={rows} columns={[{ label: 'Resource → Requirement', render: r => <><strong>{r.material}</strong><small className="block">{r.demand}</small></> }, { label: 'Compatibility', render: r => <div className="score"><strong>{num(r.score)} / 100</strong><span style={{ width: r.score + '%' }}/></div> }, { label: 'Pathway', render: r => <Badge value={r.status}/> }, { label: 'Distance', render: r => num(r.distance_km) + ' km' }, { label: 'Delivered estimate', render: r => money(r.cost_per_output) + '/t' }, { label: 'Details', render: r => onSelect ? <button className="icon-button" aria-label={'Inspect ' + r.material} onClick={() => onSelect(r)}><ArrowUpRight size={18}/></button> : <Link to="/app/matching">Inspect</Link> }]}/>; }
