import { useCurrentUser } from '../../lib/auth';
import { clientById } from '../../lib/bankStore';
import { PayeesPanel } from '../money/PayeesPanel';
import { PageHeader } from './PageHeader';

export function PayeesPage() {
  const user = useCurrentUser();
  const client = clientById(user?.clientId);
  if (!client) return null;
  return (
    <div className="stack">
      <PageHeader
        crumb="Payees"
        title="Payees"
        subtitle="People and businesses you pay regularly. New payees have a 24-hour cooling period before the first payment."
      />
      <PayeesPanel clientId={client.id} />
    </div>
  );
}
