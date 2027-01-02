import { useSyncExternalStore } from 'react';

/* ============================================================
   Bank data layer (frontend-only).
   Everything is kept in localStorage; screens subscribe through
   useBank() and re-render the moment anything changes.
   ============================================================ */

export type ClientStatus = 'ACTIVE' | 'REVIEW' | 'CLOSED';
export type RiskRating = 'LOW' | 'MEDIUM' | 'HIGH';
export type AccountStatus = 'ACTIVE' | 'CLOSED';
export type AccountType = 'Current' | 'Savings' | 'Investment';
export type Direction = 'CREDIT' | 'DEBIT';
export type TransactionStatus = 'PENDING' | 'POSTED' | 'SETTLED';
export type TransactionChannel =
  | 'INTERNAL'
  | 'BANK_CLIENT'
  | 'PAYMENT'
  | 'CARD'
  | 'FX'
  | 'SCHEDULED'
  | 'STANDING_ORDER'
  | 'ADJUSTMENT'
  | 'REVERSAL'
  | 'DISPUTE'
  | 'INCOME'
  | 'FEE';
export type DestinationKind = 'OWN' | 'PAYEE' | 'IBAN' | 'BANK_CLIENT';
export type StandingFrequency = 'DAILY' | 'WEEKLY' | 'MONTHLY';

export const CURRENCIES = ['CHF', 'USD', 'EUR', 'GBP', 'SGD'] as const;
export const SEGMENTS = ['Private Bank', 'International Banking', 'Premier Wealth Management'] as const;
export const ACCOUNT_TYPES: AccountType[] = ['Current', 'Savings', 'Investment'];
export const LANGUAGES = ['English', 'Deutsch', 'Français', 'Italiano'] as const;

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
  language: string;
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
  frozen?: boolean;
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
  status: TransactionStatus;
  channel: TransactionChannel;
  /** When a pending entry posts / an FX trade values. */
  postAt?: string | null;
  /** When a posted entry settles. */
  settleAt?: string | null;
  counterparty?: string;
  cardId?: string;
  reverses?: string;
  reversedBy?: string;
  disputeId?: string;
  note?: string;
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

export interface Payee {
  id: string;
  clientId: string;
  name: string;
  iban: string;
  bic: string;
  bank: string;
  /** Per-payment limit. */
  limit: string;
  createdAt: string;
  coolingUntil: string;
}

export interface DebitCard {
  id: string;
  clientId: string;
  accountId: string;
  last4: string;
  expiry: string;
  holder: string;
  network: string;
  virtual: boolean;
  frozen: boolean;
  monthlyLimit: string;
  issuedAt: string;
  replacedAt?: string | null;
}

export interface CardAuthorisation {
  id: string;
  cardId: string;
  accountId: string;
  clientId: string;
  merchant: string;
  amount: string;
  currency: string;
  occurredAt: string;
  status: 'PENDING' | 'POSTED' | 'DECLINED';
}

export interface ScheduledPayment {
  id: string;
  clientId: string;
  fromAccountId: string;
  kind: DestinationKind;
  toAccountId?: string;
  payeeId?: string;
  toName?: string;
  toIban?: string;
  toBic?: string;
  amount: string;
  currency: string;
  reference: string;
  scheduleDate: string;
  createdAt: string;
  status: 'SCHEDULED' | 'DONE' | 'CANCELLED';
  executedRef?: string;
}

export interface StandingOrder {
  id: string;
  clientId: string;
  fromAccountId: string;
  kind: DestinationKind;
  toAccountId?: string;
  payeeId?: string;
  toName?: string;
  toIban?: string;
  toBic?: string;
  amount: string;
  currency: string;
  frequency: StandingFrequency;
  nextRun: string;
  endDate?: string;
  reference: string;
  active: boolean;
  createdAt: string;
}

export interface DisputeCase {
  id: string;
  reference: string;
  clientId: string;
  accountId: string;
  transactionId: string;
  merchant: string;
  amount: string;
  currency: string;
  reason: string;
  status: 'OPEN' | 'RESOLVED';
  createdAt: string;
  provisionalCreditId?: string;
}

export interface ClientLimits {
  perTransaction: string;
  daily: string;
  channels: {
    payments: string;
    fx: string;
  };
}

export interface UserSession {
  id: string;
  userId: string;
  device: string;
  location: string;
  ip: string;
  lastActive: string;
  current: boolean;
}

export interface BankDB {
  version: 2;
  clients: ClientRecord[];
  accounts: BankAccount[];
  transactions: BankTransaction[];
  users: UserRecord[];
  callbacks: CallbackRequest[];
  payees: Payee[];
  cards: DebitCard[];
  cardAuths: CardAuthorisation[];
  scheduledPayments: ScheduledPayment[];
  standingOrders: StandingOrder[];
  disputes: DisputeCase[];
  limits: Record<string, ClientLimits>;
  sessions: UserSession[];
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

const STORAGE_KEY = 'pb.bank.v2';
export const DAVID_CLIENT_ID = 'cli-david-cook';
export const DEMO_CLIENT_LOGIN = { loginId: '40 1182 7742', password: 'cook2027' };
export const DEMO_ADMIN_LOGIN = { loginId: 'ADMIN-01', password: 'admin2027' };
export const STEP_UP_THRESHOLD_CHF = 5000;
export const PAYEE_COOLING_MS = 24 * 60 * 60 * 1000;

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

/** Indicative CHF value of one unit of each currency (for limits and FX quotes). */
const CHF_PER_UNIT: Record<string, number> = {
  CHF: 1,
  USD: 0.88,
  EUR: 0.95,
  GBP: 1.16,
  SGD: 0.65,
  JPY: 0.006,
};

export function toChf(amount: string, currency: string): number {
  return Number(amount) * (CHF_PER_UNIT[currency] ?? 1);
}

export function fxMidRate(from: string, to: string): number {
  const a = CHF_PER_UNIT[from] ?? 1;
  const b = CHF_PER_UNIT[to] ?? 1;
  return a / b;
}

export type FxSettlement = 'T0' | 'T2';

export interface FxQuote {
  fromCurrency: string;
  toCurrency: string;
  amount: string;
  settlement: FxSettlement;
  midRate: string;
  spreadPct: string;
  clientRate: string;
  convertedAmount: string;
  settlementDate: string;
  lockedUntil: string;
}

const FX_SPREAD: Record<FxSettlement, number> = { T2: 0.4, T0: 0.65 };

/** Live quote with rate, spread and a 30 second lock. T+2 is spot, T+0 is instant. */
export function getFxQuote(
  fromCurrency: string,
  toCurrency: string,
  amountInput: string,
  settlement: FxSettlement,
  now = new Date(),
): FxQuote | null {
  if (!isValidAmount(amountInput) || toMinor(amountInput) <= 0) return null;
  if (!fromCurrency || !toCurrency || fromCurrency === toCurrency) return null;
  const mid = fxMidRate(fromCurrency, toCurrency);
  const spread = FX_SPREAD[settlement];
  const clientRate = mid * (1 - spread / 100);
  const converted = fromMinor(Math.round(toMinor(amountInput) * clientRate));
  const settlementDate = settlement === 'T0'
    ? now.toISOString()
    : atNine(addBusinessDays(now, 2)).toISOString();
  return {
    fromCurrency,
    toCurrency,
    amount: fromMinor(toMinor(amountInput)),
    settlement,
    midRate: mid.toFixed(6),
    spreadPct: spread.toFixed(2),
    clientRate: clientRate.toFixed(6),
    convertedAmount: converted,
    settlementDate,
    lockedUntil: new Date(now.getTime() + 30_000).toISOString(),
  };
}

/* ---------- date helpers ---------- */

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function localDateStr(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function isoDaysAgo(days: number, hour: number, minute: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function dateStrOffset(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  return localDateStr(d);
}

function atNine(d: Date): Date {
  const x = new Date(d);
  x.setHours(9, 0, 0, 0);
  return x;
}

function addBusinessDays(from: Date, n: number): Date {
  const d = new Date(from);
  let added = 0;
  while (added < n) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) added += 1;
  }
  return d;
}

function nextCutOff(now: Date): Date {
  const d = new Date(now);
  const day = d.getDay();
  if (day === 0 || day === 6) {
    const next = new Date(d);
    do { next.setDate(next.getDate() + 1); } while ([0, 6].includes(next.getDay()));
    return atNine(next).getTime() ? atHour(next, 10) : atHour(next, 10);
  }
  const cut = atHour(d, 16);
  const limit = atHour(d, 15, 30);
  if (d < limit) return cut;
  const next = new Date(d);
  do { next.setDate(next.getDate() + 1); } while ([0, 6].includes(next.getDay()));
  return atHour(next, 10);
}

function atHour(d: Date, hour: number, minute = 0): Date {
  const x = new Date(d);
  x.setHours(hour, minute, 0, 0);
  return x;
}

function addDaysStr(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return localDateStr(dt);
}

function advanceDate(dateStr: string, freq: StandingFrequency): string {
  if (freq === 'DAILY') return addDaysStr(dateStr, 1);
  if (freq === 'WEEKLY') return addDaysStr(dateStr, 7);
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, 1);
  dt.setMonth(dt.getMonth() + 1);
  const lastDay = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate();
  dt.setDate(Math.min(d, lastDay));
  return localDateStr(dt);
}

/* ---------- IBAN / BIC helpers ---------- */

function mod97(input: string): number {
  let rem = 0;
  for (const ch of input) {
    if (/\d/.test(ch)) {
      rem = (rem * 10 + Number(ch)) % 97;
    } else {
      const v = ch.charCodeAt(0) - 55;
      rem = (rem * 100 + v) % 97;
    }
  }
  return rem;
}

/** Deterministic Swiss IBAN for an account, with a valid mod-97 check. */
export function accountIban(account: Pick<BankAccount, 'number'>): string {
  const digits = account.number.replace(/\D/g, '').padStart(12, '0').slice(-12);
  const bban = `00762${digits}`;
  const check = 98 - mod97(`${bban}121700`);
  const full = `CH${pad2(check)}${bban}`;
  return full.replace(/(.{4})/g, '$1 ').trim();
}

export function isValidIban(input: string): boolean {
  const v = input.replace(/\s+/g, '').toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(v)) return false;
  return mod97(v.slice(4) + v.slice(0, 4)) === 1;
}

export function isValidBic(input: string): boolean {
  return /^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(input.trim().toUpperCase());
}

function normaliseAccountNumber(value: string): string {
  return value.replace(/\s+/g, '').toLowerCase();
}

/* ---------- seed data ---------- */

interface SeedEntry {
  daysAgo: number;
  description: string;
  amount: number;
  reference: string;
  channel?: TransactionChannel;
  status?: TransactionStatus;
  settleAt?: string;
}

function channelFor(entry: SeedEntry): TransactionChannel {
  if (entry.channel) return entry.channel;
  if (entry.reference.startsWith('CRD')) return 'CARD';
  if (entry.reference.startsWith('FEE')) return 'FEE';
  if (entry.reference.startsWith('TRF')) return 'INTERNAL';
  return entry.amount >= 0 ? 'INCOME' : 'PAYMENT';
}

