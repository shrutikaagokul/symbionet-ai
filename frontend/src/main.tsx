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
import { api, post, num, money, resourcePayload } from './api';
import { translations } from './i18n';
import './styles.css';
import { type Row, qc, Context, useData } from './context';
import { Logo, Notice, Loading, QueryView, Title, Badge, Metric, Table, JsonDetails, Modal } from './components/ui';
import { Auth } from './pages/auth';
import { Dashboard } from './pages/dashboard';
import { Resources, ResourceForm } from './pages/resources';
import { Intelligence } from './pages/intelligence';
import { Matching, Recommendation, OpportunityTable } from './pages/matching';
import { Optimizer } from './pages/optimizer';
import { Graph, GraphPage } from './pages/graph';
import { LogisticsMap, Logistics, Forecasts, Impact } from './pages/insights';
import { Exchanges, Evidence, Notifications, UserSettings } from './pages/exchanges';
import { Verification, Reports, Admin, Help } from './pages/help';
const nav = [['', 'Overview', LayoutDashboard], ['organisations', 'Organisations', Factory], ['facilities', 'Facilities', MapPin], ['materials', 'Material inventory', Package], ['intelligence', 'Material intelligence', FlaskConical], ['demands', 'Resource demands', ArrowRightLeft], ['matching', 'Smart matching', GitBranch], ['optimizer', 'Network optimizer', Workflow], ['graph', 'Knowledge graph', Network], ['hubs', 'Transformation hubs', Factory], ['logistics', 'Logistics', Truck], ['forecasts', 'Forecasts', ChartNoAxesCombined], ['impact', 'Impact', Leaf], ['exchanges', 'Exchanges & review', ArrowRightLeft], ['verification', 'Verification', ShieldCheck], ['reports', 'Reports', FileDown], ['notifications', 'Notifications', Bell], ['settings', 'Settings', Settings], ['admin', 'Administration', Settings], ['help', 'Help & methodology', HelpCircle]] as const;
function App() { const user = useData('/auth/me'), [lang, setLang] = useState(localStorage.getItem('language') || 'en'), [open, setOpen] = useState(false), location = useLocation(); useEffect(() => setOpen(false), [location.pathname]); if (user.isPending)
    return <Loading />; if (user.error)
    return <Auth />; const t = (s: string) => lang === 'ta' ? (translations[s] || s) : s; return <Context.Provider value={{ user: user.data, lang, t }}><div className="shell"><aside className={open ? 'open' : ''}><Link to="/app" className="brand-link"><Logo /></Link><div className="cluster"><span className="status-dot"/> Tamil Nadu cluster <small>Synthetic demonstration</small></div><nav>{nav.filter(([path]) => path !== 'admin' || user.data.role === 'admin').map(([path, label, Icon]) => <NavLink key={path} to={'/app' + (path ? '/' + path : '')} end><Icon size={18}/><span>{t(label)}</span>{path === 'optimizer' && <span className="nav-new">CORE</span>}</NavLink>)}</nav><div className="sidebar-foot"><span className="avatar">{user.data.role.slice(0, 2).toUpperCase()}</span><div><strong>{user.data.role === 'expert' ? 'Simulated reviewer' : user.data.role}</strong><small>Team Resolute workspace</small></div><button aria-label="Logout" onClick={async () => { await post('/auth/logout', {}); qc.clear(); window.location.href = '/'; }}><LogOut size={16}/></button></div></aside><div className="main-shell"><header><div className="breadcrumb"><button className="menu" aria-label="Toggle navigation" onClick={() => setOpen(!open)}><Menu size={20}/></button><span>Workspace</span><ChevronRight size={14}/><strong>{t(nav.find(([p]) => location.pathname === '/app' + (p ? '/' + p : ''))?.[1] || 'Overview')}</strong></div><div className="header-right"><Badge value="demonstration_environment"/><select aria-label="Language" value={lang} onChange={e => { setLang(e.target.value); localStorage.setItem('language', e.target.value); document.documentElement.lang = e.target.value; api('/settings?language=' + e.target.value, { method: 'PUT' }).catch(() => { }); }}><option value="en">EN</option><option value="ta">தமிழ்</option></select><span className="avatar small">TR</span></div></header><main><Routes><Route index element={<Dashboard />}/>{['organisations', 'facilities', 'materials', 'demands', 'hubs'].map(k => <Route key={k} path={k} element={<Resources key={k} kind={k}/>}/>)}<Route path="intelligence" element={<Intelligence />}/><Route path="matching" element={<Matching />}/><Route path="optimizer" element={<Optimizer />}/><Route path="graph" element={<GraphPage />}/><Route path="logistics" element={<Logistics />}/><Route path="forecasts" element={<Forecasts />}/><Route path="impact" element={<Impact />}/><Route path="exchanges" element={<Exchanges />}/><Route path="verification" element={<Verification />}/><Route path="reports" element={<Reports />}/><Route path="notifications" element={<Notifications />}/><Route path="settings" element={<UserSettings />}/><Route path="admin" element={<Admin />}/><Route path="help" element={<Help />}/><Route path="*" element={<Navigate to="/app"/>}/></Routes><footer>SYMBIONET AI <span>Connecting Industries. Circulating Resources.</span><span>All industrial data is synthetic. Estimates require expert validation.</span></footer></main></div></div></Context.Provider>; }
createRoot(document.getElementById('root')!).render(<React.StrictMode><QueryClientProvider client={qc}><BrowserRouter><Routes><Route path="/app/*" element={<App />}/><Route path="*" element={<Auth />}/></Routes></BrowserRouter></QueryClientProvider></React.StrictMode>);
