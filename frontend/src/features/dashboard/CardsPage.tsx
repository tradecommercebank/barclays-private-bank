import { useCurrentUser } from '../../lib/auth';
import { clientById } from '../../lib/bankStore';
import { CardsPanel } from '../money/CardsPanel';
import { PageHeader } from './PageHeader';

export function CardsPage() {
  const user = useCurrentUser();
  const client = clientById(user?.clientId);
  if (!client) return null;
  return (
    <div className="stack">
      <PageHeader
        crumb="Cards"
        title="Cards"
        subtitle="One virtual debit card for every account. Freeze, set a monthly limit, replace or dispute a card payment."
      />
      <CardsPanel clientId={client.id} />
    </div>
  );
}