/** Builds a newest-first history whose posted balance ends at `finalBalance`. */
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
    const channel = channelFor(entry);
    const postedAt = isoDaysAgo(entry.daysAgo, 9 + (i % 8), (i * 7) % 60);
    const status: TransactionStatus = entry.status
      ?? (channel === 'CARD' && entry.daysAgo <= 1 ? 'POSTED' : 'SETTLED');
    const settleAt = entry.settleAt
      ?? (status === 'POSTED'
        ? new Date(new Date(postedAt).getTime() + 2 * 24 * 3600_000).toISOString()
        : null);
    out.push({
      id: `${accountId}-tx-${String(i + 1).padStart(2, '0')}`,
      accountId,
      clientId,
      postedAt,
      description: entry.description,
      reference: entry.reference,
      direction: delta >= 0 ? 'CREDIT' : 'DEBIT',
      amount: fromMinor(Math.abs(delta)),
      currency,
      balanceAfter: fromMinor(running),
      status,
      channel,
      settleAt,
    });
  });
  return out.reverse();
}

function defaultLimits(): ClientLimits {
  return {
    perTransaction: '25000.00',
    daily: '50000.00',
    channels: { payments: '25000.00', fx: '100000.00' },
  };
}

function makeCard(
  clientId: string,
  account: BankAccount,
  opts: { last4: string; expiry: string; limit: string; issuedAt: string },
): DebitCard {
  const owner = clientId === DAVID_CLIENT_ID ? 'DAVID S. COOK' : 'CLIENT';
  return {
    id: `card-${account.id}`,
    clientId,
    accountId: account.id,
    last4: opts.last4,
    expiry: opts.expiry,
    holder: owner,
    network: 'Visa Debit',
    virtual: true,
    frozen: false,
    monthlyLimit: opts.limit,
    issuedAt: opts.issuedAt,
    replacedAt: null,
  };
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
    language: 'English',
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
      frozen: false,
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
      frozen: false,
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
      frozen: false,
    },
  ];

  const pendingExternal: BankTransaction = {
    id: 'acc-current-chf-tx-pending',
    accountId: 'acc-current-chf',
    clientId: DAVID_CLIENT_ID,
    postedAt: isoDaysAgo(0, 11, 20),
    description: 'Payment to Dr. M. Brunner',
    reference: 'PAY-8K2M4P',
    direction: 'DEBIT',
    amount: '450.00',
    currency: 'CHF',
    balanceAfter: '48230.15',
    status: 'PENDING',
    channel: 'PAYMENT',
    postAt: isoDaysAgo(-1, 10, 0),
    settleAt: isoDaysAgo(-1, 11, 0),
    counterparty: 'Dr. M. Brunner',
  };

  const transactions: BankTransaction[] = [
    pendingExternal,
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
      { daysAgo: 1, description: 'Interest credit – Q4', amount: 312.4, reference: 'INT-4F8K2', channel: 'INCOME' },
      { daysAgo: 3, description: 'Transfer from Private Current Account', amount: 5000, reference: 'TRF-4M8Q2' },
      { daysAgo: 29, description: 'Transfer to Private Current Account', amount: -5000, reference: 'TRF-2E9C6' },
      { daysAgo: 44, description: 'Transfer from Private Current Account', amount: 5000, reference: 'TRF-9C1D7' },
    ]),
    ...buildHistory('acc-investment-usd', DAVID_CLIENT_ID, 'USD', 412850.6, [
      { daysAgo: 2, description: 'Dividend – Global Equity Income Fund', amount: 1460.22, reference: 'DIV-9F3K1', channel: 'INCOME' },
      { daysAgo: 6, description: 'Purchase – Global Equity Fund', amount: -12500, reference: 'TRD-2M7Q5', channel: 'PAYMENT' },
      { daysAgo: 12, description: 'Sale – US Treasury 2.5% 2030', amount: 8200, reference: 'TRD-7X4B9', channel: 'INCOME' },
      { daysAgo: 20, description: 'Quarterly management fee', amount: -412.5, reference: 'FEE-3C8H6', channel: 'FEE' },
      { daysAgo: 34, description: 'Dividend – S&P 500 ETF', amount: 1860.75, reference: 'DIV-5L2R8', channel: 'INCOME' },
      { daysAgo: 46, description: 'Purchase – European Smaller Companies Fund', amount: -18750, reference: 'TRD-6T1N3', channel: 'PAYMENT' },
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

  const payees: Payee[] = [
    {
      id: 'payee-hausverwaltung',
      clientId: DAVID_CLIENT_ID,
      name: 'Hausverwaltung Seefeld AG',
      iban: 'CH93 0076 2011 6238 5295 7',
      bic: 'UBSWCHZH80A',
      bank: 'UBS Switzerland AG',
      limit: '5000.00',
      createdAt: isoDaysAgo(60, 10, 0),
      coolingUntil: isoDaysAgo(59, 10, 0),
    },
    {
      id: 'payee-stiftung',
      clientId: DAVID_CLIENT_ID,
      name: 'Stiftung Alpenhilfe',
      iban: 'CH10 0023 0000 1234 5678 9',
      bic: 'CRESCHZZ80A',
      bank: 'Credit Suisse (Schweiz) AG',
      limit: '10000.00',
      createdAt: isoDaysAgo(30, 10, 0),
      coolingUntil: isoDaysAgo(29, 10, 0),
    },
  ];

  const cards: DebitCard[] = [
    makeCard(DAVID_CLIENT_ID, accounts[0], { last4: '4821', expiry: '09/30', limit: '4000.00', issuedAt: isoDaysAgo(400, 9, 0) }),
    makeCard(DAVID_CLIENT_ID, accounts[1], { last4: '7362', expiry: '04/29', limit: '1000.00', issuedAt: isoDaysAgo(300, 9, 0) }),
    makeCard(DAVID_CLIENT_ID, accounts[2], { last4: '2048', expiry: '11/30', limit: '2500.00', issuedAt: isoDaysAgo(250, 9, 0) }),
  ];

  const cardAuths: CardAuthorisation[] = [
    { id: 'auth-1', cardId: 'card-acc-current-chf', accountId: 'acc-current-chf', clientId: DAVID_CLIENT_ID, merchant: 'Hotel Baur au Lac', amount: '320.00', currency: 'CHF', occurredAt: isoDaysAgo(0, 12, 15), status: 'PENDING' },
    { id: 'auth-2', cardId: 'card-acc-current-chf', accountId: 'acc-current-chf', clientId: DAVID_CLIENT_ID, merchant: 'Restaurant Kronenhalle', amount: '186.40', currency: 'CHF', occurredAt: isoDaysAgo(1, 19, 40), status: 'POSTED' },
    { id: 'auth-3', cardId: 'card-acc-current-chf', accountId: 'acc-current-chf', clientId: DAVID_CLIENT_ID, merchant: 'Online subscription', amount: '19.90', currency: 'CHF', occurredAt: isoDaysAgo(2, 8, 5), status: 'DECLINED' },
    { id: 'auth-4', cardId: 'card-acc-savings-chf', accountId: 'acc-savings-chf', clientId: DAVID_CLIENT_ID, merchant: 'Zürich Versicherung', amount: '142.00', currency: 'CHF', occurredAt: isoDaysAgo(0, 9, 30), status: 'PENDING' },
    { id: 'auth-5', cardId: 'card-acc-savings-chf', accountId: 'acc-savings-chf', clientId: DAVID_CLIENT_ID, merchant: 'Migros', amount: '64.25', currency: 'CHF', occurredAt: isoDaysAgo(5, 17, 10), status: 'POSTED' },
    { id: 'auth-6', cardId: 'card-acc-investment-usd', accountId: 'acc-investment-usd', clientId: DAVID_CLIENT_ID, merchant: 'Apple Store', amount: '129.00', currency: 'USD', occurredAt: isoDaysAgo(1, 14, 20), status: 'PENDING' },
    { id: 'auth-7', cardId: 'card-acc-investment-usd', accountId: 'acc-investment-usd', clientId: DAVID_CLIENT_ID, merchant: 'Bloomberg Terminal', amount: '210.00', currency: 'USD', occurredAt: isoDaysAgo(4, 8, 0), status: 'POSTED' },
  ];

  const scheduledPayments: ScheduledPayment[] = [
    {
      id: 'sch-alpine',
      clientId: DAVID_CLIENT_ID,
      fromAccountId: 'acc-current-chf',
      kind: 'PAYEE',
      payeeId: 'payee-stiftung',
      amount: '1200.00',
      currency: 'CHF',
      reference: 'Alpine Fund donation',
      scheduleDate: dateStrOffset(4),
      createdAt: isoDaysAgo(3, 11, 0),
      status: 'SCHEDULED',
    },
    {
      id: 'sch-savings',
      clientId: DAVID_CLIENT_ID,
      fromAccountId: 'acc-current-chf',
      kind: 'OWN',
      toAccountId: 'acc-savings-chf',
      amount: '500.00',
      currency: 'CHF',
      reference: 'Top-up savings',
      scheduleDate: dateStrOffset(7),
      createdAt: isoDaysAgo(1, 15, 0),
      status: 'SCHEDULED',
    },
  ];

  const standingOrders: StandingOrder[] = [
    {
      id: 'so-savings',
      clientId: DAVID_CLIENT_ID,
      fromAccountId: 'acc-current-chf',
      kind: 'OWN',
      toAccountId: 'acc-savings-chf',
      amount: '1000.00',
      currency: 'CHF',
      frequency: 'MONTHLY',
      nextRun: dateStrOffset(6),
      reference: 'Monthly savings',
      active: true,
      createdAt: isoDaysAgo(120, 10, 0),
    },
    {
      id: 'so-hausverwaltung',
      clientId: DAVID_CLIENT_ID,
      fromAccountId: 'acc-current-chf',
      kind: 'PAYEE',
      payeeId: 'payee-hausverwaltung',
      amount: '1850.00',
      currency: 'CHF',
      frequency: 'MONTHLY',
      nextRun: dateStrOffset(12),
      endDate: dateStrOffset(365),
      reference: 'Seefeld residence',
      active: true,
      createdAt: isoDaysAgo(200, 10, 0),
    },
  ];

  const sessions: UserSession[] = [
    {
      id: 'ses-david-1',
      userId: 'usr-david-cook',
      device: 'This device · Web browser',
      location: 'Zürich, Switzerland',
      ip: '84.226.•••.•••',
      lastActive: new Date().toISOString(),
      current: true,
    },
    {
      id: 'ses-david-2',
      userId: 'usr-david-cook',
      device: 'iPhone 15 · Barclays app',
      location: 'Zürich, Switzerland',
      ip: '84.226.•••.•••',
      lastActive: isoDaysAgo(2, 18, 20),
      current: false,
    },
    {
      id: 'ses-admin-1',
      userId: 'usr-admin',
      device: 'This device · Web browser',
      location: 'Zürich, Switzerland',
      ip: '84.226.•••.•••',
      lastActive: new Date().toISOString(),
      current: true,
    },
  ];

  return {
    version: 2,
    clients: [david],
    accounts,
    transactions,
    users,
    callbacks: [],
    payees,
    cards,
    cardAuths,
    scheduledPayments,
    standingOrders,
    disputes: [],
    limits: { [DAVID_CLIENT_ID]: defaultLimits() },
    sessions,
  };
}

/* ---------- store plumbing ---------- */

let db: BankDB | null = null;
let version = 0;
const listeners = new Set<() => void>();

function cloneSeed(): BankDB {
  return JSON.parse(JSON.stringify(seedDB())) as BankDB;
}

function normaliseDB(parsed: BankDB): BankDB {
  return {
    version: 2,
    clients: parsed.clients.map((c) => ({
      ...c,
      language: c.language ?? 'English',
    })),
    accounts: parsed.accounts.map((a) => ({ ...a, frozen: Boolean(a.frozen) })),
    transactions: parsed.transactions.map((t) => ({
      ...t,
      status: t.status ?? 'SETTLED',
      channel: t.channel ?? 'PAYMENT',
    })),
    users: parsed.users ?? [],
    callbacks: (parsed.callbacks ?? []).map((c) => ({ ...c, handled: Boolean(c.handled) })),
    payees: parsed.payees ?? [],
    cards: parsed.cards ?? [],
    cardAuths: parsed.cardAuths ?? [],
    scheduledPayments: parsed.scheduledPayments ?? [],
    standingOrders: parsed.standingOrders ?? [],
    disputes: parsed.disputes ?? [],
    limits: parsed.limits ?? {},
    sessions: parsed.sessions ?? [],
  };
}

function load(): BankDB {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BankDB;
      if (parsed && parsed.version === 2 && Array.isArray(parsed.clients)) {
        return normaliseDB(parsed);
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

/** Transactions that have hit the ledger (posted or settled). */
export function postedTransactionsForAccount(accountId: string): BankTransaction[] {
  return transactionsForAccount(accountId).filter(
    (t) => t.status === 'POSTED' || t.status === 'SETTLED',
  );
}

export function pendingTransactionsForAccount(accountId: string): BankTransaction[] {
  return transactionsForAccount(accountId).filter((t) => t.status === 'PENDING');
}

export function clientName(client: Pick<ClientRecord, 'firstName' | 'lastName'>): string {
  return `${client.firstName} ${client.lastName}`.trim();
}

/* ---------- account money state ---------- */

function pendingAuthHolds(dbState: BankDB, accountId: string): number {
  return dbState.cardAuths
    .filter((a) => a.accountId === accountId && a.status === 'PENDING')
    .reduce((sum, a) => sum + toMinor(a.amount), 0);
}

/** Funds reserved: pending outgoing payments + pending card authorisations. */
export function heldForAccount(accountId: string): string {
  const state = getDB();
  const pendingDebits = state.transactions
    .filter((t) => t.accountId === accountId && t.status === 'PENDING' && t.direction === 'DEBIT')
    .reduce((sum, t) => sum + toMinor(t.amount), 0);
  return fromMinor(pendingDebits + pendingAuthHolds(state, accountId));
}

/** Net of pending entries (pending credits less pending debits). */
export function pendingNetForAccount(accountId: string): string {
  const state = getDB();
  let net = 0;
  for (const t of state.transactions) {
    if (t.accountId !== accountId || t.status !== 'PENDING') continue;
    net += t.direction === 'CREDIT' ? toMinor(t.amount) : -toMinor(t.amount);
  }
  return fromMinor(net);
}

export interface AccountSummary {
  balance: string;
  available: string;
  held: string;
  pending: string;
  overdraft: string;
}

export function accountSummary(account: BankAccount): AccountSummary {
  const state = getDB();
  const balanceMinor = toMinor(account.balance);
  const pendingDebits = state.transactions
    .filter((t) => t.accountId === account.id && t.status === 'PENDING' && t.direction === 'DEBIT')
    .reduce((sum, t) => sum + toMinor(t.amount), 0);
  const heldMinor = pendingDebits + pendingAuthHolds(state, account.id);
  const availableMinor = balanceMinor + toMinor(account.overdraftLimit) - heldMinor;
  const pendingMinor = state.transactions
    .filter((t) => t.accountId === account.id && t.status === 'PENDING')
    .reduce((sum, t) => sum + (t.direction === 'CREDIT' ? toMinor(t.amount) : -toMinor(t.amount)), 0);
  return {
    balance: fromMinor(balanceMinor),
    available: fromMinor(availableMinor),
    held: fromMinor(heldMinor),
    pending: fromMinor(pendingMinor),
    overdraft: fromMinor(toMinor(account.overdraftLimit)),
  };
}

export function availableOf(account: BankAccount): string {
  return accountSummary(account).available;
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

function nextLoginId(): string {
  const used = new Set(getDB().users.map((u) => normaliseAccountNumber(u.loginId)));
  for (let i = 0; i < 50; i += 1) {
    const candidate = `40 ${String(1000 + Math.floor(Math.random() * 8999))} ${String(1000 + Math.floor(Math.random() * 8999))}`;
    if (!used.has(normaliseAccountNumber(candidate))) return candidate;
  }
  return `40 ${String(1000 + Math.floor(Math.random() * 8999))} ${String(1000 + Math.floor(Math.random() * 8999))}`;
}

export function generateLoginId(): string {
  return nextLoginId();
}

export function generatePassword(): string {
  return `Pb-${randomToken(6)}`;
}

function newCardForAccount(account: BankAccount, holderName: string, limit = '1000.00'): DebitCard {
  const last4 = String(1000 + Math.floor(Math.random() * 8999));
  const expiryYear = new Date().getFullYear() + 4;
  const mm = pad2(new Date().getMonth() + 1);
  return {
    id: `card-${account.id}`,
    clientId: account.clientId,
    accountId: account.id,
    last4,
    expiry: `${mm}/${String(expiryYear).slice(2)}`,
    holder: holderName.toUpperCase(),
    network: 'Visa Debit',
    virtual: true,
    frozen: false,
    monthlyLimit: limit,
    issuedAt: new Date().toISOString(),
    replacedAt: null,
  };
}

/* ---------- client dashboard operations ---------- */

export function openAccount(clientId: string, currency: string): BankAccount {
  const current = getDB();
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
    frozen: false,
  };
  const owner = current.clients.find((c) => c.id === clientId);
  const card = newCardForAccount(account, owner ? `${owner.firstName} ${owner.lastName}` : 'Client');
  commit({
    ...current,
    accounts: [...current.accounts, account],
    cards: [...current.cards, card],
  });
  return account;
}

export type TransferResult = { ok: true; reference: string } | { ok: false; message: string };

/** Instant transfer between two of the client's own accounts in the same currency. */
export function transfer(fromId: string, toId: string, amountInput: string): TransferResult {
  const current = getDB();
  const from = current.accounts.find((a) => a.id === fromId);
  const to = current.accounts.find((a) => a.id === toId);
  if (!from || !to) return { ok: false, message: 'Choose both accounts to continue.' };
  if (from.id === to.id) return { ok: false, message: 'Choose two different accounts.' };
  if (from.status !== 'ACTIVE' || to.status !== 'ACTIVE') {
    return { ok: false, message: 'Transfers need two active accounts.' };
  }
  if (from.frozen) return { ok: false, message: `${from.name} is frozen. Unfreeze it to send money.` };
  if (from.currency !== to.currency) {
    return { ok: false, message: `Both accounts must be in the same currency. ${from.name} is in ${from.currency} and ${to.name} is in ${to.currency}.` };
  }
  const amount = amountInput.trim();
  if (!isValidAmount(amount) || toMinor(amount) <= 0) {
    return { ok: false, message: 'Enter an amount greater than zero, with up to two decimal places.' };
  }
  const minor = toMinor(amount);
  const available = toMinor(accountSummary(from).available);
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
      id: newId('tx'), accountId: from.id, clientId: from.clientId, postedAt,
      description: `Transfer to ${to.name}`, reference, direction: 'DEBIT',
      amount: fromMinor(minor), currency: from.currency, balanceAfter: fromAfter,
      status: 'SETTLED', channel: 'INTERNAL', counterparty: to.name,
    },
    {
      id: newId('tx'), accountId: to.id, clientId: to.clientId, postedAt,
      description: `Transfer from ${from.name}`, reference, direction: 'CREDIT',
      amount: fromMinor(minor), currency: to.currency, balanceAfter: toAfter,
      status: 'SETTLED', channel: 'INTERNAL', counterparty: from.name,
    },
  ];

  commit({ ...current, accounts, transactions: [...current.transactions, ...entries] });
  return { ok: true, reference };
}

export type PostingResult = { ok: true; reference: string } | { ok: false; message: string };

/** Posts a single settled credit or debit to an account (administration). */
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
    id: newId('tx'), accountId: account.id, clientId: account.clientId,
    postedAt: new Date().toISOString(), description, reference,
    direction: input.direction, amount: fromMinor(minor), currency: account.currency,
    balanceAfter: after, status: 'SETTLED', channel: 'ADJUSTMENT',
  };
  const accounts = current.accounts.map((a) => (a.id === account.id ? { ...a, balance: after } : a));
  commit({ ...current, accounts, transactions: [...current.transactions, entry] });
  return { ok: true, reference };
}

