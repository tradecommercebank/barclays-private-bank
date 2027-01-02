import { useSyncExternalStore } from 'react';

/* ============================================================
   Frontend-only bank data layer.
   Everything is kept in localStorage so the site works as a
   static frontend with no server. Each screen subscribes to
   the store and re-renders as soon as anything changes.
   ============================================================ */

export type ClientStatus = 'ACTIVE' | 'REVIEW' | 'CLOSED';
export type RiskRating = 'LOW' | 'MEDIUM' | 'HIGH';
export type AccountStatus = 'ACTIVE' | 'CLOSED';
export type AccountType = 'Current' | 'Savings' | 'Investment';
export type Direction = 'CREDIT' | 'DEBIT';

export const CURRENCIES = ['CHF', 'USD', 'EUR', 'GBP', 'SGD'] as const;
export const SEGMENTS = ['Private Bank', 'International Banking', 'Premier Wealth Management'] as const;
export const ACCOUNT_TYPES: AccountType[] = ['Current', 'Savings', 'Investment'];

export interface ClientRecord {
  id: string;
  title: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  postalCode: string;
  country: string;
  dateOfBirth: string;
  nationality: string;
  clientSince: string;
  segment: string;
  relationshipManager: string;
  status: ClientStatus;
  riskRating: RiskRating;
  notes: string;
}

export interface BankAccount {
  id: string;
  clientId: string;
  name: string;
  type: AccountType;
  number: string;
  currency: string;
  balance: string;
  overdraftLimit: string;
  status: AccountStatus;
}

export interface BankTransaction {
  id: string;
  accountId: string;
  clientId: string;
  postedAt: string;
  description: string;
  reference: string;
  direction: Direction;
  amount: string;
  currency: string;
  balanceAfter: string;
}

export interface UserRecord {
  id: string;
  loginId: string;
  password: string;
  role: 'CLIENT' | 'ADMIN';
  name: string;
  clientId: string | null;
}

export interface CallbackRequest {
  id: string;
  name: string;
  phone: string;
  bestTime: string;
  notes: string;
  createdAt: string;
  handled: boolean;
}

export interface BankDB {
  version: 1;
  clients: ClientRecord[];
  accounts: BankAccount[];
  transactions: BankTransaction[];
  users: UserRecord[];
  callbacks: CallbackRequest[];
}

export type ClientInput = Omit<ClientRecord, 'id'>;
export interface AccountInput {
  name: string;
  type: AccountType;
  number: string;
  currency: string;
  balance: string;
  overdraftLimit: string;
  status: AccountStatus;
}

const STORAGE_KEY = 'pb.bank.v1';
export const DAVID_CLIENT_ID = 'cli-david-cook';
export const DEMO_CLIENT_LOGIN = { loginId: '40 1182 7742', password: 'cook2027' };
export const DEMO_ADMIN_LOGIN = { loginId: 'ADMIN-01', password: 'admin2027' };

/* ---------- money helpers (minor units keep sums exact) ---------- */

export function toMinor(amount: string): number {
  const n = Number(amount);
  return Number.isFinite(n) ? Math.round(n * 100) : NaN;
}

export function fromMinor(minor: number): string {
  return (minor / 100).toFixed(2);
}

export function isValidAmount(value: string): boolean {
  return /^-?\d+(\.\d{1,2})?$/.test(value.trim()) && Number.isFinite(Number(value));
}

