import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Balance, Button, EmptyState, Money, Notice, Panel, Skeleton } from '../../components/ui';
import { Account, accountApi } from '../../lib/services';
import { accountNumber, CURRENCIES, dominantCurrency, totalsByCurrency } from '../../lib/accounts';
import { PageHeader } from './PageHeader';
import { TransferForm } from './TransferForm';

/**
 * Account summary (Requirement 14.1, 14.10): owned accounts with balances, an empty state,
 * and the fund-transfer panel.
 */
export function DashboardHome() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [picked, setPicked] = useState<string | null>(null);

  const { data: accounts, isLoading, isError, refetch } = useQuery({
    queryKey: ['accounts'],
    queryFn: accountApi.list,
  });
  // Until the user picks one, follow the currency most of their accounts are held in.
  const newCurrency = picked ?? dominantCurrency(accounts ?? []);

  const openAccount = useMutation({
    mutationFn: () => accountApi.open(newCurrency),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['accounts'] }),
  });

  return (
    <div className="stack">
      <PageHeader
        crumb="Account Summary"
        title="Account Summary"
        subtitle="Balances are derived in real time from the bank ledger."
        actions={(
          <div className="row">
            <select className="select currency-select" value={newCurrency} disabled={isLoading}
              onChange={(e) => setPicked(e.target.value)} aria-label="Currency for new account">
              {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <Button loading={openAccount.isPending} disabled={isLoading} onClick={() => openAccount.mutate()}>
              + Open Account
            </Button>
          </div>
        )}
      />
      {openAccount.isError && <Notice kind="error">The account could not be opened. Please try again.</Notice>}

      {accounts && accounts.length > 0 && (
        <div className="summary-strip">
          {totalsByCurrency(accounts).map(([currency, total]) => (
            <div className="summary-tile" key={currency}>
              <span>Net balance · {currency}</span>
              <strong><Balance amount={total} currency={currency} /></strong>
            </div>
          ))}
        </div>
      )}

      <div className="home-grid">
        <Panel
          title="My Accounts"
          actions={accounts && accounts.length > 0 ? (
            <span className="muted">{accounts.length} account{accounts.length > 1 ? 's' : ''}</span>
          ) : undefined}
        >
          {isLoading && <Skeleton lines={6} label="Loading accounts" />}
          {isError && (
            <div className="stack">
              <Notice kind="error">Your accounts could not be loaded.</Notice>
              <Button variant="secondary" onClick={() => refetch()}>Try again</Button>
            </div>
          )}
          {accounts && accounts.length === 0 && (
            <EmptyState icon="wallet" title="No accounts yet" message="Open your first account to start banking."
              action={<Button loading={openAccount.isPending} onClick={() => openAccount.mutate()}>Open a {newCurrency} account</Button>} />
          )}
          {accounts && accounts.length > 0 && (
            <div className="acct-grid">
              {accounts.map((a) => (
                <AccountCard key={a.id} account={a} onOpen={() => navigate(`/dashboard/accounts/${a.id}`)} />
              ))}
            </div>
          )}
        </Panel>

        {isLoading ? <Panel title="Fund Transfer"><Skeleton lines={6} /></Panel> : <TransferForm accounts={accounts ?? []} />}
      </div>
    </div>
  );
}

function AccountCard({ account, onOpen }: { account: Account; onOpen: () => void }) {
  const { amount } = account.availableBalance;
  const overdrawn = Number(amount) < 0;
  const limit = Number(account.overdraftLimit.amount);
  return (
    <div className={`acct ${overdrawn ? 'acct-overdrawn' : ''}`} role="button" tabIndex={0} onClick={onOpen}
      onKeyDown={(e) => e.key === 'Enter' && onOpen()}>
      <div className="acct-top">
        <div>
          <div className="acct-type">Savings · {account.currency}</div>
          <div className="acct-no tnum">A/C {accountNumber(account.id)}</div>
        </div>
        <span className={`badge ${account.status === 'ACTIVE' ? 'badge-active' : 'badge-closed'}`}>
          {account.status}
        </span>
      </div>
      <div>
        <div className="acct-bal-label">{overdrawn ? 'Overdrawn balance' : 'Available Balance'}</div>
        <div className="acct-bal"><Balance amount={amount} currency={account.currency} /></div>
      </div>
      <div className="acct-foot">
        <span>Overdraft limit</span>
        <span className="tnum"><Money amount={account.overdraftLimit.amount} currency={account.currency} /></span>
      </div>
      {overdrawn && (
        <div className="acct-foot">
          <span>Overdraft remaining</span>
          <span className="tnum"><Money amount={(limit + Number(amount)).toFixed(2)} currency={account.currency} /></span>
        </div>
      )}
    </div>
  );
}