/* ---------- limits (enforced here, not in forms) ---------- */

export function limitsForClient(clientId: string): ClientLimits {
  return getDB().limits[clientId] ?? defaultLimits();
}

export function updateLimits(clientId: string, input: ClientLimits): { ok: true } | { ok: false; message: string } {
  const fields: [string, string][] = [
    ['Per-transaction limit', input.perTransaction],
    ['Daily limit', input.daily],
    ['Payments channel limit', input.channels.payments],
    ['FX channel limit', input.channels.fx],
  ];
  for (const [label, value] of fields) {
    if (!isValidAmount(value) || toMinor(value) <= 0) {
      return { ok: false, message: `${label} must be an amount greater than zero.` };
    }
  }
  if (toMinor(input.perTransaction) > toMinor(input.daily)) {
    return { ok: false, message: 'The per-transaction limit cannot exceed the daily limit.' };
  }
  const current = getDB();
  commit({ ...current, limits: { ...current.limits, [clientId]: input } });
  return { ok: true };
}

function checkLimitsInDraft(
  state: BankDB,
  clientId: string,
  currency: string,
  amountMinor: number,
  channel: 'payments' | 'fx',
  now: Date,
  opts?: { skipDaily?: boolean },
): { ok: true } | { ok: false; code: string; message: string } {
  const lim = state.limits[clientId] ?? defaultLimits();
  const amountChf = (amountMinor / 100) * (CHF_PER_UNIT[currency] ?? 1);
  const perTxn = Number(lim.perTransaction);
  if (amountChf > perTxn + 0.001) {
    return { ok: false, code: 'LIMIT_TRANSACTION', message: `Over the per-transaction limit of CHF ${perTxn.toLocaleString('en-CH')}.` };
  }
  const channelLimit = Number(lim.channels[channel]);
  if (amountChf > channelLimit + 0.001) {
    return { ok: false, code: 'LIMIT_CHANNEL', message: `Over the ${channel === 'fx' ? 'currency conversion' : 'payments'} channel limit of CHF ${channelLimit.toLocaleString('en-CH')}.` };
  }
  if (!opts?.skipDaily) {
    const today = localDateStr(now);
    const accountIds = new Set(state.accounts.filter((a) => a.clientId === clientId).map((a) => a.id));
    let spentChf = 0;
    for (const tx of state.transactions) {
      if (!accountIds.has(tx.accountId)) continue;
      if (tx.direction !== 'DEBIT') continue;
      if (!['PAYMENT', 'INTERNAL', 'BANK_CLIENT', 'SCHEDULED', 'STANDING_ORDER', 'FX'].includes(tx.channel)) continue;
      if (localDateStr(new Date(tx.postedAt)) !== today) continue;
      spentChf += toChf(tx.amount, tx.currency);
    }
    const daily = Number(lim.daily);
    if (spentChf + amountChf > daily + 0.001) {
      return { ok: false, code: 'LIMIT_DAILY', message: `Over the daily payment limit of CHF ${daily.toLocaleString('en-CH')}.` };
    }
  }
  return { ok: true };
}

function verifyClientPassword(state: BankDB, clientId: string, password: string): boolean {
  const user = state.users.find((u) => u.clientId === clientId);
  return Boolean(user && password && user.password === password);
}

/* ---------- payments: send, schedule, standing orders ---------- */

export interface SendInput {
  clientId: string;
  kind: DestinationKind;
  fromAccountId: string;
  toAccountId?: string;
  payeeId?: string;
  toName?: string;
  toIban?: string;
  toBic?: string;
  amount: string;
  reference?: string;
  scheduleDate?: string | null;
}

