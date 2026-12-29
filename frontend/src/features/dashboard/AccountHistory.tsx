import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Balance, Button, EmptyState, Panel, Skeleton } from '../../components/ui';
import { accountApi } from '../../lib/services';
import { accountNumber } from '../../lib/accounts';
import { PageHeader } from './PageHeader';
import { Statement } from './Statement';

/**
 * Account statement (Requirements 14.7, 14.8): ledger entries with a running balance,
 * 50 per page, in a dense statement table.
 */
export function AccountHistory() {
  const { accountId = '' } = useParams<{ accountId: string }>();
  const navigate = useNavigate();

  const { data: account, isLoading } = useQuery({
    queryKey: ['accounts'],
    queryFn: accountApi.list,
    select: (accounts) => accounts.find((a) => a.id === accountId),
  });

  return (
    <div className="stack">
      <PageHeader
        crumb="Account Summary / Statement"
        title="Account Statement"
        subtitle={<span className="tnum">A/C {accountNumber(accountId)}{account && ` · ${account.currency}`}</span>}
        actions={<Button variant="secondary" size="sm" onClick={() => navigate('/dashboard')}>← Back to Summary</Button>}
      />

      {isLoading && <Panel title="Account Details"><Skeleton /></Panel>}
      {!isLoading && !account && (
        <Panel><EmptyState icon="wallet" title="Account not found" message="This account is not in your list."
          action={<Button onClick={() => navigate('/dashboard')}>View my accounts</Button>} /></Panel>
      )}
      {account && (
        <>
          <Panel title="Account Details">
            <dl className="kv">
              <dt>Account Type</dt><dd>Savings Account</dd>
              <dt>Currency</dt><dd>{account.currency}</dd>
              <dt>Status</dt><dd>{account.status}</dd>
              <dt>Available Balance</dt>
              <dd><Balance amount={account.availableBalance.amount} currency={account.currency} /></dd>
            </dl>
          </Panel>
          <Statement accountId={account.id} currency={account.currency} onTransfer={() => navigate('/dashboard/transfer')} />
        </>
      )}
    </div>
  );
}
