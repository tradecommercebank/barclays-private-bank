import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button, EmptyState, Notice, Panel, Skeleton } from '../../components/ui';
import { accountApi } from '../../lib/services';
import { PageHeader } from './PageHeader';
import { TransferForm } from './TransferForm';

export function TransferPage() {
  const navigate = useNavigate();
  const { data: accounts, isLoading, isError } = useQuery({ queryKey: ['accounts'], queryFn: accountApi.list });

  return (
    <div className="stack">
      <PageHeader crumb="Fund Transfer" title="Fund Transfer" subtitle="Move money between your own accounts." />
      {isLoading && <Panel><Skeleton lines={6} label="Loading accounts" /></Panel>}
      {isError && <Notice kind="error">Your accounts could not be loaded. Refresh to try again.</Notice>}
      {accounts && accounts.length < 2 && (
        <Panel><EmptyState icon="transfer" title="Two accounts needed"
          message="Open a second account in the same currency to transfer between them."
          action={<Button onClick={() => navigate('/dashboard')}>Open an account</Button>} /></Panel>
      )}
      {accounts && accounts.length >= 2 && (
        <div className="transfer-page">
          <TransferForm accounts={accounts} />
          <Panel title="Before you transfer">
            <ul className="tips">
              <li>Both accounts must use the same currency.</li>
              <li>You can use your available balance plus any arranged overdraft.</li>
              <li>A completed transfer shows a reference and appears in your history at once.</li>
            </ul>
          </Panel>
        </div>
      )}
    </div>
  );
}