function isoDaysAgo(days: number, hour: number, minute: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

/* ---------- seed data ---------- */

interface SeedEntry {
  daysAgo: number;
  description: string;
  /** Signed amount: positive for credits, negative for debits. */
  amount: number;
  reference: string;
}

/** Builds a newest-first history whose running balance ends at `finalBalance`. */
function buildHistory(
  accountId: string,
  clientId: string,
  currency: string,
  finalBalance: number,
  entries: SeedEntry[],
): BankTransaction[] {
  const chronological = [...entries].sort((a, b) => b.daysAgo - a.daysAgo);
  const totalDelta = chronological.reduce((sum, e) => sum + toMinor(String(e.amount)), 0);
  let running = toMinor(String(finalBalance)) - totalDelta;
  const out: BankTransaction[] = [];
  chronological.forEach((entry, i) => {
    const delta = toMinor(String(entry.amount));
    running += delta;
    out.push({
      id: `${accountId}-tx-${String(i + 1).padStart(2, '0')}`,
      accountId,
      clientId,
      postedAt: isoDaysAgo(entry.daysAgo, 9 + (i % 8), (i * 7) % 60),
      description: entry.description,
      reference: entry.reference,
      direction: delta >= 0 ? 'CREDIT' : 'DEBIT',
      amount: fromMinor(Math.abs(delta)),
      currency,
      balanceAfter: fromMinor(running),
    });
  });
  return out.reverse();
}

function seedDB(): BankDB {
  const david: ClientRecord = {
    id: DAVID_CLIENT_ID,
    title: 'Mr',
    firstName: 'David',
    lastName: 'S. Cook',
    email: 'david.cook@example.com',
    phone: '+41 44 555 01 82',
    addressLine1: 'Seestrasse 42',
    addressLine2: '',
    city: 'Zürich',
    postalCode: '8002',
    country: 'Switzerland',
    dateOfBirth: '1968-03-14',
    nationality: 'British',
    clientSince: '2011-06-20',
    segment: 'Private Bank',
    relationshipManager: 'Elena Marsh',
    status: 'ACTIVE',
    riskRating: 'LOW',
    notes: 'Long-standing Private Bank client. Prefers contact by email. Annual review due each June.',
  };

  const accounts: BankAccount[] = [
    {
      id: 'acc-current-chf',
      clientId: DAVID_CLIENT_ID,
      name: 'Private Current Account',
      type: 'Current',
      number: '40 1182 7742',
      currency: 'CHF',
      balance: '48230.15',
      overdraftLimit: '10000.00',
      status: 'ACTIVE',
    },
    {
      id: 'acc-savings-chf',
      clientId: DAVID_CLIENT_ID,
      name: 'Savings Account',
      type: 'Savings',
      number: '40 1182 9105',
      currency: 'CHF',
      balance: '126400.00',
      overdraftLimit: '0.00',
      status: 'ACTIVE',
    },
    {
      id: 'acc-investment-usd',
      clientId: DAVID_CLIENT_ID,
      name: 'Investment Portfolio',
      type: 'Investment',
      number: '88 2041 6603',
      currency: 'USD',
      balance: '412850.60',
      overdraftLimit: '0.00',
      status: 'ACTIVE',
    },
  ];

  const transactions: BankTransaction[] = [
    ...buildHistory('acc-current-chf', DAVID_CLIENT_ID, 'CHF', 48230.15, [
      { daysAgo: 1, description: 'Card purchase – Restaurant Kronenhalle', amount: -186.4, reference: 'CRD-7H21K' },
      { daysAgo: 3, description: 'Transfer to Savings Account', amount: -5000, reference: 'TRF-4M8Q2' },
      { daysAgo: 5, description: 'Dividend – Nestlé S.A.', amount: 1280.5, reference: 'DIV-2C9L4' },
      { daysAgo: 8, description: 'Swiss Federal Tax – instalment', amount: -2300, reference: 'TAX-9B3R7' },
      { daysAgo: 11, description: 'Card purchase – Hotel Baur au Lac', amount: -842, reference: 'CRD-5T6W1' },
      { daysAgo: 13, description: 'Salary – Kestrel Capital Partners', amount: 12450, reference: 'SAL-3K7P8' },
      { daysAgo: 17, description: 'Health insurance – CSS', amount: -512.8, reference: 'DIR-8D2F5' },
      { daysAgo: 21, description: 'Card purchase – Globus Zürich', amount: -264.15, reference: 'CRD-1V4N9' },
      { daysAgo: 24, description: 'Quarterly portfolio fee', amount: -625, reference: 'FEE-6A3H2' },
      { daysAgo: 29, description: 'Transfer from Savings Account', amount: 5000, reference: 'TRF-2E9C6' },
      { daysAgo: 33, description: 'Property maintenance – Seestrasse 42', amount: -1840, reference: 'PAY-7R5M3' },
      { daysAgo: 38, description: 'Salary – Kestrel Capital Partners', amount: 12450, reference: 'SAL-8N2X4' },
      { daysAgo: 41, description: 'Card purchase – SBB CFF FFS', amount: -96, reference: 'CRD-3J7B6' },
    ]),
    ...buildHistory('acc-savings-chf', DAVID_CLIENT_ID, 'CHF', 126400, [
      { daysAgo: 1, description: 'Interest credit – Q4', amount: 312.4, reference: 'INT-4F8K2' },
      { daysAgo: 3, description: 'Transfer from Private Current Account', amount: 5000, reference: 'TRF-4M8Q2' },
      { daysAgo: 29, description: 'Transfer to Private Current Account', amount: -5000, reference: 'TRF-2E9C6' },
      { daysAgo: 44, description: 'Transfer from Private Current Account', amount: 5000, reference: 'TRF-9C1D7' },
    ]),
    ...buildHistory('acc-investment-usd', DAVID_CLIENT_ID, 'USD', 412850.6, [
      { daysAgo: 2, description: 'Dividend – Global Equity Income Fund', amount: 1460.22, reference: 'DIV-9F3K1' },
      { daysAgo: 6, description: 'Purchase – Global Equity Fund', amount: -12500, reference: 'TRD-2M7Q5' },
      { daysAgo: 12, description: 'Sale – US Treasury 2.5% 2030', amount: 8200, reference: 'TRD-7X4B9' },
      { daysAgo: 20, description: 'Quarterly management fee', amount: -412.5, reference: 'FEE-3C8H6' },
      { daysAgo: 34, description: 'Dividend – S&P 500 ETF', amount: 1860.75, reference: 'DIV-5L2R8' },
      { daysAgo: 46, description: 'Purchase – European Smaller Companies Fund', amount: -18750, reference: 'TRD-6T1N3' },
    ]),
  ];

  const users: UserRecord[] = [
    {
      id: 'usr-admin',
      loginId: DEMO_ADMIN_LOGIN.loginId,
      password: DEMO_ADMIN_LOGIN.password,
      role: 'ADMIN',
      name: 'Bank Administrator',
      clientId: null,
    },
    {
      id: 'usr-david-cook',
      loginId: DEMO_CLIENT_LOGIN.loginId,
      password: DEMO_CLIENT_LOGIN.password,
      role: 'CLIENT',
      name: 'David S. Cook',
      clientId: DAVID_CLIENT_ID,
    },
  ];

  return { version: 1, clients: [david], accounts, transactions, users, callbacks: [] };
}

/* ---------- store plumbing ---------- */

let db: BankDB | null = null;
let version = 0;
const listeners = new Set<() => void>();

function cloneSeed(): BankDB {
  return JSON.parse(JSON.stringify(seedDB())) as BankDB;
}

function load(): BankDB {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BankDB;
      if (parsed && parsed.version === 1 && Array.isArray(parsed.clients)) {
        return {
          version: 1,
          clients: parsed.clients,
          accounts: parsed.accounts ?? [],
          transactions: parsed.transactions ?? [],
          users: parsed.users ?? [],
          callbacks: (parsed.callbacks ?? []).map((c) => ({ ...c, handled: Boolean(c.handled) })),
        };
      }
    }
  } catch {
    /* corrupt or unavailable storage: fall back to the seed */
  }
  const seeded = cloneSeed();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
  } catch {
    /* storage unavailable: data lives for this visit only */
  }
  return seeded;
}

