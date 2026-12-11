import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { api } from './api';
import { translations } from './i18n';
import './styles.css';
import { Context, qc, useData } from './context';
import { Loading, Notice } from './components/ui';
import { NavShell } from './components/NavShell';
import { Auth } from './pages/auth';
import { Dashboard } from './pages/dashboard';
import { Resources } from './pages/resources';
import { Intelligence } from './pages/intelligence';
import { Matching } from './pages/matching';
import { Optimizer } from './pages/optimizer';
import { GraphPage } from './pages/graph';
import { Logistics, Forecasts, Impact } from './pages/insights';
import { Exchanges, Notifications, UserSettings } from './pages/exchanges';
import { Verification, Reports, Admin, Help } from './pages/help';

function App() {
  const user = useData('/auth/me');
  const [lang, setLang] = useState(localStorage.getItem('language') || 'en');

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (!user.data) return;
    let active = true;
    api('/settings')
      .then(s => {
        if (active && s?.language && (s.language === 'en' || s.language === 'ta')) {
          setLang(s.language);
          localStorage.setItem('language', s.language);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user.data?.id]);

  if (user.isPending) return <Loading />;
  if (user.error) return <Auth />;

  const t = (s: string) => (lang === 'ta' ? (translations[s] || s) : s);

  function handleLanguageChange(next: string) {
    setLang(next);
    localStorage.setItem('language', next);
    document.documentElement.lang = next;
    api('/settings?language=' + next, { method: 'PUT' }).catch(() => {});
  }

  return (
    <Context.Provider value={{ user: user.data, lang, t, setLang: handleLanguageChange }}>
      <NavShell onChangeLanguage={handleLanguageChange}>
        <Routes>
          <Route index element={<Dashboard />} />
          {['organisations', 'facilities', 'materials', 'demands', 'hubs'].map(k => (
            <Route key={k} path={k} element={<Resources key={k} kind={k} />} />
          ))}
          <Route path="intelligence" element={<Intelligence />} />
          <Route path="matching" element={<Matching />} />
          <Route path="optimizer" element={<Optimizer />} />
          <Route path="graph" element={<GraphPage />} />
          <Route path="logistics" element={<Logistics />} />
          <Route path="forecasts" element={<Forecasts />} />
          <Route path="impact" element={<Impact />} />
          <Route path="exchanges" element={<Exchanges />} />
          <Route path="verification" element={<Verification />} />
          <Route path="reports" element={<Reports />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="settings" element={<UserSettings />} />
          <Route
            path="admin"
            element={
              user.data.role === 'admin' ? (
                <Admin />
              ) : (
                <section className="panel">
                  <Notice error>Administrator access is required for Workspace Administration.</Notice>
                  <Link className="secondary" to="/app">Return to overview</Link>
                </section>
              )
            }
          />
          <Route path="help" element={<Help />} />
          <Route path="*" element={<Navigate to="/app" />} />
        </Routes>
      </NavShell>
    </Context.Provider>
  );
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <Routes>
          <Route path="/app/*" element={<App />} />
          <Route path="*" element={<Auth />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);