export type SendResult =
  | { ok: true; reference: string; status: 'SETTLED' | 'PENDING' | 'SCHEDULED'; message?: string; date?: string }
  | { ok: false; code: string; message: string };

function paymentReference(kind: DestinationKind): string {
  if (kind === 'OWN') return `TRF-${randomToken(6)}`;
  if (kind === 'BANK_CLIENT') return `BP-${randomToken(6)}`;
  return `PAY-${randomToken(6)}`;
}

function validatePayeeForSend(
  state: BankDB,
  clientId: string,
  payeeId: string | undefined,
  amountMinor: number,
  when: Date,
): { ok: true; payee: Payee } | { ok: false; code: string; message: string } {
  const payee = state.payees.find((p) => p.id === payeeId && p.clientId === clientId);
  if (!payee) return { ok: false, code: 'PAYEE_NOT_FOUND', message: 'Choose a saved payee.' };
  if (amountMinor > toMinor(payee.limit)) {
    return { ok: false, code: 'PAYEE_LIMIT', message: `Over the payment limit of ${payee.limit} ${'CHF'} for ${payee.name}.`.replace('CHF', 'CHF') };
  }
  if (when.getTime() < new Date(payee.coolingUntil).getTime()) {
    const until = new Date(payee.coolingUntil).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    return { ok: false, code: 'PAYEE_COOLING', message: `${payee.name} is in the 24-hour cooling period until ${until}.` };
  }
  return { ok: true, payee };
}

interface DraftOpts {
  now: Date;
  stepUpPassword?: string;
  bypassStepUp?: boolean;
  skipLimits?: boolean;
  skipDailyLimit?: boolean;
  ignoreCooling?: boolean;
}

/** Executes a destination payment inside a mutable draft DB; returns the result. */
function executeDestinationInDraft(
  state: BankDB,
  input: SendInput,
  opts: DraftOpts,
): SendResult {
  const { now } = opts;
  const from = state.accounts.find((a) => a.id === input.fromAccountId && a.clientId === input.clientId);
  if (!from) return { ok: false, code: 'ACCOUNT_NOT_FOUND', message: 'Choose an account to pay from.' };
  if (from.status !== 'ACTIVE') return { ok: false, code: 'ACCOUNT_CLOSED', message: `${from.name} is closed.` };
  if (from.frozen) return { ok: false, code: 'ACCOUNT_FROZEN', message: `${from.name} is frozen. Unfreeze it to send money.` };

  const amount = (input.amount ?? '').trim();
  if (!isValidAmount(amount) || toMinor(amount) <= 0) {
    return { ok: false, code: 'BAD_AMOUNT', message: 'Enter an amount greater than zero, with up to two decimal places.' };
  }
  const amountMinor = toMinor(amount);
  const note = (input.reference ?? '').trim();

  // destination checks
  let toAccount: BankAccount | undefined;
  let label = '';
  let payee: Payee | undefined;
  let bankClientAccount: BankAccount | undefined;
  if (input.kind === 'OWN') {
    toAccount = state.accounts.find((a) => a.id === input.toAccountId && a.clientId === input.clientId);
    if (!toAccount) return { ok: false, code: 'DEST_NOT_FOUND', message: 'Choose the account to pay into.' };
    if (toAccount.id === from.id) return { ok: false, code: 'SAME_ACCOUNT', message: 'Choose two different accounts.' };
    if (toAccount.status !== 'ACTIVE') return { ok: false, code: 'DEST_CLOSED', message: `${toAccount.name} is closed.` };
    if (toAccount.currency !== from.currency) {
      return { ok: false, code: 'FX_REQUIRED', message: `Use currency conversion to move ${from.currency} into ${toAccount.currency}.` };
    }
    label = toAccount.name;
  } else if (input.kind === 'PAYEE') {
    if (opts.ignoreCooling) {
      payee = state.payees.find((p) => p.id === input.payeeId && p.clientId === input.clientId);
      if (!payee) return { ok: false, code: 'PAYEE_NOT_FOUND', message: 'Choose a saved payee.' };
      if (amountMinor > toMinor(payee.limit)) {
        return { ok: false, code: 'PAYEE_LIMIT', message: `Over the per-payment limit of ${payee.limit} for ${payee.name}.` };
      }
    } else {
      const check = validatePayeeForSend(state, input.clientId, input.payeeId, amountMinor, now);
      if (!check.ok) return check;
      payee = check.payee;
    }
    label = payee.name;
  } else if (input.kind === 'IBAN') {
    const name = (input.toName ?? '').trim();
    const iban = (input.toIban ?? '').trim();
    const bic = (input.toBic ?? '').trim();
    if (!name) return { ok: false, code: 'BAD_NAME', message: 'Enter the beneficiary name.' };
    if (!isValidIban(iban)) return { ok: false, code: 'BAD_IBAN', message: 'Enter a valid IBAN.' };
    if (!isValidBic(bic)) return { ok: false, code: 'BAD_BIC', message: 'Enter a valid BIC (8 or 11 characters).' };
    label = name;
  } else {
    const name = (input.toName ?? '').trim();
    const acct = (input.toName ?? '') && (input.toIban ?? '').trim(); // account number stored in toIban for BANK_CLIENT
    const digits = (acct ?? '').replace(/\s+/g, '');
    if (!name) return { ok: false, code: 'BAD_NAME', message: 'Enter the beneficiary name.' };
    if (!/^\d{8,16}$/.test(digits)) return { ok: false, code: 'BAD_ACCOUNT', message: 'Enter a valid Barclays Private Bank account number (8 to 16 digits).' };
    if (normaliseAccountNumber(digits) === normaliseAccountNumber(from.number)) {
      return { ok: false, code: 'SAME_ACCOUNT', message: 'That is the account you are paying from. Use “Own account” instead.' };
    }
    bankClientAccount = state.accounts.find(
      (a) => a.id !== from.id && normaliseAccountNumber(a.number) === normaliseAccountNumber(digits),
    );
    label = name;
  }

  if (!opts.skipLimits) {
    const limit = checkLimitsInDraft(state, input.clientId, from.currency, amountMinor, 'payments', now, { skipDaily: opts.skipDailyLimit });
    if (!limit.ok) return limit;
  }

  const amountChf = (amountMinor / 100) * (CHF_PER_UNIT[from.currency] ?? 1);
  if (!opts.bypassStepUp && amountChf > STEP_UP_THRESHOLD_CHF) {
    if (!opts.stepUpPassword) {
      return { ok: false, code: 'STEP_UP_REQUIRED', message: 'Payments over CHF 5,000 need step-up confirmation. Re-enter your password.' };
    }
    if (!verifyClientPassword(state, input.clientId, opts.stepUpPassword)) {
      return { ok: false, code: 'STEP_UP_FAILED', message: 'That password is not correct. Please try again.' };
    }
  }

  const summary = accountSummaryInDraft(state, from);
  if (amountMinor > toMinor(summary.available)) {
    return { ok: false, code: 'INSUFFICIENT_FUNDS', message: 'Insufficient funds. The available balance is not enough for this amount.' };
  }

  const postedAt = now.toISOString();
  const reference = paymentReference(input.kind);
  const descRef = note ? ` – ${note}` : '';

  if (input.kind === 'OWN' && toAccount) {
    const fromAfter = fromMinor(toMinor(from.balance) - amountMinor);
    const toAfter = fromMinor(toMinor(toAccount.balance) + amountMinor);
    from.balance = fromAfter;
    toAccount.balance = toAfter;
    state.transactions.push({
      id: newId('tx'), accountId: from.id, clientId: from.clientId, postedAt,
      description: `Transfer to ${toAccount.name}${descRef}`, reference, direction: 'DEBIT',
      amount: fromMinor(amountMinor), currency: from.currency, balanceAfter: fromAfter,
      status: 'SETTLED', channel: 'INTERNAL', counterparty: toAccount.name, note: note || undefined,
    });
    state.transactions.push({
      id: newId('tx'), accountId: toAccount.id, clientId: toAccount.clientId, postedAt,
      description: `Transfer from ${from.name}${descRef}`, reference, direction: 'CREDIT',
      amount: fromMinor(amountMinor), currency: toAccount.currency, balanceAfter: toAfter,
      status: 'SETTLED', channel: 'INTERNAL', counterparty: from.name, note: note || undefined,
    });
    return { ok: true, reference, status: 'SETTLED' };
  }

  if (input.kind === 'BANK_CLIENT') {
    const acctDisplay = (input.toIban ?? '').trim();
    if (bankClientAccount && bankClientAccount.currency === from.currency) {
      const fromAfter = fromMinor(toMinor(from.balance) - amountMinor);
      const toAfter = fromMinor(toMinor(bankClientAccount.balance) + amountMinor);
      from.balance = fromAfter;
      bankClientAccount.balance = toAfter;
      state.transactions.push({
        id: newId('tx'), accountId: from.id, clientId: from.clientId, postedAt,
        description: `Transfer to ${label} (${acctDisplay})${descRef}`, reference, direction: 'DEBIT',
        amount: fromMinor(amountMinor), currency: from.currency, balanceAfter: fromAfter,
        status: 'SETTLED', channel: 'BANK_CLIENT', counterparty: label, note: note || undefined,
      });
      state.transactions.push({
        id: newId('tx'), accountId: bankClientAccount.id, clientId: bankClientAccount.clientId, postedAt,
        description: `Transfer from ${from.name}${descRef}`, reference, direction: 'CREDIT',
        amount: fromMinor(amountMinor), currency: bankClientAccount.currency, balanceAfter: toAfter,
        status: 'SETTLED', channel: 'BANK_CLIENT', counterparty: from.name, note: note || undefined,
      });
    } else {
      const fromAfter = fromMinor(toMinor(from.balance) - amountMinor);
      from.balance = fromAfter;
      state.transactions.push({
        id: newId('tx'), accountId: from.id, clientId: from.clientId, postedAt,
        description: `Transfer to ${label} (${acctDisplay})${descRef}`, reference, direction: 'DEBIT',
        amount: fromMinor(amountMinor), currency: from.currency, balanceAfter: fromAfter,
        status: 'SETTLED', channel: 'BANK_CLIENT', counterparty: label, note: note || undefined,
      });
    }
    return { ok: true, reference, status: 'SETTLED' };
  }

  // External payment (saved payee or new IBAN): hold now, posts at cut-off
  const cutOff = nextCutOff(now);
  const settleAt = new Date(cutOff.getTime() + 60 * 60 * 1000);
  state.transactions.push({
    id: newId('tx'), accountId: from.id, clientId: from.clientId, postedAt,
    description: `Payment to ${label}${descRef}`, reference, direction: 'DEBIT',
    amount: fromMinor(amountMinor), currency: from.currency, balanceAfter: from.balance,
    status: 'PENDING', channel: 'PAYMENT',
    postAt: cutOff.toISOString(), settleAt: settleAt.toISOString(),
    counterparty: label, note: note || undefined,
  });
  return {
    ok: true,
    reference,
    status: 'PENDING',
    date: cutOff.toISOString(),
    message: `Funds on hold until ${cutOff.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} cut-off.`,
  };
}

function accountSummaryInDraft(state: BankDB, account: BankAccount): AccountSummary {
  const balanceMinor = toMinor(account.balance);
  const pendingDebits = state.transactions
    .filter((t) => t.accountId === account.id && t.status === 'PENDING' && t.direction === 'DEBIT')
    .reduce((sum, t) => sum + toMinor(t.amount), 0);
  const heldMinor = pendingDebits + pendingAuthHolds(state, account.id);
  const pendingMinor = state.transactions
    .filter((t) => t.accountId === account.id && t.status === 'PENDING')
    .reduce((sum, t) => sum + (t.direction === 'CREDIT' ? toMinor(t.amount) : -toMinor(t.amount)), 0);
  return {
    balance: fromMinor(balanceMinor),
    available: fromMinor(balanceMinor + toMinor(account.overdraftLimit) - heldMinor),
    held: fromMinor(heldMinor),
    pending: fromMinor(pendingMinor),
    overdraft: fromMinor(toMinor(account.overdraftLimit)),
  };
}