function getDB(): BankDB {
  if (!db) db = load();
  return db;
}

function commit(next: BankDB): void {
  db = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore quota errors */
  }
  version += 1;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Live bank database; the component re-renders whenever anything changes. */
export function useBank(): BankDB {
  useSyncExternalStore(subscribe, () => version, () => version);
  return getDB();
}

export function getUsers(): UserRecord[] {
  return getDB().users;
}

/* ---------- lookups ---------- */

export function clientById(id: string | null | undefined): ClientRecord | undefined {
  if (!id) return undefined;
  return getDB().clients.find((c) => c.id === id);
}

export function accountsForClient(clientId: string): BankAccount[] {
  return getDB().accounts.filter((a) => a.clientId === clientId);
}

/** Newest first; entries posted in the same moment keep newest-inserted first. */
function newestFirst(entries: BankTransaction[]): BankTransaction[] {
  return entries
    .map((tx, index) => ({ tx, index }))
    .sort((a, b) => b.tx.postedAt.localeCompare(a.tx.postedAt) || b.index - a.index)
    .map(({ tx }) => tx);
}

export function transactionsForAccount(accountId: string): BankTransaction[] {
  return newestFirst(getDB().transactions.filter((t) => t.accountId === accountId));
}

export function transactionsForClient(clientId: string, limit?: number): BankTransaction[] {
  const accountIds = new Set(getDB().accounts.filter((a) => a.clientId === clientId).map((a) => a.id));
  const all = newestFirst(getDB().transactions.filter((t) => accountIds.has(t.accountId)));
  return typeof limit === 'number' ? all.slice(0, limit) : all;
}

