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
export function Logo() { return <span className="brand"><svg width="32" height="32" viewBox="0 0 40 40" aria-hidden="true"><path d="M30 8A14 14 0 1 0 33 29M10 32A14 14 0 1 0 7 11" fill="none" stroke="currentColor" strokeWidth="3"/><circle cx="30" cy="8" r="4" fill="#cfad70"/><circle cx="10" cy="32" r="4" fill="#79c3a5"/><path d="M13 20h14m-7-7v14" stroke="currentColor" strokeWidth="2"/></svg><span>SymbioNet <b>AI</b><small>INDUSTRIAL SYMBIOSIS</small></span></span>; }
export function Notice({ children, error = false }: {
    children: React.ReactNode;
    error?: boolean;
}) { return <div role={error ? 'alert' : 'status'} className={'notice ' + (error ? 'error' : '')}>{children}</div>; }
export function Loading() { return <div className="loading">Loading live workspace data…</div>; }
export function QueryView({ query, children }: {
    query: any;
    children: (data: any) => React.ReactNode;
}) { return query.isPending ? <Loading /> : query.error ? <Notice error>{query.error.message}</Notice> : <>{children(query.data)}</>; }
export function Title({ eyebrow = 'INTELLIGENT INDUSTRIAL ECOSYSTEM', title, subtitle, action }: {
    eyebrow?: string;
    title: string;
    subtitle: string;
    action?: React.ReactNode;
}) { return <div className="page-title"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>; }
export function Badge({ value }: {
    value: string;
}) { return <span className={'badge ' + (/incompatible|rejected|cancelled/.test(value) ? 'red' : /information|review|processing/.test(value) ? 'amber' : '')}>{value.replaceAll('_', ' ')}</span>; }
export function Metric({ label, value, unit, note }: {
    label: string;
    value: string;
    unit?: string;
    note?: string;
}) { return <div className="metric"><span>{label}</span><strong>{value} <small>{unit}</small></strong>{note && <p>{note}</p>}</div>; }
export function Table({ rows, columns }: {
    rows: Row[];
    columns: {
        label: string;
        render: (r: Row) => React.ReactNode;
    }[];
}) { return <div className="table-wrap"><table><thead><tr>{columns.map(c => <th key={c.label}>{c.label}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={r.id || i}>{columns.map(c => <td key={c.label}>{c.render(r)}</td>)}</tr>)}</tbody></table>{!rows.length && <div className="empty">No records yet. Add a record or adjust your filters.</div>}</div>; }
export function JsonDetails({ value }: {
    value: unknown;
}) { return <pre className="details">{JSON.stringify(value, null, 2)}</pre>; }
export function Modal({ title, close, children }: {
    title: string;
    close: () => void;
    children: React.ReactNode;
}) { const ref = useRef<HTMLDialogElement>(null); useEffect(() => { ref.current?.showModal(); }, []); return <dialog ref={ref} onCancel={e => { e.preventDefault(); close(); }}><div className="modal-head"><h2>{title}</h2><button aria-label="Close dialog" onClick={close}>×</button></div>{children}</dialog>; }
