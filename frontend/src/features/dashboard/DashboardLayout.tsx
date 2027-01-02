import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Icon, type IconName } from '../../components/icons';
import { BRAND } from '../../lib/brand';
import CallbackLink from '../../components/CallbackRequestModal';
import { logout, useCurrentUser } from '../../lib/auth';
import { clientById } from '../../lib/bankStore';

const NAV: [string, IconName, string, string][] = [
  ['/dashboard', 'home', 'Overview', 'Overview'],
  ['/dashboard/accounts', 'wallet', 'Accounts', 'Accounts'],
  ['/dashboard/payments', 'transfer', 'Payments', 'Payments'],
  ['/dashboard/payees', 'users', 'Payees', 'Payees'],
  ['/dashboard/cards', 'card', 'Cards', 'Cards'],
  ['/dashboard/documents', 'document', 'Documents', 'Documents'],
  ['/dashboard/profile', 'user', 'Profile & security', 'Profile'],
];

function readableYear(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : String(d.getFullYear());
}

/** Signed-in client shell: utility strip, brand header, side navigation, routed content, footer. */
export function DashboardLayout() {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const client = clientById(user?.clientId);
  const displayName = client ? `${client.title} ${client.firstName} ${client.lastName}`.trim() : user?.name ?? '';
  const initials = client
    ? `${client.firstName.charAt(0)}${(client.lastName.trim().split(/\s+/).pop() ?? '').charAt(0)}`.toUpperCase()
    : '';

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <div className="app-shell">
      <div className="utility-bar">
        <div className="utility-inner">
          <span className="hide-sm">Signed in · {today}</span>
          <CallbackLink />
        </div>
      </div>

      <header className="brandbar">
        <div className="brandbar-inner">
          <div className="brand">
            <img src="/logo.svg" alt={BRAND.name} className="brand-logo" />
            <span className="brand-divider" aria-hidden="true" />
            <span className="brand-sub">Internet Banking</span>
          </div>
          <div className="brandbar-user">
            <div className="who">
              <strong>{client ? `Welcome back, ${client.firstName}` : displayName}</strong>
              <span>{client ? client.segment : 'Private Banking'}</span>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={handleLogout}>Log out</button>
          </div>
        </div>
      </header>

      <div className="body-wrap">
        <nav className="sidebar" aria-label="Internet banking">
          {client && (
            <div className="sidebar-client">
              <span className="sidebar-avatar" aria-hidden="true">{initials}</span>
              <span className="sidebar-client-info">
                <strong>{client.firstName} {client.lastName}</strong>
                <span>{client.segment} · since {readableYear(client.clientSince)}</span>
              </span>
            </div>
          )}
          <div className="sidebar-group-title">Banking</div>
          {NAV.map(([to, icon, label, short]) => (
            <NavLink key={to} to={to} end={to === '/dashboard'} className="nav-item">
              <Icon name={icon} size={18} />
              <span className="nav-long">{label}</span><span className="nav-short">{short}</span>
            </NavLink>
          ))}
          <div className="sidebar-foot">
            <strong>Need a hand?</strong>
            <span>
              {client?.relationshipManager
                ? `Your relationship manager is ${client.relationshipManager}.`
                : 'Your relationship team is here to help.'}
            </span>
            <span className="sidebar-foot-email">{BRAND.email}</span>
            <Link to="/dashboard/contact">Request a callback</Link>
          </div>
        </nav>

        <main className="content">
          <Outlet />
        </main>
      </div>

      <footer className="footer">
        <div className="footer-inner">
          <span>© {new Date().getFullYear()} {BRAND.name} · {BRAND.disclaimer}</span>
          {client && (
            <span>Relationship manager: {client.relationshipManager}</span>
          )}
        </div>
      </footer>
    </div>
  );
}