export function clientName(client: Pick<ClientRecord, 'firstName' | 'lastName'>): string {
  return `${client.firstName} ${client.lastName}`.trim();
}

/* ---------- references & numbers ---------- */

function randomToken(length: number): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < length; i += 1) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${randomToken(3).toLowerCase()}`;
}

function nextAccountNumber(): string {
  const used = new Set(getDB().accounts.map((a) => a.number));
  for (let i = 0; i < 50; i += 1) {
    const num = `40 ${String(1000 + Math.floor(Math.random() * 8999))} ${String(1000 + Math.floor(Math.random() * 8999))}`;
    if (!used.has(num)) return num;
  }
  return `40 ${String(1000 + Math.floor(Math.random() * 8999))} ${String(1000 + Math.floor(Math.random() * 8999))}`;
}

/* ---------- client dashboard operations ---------- */

export function openAccount(clientId: string, currency: string): BankAccount {
  const account: BankAccount = {
    id: newId('acc'),
    clientId,
    name: `${currency} Savings Account`,
    type: 'Savings',
    number: nextAccountNumber(),
    currency,
    balance: '0.00',
    overdraftLimit: '0.00',
    status: 'ACTIVE',
  };
  const current = getDB();
  commit({ ...current, accounts: [...current.accounts, account] });
  return account;
}

export type TransferResult = { ok: true; reference: string } | { ok: false; message: string };

export function transfer(fromId: string, toId: string, amountInput: string): TransferResult {
  const current = getDB();
  const from = current.accounts.find((a) => a.id === fromId);
  const to = current.accounts.find((a) => a.id === toId);
  if (!from || !to) return { ok: false, message: 'Choose both accounts to continue.' };
  if (from.id === to.id) return { ok: false, message: 'Choose two different accounts.' };
  if (from.status !== 'ACTIVE' || to.status !== 'ACTIVE') {
    return { ok: false, message: 'Transfers need two active accounts.' };
  }
  if (from.currency !== to.currency) {
    return { ok: false, message: `Both accounts must be in the same currency. ${from.name} is in ${from.currency} and ${to.name} is in ${to.currency}.` };
  }
  const amount = amountInput.trim();
  if (!isValidAmount(amount) || toMinor(amount) <= 0) {
    return { ok: false, message: 'Enter an amount greater than zero, with up to two decimal places.' };
  }
  const minor = toMinor(amount);
  const available = toMinor(from.balance) + toMinor(from.overdraftLimit);
  if (minor > available) {
    return { ok: false, message: 'Insufficient funds. The available balance is not enough for this amount.' };
  }

  const reference = `TRF-${randomToken(6)}`;
  const postedAt = new Date().toISOString();
  const fromAfter = fromMinor(toMinor(from.balance) - minor);
  const toAfter = fromMinor(toMinor(to.balance) + minor);

  const accounts = current.accounts.map((a) => {
    if (a.id === from.id) return { ...a, balance: fromAfter };
    if (a.id === to.id) return { ...a, balance: toAfter };
    return a;
  });

  const entries: BankTransaction[] = [
    {
      id: newId('tx'),
      accountId: from.id,
      clientId: from.clientId,
      postedAt,
      description: `Transfer to ${to.name}`,
      reference,
      direction: 'DEBIT',
      amount: fromMinor(minor),
      currency: from.currency,
      balanceAfter: fromAfter,
    },
    {
      id: newId('tx'),
      accountId: to.id,
      clientId: to.clientId,
      postedAt,
      description: `Transfer from ${from.name}`,
      reference,
      direction: 'CREDIT',
      amount: fromMinor(minor),
      currency: to.currency,
      balanceAfter: toAfter,
    },
  ];

  commit({ ...current, accounts, transactions: [...current.transactions, ...entries] });
  return { ok: true, reference };
}

export type PostingResult = { ok: true; reference: string } | { ok: false; message: string };

/** Posts a single credit or debit to an account (administration). */
export function postTransaction(
  accountId: string,
  input: { description: string; direction: Direction; amount: string },
): PostingResult {
  const current = getDB();
  const account = current.accounts.find((a) => a.id === accountId);
  if (!account) return { ok: false, message: 'Account not found.' };
  const description = input.description.trim();
  if (!description) return { ok: false, message: 'Enter a description for the entry.' };
  const amount = input.amount.trim();
  if (!isValidAmount(amount) || toMinor(amount) <= 0) {
    return { ok: false, message: 'Enter an amount greater than zero, with up to two decimal places.' };
  }
  const minor = toMinor(amount);
  const currentMinor = toMinor(account.balance);
  const available = currentMinor + toMinor(account.overdraftLimit);
  if (input.direction === 'DEBIT' && minor > available) {
    return { ok: false, message: 'The account does not have enough available balance for this debit.' };
  }
  const delta = input.direction === 'CREDIT' ? minor : -minor;
  const after = fromMinor(currentMinor + delta);
  const reference = `ADM-${randomToken(5)}`;
  const entry: BankTransaction = {
    id: newId('tx'),
    accountId: account.id,
    clientId: account.clientId,
    postedAt: new Date().toISOString(),
    description,
    reference,
    direction: input.direction,
    amount: fromMinor(minor),
    currency: account.currency,
    balanceAfter: after,
  };
  const accounts = current.accounts.map((a) => (a.id === account.id ? { ...a, balance: after } : a));
  commit({ ...current, accounts, transactions: [...current.transactions, entry] });
  return { ok: true, reference };
}

/* ---------- contact / call-back requests ---------- */

export function addCallback(input: { name: string; phone: string; bestTime: string; notes: string }): string {
  const current = getDB();
  const reference = `CB-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
  const request: CallbackRequest = {
    id: newId('cb'),
    name: input.name.trim(),
    phone: input.phone.trim(),
    bestTime: input.bestTime,
    notes: input.notes.trim(),
    createdAt: new Date().toISOString(),
    handled: false,
  };
  commit({ ...current, callbacks: [request, ...current.callbacks] });
  return reference;
}