/** Sends or schedules a payment. Limits, cooling and step-up are enforced here. */
export function sendPayment(input: SendInput, stepUpPassword?: string, now = new Date()): SendResult {
  const current = getDB();
  const state: BankDB = {
    ...current,
    accounts: current.accounts.map((a) => ({ ...a })),
    transactions: [...current.transactions],
    scheduledPayments: [...current.scheduledPayments],
  };

  const today = localDateStr(now);
  const scheduleDate = input.scheduleDate && input.scheduleDate > today ? input.scheduleDate : null;

  if (scheduleDate) {
    // Validate the destination and limits at scheduling time, without moving money.
    const from = state.accounts.find((a) => a.id === input.fromAccountId && a.clientId === input.clientId);
    if (!from) return { ok: false, code: 'ACCOUNT_NOT_FOUND', message: 'Choose an account to pay from.' };
    if (from.status !== 'ACTIVE') return { ok: false, code: 'ACCOUNT_CLOSED', message: `${from.name} is closed.` };
    if (from.frozen) return { ok: false, code: 'ACCOUNT_FROZEN', message: `${from.name} is frozen. Unfreeze it to send money.` };
    const amount = (input.amount ?? '').trim();
    if (!isValidAmount(amount) || toMinor(amount) <= 0) {
      return { ok: false, code: 'BAD_AMOUNT', message: 'Enter an amount greater than zero, with up to two decimal places.' };
    }
    const amountMinor = toMinor(amount);
    if (input.kind === 'OWN') {
      const to = state.accounts.find((a) => a.id === input.toAccountId && a.clientId === input.clientId);
      if (!to) return { ok: false, code: 'DEST_NOT_FOUND', message: 'Choose the account to pay into.' };
      if (to.id === from.id) return { ok: false, code: 'SAME_ACCOUNT', message: 'Choose two different accounts.' };
      if (to.currency !== from.currency) return { ok: false, code: 'FX_REQUIRED', message: `Use currency conversion to move ${from.currency} into ${to.currency}.` };
    } else if (input.kind === 'PAYEE') {
      const when = new Date(`${scheduleDate}T00:00:00`);
      const check = validatePayeeForSend(state, input.clientId, input.payeeId, amountMinor, when);
      if (!check.ok) return check;
    } else if (input.kind === 'IBAN') {
      if (!(input.toName ?? '').trim()) return { ok: false, code: 'BAD_NAME', message: 'Enter the beneficiary name.' };
      if (!isValidIban(input.toIban ?? '')) return { ok: false, code: 'BAD_IBAN', message: 'Enter a valid IBAN.' };
      if (!isValidBic(input.toBic ?? '')) return { ok: false, code: 'BAD_BIC', message: 'Enter a valid BIC (8 or 11 characters).' };
    } else {
      if (!(input.toName ?? '').trim()) return { ok: false, code: 'BAD_NAME', message: 'Enter the beneficiary name.' };
      if (!/^\d{8,16}$/.test((input.toIban ?? '').replace(/\s+/g, ''))) {
        return { ok: false, code: 'BAD_ACCOUNT', message: 'Enter a valid Barclays Private Bank account number (8 to 16 digits).' };
      }
    }
    const limit = checkLimitsInDraft(state, input.clientId, from.currency, amountMinor, 'payments', now, { skipDaily: true });
    if (!limit.ok) return limit;
    const amountChf = (amountMinor / 100) * (CHF_PER_UNIT[from.currency] ?? 1);
    if (amountChf > STEP_UP_THRESHOLD_CHF) {
      if (!stepUpPassword) return { ok: false, code: 'STEP_UP_REQUIRED', message: 'Payments over CHF 5,000 need step-up confirmation. Re-enter your password.' };
      if (!verifyClientPassword(state, input.clientId, stepUpPassword)) {
        return { ok: false, code: 'STEP_UP_FAILED', message: 'That password is not correct. Please try again.' };
      }
    }
    const ref = `SCH-${randomToken(6)}`;
    const sp: ScheduledPayment = {
      id: newId('sch'),
      clientId: input.clientId,
      fromAccountId: from.id,
      kind: input.kind,
      toAccountId: input.toAccountId,
      payeeId: input.payeeId,
      toName: input.toName?.trim() || undefined,
      toIban: input.toIban?.trim() || undefined,
      toBic: input.toBic?.trim() || undefined,
      amount: fromMinor(amountMinor),
      currency: from.currency,
      reference: (input.reference ?? '').trim(),
      scheduleDate,
      createdAt: now.toISOString(),
      status: 'SCHEDULED',
    };
    state.scheduledPayments.push(sp);
    commit(state);
    return { ok: true, reference: ref, status: 'SCHEDULED', date: scheduleDate };
  }

  const result = executeDestinationInDraft(state, input, { now, stepUpPassword });
  if (result.ok) commit(state);
  return result;
}

export interface FxConvertInput {
  clientId: string;
  fromAccountId: string;
  toAccountId: string;
  amount: string;
  settlement: FxSettlement;
  lockedRate: string;
  lockedAt: string;
}

export type FxResult =
  | { ok: true; reference: string; convertedAmount: string; status: 'SETTLED' | 'PENDING'; valueDate: string; clientRate: string }
  | { ok: false; code: string; message: string };

/** Converts between two of the client's accounts at a locked rate. T+0 settles now, T+2 on value date. */
export function fxConvert(input: FxConvertInput, stepUpPassword?: string, now = new Date()): FxResult {
  const current = getDB();
  const state: BankDB = {
    ...current,
    accounts: current.accounts.map((a) => ({ ...a })),
    transactions: [...current.transactions],
  };
  const from = state.accounts.find((a) => a.id === input.fromAccountId && a.clientId === input.clientId);
  const to = state.accounts.find((a) => a.id === input.toAccountId && a.clientId === input.clientId);
  if (!from || !to) return { ok: false, code: 'ACCOUNT_NOT_FOUND', message: 'Choose two accounts to convert between.' };
  if (from.id === to.id) return { ok: false, code: 'SAME_ACCOUNT', message: 'Choose two different accounts.' };
  if (from.status !== 'ACTIVE' || to.status !== 'ACTIVE') return { ok: false, code: 'ACCOUNT_CLOSED', message: 'Conversions need two active accounts.' };
  if (from.frozen) return { ok: false, code: 'ACCOUNT_FROZEN', message: `${from.name} is frozen. Unfreeze it to convert.` };
  if (from.currency === to.currency) return { ok: false, code: 'SAME_CURRENCY', message: 'These accounts hold the same currency.' };
  const amount = (input.amount ?? '').trim();
  if (!isValidAmount(amount) || toMinor(amount) <= 0) {
    return { ok: false, code: 'BAD_AMOUNT', message: 'Enter an amount greater than zero, with up to two decimal places.' };
  }
  const quote = getFxQuote(from.currency, to.currency, amount, input.settlement, now);
  if (!quote) return { ok: false, code: 'BAD_QUOTE', message: 'Could not build a quote for this conversion.' };
  const lockedAtMs = new Date(input.lockedAt).getTime();
  const expired = !Number.isFinite(lockedAtMs) || now.getTime() - lockedAtMs > 30_000 || new Date(quote.lockedUntil).getTime() < now.getTime();
  if (expired) return { ok: false, code: 'QUOTE_EXPIRED', message: 'The quote has expired. Refresh the quote and try again.' };
  if (input.lockedRate !== quote.clientRate) {
    return { ok: false, code: 'QUOTE_EXPIRED', message: 'The rate changed. Refresh the quote and try again.' };
  }
  const amountMinor = toMinor(amount);
  const convertedMinor = toMinor(quote.convertedAmount);
  const limit = checkLimitsInDraft(state, input.clientId, from.currency, amountMinor, 'fx', now);
  if (!limit.ok) return limit;
  const amountChf = (amountMinor / 100) * (CHF_PER_UNIT[from.currency] ?? 1);
  if (amountChf > STEP_UP_THRESHOLD_CHF) {
    if (!stepUpPassword) return { ok: false, code: 'STEP_UP_REQUIRED', message: 'Conversions over CHF 5,000 need step-up confirmation. Re-enter your password.' };
    if (!verifyClientPassword(state, input.clientId, stepUpPassword)) {
      return { ok: false, code: 'STEP_UP_FAILED', message: 'That password is not correct. Please try again.' };
    }
  }
  const summary = accountSummaryInDraft(state, from);
  if (amountMinor > toMinor(summary.available)) {
    return { ok: false, code: 'INSUFFICIENT_FUNDS', message: 'Insufficient funds. The available balance is not enough for this conversion.' };
  }
  const reference = `FX-${randomToken(6)}`;
  const postedAt = now.toISOString();
  const valueDate = quote.settlementDate;

  if (input.settlement === 'T0') {
    const fromAfter = fromMinor(toMinor(from.balance) - amountMinor);
    const toAfter = fromMinor(toMinor(to.balance) + convertedMinor);
    from.balance = fromAfter;
    to.balance = toAfter;
    state.transactions.push({
      id: newId('tx'), accountId: from.id, clientId: from.clientId, postedAt,
      description: `Currency conversion to ${to.currency} – ${to.name}`, reference,
      direction: 'DEBIT', amount: fromMinor(amountMinor), currency: from.currency,
      balanceAfter: fromAfter, status: 'SETTLED', channel: 'FX', counterparty: to.name,
      note: `Rate ${quote.clientRate} · spread ${quote.spreadPct}%`,
    });
    state.transactions.push({
      id: newId('tx'), accountId: to.id, clientId: to.clientId, postedAt,
      description: `Currency conversion from ${from.currency} – ${from.name}`, reference,
      direction: 'CREDIT', amount: fromMinor(convertedMinor), currency: to.currency,
      balanceAfter: toAfter, status: 'SETTLED', channel: 'FX', counterparty: from.name,
      note: `Rate ${quote.clientRate} · spread ${quote.spreadPct}%`,
    });
    commit(state);
    return { ok: true, reference, convertedAmount: quote.convertedAmount, status: 'SETTLED', valueDate: postedAt, clientRate: quote.clientRate };
  }

  // T+2: both legs pending until the value date
  state.transactions.push({
    id: newId('tx'), accountId: from.id, clientId: from.clientId, postedAt,
    description: `Currency conversion to ${to.currency} – ${to.name} (T+2)`, reference,
    direction: 'DEBIT', amount: fromMinor(amountMinor), currency: from.currency,
    balanceAfter: from.balance, status: 'PENDING', channel: 'FX',
    postAt: valueDate, settleAt: valueDate, counterparty: to.name,
    note: `Rate ${quote.clientRate} · spread ${quote.spreadPct}%`,
  });
  state.transactions.push({
    id: newId('tx'), accountId: to.id, clientId: to.clientId, postedAt,
    description: `Currency conversion from ${from.currency} – ${from.name} (T+2)`, reference,
    direction: 'CREDIT', amount: fromMinor(convertedMinor), currency: to.currency,
    balanceAfter: to.balance, status: 'PENDING', channel: 'FX',
    postAt: valueDate, settleAt: valueDate, counterparty: from.name,
    note: `Rate ${quote.clientRate} · spread ${quote.spreadPct}%`,
  });
  commit(state);
  return { ok: true, reference, convertedAmount: quote.convertedAmount, status: 'PENDING', valueDate, clientRate: quote.clientRate };
}

