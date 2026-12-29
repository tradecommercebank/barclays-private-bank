import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button, EmptyState, Panel, Skeleton } from '../../components/ui';
import { accountApi } from '../../lib/services';
import { accountLabel } from '../../lib/accounts';
import { PageHeader } from './PageHeader';
import { Statement } from './Statement';

export function TransactionsPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { data: accounts, isLoading } = useQuery({ queryKey: ['accounts'], queryFn: accountApi.list });
  const account = accounts?.find((a) => a.id === params.get('account')) ?? accounts?.[0];

  return (
    <div className="stack">
      <PageHeader crumb="Transaction History" title="Transaction History"
        subtitle="Every ledger entry with its running balance, oldest first." />
      {isLoading && <Panel><Skeleton lines={6} label="Loading accounts" /></Panel>}
      {accounts && !account && (
        <Panel><EmptyState icon="wallet" title="No accounts yet" message="Open an account to start building a history."
          action={<Button onClick={() => navigate('/dashboard')}>Open an account</Button>} /></Panel>
      )}
      {account && (
        <>
          <div className="field account-picker">
            <label htmlFor="history-account">Account</label>
            <select id="history-account" className="select" value={account.id}
              onChange={(e) => setParams({ account: e.target.value }, { replace: true })}>
              {accounts!.map((a) => <option key={a.id} value={a.id}>{accountLabel(a)}</option>)}
            </select>
          </div>
          <Statement key={account.id} accountId={account.id} currency={account.currency}
            onTransfer={() => navigate('/dashboard/transfer')} />
        </>
      )}
    </div>
  );
}