export function listCallbacks(): CallbackRequest[] {
  return getDB().callbacks;
}

export function setCallbackHandled(id: string, handled: boolean): void {
  const current = getDB();
  commit({
    ...current,
    callbacks: current.callbacks.map((c) => (c.id === id ? { ...c, handled } : c)),
  });
}

export function deleteCallback(id: string): void {
  const current = getDB();
  commit({ ...current, callbacks: current.callbacks.filter((c) => c.id !== id) });
}

/* ---------- client record CRUD (admin) ---------- */

export function generatePassword(): string {
  return `Pb-${randomToken(6)}`;
}

function normaliseLogin(value: string): string {
  return value.replace(/\s+/g, '').toLowerCase();
}

function nextLoginId(): string {
  const used = new Set(getDB().users.map((u) => normaliseLogin(u.loginId)));
  for (let i = 0; i < 50; i += 1) {
    const candidate = `40 ${String(1000 + Math.floor(Math.random() * 8999))} ${String(1000 + Math.floor(Math.random() * 8999))}`;
    if (!used.has(normaliseLogin(candidate))) return candidate;
  }
  return `40 ${String(1000 + Math.floor(Math.random() * 8999))} ${String(1000 + Math.floor(Math.random() * 8999))}`;
}

/** Generates a fresh account number-style sign-in for online banking. */
export function generateLoginId(): string {
  return nextLoginId();
}

