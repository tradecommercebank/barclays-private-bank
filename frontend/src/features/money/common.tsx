import { useEffect, useState } from 'react';
import type { BankDB, BankTransaction, DestinationKind } from '../../lib/bankStore';
import { formatMoney } from '../../lib/money';

export const ZURICH = 'Europe/Zurich';

export function fmtDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function fmtDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

/** Formats a plain YYYY-MM-DD date without timezone drift. */
export function fmtDateStr(dateStr: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

/** "As of" timestamp in Europe/Zurich, e.g. "2 Jan 2027, 14:05 CET". */
export function asOfZurich(now: Date): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: ZURICH,
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short',
    }).format(now);
  } catch {
    return now.toLocaleString('en-GB');
  }
}

export function useNow(intervalMs = 30_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Pending',
  POSTED: 'Posted',
  SETTLED: 'Settled',
  DECLINED: 'Declined',
  SCHEDULED: 'Scheduled',
  CANCELLED: 'Cancelled',
  DONE: 'Done',
  OPEN: 'Open',
  RESOLVED: 'Resolved',
  ACTIVE: 'Active',
  FROZEN: 'Frozen',
  CLOSED: 'Closed',
  REVERSED: 'Reversed',
};

export function statusText(status: string): string {
  return STATUS_LABEL[status] ?? status;
}

/** Status chip. Pending is dashed and amber so it never reads like a posted entry. */
export function StatusBadge({ status, label }: { status: string; label?: string }) {
  return <span className={`status-badge st-${status.toLowerCase()}`}>{label ?? statusText(status)}</span>;
}

export function destLabel(
  bank: BankDB,
  kind: DestinationKind,
  ref: { toAccountId?: string; payeeId?: string; toName?: string; toIban?: string },
): string {
  if (kind === 'OWN') return bank.accounts.find((a) => a.id === ref.toAccountId)?.name ?? 'Own account';
  if (kind === 'PAYEE') return bank.payees.find((p) => p.id === ref.payeeId)?.name ?? 'Saved payee';
  if (kind === 'IBAN') return ref.toName || 'External payee';
  return ref.toName || 'Barclays client';
}

/** Signed amount with Credit/Debit wording, never colour alone. */
export function TxAmount({ tx, hidden, showLabel = false }: {
  tx: Pick<BankTransaction, 'direction' | 'amount' | 'currency'>;
  hidden?: boolean;
  showLabel?: boolean;
}) {
  const credit = tx.direction === 'CREDIT';
  return (
    <span className="tx-amount">
      {showLabel && <span className="tx-kind">{credit ? 'Credit' : 'Debit'}</span>}
      <span className={`money ${credit ? 'money-positive' : 'money-negative'}`}>
        {hidden ? '••••' : `${credit ? '+' : '−'} ${formatMoney(tx.amount, tx.currency)}`}
      </span>
    </span>
  );
}

export function HiddenMoney({ amount, currency, hidden }: { amount: string; currency: string; hidden?: boolean }) {
  if (hidden) return <span className="money">{currency} ••••</span>;
  return <span className="money">{formatMoney(amount, currency)}</span>;
}
