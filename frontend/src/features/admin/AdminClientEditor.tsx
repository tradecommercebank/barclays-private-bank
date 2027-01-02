import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Balance, Button, EmptyState, Money, Notice, Panel } from '../../components/ui';
import {
  ACCOUNT_TYPES,
  CURRENCIES,
  LANGUAGES,
  SEGMENTS,
  accountIban,
  accountSummary,
  addAccountForClient,
  clientName,
  credentialsForClient,
  deleteAccount,
  deleteClient,
  generateLoginId,
  generatePassword,
  postTransaction,
  saveClient,
  transactionsForClient,
  updateAccount,
  updateCredentials,
  useBank,
  type AccountStatus,
  type AccountType,
  type BankAccount,
  type ClientInput,
  type ClientRecord,
  type ClientStatus,
  type Direction,
  type RiskRating,
} from '../../lib/bankStore';
import { totalsByCurrency } from '../../lib/accounts';
import { PageHeader } from '../dashboard/PageHeader';
import { AdminLedgerPanel } from '../money/AdminLedgerPanel';
import { CardsPanel } from '../money/CardsPanel';
import { DocumentsPanel } from '../money/DocumentsPanel';
import { LimitsPanel } from '../money/LimitsPanel';
import { PayeesPanel } from '../money/PayeesPanel';
import { UpcomingPanel } from '../money/UpcomingPanel';

const EMPTY_CLIENT: ClientInput = {
  title: 'Mr',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  postalCode: '',
  country: 'Switzerland',
  dateOfBirth: '',
  nationality: '',
  clientSince: new Date().toISOString().slice(0, 10),
  segment: 'Private Bank',
  relationshipManager: '',
  status: 'REVIEW',
  riskRating: 'LOW',
  notes: '',
  language: 'English',
};

function toInput(c: ClientRecord): ClientInput {
  return {
    title: c.title,
    firstName: c.firstName,
    lastName: c.lastName,
    email: c.email,
    phone: c.phone,
    addressLine1: c.addressLine1,
    addressLine2: c.addressLine2,
    city: c.city,
    postalCode: c.postalCode,
    country: c.country,
    dateOfBirth: c.dateOfBirth,
    nationality: c.nationality,
    clientSince: c.clientSince,
    segment: c.segment,
    relationshipManager: c.relationshipManager,
    status: c.status,
    riskRating: c.riskRating,
    notes: c.notes,
    language: c.language || 'English',
  };
}

