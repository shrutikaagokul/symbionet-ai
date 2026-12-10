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
export function Intelligence() { const [text, setText] = useState('Rice husk from a rice mill. Available quantity: 500 tonnes. Moisture content: 8%. Silica: 65%. All values are synthetic demonstration inputs.'), [result, setResult] = useState<Row | null>(null), [error, setError] = useState(''), [busy, setBusy] = useState(false); const navigate = useNavigate(); async function analyze() { setBusy(true); setError(''); try {
    setResult(await post('/intelligence/profile', { text }));
}
catch (e) {
    setError((e as Error).message);
}
finally {
    setBusy(false);
} } return <><Title title="From description to material intelligence." subtitle="Extract explicit properties, trace their source and review what remains unknown."/><div className="two-col"><section className="panel"><h2>Original material evidence</h2><label>Material description<textarea rows={12} value={text} onChange={e => setText(e.target.value)}/></label><div className="toolbar"><button className="primary" disabled={busy} onClick={analyze}><FlaskConical size={17}/>{busy ? 'Analyzing…' : 'Analyze material'}</button><label className="file-label">Upload technical PDF<input type="file" accept=".pdf" onChange={async (e) => { if (!e.target.files?.[0])
    return; setBusy(true); const f = new FormData(); f.append('file', e.target.files[0]); try {
    const r = await api('/intelligence/document', { method: 'POST', body: f });
    setResult(r);
    setText(r.original_text);
    setError('');
}
catch (e) {
    setError((e as Error).message);
}
finally {
    setBusy(false);
} }}/></label></div><p className="note">Text-based PDFs only · up to 5 MB / 50 pages. Scanned documents require manual entry.</p></section><section className="panel"><h2>Structured profile</h2>{result ? <><Badge value={result.category}/><p className="muted">{result.method}</p><Table rows={result.properties} columns={[{ label: 'Property', render: r => r.property }, { label: 'Extracted value', render: r => r.value + ' ' + r.unit }, { label: 'Evidence', render: r => <><q>{r.source_text}</q><small className="block">{r.source} · unconfirmed</small></> }]}/><p>Missing: {result.missing.join(', ') || 'No tracked properties missing'}</p><Notice>{result.warning}</Notice><h3>Similarity suggestions</h3>{result.suggestions.map((s: Row) => <div className="pulse" key={s.category}><span>{s.category.replaceAll('_', ' ')}</span><span>{num(s.similarity * 100)} / 100</span></div>)}<button className="primary" onClick={() => { const draft: Row = { name: result.category.replaceAll('_', ' '), category: result.category, description: text, details: { document_id: result.document_id, extraction: result.properties.map((p: Row) => ({ ...p, review_status: 'user_confirmed_on_save' })) } }; result.properties.forEach((p: Row) => draft[p.property] = p.value); sessionStorage.setItem('materialDraft', JSON.stringify(draft)); navigate('/app/materials'); }}>Review and correct in registration <ArrowRight size={17}/></button></> : <div className="empty">Analyze a description to inspect extracted values and source evidence.</div>}</section></div>{error && <Notice error>{error}</Notice>}</>; }
