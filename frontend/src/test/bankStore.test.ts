import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Tests for the frontend-only bank store and session handling.
 * Each test gets a fresh module instance, so the store re-seeds from scratch.
 */

type Store = typeof import('../lib/bankStore');
type Auth = typeof import('../lib/auth');

let store: Store;
let auth: Auth;

beforeEach(async () => {
  localStorage.clear();
  vi.resetModules();
  store = await import('../lib/bankStore');
  auth = await import('../lib/auth');
});

describe('seed data', () => {
  it('starts with David S. Cook, three accounts and history that reconciles to balances', () => {
    const accounts = store.accountsForClient(store.DAVID_CLIENT_ID);
    expect(accounts).toHaveLength(3);
    expect(accounts.map((a) => a.name)).toEqual([
      'Private Current Account',
      'Savings Account',
      'Investment Portfolio',
    ]);

    for (const account of accounts) {
      const txs = store.transactionsForAccount(account.id);
      expect(txs.length).toBeGreaterThan(0);
      // newest first, and the newest balance equals the account balance
      expect(txs[0].balanceAfter).toBe(account.balance);
      expect(new Date(txs[0].postedAt).getTime()).toBeGreaterThanOrEqual(
        new Date(txs[txs.length - 1].postedAt).getTime(),
      );
    }
  });

  it('includes the demo client and administrator logins', () => {
    expect(auth.login(store.DEMO_CLIENT_LOGIN.loginId, store.DEMO_CLIENT_LOGIN.password)?.role).toBe('CLIENT');
    auth.logout();
    expect(auth.login(store.DEMO_ADMIN_LOGIN.loginId, store.DEMO_ADMIN_LOGIN.password)?.role).toBe('ADMIN');
  });
});

describe('transfers', () => {
  it('moves money between two accounts in the same currency and records both sides', () => {
    const result = store.transfer('acc-current-chf', 'acc-savings-chf', '150.50');
    expect(result.ok).toBe(true);
    const accounts = store.accountsForClient(store.DAVID_CLIENT_ID);
    const current = accounts.find((a) => a.id === 'acc-current-chf')!;
    const savings = accounts.find((a) => a.id === 'acc-savings-chf')!;
    expect(current.balance).toBe('48079.65');
    expect(savings.balance).toBe('126550.50');

    const debit = store.transactionsForAccount(current.id)[0];
    const credit = store.transactionsForAccount(savings.id)[0];
    expect(debit.direction).toBe('DEBIT');
    expect(credit.direction).toBe('CREDIT');
    expect(debit.reference).toBe(credit.reference);
    expect(debit.balanceAfter).toBe(current.balance);
    expect(credit.balanceAfter).toBe(savings.balance);
  });

  it('rejects the same account, currency mismatch, bad amounts and insufficient funds', () => {
    expect(store.transfer('acc-current-chf', 'acc-current-chf', '10').ok).toBe(false);
    expect(store.transfer('acc-current-chf', 'acc-investment-usd', '10').ok).toBe(false);
    expect(store.transfer('acc-current-chf', 'acc-savings-chf', '0').ok).toBe(false);
    expect(store.transfer('acc-current-chf', 'acc-savings-chf', '12.345').ok).toBe(false);
    expect(store.transfer('acc-current-chf', 'acc-savings-chf', 'not-a-number').ok).toBe(false);
    expect(store.transfer('acc-current-chf', 'acc-savings-chf', '999999').ok).toBe(false);
    // balances unchanged after all failures
    const current = store.accountsForClient(store.DAVID_CLIENT_ID).find((a) => a.id === 'acc-current-chf')!;
    expect(current.balance).toBe('48230.15');
  });

  it('lets a transfer use the arranged overdraft up to available funds', () => {
    // 48,230.15 balance + 10,000 overdraft - 770.00 held (pending payment and card authorisation)
    const result = store.transfer('acc-current-chf', 'acc-savings-chf', '57000');
    expect(result.ok).toBe(true);
    const current = store.accountsForClient(store.DAVID_CLIENT_ID).find((a) => a.id === 'acc-current-chf')!;
    expect(current.balance).toBe('-8769.85');
  });
});

describe('client dashboard operations', () => {
  it('opens a new zero-balance account in the requested currency', () => {
    const account = store.openAccount(store.DAVID_CLIENT_ID, 'EUR');
    expect(account.currency).toBe('EUR');
    expect(account.balance).toBe('0.00');
    expect(store.accountsForClient(store.DAVID_CLIENT_ID)).toHaveLength(4);
  });

  it('stores call-back requests and lets admin handle or remove them', () => {
    const ref = store.addCallback({ name: 'David S. Cook', phone: '+41 44 555 01 82', bestTime: 'Morning 9–12', notes: 'Portfolio review' });
    expect(ref).toMatch(/^CB-\d{4}-\d{5}$/);
    store.addCallback({ name: 'Second Caller', phone: '+41 44 555 01 99', bestTime: 'Anytime', notes: '' });

    const requests = store.listCallbacks();
    expect(requests).toHaveLength(2);
    expect(requests[0].name).toBe('Second Caller');
    expect(requests[0].handled).toBe(false);

    store.setCallbackHandled(requests[1].id, true);
    expect(store.listCallbacks().find((c) => c.id === requests[1].id)?.handled).toBe(true);

    store.deleteCallback(requests[0].id);
    expect(store.listCallbacks()).toHaveLength(1);
  });
});