/** New clients get an online-banking account number and password the admin can hand over. */
export function saveClient(id: string | null, input: ClientInput): { ok: true; id: string } | { ok: false; message: string } {
  const current = getDB();
  const email = input.email.trim().toLowerCase();
  if (!input.firstName.trim() || !input.lastName.trim()) {
    return { ok: false, message: 'First name and last name are required.' };
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, message: 'Enter a valid email address.' };
  }

  if (id === null) {
    const newClientId = newId('cli');
    const client: ClientRecord = {
      ...input,
      id: newClientId,
      email,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
    };
    const user: UserRecord = {
      id: newId('usr'),
      loginId: nextLoginId(),
      password: generatePassword(),
      role: 'CLIENT',
      name: clientName(client),
      clientId: newClientId,
    };
    commit({ ...current, clients: [...current.clients, client], users: [...current.users, user] });
    return { ok: true, id: newClientId };
  }

  const existing = current.clients.find((c) => c.id === id);
  if (!existing) return { ok: false, message: 'That client record no longer exists.' };

  const updated: ClientRecord = {
    ...existing,
    ...input,
    email,
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
  };
  const clients = current.clients.map((c) => (c.id === id ? updated : c));
  const users = current.users.map((u) =>
    u.clientId === id ? { ...u, name: clientName(updated) } : u,
  );
  commit({ ...current, clients, users });
  return { ok: true, id };
}

export function updateCredentials(
  clientId: string,
  loginIdInput: string,
  password: string,
): { ok: true } | { ok: false; message: string } {
  const current = getDB();
  const user = current.users.find((u) => u.clientId === clientId);
  if (!user) return { ok: false, message: 'This client has no online banking access yet.' };
  const loginId = loginIdInput.trim();
  if (!loginId) return { ok: false, message: 'Enter an account number for online banking.' };
  const clash = current.users.some(
    (u) => u.id !== user.id && normaliseLogin(u.loginId) === normaliseLogin(loginId),
  );
  if (clash) return { ok: false, message: 'Another login already uses this account number.' };
  if (password.length < 6) return { ok: false, message: 'Use a password of at least 6 characters.' };
  const users = current.users.map((u) => (u.id === user.id ? { ...u, loginId, password } : u));
  commit({ ...current, users });
  return { ok: true };
}

export function credentialsForClient(clientId: string): UserRecord | undefined {
  return getDB().users.find((u) => u.clientId === clientId);
}

export function deleteClient(id: string): void {
  const current = getDB();
  const accountIds = new Set(current.accounts.filter((a) => a.clientId === id).map((a) => a.id));
  commit({
    ...current,
    clients: current.clients.filter((c) => c.id !== id),
    accounts: current.accounts.filter((a) => a.clientId !== id),
    transactions: current.transactions.filter((t) => !accountIds.has(t.accountId)),
    users: current.users.filter((u) => u.clientId !== id),
  });
}

