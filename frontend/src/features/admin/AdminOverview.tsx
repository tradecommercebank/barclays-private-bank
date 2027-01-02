import { Link, useNavigate } from 'react-router-dom';
import { Balance, Button, Money, Panel } from '../../components/ui';
import { totalsByCurrency } from '../../lib/accounts';
import { clientName, useBank } from '../../lib/bankStore';
import { PageHeader } from '../dashboard/PageHeader';

/** Administration overview: key figures across clients, accounts and requests. */
export function AdminOverview() {
  const navigate = useNavigate();
  const bank = useBank();

  const activeAccounts = bank.accounts.filter((a) => a.status === 'ACTIVE');
  const totals = totalsByCurrency(bank.accounts);
  const openCallbacks = bank.callbacks.filter((c) => !c.handled);
  const recent = [...bank.transactions]
    .map((tx, index) => ({ tx, index }))
    .sort((a, b) => b.tx.postedAt.localeCompare(a.tx.postedAt) || b.index - a.index)
    .slice(0, 6)
    .map(({ tx }) => tx);

  const clients = [...bank.clients].sort((a, b) => clientName(a).localeCompare(clientName(b)));

  function accountCount(clientId: string): number {
    return bank.accounts.filter((a) => a.clientId === clientId).length;
  }

  return (
    <div className="stack">
      <PageHeader
        crumb="Administration / Overview"
        title="Overview"
        subtitle="The client records, accounts and requests held in this browser, at a glance."
        actions={<Button onClick={() => navigate('/admin/clients/new')}>+ New client</Button>}
      />

      <div className="summary-strip">
        <div className="summary-tile">
          <span>Clients on record</span>
          <strong className="tnum">{bank.clients.length}</strong>
        </div>
        <div className="summary-tile">
          <span>Active accounts</span>
          <strong className="tnum">{activeAccounts.length}</strong>
        </div>
        {totals.map(([currency, total]) => (
          <div className="summary-tile" key={currency}>
            <span>Total holdings · {currency}</span>
            <strong><Balance amount={total} currency={currency} /></strong>
          </div>
        ))}
        <div className="summary-tile">
          <span>Open call-backs</span>
          <strong className="tnum">{openCallbacks.length}</strong>
        </div>
      </div>

      <div className="home-grid">
        <Panel
          title="Clients"
          bodyPad={false}
          actions={<Button size="sm" variant="secondary" onClick={() => navigate('/admin/clients')}>View all clients</Button>}
        >
          {clients.length === 0 ? (
            <div className="panel-body">
              <p className="muted">No client records yet. Add the first client to get started.</p>
            </div>
          ) : (
            <table className="table stack-mobile">
              <thead>
                <tr>
                  <th>Client</th><th>Accounts</th><th>Status</th><th><span className="sr-only">Open</span></th>
                </tr>
              </thead>
              <tbody>
                {clients.slice(0, 5).map((c) => (
                  <tr key={c.id}>
                    <td data-label="Client">
                      <Link to={`/admin/clients/${c.id}`} className="strong-link"><strong>{clientName(c)}</strong></Link>
                      <span className="cell-sub">{c.segment}</span>
                    </td>
                    <td data-label="Accounts" className="tnum">{accountCount(c.id)}</td>
                    <td data-label="Status">
                      <span className={`badge ${c.status === 'ACTIVE' ? 'badge-active' : 'badge-closed'}`}>{c.status}</span>
                    </td>
                    <td className="cell-action">
                      <Link className="btn btn-secondary btn-sm" to={`/admin/clients/${c.id}`}>Open record</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>

        <Panel
          title="Call-back requests"
          bodyPad={false}
          actions={<Button size="sm" variant="secondary" onClick={() => navigate('/admin/callbacks')}>View all</Button>}
        >
          {openCallbacks.length === 0 ? (
            <div className="panel-body">
              <p className="muted">No open call-back requests right now.</p>
            </div>
          ) : (
            <ul className="tx-list">
              {openCallbacks.slice(0, 5).map((c) => (
                <li key={c.id}>
                  <div className="tx-main">
                    <span className="tx-desc">{c.name}</span>
                    <span className="tx-meta">{c.phone} · {c.bestTime}</span>
                  </div>
                  <span className="tx-meta tnum">
                    {new Date(c.createdAt).toLocaleDateString('en-GB')}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Recent transactions across clients" bodyPad={false}>
        {recent.length === 0 ? (
          <div className="panel-body"><p className="muted">No transactions recorded yet.</p></div>
        ) : (
          <table className="table stack-mobile">
            <thead>
              <tr>
                <th>Date</th><th>Client</th><th>Account</th><th>Description</th><th className="num">Amount</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((tx) => {
                const account = bank.accounts.find((a) => a.id === tx.accountId);
                const owner = bank.clients.find((c) => c.id === (account?.clientId ?? tx.clientId));
                const credit = tx.direction === 'CREDIT';
                return (
                  <tr key={tx.id}>
                    <td data-label="Date" className="tnum">{new Date(tx.postedAt).toLocaleDateString('en-GB')}</td>
                    <td data-label="Client">{owner ? clientName(owner) : '—'}</td>
                    <td data-label="Account">{account ? account.name : '—'}</td>
                    <td data-label="Description">{tx.description}</td>
                    <td data-label="Amount" className={`num ${credit ? 'money-positive' : 'money-negative'}`}>
                      {credit ? '+' : '−'} <Money amount={tx.amount} currency={tx.currency} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Panel>
    </div>
  );
}
