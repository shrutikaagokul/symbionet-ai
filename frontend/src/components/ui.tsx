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
function isMissingValue(value: unknown): boolean {
    if (value === null || value === undefined) return true;
    if (typeof value === 'string') return value.trim() === '';
    if (Array.isArray(value)) return value.length === 0;
    return false;
}

function safeJsonString(value: unknown, space?: number): string {
    if (value === undefined) return 'Not provided';
    try {
        return JSON.stringify(value, null, space) ?? 'Not provided';
    } catch {
        try {
            return String(value);
        } catch {
            return 'Unserializable value';
        }
    }
}

function renderDetailValue(value: unknown): React.ReactNode {
    if (value === null || value === undefined) return 'Not provided';
    if (typeof value === 'string') return value.trim() === '' ? 'Not provided' : value;
    if (typeof value === 'number') return value;
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (React.isValidElement(value)) return value;
    if (Array.isArray(value)) {
        const cleaned = value.filter(v => {
            if (v === null || v === undefined) return false;
            return typeof v === 'string' ? v.trim() !== '' : true;
        });
        if (!cleaned.length) return 'None listed';
        if (cleaned.every(v => ['string', 'number', 'boolean'].includes(typeof v))) return cleaned.join(', ');
        if (cleaned.every(v => React.isValidElement(v))) return cleaned;
        return safeJsonString(cleaned);
    }
    if (typeof value === 'object') return safeJsonString(value);
    try {
        return String(value);
    } catch {
        return 'Unserializable value';
    }
}

export function DetailSection({ title, subtitle, action, children }: {
    title: string;
    subtitle?: string;
    action?: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <section className="detail-section">
            <div className="detail-section-head">
                <div>
                    <h3>{title}</h3>
                    {subtitle && <p className="muted">{subtitle}</p>}
                </div>
                {action}
            </div>
            <div className="detail-section-body">{children}</div>
        </section>
    );
}

export function DetailGrid({ columns = 3, children }: {
    columns?: 2 | 3 | 4;
    children: React.ReactNode;
}) {
    return <div className={`detail-grid detail-grid-${columns}`}>{children}</div>;
}

export function DetailItem({ label, value, description, tone }: {
    label: string;
    value: React.ReactNode;
    description?: React.ReactNode;
    tone?: 'default' | 'muted' | 'ok' | 'warn' | 'bad';
}) {
    const missing = isMissingValue(value);
    const resolvedTone = missing ? 'muted' : (tone || 'default');
    return (
        <div className={`detail-item detail-item-${resolvedTone}`}>
            <small className="detail-item-label">{label}</small>
            <strong className={'detail-item-value' + (missing ? ' detail-empty' : '')}>{renderDetailValue(value)}</strong>
            {description !== null && description !== undefined && description !== '' && <span className="detail-item-desc">{description}</span>}
        </div>
    );
}

export type DetailListItem = string | {
    label: string;
    detail?: React.ReactNode;
    status?: 'passed' | 'failed' | 'unknown' | 'warning' | 'info' | 'review_required';
};

export function DetailList({ items, emptyText = 'None reported.', tone = 'neutral' }: {
    items?: DetailListItem[] | null;
    emptyText?: string;
    tone?: 'neutral' | 'passed' | 'failed' | 'unknown' | 'warning';
}) {
    const list = (items || []).filter(item => {
        if (typeof item === 'string') return item.trim() !== '';
        return item && item.label && item.label.trim() !== '';
    });
    if (!list.length) return <p className="detail-list-empty">{emptyText}</p>;
    return (
        <ul className="detail-list">
            {list.map((item, idx) => {
                const entry: Exclude<DetailListItem, string> = typeof item === 'string' ? { label: item, status: tone === 'neutral' ? 'info' : tone } : item;
                const itemTone = entry.status || (tone === 'neutral' ? 'info' : tone);
                return (
                    <li key={entry.label + '-' + idx} className={`detail-list-item detail-tone-${itemTone}`}>
                        <span className="detail-list-dot" aria-hidden="true" />
                        <div className="detail-list-content">
                            <span className="detail-list-label">{entry.label}</span>
                            {entry.detail !== null && entry.detail !== undefined && entry.detail !== '' && <small className="detail-list-detail">{entry.detail}</small>}
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}

export function JsonDetails({ value, label = 'Technical details (raw JSON)', defaultOpen = false }: {
    value: unknown;
    label?: string;
    defaultOpen?: boolean;
}) {
    return (
        <details className="json-details" open={defaultOpen || undefined}>
            <summary>{label}</summary>
            <pre className="details">{safeJsonString(value, 2)}</pre>
        </details>
    );
}
export function Modal({ title, close, children }: {
    title: string;
    close: () => void;
    children: React.ReactNode;
}) { const ref = useRef<HTMLDialogElement>(null); useEffect(() => { ref.current?.showModal(); }, []); return <dialog ref={ref} onCancel={e => { e.preventDefault(); close(); }}><div className="modal-head"><h2>{title}</h2><button aria-label="Close dialog" onClick={close}>×</button></div>{children}</dialog>; }
