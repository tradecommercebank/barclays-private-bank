import { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, forwardRef } from 'react';
import './ui.css';
import { formatMoney } from '../lib/money';
import { BRAND } from '../lib/brand';
import { Icon, IconName } from './icons';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'md' | 'sm';
  loading?: boolean;
};

export function Button({ variant = 'primary', size = 'md', loading, children, disabled, ...rest }: ButtonProps) {
  return (
    <button
      className={`btn btn-${variant}${size === 'sm' ? ' btn-sm' : ''}`}
      disabled={disabled || loading}
      {...rest}
    >
      {loading && <span className="spinner" aria-hidden />}
      {children}
    </button>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string };

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, id, ...rest },
  ref,
) {
  return (
    <div className="field">
      {label && <label htmlFor={id}>{label}</label>}
      <input ref={ref} id={id} className="input" aria-invalid={!!error} {...rest} />
      {error && <span className="field-error" role="alert">{error}</span>}
    </div>
  );
});

export function Panel({ title, actions, children, bodyPad = true }: {
  title?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  bodyPad?: boolean;
}) {
  return (
    <section className="panel">
      {title && (
        <div className="panel-head">
          <h2>{title}</h2>
          {actions}
        </div>
      )}
      {bodyPad ? <div className="panel-body">{children}</div> : children}
    </section>
  );
}

/** Renders a monetary value with the currency symbol and precision (Requirement 14.9). */
export function Money({ amount, currency, tone }: { amount: string; currency: string; tone?: boolean }) {
  const value = Number(amount);
  const toneClass = tone ? (value > 0 ? 'money-positive' : value < 0 ? 'money-negative' : '') : '';
  return <span className={`money ${toneClass}`}>{formatMoney(amount, currency)}</span>;
}

export function Notice({ kind, children }: { kind: 'success' | 'error' | 'info'; children: ReactNode }) {
  return <div className={`notice notice-${kind}`} role="status">{children}</div>;
}

/** Balance with accounting-style presentation: a debit balance reads "DR", never a bare minus. */
export function Balance({ amount, currency }: { amount: string; currency: string }) {
  if (Number(amount) >= 0) return <Money amount={amount} currency={currency} />;
  return (
    <span className="money money-negative">
      {formatMoney(amount.replace('-', ''), currency)} <abbr className="dr" title="Debit balance">DR</abbr>
    </span>
  );
}

export function Skeleton({ lines = 3, label = 'Loading' }: { lines?: number; label?: string }) {
  return (
    <div className="skeleton" role="status" aria-label={label}>
      {Array.from({ length: lines }, (_, i) => <span key={i} />)}
    </div>
  );
}

export function EmptyState({ icon, title, message, action }: {
  icon: IconName; title: string; message: string; action?: ReactNode;
}) {
  return (
    <div className="empty">
      <span className="empty-icon"><Icon name={icon} size={28} /></span>
      <h3>{title}</h3>
      <p>{message}</p>
      {action}
    </div>
  );
}

export function DemoBanner() {if (!BRAND.demoNotice) return null;
  return <div className="demo-banner" role="note">{BRAND.demoNotice}</div>;
}
