import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input, Notice, Panel } from '../../components/ui';
import { homeForRole, login, useCurrentUser } from '../../lib/auth';
import { DEMO_ADMIN_LOGIN, DEMO_CLIENT_LOGIN } from '../../lib/bankStore';
import { BRAND } from '../../lib/brand';

/**
 * Private Bank online sign-in. Clients sign in with the account number and
 * password generated for them; the administrator's login opens the client records.
 */
export function LoginPage() {
  const navigate = useNavigate();
  const user = useCurrentUser();

  const [accountNumber, setAccountNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) navigate(homeForRole(user.role), { replace: true });
  }, [user, navigate]);

  function fillDemo(credentials: { loginId: string; password: string }) {
    setAccountNumber(credentials.loginId);
    setPassword(credentials.password);
    setError(null);
  }

  function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setError(null);
    if (!accountNumber.trim() || !password) {
      setError('Enter your account number and password.');
      return;
    }
    setBusy(true);
    const signedIn = login(accountNumber, password);
    if (!signedIn) {
      setError('We could not sign you in. Check your account number and password and try again.');
      setBusy(false);
      return;
    }
    navigate(homeForRole(signedIn.role), { replace: true });
  }

  return (
    <div className="login-wrap">
      <main className="login-main">
        <h1 className="sr-only">Private Bank online sign in</h1>
        <div className="login-card">
          <Link to="/" className="login-logo" aria-label={`${BRAND.name} home`}>
            <img src="/logo-dark.svg" alt={BRAND.name} />
          </Link>
          <Panel title="Private Bank online">
            <form className="stack" onSubmit={onSubmit} style={{ gap: 'var(--space-4)' }} noValidate>
              <p className="login-hero">
                Secure access to your accounts, balances and fund transfers.
              </p>

              <Input
                id="account"
                label="Account number"
                type="text"
                autoComplete="username"
                placeholder="40 1182 7742"
                value={accountNumber}
                onChange={(ev) => setAccountNumber(ev.target.value)}
              />
              <Input
                id="password"
                label="Password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(ev) => setPassword(ev.target.value)}
              />

              {error && <Notice kind="error">{error}</Notice>}

              <Button type="submit" loading={busy} style={{ width: '100%' }}>
                Sign in
              </Button>

              <p className="muted login-help">
                Your account number and password are issued by your private banker.
                Lost them? <Link to="/contact">Contact us</Link>.
              </p>
            </form>
          </Panel>

          <div className="demo-access">
            <p className="demo-access-title">Sign-in details</p>
            <div className="demo-row">
              <div className="demo-who">
                <strong>Client</strong>
                <span>David S. Cook</span>
                <span className="tnum">{DEMO_CLIENT_LOGIN.loginId} · {DEMO_CLIENT_LOGIN.password}</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                aria-label="Fill client sign-in details"
                onClick={() => fillDemo(DEMO_CLIENT_LOGIN)}
              >
                Fill client
              </button>
            </div>
            <div className="demo-row">
              <div className="demo-who">
                <strong>Administrator</strong>
                <span>Client records and accounts</span>
                <span className="tnum">{DEMO_ADMIN_LOGIN.loginId} · {DEMO_ADMIN_LOGIN.password}</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                aria-label="Fill administrator sign-in details"
                onClick={() => fillDemo(DEMO_ADMIN_LOGIN)}
              >
                Fill admin
              </button>
            </div>
          </div>

          <p className="muted login-note">
            Never share your password. <Link to="/">Back to home</Link> · <Link to="/contact">Contact</Link>
          </p>
        </div>
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <span>© {new Date().getFullYear()} {BRAND.name} · {BRAND.disclaimer}</span>
        </div>
      </footer>
    </div>
  );
}
