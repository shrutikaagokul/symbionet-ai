import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRightLeft,
  Bell,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronRight,
  Factory,
  FileDown,
  FlaskConical,
  GitBranch,
  HelpCircle,
  LayoutDashboard,
  Leaf,
  LogOut,
  MapPin,
  Menu,
  Network,
  Package,
  Search,
  Settings,
  ShieldCheck,
  Truck,
  User,
  Workflow,
  X,
} from 'lucide-react';
import { api, post } from '../api';
import { qc, type Row, useApp, useData } from '../context';
import { Badge, Logo, SearchInput } from './ui';

export interface NavItem {
  path: string;
  label: string;
  description: string;
  icon: React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  core?: boolean;
  adminOnly?: boolean;
}

export interface NavGroup {
  id: 'overview' | 'ecosystem' | 'intelligence' | 'operations' | 'governance';
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      {
        path: '',
        label: 'Overview',
        description: 'Ecosystem KPIs, balance & activity',
        icon: LayoutDashboard,
      },
    ],
  },
  {
    id: 'ecosystem',
    label: 'Ecosystem',
    items: [
      {
        path: 'organisations',
        label: 'Organisations',
        description: 'Registered industrial participants',
        icon: Factory,
      },
      {
        path: 'facilities',
        label: 'Facilities',
        description: 'Geolocated plants & sites',
        icon: MapPin,
      },
      {
        path: 'materials',
        label: 'Material inventory',
        description: 'Secondary supply streams & CSV import',
        icon: Package,
      },
      {
        path: 'demands',
        label: 'Resource demands',
        description: 'Technical requirements & tolerances',
        icon: ArrowRightLeft,
      },
      {
        path: 'hubs',
        label: 'Transformation hubs',
        description: 'Processing units, yield & capacity',
        icon: Factory,
      },
    ],
  },
  {
    id: 'intelligence',
    label: 'Intelligence',
    items: [
      {
        path: 'intelligence',
        label: 'Material intelligence',
        description: 'Offline NLP & PDF property extraction',
        icon: FlaskConical,
      },
      {
        path: 'matching',
        label: 'Smart matching',
        description: 'Mandatory screening & compatibility score',
        icon: GitBranch,
      },
      {
        path: 'optimizer',
        label: 'Network optimizer',
        description: 'OR-Tools GLOP network allocation',
        icon: Workflow,
        core: true,
      },
      {
        path: 'graph',
        label: 'Knowledge graph',
        description: 'Interactive typed entity network',
        icon: Network,
      },
      {
        path: 'forecasts',
        label: 'Forecasts',
        description: 'Chronological holdout projections',
        icon: ChartNoAxesCombined,
      },
      {
        path: 'impact',
        label: 'Impact',
        description: 'Completed vs. projected impact',
        icon: Leaf,
      },
    ],
  },
  {
    id: 'operations',
    label: 'Operations',
    items: [
      {
        path: 'exchanges',
        label: 'Exchanges & review',
        description: 'Approval lifecycle & reservations',
        icon: ArrowRightLeft,
      },
      {
        path: 'logistics',
        label: 'Logistics',
        description: 'Coordinate schematic & transport cost',
        icon: Truck,
      },
      {
        path: 'reports',
        label: 'Reports',
        description: 'Formula-safe CSV & print exports',
        icon: FileDown,
      },
      {
        path: 'notifications',
        label: 'Notifications',
        description: 'In-app exchange alerts',
        icon: Bell,
      },
    ],
  },
  {
    id: 'governance',
    label: 'Governance',
    items: [
      {
        path: 'verification',
        label: 'Verification',
        description: 'Material checklists & limitations',
        icon: ShieldCheck,
      },
      {
        path: 'settings',
        label: 'Settings',
        description: 'Account identity & language',
        icon: Settings,
      },
      {
        path: 'admin',
        label: 'Administration',
        description: 'Users & audit trail',
        icon: Settings,
        adminOnly: true,
      },
      {
        path: 'help',
        label: 'Help & methodology',
        description: 'Workflows, math & boundaries',
        icon: HelpCircle,
      },
    ],
  },
];

