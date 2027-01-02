import { useState } from 'react';
import { Button, EmptyState, Notice, Panel } from '../../components/ui';
import {
  adminPostPending,
  reverseTransaction,
  transactionsForClient,
  useBank,
} from '../../lib/bankStore';
import { StatusBadge, TxAmount, fmtDateTime } from './common';

/** Full client ledger for administration, with the power to post pending entries and reverse. */
export function AdminLedgerPanel({ clientId }: { clientId: string }) {
  const bank = useBank();
  const txs = transactionsForClient(clientId, 60);
  const [notice, setNotice] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [action, setAction] = useState<{ id: string; description: string } | null>(null);
  const [reason, setReason] = useState('');

  const accountName = (id: string) => bank.accounts.find((a) => a.id === id)?.name ?? '—';

  function postNow(id: string) {
    const res = adminPostPending(id);
    setNotice(res.ok
      ? { kind: 'success', text: 'Pending entry posted to the account and its running balance updated.' }
      : { kind: 'error', text: res.message });
  }

  function confirmReverse() {
    if (!action) return;
    const res = reverseTransaction(action.id, reason, { admin: true });
    if (!res.ok) {
      setNotice({ kind: 'error', text: res.message });
      return;
    }
    setNotice({ kind: 'success', text: `Reversal ${res.reference} posted. The original entry stays in the ledger.` });
    setAction(null);
    setReason('');
  }

  return (
    <Panel title="Client ledger" bodyPad={txs.length === 0} actions={<span className="muted">{txs.length} latest entries</span>}>
      {txs.length === 0 ? (
        <EmptyState
          icon="ledger"
          title="No entries yet"
          message="Payments, conversions, card payments and adjustments on the client's accounts appear here in real time."
        />
      ) : (
        <div className="stack ledger-stack">
          {notice && <div className="panel-pad"><Notice kind={notice.kind}>{notice.text}</Notice></div>}
          {action && (
            <div className="action-box ledger-action">
              <strong>Reverse “{action.description}”</strong>
              <p className="muted">A reversal entry is posted to the account. The original entry stays in the ledger.</p>
              <div className="field">
                <label htmlFor="reverse-reason">Reason for the reversal</label>
                <input
                  id="reverse-reason"
                  className="input"
                  type="text"
                  value={reason}
                  placeholder="e.g. Duplicate payment returned"
                  onChange={(e) => { setReason(e.target.value); setNotice(null); }}
                />
              </div>
              <div className="form-actions">
                <Button size="sm" variant="danger" onClick={confirmReverse}>Post reversal</Button>
                <Button size="sm" variant="secondary" onClick={() => { setAction(null); setReason(''); }}>Cancel</Button>
              </div>
            </div>
          )}
          <div className="table-scroll">
            <table className="table stack-mobile">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Description</th>
                  <th scope="col">Account</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="num">Amount</th>
                  <th scope="col" className="num">Action</th>
                </tr>
              </thead>
              <tbody>
                {txs.map((tx) => {
                  const canReverse = tx.status !== 'PENDING' && !tx.reversedBy
                    && !['REVERSAL', 'DISPUTE'].includes(tx.channel);
                  return (
                    <tr key={tx.id} className={tx.status === 'PENDING' ? 'row-pending' : undefined}>
                      <td data-label="Date">{fmtDateTime(tx.postedAt)}</td>
                      <td data-label="Description">
                        {tx.description}
                        <span className="cell-sub tnum">{tx.reference}</span>
                      </td>
                      <td data-label="Account">{accountName(tx.accountId)}</td>
                      <td data-label="Status">
                        <div className="inline-badges">
                          <StatusBadge status={tx.status} />
                          {tx.channel === 'REVERSAL' && <StatusBadge status="REVERSED" label="Reversal" />}
                          {tx.reversedBy && <StatusBadge status="REVERSED" />}
                          {tx.disputeId && <StatusBadge status="OPEN" label="Disputed" />}
                        </div>
                      </td>
                      <td data-label="Amount" className="num"><TxAmount tx={tx} /></td>
                      <td data-label="Action" className="cell-action">
                        {tx.status === 'PENDING' && (
                          <Button size="sm" variant="secondary" onClick={() => postNow(tx.id)}>Post now</Button>
                        )}
                        {canReverse && (
                          <Button size="sm" variant="secondary" onClick={() => { setAction({ id: tx.id, description: tx.description }); setReason(''); setNotice(null); }}>
                            Reverse
                          </Button>
                        )}
                        {tx.status !== 'PENDING' && !canReverse && (
                          <span className="muted">{tx.channel === 'REVERSAL' ? 'Reversal' : tx.reversedBy ? 'Reversed' : tx.disputeId ? 'In dispute' : '—'}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Panel>
  );
}