/* ---------- payees ---------- */

export function payeesForClient(clientId: string): Payee[] {
  return getDB().payees.filter((p) => p.clientId === clientId).sort((a, b) => a.name.localeCompare(b.name));
}

export function standingOrderUsesPayee(payeeId: string): boolean {
  return getDB().standingOrders.some((s) => s.payeeId === payeeId && s.active);
}

export function addPayee(
  clientId: string,
  input: { name: string; iban: string; bic: string; bank: string; limit: string },
  now = new Date(),
): { ok: true; id: string } | { ok: false; message: string } {
  const current = getDB();
  const name = input.name.trim();
  const iban = input.iban.trim().toUpperCase();
  const bic = input.bic.trim().toUpperCase();
  const bank = input.bank.trim();
  const limit = input.limit.trim();
  if (!name) return { ok: false, message: 'Enter the payee name.' };
  if (!isValidIban(iban)) return { ok: false, message: 'Enter a valid IBAN.' };
  if (!isValidBic(bic)) return { ok: false, message: 'Enter a valid BIC (8 or 11 characters).' };
  if (!bank) return { ok: false, message: 'Enter the bank name.' };
  if (!isValidAmount(limit) || toMinor(limit) <= 0) {
    return { ok: false, message: 'Enter a per-payment limit greater than zero.' };
  }
  if (current.payees.some((p) => p.clientId === clientId && p.iban.replace(/\s+/g, '') === iban.replace(/\s+/g, ''))) {
    return { ok: false, message: 'A payee with this IBAN already exists.' };
  }
  const payee: Payee = {
    id: newId('payee'),
    clientId,
    name,
    iban,
    bic,
    bank,
    limit: fromMinor(toMinor(limit)),
    createdAt: now.toISOString(),
    coolingUntil: new Date(now.getTime() + PAYEE_COOLING_MS).toISOString(),
  };
  commit({ ...current, payees: [...current.payees, payee] });
  return { ok: true, id: payee.id };
}

export function deletePayee(payeeId: string): { ok: true } | { ok: false; message: string } {
  const current = getDB();
  const payee = current.payees.find((p) => p.id === payeeId);
  if (!payee) return { ok: false, message: 'Payee not found.' };
  const order = current.standingOrders.find((s) => s.payeeId === payeeId && s.active);
  if (order) {
    return { ok: false, message: `${payee.name} is used by the standing order “${order.reference || 'Standing order'}”. Cancel that order first.` };
  }
  const scheduled = current.scheduledPayments.find((s) => s.payeeId === payeeId && s.status === 'SCHEDULED');
  if (scheduled) {
    return { ok: false, message: `${payee.name} is used by the scheduled payment “${scheduled.reference || 'Scheduled payment'}”. Cancel that payment first.` };
  }
  commit({ ...current, payees: current.payees.filter((p) => p.id !== payeeId) });
  return { ok: true };
}

/* ---------- cards ---------- */

export function cardsForClient(clientId: string): DebitCard[] {
  return getDB().cards.filter((c) => c.clientId === clientId);
}

export function cardAuthorisationsForCard(cardId: string): CardAuthorisation[] {
  return getDB()
    .cardAuths.filter((a) => a.cardId === cardId)
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
}

export function setCardFrozen(cardId: string, frozen: boolean): void {
  const current = getDB();
  commit({ ...current, cards: current.cards.map((c) => (c.id === cardId ? { ...c, frozen } : c)) });
}

export function setCardLimit(cardId: string, limitInput: string): { ok: true } | { ok: false; message: string } {
  const current = getDB();
  const card = current.cards.find((c) => c.id === cardId);
  if (!card) return { ok: false, message: 'Card not found.' };
  const limit = limitInput.trim();
  if (!isValidAmount(limit) || toMinor(limit) <= 0) {
    return { ok: false, message: 'Enter a monthly limit greater than zero.' };
  }
  commit({
    ...current,
    cards: current.cards.map((c) => (c.id === cardId ? { ...c, monthlyLimit: fromMinor(toMinor(limit)) } : c)),
  });
  return { ok: true };
}

export function replaceCard(cardId: string): { ok: true; last4: string } | { ok: false; message: string } {
  const current = getDB();
  const card = current.cards.find((c) => c.id === cardId);
  if (!card) return { ok: false, message: 'Card not found.' };
  const last4 = String(1000 + Math.floor(Math.random() * 8999));
  const expiryYear = new Date().getFullYear() + 4;
  const mm = pad2(new Date().getMonth() + 1);
  const now = new Date().toISOString();
  const updated: DebitCard = {
    ...card,
    last4,
    expiry: `${mm}/${String(expiryYear).slice(2)}`,
    frozen: false,
    issuedAt: now,
    replacedAt: now,
  };
  // pending authorisations on the old card are released; posted history stays
  const cardAuths = current.cardAuths.filter((a) => !(a.cardId === cardId && a.status === 'PENDING'));
  commit({
    ...current,
    cards: current.cards.map((c) => (c.id === cardId ? updated : c)),
    cardAuths,
  });
  return { ok: true, last4 };
}

/** Card spend this month: posted card debits in this calendar month plus pending authorisations. */
export function cardSpendThisMonth(card: DebitCard, now = new Date()): string {
  const state = getDB();
  const month = now.getMonth();
  const year = now.getFullYear();
  let minor = 0;
  for (const tx of state.transactions) {
    if (tx.channel !== 'CARD' || tx.accountId !== card.accountId) continue;
    if (tx.cardId && tx.cardId !== card.id) continue;
    const d = new Date(tx.postedAt);
    if (d.getMonth() !== month || d.getFullYear() !== year) continue;
    if (tx.direction === 'DEBIT' && tx.status !== 'PENDING') minor += toMinor(tx.amount);
  }
  for (const auth of state.cardAuths) {
    if (auth.cardId === card.id && auth.status === 'PENDING') minor += toMinor(auth.amount);
  }
  return fromMinor(minor);
}

/* ---------- disputes ---------- */

