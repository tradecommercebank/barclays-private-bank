import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button, EmptyState, Money, Notice, Panel } from '../../components/ui';
import { useCurrentUser } from '../../lib/auth';
import {
  accountIban,
  accountSummary,
  canRecallTransaction,
  clientById,
  disputeTransaction,
  pendingTransactionsForAccount,
  postedTransactionsForAccount,
  reverseTransaction,
  setAccountFrozen,
  useBank,
  type BankTransaction,
} from '../../lib/bankStore';
import { exportTransactionsCsv } from '../../lib/documents';
import { formatMoney } from '../../lib/money';
import { StatusBadge, TxAmount, fmtDate, fmtDateTime } from '../money/common';
import { PageHeader } from './PageHeader';

function localDate(iso: string): string {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

type RowAction = { txId: string; type: 'recall' | 'dispute' } | null;

export function AccountHistory() {
  const { accountId } = useParams<{ accountId: string }>();
  const user = useCurrentUser();
  const bank = useBank();
  const client = clientById(user?.clientId);
  const account = bank.accounts.find((a) => a.id === accountId && a.clientId === client?.id);

  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [type, setType] = useState<'ALL' | 'CREDIT' | 'DEBIT'>('ALL');
  const [min, setMin] = useState('');
  const [max, setMax] = useState('');
  const [action, setAction] = useState<RowAction>(null);
  const [reason, setReason] = useState('');
  const [notice, setNotice] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [confirmFreeze, setConfirmFreeze] = useState(false);

  if (!account || !client) {
    return (
      <div className="stack">
        <PageHeader crumb="Accounts" title="Account not found" subtitle="This account may belong to another client or no longer exist." />
        <Panel>
          <EmptyState
            icon="wallet"
            title="Account not found"
            message="Choose an account from your accounts list to see its history."
            action={<Link className="btn btn-primary" to="/dashboard/accounts">Back to accounts</Link>}
          />
        </Panel>
      </div>
    );
  }

  const summary = accountSummary(account);
  const pending = pendingTransactionsForAccount(account.id);
  const posted = postedTransactionsForAccount(account.id);

  const filtered = posted.filter((tx) => {
    if (type !== 'ALL' && tx.direction !== type) return false;
    const d = localDate(tx.postedAt);
    if (from && d < from) return false;
    if (to && d > to) return false;
    const amount = Number(tx.amount);
    if (min.trim() !== '' && Number.isFinite(Number(min)) && amount < Number(min)) return false;
    if (max.trim() !== '' && Number.isFinite(Number(max)) && amount > Number(max)) return false;
    return true;
  });

  const hasFilters = Boolean(from || to || min || max || type !== 'ALL');
  function clearFilters() {
    setFrom(''); setTo(''); setMin(''); setMax(''); setType('ALL');
  }

  const actionTx: BankTransaction | undefined = action ? posted.find((t) => t.id === action.txId) : undefined;

  function submitAction() {
    if (!action || !account) return;
    if (action.type === 'recall') {
      const res = reverseTransaction(action.txId, reason);
      if (!res.ok) {
        setNotice({ kind: 'error', text: res.message });
        return;
      }
      setNotice({
        kind: 'success',
        text: `Reversal ${res.reference} posted to ${account.name}. The original payment stays in your history.`,
      });
      setAction(null);
      setReason('');
      return;
    }
    const tx = posted.find((t) => t.id === action.txId);
    const res = disputeTransaction(action.txId, reason);
    if (!res.ok) {
      setNotice({ kind: 'error', text: res.message });
      return;
    }
    setNotice({
      kind: 'success',
      text: `Dispute ${res.reference} opened. A provisional credit of ${formatMoney(tx?.amount ?? '0', account.currency)} has been added to ${account.name} while the case is reviewed.`,
    });
    setAction(null);
    setReason('');
  }

  function freezeAccount() {
    if (!account) return;
    const res = setAccountFrozen(account.id, true);
    setConfirmFreeze(false);
    setNotice(res.ok
      ? { kind: 'success', text: `${account.name} is frozen. New payments and conversions from it are blocked until you unfreeze it.` }
      : { kind: 'error', text: res.message });
  }

  function unfreezeAccount() {
    if (!account) return;
    const res = setAccountFrozen(account.id, false);
    setNotice(res.ok
      ? { kind: 'success', text: `${account.name} is active again.` }
      : { kind: 'error', text: res.message });
  }

  return (
    <div className="stack">
      <PageHeader
        crumb={`Accounts / ${account.name}`}
        title={account.name}
        subtitle={(
          <span className="wrap-any">
            A/C {account.number} · IBAN {accountIban(account)} · {account.type} · {account.currency}
          </span>
        )}
        actions={(
          <div className="form-actions">
            <Link className="btn btn-secondary btn-sm" to="/dashboard/accounts">Back to accounts</Link>
            <Button
              size="sm"
              variant="secondary"
              disabled={filtered.length === 0}
              onClick={() => exportTransactionsCsv(client, account, filtered)}
            >
              Export CSV
            </Button>
            {account.frozen ? (
              <Button size="sm" variant="secondary" onClick={unfreezeAccount}>Unfreeze account</Button>
            ) : (
              <Button size="sm" variant="secondary" onClick={() => { setConfirmFreeze(true); setNotice(null); }}>Freeze account</Button>
            )}
          </div>
        )}
      />

      {account.frozen && (
        <Notice kind="info">
          This account is frozen. New payments, conversions and transfers from it are blocked until you unfreeze it.
        </Notice>
      )}
      {notice && <Notice kind={notice.kind}>{notice.text}</Notice>}

      {confirmFreeze && (
        <div className="confirm-bar">
          <span>Freeze {account.name}? New payments and conversions from this account will be blocked until you unfreeze it.</span>
          <div className="row">
            <Button size="sm" variant="danger" onClick={freezeAccount}>Freeze account</Button>
            <Button size="sm" variant="secondary" onClick={() => setConfirmFreeze(false)}>Cancel</Button>
          </div>
        </div>
      )}

      <div className="summary-strip">
        <div className="summary-tile">
          <span>Available</span>
          <strong><Money amount={summary.available} currency={account.currency} /></strong>
        </div>
        <div className="summary-tile">
          <span>Balance</span>
          <strong><Money amount={summary.balance} currency={account.currency} /></strong>
        </div>
        <div className="summary-tile">
          <span>Held</span>
          <strong><Money amount={summary.held} currency={account.currency} /></strong>
        </div>
        <div className="summary-tile">
          <span>Pending</span>
          <strong><Money amount={summary.pending} currency={account.currency} /></strong>
        </div>
      </div>
      {Number(summary.overdraft) > 0 && (
        <p className="muted">Available includes an arranged overdraft of <Money amount={summary.overdraft} currency={account.currency} />.</p>
      )}

      <Panel title="Pending & holds" bodyPad={pending.length === 0}>
        {pending.length === 0 ? (
          <p className="muted panel-pad">No pending entries. Holds from new payments and card authorisations appear here until they post.</p>
        ) : (
          <ul className="item-list">
            {pending.map((tx) => (
              <li key={tx.id} className="item-row row-pending">
                <div className="item-main">
                  <div className="item-title">
                    <strong>{tx.description}</strong> <StatusBadge status="PENDING" />
                  </div>
                  <span className="item-meta tnum">
                    Ref {tx.reference}
                    {tx.postAt ? ` · Expected to post ${fmtDateTime(tx.postAt)}` : ''}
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

      <Panel title="Transactions" bodyPad={false}>
        <div className="filters-bar">
          <div className="filters-grid">
            <div className="field">
              <label htmlFor="flt-from">From date</label>
              <input id="flt-from" className="input" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="flt-to">To date</label>
              <input id="flt-to" className="input" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="flt-type">Type</label>
              <select id="flt-type" className="select" value={type} onChange={(e) => setType(e.target.value as 'ALL' | 'CREDIT' | 'DEBIT')}>
                <option value="ALL">All entries</option>
                <option value="CREDIT">Credits only</option>
                <option value="DEBIT">Debits only</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="flt-min">Min amount ({account.currency})</label>
              <input id="flt-min" className="input tnum" type="text" inputMode="decimal" value={min} placeholder="0.00" onChange={(e) => setMin(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="flt-max">Max amount ({account.currency})</label>
              <input id="flt-max" className="input tnum" type="text" inputMode="decimal" value={max} placeholder="Any" onChange={(e) => setMax(e.target.value)} />
            </div>
            <div className="field">
              <span className="field-label" aria-hidden="true">&nbsp;</span>
              <Button variant="secondary" onClick={clearFilters} disabled={!hasFilters}>Clear filters</Button>
            </div>
          </div>
        </div>

        {action && actionTx && (
          <div className="action-box action-pad">
            <strong>
              {action.type === 'recall' ? 'Recall' : 'Dispute'} “{actionTx.description}” ({formatMoney(actionTx.amount, account.currency)})
            </strong>
            <p className="muted">
              {action.type === 'recall'
                ? `A reversal entry is posted to ${account.name}. The original payment stays in your history — nothing is deleted.`
                : `A provisional credit is added to ${account.name} straight away and a case is opened for review.`}
            </p>
            <div className="field">
              <label htmlFor="action-reason">{action.type === 'recall' ? 'Reason for the recall' : 'Reason for the dispute'}</label>
              {action.type === 'recall' ? (
                <input id="action-reason" className="input" type="text" value={reason} placeholder="e.g. Paid the wrong account"
                  onChange={(e) => { setReason(e.target.value); setNotice(null); }} />
              ) : (
                <textarea id="action-reason" className="input textarea" rows={2} value={reason} placeholder="e.g. Goods not received, or amount charged twice"
                  onChange={(e) => { setReason(e.target.value); setNotice(null); }} />
              )}
            </div>
            <div className="form-actions">
              <Button size="sm" variant={action.type === 'recall' ? 'danger' : 'primary'} onClick={submitAction}>
                {action.type === 'recall' ? 'Confirm recall' : 'Submit dispute'}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => { setAction(null); setReason(''); }}>Cancel</Button>
            </div>
          </div>
        )}

        {posted.length === 0 ? (
          <EmptyState
            icon="history"
            title="No transactions yet"
            message="When money moves in or out of this account, each entry appears here with a running balance."
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="history"
            title="No transactions match these filters"
            message="Try a wider date range or clear the filters to see every posted entry."
            action={<Button variant="secondary" onClick={clearFilters}>Clear filters</Button>}
          />
        ) : (
          <div className="table-scroll">
            <table className="table stack-mobile">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Description</th>
                  <th scope="col">Type</th>
                  <th scope="col" className="num">Amount</th>
                  <th scope="col" className="num">Running balance</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="num">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((tx) => {
                  const recallable = canRecallTransaction(tx);
                  const disputable = tx.channel === 'CARD' && tx.direction === 'DEBIT' && !tx.disputeId;
                  return (
                    <tr key={tx.id}>
                      <td data-label="Date">{fmtDate(tx.postedAt)}</td>
                      <td data-label="Description">
                        {tx.description}
                        <span className="cell-sub tnum">Ref {tx.reference}</span>
                        {tx.note && <span className="cell-sub">{tx.note}</span>}
                      </td>
                      <td data-label="Type">{tx.direction === 'CREDIT' ? 'Credit' : 'Debit'}</td>
                      <td data-label="Amount" className="num"><TxAmount tx={tx} /></td>
                      <td data-label="Running balance" className="num"><Money amount={tx.balanceAfter} currency={account.currency} /></td>
                      <td data-label="Status">
                        <div className="inline-badges">
                          <StatusBadge status={tx.status} />
                          {tx.channel === 'REVERSAL' && <StatusBadge status="REVERSED" label="Reversal" />}
                          {tx.reversedBy && <StatusBadge status="REVERSED" />}
                          {tx.disputeId && <StatusBadge status="OPEN" label="Disputed" />}
                        </div>
                      </td>
                      <td data-label="Action" className="cell-action">
                        {recallable && (
                          <Button size="sm" variant="secondary" onClick={() => { setAction({ txId: tx.id, type: 'recall' }); setReason(''); setNotice(null); }}>
                            Recall
                          </Button>
                        )}
                        {disputable && (
                          <Button size="sm" variant="secondary" onClick={() => { setAction({ txId: tx.id, type: 'dispute' }); setReason(''); setNotice(null); }}>
                            Dispute
                          </Button>
                        )}
                        {!recallable && !disputable && (
                          <span className="muted">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <div className="table-foot muted">
          Showing {filtered.length} of {posted.length} posted entries
        </div>
      </Panel>
    </div>
  );
}
