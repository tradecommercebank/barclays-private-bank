import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Balance, Button, EmptyState, Money, Notice, Panel } from '../../components/ui';
import { Icon, type IconName } from '../../components/icons';
import { dominantCurrency, totalsByCurrency } from '../../lib/accounts';
import { CURRENCIES, openAccount, transactionsForClient, useBank } from '../../lib/bankStore';
import type { BankAccount } from '../../lib/bankStore';
import { useCurrentUser } from '../../lib/auth';
import { BRAND } from '../../lib/brand';
import { PageHeader } from './PageHeader';
import { TransferForm } from './TransferForm';

const QUICK: [string, IconName, string, string][] = [
  ['/dashboard/transfer', 'transfer', 'Transfer money', 'Between your own accounts'],
  ['/dashboard/transactions', 'history', 'Statements & history', 'Every entry with running balance'],
  ['/dashboard/contact', 'phone', 'Contact your banker', 'Request a callback'],
];

function readableDate(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Account summary: all of the client's accounts, balances, quick actions and recent activity. */
export function DashboardHome() {
  const navigate = useNavigate();
  const bank = useBank();
  const user = useCurrentUser();
  const [picked, setPicked] = useState<string | null>(null);
  const [opened, setOpened] = useState<string | null>(null);

  const client = bank.clients.find((c) => c.id === user?.clientId);
  const accounts = client ? bank.accounts.filter((a) => a.clientId === client.id) : [];
  const newCurrency = picked ?? dominantCurrency(accounts);
  const recent = client ? transactionsForClient(client.id, 6) : [];

  if (!client) {
    return (
      <div className="stack">
        <PageHeader crumb="Account Summary" title="Account Summary" subtitle="Your client record could not be found." />
        <Panel><EmptyState icon="wallet" title="No client record" message="Contact the Private Bank so we can link your login to your records." /></Panel>
      </div>
    );
  }

  function handleOpenAccount() {
    const account = openAccount(client!.id, newCurrency);
    setOpened(account.name);
  }

  return (
    <div className="stack">
      <PageHeader
        crumb="Account Summary"
        title={`Welcome back, ${client.firstName}`}
        subtitle="Your accounts, balances and recent activity at a glance."
        actions={(
          <div className="row">
            <select
              className="select currency-select"
              value={newCurrency}
              onChange={(e) => setPicked(e.target.value)}
              aria-label="Currency for new account"
            >
              {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <Button onClick={handleOpenAccount}>Open account</Button>
          </div>
        )}
      />
      {opened && <Notice kind="success">{opened} opened in {newCurrency}. It is ready to use.</Notice>}

      {accounts.length > 0 && (
        <div className="summary-strip">
          {totalsByCurrency(accounts).map(([currency, total]) => (
            <div className="summary-tile" key={currency}>
              <span>Net balance · {currency}</span>
              <strong><Balance amount={total} currency={currency} /></strong>
            </div>
          ))}
        </div>
      )}

      <nav className="quick-bar" aria-label="Quick actions">
        {QUICK.map(([to, icon, label, hint]) => (
          <Link className="quick-action" to={to} key={to}>
            <Icon name={icon} size={20} />
            <span>{label}<small>{hint}</small></span>
          </Link>
        ))}
      </nav>

      <div className="home-grid">
        <Panel
          title="My accounts"
          actions={accounts.length > 0 ? (
            <span className="muted">{accounts.length} account{accounts.length > 1 ? 's' : ''} · {client.segment}</span>
          ) : undefined}
        >
          {accounts.length === 0 && (
            <EmptyState
              icon="wallet"
              title="No accounts yet"
              message="Your first account can be opened here. A private banker will confirm it with you."
              action={<Button onClick={handleOpenAccount}>Open a {newCurrency} account</Button>}
            />
          )}
          {accounts.length > 0 && (
            <div className="acct-grid">
              {accounts.map((a) => (
                <AccountCard key={a.id} account={a} onOpen={() => navigate(`/dashboard/accounts/${a.id}`)} />
              ))}
            </div>
          )}
        </Panel>

        {accounts.length >= 2
          ? <TransferForm accounts={accounts} />
          : (
            <Panel title="Fund transfer">
              <p className="muted">
                You need two active accounts in the same currency to move money between them.
                Open a second account and the transfer form will appear here.
              </p>
            </Panel>
          )}
      </div>

      <Panel
        title="Recent activity"
        bodyPad={false}
        actions={(
          <Button variant="secondary" size="sm" onClick={() => navigate('/dashboard/transactions')}>
            View all activity
          </Button>
        )}
      >
        {recent.length === 0
          ? <div className="panel-body"><p className="muted">No transactions yet. Entries appear here as soon as money moves.</p></div>
          : (
            <table className="table stack-mobile">
              <thead>
                <tr>
                  <th>Date</th><th>Description</th><th>Account</th>
                  <th className="num">Amount</th><th className="num">Balance</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((tx) => {
                  const account = bank.accounts.find((a) => a.id === tx.accountId);
                  const credit = tx.direction === 'CREDIT';
                  return (
                    <tr key={tx.id}>
                      <td data-label="Date" className="tnum">{new Date(tx.postedAt).toLocaleDateString('en-GB')}</td>
                      <td data-label="Description">{tx.description}</td>
                      <td data-label="Account">{account ? `${account.name} · ••${account.number.replace(/\D/g, '').slice(-4)}` : '—'}</td>
                      <td data-label="Amount" className={`num ${credit ? 'money-positive' : 'money-negative'}`}>
                        {credit ? '+' : '−'} <Money amount={tx.amount} currency={tx.currency} />
                      </td>
                      <td data-label="Balance" className="num"><Balance amount={tx.balanceAfter} currency={tx.currency} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
      </Panel>

      <div className="home-bottom-grid">
        <Panel title="Your relationship team">
          <dl className="kv">
            <dt>Relationship manager</dt><dd>{client.relationshipManager || 'Client Services'}</dd>
            <dt>Service</dt><dd>{client.segment}</dd>
            <dt>Client since</dt><dd>{readableDate(client.clientSince)}</dd>
          </dl>
          <p className="muted" style={{ margin: 'var(--space-4) 0 0' }}>
            Client Services is here Monday to Friday, 09:00 to 18:00 CET.
          </p>
          <div className="row" style={{ marginTop: 'var(--space-4)', flexWrap: 'wrap' }}>
            <Link className="btn btn-primary btn-sm" to="/dashboard/contact">Request a callback</Link>
            <a className="btn btn-secondary btn-sm" href={`mailto:${BRAND.email}`}>Email Client Services</a>
          </div>
        </Panel>

        <Panel
          title="Profile summary"
          actions={<Link className="muted-link" to="/dashboard/profile">View profile</Link>}
        >
          <dl className="kv">
            <dt>Full name</dt><dd>{[client.title, client.firstName, client.lastName].filter(Boolean).join(' ')}</dd>
            <dt>Email</dt><dd>{client.email || '—'}</dd>
            <dt>Phone</dt><dd className="tnum">{client.phone || '—'}</dd>
            <dt>Status</dt>
            <dd>
              <span className={`badge ${client.status === 'ACTIVE' ? 'badge-active' : 'badge-closed'}`}>
                {client.status}
              </span>
            </dd>
          </dl>
        </Panel>
      </div>
    </div>
  );
}

function AccountCard({ account, onOpen }: { account: BankAccount; onOpen: () => void }) {
  const overdrawn = Number(account.balance) < 0;
  const limit = Number(account.overdraftLimit);
  return (
    <div
      className={`acct ${overdrawn ? 'acct-overdrawn' : ''} ${account.status === 'CLOSED' ? 'acct-closed' : ''}`}
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(); } }}
      aria-label={`${account.name}, balance ${account.balance} ${account.currency}. Open statement.`}
    >
      <div className="acct-top">
        <div>
          <div className="acct-type">{account.type} · {account.currency}</div>
          <div className="acct-name">{account.name}</div>
          <div className="acct-no tnum">A/C {account.number}</div>
        </div>
        <span className={`badge ${account.status === 'ACTIVE' ? 'badge-active' : 'badge-closed'}`}>
          {account.status}
        </span>
      </div>
      <div>
        <div className="acct-bal-label">{overdrawn ? 'Overdrawn balance' : 'Available balance'}</div>
        <div className="acct-bal"><Balance amount={account.balance} currency={account.currency} /></div>
      </div>
      <div className="acct-foot">
        <span>Overdraft limit</span>
        <span className="tnum"><Money amount={account.overdraftLimit} currency={account.currency} /></span>
      </div>
      {overdrawn && (
        <div className="acct-foot">
          <span>Overdraft remaining</span>
          <span className="tnum"><Money amount={(limit + Number(account.balance)).toFixed(2)} currency={account.currency} /></span>
        </div>
      )}
      <div className="acct-view">View statement →</div>
    </div>
  );
}