export function disputesForClient(clientId: string): DisputeCase[] {
  return getDB().disputes.filter((d) => d.clientId === clientId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function disputeTransaction(
  txId: string,
  reasonInput: string,
  now = new Date(),
): { ok: true; reference: string } | { ok: false; message: string } {
  const current = getDB();
  const reason = reasonInput.trim();
  if (!reason) return { ok: false, message: 'Tell us why you are disputing this payment.' };
  const tx = current.transactions.find((t) => t.id === txId);
  if (!tx) return { ok: false, message: 'Transaction not found.' };
  if (tx.channel !== 'CARD' || tx.direction !== 'DEBIT') {
    return { ok: false, message: 'Only card payments can be disputed.' };
  }
  if (tx.status === 'PENDING') return { ok: false, message: 'Wait until the card payment has posted to dispute it.' };
  if (tx.disputeId || current.disputes.some((d) => d.transactionId === txId)) {
    return { ok: false, message: 'A dispute is already open for this payment.' };
  }
  const account = current.accounts.find((a) => a.id === tx.accountId);
  if (!account) return { ok: false, message: 'Account not found.' };

  const reference = `DSP-${randomToken(6)}`;
  const caseId = newId('case');
  const creditMinor = toMinor(tx.amount);
  const newBalance = fromMinor(toMinor(account.balance) + creditMinor);
  const creditTx: BankTransaction = {
    id: newId('tx'),
    accountId: account.id,
    clientId: account.clientId,
    postedAt: now.toISOString(),
    description: `Provisional credit – ${tx.description}`,
    reference,
    direction: 'CREDIT',
    amount: fromMinor(creditMinor),
    currency: account.currency,
    balanceAfter: newBalance,
    status: 'SETTLED',
    channel: 'DISPUTE',
    counterparty: tx.counterparty,
    disputeId: caseId,
    note: reason,
  };
  const credit: DisputeCase = {
    id: caseId,
    reference,
    clientId: account.clientId,
    accountId: account.id,
    transactionId: tx.id,
    merchant: tx.counterparty ?? tx.description,
    amount: fromMinor(creditMinor),
    currency: account.currency,
    reason,
    status: 'OPEN',
    createdAt: now.toISOString(),
    provisionalCreditId: creditTx.id,
  };
  const accounts = current.accounts.map((a) => (a.id === account.id ? { ...a, balance: newBalance } : a));
  const transactions = current.transactions.map((t) => (t.id === tx.id ? { ...t, disputeId: caseId } : t));
  commit({
    ...current,
    accounts,
    transactions: [...transactions, creditTx],
    disputes: [...current.disputes, credit],
  });
  return { ok: true, reference };
}

export function resolveDispute(disputeId: string): { ok: true } | { ok: false; message: string } {
  const current = getDB();
  const c = current.disputes.find((d) => d.id === disputeId);
  if (!c) return { ok: false, message: 'Dispute not found.' };
  commit({
    ...current,
    disputes: current.disputes.map((d) => (d.id === disputeId ? { ...d, status: 'RESOLVED' } : d)),
  });
  return { ok: true };
}

/* ---------- recall / reverse ---------- */

export function canRecallTransaction(tx: BankTransaction, now = new Date()): boolean {
  if (tx.status === 'PENDING') return false;
  if (tx.reversedBy) return false;
  if (!['PAYMENT', 'INTERNAL', 'BANK_CLIENT', 'SCHEDULED', 'STANDING_ORDER'].includes(tx.channel)) return false;
  return localDateStr(new Date(tx.postedAt)) === localDateStr(now);
}

export function reverseTransaction(
  txId: string,
  reasonInput: string,
  opts?: { admin?: boolean },
  now = new Date(),
): { ok: true; reference: string } | { ok: false; message: string } {
  const current = getDB();
  const reason = reasonInput.trim();
  if (!reason) return { ok: false, message: 'Enter a reason for the reversal.' };
  const tx = current.transactions.find((t) => t.id === txId);
  if (!tx) return { ok: false, message: 'Transaction not found.' };
  if (tx.status === 'PENDING') return { ok: false, message: 'Pending payments cannot be recalled until they post.' };
  if (tx.reversedBy) return { ok: false, message: 'This payment has already been reversed.' };
  if (['REVERSAL', 'DISPUTE'].includes(tx.channel)) return { ok: false, message: 'This entry cannot be reversed.' };
  if (!opts?.admin && !canRecallTransaction(tx, now)) {
    return { ok: false, message: 'Only payments made today can be recalled online. Contact your banker for older payments.' };
  }
  // An internal transfer is reversed on both legs so the pair stays in balance.
  const entries: BankTransaction[] = [tx];
  if (tx.channel === 'INTERNAL') {
    const sibling = current.transactions.find(
      (t) => t.id !== tx.id && t.channel === 'INTERNAL' && t.reference === tx.reference && !t.reversedBy && t.status !== 'PENDING',
    );
    if (sibling) entries.push(sibling);
  }
  const accounts = current.accounts.map((a) => ({ ...a }));
  const reference = `REV-${randomToken(6)}`;
  const reversals: BankTransaction[] = [];
  const reversedIds = new Map<string, string>();
  for (const entry of entries) {
    const account = accounts.find((a) => a.id === entry.accountId);
    if (!account) return { ok: false, message: 'Account not found.' };
    const minor = toMinor(entry.amount);
    const delta = entry.direction === 'DEBIT' ? minor : -minor;
    if (delta < 0 && toMinor(account.balance) + toMinor(account.overdraftLimit) < minor) {
      return { ok: false, message: 'The account does not have enough balance to reverse this credit.' };
    }
    const newBalance = fromMinor(toMinor(account.balance) + delta);
    account.balance = newBalance;
    const reversal: BankTransaction = {
      id: newId('tx'),
      accountId: account.id,
      clientId: account.clientId,
      postedAt: now.toISOString(),
      description: `Reversal – ${entry.description}`,
      reference,
      direction: entry.direction === 'DEBIT' ? 'CREDIT' : 'DEBIT',
      amount: fromMinor(minor),
      currency: account.currency,
      balanceAfter: newBalance,
      status: 'SETTLED',
      channel: 'REVERSAL',
      reverses: entry.id,
      counterparty: entry.counterparty,
      note: reason,
    };
    reversals.push(reversal);
    reversedIds.set(entry.id, reversal.id);
  }
  const transactions = current.transactions.map((t) => {
    const revId = reversedIds.get(t.id);
    return revId ? { ...t, reversedBy: revId } : t;
  });
  commit({ ...current, accounts, transactions: [...transactions, ...reversals] });
  return { ok: true, reference };
}

/* ---------- scheduled payments & standing orders ---------- */

export function scheduledPaymentsForClient(clientId: string): ScheduledPayment[] {
  return getDB()
    .scheduledPayments.filter((s) => s.clientId === clientId)
    .sort((a, b) => a.scheduleDate.localeCompare(b.scheduleDate));
}

export function standingOrdersForClient(clientId: string): StandingOrder[] {
  return getDB().standingOrders.filter((s) => s.clientId === clientId);
}

export function cancelScheduledPayment(id: string): { ok: true } | { ok: false; message: string } {
  const current = getDB();
  const sp = current.scheduledPayments.find((s) => s.id === id);
  if (!sp) return { ok: false, message: 'Scheduled payment not found.' };
  if (sp.status !== 'SCHEDULED') return { ok: false, message: 'This payment is no longer scheduled.' };
  commit({
    ...current,
    scheduledPayments: current.scheduledPayments.map((s) => (s.id === id ? { ...s, status: 'CANCELLED' as const } : s)),
  });
  return { ok: true };
}

export function skipStandingOrderNext(id: string): { ok: true; nextRun: string } | { ok: false; message: string } {
  const current = getDB();
  const so = current.standingOrders.find((s) => s.id === id);
  if (!so) return { ok: false, message: 'Standing order not found.' };
  if (!so.active) return { ok: false, message: 'This standing order is no longer active.' };
  const nextRun = advanceDate(so.nextRun, so.frequency);
  commit({
    ...current,
    standingOrders: current.standingOrders.map((s) =>
      s.id === id
        ? { ...s, nextRun, active: s.endDate ? nextRun <= s.endDate : true }
        : s,
    ),
  });
  return { ok: true, nextRun };
}

export function cancelStandingOrder(id: string): { ok: true } | { ok: false; message: string } {
  const current = getDB();
  const so = current.standingOrders.find((s) => s.id === id);
  if (!so) return { ok: false, message: 'Standing order not found.' };
  commit({
    ...current,
    standingOrders: current.standingOrders.map((s) => (s.id === id ? { ...s, active: false } : s)),
  });
  return { ok: true };
}

export interface StandingOrderInput {
  clientId: string;
  fromAccountId: string;
  kind: DestinationKind;
  toAccountId?: string;
  payeeId?: string;
  toName?: string;
  toIban?: string;
  toBic?: string;
  amount: string;
  frequency: StandingFrequency;
  startDate: string;
  endDate?: string | null;
  reference: string;
}

export function createStandingOrder(
  input: StandingOrderInput,
  now = new Date(),
): { ok: true; id: string } | { ok: false; message: string } {
  const current = getDB();
  const from = current.accounts.find((a) => a.id === input.fromAccountId && a.clientId === input.clientId);
  if (!from) return { ok: false, message: 'Choose an account to pay from.' };
  if (from.status !== 'ACTIVE') return { ok: false, message: `${from.name} is closed.` };
  if (from.frozen) return { ok: false, message: `${from.name} is frozen. Unfreeze it to send money.` };
  const amount = input.amount.trim();
  if (!isValidAmount(amount) || toMinor(amount) <= 0) {
    return { ok: false, message: 'Enter an amount greater than zero, with up to two decimal places.' };
  }
  const startDate = input.startDate || localDateStr(now);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) return { ok: false, message: 'Choose the first payment date.' };
  if (startDate < localDateStr(now)) return { ok: false, message: 'The first payment date cannot be in the past.' };
  if (input.endDate && input.endDate < startDate) {
    return { ok: false, message: 'The end date cannot be before the first payment.' };
  }
  const label = (input.reference ?? '').trim();
  if (!label) return { ok: false, message: 'Give the standing order a reference, such as “Monthly savings”.' };

  if (input.kind === 'OWN') {
    const to = current.accounts.find((a) => a.id === input.toAccountId && a.clientId === input.clientId);
    if (!to) return { ok: false, message: 'Choose the account to pay into.' };
    if (to.id === from.id) return { ok: false, message: 'Choose two different accounts.' };
    if (to.currency !== from.currency) return { ok: false, message: 'Standing orders need two accounts in the same currency.' };
  } else if (input.kind === 'PAYEE') {
    const check = validatePayeeForSend(current, input.clientId, input.payeeId, toMinor(amount), new Date(`${startDate}T23:59:00`));
    if (!check.ok) return { ok: false, message: check.message };
  } else if (input.kind === 'IBAN') {
    if (!(input.toName ?? '').trim()) return { ok: false, message: 'Enter the beneficiary name.' };
    if (!isValidIban(input.toIban ?? '')) return { ok: false, message: 'Enter a valid IBAN.' };
    if (!isValidBic(input.toBic ?? '')) return { ok: false, message: 'Enter a valid BIC (8 or 11 characters).' };
  } else {
    if (!(input.toName ?? '').trim()) return { ok: false, message: 'Enter the beneficiary name.' };
    if (!/^\d{8,16}$/.test((input.toIban ?? '').replace(/\s+/g, ''))) {
      return { ok: false, message: 'Enter a valid Barclays Private Bank account number (8 to 16 digits).' };
    }
  }
  const limit = checkLimitsInDraft(current, input.clientId, from.currency, toMinor(amount), 'payments', now, { skipDaily: true });
  if (!limit.ok) return { ok: false, message: limit.message };

  const order: StandingOrder = {
    id: newId('so'),
    clientId: input.clientId,
    fromAccountId: from.id,
    kind: input.kind,
    toAccountId: input.toAccountId,
    payeeId: input.payeeId,
    toName: input.toName?.trim() || undefined,
    toIban: input.toIban?.trim() || undefined,
    toBic: input.toBic?.trim() || undefined,
    amount: fromMinor(toMinor(amount)),
    currency: from.currency,
    frequency: input.frequency,
    nextRun: startDate,
    endDate: input.endDate || undefined,
    reference: label,
    active: true,
    createdAt: now.toISOString(),
  };
  commit({ ...current, standingOrders: [...current.standingOrders, order] });
  return { ok: true, id: order.id };
}

export interface UpcomingItem {
  key: string;
  type: 'Scheduled' | 'Standing order';
  id: string;
  date: string;
  name: string;
  reference: string;
  amount: string;
  currency: string;
  fromAccountId: string;
  fromAccountName: string;
  frequency?: StandingFrequency;
}

export function upcomingPayments(clientId: string): UpcomingItem[] {
  const state = getDB();
  const accounts = new Map(state.accounts.map((a) => [a.id, a]));
  const payees = new Map(state.payees.map((p) => [p.id, p]));
  const items: UpcomingItem[] = [];

  function destName(kind: DestinationKind, toAccountId?: string, payeeId?: string, toName?: string): string {
    if (kind === 'OWN') return accounts.get(toAccountId ?? '')?.name ?? 'Own account';
    if (kind === 'PAYEE') return payees.get(payeeId ?? '')?.name ?? 'Saved payee';
    if (kind === 'IBAN') return toName || 'External payee';
    return toName || 'Barclays client';
  }

  for (const sp of state.scheduledPayments) {
    if (sp.clientId !== clientId || sp.status !== 'SCHEDULED') continue;
    items.push({
      key: `sch-${sp.id}`,
      type: 'Scheduled',
      id: sp.id,
      date: sp.scheduleDate,
      name: destName(sp.kind, sp.toAccountId, sp.payeeId, sp.toName),
      reference: sp.reference,
      amount: sp.amount,
      currency: sp.currency,
      fromAccountId: sp.fromAccountId,
      fromAccountName: accounts.get(sp.fromAccountId)?.name ?? '—',
    });
  }
  for (const so of state.standingOrders) {
    if (so.clientId !== clientId || !so.active) continue;
    items.push({
      key: `so-${so.id}`,
      type: 'Standing order',
      id: so.id,
      date: so.nextRun,
      name: destName(so.kind, so.toAccountId, so.payeeId, so.toName),
      reference: so.reference,
      amount: so.amount,
      currency: so.currency,
      fromAccountId: so.fromAccountId,
      fromAccountName: accounts.get(so.fromAccountId)?.name ?? '—',
      frequency: so.frequency,
    });
  }
  return items.sort((a, b) => a.date.localeCompare(b.date));
}

/* ---------- due processing (scheduled, standing, cut-off, settlement) ---------- */

/** Advances anything due: scheduled payments, standing orders, pending postings and settlement. */
export function processDue(now = new Date()): boolean {
  const current = getDB();
  const state: BankDB = {
    ...current,
    accounts: current.accounts.map((a) => ({ ...a })),
    transactions: current.transactions.map((t) => ({ ...t })),
    scheduledPayments: current.scheduledPayments.map((s) => ({ ...s })),
    standingOrders: current.standingOrders.map((s) => ({ ...s })),
  };
  let changed = false;
  const today = localDateStr(now);

  for (const sp of state.scheduledPayments) {
    if (sp.status !== 'SCHEDULED' || sp.scheduleDate > today) continue;
    const res = executeDestinationInDraft(state, {
      clientId: sp.clientId,
      kind: sp.kind,
      fromAccountId: sp.fromAccountId,
      toAccountId: sp.toAccountId,
      payeeId: sp.payeeId,
      toName: sp.toName,
      toIban: sp.toIban,
      toBic: sp.toBic,
      amount: sp.amount,
      reference: sp.reference,
    }, { now, bypassStepUp: true, ignoreCooling: true });
    if (res.ok) {
      sp.status = 'DONE';
      sp.executedRef = res.reference;
      changed = true;
    }
  }

  for (const so of state.standingOrders) {
    if (!so.active || so.nextRun > today) continue;
    executeDestinationInDraft(state, {
      clientId: so.clientId,
      kind: so.kind,
      fromAccountId: so.fromAccountId,
      toAccountId: so.toAccountId,
      payeeId: so.payeeId,
      toName: so.toName,
      toIban: so.toIban,
      toBic: so.toBic,
      amount: so.amount,
      reference: so.reference,
    }, { now, bypassStepUp: true, ignoreCooling: true, skipLimits: true });
    const nextRun = advanceDate(so.nextRun, so.frequency);
    so.nextRun = nextRun;
    if (so.endDate && nextRun > so.endDate) so.active = false;
    changed = true;
  }

  // Pending entries post at cut-off/value date; posted entries settle after their settle time.
  for (let pass = 0; pass < 3; pass += 1) {
    let passChanged = false;
    for (const tx of state.transactions) {
      if (tx.status === 'PENDING' && tx.postAt && new Date(tx.postAt).getTime() <= now.getTime()) {
        const account = state.accounts.find((a) => a.id === tx.accountId);
        if (!account) continue;
        const delta = tx.direction === 'CREDIT' ? toMinor(tx.amount) : -toMinor(tx.amount);
        const newBal = fromMinor(toMinor(account.balance) + delta);
        account.balance = newBal;
        tx.balanceAfter = newBal;
        if (tx.settleAt && new Date(tx.settleAt).getTime() <= now.getTime()) {
          tx.status = 'SETTLED';
        } else {
          tx.status = 'POSTED';
          if (!tx.settleAt) tx.settleAt = new Date(now.getTime() + 3600_000).toISOString();
        }
        passChanged = true;
        changed = true;
      } else if (tx.status === 'POSTED' && tx.settleAt && new Date(tx.settleAt).getTime() <= now.getTime()) {
        tx.status = 'SETTLED';
        passChanged = true;
        changed = true;
      }
    }
    if (!passChanged) break;
  }

  if (changed) commit(state);
  return changed;
}

/** Administration: post a pending entry immediately. */
export function adminPostPending(txId: string, now = new Date()): { ok: true } | { ok: false; message: string } {
  const current = getDB();
  const tx = current.transactions.find((t) => t.id === txId);
  if (!tx) return { ok: false, message: 'Transaction not found.' };
  if (tx.status !== 'PENDING') return { ok: false, message: 'This entry is not pending.' };
  const account = current.accounts.find((a) => a.id === tx.accountId);
  if (!account) return { ok: false, message: 'Account not found.' };
  const delta = tx.direction === 'CREDIT' ? toMinor(tx.amount) : -toMinor(tx.amount);
  const newBal = fromMinor(toMinor(account.balance) + delta);
  const settled = tx.settleAt ? new Date(tx.settleAt).getTime() <= now.getTime() : false;
  commit({
    ...current,
    accounts: current.accounts.map((a) => (a.id === account.id ? { ...a, balance: newBal } : a)),
    transactions: current.transactions.map((t) =>
      t.id === txId
        ? {
            ...t,
            balanceAfter: newBal,
            status: settled ? ('SETTLED' as const) : ('POSTED' as const),
            settleAt: t.settleAt ?? new Date(now.getTime() + 3600_000).toISOString(),
          }
        : t,
    ),
  });
  return { ok: true };
}

/* ---------- profile & security ---------- */

export function updateOwnProfile(
  clientId: string,
  patch: Partial<Pick<ClientRecord, 'title' | 'firstName' | 'lastName' | 'phone' | 'addressLine1' | 'addressLine2' | 'city' | 'postalCode' | 'country' | 'language'>>,
): { ok: true } | { ok: false; message: string } {
  const current = getDB();
  const client = current.clients.find((c) => c.id === clientId);
  if (!client) return { ok: false, message: 'Client record not found.' };
  if (patch.firstName !== undefined && !patch.firstName.trim()) return { ok: false, message: 'First name is required.' };
  if (patch.lastName !== undefined && !patch.lastName.trim()) return { ok: false, message: 'Last name is required.' };
  if (patch.language !== undefined && !(LANGUAGES as readonly string[]).includes(patch.language)) {
    return { ok: false, message: 'Choose a supported language.' };
  }
  const updated: ClientRecord = { ...client, ...patch };
  const users = current.users.map((u) => (u.clientId === clientId ? { ...u, name: clientName(updated) } : u));
  commit({
    ...current,
    clients: current.clients.map((c) => (c.id === clientId ? updated : c)),
    users,
  });
  return { ok: true };
}

export function changePassword(
  userId: string,
  currentInput: string,
  nextInput: string,
): { ok: true } | { ok: false; message: string } {
  const current = getDB();
  const user = current.users.find((u) => u.id === userId);
  if (!user) return { ok: false, message: 'User not found.' };
  if (user.password !== currentInput) return { ok: false, message: 'Your current password is not correct.' };
  if (nextInput.length < 8 || !/[A-Za-z]/.test(nextInput) || !/\d/.test(nextInput)) {
    return { ok: false, message: 'Use a new password of at least 8 characters with a letter and a digit.' };
  }
  if (nextInput === currentInput) return { ok: false, message: 'Choose a password different from your current one.' };
  commit({
    ...current,
    users: current.users.map((u) => (u.id === userId ? { ...u, password: nextInput } : u)),
  });
  return { ok: true };
}

export function sessionsForUser(userId: string): UserSession[] {
  return getDB()
    .sessions.filter((s) => s.userId === userId)
    .sort((a, b) => Number(b.current) - Number(a.current) || b.lastActive.localeCompare(a.lastActive));
}

/** Called after a successful sign-in: keeps a single "this device" session row up to date. */
export function ensureSession(userId: string, now = new Date()): void {
  const current = getDB();
  const existing = current.sessions.find((s) => s.userId === userId && s.device.startsWith('This device'));
  const sessions = existing
    ? current.sessions.map((s) =>
        s.userId === userId
          ? { ...s, current: s.id === existing.id, lastActive: s.id === existing.id ? now.toISOString() : s.lastActive }
          : s,
      )
    : [
        ...current.sessions.map((s) => (s.userId === userId ? { ...s, current: false } : s)),
        {
          id: newId('ses'),
          userId,
          device: 'This device · Web browser',
          location: 'Zürich, Switzerland',
          ip: '84.226.•••.•••',
          lastActive: now.toISOString(),
          current: true,
        },
      ];
  commit({ ...current, sessions });
}

export function signOutEverywhere(userId: string): void {
  const current = getDB();
  commit({ ...current, sessions: current.sessions.filter((s) => s.userId !== userId) });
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
      language: input.language || 'English',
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
    commit({
      ...current,
      clients: [...current.clients, client],
      users: [...current.users, user],
      limits: { ...current.limits, [newClientId]: defaultLimits() },
    });
    return { ok: true, id: newClientId };
  }

  const existing = current.clients.find((c) => c.id === id);
  if (!existing) return { ok: false, message: 'That client record no longer exists.' };

  const updated: ClientRecord = {
    ...existing,
    ...input,
    language: input.language || existing.language || 'English',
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
    (u) => u.id !== user.id && normaliseAccountNumber(u.loginId) === normaliseAccountNumber(loginId),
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
  const userIds = new Set(current.users.filter((u) => u.clientId === id).map((u) => u.id));
  const limits = { ...current.limits };
  delete limits[id];
  commit({
    ...current,
    clients: current.clients.filter((c) => c.id !== id),
    accounts: current.accounts.filter((a) => a.clientId !== id),
    transactions: current.transactions.filter((t) => !accountIds.has(t.accountId)),
    users: current.users.filter((u) => u.clientId !== id),
    payees: current.payees.filter((p) => p.clientId !== id),
    cards: current.cards.filter((c) => c.clientId !== id),
    cardAuths: current.cardAuths.filter((a) => a.clientId !== id),
    scheduledPayments: current.scheduledPayments.filter((s) => s.clientId !== id),
    standingOrders: current.standingOrders.filter((s) => s.clientId !== id),
    disputes: current.disputes.filter((d) => d.clientId !== id),
    sessions: current.sessions.filter((s) => !userIds.has(s.userId)),
    limits,
  });
}

/* ---------- account CRUD & payments admin ---------- */

export function addAccountForClient(
  clientId: string,
  input: AccountInput,
): { ok: true; id: string } | { ok: false; message: string } {
  const current = getDB();
  const client = current.clients.find((c) => c.id === clientId);
  if (!client) return { ok: false, message: 'Client record not found.' };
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
    frozen: false,
  };
  const card = newCardForAccount(account, `${client.firstName} ${client.lastName}`);
  const transactions = [...current.transactions];
  if (toMinor(account.balance) !== 0) {
    transactions.push({
      id: newId('tx'), accountId: account.id, clientId, postedAt: new Date().toISOString(),
      description: 'Opening balance', reference: `OPN-${randomToken(5)}`,
      direction: toMinor(account.balance) > 0 ? 'CREDIT' : 'DEBIT',
      amount: fromMinor(Math.abs(toMinor(account.balance))), currency: account.currency,
      balanceAfter: account.balance, status: 'SETTLED', channel: 'ADJUSTMENT',
    });
  }
  commit({
    ...current,
    accounts: [...current.accounts, account],
    cards: [...current.cards, card],
    transactions,
  });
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
    transactions.push({
      id: newId('tx'), accountId: updated.id, clientId: updated.clientId,
      postedAt: new Date().toISOString(),
      description: 'Balance adjustment – administration',
      reference: `ADJ-${randomToken(5)}`,
      direction: delta >= 0 ? 'CREDIT' : 'DEBIT',
      amount: fromMinor(Math.abs(delta)), currency: updated.currency,
      balanceAfter: updated.balance, status: 'SETTLED', channel: 'ADJUSTMENT',
    });
  }
  commit({ ...current, accounts, transactions });
  return { ok: true };
}

