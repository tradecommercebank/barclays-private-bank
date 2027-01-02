import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Icon, type IconName } from '../../components/icons';
import { BRAND } from '../../lib/brand';
import { logout, useCurrentUser } from '../../lib/auth';
import { useBank } from '../../lib/bankStore';

const NAV: [string, IconName, string, string][] = [
  ['/admin', 'home', 'Overview', 'Overview'],
  ['/admin/clients', 'users', 'Clients', 'Clients'],
  ['/admin/callbacks', 'phone', 'Call-back requests', 'Call-backs'],
];

/** Administration shell: client records and the requests that come in. */
export function AdminLayout() {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const bank = useBank();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
  const pending = bank.callbacks.filter((c) => !c.handled).length;

  return (
    <div className="app-shell">
      <div className="utility-bar">
        <div className="utility-inner">
          <span className="hide-sm">Administration · {today}</span>
          <span>{bank.clients.length} client{bank.clients.length === 1 ? '' : 's'} on record</span>
        </div>
      </div>

      <header className="brandbar">
        <div className="brandbar-inner">
          <div className="brand">
            <img src="/logo.svg" alt={BRAND.name} className="brand-logo" />
            <span className="brand-divider" aria-hidden="true" />
            <span className="brand-sub">Administration</span>
          </div>
          <div className="brandbar-user">
            <div className="who">
              <strong>{user?.name ?? 'Administrator'}</strong>
              <span>Full access to client records</span>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={handleLogout}>Log out</button>
          </div>
        </div>
      </header>

      <div className="body-wrap">
        <nav className="sidebar sidebar-admin" aria-label="Administration">
          <div className="sidebar-group-title">Records</div>
          {NAV.map(([to, icon, label, short]) => (
            <NavLink key={to} to={to} end={to === '/admin'} className="nav-item">
              <Icon name={icon} size={18} />
              <span className="nav-long">{label}</span><span className="nav-short">{short}</span>
              {to === '/admin/callbacks' && pending > 0 && <span className="nav-count">{pending}</span>}
            </NavLink>
          ))}
          <div className="sidebar-foot">
            <strong>Administration</strong>
            <span>Changes to client records, accounts and requests are saved in this browser as you go.</span>
          </div>
        </nav>

        <main className="content">
          <Outlet />
        </main>
      </div>

      <footer className="footer">
        <div className="footer-inner">
          <span>© {new Date().getFullYear()} {BRAND.name} · {BRAND.disclaimer}</span>
          <span>Changes are saved to this browser as you go.</span>
        </div>
      </footer>
    </div>
  );
}