/* ---------- account CRUD (admin) ---------- */

function adjustmentEntry(account: BankAccount, deltaMinor: number, postedAt: string): BankTransaction {
  return {
    id: newId('tx'),
    accountId: account.id,
    clientId: account.clientId,
    postedAt,
    description: 'Balance adjustment – administration',
    reference: `ADJ-${randomToken(5)}`,
    direction: deltaMinor >= 0 ? 'CREDIT' : 'DEBIT',
    amount: fromMinor(Math.abs(deltaMinor)),
    currency: account.currency,
    balanceAfter: fromMinor(toMinor(account.balance)),
  };
}

export function addAccountForClient(
  clientId: string,
  input: AccountInput,
): { ok: true; id: string } | { ok: false; message: string } {
  const current = getDB();
  if (!current.clients.some((c) => c.id === clientId)) return { ok: false, message: 'Client record not found.' };
  if (!input.name.trim()) return { ok: false, message: 'Give the account a name.' };
  if (!isValidAmount(input.balance)) return { ok: false, message: 'Balance must be a number with up to two decimals.' };
  if (!isValidAmount(input.overdraftLimit) || toMinor(input.overdraftLimit) < 0) {
    return { ok: false, message: 'Overdraft limit must be zero or more.' };
  }
  const account: BankAccount = {
    id: newId('acc'),
    clientId,
    name: input.name.trim(),
    type: input.type,
    number: input.number.trim() || nextAccountNumber(),
    currency: input.currency,
    balance: fromMinor(toMinor(input.balance)),
    overdraftLimit: fromMinor(toMinor(input.overdraftLimit)),
    status: input.status,
  };
  const transactions = [...current.transactions];
  if (toMinor(account.balance) !== 0) {
    transactions.push({
      id: newId('tx'),
      accountId: account.id,
      clientId,
      postedAt: new Date().toISOString(),
      description: 'Opening balance',
      reference: `OPN-${randomToken(5)}`,
      direction: toMinor(account.balance) > 0 ? 'CREDIT' : 'DEBIT',
      amount: fromMinor(Math.abs(toMinor(account.balance))),
      currency: account.currency,
      balanceAfter: account.balance,
    });
  }
  commit({ ...current, accounts: [...current.accounts, account], transactions });
  return { ok: true, id: account.id };
}

export function updateAccount(
  accountId: string,
  input: AccountInput,
): { ok: true } | { ok: false; message: string } {
  const current = getDB();
  const existing = current.accounts.find((a) => a.id === accountId);
  if (!existing) return { ok: false, message: 'Account not found.' };
  if (!input.name.trim()) return { ok: false, message: 'Give the account a name.' };
  if (!isValidAmount(input.balance)) return { ok: false, message: 'Balance must be a number with up to two decimals.' };
  if (!isValidAmount(input.overdraftLimit) || toMinor(input.overdraftLimit) < 0) {
    return { ok: false, message: 'Overdraft limit must be zero or more.' };
  }
  const updated: BankAccount = {
    ...existing,
    name: input.name.trim(),
    type: input.type,
    number: input.number.trim() || existing.number,
    currency: input.currency,
    balance: fromMinor(toMinor(input.balance)),
    overdraftLimit: fromMinor(toMinor(input.overdraftLimit)),
    status: input.status,
  };
  const accounts = current.accounts.map((a) => (a.id === accountId ? updated : a));
  const transactions = [...current.transactions];
  const delta = toMinor(updated.balance) - toMinor(existing.balance);
  if (delta !== 0) {
    transactions.push(adjustmentEntry(updated, delta, new Date().toISOString()));
  }
  commit({ ...current, accounts, transactions });
  return { ok: true };
}

export function deleteAccount(accountId: string): void {
  const current = getDB();
  commit({
    ...current,
    accounts: current.accounts.filter((a) => a.id !== accountId),
    transactions: current.transactions.filter((t) => t.accountId !== accountId),
  });
}
