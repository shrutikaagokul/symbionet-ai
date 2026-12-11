import React, { useEffect, useId, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Info, Search, X } from 'lucide-react';
import { type Row } from '../context';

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

/* ==========================================================================
   Stage 2B Reusable Component Foundation
   ========================================================================== */

export interface SearchInputProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    ariaLabel?: string;
    disabled?: boolean;
    className?: string;
    id?: string;
}

export function SearchInput({
    value,
    onChange,
    placeholder = 'Search…',
    ariaLabel = 'Search records',
    disabled = false,
    className = '',
    id,
}: SearchInputProps) {
    return (
        <div className={`search${className ? ' ' + className : ''}`}>
            <Search size={16} aria-hidden="true" />
            <input
                id={id}
                type="search"
                aria-label={ariaLabel}
                placeholder={placeholder}
                value={value}
                disabled={disabled}
                onChange={e => onChange(e.target.value)}
                onKeyDown={e => {
                    if (e.key === 'Escape' && value) {
                        e.stopPropagation();
                        onChange('');
                    }
                }}
            />
            {value && !disabled && (
                <button
                    type="button"
                    className="icon-button search-clear"
                    aria-label="Clear search"
                    onClick={() => onChange('')}
                >
                    <X size={14} aria-hidden="true" />
                </button>
            )}
        </div>
    );
}

export interface FilterBarProps {
    title?: React.ReactNode;
    children?: React.ReactNode;
    actions?: React.ReactNode;
    className?: string;
}

export function FilterBar({ title, children, actions, className = '' }: FilterBarProps) {
    return (
        <div className={`toolbar filter-bar${className ? ' ' + className : ''}`}>
            <div className="filter-bar-group">
                {title}
                {children}
            </div>
            {actions && <div className="filter-bar-actions">{actions}</div>}
        </div>
    );
}

export interface PaginationProps {
    page: number;
    total: number;
    pageSize?: number;
    onPageChange: (nextPage: number) => void;
    itemLabel?: string;
    disabled?: boolean;
}

export function Pagination({
    page,
    total,
    pageSize = 20,
    onPageChange,
    itemLabel = 'records',
    disabled = false,
}: PaginationProps) {
    const safePageSize = Math.max(1, pageSize);
    const totalPages = Math.max(1, Math.ceil(total / safePageSize));
    const currentPage = Math.min(Math.max(0, page), totalPages - 1);
    const canPrev = !disabled && currentPage > 0;
    const canNext = !disabled && currentPage + 1 < totalPages;

    return (
        <nav className="pagination" aria-label="Pagination">
            <span>{total} {itemLabel}</span>
            <button
                type="button"
                className="secondary"
                disabled={!canPrev}
                onClick={() => onPageChange(currentPage - 1)}
                aria-label="Previous page"
            >
                <ChevronLeft size={15} aria-hidden="true" />
                Previous
            </button>
            <span aria-current="page">Page {currentPage + 1} of {totalPages}</span>
            <button
                type="button"
                className="secondary"
                disabled={!canNext}
                onClick={() => onPageChange(currentPage + 1)}
                aria-label="Next page"
            >
                Next
                <ChevronRight size={15} aria-hidden="true" />
            </button>
        </nav>
    );
}

export interface ConfirmDialogProps {
    open: boolean;
    title: string;
    description?: React.ReactNode;
    confirmLabel?: string;
    cancelLabel?: string;
    tone?: 'default' | 'danger';
    busy?: boolean;
    onConfirm: () => void | Promise<void>;
    onCancel: () => void;
}

export function ConfirmDialog({
    open,
    title,
    description,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    tone = 'default',
    busy = false,
    onConfirm,
    onCancel,
}: ConfirmDialogProps) {
    const ref = useRef<HTMLDialogElement>(null);
    const titleId = useId();
    const descId = useId();

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        else if (!open && dialog.open) dialog.close();
    }, [open]);

    if (!open) return null;

    return (
        <dialog
            ref={ref}
            className="confirm-dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descId : undefined}
            onCancel={e => {
                e.preventDefault();
                if (!busy) onCancel();
            }}
        >
            <div className="modal-head">
                <h2 id={titleId}>{title}</h2>
                <button type="button" aria-label="Close dialog" disabled={busy} onClick={onCancel}>×</button>
            </div>
            {description && <div id={descId} className="confirm-body">{description}</div>}
            <div className="form-actions confirm-actions">
                <button type="button" className="secondary" disabled={busy} onClick={onCancel}>
                    {cancelLabel}
                </button>
                <button
                    type="button"
                    className={tone === 'danger' ? 'secondary danger' : 'primary'}
                    disabled={busy}
                    onClick={onConfirm}
                >
                    {busy ? 'Working…' : confirmLabel}
                </button>
            </div>
        </dialog>
    );
}

