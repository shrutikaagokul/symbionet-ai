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
export function Auth() {
    const [authLang, setAuthLang] = useState(localStorage.getItem('language') || 'en');
    const tr = (s: string) => authLang === 'ta' ? (translations[s] || s) : s;
    const navigate = useNavigate(), [mode, setMode] = useState('login'), [error, setError] = useState(''), [busy, setBusy] = useState(false);
    const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(z.object({ email: z.string().email(), password: z.string().min(10), organisation: z.string().optional(), sector: z.string().optional(), role: z.string().optional() })), defaultValues: { email: 'admin@symbionet.demo', password: 'Demo-Resolute-2026!', organisation: '', sector: 'Agriculture', role: 'generator' } });
    async function submit(v: Row) { setBusy(true); setError(''); try {
        await post('/auth/' + mode, mode === 'login' ? { email: v.email, password: v.password } : v);
        await qc.invalidateQueries();
        navigate('/app');
    }
    catch (e) {
        setError((e as Error).message);
    }
    finally {
        setBusy(false);
    } }
    return <div className="auth-page"><div className="auth-story"><Logo /><div><span className="eyebrow">TEAM RESOLUTE · RE:MAKE 2026</span><h1>One industry’s byproduct.<br /><em>Another’s beginning.</em></h1><p>Discover material potential, connect industrial resources and coordinate a more circular network.</p><div className="flow-art"><span>Generate</span><ArrowRight /><span>Transform</span><ArrowRight /><span>Regenerate</span></div></div><small>Rajalakshmi Engineering College, Chennai · HED8-REIM-937622</small></div><div className="auth-form"><select aria-label="Language" value={authLang} onChange={e => { setAuthLang(e.target.value); localStorage.setItem('language', e.target.value); }}><option value="en">English</option><option value="ta">தமிழ்</option></select><Badge value="simulated_demo"/><h2>{tr(mode === 'login' ? 'Welcome to the network' : 'Join the ecosystem')}</h2><p>Every participant and industrial outcome in this demo is simulated.</p><form onSubmit={handleSubmit(submit)}><label>{tr('Email')}<input type="email" {...register('email')}/></label><label>{tr('Password')}<input type="password" {...register('password')}/></label>{mode === 'register' && <><label>{tr('Organisation')}<input required {...register('organisation')}/></label><label>{tr('Sector')}<select {...register('sector')}><option>Agriculture</option><option>Construction</option><option>Manufacturing</option></select></label><label>{tr('Role')}<select {...register('role')}><option value="generator">Waste generator</option><option value="consumer">Resource consumer</option><option value="processor">Processor</option></select></label></>}{Object.keys(errors).length > 0 && <Notice error>Enter a valid email and a password of at least 10 characters.</Notice>}{error && <Notice error>{error}</Notice>}<button className="primary" disabled={busy}>{tr(busy ? 'Connecting…' : mode === 'login' ? 'Sign in' : 'Register')}<ArrowRight size={17}/></button></form><button className="text-button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>{tr(mode === 'login' ? 'Create an organisation account' : 'Back to sign in')}</button><details><summary>Demo accounts & project background</summary><p>Use admin, generator, consumer, processor or expert @symbionet.demo with password <code>Demo-Resolute-2026!</code>. Expert accounts are simulated reviewers.</p><p>SymbioNet AI is Team Resolute’s RE:IMAGINE 2026 decision-support prototype. The network combines material profiling, screening, mathematical allocation and human review. It does not certify material safety.</p></details></div></div>;
}
