import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, EmptyState, Panel } from '../../components/ui';
import { useBank } from '../../lib/bankStore';
import { useCurrentUser } from '../../lib/auth';
import { accountLabel } from '../../lib/accounts';
import { PageHeader } from './PageHeader';
import { Statement } from './Statement';

export function TransactionsPage() {
  const navigate = useNavigate();
  const bank = useBank();
  const user = useCurrentUser();
  const [params, setParams] = useSearchParams();
  const accounts = bank.accounts.filter((a) => a.clientId === user?.clientId);
  const account = accounts.find((a) => a.id === params.get('account')) ?? accounts[0];

  return (
    <div className="stack">
      <PageHeader
        crumb="Transaction History"
        title="Transaction history"
        subtitle="Every entry on your accounts, newest first, with the balance after each one."
      />
      {accounts.length === 0 && (
        <Panel>
          <EmptyState
            icon="wallet"
            title="No accounts yet"
            message="Open an account to start building a history."
            action={<Button onClick={() => navigate('/dashboard')}>Go to summary</Button>}
          />
        </Panel>
      )}
      {account && (
        <>
          <div className="field account-picker">
            <label htmlFor="history-account">Account</label>
            <select
              id="history-account"
              className="select"
              value={account.id}
              onChange={(e) => setParams({ account: e.target.value }, { replace: true })}
            >
              {accounts.map((a) => <option key={a.id} value={a.id}>{accountLabel(a)}</option>)}
            </select>
          </div>
          <Statement key={account.id} account={account} onTransfer={() => navigate('/dashboard/transfer')} />
        </>
      )}
    </div>
  );
}
