import { EmptyState, Panel } from '../../components/ui';
import { useBank } from '../../lib/bankStore';
import { PageHeader } from '../dashboard/PageHeader';

/** Call-back requests sent from the Contact page. */
export function AdminCallbacks() {
  const bank = useBank();

  return (
    <div className="stack">
      <PageHeader
        crumb="Administration / Call-back requests"
        title="Call-back requests"
        subtitle="Requests sent from the Contact page. Call each client back in the slot they chose."
      />
      <Panel title="Requests" bodyPad={false}>
        {bank.callbacks.length === 0 ? (
          <EmptyState
            icon="phone"
            title="No call-back requests yet"
            message="When a client or visitor asks for a call back from the Contact page, their request appears here."
          />
        ) : (
          <table className="table stack-mobile">
            <thead>
              <tr>
                <th>Received</th><th>Name</th><th>Phone</th><th>Best time</th><th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {bank.callbacks.map((c) => (
                <tr key={c.id}>
                  <td data-label="Received" className="tnum">
                    {new Date(c.createdAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
                  </td>
                  <td data-label="Name"><strong>{c.name}</strong></td>
                  <td data-label="Phone" className="tnum">{c.phone}</td>
                  <td data-label="Best time">{c.bestTime}</td>
                  <td data-label="Notes">{c.notes || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>
    </div>
  );
}
