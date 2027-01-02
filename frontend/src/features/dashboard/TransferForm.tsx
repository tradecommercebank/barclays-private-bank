import { useState } from 'react';
import { Balance, Button, Notice, Panel } from '../../components/ui';
import { transfer, type BankAccount } from '../../lib/bankStore';
import { accountLabel } from '../../lib/accounts';

type Status =
  | { kind: 'idle' }
  | { kind: 'submitting' }
  | { kind: 'success'; reference: string }
  | { kind: 'error'; message: string };

/** Transfers money between two of the client's own accounts in the same currency. */
export function TransferForm({ accounts }: { accounts: BankAccount[] }) {
  const active = accounts.filter((a) => a.status === 'ACTIVE');
  const [sourceId, setSourceId] = useState('');
  const [destinationId, setDestinationId] = useState('');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  const source = active.find((a) => a.id === sourceId);
  const destinations = active.filter((a) => a.id !== sourceId);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status.kind === 'submitting') return;
    if (!sourceId || !destinationId) {
      setStatus({ kind: 'error', message: 'Choose the account to take money from and the account to pay into.' });
      return;
    }
    setStatus({ kind: 'submitting' });
    const result = transfer(sourceId, destinationId, amount);
    if (!result.ok) {
      setStatus({ kind: 'error', message: result.message });
      return;
    }
    setStatus({ kind: 'success', reference: result.reference });
    setAmount('');
  }

  const submitting = status.kind === 'submitting';

  return (
    <Panel title="Fund transfer">
      <form className="stack" onSubmit={submit} style={{ gap: 'var(--space-4)' }} noValidate>
        <div className="field">
          <label htmlFor="src">From account</label>
          <select
            id="src"
            className="select"
            value={sourceId}
            onChange={(e) => {
              setSourceId(e.target.value);
              if (e.target.value === destinationId) setDestinationId('');
              setStatus({ kind: 'idle' });
            }}
          >
            <option value="" disabled>Select source account</option>
            {active.map((a) => (
              <option key={a.id} value={a.id}>{accountLabel(a)}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="dst">To account</label>
          <select
            id="dst"
            className="select"
            value={destinationId}
            onChange={(e) => { setDestinationId(e.target.value); setStatus({ kind: 'idle' }); }}
          >
            <option value="" disabled>Select destination account</option>
            {destinations.map((a) => (
              <option key={a.id} value={a.id}>{accountLabel(a)}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="amount">Amount{source ? ` (${source.currency})` : ''}</label>
          <input
            id="amount"
            className="input tnum"
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(e) => { setAmount(e.target.value); setStatus({ kind: 'idle' }); }}
          />
        </div>

        {source && (
          <div className="transfer-summary">
            <div className="line">
              <span className="muted">Available balance</span>
              <span className="tnum"><Balance amount={source.balance} currency={source.currency} /></span>
            </div>
            {Number(source.overdraftLimit) > 0 && (
              <div className="line">
                <span className="muted">Arranged overdraft</span>
                <span className="tnum"><Balance amount={source.overdraftLimit} currency={source.currency} /></span>
              </div>
            )}
          </div>
        )}

        <Button type="submit" loading={submitting} disabled={submitting || active.length < 2} style={{ width: '100%' }}>
          {submitting ? 'Moving money…' : 'Confirm transfer'}
        </Button>

        {status.kind === 'success' && (
          <Notice kind="success">
            Transfer complete. Reference <strong className="tnum">{status.reference}</strong>. Both balances are updated.
          </Notice>
        )}
        {status.kind === 'error' && <Notice kind="error">{status.message}</Notice>}
      </form>
    </Panel>
  );
}