export function deleteAccount(accountId: string): void {
  const current = getDB();
  const cardIds = new Set(current.cards.filter((c) => c.accountId === accountId).map((c) => c.id));
  commit({
    ...current,
    accounts: current.accounts.filter((a) => a.id !== accountId),
    transactions: current.transactions.filter((t) => t.accountId !== accountId),
    cards: current.cards.filter((c) => c.accountId !== accountId),
    cardAuths: current.cardAuths.filter((a) => !cardIds.has(a.cardId) && a.accountId !== accountId),
    scheduledPayments: current.scheduledPayments.map((s) =>
      s.fromAccountId === accountId || s.toAccountId === accountId ? { ...s, status: 'CANCELLED' as const } : s,
    ),
    standingOrders: current.standingOrders.map((s) =>
      s.fromAccountId === accountId || s.toAccountId === accountId ? { ...s, active: false } : s,
    ),
  });
}

export function setAccountFrozen(accountId: string, frozen: boolean): { ok: true } | { ok: false; message: string } {
  const current = getDB();
  const account = current.accounts.find((a) => a.id === accountId);
  if (!account) return { ok: false, message: 'Account not found.' };
  commit({
    ...current,
    accounts: current.accounts.map((a) => (a.id === accountId ? { ...a, frozen } : a)),
  });
  return { ok: true };
}

/* ---------- statements data ---------- */

export interface StatementMonth {
  key: string;
  label: string;
  year: number;
  month: number;
  opening: string;
  closing: string;
  count: number;
}

/** Months that have posted entries on an account, newest first, with opening/closing balances. */
export function statementMonths(accountId: string): StatementMonth[] {
  const posted = postedTransactionsForAccount(accountId).slice().sort((a, b) => a.postedAt.localeCompare(b.postedAt));
  if (posted.length === 0) return [];
  const byMonth = new Map<string, BankTransaction[]>();
  for (const tx of posted) {
    const d = new Date(tx.postedAt);
    const key = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
    const list = byMonth.get(key) ?? [];
    list.push(tx);
    byMonth.set(key, list);
  }
  const keys = [...byMonth.keys()].sort().reverse();
  const out: StatementMonth[] = [];
  for (const key of keys) {
    const list = byMonth.get(key)!;
    const [year, month] = key.split('-').map(Number);
    const first = list[0];
    const firstDelta = first.direction === 'CREDIT' ? toMinor(first.amount) : -toMinor(first.amount);
    const opening = fromMinor(toMinor(first.balanceAfter) - firstDelta);
    const closing = list[list.length - 1].balanceAfter;
    const label = new Date(year, month - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    out.push({ key, label, year, month, opening, closing, count: list.length });
  }
  return out;
}

/** Posted entries of one account within a month key (YYYY-MM), oldest first. */
export function statementEntries(accountId: string, monthKey: string): BankTransaction[] {
  return postedTransactionsForAccount(accountId)
    .filter((tx) => {
      const d = new Date(tx.postedAt);
      return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}` === monthKey;
    })
    .sort((a, b) => a.postedAt.localeCompare(b.postedAt));
}
