import { useState, type FormEvent } from 'react';
import { Button, EmptyState, Money, Notice, Panel } from '../../components/ui';
import {
  accountsForClient,
  cancelScheduledPayment,
  cancelStandingOrder,
  createStandingOrder,
  payeesForClient,
  scheduledPaymentsForClient,
  skipStandingOrderNext,
  standingOrdersForClient,
  transactionsForClient,
  useBank,
  type DestinationKind,
  type StandingFrequency,
} from '../../lib/bankStore';
import { accountLabel } from '../../lib/accounts';
import { TxAmount, destLabel, fmtDateStr, fmtDateTime } from './common';

function todayStr(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const FREQUENCIES: [StandingFrequency, string][] = [
  ['DAILY', 'Daily'],
  ['WEEKLY', 'Weekly'],
  ['MONTHLY', 'Monthly'],
];

const KINDS: [DestinationKind, string][] = [
  ['OWN', 'Own account'],
  ['PAYEE', 'Saved payee'],
  ['IBAN', 'New IBAN'],
  ['BANK_CLIENT', 'Barclays client'],
];

export function UpcomingPanel({ clientId }: { clientId: string }) {
  const bank = useBank();
  const scheduled = scheduledPaymentsForClient(clientId).filter((s) => s.status === 'SCHEDULED');
  const standing = standingOrdersForClient(clientId).filter((s) => s.active);
  const pending = transactionsForClient(clientId).filter((t) => t.status === 'PENDING');
  const [cancelSch, setCancelSch] = useState<string | null>(null);
  const [cancelSo, setCancelSo] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const accountName = (id: string) => bank.accounts.find((a) => a.id === id)?.name ?? '—';

  return (
    <div className="stack">
      {notice && <Notice kind={notice.kind}>{notice.text}</Notice>}

      <Panel title="Scheduled payments" bodyPad={scheduled.length === 0}>
        {scheduled.length === 0 ? (
          <EmptyState
            icon="calendar"
            title="No scheduled payments"
            message="Choose “Schedule for later” when you send money to set up a one-off payment for a future date."
          />
        ) : (
          <ul className="item-list">
            {scheduled.map((sp) => {
              const to = destLabel(bank, sp.kind, sp);
              return (
                <li key={sp.id} className="item-row">
                  <div className="item-main">
                    <span className="item-title"><strong>{to}</strong></span>
                    <span className="item-meta">
                      From {accountName(sp.fromAccountId)} · Payment date {fmtDateStr(sp.scheduleDate)}
                    </span>
                    {sp.reference && <span className="item-meta">Reference: {sp.reference}</span>}
                  </div>
                  <div className="item-side">
                    <strong className="tnum"><Money amount={sp.amount} currency={sp.currency} /></strong>
                    {cancelSch === sp.id ? (
                      <div className="item-confirm">
                        <span>Cancel this payment?</span>
                        <div className="row">
                          <Button size="sm" variant="danger" onClick={() => {
                            const res = cancelScheduledPayment(sp.id);
                            setCancelSch(null);
                            if (res.ok) setNotice({ kind: 'success', text: 'Scheduled payment cancelled.' });
                          }}>Cancel payment</Button>
                          <Button size="sm" variant="secondary" onClick={() => setCancelSch(null)}>Keep</Button>
                        </div>
                      </div>
                    ) : (
                      <Button size="sm" variant="secondary" onClick={() => { setCancelSch(sp.id); setNotice(null); }}>Cancel</Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <Panel
        title="Standing orders"
        bodyPad={standing.length === 0 && !formOpen}
        actions={!formOpen ? (
          <Button size="sm" variant="secondary" onClick={() => { setFormOpen(true); setNotice(null); }}>
            + New standing order
          </Button>
        ) : undefined}
      >
        <div className="stack">
          {standing.length === 0 && !formOpen && (
            <EmptyState
              icon="calendar"
              title="No standing orders"
              message="Set up a recurring payment to a payee, your own account or an external IBAN. You can skip a single occurrence or cancel at any time."
            />
          )}
          {standing.length > 0 && (
            <ul className="item-list">
              {standing.map((so) => {
                const to = destLabel(bank, so.kind, so);
                const freq = FREQUENCIES.find(([f]) => f === so.frequency)?.[1] ?? so.frequency;
                return (
                  <li key={so.id} className="item-row">
                    <div className="item-main">
                      <span className="item-title"><strong>{so.reference || 'Standing order'}</strong></span>
                      <span className="item-meta">To {to} · From {accountName(so.fromAccountId)}</span>
                      <span className="item-meta tnum">
                        {freq} · Next payment {fmtDateStr(so.nextRun)}
                        {so.endDate ? ` · Ends ${fmtDateStr(so.endDate)}` : ''}
                      </span>
                    </div>
                    <div className="item-side">
                      <strong className="tnum"><Money amount={so.amount} currency={so.currency} /></strong>
                      {cancelSo === so.id ? (
                        <div className="item-confirm">
                          <span>Cancel this standing order?</span>
                          <div className="row">
                            <Button size="sm" variant="danger" onClick={() => {
                              const res = cancelStandingOrder(so.id);
                              setCancelSo(null);
                              if (res.ok) setNotice({ kind: 'success', text: `Standing order “${so.reference}” cancelled.` });
                            }}>Cancel it</Button>
                            <Button size="sm" variant="secondary" onClick={() => setCancelSo(null)}>Keep</Button>
                          </div>
                        </div>
                      ) : (
                        <div className="form-actions">
                          <Button size="sm" variant="secondary" onClick={() => {
                            const res = skipStandingOrderNext(so.id);
                            setNotice(res.ok
                              ? { kind: 'success', text: `Next payment skipped. The following payment is on ${fmtDateStr(res.nextRun)}.` }
                              : { kind: 'error', text: res.message });
                          }}>Skip next</Button>
                          <Button size="sm" variant="secondary" onClick={() => { setCancelSo(so.id); setNotice(null); }}>Cancel</Button>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {formOpen && (
            <div className={standing.length > 0 ? 'form-section' : ''}>
              <StandingOrderForm
                clientId={clientId}
                onCancel={() => setFormOpen(false)}
                onDone={(msg) => {
                  setFormOpen(false);
                  setNotice({ kind: 'success', text: msg });
                }}
              />
            </div>
          )}
        </div>
      </Panel>

      <Panel title="Payments in progress" bodyPad={pending.length === 0}>
        {pending.length === 0 ? (
          <p className="muted panel-pad">No payments waiting to post. External payments appear here while funds are on hold until the cut-off.</p>
        ) : (
          <ul className="item-list">
            {pending.map((tx) => (
              <li key={tx.id} className="item-row">
                <div className="item-main">
                  <div className="item-title">
                    <strong>{tx.description}</strong> <span className="status-badge st-pending">Pending</span>
                  </div>
                  <span className="item-meta tnum">
                    {accountName(tx.accountId)} · {tx.reference}
                    {tx.postAt ? ` · Posts ${fmtDateTime(tx.postAt)}` : ''}
                  </span>
                </div>
                <div className="item-side">
                  <TxAmount tx={tx} showLabel />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

function StandingOrderForm({ clientId, onDone, onCancel }: {
  clientId: string;
  onDone: (message: string) => void;
  onCancel: () => void;
}) {
  const accounts = accountsForClient(clientId).filter((a) => a.status === 'ACTIVE');
  const payees = payeesForClient(clientId);
  const [fromId, setFromId] = useState(accounts[0]?.id ?? '');
  const [kind, setKind] = useState<DestinationKind>('OWN');
  const [toAccountId, setToAccountId] = useState('');
  const [payeeId, setPayeeId] = useState('');
  const [toName, setToName] = useState('');
  const [toIban, setToIban] = useState('');
  const [toBic, setToBic] = useState('');
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState<StandingFrequency>('MONTHLY');
  const [startDate, setStartDate] = useState(todayStr());
  const [endDate, setEndDate] = useState('');
  const [reference, setReference] = useState('');
  const [error, setError] = useState<string | null>(null);

  const from = accounts.find((a) => a.id === fromId);
  const destinations = accounts.filter((a) => a.id !== fromId);

  function submit(ev: FormEvent) {
    ev.preventDefault();
    const res = createStandingOrder({
      clientId,
      fromAccountId: fromId,
      kind,
      toAccountId: kind === 'OWN' ? toAccountId : undefined,
      payeeId: kind === 'PAYEE' ? payeeId : undefined,
      toName: kind === 'IBAN' || kind === 'BANK_CLIENT' ? toName : undefined,
      toIban: kind === 'IBAN' || kind === 'BANK_CLIENT' ? toIban : undefined,
      toBic: kind === 'IBAN' ? toBic : undefined,
      amount,
      frequency,
      startDate,
      endDate: endDate || null,
      reference,
    });
    if (!res.ok) {
      setError(res.message);
      return;
    }
    onDone(`Standing order “${reference.trim()}” created. First payment on ${fmtDateStr(startDate)}.`);
  }

  return (
    <form className="stack" onSubmit={submit} noValidate>
      <h3 className="sub-title">New standing order</h3>
      <div className="form-grid">
        <div className="field span-2">
          <label htmlFor="so-from">Pay from</label>
          <select id="so-from" className="select" value={fromId} onChange={(e) => { setFromId(e.target.value); setError(null); }}>
            {accounts.map((a) => <option key={a.id} value={a.id}>{accountLabel(a)}</option>)}
          </select>
        </div>
        <div className="field span-2">
          <span className="field-label" id="so-kind-label">Pay to</span>
          <div className="segmented segmented-wrap" role="group" aria-labelledby="so-kind-label">
            {KINDS.map(([k, label]) => (
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => { setKind(k); setError(null); }}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {kind === 'OWN' && (
          <div className="field span-2">
            <label htmlFor="so-to">Destination account</label>
            <select id="so-to" className="select" value={toAccountId} onChange={(e) => { setToAccountId(e.target.value); setError(null); }}>
              <option value="">Choose an account</option>
              {destinations.map((a) => <option key={a.id} value={a.id}>{accountLabel(a)}</option>)}
            </select>
          </div>
        )}
        {kind === 'PAYEE' && (
          <div className="field span-2">
            <label htmlFor="so-payee">Saved payee</label>
            <select id="so-payee" className="select" value={payeeId} onChange={(e) => { setPayeeId(e.target.value); setError(null); }}>
              <option value="">Choose a payee</option>
              {payees.map((p) => <option key={p.id} value={p.id}>{p.name} · ••{p.iban.slice(-4)}</option>)}
            </select>
          </div>
        )}
        {(kind === 'IBAN' || kind === 'BANK_CLIENT') && (
          <>
            <div className="field span-2">
              <label htmlFor="so-name">Beneficiary name</label>
              <input id="so-name" className="input" type="text" value={toName} onChange={(e) => { setToName(e.target.value); setError(null); }} />
            </div>
            <div className="field span-2">
              <label htmlFor="so-iban">{kind === 'IBAN' ? 'IBAN' : 'Barclays Private Bank account number'}</label>
              <input
                id="so-iban"
                className="input tnum"
                type="text"
                value={toIban}
                autoCapitalize="characters"
                spellCheck={false}
                placeholder={kind === 'IBAN' ? 'CH93 0076 2011 6238 5295 7' : '40 1184 8821'}
                onChange={(e) => { setToIban(e.target.value); setError(null); }}
              />
            </div>
            {kind === 'IBAN' && (
              <div className="field span-2">
                <label htmlFor="so-bic">BIC / SWIFT</label>
                <input id="so-bic" className="input tnum" type="text" value={toBic} autoCapitalize="characters" spellCheck={false}
                  placeholder="UBSWCHZH80A" onChange={(e) => { setToBic(e.target.value); setError(null); }} />
              </div>
            )}
          </>
        )}

        <div className="field">
          <label htmlFor="so-amount">Amount{from ? ` (${from.currency})` : ''}</label>
          <input id="so-amount" className="input tnum" type="text" inputMode="decimal" value={amount} placeholder="0.00"
            onChange={(e) => { setAmount(e.target.value); setError(null); }} />
        </div>
        <div className="field">
          <label htmlFor="so-freq">Frequency</label>
          <select id="so-freq" className="select" value={frequency} onChange={(e) => setFrequency(e.target.value as StandingFrequency)}>
            {FREQUENCIES.map(([f, label]) => <option key={f} value={f}>{label}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="so-start">First payment</label>
          <input id="so-start" className="input" type="date" value={startDate} onChange={(e) => { setStartDate(e.target.value); setError(null); }} />
        </div>
        <div className="field">
          <label htmlFor="so-end">End date (optional)</label>
          <input id="so-end" className="input" type="date" value={endDate} onChange={(e) => { setEndDate(e.target.value); setError(null); }} />
        </div>
        <div className="field span-2">
          <label htmlFor="so-ref">Reference</label>
          <input id="so-ref" className="input" type="text" value={reference} placeholder="e.g. Monthly savings"
            onChange={(e) => { setReference(e.target.value); setError(null); }} />
        </div>
      </div>
      {error && <Notice kind="error">{error}</Notice>}
      <div className="form-actions">
        <Button type="submit">Create standing order</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
