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
export function Exchanges() { const q = useData('/exchanges'), [selected, setSelected] = useState<Row | null>(null), [comment, setComment] = useState(''), [error, setError] = useState(''), { user, t } = useApp(); const allowed: Row = { requested: ['counterparty_accepted', 'rejected', 'cancelled'], counterparty_accepted: ['technical_review', 'cancelled'], technical_review: ['approved', 'information_requested', 'rejected', 'cancelled'], information_requested: ['technical_review', 'cancelled'], approved: ['in_progress', 'cancelled'], in_progress: ['completed', 'cancelled'] }; async function change(status: string) { try {
    await post(`/exchanges/${selected!.id}/transition`, { status, comment });
    await qc.invalidateQueries();
    const fresh = await api('/exchanges');
    setSelected(fresh.find((r: Row) => r.id === selected!.id));
    setComment('');
    setError('');
}
catch (e) {
    setError((e as Error).message);
} } return <><Title title={t('Exchanges & review')} subtitle="A traceable lifecycle from exchange request to simulated expert approval and completion."/><Notice>{user.role === 'expert' ? 'You are a simulated reviewer. Your decision is not engineering certification.' : 'Approval reserves supply, demand and hub capacity atomically. Cancellation releases reservations.'}</Notice><section className="panel"><QueryView query={q}>{d => <Table rows={d} columns={[{ label: 'Exchange', render: r => <button className="text-button row-title" onClick={() => { setSelected(r); setError(''); }}>#{r.id} · {r.snapshot.material}<small className="block">→ {r.snapshot.demand}</small></button> }, { label: 'Input → Output', render: r => `${num(r.input_quantity)} → ${num(r.output_quantity)} t` }, { label: 'Status', render: r => <Badge value={r.status}/> }, { label: 'Created', render: r => new Date(r.created_at).toLocaleDateString() }]}/>}</QueryView></section>{selected && <Modal title={'Exchange #' + selected.id} close={() => setSelected(null)}><Badge value={selected.status}/><p>{selected.snapshot.material} → {selected.snapshot.demand}</p><p>{num(selected.input_quantity)} t input · {num(selected.output_quantity)} t delivered</p><details><summary>Material evidence, constraints and verification requirements</summary><JsonDetails value={selected.snapshot}/></details><Evidence exchange={selected.id}/><h3>Status history</h3><ol className="timeline">{selected.history?.map((h: Row) => <li key={h.id}><strong>{t(h.status)}</strong><small>{new Date(h.created_at).toLocaleString()} · user #{h.user_id}</small><p>{h.comment}</p></li>)}</ol><label>Review / transition comment<textarea value={comment} onChange={e => setComment(e.target.value)} rows={3}/></label><div className="toolbar wrap">{(allowed[selected.status] || []).map((status: string) => { const review = ['approved', 'information_requested', 'rejected'].includes(status); const disabled = user.role !== 'admin' && (review ? user.role !== 'expert' : user.role === 'expert'); return <button key={status} disabled={disabled} title={disabled ? 'This action requires a different role' : ''} onClick={() => change(status)} className={status === 'approved' ? 'primary' : 'secondary'}>{t(status).replaceAll('_', ' ')}</button>; })}</div>{error && <Notice error>{error}</Notice>}</Modal>}</>; }
export function Evidence({ exchange }: {
    exchange: number;
}) { const q = useData(`/exchanges/${exchange}/evidence`), [error, setError] = useState(''); return <section><h3>Supporting material reports</h3>{q.data?.map((d: Row) => <details key={d.id}><summary>{d.name} · uploaded evidence</summary><p>{d.text}</p><JsonDetails value={d.profile}/></details>)}<label className="file-label">Attach technical PDF<input type="file" accept=".pdf" onChange={async (e) => { if (!e.target.files?.[0])
    return; const body = new FormData(); body.append('file', e.target.files[0]); try {
    const doc = await api('/intelligence/document', { method: 'POST', body });
    await post(`/exchanges/${exchange}/evidence?document_id=${doc.document_id}`, {});
    await qc.invalidateQueries();
    setError('');
}
catch (e) {
    setError((e as Error).message);
} }}/></label>{error && <Notice error>{error}</Notice>}</section>; }
export function Notifications() { const q = useData('/notifications'); return <><Title title="Your network activity." subtitle="In-app exchange updates for your organisation and review role."/><QueryView query={q}>{d => <section className="panel"><Table rows={d} columns={[{ label: 'Update', render: r => <Link to="/app/exchanges">{r.message}</Link> }, { label: 'Time', render: r => new Date(r.created_at).toLocaleString() }, { label: 'Read status', render: r => r.read ? <Badge value="read"/> : <button onClick={async () => { await post(`/notifications/${r.id}/read`, {}); await qc.invalidateQueries(); }}>Mark read</button> }]}/></section>}</QueryView></>; }
export function UserSettings() { const q = useData('/settings'); return <><Title title="Your workspace preferences." subtitle="Account identity and language preferences."/><QueryView query={q}>{d => <section className="panel"><div className="detail-grid"><div><small>Email</small><strong>{d.user.email}</strong></div><div><small>Role</small><strong>{d.user.role}</strong></div><div><small>Organisation</small><strong>#{d.user.organisation_id}</strong></div></div><p>Use the language selector in the top bar to switch English or Tamil. Your choice is saved locally and to your account. Technical methodology remains in English.</p><p className="note">Expert accounts are simulated reviewers. Contact your platform administrator for account access changes.</p></section>}</QueryView></>; }
