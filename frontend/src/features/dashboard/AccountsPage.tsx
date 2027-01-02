import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, EmptyState, Money, Notice, Panel } from '../../components/ui';
import { useCurrentUser } from '../../lib/auth';
import {
  CURRENCIES,
  accountIban,
  accountSummary,
  accountsForClient,
  clientById,
  openAccount,
  useBank,
} from '../../lib/bankStore';
import { StatusBadge } from '../money/common';
import { PageHeader } from './PageHeader';

export function AccountsPage() {
  const user = useCurrentUser();
  const bank = useBank();
  const client = clientById(user?.clientId);
  const [currency, setCurrency] = useState('CHF');
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  if (!client) return null;
  const accounts = accountsForClient(client.id);

  function handleOpen() {
    if (!client) return;
    const account = openAccount(client.id, currency);
    setConfirming(false);
    setNotice(`${account.name} opened. A/C ${account.number} · a virtual debit card has been issued for it.`.replace(account.name, account.name));
    void bank;
  }

  return (
    <div className="stack">
      <PageHeader
        crumb="Accounts"
        title="Accounts"
        subtitle="Every account held with Barclays Private Bank (Suisse) SA."
      />

      {notice && <Notice kind="success">{notice}</Notice>}

      <Panel title="Your accounts" bodyPad={accounts.length === 0}>
        {accounts.length === 0 ? (
          <EmptyState
            icon="wallet"
            title="No accounts yet"
            message="Open your first account below. Each account comes with its own IBAN and virtual debit card."
          />
        ) : (
          <div className="table-scroll">
            <table className="table stack-mobile">
              <thead>
                <tr>
                  <th scope="col">Account</th>
                  <th scope="col">IBAN</th>
                  <th scope="col" className="num">Balance</th>
                  <th scope="col" className="num">Available</th>
                  <th scope="col" className="num">Pending</th>
                  <th scope="col" className="num">Open</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((a) => {
                  const s = accountSummary(a);
                  return (
                    <tr key={a.id}>
                      <td data-label="Account">
                        <strong>{a.name}</strong>{' '}
                        {a.frozen && <StatusBadge status="FROZEN" />}
                        {a.status !== 'ACTIVE' && <StatusBadge status="CLOSED" />}
                        <span className="cell-sub tnum">A/C {a.number} · {a.type} · {a.currency}</span>
                      </td>
                      <td data-label="IBAN" className="tnum wrap-any">{accountIban(a)}</td>
                      <td data-label="Balance" className="num"><Money amount={s.balance} currency={a.currency} /></td>
                      <td data-label="Available" className="num"><strong><Money amount={s.available} currency={a.currency} /></strong></td>
                      <td data-label="Pending" className="num"><Money amount={s.pending} currency={a.currency} /></td>
                      <td data-label="Open" className="cell-action">
                        <Link className="btn btn-secondary btn-sm" to={`/dashboard/accounts/${a.id}`}>View</Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Panel title="Open another account">
        <div className="stack">
          <p className="muted">
            Open an additional savings account in CHF, USD, EUR, GBP or SGD. It is ready to use immediately, with its own IBAN and virtual debit card.
          </p>
          <div className="open-acct-row">
            <div className="field">
              <label htmlFor="open-currency">Currency</label>
              <select id="open-currency" className="select currency-select" value={currency}
                onChange={(e) => { setCurrency(e.target.value); setConfirming(false); setNotice(null); }}>
                {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            {!confirming && (
              <Button variant="secondary" onClick={() => { setConfirming(true); setNotice(null); }}>
                Open {currency} account
              </Button>
            )}
          </div>
          {confirming && (
            <div className="confirm-bar">
              <span>Open a new {currency} savings account in {client.firstName} {client.lastName}’s name?</span>
              <div className="row">
                <Button size="sm" onClick={handleOpen}>Open account</Button>
                <Button size="sm" variant="secondary" onClick={() => setConfirming(false)}>Cancel</Button>
              </div>
            </div>
          )}
        </div>
      </Panel>
    </div>
  );
}
