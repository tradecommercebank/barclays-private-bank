import { useEffect, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import './app.css';
import { homeForRole, useCurrentUser } from './lib/auth';
import { processDue } from './lib/bankStore';
import Landing from './features/landing/Landing';
import LogIn from './features/landing/LogIn';
import { LoginPage } from './features/auth/LoginPage';
import { DashboardLayout } from './features/dashboard/DashboardLayout';
import { DashboardHome } from './features/dashboard/DashboardHome';
import { AccountsPage } from './features/dashboard/AccountsPage';
import { AccountHistory } from './features/dashboard/AccountHistory';
import { PaymentsPage } from './features/dashboard/PaymentsPage';
import { PayeesPage } from './features/dashboard/PayeesPage';
import { CardsPage } from './features/dashboard/CardsPage';
import { DocumentsPage } from './features/dashboard/DocumentsPage';
import { ProfilePage } from './features/dashboard/ProfilePage';
import { DashboardContactPage } from './features/contact/ContactPage';
import { PublicContactPage } from './features/contact/PublicContactPage';
import { AdminLayout } from './features/admin/AdminLayout';
import { AdminOverview } from './features/admin/AdminOverview';
import { AdminClients } from './features/admin/AdminClients';
import { AdminClientEditor } from './features/admin/AdminClientEditor';
import { AdminCallbacks } from './features/admin/AdminCallbacks';

const TITLES: [RegExp, string][] = [
  [/^\/$/, 'Barclays Private Bank and Wealth Management'],
  [/^\/support-and-information\/log-in$|^\/log-in$/, 'Log in · Barclays Private Bank'],
  [/^\/login$/, 'Private Bank online · Sign in'],
  [/^\/contact$/, 'Contact us · Barclays Private Bank'],
  [/^\/dashboard$/, 'Overview · Private Bank online'],
  [/^\/dashboard\/accounts$/, 'Accounts · Private Bank online'],
  [/^\/dashboard\/accounts\/.+/, 'Account history · Private Bank online'],
  [/^\/dashboard\/payments$/, 'Payments · Private Bank online'],
  [/^\/dashboard\/payees$/, 'Payees · Private Bank online'],
  [/^\/dashboard\/cards$/, 'Cards · Private Bank online'],
  [/^\/dashboard\/documents$/, 'Documents · Private Bank online'],
  [/^\/dashboard\/profile$/, 'Profile and security · Private Bank online'],
  [/^\/dashboard\/contact$/, 'Contact the bank · Private Bank online'],
  [/^\/admin$/, 'Overview · Private Bank administration'],
  [/^\/admin\/clients$/, 'Clients · Private Bank administration'],
  [/^\/admin\/clients\/new$/, 'New client · Private Bank administration'],
  [/^\/admin\/clients\//, 'Client record · Private Bank administration'],
  [/^\/admin\/callbacks$/, 'Call-back requests · Private Bank administration'],
];

/** Starts each page at the top (or the named section), with its own title. */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
    const match = TITLES.find(([pattern]) => pattern.test(pathname));
    document.title = match ? match[1] : 'Barclays Private Bank · Internet Banking';
  }, [pathname, hash]);
  return null;
}

function RequireRole({ role, children }: { role: 'CLIENT' | 'ADMIN'; children: ReactNode }) {
  const user = useCurrentUser();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={homeForRole(user.role)} replace />;
  return <>{children}</>;
}

export function App() {
  // Scheduled payments, standing orders, cut-off posting and settlement all run on time.
  useEffect(() => {
    processDue();
    const id = window.setInterval(() => processDue(), 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ScrollManager />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/private-bank-wm" element={<Navigate to="/#services" replace />} />
        <Route path="/international-banking" element={<Navigate to="/#services" replace />} />
        <Route path="/digital-services" element={<Navigate to="/#digital" replace />} />
        <Route path="/digital-services/the-barclays-app" element={<Navigate to="/#digital" replace />} />
        <Route path="/support-and-information/log-in" element={<LogIn />} />
        <Route path="/log-in" element={<LogIn />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<Navigate to="/login" replace />} />
        <Route path="/contact" element={<PublicContactPage />} />

        <Route
          path="/dashboard"
          element={(
            <RequireRole role="CLIENT">
              <DashboardLayout />
            </RequireRole>
          )}
        >
          <Route index element={<DashboardHome />} />
          <Route path="accounts" element={<AccountsPage />} />
          <Route path="accounts/:accountId" element={<AccountHistory />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="payees" element={<PayeesPage />} />
          <Route path="cards" element={<CardsPage />} />
          <Route path="documents" element={<DocumentsPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="contact" element={<DashboardContactPage />} />
          <Route path="transfer" element={<Navigate to="/dashboard/payments" replace />} />
          <Route path="transactions" element={<Navigate to="/dashboard/accounts" replace />} />
        </Route>

        <Route
          path="/admin"
          element={(
            <RequireRole role="ADMIN">
              <AdminLayout />
            </RequireRole>
          )}
        >
          <Route index element={<AdminOverview />} />
          <Route path="clients" element={<AdminClients />} />
          <Route path="clients/new" element={<AdminClientEditor />} />
          <Route path="clients/:clientId" element={<AdminClientEditor />} />
          <Route path="callbacks" element={<AdminCallbacks />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
