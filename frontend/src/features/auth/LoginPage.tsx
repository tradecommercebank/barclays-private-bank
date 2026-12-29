import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Button, DemoBanner, Input, Notice, Panel } from '../../components/ui';
import { authApi } from '../../lib/services';
import { BRAND } from '../../lib/brand';

interface FormValues {
  email: string;
  password: string;
}

/**
 * Internet-banking sign-in (Requirement 13). On success tokens are stored and the user
 * transitions to the dashboard; on failure a single generic error is shown (Requirement 13.2).
 */
export function LoginPage({ onAuthed, mode: routeMode = 'login' }: { onAuthed: () => void; mode?: 'login' | 'register' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { register, handleSubmit, formState } = useForm<FormValues>();
  const [error, setError] = useState<string | null>(null);
  const mode = (location.state as { mode?: 'login' | 'register' } | null)?.mode ?? routeMode;

  async function onSubmit(values: FormValues) {
    setError(null);
    try {
      if (mode === 'register') {
        await authApi.register(values.email, values.password);
      }
      await authApi.login(values.email, values.password);
      onAuthed();
      navigate('/dashboard', { replace: true });
    } catch {
      setError(
        mode === 'login'
          ? 'We could not sign you in. Please check your details and try again.'
          : 'Registration failed. Use a valid email and a password of at least 12 characters with a letter and a digit.',
      );
    }
  }

  return (
    <div className="login-wrap">
      <DemoBanner />
      <div className="login-main">
        <div className="login-card">
          <Link to="/" className="login-logo">
            <img src="/logo.svg" alt={`${BRAND.name} home`} />
          </Link>
          <Panel title={mode === 'login' ? 'Account Sign In' : 'Open an Account'}>
            <form className="stack" onSubmit={handleSubmit(onSubmit)} style={{ gap: 'var(--space-4)' }}>
              <p className="login-hero">
                {mode === 'login'
                  ? 'Secure access to your accounts, balances and fund transfers.'
                  : 'Create a demonstration profile. Use a test email and a password you use nowhere else.'}
              </p>

              <Input
                id="email"
                label="User ID / Email"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                {...register('email', { required: true })}
              />
              <Input
                id="password"
                label="Password"
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                placeholder={mode === 'login' ? 'Enter your password' : '12+ characters, letters and digits'}
                {...register('password', { required: true })}
              />

              {error && <Notice kind="error">{error}</Notice>}

              <Button type="submit" loading={formState.isSubmitting} style={{ width: '100%' }}>
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </Button>

              <div className="row login-switch">
                <span className="muted">
                  {mode === 'login' ? 'Not registered yet?' : 'Already have an account?'}
                </span>
                <Link
                  className="btn btn-secondary btn-sm"
                  to={mode === 'login' ? '/register' : '/login'}
                  onClick={() => setError(null)}
                >
                  {mode === 'login' ? 'Open an Account' : 'Back to Sign In'}
                </Link>
              </div>
            </form>
          </Panel>
          <p className="muted login-note">
            Never share your password. <Link to="/">Back to home</Link> · <Link to="/contact">Contact</Link>
          </p>
        </div>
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
