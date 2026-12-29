import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Icon, IconName } from '../../components/icons';
import { DemoBanner } from '../../components/ui';
import { BRAND } from '../../lib/brand';
import CallbackLink from '../../components/CallbackRequestModal';
import { authApi } from '../../lib/services';

const NAV: [string, IconName, string, string][] = [
  ['/dashboard', 'home', 'Account Summary', 'Summary'],
  ['/dashboard/transfer', 'transfer', 'Fund Transfer', 'Transfer'],
  ['/dashboard/transactions', 'history', 'Transaction History', 'History'],
  ['/dashboard/contact', 'phone', 'Contact Bank', 'Contact'],
];

/**
 * Authenticated internet-banking shell: utility strip, brand header, left navigation,
 * routed content, and footer.
 */
export function DashboardLayout({ onLogout }: { onLogout: () => void }) {
  const navigate = useNavigate();

  async function handleLogout() {
    await authApi.logout(); // Requirement 13.6
    onLogout();
    navigate('/', { replace: true }); // return to the public landing page
  }

  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <div className="app-shell">
      <DemoBanner />
      <div className="utility-bar">
        <div className="utility-inner">
          <span className="hide-sm">Signed in · {today}</span>
          <CallbackLink />
        </div>
      </div>

      <header className="brandbar">
        <div className="brandbar-inner">
          <div className="brand">
            <img src="/favicon.svg" alt="" className="brand-mark" />
            <span className="brand-name">
              <strong>{BRAND.name}</strong>
              <span>Internet Banking</span>
            </span>
          </div>
          <div className="brandbar-user">
            <div className="who">
              <strong>Welcome</strong>
              <span>Personal Banking</span>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={handleLogout}>Log Out</button>
          </div>
        </div>
      </header>

      <div className="body-wrap">
        <nav className="sidebar" aria-label="Internet banking">
          <div className="sidebar-group-title">Main Menu</div>
          {NAV.map(([to, icon, label, short]) => (
            <NavLink key={to} to={to} end={to === '/dashboard'} className="nav-item">
              <Icon name={icon} size={18} />
              <span className="nav-long">{label}</span><span className="nav-short">{short}</span>
            </NavLink>
          ))}
        </nav>

        <main className="content">
          <Outlet />
        </main>
      </div>

      <footer className="footer">
        <div className="footer-inner">
          <span>© {new Date().getFullYear()} {BRAND.name} demonstration build</span>
          <span>Not a real bank</span>
        </div>
      </footer>
    </div>
  );
}
