// App shell: persistent sidebar on desktop, bottom tab bar on phones.
// v1 used a row of identical outline buttons with no "you are here" state
// and hid Alerts from waiters even though the page and API work for them.
import { useEffect, useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchAlerts } from '../api';
import Icon from './Icon';
import { initials } from '../lib/format';
import { useHelp } from './Help';

function useAlertCount(enabled) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!enabled) return undefined;
    let alive = true;
    const load = () => fetchAlerts().then((r) => alive && setCount(r.count)).catch(() => {});
    load();
    const t = setInterval(load, 30000);
    return () => { alive = false; clearInterval(t); };
  }, [enabled]);
  return count;
}

export default function Layout({ children }) {
  const { user, isManager, logout } = useAuth();
  const navigate = useNavigate();
  const alertCount = useAlertCount(!!user);
  const { open: openHelp } = useHelp();

  const items = [
    ...(isManager ? [{ to: '/dashboard', icon: 'chart', label: 'Dashboard' }] : []),
    { to: '/orders', icon: 'orders', label: isManager ? 'All orders' : 'My orders', end: true },
    { to: '/orders/new', icon: 'plus', label: 'New order' },
    { to: '/board', icon: 'board', label: 'Kitchen board' },
    ...(isManager ? [{ to: '/menu', icon: 'book', label: 'Menu' }, { to: '/staff', icon: 'users', label: 'Staff' }] : []),
    { to: '/alerts', icon: 'bell', label: 'Late orders', count: alertCount },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="shell">
      <a href="#main" className="sr-only">Skip to content</a>

      <aside className="sidebar" aria-label="Main navigation">
        <Link to="/" className="brand">
          <span className="brand-mark"><Icon name="utensils" size={18} /></span>
          Restaurant Orders
        </Link>
        <nav className="nav">
          {items.map((it) => (
            <NavLink key={it.to} to={it.to} end={it.end}>
              <Icon name={it.icon} />
              {it.label}
              {it.count > 0 && <span className="count" aria-label={`${it.count} late`}>{it.count}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="who">
            <span className="avatar">{initials(user?.name)}</span>
            <div>
              <div className="who-name">{user?.name}</div>
              <span className="role-chip">{user?.role === 'MANAGER' ? 'Manager' : 'Waiter'}</span>
            </div>
          </div>
          <div className="nav">
            <a href="#help" onClick={(e) => { e.preventDefault(); openHelp(); }} aria-keyshortcuts="?">
              <Icon name="help" /> Help <kbd className="nav-kbd">?</kbd>
            </a>
            <NavLink to="/change-password"><Icon name="user" /> Change password</NavLink>
            <a href="#logout" onClick={(e) => { e.preventDefault(); handleLogout(); }}>
              <Icon name="logout" /> Sign out
            </a>
          </div>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <Link to="/" className="brand">
            <span className="brand-mark"><Icon name="utensils" size={16} /></span>
            Restaurant Orders
          </Link>
          <div className="row" style={{ gap: 8 }}>
            <button className="icon-btn" style={{ color: '#fff' }} onClick={openHelp} aria-label="Help">
              <Icon name="help" />
            </button>
            <span className="avatar" title={`${user?.name} (${user?.role})`} style={{ width: 32, height: 32 }}>{initials(user?.name)}</span>
            <button className="icon-btn" style={{ color: '#fff' }} onClick={handleLogout} aria-label="Sign out">
              <Icon name="logout" />
            </button>
          </div>
        </header>

        <main id="main" className="page">{children}</main>

        <nav className="tabbar" aria-label="Main navigation">
          {items.filter((it) => it.to !== '/menu' && it.to !== '/staff').slice(0, 5).map((it) => (
            <NavLink key={it.to} to={it.to} end={it.end}>
              <Icon name={it.icon} size={22} />
              {it.label.replace('All orders', 'Orders').replace('My orders', 'Orders').replace('Kitchen board', 'Board').replace('Late orders', 'Late')}
              {it.count > 0 && <span className="count">{it.count}</span>}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
