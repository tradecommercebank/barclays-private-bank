import { useState, type FormEvent } from 'react';
import { Button, EmptyState, Money, Notice, Panel } from '../../components/ui';
import {
  addPayee,
  deletePayee,
  payeesForClient,
  scheduledPaymentsForClient,
  standingOrderUsesPayee,
  useBank,
} from '../../lib/bankStore';
import { fmtDateTime } from './common';

export function PayeesPanel({ clientId }: { clientId: string }) {
  const bank = useBank();
  void bank;
  const payees = payeesForClient(clientId);
  const scheduled = scheduledPaymentsForClient(clientId).filter((s) => s.status === 'SCHEDULED');
  const [name, setName] = useState('');
  const [iban, setIban] = useState('');
  const [bic, setBic] = useState('');
  const [bankName, setBankName] = useState('');
  const [limit, setLimit] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  function submit(ev: FormEvent) {
    ev.preventDefault();
    const res = addPayee(clientId, { name, iban, bic, bank: bankName, limit });
    if (!res.ok) {
      setError(res.message);
      setNotice(null);
      return;
    }
    const created = payeesForClient(clientId).find((p) => p.id === res.id);
    setError(null);
    setNotice(
      created
        ? `${created.name} added. First payment can be made after the 24-hour cooling period, from ${fmtDateTime(created.coolingUntil)}.`
        : 'Payee added.',
    );
    setName(''); setIban(''); setBic(''); setBankName(''); setLimit('');
  }

  function handleDelete(id: string) {
    const res = deletePayee(id);
    if (!res.ok) {
      setDeleteError(res.message);
      return;
    }
    setDeleteError(null);
    setConfirmDelete(null);
    setNotice('Payee removed.');
  }

  const now = Date.now();

  return (
    <div className="stack">
      {notice && <Notice kind="success">{notice}</Notice>}
      {deleteError && <Notice kind="error">{deleteError}</Notice>}

      <Panel title="Saved payees" bodyPad={payees.length === 0}>
        {payees.length === 0 ? (
          <EmptyState
            icon="users"
            title="No payees yet"
            message="Add a payee to send money without entering the IBAN each time. New payees can be paid after a 24-hour cooling period."
          />
        ) : (
          <ul className="item-list">
            {payees.map((p) => {
              const cooling = now < new Date(p.coolingUntil).getTime();
              const usedByStanding = standingOrderUsesPayee(p.id);
              const usedByScheduled = scheduled.some((s) => s.payeeId === p.id);
              const used = usedByStanding || usedByScheduled;
              return (
                <li key={p.id} className="item-row">
                  <div className="item-main">
                    <div className="item-title">
                      <strong>{p.name}</strong>{' '}
                      <span className={`status-badge ${cooling ? 'st-pending' : 'st-active'}`}>
                        {cooling ? 'Cooling period' : 'Active'}
                      </span>
                      {usedByStanding && <span className="status-badge st-scheduled">Used by standing order</span>}
                      {!usedByStanding && usedByScheduled && <span className="status-badge st-scheduled">Used by scheduled payment</span>}
                    </div>
                    <span className="item-meta tnum wrap-any">IBAN {p.iban} · BIC {p.bic}</span>
                    <span className="item-meta">{p.bank}</span>
                    {cooling && (
                      <span className="item-meta">
                        First payment allowed from {fmtDateTime(p.coolingUntil)}
                      </span>
                    )}
                  </div>
                  <div className="item-side">
                    <div className="item-figure">
                      <span className="item-label">Per-payment limit</span>
                      <strong><Money amount={p.limit} currency="CHF" /></strong>
                    </div>
                    {confirmDelete === p.id ? (
                      <div className="item-confirm">
                        <span>Remove {p.name}?</span>
                        <div className="row">
                          <Button size="sm" variant="danger" onClick={() => handleDelete(p.id)}>Remove</Button>
                          <Button size="sm" variant="secondary" onClick={() => setConfirmDelete(null)}>Keep</Button>
                        </div>
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={used}
                        title={used ? 'Cancel the standing order or scheduled payment that uses this payee first.' : undefined}
                        onClick={() => { setConfirmDelete(p.id); setDeleteError(null); }}
                      >
                        Delete
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <Panel title="Add a payee">
        <form className="stack" onSubmit={submit} noValidate>
          <div className="form-grid">
            <div className="field span-2">
              <label htmlFor="payee-name">Payee name</label>
              <input id="payee-name" className="input" type="text" value={name} placeholder="e.g. Hausverwaltung Zürich AG"
                onChange={(e) => { setName(e.target.value); setError(null); }} />
            </div>
            <div className="field span-2">
              <label htmlFor="payee-iban">IBAN</label>
              <input id="payee-iban" className="input tnum" type="text" value={iban} placeholder="CH93 0076 2011 6238 5295 7"
                autoCapitalize="characters" spellCheck={false} onChange={(e) => { setIban(e.target.value); setError(null); }} />
            </div>
            <div className="field">
              <label htmlFor="payee-bic">BIC / SWIFT</label>
              <input id="payee-bic" className="input tnum" type="text" value={bic} placeholder="UBSWCHZH80A"
                autoCapitalize="characters" spellCheck={false} onChange={(e) => { setBic(e.target.value); setError(null); }} />
            </div>
            <div className="field">
              <label htmlFor="payee-bank">Bank</label>
              <input id="payee-bank" className="input" type="text" value={bankName} placeholder="Bank name"
                onChange={(e) => { setBankName(e.target.value); setError(null); }} />
            </div>
            <div className="field">
              <label htmlFor="payee-limit">Per-payment limit (CHF)</label>
              <input id="payee-limit" className="input tnum" type="text" inputMode="decimal" value={limit} placeholder="10000.00"
                onChange={(e) => { setLimit(e.target.value); setError(null); }} />
            </div>
          </div>
          <p className="muted">
            A new payee has a 24-hour cooling period before the first payment. Delete a payee only when no standing order uses them.
          </p>
          {error && <Notice kind="error">{error}</Notice>}
          <div>
            <Button type="submit">Add payee</Button>
          </div>
        </form>
      </Panel>
    </div>
  );
}
