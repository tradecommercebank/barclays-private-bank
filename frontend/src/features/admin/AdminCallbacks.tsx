import { Button, EmptyState, Panel } from '../../components/ui';
import { deleteCallback, setCallbackHandled, useBank } from '../../lib/bankStore';
import { PageHeader } from '../dashboard/PageHeader';

/** Call-back requests sent from the Contact page; mark them handled or remove them. */
export function AdminCallbacks() {
  const bank = useBank();
  const open = bank.callbacks.filter((c) => !c.handled).length;

  return (
    <div className="stack">
      <PageHeader
        crumb="Administration / Call-back requests"
        title="Call-back requests"
        subtitle="Requests sent from the Contact page. Call each client back in the slot they chose."
      />
      <Panel
        title="Requests"
        bodyPad={false}
        actions={bank.callbacks.length > 0 ? (
          <span className="muted">{open} open · {bank.callbacks.length} total</span>
        ) : undefined}
      >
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
                <th>Status</th><th><span className="sr-only">Remove</span></th>
              </tr>
            </thead>
            <tbody>
              {bank.callbacks.map((c) => (
                <tr key={c.id} className={c.handled ? 'row-handled' : undefined}>
                  <td data-label="Received" className="tnum">
                    {new Date(c.createdAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
                  </td>
                  <td data-label="Name"><strong>{c.name}</strong></td>
                  <td data-label="Phone" className="tnum">{c.phone}</td>
                  <td data-label="Best time">{c.bestTime}</td>
                  <td data-label="Notes">{c.notes || '—'}</td>
                  <td data-label="Status">
                    <label className="cb-done">
                      <input
                        type="checkbox"
                        checked={c.handled}
                        onChange={(e) => setCallbackHandled(c.id, e.target.checked)}
                      />
                      <span>{c.handled ? 'Handled' : 'Open'}</span>
                    </label>
                  </td>
                  <td className="cell-action">
                    <Button size="sm" variant="secondary" onClick={() => deleteCallback(c.id)}>Remove</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>
    </div>
  );
}
