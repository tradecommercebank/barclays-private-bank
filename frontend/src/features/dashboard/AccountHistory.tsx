import { useParams, useNavigate } from 'react-router-dom';
import { Balance, Button, EmptyState, Panel } from '../../components/ui';
import { useBank } from '../../lib/bankStore';
import { useCurrentUser } from '../../lib/auth';
import { PageHeader } from './PageHeader';
import { Statement } from './Statement';

/** One account in full: details and its statement. */
export function AccountHistory() {
  const { accountId = '' } = useParams<{ accountId: string }>();
  const navigate = useNavigate();
  const bank = useBank();
  const user = useCurrentUser();
  const account = bank.accounts.find((a) => a.id === accountId && a.clientId === user?.clientId);

  return (
    <div className="stack">
      <PageHeader
        crumb="Account Summary / Statement"
        title={account ? account.name : 'Account statement'}
        subtitle={account ? <span className="tnum">A/C {account.number} · {account.currency}</span> : undefined}
        actions={<Button variant="secondary" size="sm" onClick={() => navigate('/dashboard')}>← Back to summary</Button>}
      />

      {!account && (
        <Panel>
          <EmptyState
            icon="wallet"
            title="Account not found"
            message="This account is not in your list."
            action={<Button onClick={() => navigate('/dashboard')}>View my accounts</Button>}
          />
        </Panel>
      )}

      {account && (
        <>
          <Panel title="Account details">
            <dl className="kv">
              <dt>Account</dt><dd>{account.name}</dd>
              <dt>Account number</dt><dd className="tnum">{account.number}</dd>
              <dt>Type</dt><dd>{account.type}</dd>
              <dt>Currency</dt><dd>{account.currency}</dd>
              <dt>Status</dt><dd>{account.status}</dd>
              <dt>Available balance</dt>
              <dd><Balance amount={account.balance} currency={account.currency} /></dd>
              <dt>Overdraft limit</dt>
              <dd><Balance amount={account.overdraftLimit} currency={account.currency} /></dd>
            </dl>
          </Panel>
          <Statement account={account} onTransfer={() => navigate('/dashboard/transfer')} />
        </>
      )}
    </div>
  );
}
