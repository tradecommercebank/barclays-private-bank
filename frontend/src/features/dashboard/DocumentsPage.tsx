import { useCurrentUser } from '../../lib/auth';
import { clientById } from '../../lib/bankStore';
import { DocumentsPanel } from '../money/DocumentsPanel';
import { PageHeader } from './PageHeader';

export function DocumentsPage() {
  const user = useCurrentUser();
  const client = clientById(user?.clientId);
  if (!client) return null;
  return (
    <div className="stack">
      <PageHeader
        crumb="Documents"
        title="Documents"
        subtitle="Monthly statements as PDF or CSV, and a certificate of balance for each account."
      />
      <DocumentsPanel client={client} />
    </div>
  );
}