function userInitials(user: Row): string {
  const email = String(user.email || '');
  const local = email.split('@')[0] || user.role || 'SN';
  const parts = local.split(/[._-]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return local.slice(0, 2).toUpperCase();
}

export function NavShell({
  onChangeLanguage,
  children,
}: {
  onChangeLanguage: (next: string) => void;
  children: React.ReactNode;
}) {
  const { user, lang, t } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ kind: string; id: number; label: string; to: string }[]>([]);
  const [searchBusy, setSearchBusy] = useState(false);

  const navBarRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const searchDialogRef = useRef<HTMLDialogElement>(null);

  const notificationsQuery = useData('/notifications');
  const notifications: Row[] = Array.isArray(notificationsQuery.data) ? notificationsQuery.data : [];
  const unreadCount = notifications.filter(n => !n.read).length;

  const visibleGroups = useMemo(
    () =>
      NAV_GROUPS.map(group => ({
        ...group,
        items: group.items.filter(item => !item.adminOnly || user.role === 'admin'),
      })),
    [user.role],
  );

  const activeRoute = useMemo(() => {
    for (const group of visibleGroups) {
      for (const item of group.items) {
        const target = '/app' + (item.path ? '/' + item.path : '');
        if (location.pathname === target) return { group, item };
      }
    }
    return { group: visibleGroups[0], item: visibleGroups[0].items[0] };
  }, [visibleGroups, location.pathname]);

  // Close menus & drawer on route change
  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  // Close dropdowns on outside click and Escape
  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (navBarRef.current && !navBarRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (openMenu) {
          const prevTrigger = triggerRefs.current[openMenu];
          setOpenMenu(null);
          prevTrigger?.focus();
        } else if (mobileOpen) {
          setMobileOpen(false);
        }
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpenMenu(null);
        setSearchOpen(prev => !prev);
      }
    }
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu, mobileOpen]);

  // Lock background body scrolling when mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  // Sync Command Palette native <dialog>
  useEffect(() => {
    const dialog = searchDialogRef.current;
    if (!dialog) return;
    if (searchOpen && !dialog.open) dialog.showModal();
    else if (!searchOpen && dialog.open) dialog.close();
  }, [searchOpen]);

  // Debounced client-side + existing-API global search
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!searchOpen || trimmed.length < 2) {
      setSearchResults([]);
      setSearchBusy(false);
      return;
    }
    let cancelled = false;
    setSearchBusy(true);
    const timer = window.setTimeout(async () => {
      const kinds = ['materials', 'demands', 'organisations', 'facilities', 'hubs'] as const;
      const settled = await Promise.allSettled(
        kinds.map(kind => api(`/resources/${kind}?q=${encodeURIComponent(trimmed)}&limit=4`)),
      );
      if (cancelled) return;
      const next: { kind: string; id: number; label: string; to: string }[] = [];
      settled.forEach((res, idx) => {
        if (res.status === 'fulfilled' && Array.isArray(res.value?.items)) {
          for (const item of res.value.items) {
            next.push({
              kind: kinds[idx],
              id: item.id,
              label: item.name,
              to: `/app/${kinds[idx]}`,
            });
          }
        }
      });
      setSearchResults(next);
      setSearchBusy(false);
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [searchQuery, searchOpen]);

  const matchingRoutes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const allItems = visibleGroups.flatMap(g =>
      g.items.map(item => ({ groupLabel: g.label, ...item })),
    );
    if (!q) return allItems;
    return allItems.filter(
      item =>
        item.label.toLowerCase().includes(q) ||
        t(item.label).toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.groupLabel.toLowerCase().includes(q),
    );
  }, [searchQuery, visibleGroups, t]);

  function handleMenuKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>('a, button:not(:disabled)'),
    );
    if (!items.length) return;
    const idx = items.indexOf(document.activeElement as HTMLElement);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      items[(idx + 1) % items.length].focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      items[(idx - 1 + items.length) % items.length].focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      items[0].focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      items[items.length - 1].focus();
    }
  }

  async function handleLogout() {
    await post('/auth/logout', {});
    qc.clear();
    window.location.href = '/';
  }

  async function markNotificationRead(id: number) {
    try {
      await post(`/notifications/${id}/read`, {});
      await qc.invalidateQueries({ queryKey: ['/notifications'] });
    } catch {
      // Errors surface on dedicated Notifications page
    }
  }

  return (
    <div className="app-shell">
      <div className="topbar-wrap" ref={navBarRef}>
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="menu topbar-menu-btn"
              aria-label="Toggle navigation"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => {
                setOpenMenu(null);
                setMobileOpen(prev => !prev);
              }}
            >
              <Menu size={20} aria-hidden="true" />
            </button>
            <Link to="/app" className="brand-link">
              <Logo />
            </Link>
          </div>

          <nav className="topnav" aria-label="Primary navigation">
            {visibleGroups.map(group => {
              if (group.id === 'overview') {
                const item = group.items[0];
                return (
                  <NavLink
                    key={group.id}
                    to="/app"
                    end
                    className={({ isActive }) =>
                      `topnav-link${isActive ? ' is-active' : ''}`
                    }
                  >
                    <span>{t(item.label)}</span>
                  </NavLink>
                );
              }

              const isGroupActive = activeRoute.group.id === group.id;
              const isOpen = openMenu === group.id;
              const isRightAligned = group.id === 'operations' || group.id === 'governance';

              return (
                <div key={group.id} className="nav-group">
                  <button
                    ref={el => {
                      triggerRefs.current[group.id] = el;
                    }}
                    type="button"
                    className={`topnav-trigger${isGroupActive ? ' is-active' : ''}${isOpen ? ' is-open' : ''}`}
                    aria-expanded={isOpen}
                    aria-haspopup="menu"
                    onClick={() => setOpenMenu(prev => (prev === group.id ? null : group.id))}
                    onKeyDown={e => {
                      if (e.key === 'ArrowDown' && !isOpen) {
                        e.preventDefault();
                        setOpenMenu(group.id);
                      }
                    }}
                  >
                    <span>{group.label}</span>
                    {group.id === 'operations' && unreadCount > 0 && (
                      <span className="nav-count-dot" aria-label={`${unreadCount} unread notifications`} />
                    )}
                    <ChevronDown size={14} aria-hidden="true" className="topnav-chevron" />
                  </button>

                  {isOpen && (
                    <div
                      className={`nav-dropdown${isRightAligned ? ' nav-dropdown-right' : ''}`}
                      role="menu"
                      aria-label={`${group.label} menu`}
                      onKeyDown={handleMenuKeyDown}
                    >
                      {group.items.map(item => {
                        const Icon = item.icon;
                        return (
                          <NavLink
                            key={item.path}
                            to={'/app/' + item.path}
                            end
                            role="menuitem"
                            className={({ isActive }) =>
                              `nav-dropdown-item${isActive ? ' active' : ''}`
                            }
                            onClick={() => setOpenMenu(null)}
                          >
                            <Icon size={16} aria-hidden="true" />
                            <span className="nav-dropdown-text">
                              <span className="nav-dropdown-title">{t(item.label)}</span>
                              <small className="nav-dropdown-desc">{item.description}</small>
                            </span>
                            {item.core && <span className="nav-new">CORE</span>}
                            {item.path === 'notifications' && unreadCount > 0 && (
                              <span className="nav-count">{unreadCount}</span>
                            )}
                          </NavLink>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="topbar-utilities">
            <button
              type="button"
              className="utility-btn search-trigger"
              aria-label="Global search"
              onClick={() => {
                setOpenMenu(null);
                setSearchOpen(true);
              }}
            >
              <Search size={15} aria-hidden="true" />
              <span className="search-trigger-label">Search</span>
              <kbd className="kbd-hint">⌘K</kbd>
            </button>

            <div className="utility-lang">
              <select
                aria-label="Language"
                value={lang}
                onChange={e => onChangeLanguage(e.target.value)}
              >
                <option value="en">EN</option>
                <option value="ta">தமிழ்</option>
              </select>
            </div>

            <div className="nav-group">
              <button
                ref={el => {
                  triggerRefs.current.notifications = el;
                }}
                type="button"
                className={`utility-btn icon-only${openMenu === 'notifications' ? ' is-open' : ''}`}
                aria-label="Notification centre"
                aria-expanded={openMenu === 'notifications'}
                aria-haspopup="menu"
                onClick={() => setOpenMenu(prev => (prev === 'notifications' ? null : 'notifications'))}
              >
                <Bell size={17} aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="utility-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
                )}
              </button>

              {openMenu === 'notifications' && (
                <div
                  className="nav-dropdown nav-dropdown-right utility-popover"
                  role="menu"
                  aria-label="Recent notifications"
                  onKeyDown={handleMenuKeyDown}
                >
                  <div className="popover-head">
                    <strong>{t('Notifications')}</strong>
                    <span className="muted">{unreadCount} unread</span>
                  </div>
                  {notifications.length ? (
                    <div className="popover-list">
                      {notifications.slice(0, 5).map(n => (
                        <div key={n.id} className={`popover-item${n.read ? '' : ' unread'}`}>
                          <Link to="/app/exchanges" onClick={() => setOpenMenu(null)}>
                            {n.message}
                          </Link>
                          <div className="popover-item-meta">
                            <small>{new Date(n.created_at).toLocaleDateString()}</small>
                            {!n.read && (
                              <button
                                type="button"
                                className="text-button"
                                onClick={() => markNotificationRead(n.id)}
                              >
                                Mark read
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="popover-empty">No notifications yet.</p>
                  )}
                  <div className="popover-foot">
                    <Link to="/app/notifications" onClick={() => setOpenMenu(null)}>
                      View all notifications
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <div className="nav-group">
              <button
                ref={el => {
                  triggerRefs.current.profile = el;
                }}
                type="button"
                className={`profile-trigger${openMenu === 'profile' ? ' is-open' : ''}`}
                aria-label="User profile menu"
                aria-expanded={openMenu === 'profile'}
                aria-haspopup="menu"
                onClick={() => setOpenMenu(prev => (prev === 'profile' ? null : 'profile'))}
              >
                <span className="avatar small">{userInitials(user)}</span>
                <span className="profile-meta">
                  <strong>{user.role === 'expert' ? 'Simulated reviewer' : user.role}</strong>
                </span>
                <ChevronDown size={14} aria-hidden="true" />
              </button>

              {openMenu === 'profile' && (
                <div
                  className="nav-dropdown nav-dropdown-right utility-popover"
                  role="menu"
                  aria-label="Account menu"
                  onKeyDown={handleMenuKeyDown}
                >
                  <div className="popover-account">
                    <strong>{user.email}</strong>
                    <small>
                      {user.role === 'expert' ? 'Simulated reviewer' : user.role} · Org #{user.organisation_id}
                    </small>
                  </div>
                  <Link
                    to="/app/settings"
                    role="menuitem"
                    className="nav-dropdown-item"
                    onClick={() => setOpenMenu(null)}
                  >
                    <User size={15} aria-hidden="true" />
                    <span>{t('Settings')}</span>
                  </Link>
                  {user.role === 'admin' && (
                    <Link
                      to="/app/admin"
                      role="menuitem"
                      className="nav-dropdown-item"
                      onClick={() => setOpenMenu(null)}
                    >
                      <Settings size={15} aria-hidden="true" />
                      <span>{t('Administration')}</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    className="nav-dropdown-item logout-item"
                    onClick={handleLogout}
                  >
                    <LogOut size={15} aria-hidden="true" />
                    <span>{t('Logout')}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
      </div>

      <div className="subbar">
        <div className="subbar-inner">
          <div className="breadcrumb" aria-label="Breadcrumb">
            <span>Workspace</span>
            <ChevronRight size={14} aria-hidden="true" />
            {activeRoute.group.id !== 'overview' && (
              <>
                <span>{activeRoute.group.label}</span>
                <ChevronRight size={14} aria-hidden="true" />
              </>
            )}
            <strong>{t(activeRoute.item.label)}</strong>
          </div>
          <div className="subbar-context">
            <span className="subbar-desc">{activeRoute.item.description}</span>
            <span className="cluster-pill" title="Tamil Nadu cluster · Synthetic demonstration">
              <span className="status-dot" aria-hidden="true" />
              Tamil Nadu cluster
            </span>
            <Badge value="demonstration_environment" />
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="mobile-backdrop"
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        id="mobile-nav-drawer"
        className={`mobile-drawer${mobileOpen ? ' open' : ''}`}
        aria-label="Mobile navigation"
        aria-hidden={!mobileOpen}
      >
        <div className="mobile-drawer-head">
          <Link to="/app" className="brand-link" onClick={() => setMobileOpen(false)}>
            <Logo />
          </Link>
          <button
            type="button"
            className="mobile-close-btn"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="cluster">
          <span className="status-dot" aria-hidden="true" /> Tamil Nadu cluster
          <small>Synthetic demonstration</small>
        </div>

        <nav className="mobile-drawer-nav" aria-label="Mobile workspace links">
          {visibleGroups.map(group => (
            <div key={group.id} className="mobile-nav-group">
              <div className="mobile-nav-heading">{group.label}</div>
              {group.items.map(item => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={'/app' + (item.path ? '/' + item.path : '')}
                    end
                    onClick={() => setMobileOpen(false)}
                  >
                    <Icon size={17} aria-hidden="true" />
                    <span>{t(item.label)}</span>
                    {item.core && <span className="nav-new">CORE</span>}
                    {item.path === 'notifications' && unreadCount > 0 && (
                      <span className="nav-count">{unreadCount}</span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-foot">
          <span className="avatar">{userInitials(user)}</span>
          <div>
            <strong>{user.role === 'expert' ? 'Simulated reviewer' : user.role}</strong>
            <small>{user.email}</small>
          </div>
          <button type="button" aria-label="Logout" onClick={handleLogout}>
            <LogOut size={16} aria-hidden="true" />
          </button>
        </div>
      </aside>

      <div className="main-shell">
        <main>
          {children}
          <footer>
            <span>SYMBIONET AI · Connecting Industries. Circulating Resources.</span>
            <span>All industrial data is synthetic. Estimates require expert validation.</span>
          </footer>
        </main>
      </div>

      <dialog
        ref={searchDialogRef}
        className="command-dialog"
        aria-label="Global workspace search"
        onCancel={e => {
          e.preventDefault();
          setSearchOpen(false);
        }}
        onClick={e => {
          if (e.target === searchDialogRef.current) setSearchOpen(false);
        }}
      >
        <div className="modal-head">
          <h2>Jump to workspace or resource</h2>
          <button type="button" aria-label="Close dialog" onClick={() => setSearchOpen(false)}>
            ×
          </button>
        </div>
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search pages, materials, demands, organisations…"
          ariaLabel="Global search query"
        />
        <div className="command-results">
          <div className="command-section-title">Workspace routes</div>
          {matchingRoutes.length ? (
            <div className="command-list">
              {matchingRoutes.slice(0, 8).map(item => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.path}
                    type="button"
                    className="command-item"
                    onClick={() => {
                      setSearchOpen(false);
                      navigate('/app' + (item.path ? '/' + item.path : ''));
                    }}
                  >
                    <Icon size={16} aria-hidden="true" />
                    <span>
                      <strong>{t(item.label)}</strong>
                      <small>{item.groupLabel} · {item.description}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="muted">No matching workspace route.</p>
          )}

          {searchQuery.trim().length >= 2 && (
            <>
              <div className="command-section-title">
                Matching catalog records {searchBusy ? '(searching…)' : ''}
              </div>
              {searchResults.length ? (
                <div className="command-list">
                  {searchResults.map(res => (
                    <button
                      key={`${res.kind}-${res.id}`}
                      type="button"
                      className="command-item"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate(res.to);
                      }}
                    >
                      <Package size={16} aria-hidden="true" />
                      <span>
                        <strong>{res.label}</strong>
                        <small>{res.kind} · #{res.id}</small>
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                !searchBusy && <p className="muted">No catalog records matched.</p>
              )}
            </>
          )}
        </div>
      </dialog>
    </div>
  );
}
