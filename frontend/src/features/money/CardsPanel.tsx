import { useState, type FormEvent } from 'react';
import { Button, EmptyState, Money, Notice, Panel } from '../../components/ui';
import {
  accountIban,
  cardAuthorisationsForCard,
  cardSpendThisMonth,
  cardsForClient,
  disputeTransaction,
  disputesForClient,
  replaceCard,
  resolveDispute,
  setCardFrozen,
  setCardLimit,
  transactionsForAccount,
  useBank,
  type BankAccount,
  type DebitCard,
} from '../../lib/bankStore';
import { formatMoney } from '../../lib/money';
import { StatusBadge, TxAmount, fmtDateTime } from './common';

export function CardsPanel({ clientId, admin = false }: { clientId: string; admin?: boolean }) {
  const bank = useBank();
  const cards = cardsForClient(clientId);
  const disputes = disputesForClient(clientId);
  const [resolveMsg, setResolveMsg] = useState<string | null>(null);

  if (cards.length === 0) {
    return (
      <Panel>
        <EmptyState
          icon="card"
          title="No cards yet"
          message="A virtual debit card is issued automatically for every active account."
        />
      </Panel>
    );
  }

  return (
    <div className="stack">
      {resolveMsg && <Notice kind="success">{resolveMsg}</Notice>}
      {cards.map((card) => {
        const account = bank.accounts.find((a) => a.id === card.accountId);
        if (!account) return null;
        return (
          <CardBlock
            key={card.id}
            card={card}
            account={account}
          />
        );
      })}

      {disputes.length > 0 && (
        <Panel title="Dispute cases" bodyPad={false}>
          <ul className="item-list">
            {disputes.map((d) => (
              <li key={d.id} className="item-row">
                <div className="item-main">
                  <div className="item-title">
                    <strong>{d.merchant}</strong> <StatusBadge status={d.status} />
                  </div>
                  <span className="item-meta">
                    {d.reference} · opened {fmtDateTime(d.createdAt)}
                  </span>
                  <span className="item-meta">Reason: {d.reason}</span>
                </div>
                <div className="item-side">
                  <div className="item-figure">
                    <span className="item-label">Provisional credit</span>
                    <strong><Money amount={d.amount} currency={d.currency} /></strong>
                  </div>
                  {admin && d.status === 'OPEN' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        const res = resolveDispute(d.id);
                        setResolveMsg(res.ok ? `Dispute ${d.reference} marked as resolved.` : res.message);
                      }}
                    >
                      Mark resolved
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}

function CardBlock({ card, account }: { card: DebitCard; account: BankAccount }) {
  const [limitOpen, setLimitOpen] = useState(false);
  const [limitValue, setLimitValue] = useState(card.monthlyLimit);
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [disputing, setDisputing] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  const auths = cardAuthorisationsForCard(card.id).slice(0, 5);
  const cardTxs = transactionsForAccount(account.id)
    .filter((t) => t.channel === 'CARD' && t.direction === 'DEBIT')
    .slice(0, 6);
  const spent = cardSpendThisMonth(card);
  const spentNum = Number(spent);
  const limitNum = Number(card.monthlyLimit);
  const pct = limitNum > 0 ? Math.min(100, Math.round((spentNum / limitNum) * 100)) : 0;

  function saveLimit(ev: FormEvent) {
    ev.preventDefault();
    const res = setCardLimit(card.id, limitValue);
    if (!res.ok) {
      setNotice({ kind: 'error', text: res.message });
      return;
    }
    setNotice({ kind: 'success', text: `Monthly limit set to ${formatMoney(limitValue, 'CHF')}.` });
    setLimitOpen(false);
  }

  function toggleFreeze() {
    setCardFrozen(card.id, !card.frozen);
    setNotice({
      kind: 'success',
      text: card.frozen ? `Card ending ${card.last4} unfrozen.` : `Card ending ${card.last4} frozen. New authorisations will be declined.`,
    });
  }

  function handleReplace() {
    const res = replaceCard(card.id);
    setConfirmReplace(false);
    if (!res.ok) {
      setNotice({ kind: 'error', text: res.message });
      return;
    }
    setNotice({ kind: 'success', text: `A new virtual card ending ${res.last4} has been issued. The old card stops working immediately.` });
  }

  function submitDispute(ev: FormEvent, txId: string, amount: string, currency: string) {
    ev.preventDefault();
    const res = disputeTransaction(txId, reason);
    if (!res.ok) {
      setNotice({ kind: 'error', text: res.message });
      return;
    }
    setNotice({
      kind: 'success',
      text: `Dispute ${res.reference} opened. A provisional credit of ${formatMoney(amount, currency)} has been added to ${account.name} while the case is reviewed.`,
    });
    setDisputing(null);
    setReason('');
  }

  return (
    <Panel
      title={`${account.name} · ${card.virtual ? 'Virtual debit card' : 'Debit card'}`}
      actions={<StatusBadge status={card.frozen ? 'FROZEN' : 'ACTIVE'} />}
    >
      <div className="card-grid">
        <div className="stack">
          <div className={`debit-card${card.frozen ? ' frozen' : ''}`} aria-label={`Debit card ending ${card.last4}${card.frozen ? ', frozen' : ''}`}>
            <div className="debit-card-top">
              <img src="/logo.svg" alt="" className="debit-card-logo" />
              <span className="debit-card-type">{card.network}</span>
            </div>
            <div className="debit-chip" aria-hidden="true" />
            <div>
              <div className="debit-num">•••• •••• •••• {card.last4}</div>
              <div className="debit-card-bottom">
                <span>{card.holder}</span>
                <span>Expires {card.expiry}</span>
              </div>
            </div>
          </div>
          <p className="muted tnum">Linked to {account.name} · IBAN {accountIban(account)}</p>

          <div className="form-actions">
            <Button size="sm" variant="secondary" onClick={toggleFreeze}>
              {card.frozen ? 'Unfreeze card' : 'Freeze card'}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setLimitOpen((v) => !v)}>
              Monthly limit
            </Button>
            <Button size="sm" variant="secondary" onClick={() => { setConfirmReplace(true); setNotice(null); }}>
              Replace card
            </Button>
          </div>

          {card.frozen && (
            <p className="muted">This card is frozen. Authorisations are declined until you unfreeze it.</p>
          )}

          {limitOpen && (
            <form className="inline-form" onSubmit={saveLimit} noValidate>
              <div className="field">
                <label htmlFor={`limit-${card.id}`}>Monthly limit (CHF)</label>
                <input
                  id={`limit-${card.id}`}
                  className="input tnum"
                  inputMode="decimal"
                  value={limitValue}
                  onChange={(e) => setLimitValue(e.target.value)}
                />
              </div>
              <div className="form-actions">
                <Button size="sm" type="submit">Save limit</Button>
                <Button size="sm" type="button" variant="secondary" onClick={() => { setLimitOpen(false); setLimitValue(card.monthlyLimit); }}>Cancel</Button>
              </div>
            </form>
          )}

          {confirmReplace && (
            <div className="confirm-bar confirm-inline">
              <span>Replace this card? The current card stops working and pending authorisations are released.</span>
              <div className="row">
                <Button size="sm" variant="danger" onClick={handleReplace}>Replace card</Button>
                <Button size="sm" variant="secondary" onClick={() => setConfirmReplace(false)}>Cancel</Button>
              </div>
            </div>
          )}

          {notice && <Notice kind={notice.kind}>{notice.text}</Notice>}

          <div className="limit-meter">
            <div className="limit-meter-head">
              <span className="item-label">Spent this month</span>
              <span className="tnum">
                <Money amount={spent} currency="CHF" /> of <Money amount={card.monthlyLimit} currency="CHF" />
              </span>
            </div>
            <div className={`progress${spentNum > limitNum ? ' over' : ''}`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Monthly card spend">
              <span style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>

        <div className="card-side">
          <div>
            <h3 className="sub-title">Recent authorisations</h3>
            {auths.length === 0 ? (
              <p className="muted">No recent card authorisations.</p>
            ) : (
              <ul className="mini-list">
                {auths.map((a) => (
                  <li key={a.id}>
                    <div className="tx-main">
                      <span className="tx-desc">{a.merchant}</span>
                      <span className="tx-meta">{fmtDateTime(a.occurredAt)}</span>
                    </div>
                    <div className="mini-side">
                      <Money amount={a.amount} currency={a.currency} />
                      <StatusBadge status={a.status} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h3 className="sub-title">Card payments</h3>
            {cardTxs.length === 0 ? (
              <p className="muted">No card payments on this account yet.</p>
            ) : (
              <ul className="mini-list">
                {cardTxs.map((tx) => (
                  <li key={tx.id} className={tx.status === 'PENDING' ? 'tx-pending' : undefined}>
                    <div className="tx-main">
                      <span className="tx-desc">{tx.description}</span>
                      <span className="tx-meta tnum">
                        {fmtDateTime(tx.postedAt)} · {tx.reference}
                      </span>
                      <div className="inline-badges">
                        <StatusBadge status={tx.status} />
                        {tx.reversedBy && <StatusBadge status="REVERSED" />}
                        {tx.disputeId && <StatusBadge status="OPEN" label="Disputed" />}
                      </div>
                      {disputing === tx.id && (
                        <form className="action-box" onSubmit={(ev) => submitDispute(ev, tx.id, tx.amount, tx.currency)} noValidate>
                          <div className="field">
                            <label htmlFor={`dispute-${tx.id}`}>Reason for the dispute</label>
                            <textarea
                              id={`dispute-${tx.id}`}
                              className="input textarea"
                              rows={2}
                              value={reason}
                              placeholder="e.g. Goods not received, or amount charged twice"
                              onChange={(e) => { setReason(e.target.value); setNotice(null); }}
                            />
                          </div>
                          <div className="form-actions">
                            <Button size="sm" type="submit">Submit dispute</Button>
                            <Button size="sm" type="button" variant="secondary" onClick={() => { setDisputing(null); setReason(''); }}>Cancel</Button>
                          </div>
                        </form>
                      )}
                    </div>
                    <div className="mini-side">
                      <TxAmount tx={tx} />
                      {!tx.disputeId && tx.status !== 'PENDING' && disputing !== tx.id && (
                        <Button size="sm" variant="secondary" onClick={() => { setDisputing(tx.id); setReason(''); setNotice(null); }}>
                          Dispute
                        </Button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <p className="muted">
              Disputing a card payment adds a provisional credit to {account.name} straight away and opens a case for review.
            </p>
          </div>
        </div>
      </div>
    </Panel>
  );
}