function Field({ id, label, span, children }: { id: string; label: string; span?: boolean; children: ReactNode }) {
  return (
    <div className={`field${span ? ' span-2' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
    </div>
  );
}

/** Full client record: read every detail, edit it, and manage accounts and online access. */
export function AdminClientEditor() {
  const { clientId } = useParams<{ clientId: string }>();
  const navigate = useNavigate();
  const bank = useBank();
  const isNew = !clientId;
  const existing = isNew ? undefined : bank.clients.find((c) => c.id === clientId);

  const [form, setForm] = useState<ClientInput>(() => (existing ? toInput(existing) : EMPTY_CLIENT));
  const [loadedId, setLoadedId] = useState<string | null>(existing?.id ?? null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [tab, setTab] = useState<'record' | 'money'>('record');

  useEffect(() => {
    if (existing && existing.id !== loadedId) {
      setForm(toInput(existing));
      setLoadedId(existing.id);
      setError(null);
      setSaved(false);
      setConfirmDelete(false);
    }
  }, [existing, loadedId]);

  function set<K extends keyof ClientInput>(key: K, value: ClientInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
    setError(null);
  }

  function handleSave(ev: FormEvent) {
    ev.preventDefault();
    const result = saveClient(existing?.id ?? null, form);
    if (!result.ok) {
      setError(result.message);
      setSaved(false);
      return;
    }
    setError(null);
    setSaved(true);
    if (isNew) {
      setLoadedId(result.id);
      navigate(`/admin/clients/${result.id}`, { replace: true });
    }
  }

  function handleDelete() {
    if (!existing) return;
    deleteClient(existing.id);
    navigate('/admin/clients', { replace: true });
  }

  if (!isNew && !existing) {
    return (
      <div className="stack">
        <PageHeader crumb="Administration / Clients" title="Client not found" subtitle="This record may have been deleted." />
        <Panel>
          <EmptyState
            icon="users"
            title="Client not found"
            message="This client record no longer exists in the browser's records."
            action={<Button onClick={() => navigate('/admin/clients')}>Back to clients</Button>}
          />
        </Panel>
      </div>
    );
  }

  const fullTitle = existing ? [existing.title, existing.firstName, existing.lastName].filter(Boolean).join(' ') : 'New client';
  const clientAccounts = existing ? bank.accounts.filter((a) => a.clientId === existing.id) : [];

  return (
    <div className="stack">
      <PageHeader
        crumb="Administration / Clients / Record"
        title={fullTitle}
        subtitle={existing ? `Client since ${existing.clientSince || '—'} · ${existing.segment}` : 'Create a client record. Online banking access is generated on save.'}
        actions={existing ? (
          <span className={`badge ${existing.status === 'ACTIVE' ? 'badge-active' : 'badge-closed'}`}>
            {existing.status}
          </span>
        ) : undefined}
      />

      {existing && clientAccounts.length > 0 && (
        <div className="summary-strip">
          {totalsByCurrency(clientAccounts).map(([currency, total]) => (
            <div className="summary-tile" key={currency}>
              <span>Total held · {currency}</span>
              <strong><Balance amount={total} currency={currency} /></strong>
            </div>
          ))}
          <div className="summary-tile">
            <span>Accounts</span>
            <strong className="tnum">{clientAccounts.length}</strong>
          </div>
        </div>
      )}

      {existing && (
        <div className="tab-bar" role="navigation" aria-label="Client record sections">
          <button type="button" className={`tab${tab === 'record' ? ' active' : ''}`} aria-pressed={tab === 'record'} onClick={() => setTab('record')}>
            Client record
          </button>
          <button type="button" className={`tab${tab === 'money' ? ' active' : ''}`} aria-pressed={tab === 'money'} onClick={() => setTab('money')}>
            Money &amp; activity
          </button>
        </div>
      )}

      {(!existing || tab === 'record') && (
      <div className="admin-editor-grid">
        <form className="stack" onSubmit={handleSave} noValidate>
          <Panel title="Personal details">
            <div className="form-grid">
              <Field id="title" label="Title">
                <select id="title" className="select" value={form.title} onChange={(e) => set('title', e.target.value)}>
                  <option value="">None</option>
                  <option>Mr</option><option>Mrs</option><option>Ms</option><option>Dr</option><option>Prof</option>
                </select>
              </Field>
              <Field id="dateOfBirth" label="Date of birth">
                <input id="dateOfBirth" className="input" type="date" value={form.dateOfBirth} onChange={(e) => set('dateOfBirth', e.target.value)} />
              </Field>
              <Field id="firstName" label="First name">
                <input id="firstName" className="input" type="text" autoComplete="off" value={form.firstName} onChange={(e) => set('firstName', e.target.value)} />
              </Field>
              <Field id="lastName" label="Last name">
                <input id="lastName" className="input" type="text" autoComplete="off" value={form.lastName} onChange={(e) => set('lastName', e.target.value)} />
              </Field>
              <Field id="email" label="Email">
                <input id="email" className="input" type="email" inputMode="email" autoComplete="off" value={form.email} onChange={(e) => set('email', e.target.value)} />
              </Field>
              <Field id="phone" label="Phone">
                <input id="phone" className="input" type="tel" inputMode="tel" autoComplete="off" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
              </Field>
              <Field id="nationality" label="Nationality">
                <input id="nationality" className="input" type="text" autoComplete="off" value={form.nationality} onChange={(e) => set('nationality', e.target.value)} />
              </Field>
            </div>
          </Panel>

          <Panel title="Address">
            <div className="form-grid">
              <Field id="addressLine1" label="Address line 1" span>
                <input id="addressLine1" className="input" type="text" autoComplete="off" value={form.addressLine1} onChange={(e) => set('addressLine1', e.target.value)} />
              </Field>
              <Field id="addressLine2" label="Address line 2" span>
                <input id="addressLine2" className="input" type="text" autoComplete="off" value={form.addressLine2} onChange={(e) => set('addressLine2', e.target.value)} />
              </Field>
              <Field id="postalCode" label="Postal code">
                <input id="postalCode" className="input" type="text" autoComplete="off" value={form.postalCode} onChange={(e) => set('postalCode', e.target.value)} />
              </Field>
              <Field id="city" label="City">
                <input id="city" className="input" type="text" autoComplete="off" value={form.city} onChange={(e) => set('city', e.target.value)} />
              </Field>
              <Field id="country" label="Country">
                <input id="country" className="input" type="text" autoComplete="off" value={form.country} onChange={(e) => set('country', e.target.value)} />
              </Field>
            </div>
          </Panel>

          <Panel title="Relationship">
            <div className="form-grid">
              <Field id="segment" label="Service">
                <select id="segment" className="select" value={form.segment} onChange={(e) => set('segment', e.target.value)}>
                  {SEGMENTS.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <Field id="relationshipManager" label="Relationship manager">
                <input id="relationshipManager" className="input" type="text" autoComplete="off" value={form.relationshipManager} onChange={(e) => set('relationshipManager', e.target.value)} />
              </Field>
              <Field id="clientSince" label="Client since">
                <input id="clientSince" className="input" type="date" value={form.clientSince} onChange={(e) => set('clientSince', e.target.value)} />
              </Field>
              <Field id="status" label="Status">
                <select id="status" className="select" value={form.status} onChange={(e) => set('status', e.target.value as ClientStatus)}>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="REVIEW">REVIEW</option>
                  <option value="CLOSED">CLOSED</option>
                </select>
              </Field>
              <Field id="riskRating" label="Risk rating">
                <select id="riskRating" className="select" value={form.riskRating} onChange={(e) => set('riskRating', e.target.value as RiskRating)}>
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                </select>
              </Field>
              <Field id="language" label="Language">
                <select id="language" className="select" value={form.language} onChange={(e) => set('language', e.target.value)}>
                  {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
                </select>
              </Field>
              <Field id="notes" label="Notes" span>
                <textarea id="notes" className="input textarea" rows={4} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
              </Field>
            </div>
          </Panel>

          {error && <Notice kind="error">{error}</Notice>}
          {saved && <Notice kind="success">Client record saved.</Notice>}

          <div className="admin-actions">
            <Button type="submit">{existing ? 'Save changes' : 'Create client'}</Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/admin/clients')}>Back to clients</Button>
            {existing && !confirmDelete && (
              <Button type="button" variant="danger" onClick={() => setConfirmDelete(true)}>Delete client</Button>
            )}
          </div>

          {existing && confirmDelete && (
            <div className="confirm-bar">
              <span>Delete {clientName(existing)} and all their accounts and transactions?</span>
              <div className="row">
                <Button type="button" variant="danger" size="sm" onClick={handleDelete}>Delete client</Button>
                <Button type="button" variant="secondary" size="sm" onClick={() => setConfirmDelete(false)}>Cancel</Button>
              </div>
            </div>
          )}
        </form>

        <div className="stack">
          {existing ? (
            <>
              <AccountsPanel clientId={existing.id} />
              <CredentialsPanel key={existing.id} clientId={existing.id} />
              <RecentTransactions clientId={existing.id} />
            </>
          ) : (
            <Panel title="Accounts and online access">
              <p className="muted">
                Save the client record first. You can then add accounts here, and the bank will
                generate an account number and password for online banking.
              </p>
            </Panel>
          )}
        </div>
      </div>
      )}

      {existing && tab === 'money' && (
        <div className="stack">
          <AccountsPanel clientId={existing.id} />
          <AdminLedgerPanel clientId={existing.id} />
          <LimitsPanel key={existing.id} clientId={existing.id} />
          <PayeesPanel clientId={existing.id} />
          <CardsPanel clientId={existing.id} admin />
          <UpcomingPanel clientId={existing.id} />
          <DocumentsPanel client={existing} />
        </div>
      )}
    </div>
  );
}

/* ---------- accounts ---------- */

function AccountsPanel({ clientId }: { clientId: string }) {
  const bank = useBank();
  const accounts = bank.accounts.filter((a) => a.clientId === clientId);
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  const [posting, setPosting] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  return (
    <Panel
      title="Accounts"
      bodyPad={false}
      actions={editing === null ? (
        <Button size="sm" variant="secondary" onClick={() => setEditing('new')}>+ Add account</Button>
      ) : undefined}
    >
      <div className="panel-body stack">
        {accounts.length === 0 && editing === null && (
          <p className="muted">No accounts yet. Add the client's first account to get started.</p>
        )}
        {accounts.map((a) => {
          const summary = accountSummary(a);
          return (
          <div className="admin-account" key={a.id}>
            {editing === a.id ? (
              <AccountForm clientId={clientId} account={a} onDone={() => setEditing(null)} />
            ) : (
              <>
                <div className="admin-account-top">
                  <div>
                    <strong>{a.name}</strong>
                    <span className="muted tnum">A/C {a.number} · {a.type} · {a.currency}</span>
                    <span className="muted tnum wrap-any">IBAN {accountIban(a)}</span>
                  </div>
                  <div className="inline-badges">
                    {a.frozen && <span className="status-badge st-frozen">Frozen</span>}
                    <span className={`badge ${a.status === 'ACTIVE' ? 'badge-active' : 'badge-closed'}`}>{a.status}</span>
                  </div>
                </div>
                <div className="admin-account-bal"><Balance amount={a.balance} currency={a.currency} /></div>
                <div className="mini-figs">
                  <div><span>Available</span><strong><Money amount={summary.available} currency={a.currency} /></strong></div>
                  <div><span>Held</span><span><Money amount={summary.held} currency={a.currency} /></span></div>
                  <div><span>Pending</span><span><Money amount={summary.pending} currency={a.currency} /></span></div>
                </div>
                {posting === a.id && (
                  <TransactionForm account={a} onDone={() => setPosting(null)} />
                )}
                {deleting === a.id ? (
                  <div className="confirm-bar confirm-inline">
                    <span>Delete this account and its transactions?</span>
                    <div className="row">
                      <Button size="sm" variant="danger" onClick={() => { deleteAccount(a.id); setDeleting(null); }}>Delete</Button>
                      <Button size="sm" variant="secondary" onClick={() => setDeleting(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <div className="admin-actions">
                    <Button size="sm" variant="secondary" onClick={() => { setEditing(a.id); setDeleting(null); setPosting(null); }}>Edit</Button>
                    <Button size="sm" variant="secondary" onClick={() => { setPosting(posting === a.id ? null : a.id); setDeleting(null); }}>Add entry</Button>
                    <Button size="sm" variant="secondary" onClick={() => { setDeleting(a.id); setPosting(null); }}>Delete</Button>
                  </div>
                )}
              </>
            )}
          </div>
          );
        })}
        {editing === 'new' && (
          <div className="admin-account">
            <AccountForm clientId={clientId} onDone={() => setEditing(null)} />
          </div>
        )}
      </div>
    </Panel>
  );
}

function AccountForm({ clientId, account, onDone }: {
  clientId: string; account?: BankAccount; onDone: () => void;
}) {
  const [name, setName] = useState(account?.name ?? '');
  const [type, setType] = useState<AccountType>(account?.type ?? 'Savings');
  const [number, setNumber] = useState(account?.number ?? '');
  const [currency, setCurrency] = useState(account?.currency ?? 'CHF');
  const [balance, setBalance] = useState(account?.balance ?? '0.00');
  const [overdraft, setOverdraft] = useState(account?.overdraftLimit ?? '0.00');
  const [status, setStatus] = useState<AccountStatus>(account?.status ?? 'ACTIVE');
  const [error, setError] = useState<string | null>(null);

  function submit(ev: FormEvent) {
    ev.preventDefault();
    const input = {
      name, type, number, currency, balance,
      overdraftLimit: overdraft,
      status,
    };
    const result = account ? updateAccount(account.id, input) : addAccountForClient(clientId, input);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    onDone();
  }

  return (
    <form className="stack" onSubmit={submit} noValidate style={{ gap: 'var(--space-3)' }}>
      <div className="form-grid">
        <Field id="acc-name" label="Account name" span>
          <input id="acc-name" className="input" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Private Current Account" />
        </Field>
        <Field id="acc-type" label="Type">
          <select id="acc-type" className="select" value={type} onChange={(e) => setType(e.target.value as AccountType)}>
            {ACCOUNT_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field id="acc-currency" label="Currency">
          <select id="acc-currency" className="select" value={currency} onChange={(e) => setCurrency(e.target.value)}>
            {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field id="acc-number" label="Account number">
          <input id="acc-number" className="input tnum" type="text" value={number} onChange={(e) => setNumber(e.target.value)} placeholder="Generated if left blank" />
        </Field>
        <Field id="acc-status" label="Status">
          <select id="acc-status" className="select" value={status} onChange={(e) => setStatus(e.target.value as AccountStatus)}>
            <option value="ACTIVE">ACTIVE</option>
            <option value="CLOSED">CLOSED</option>
          </select>
        </Field>
        <Field id="acc-balance" label="Balance">
          <input id="acc-balance" className="input tnum" inputMode="decimal" value={balance} onChange={(e) => setBalance(e.target.value)} />
        </Field>
        <Field id="acc-overdraft" label="Overdraft limit">
          <input id="acc-overdraft" className="input tnum" inputMode="decimal" value={overdraft} onChange={(e) => setOverdraft(e.target.value)} />
        </Field>
      </div>
      {account && (
        <p className="muted">Changing the balance records a balance adjustment in the account's statement.</p>
      )}
      {error && <Notice kind="error">{error}</Notice>}
      <div className="row">
        <Button type="submit" size="sm">{account ? 'Save account' : 'Add account'}</Button>
        <Button type="button" size="sm" variant="secondary" onClick={onDone}>Cancel</Button>
      </div>
    </form>
  );
}

function TransactionForm({ account, onDone }: { account: BankAccount; onDone: () => void }) {
  const [description, setDescription] = useState('');
  const [direction, setDirection] = useState<Direction>('CREDIT');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);

  function submit(ev: FormEvent) {
    ev.preventDefault();
    const result = postTransaction(account.id, { description, direction, amount });
    if (!result.ok) {
      setError(result.message);
      return;
    }
    onDone();
  }

  return (
    <form className="stack" onSubmit={submit} noValidate style={{ gap: 'var(--space-3)' }}>
      <div className="form-grid">
        <Field id={`tx-desc-${account.id}`} label="Description" span>
          <input
            id={`tx-desc-${account.id}`}
            className="input"
            type="text"
            placeholder="e.g. Annual custody fee"
            value={description}
            onChange={(e) => { setDescription(e.target.value); setError(null); }}
          />
        </Field>
        <Field id={`tx-dir-${account.id}`} label="Direction">
          <select
            id={`tx-dir-${account.id}`}
            className="select"
            value={direction}
            onChange={(e) => setDirection(e.target.value as Direction)}
          >
            <option value="CREDIT">Credit (money in)</option>
            <option value="DEBIT">Debit (money out)</option>
          </select>
        </Field>
        <Field id={`tx-amt-${account.id}`} label={`Amount (${account.currency})`}>
          <input
            id={`tx-amt-${account.id}`}
            className="input tnum"
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(e) => { setAmount(e.target.value); setError(null); }}
          />
        </Field>
      </div>
      {error && <Notice kind="error">{error}</Notice>}
      <div className="row">
        <Button type="submit" size="sm">Post entry</Button>
        <Button type="button" size="sm" variant="secondary" onClick={onDone}>Cancel</Button>
      </div>
    </form>
  );
}

/* ---------- online banking access ---------- */

function CredentialsPanel({ clientId }: { clientId: string }) {
  useBank(); // re-render when the store changes
  const user = credentialsForClient(clientId);
  const [loginId, setLoginId] = useState(user?.loginId ?? '');
  const [password, setPassword] = useState(user?.password ?? '');
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  if (!user) {
    return (
      <Panel title="Online banking access">
        <p className="muted">This client has no online banking login yet.</p>
      </Panel>
    );
  }

  function submit(ev: FormEvent) {
    ev.preventDefault();
    const result = updateCredentials(clientId, loginId, password);
    if (!result.ok) {
      setError(result.message);
      setSaved(false);
      return;
    }
    setError(null);
    setSaved(true);
  }

  return (
    <Panel title="Online banking access">
      <form className="stack" onSubmit={submit} noValidate style={{ gap: 'var(--space-3)' }}>
        <p className="muted">
          The client signs in with this account number and password. Share both with them directly.
        </p>
        <Field id="login-number" label="Account number for sign-in">
          <div className="row cred-row">
            <input
              id="login-number"
              className="input tnum"
              type="text"
              value={loginId}
              onChange={(e) => { setLoginId(e.target.value); setSaved(false); setError(null); }}
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => { setLoginId(generateLoginId()); setSaved(false); setError(null); }}
            >
              Generate
            </Button>
          </div>
        </Field>
        <Field id="login-password" label="Password">
          <div className="row cred-row">
            <input
              id="login-password"
              className="input tnum"
              type="text"
              autoComplete="off"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setSaved(false); setError(null); }}
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => { setPassword(generatePassword()); setSaved(false); setError(null); }}
            >
              Generate
            </Button>
          </div>
        </Field>
        {error && <Notice kind="error">{error}</Notice>}
        {saved && <Notice kind="success">Online banking access updated.</Notice>}
        <div>
          <Button type="submit" size="sm">Save access</Button>
        </div>
      </form>
    </Panel>
  );
}

/* ---------- recent transactions ---------- */

function RecentTransactions({ clientId }: { clientId: string }) {
  const bank = useBank();
  const recent = transactionsForClient(clientId, 6);

  return (
    <Panel title="Recent transactions" bodyPad={false}>
      {recent.length === 0 ? (
        <div className="panel-body"><p className="muted">No transactions on this client's accounts yet.</p></div>
      ) : (
        <ul className="tx-list">
          {recent.map((tx) => {
            const account = bank.accounts.find((a) => a.id === tx.accountId);
            const credit = tx.direction === 'CREDIT';
            return (
              <li key={tx.id}>
                <div className="tx-main">
                  <span className="tx-desc">{tx.description}</span>
                  <span className="tx-meta tnum">
                    {new Date(tx.postedAt).toLocaleDateString('en-GB')} · {account ? account.name : '—'}
                  </span>
                </div>
                <span className={`tx-amt tnum ${credit ? 'money-positive' : 'money-negative'}`}>
                  {credit ? '+' : '−'} <Money amount={tx.amount} currency={tx.currency} />
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
