import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, EmptyState, Panel } from '../../components/ui';
import { Icon } from '../../components/icons';
import { useCurrentUser } from '../../lib/auth';
import {
  accountIban,
  accountSummary,
  accountsForClient,
  clientById,
  transactionsForClient,
  upcomingPayments,
  useBank,
} from '../../lib/bankStore';
import { totalsByCurrency } from '../../lib/accounts';
import {
  HiddenMoney,
  StatusBadge,
  TxAmount,
  asOfZurich,
  fmtDate,
  fmtDateStr,
  useNow,
} from '../money/common';
import { PageHeader } from './PageHeader';

const HIDE_KEY = 'pb.hide-balances';

function initialHidden(): boolean {
  try {
    return localStorage.getItem(HIDE_KEY) === '1';
  } catch {
    return false;
  }
}

/** Client overview: position per currency, accounts, next payments and recent activity. */
export function DashboardHome() {
  const user = useCurrentUser();
  const bank = useBank();
  const now = useNow(30_000);
  const [hidden, setHidden] = useState(initialHidden);

  function toggleHidden() {
    setHidden((prev) => {
      const next = !prev;
      try {
        if (next) localStorage.setItem(HIDE_KEY, '1');
        else localStorage.removeItem(HIDE_KEY);
      } catch {
        /* ignore unavailable storage */
      }
      return next;
    });
  }

  const client = clientById(user?.clientId);
  if (!client) return null;

  const accounts = accountsForClient(client.id);
  const totals = totalsByCurrency(accounts);
  const upcoming = upcomingPayments(client.id).slice(0, 5);
  const recent = transactionsForClient(client.id, 5);
  const accountName = (id: string) => bank.accounts.find((a) => a.id === id)?.name ?? '—';

  return (
    <div className="stack">
      <PageHeader
        crumb="Overview"
        title={`Good day, ${client.firstName}`}
        subtitle={`As at ${asOfZurich(now)}`}
        actions={(
          <Button variant="secondary" size="sm" onClick={toggleHidden} aria-pressed={hidden}>
            <Icon name={hidden ? 'eyeOff' : 'eye'} size={16} />
            {hidden ? 'Show balances' : 'Hide balances'}
          </Button>
        )}
      />

      {totals.length > 0 && (
        <div className="summary-strip">
          {totals.map(([currency, total]) => (
            <div className="summary-tile" key={currency}>
              <span>Total position · {currency}</span>
              <strong><HiddenMoney amount={total} currency={currency} hidden={hidden} /></strong>
            </div>
          ))}
        </div>
      )}

      <div className="quick-bar">
        <Link className="quick-action" to="/dashboard/payments">
          <Icon name="transfer" />
          <span>Send money<small>Own accounts, payees, IBAN</small></span>
        </Link>
        <Link className="quick-action" to="/dashboard/payees">
          <Icon name="users" />
          <span>Payees<small>Saved beneficiaries</small></span>
        </Link>
        <Link className="quick-action" to="/dashboard/documents">
          <Icon name="document" />
          <span>Documents<small>Statements &amp; certificates</small></span>
        </Link>
      </div>

      <Panel
        title="Accounts"
        bodyPad={accounts.length === 0}
        actions={<Link className="muted-link" to="/dashboard/accounts">All accounts</Link>}
      >
        {accounts.length === 0 ? (
          <EmptyState
            icon="wallet"
            title="No accounts yet"
            message="Open an account to start holding and moving money with us."
            action={<Link className="btn btn-primary btn-sm" to="/dashboard/accounts">Open an account</Link>}
          />
        ) : (
          <ul className="ov-list">
            {accounts.map((a) => {
              const s = accountSummary(a);
              return (
                <li key={a.id}>
                  <Link className="ov-acct" to={`/dashboard/accounts/${a.id}`}>
                    <div className="ov-acct-main">
                      <span className="ov-acct-name">
                        {a.name} {a.frozen && <StatusBadge status="FROZEN" />}
                        {a.status !== 'ACTIVE' && <StatusBadge status="CLOSED" />}
                      </span>
                      <span className="ov-acct-meta tnum">IBAN {accountIban(a)} · A/C {a.number}</span>
                    </div>
                    <div className="ov-fig ov-fig-main">
                      <span>Available</span>
                      <strong><HiddenMoney amount={s.available} currency={a.currency} hidden={hidden} /></strong>
                    </div>
                    <div className="ov-fig">
                      <span>Balance</span>
                      <HiddenMoney amount={s.balance} currency={a.currency} hidden={hidden} />
                    </div>
                    <div className="ov-fig">
                      <span>Held</span>
                      <HiddenMoney amount={s.held} currency={a.currency} hidden={hidden} />
                    </div>
                    <div className="ov-fig">
                      <span>Pending</span>
                      <HiddenMoney amount={s.pending} currency={a.currency} hidden={hidden} />
                    </div>
                    <span className="ov-chev" aria-hidden="true"><Icon name="chevron" size={18} /></span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <div className="home-bottom-grid">
        <Panel
          title="Upcoming payments"
          bodyPad={upcoming.length === 0}
          actions={<Link className="muted-link" to="/dashboard/payments?tab=upcoming">Manage</Link>}
        >
          {upcoming.length === 0 ? (
            <EmptyState
              icon="calendar"
              title="Nothing scheduled"
              message="Scheduled payments and standing orders will appear here before they leave your account."
            />
          ) : (
            <ul className="tx-list">
              {upcoming.map((item) => (
                <li key={item.key}>
                  <div className="tx-main">
                    <span className="tx-desc">{item.name}</span>
                    <span className="tx-meta">
                      {item.type} · {fmtDateStr(item.date)} · from {item.fromAccountName}
                    </span>
                  </div>
                  <span className="tx-amt tnum">
                    <HiddenMoney amount={item.amount} currency={item.currency} hidden={hidden} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Recent activity"
          bodyPad={recent.length === 0}
          actions={<Link className="muted-link" to="/dashboard/accounts">Accounts</Link>}
        >
          {recent.length === 0 ? (
            <EmptyState
              icon="history"
              title="No transactions yet"
              message="Payments, transfers and card spending will show here as they happen."
            />
          ) : (
            <ul className="tx-list">
              {recent.map((tx) => (
                <li key={tx.id} className={tx.status === 'PENDING' ? 'tx-pending' : undefined}>
                  <div className="tx-main">
                    <span className="tx-desc">{tx.description}</span>
                    <span className="tx-meta">
                      {accountName(tx.accountId)} · {fmtDate(tx.postedAt)} · <StatusBadge status={tx.status} />
                    </span>
                  </div>
                  <TxAmount tx={tx} hidden={hidden} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
