import { useNavigate } from 'react-router-dom';
import { Button, EmptyState, Panel } from '../../components/ui';
import { useBank } from '../../lib/bankStore';
import { useCurrentUser } from '../../lib/auth';
import { PageHeader } from './PageHeader';
import { TransferForm } from './TransferForm';

export function TransferPage() {
  const navigate = useNavigate();
  const bank = useBank();
  const user = useCurrentUser();
  const accounts = bank.accounts.filter((a) => a.clientId === user?.clientId);

  return (
    <div className="stack">
      <PageHeader
        crumb="Fund Transfer"
        title="Fund transfer"
        subtitle="Move money between your own accounts. Transfers between different currencies are not available."
      />
      {accounts.length < 2 && (
        <Panel>
          <EmptyState
            icon="transfer"
            title="Two accounts needed"
            message="Open a second account in the same currency to transfer between them."
            action={<Button onClick={() => navigate('/dashboard')}>Go to summary</Button>}
          />
        </Panel>
      )}
      {accounts.length >= 2 && (
        <div className="transfer-page">
          <TransferForm accounts={accounts} />
          <Panel title="Before you transfer">
            <ul className="tips">
              <li>Both accounts must use the same currency.</li>
              <li>You can use your available balance plus any arranged overdraft.</li>
              <li>A completed transfer shows a reference and appears in your history at once.</li>
              <li>Transfers are immediate and cannot be recalled once confirmed.</li>
            </ul>
          </Panel>
        </div>
      )}
    </div>
  );
}
