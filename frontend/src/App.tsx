import { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import './app.css';
import { tokenStore } from './lib/tokenStore';
import Landing from './features/landing/Landing';
import LogIn from './features/landing/LogIn';
import { LoginPage } from './features/auth/LoginPage';
import { DashboardLayout } from './features/dashboard/DashboardLayout';
import { DashboardHome } from './features/dashboard/DashboardHome';
import { AccountHistory } from './features/dashboard/AccountHistory';
import { TransferPage } from './features/dashboard/TransferPage';
import { TransactionsPage } from './features/dashboard/TransactionsPage';
import { DashboardContactPage } from './features/contact/ContactPage';
import { PublicContactPage } from './features/contact/PublicContactPage';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

/** Start each page at the top, or at the section named in the URL hash. */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function RequireAuth({ children }: { children: JSX.Element }) {
  const navigate = useNavigate();
  useEffect(() => {
    // Requirement 13.5: when the session ends (refresh failed), return to login.
    tokenStore.onSessionEnded(() => navigate('/login', { replace: true }));
  }, [navigate]);
  return tokenStore.isAuthenticated() ? children : <Navigate to="/login" replace />;
}

export function App() {
  const [authed, setAuthed] = useState(tokenStore.isAuthenticated());

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ScrollManager />
        <Routes>
          <Route
            path="/"
            element={authed ? <Navigate to="/dashboard" replace /> : <Landing />}
          />
          <Route path="/private-bank-wm" element={<Navigate to="/#services" replace />} />
          <Route path="/international-banking" element={<Navigate to="/#services" replace />} />
          <Route path="/digital-services" element={<Navigate to="/#digital" replace />} />
          <Route path="/digital-services/the-barclays-app" element={<Navigate to="/#digital" replace />} />
          <Route path="/support-and-information/log-in" element={<LogIn />} />
          <Route path="/log-in" element={<LogIn />} />
          <Route path="/login" element={<LoginPage key="login" onAuthed={() => setAuthed(true)} />} />
          <Route path="/register" element={<LoginPage key="register" mode="register" onAuthed={() => setAuthed(true)} />} />
          <Route path="/contact" element={<PublicContactPage />} />
          <Route
            path="/dashboard"
            element={
              <RequireAuth>
                <DashboardLayout onLogout={() => setAuthed(false)} />
              </RequireAuth>
            }
          >
            <Route index element={<DashboardHome />} />
            <Route path="transfer" element={<TransferPage />} />
            <Route path="transactions" element={<TransactionsPage />} />
            <Route path="contact" element={<DashboardContactPage />} />
            <Route path="accounts/:accountId" element={<AccountHistory />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}




