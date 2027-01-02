import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, EmptyState, Panel } from '../../components/ui';
import { clientName, useBank } from '../../lib/bankStore';
import { PageHeader } from '../dashboard/PageHeader';

/** All client records, searchable; opens the full record editor. */
export function AdminClients() {
  const navigate = useNavigate();
  const bank = useBank();
  const [query, setQuery] = useState('');

  const needle = query.trim().toLowerCase();
  const clients = bank.clients
    .filter((c) => {
      if (!needle) return true;
      return [clientName(c), c.email, c.relationshipManager, c.segment, c.status]
        .some((value) => value.toLowerCase().includes(needle));
    })
    .sort((a, b) => clientName(a).localeCompare(clientName(b)));

  function accountCount(clientId: string): number {
    return bank.accounts.filter((a) => a.clientId === clientId).length;
  }

  return (
    <div className="stack">
      <PageHeader
        crumb="Administration / Clients"
        title="Clients"
        subtitle="Every client record held by the Private Bank. Open a record to read or change any detail."
        actions={<Button onClick={() => navigate('/admin/clients/new')}>+ New client</Button>}
      />

      <Panel
        title="Client records"
        bodyPad={false}
        actions={(
          <div className="field search-field">
            <label htmlFor="client-search" className="sr-only">Search clients</label>
            <input
              id="client-search"
              className="input"
              type="search"
              placeholder="Search name, email or manager"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        )}
      >
        {bank.clients.length === 0 && (
          <EmptyState
            icon="users"
            title="No clients yet"
            message="Add the first client record and the bank will generate their online banking access."
            action={<Button onClick={() => navigate('/admin/clients/new')}>+ New client</Button>}
          />
        )}
        {bank.clients.length > 0 && clients.length === 0 && (
          <EmptyState
            icon="users"
            title="No matching clients"
            message={`Nothing matches “${query.trim()}”. Try a different name, email or manager.`}
            action={<Button variant="secondary" onClick={() => setQuery('')}>Clear search</Button>}
          />
        )}
        {clients.length > 0 && (
          <>
            <table className="table stack-mobile">
              <thead>
                <tr>
                  <th>Client</th><th>Email</th><th>Service</th>
                  <th>Relationship manager</th><th>Accounts</th><th>Status</th><th><span className="sr-only">Open</span></th>
                </tr>
              </thead>
              <tbody>
                {clients.map((c) => (
                  <tr key={c.id}>
                    <td data-label="Client">
                      <strong>{clientName(c)}</strong>
                    </td>
                    <td data-label="Email">{c.email || '—'}</td>
                    <td data-label="Service">{c.segment}</td>
                    <td data-label="Manager">{c.relationshipManager || '—'}</td>
                    <td data-label="Accounts" className="tnum">{accountCount(c.id)}</td>
                    <td data-label="Status">
                      <span className={`badge ${c.status === 'ACTIVE' ? 'badge-active' : 'badge-closed'}`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="cell-action">
                      <Link className="btn btn-secondary btn-sm" to={`/admin/clients/${c.id}`}>
                        Open record
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="table-foot muted">
              {clients.length} of {bank.clients.length} client{bank.clients.length === 1 ? '' : 's'}
            </div>
          </>
        )}
      </Panel>
    </div>
  );
}