export interface TooltipInfoProps {
    text: string;
    label?: string;
    id?: string;
}

export function TooltipInfo({
    text,
    label = 'More information',
    id,
}: TooltipInfoProps) {
    const generatedId = useId();
    const tooltipId = id || generatedId;
    const [open, setOpen] = useState(false);
    const wrapRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        if (!open) return;
        function handlePointerDown(event: MouseEvent) {
            if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        }
        document.addEventListener('mousedown', handlePointerDown);
        return () => document.removeEventListener('mousedown', handlePointerDown);
    }, [open]);

    return (
        <span
            ref={wrapRef}
            className="tooltip-wrap"
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
        >
            <button
                type="button"
                className="icon-button tooltip-trigger"
                aria-label={label}
                aria-expanded={open}
                aria-describedby={open ? tooltipId : undefined}
                onClick={() => setOpen(prev => !prev)}
                onFocus={() => setOpen(true)}
                onBlur={e => {
                    if (!wrapRef.current?.contains(e.relatedTarget as Node)) setOpen(false);
                }}
                onKeyDown={e => {
                    if (e.key === 'Escape') {
                        e.stopPropagation();
                        setOpen(false);
                    }
                }}
            >
                <Info size={14} aria-hidden="true" />
            </button>
            {open && (
                <span id={tooltipId} role="tooltip" className="tooltip-bubble">
                    {text}
                </span>
            )}
        </span>
    );
}

export interface SkeletonProps {
    width?: string | number;
    height?: string | number;
    variant?: 'text' | 'heading' | 'card' | 'row';
    className?: string;
}

export function Skeleton({
    width,
    height,
    variant = 'text',
    className = '',
}: SkeletonProps) {
    const style: React.CSSProperties = {};
    if (width !== undefined) style.width = width;
    if (height !== undefined) style.height = height;
    return <span aria-hidden="true" className={`skeleton skeleton-${variant}${className ? ' ' + className : ''}`} style={style} />;
}

export interface SkeletonGroupProps {
    variant?: 'table' | 'cards' | 'page';
    count?: number;
    label?: string;
}

export function SkeletonGroup({
    variant = 'table',
    count = 4,
    label = 'Loading content…',
}: SkeletonGroupProps) {
    const items = Array.from({ length: Math.max(1, count) });
    return (
        <div role="status" aria-busy="true" aria-label={label} className={`skeleton-group skeleton-group-${variant}`}>
            {variant === 'cards' && (
                <div className="metrics">
                    {items.map((_, i) => (
                        <div key={i} className="metric skeleton-box">
                            <Skeleton width="48%" variant="text" />
                            <Skeleton width="65%" height={30} variant="heading" />
                            <Skeleton width="72%" variant="text" />
                        </div>
                    ))}
                </div>
            )}
            {variant === 'table' && (
                <div className="skeleton-table">
                    {items.map((_, i) => (
                        <Skeleton key={i} width="100%" variant="row" />
                    ))}
                </div>
            )}
            {variant === 'page' && (
                <div className="skeleton-page">
                    <Skeleton width="38%" height={28} variant="heading" />
                    <Skeleton width="64%" variant="text" />
                    <div className="metrics">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="metric skeleton-box">
                                <Skeleton width="50%" variant="text" />
                                <Skeleton width="60%" height={28} variant="heading" />
                            </div>
                        ))}
                    </div>
                    <div className="panel">
                        {items.map((_, i) => (
                            <Skeleton key={i} width="100%" variant="row" />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export interface ChartCardProps {
    title: string;
    description?: string;
    actions?: React.ReactNode;
    loading?: boolean;
    error?: string | null;
    empty?: boolean;
    emptyText?: string;
    children?: React.ReactNode;
    className?: string;
}

export function ChartCard({
    title,
    description,
    actions,
    loading = false,
    error = null,
    empty = false,
    emptyText = 'No chart data available for this selection.',
    children,
    className = '',
}: ChartCardProps) {
    return (
        <section className={`panel chart-card${className ? ' ' + className : ''}`}>
            <div className="section-head chart-card-head">
                <div>
                    <h2>{title}</h2>
                    {description && <p className="muted chart-card-desc">{description}</p>}
                </div>
                {actions && <div className="chart-card-actions">{actions}</div>}
            </div>
            <div className="chart-card-body">
                {loading ? (
                    <SkeletonGroup variant="table" count={3} label={`Loading ${title}`} />
                ) : error ? (
                    <Notice error>{error}</Notice>
                ) : empty ? (
                    <div className="empty">{emptyText}</div>
                ) : (
                    children
                )}
            </div>
        </section>
    );
}