describe('auth', () => {
  it('signs in ignoring spaces, rejects a wrong password and ends the session on logout', () => {
    expect(auth.login('4011827742', 'cook2027')?.name).toBe('David S. Cook');
    expect(auth.login('40 1182 7742', 'wrong')).toBeNull();

    // session persists in localStorage
    expect(localStorage.getItem('pb.session.v1')).toBe('usr-david-cook');
    auth.logout();
    expect(localStorage.getItem('pb.session.v1')).toBeNull();
  });
});

describe('admin client records', () => {
  it('updates an existing client and keeps linked login name in step', () => {
    const client = store.clientById(store.DAVID_CLIENT_ID)!;
    const { id: _id, ...input } = client;
    void _id;
    const saved = store.saveClient(client.id, { ...input, relationshipManager: 'Jonas Keller', phone: '+41 44 555 01 00' });
    expect(saved.ok).toBe(true);
    expect(store.clientById(store.DAVID_CLIENT_ID)?.relationshipManager).toBe('Jonas Keller');
    expect(store.credentialsForClient(store.DAVID_CLIENT_ID)?.name).toContain('David');
  });

  it('creates a client with generated sign-in credentials and can update them', () => {
    const created = store.saveClient(null, {
      title: 'Ms',
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: 'ada@example.com',
      phone: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      postalCode: '',
      country: 'Switzerland',
      dateOfBirth: '',
      nationality: '',
      clientSince: '2027-01-02',
      segment: 'Private Bank',
      relationshipManager: 'Elena Marsh',
      status: 'REVIEW',
      riskRating: 'LOW',
      notes: '',
      language: 'English',
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const creds = store.credentialsForClient(created.id)!;
    expect(creds.loginId).toMatch(/^40 \d{4} \d{4}$/);
    expect(creds.password).toMatch(/^Pb-/);

    // generated details sign in
    expect(auth.login(creds.loginId, creds.password)?.clientId).toBe(created.id);
    auth.logout();

    // new password works, duplicate account number is rejected
    expect(store.updateCredentials(created.id, creds.loginId, 'NewPass1').ok).toBe(true);
    expect(auth.login(creds.loginId, 'NewPass1')?.clientId).toBe(created.id);
    auth.logout();
    expect(store.updateCredentials(created.id, store.DEMO_CLIENT_LOGIN.loginId, 'Another1').ok).toBe(false);
    expect(store.updateCredentials(created.id, creds.loginId, '12345').ok).toBe(false);

    // deleting the client removes accounts, transactions and login
    store.deleteClient(created.id);
    expect(store.clientById(created.id)).toBeUndefined();
    expect(store.credentialsForClient(created.id)).toBeUndefined();
  });

  it('adds and edits accounts, and a balance change posts an adjustment entry', () => {
    const added = store.addAccountForClient('acc-owner', {
      name: 'Reserve Account',
      type: 'Savings',
      number: '',
      currency: 'CHF',
      balance: '5000',
      overdraftLimit: '0',
      status: 'ACTIVE',
    });
    // unknown client id is rejected
    expect(added.ok).toBe(false);

    const created = store.addAccountForClient(store.DAVID_CLIENT_ID, {
      name: 'Reserve Account',
      type: 'Savings',
      number: '',
      currency: 'CHF',
      balance: '5000',
      overdraftLimit: '0',
      status: 'ACTIVE',
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const account = store.accountsForClient(store.DAVID_CLIENT_ID).find((a) => a.id === created.id)!;
    expect(account.number).toMatch(/^40 \d{4} \d{4}$/);
    const opening = store.transactionsForAccount(created.id);
    expect(opening).toHaveLength(1);
    expect(opening[0].description).toBe('Opening balance');
    expect(opening[0].balanceAfter).toBe('5000.00');

    const updated = store.updateAccount(created.id, {
      name: 'Reserve Account',
      type: 'Savings',
      number: account.number,
      currency: 'CHF',
      balance: '5250.25',
      overdraftLimit: '0',
      status: 'ACTIVE',
    });
    expect(updated.ok).toBe(true);
    const txs = store.transactionsForAccount(created.id);
    expect(txs[0].description).toBe('Balance adjustment – administration');
    expect(txs[0].direction).toBe('CREDIT');
    expect(txs[0].amount).toBe('250.25');
    expect(txs[0].balanceAfter).toBe('5250.25');

    store.deleteAccount(created.id);
    expect(store.accountsForClient(store.DAVID_CLIENT_ID).find((a) => a.id === created.id)).toBeUndefined();
    expect(store.transactionsForAccount(created.id)).toHaveLength(0);
  });

  it('posts a single credit or debit and validates the debit against the overdraft', () => {
    const credit = store.postTransaction('acc-savings-chf', {
      description: 'Annual interest',
      direction: 'CREDIT',
      amount: '100.00',
    });
    expect(credit.ok).toBe(true);
    expect(store.accountsForClient(store.DAVID_CLIENT_ID).find((a) => a.id === 'acc-savings-chf')?.balance).toBe('126500.00');

    const debit = store.postTransaction('acc-savings-chf', {
      description: 'Account fee',
      direction: 'DEBIT',
      amount: '50.00',
    });
    expect(debit.ok).toBe(true);
    const txs = store.transactionsForAccount('acc-savings-chf');
    expect(txs[0].description).toBe('Account fee');
    expect(txs[0].direction).toBe('DEBIT');
    expect(txs[0].balanceAfter).toBe('126450.00');

    expect(store.postTransaction('acc-savings-chf', { description: '', direction: 'CREDIT', amount: '10' }).ok).toBe(false);
    expect(store.postTransaction('acc-savings-chf', { description: 'Too much', direction: 'DEBIT', amount: '999999' }).ok).toBe(false);
    expect(store.postTransaction('missing-account', { description: 'x', direction: 'CREDIT', amount: '10' }).ok).toBe(false);
  });
});
