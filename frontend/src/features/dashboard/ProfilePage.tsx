import { EmptyState, Panel } from '../../components/ui';
import { useBank } from '../../lib/bankStore';
import { useCurrentUser } from '../../lib/auth';
import { PageHeader } from './PageHeader';

function readableDate(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

function orDash(value: string): string {
  return value && value.trim() ? value : '—';
}

/** Read-only view of the client's own record held by the Private Bank. */
export function ProfilePage() {
  const bank = useBank();
  const user = useCurrentUser();
  const client = bank.clients.find((c) => c.id === user?.clientId);

  if (!client) {
    return (
      <div className="stack">
        <PageHeader crumb="My Profile" title="My profile" subtitle="Your personal details held by the Private Bank." />
        <Panel><EmptyState icon="user" title="No client record" message="Contact the Private Bank so we can link your login to your records." /></Panel>
      </div>
    );
  }

  const addressLines = [client.addressLine1, client.addressLine2, [client.postalCode, client.city].filter(Boolean).join(' '), client.country]
    .filter((line) => line && line.trim());

  return (
    <div className="stack">
      <PageHeader
        crumb="My Profile"
        title="My profile"
        subtitle="The details we hold for you, and who to speak to at the Private Bank."
      />
      <div className="profile-grid">
        <Panel title="Personal details">
          <dl className="kv">
            <dt>Full name</dt><dd>{[client.title, client.firstName, client.lastName].filter(Boolean).join(' ')}</dd>
            <dt>Email</dt><dd>{orDash(client.email)}</dd>
            <dt>Phone</dt><dd className="tnum">{orDash(client.phone)}</dd>
            <dt>Date of birth</dt><dd>{readableDate(client.dateOfBirth)}</dd>
            <dt>Nationality</dt><dd>{orDash(client.nationality)}</dd>
            <dt>Client since</dt><dd>{readableDate(client.clientSince)}</dd>
          </dl>
        </Panel>

        <Panel title="Address">
          {addressLines.length > 0 ? (
            <address className="profile-address">
              {addressLines.map((line) => <span key={line}>{line}<br /></span>)}
            </address>
          ) : (
            <p className="muted">No address is held on your record yet.</p>
          )}
        </Panel>

        <Panel title="Your relationship">
          <dl className="kv">
            <dt>Service</dt><dd>{client.segment}</dd>
            <dt>Relationship manager</dt><dd>{orDash(client.relationshipManager)}</dd>
            <dt>Status</dt>
            <dd>
              <span className={`badge ${client.status === 'ACTIVE' ? 'badge-active' : 'badge-closed'}`}>
                {client.status}
              </span>
            </dd>
          </dl>
          <p className="muted" style={{ marginTop: 'var(--space-4)' }}>
            To change any of these details, message your relationship manager from the Contact page.
          </p>
        </Panel>

        <Panel title="Notes from your banker">
          <p className="profile-notes">{orDash(client.notes)}</p>
        </Panel>
      </div>
    </div>
  );
}
