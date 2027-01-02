import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Money model: payments, FX, holds, cards, disputes, reversals, scheduled and standing orders,
 * profile and sessions. Each test gets a fresh module instance and a fresh seed.
 */

type Store = typeof import('../lib/bankStore');
let store: Store;

const DAVID = 'cli-david-cook';
const CURRENT = 'acc-current-chf';
const SAVINGS = 'acc-savings-chf';
const INVESTMENT = 'acc-investment-usd';
const PASSWORD = 'cook2027';

beforeEach(async () => {
  localStorage.clear();
  vi.resetModules();
  store = await import('../lib/bankStore');
});

const account = (id: string) => store.accountsForClient(DAVID).find((a) => a.id === id)!;
const balanceOf = (id: string) => account(id).balance;

describe('accounts and money state', () => {
  it('gives every account a valid Swiss IBAN and keeps available, held and pending separate', () => {
    const iban = store.accountIban(account(CURRENT));
    expect(iban.startsWith('CH')).toBe(true);
    expect(store.isValidIban(iban)).toBe(true);

    const summary = store.accountSummary(account(CURRENT));
    expect(summary.balance).toBe('48230.15');
    // 450 pending external payment + 320 pending card authorisation
    expect(summary.held).toBe('770.00');
    expect(summary.available).toBe('57460.15');
    expect(summary.pending).toBe('-450.00');
  });

  it('advances pending entries to posted and settled through cut-off and settlement', () => {
    const tomorrow = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    const changed = store.processDue(tomorrow);
    expect(changed).toBe(true);
    const seeded = store.transactionsForAccount(CURRENT).find((t) => t.id === 'acc-current-chf-tx-pending')!;
    expect(seeded.status).toBe('SETTLED');
    expect(balanceOf(CURRENT)).toBe('47780.15');
  });
});

describe('payments', () => {
  it('moves money instantly between own accounts', () => {
    const res = store.sendPayment({
      clientId: DAVID, kind: 'OWN', fromAccountId: CURRENT, toAccountId: SAVINGS, amount: '200',
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.status).toBe('SETTLED');
    expect(res.reference).toMatch(/^TRF-/);
    expect(balanceOf(CURRENT)).toBe('48030.15');
    expect(balanceOf(SAVINGS)).toBe('126600.00');
  });

  it('holds an external IBAN payment, posts it at cut-off and settles afterwards', () => {
    const before = store.accountSummary(account(CURRENT)).available;
    const now = new Date('2027-01-04T10:00:00');
    const res = store.sendPayment({
      clientId: DAVID,
      kind: 'IBAN',
      fromAccountId: CURRENT,
      toName: 'Dr. M. Brunner',
      toIban: 'CH93 0076 2011 6238 5295 7',
      toBic: 'UBSWCHZH80A',
      amount: '300',
    }, undefined, now);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.status).toBe('PENDING');

    const tx = store.transactionsForAccount(CURRENT).find((t) => t.reference === res.reference)!;
    expect(tx.status).toBe('PENDING');
    expect(balanceOf(CURRENT)).toBe('48230.15');
    const after = Number(store.accountSummary(account(CURRENT)).available);
    expect(after).toBe(Number(before) - 300);

    // At cut-off the new payment posts; the seeded pending payment (450) posts and settles too.
    store.processDue(new Date('2027-01-04T16:01:00'));
    const posted = store.transactionsForAccount(CURRENT).find((t) => t.reference === res.reference)!;
    expect(posted.status).toBe('POSTED');
    expect(balanceOf(CURRENT)).toBe('47480.15');

    store.processDue(new Date('2027-01-04T17:05:00'));
    expect(store.transactionsForAccount(CURRENT).find((t) => t.reference === res.reference)!.status).toBe('SETTLED');
  });

  it('validates IBAN and BIC and rejects bad destinations', () => {
    const base = { clientId: DAVID, kind: 'IBAN' as const, fromAccountId: CURRENT, toName: 'Test', amount: '10' };
    expect(store.sendPayment({ ...base, toIban: 'CH00 0000', toBic: 'UBSWCHZH80A' }).ok).toBe(false);
    expect(store.sendPayment({ ...base, toIban: 'CH93 0076 2011 6238 5295 7', toBic: 'BAD' }).ok).toBe(false);
    expect(store.sendPayment({ ...base, toName: '', toIban: 'CH93 0076 2011 6238 5295 7', toBic: 'UBSWCHZH80A' }).ok).toBe(false);
  });

  it('requires step-up confirmation over CHF 5,000', () => {
    const input = {
      clientId: DAVID, kind: 'OWN' as const, fromAccountId: CURRENT, toAccountId: SAVINGS, amount: '6000',
    };
    const without = store.sendPayment(input);
    expect(without.ok).toBe(false);
    if (!without.ok) expect(without.code).toBe('STEP_UP_REQUIRED');

    const wrong = store.sendPayment(input, 'wrong-password');
    expect(wrong.ok).toBe(false);
    if (!wrong.ok) expect(wrong.code).toBe('STEP_UP_FAILED');

    const right = store.sendPayment(input, PASSWORD);
    expect(right.ok).toBe(true);
    expect(balanceOf(CURRENT)).toBe('42230.15');
  });

  it('enforces per-transaction and frozen-account controls in the store', () => {
    const over = store.sendPayment({
      clientId: DAVID, kind: 'OWN', fromAccountId: SAVINGS, toAccountId: CURRENT, amount: '30000',
    }, PASSWORD);
    expect(over.ok).toBe(false);
    if (!over.ok) expect(over.code).toBe('LIMIT_TRANSACTION');

    store.setAccountFrozen(CURRENT, true);
    const frozen = store.sendPayment({
      clientId: DAVID, kind: 'OWN', fromAccountId: CURRENT, toAccountId: SAVINGS, amount: '50',
    });
    expect(frozen.ok).toBe(false);
    if (!frozen.ok) expect(frozen.code).toBe('ACCOUNT_FROZEN');

    store.setAccountFrozen(CURRENT, false);
    expect(store.setAccountFrozen(CURRENT, false).ok).toBe(true);
  });

  it('schedules a one-off payment and executes it on the day', () => {
    const now = new Date('2026-12-15T10:00:00');
    const res = store.sendPayment({
      clientId: DAVID, kind: 'OWN', fromAccountId: CURRENT, toAccountId: SAVINGS, amount: '100', scheduleDate: '2026-12-20',
    }, undefined, now);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.status).toBe('SCHEDULED');
    expect(balanceOf(CURRENT)).toBe('48230.15');

    store.processDue(new Date('2026-12-20T09:00:00'));
    expect(balanceOf(CURRENT)).toBe('48130.15');
    expect(balanceOf(SAVINGS)).toBe('126500.00');
    expect(store.scheduledPaymentsForClient(DAVID).some((s) => s.scheduleDate === '2026-12-20' && s.status === 'DONE')).toBe(true);
  });
});

describe('payees', () => {
  it('adds a payee with a 24-hour cooling period and a per-payment limit', () => {
    const iban = store.accountIban({ number: '40 9999 9999' });
    const added = store.addPayee(DAVID, {
      name: 'Galerie Zürich', iban, bic: 'UBSWCHZH80A', bank: 'UBS Switzerland AG', limit: '5000',
    });
    expect(added.ok).toBe(true);
    if (!added.ok) return;

    const payee = store.payeesForClient(DAVID).find((p) => p.id === added.id)!;
    expect(payee.limit).toBe('5000.00');
    expect(new Date(payee.coolingUntil).getTime()).toBeGreaterThan(Date.now());

    const input = {
      clientId: DAVID, kind: 'PAYEE' as const, fromAccountId: CURRENT, payeeId: added.id, amount: '1000',
    };
    const cooling = store.sendPayment(input);
    expect(cooling.ok).toBe(false);
    if (!cooling.ok) expect(cooling.code).toBe('PAYEE_COOLING');

    const later = new Date(Date.now() + 25 * 60 * 60 * 1000);
    const overLimit = store.sendPayment({ ...input, amount: '6000' }, undefined, later);
    expect(overLimit.ok).toBe(false);
    if (!overLimit.ok) expect(overLimit.code).toBe('PAYEE_LIMIT');

    const paid = store.sendPayment(input, undefined, later);
    expect(paid.ok).toBe(true);

    expect(store.deletePayee(added.id).ok).toBe(true);
  });

  it('will not delete a payee that a standing order or scheduled payment still uses', () => {
    expect(store.deletePayee('payee-hausverwaltung').ok).toBe(false);
    expect(store.deletePayee('payee-stiftung').ok).toBe(false);
  });
});

describe('currency conversion', () => {
  it('quotes a rate with a spread and converts T+0 at the locked rate', () => {
    const now = new Date('2026-12-07T10:00:00');
    const quote = store.getFxQuote('CHF', 'USD', '1000', 'T0', now)!;
    expect(quote).not.toBeNull();
    expect(Number(quote.spreadPct)).toBeGreaterThan(0);
    expect(Number(quote.clientRate)).toBeLessThan(Number(quote.midRate));

    const res = store.fxConvert({
      clientId: DAVID, fromAccountId: CURRENT, toAccountId: INVESTMENT,
      amount: '1000', settlement: 'T0', lockedRate: quote.clientRate, lockedAt: now.toISOString(),
    }, undefined, now);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.status).toBe('SETTLED');
    expect(res.convertedAmount).toBe(quote.convertedAmount);
    expect(balanceOf(CURRENT)).toBe('47230.15');
    expect(balanceOf(INVESTMENT)).toBe(store.fromMinor(store.toMinor('412850.60') + store.toMinor(quote.convertedAmount)));
  });

  it('books a T+2 conversion as pending and settles it on the value date', () => {
    const now = new Date('2026-12-07T10:00:00');
    const quote = store.getFxQuote('CHF', 'USD', '1000', 'T2', now)!;
    const res = store.fxConvert({
      clientId: DAVID, fromAccountId: CURRENT, toAccountId: INVESTMENT,
      amount: '1000', settlement: 'T2', lockedRate: quote.clientRate, lockedAt: now.toISOString(),
    }, undefined, now);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.status).toBe('PENDING');
    expect(balanceOf(CURRENT)).toBe('48230.15');
    expect(balanceOf(INVESTMENT)).toBe('412850.60');

    store.processDue(new Date('2026-12-09T09:30:00'));
    expect(balanceOf(CURRENT)).toBe('47230.15');
    expect(balanceOf(INVESTMENT)).toBe(store.fromMinor(store.toMinor('412850.60') + store.toMinor(quote.convertedAmount)));
  });

  it('rejects an expired quote', () => {
    const now = new Date('2026-12-07T10:00:00');
    const old = new Date('2026-12-07T09:59:00');
    const quote = store.getFxQuote('CHF', 'USD', '500', 'T0', old)!;
    const res = store.fxConvert({
      clientId: DAVID, fromAccountId: CURRENT, toAccountId: INVESTMENT,
      amount: '500', settlement: 'T0', lockedRate: quote.clientRate, lockedAt: old.toISOString(),
    }, undefined, now);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe('QUOTE_EXPIRED');
  });
});

describe('cards and disputes', () => {
  it('freezes, sets a limit and replaces a card, releasing pending authorisations', () => {
    const card = store.cardsForClient(DAVID).find((c) => c.id === 'card-acc-current-chf')!;
    store.setCardFrozen(card.id, true);
    expect(store.cardsForClient(DAVID).find((c) => c.id === card.id)!.frozen).toBe(true);

    expect(store.setCardLimit(card.id, '0').ok).toBe(false);
    expect(store.setCardLimit(card.id, '2500').ok).toBe(true);
    expect(store.cardsForClient(DAVID).find((c) => c.id === card.id)!.monthlyLimit).toBe('2500.00');

    expect(store.cardAuthorisationsForCard(card.id).some((a) => a.status === 'PENDING')).toBe(true);
    const replaced = store.replaceCard(card.id);
    expect(replaced.ok).toBe(true);
    if (!replaced.ok) return;
    expect(replaced.last4).not.toBe(card.last4);
    expect(store.cardAuthorisationsForCard(card.id).some((a) => a.status === 'PENDING')).toBe(false);
  });

  it('disputes a card payment with a provisional credit and a case that can be resolved', () => {
    const tx = store.transactionsForAccount(CURRENT).find(
      (t) => t.channel === 'CARD' && t.direction === 'DEBIT' && t.status !== 'PENDING',
    )!;
    expect(tx).toBeTruthy();

    expect(store.disputeTransaction(tx.id, '').ok).toBe(false);
    const res = store.disputeTransaction(tx.id, 'Charged twice');
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.reference).toMatch(/^DSP-/);

    const after = store.fromMinor(store.toMinor('48230.15') + store.toMinor(tx.amount));
    expect(balanceOf(CURRENT)).toBe(after);
    const dispute = store.disputesForClient(DAVID).find((d) => d.transactionId === tx.id)!;
    expect(dispute.status).toBe('OPEN');
    expect(store.resolveDispute(dispute.id).ok).toBe(true);
    expect(store.disputesForClient(DAVID).find((d) => d.id === dispute.id)!.status).toBe('RESOLVED');
  });
});

describe('recall / reversal', () => {
  it('reverses a same-day payment with a new entry, never a delete', () => {
    const res = store.sendPayment({
      clientId: DAVID, kind: 'OWN', fromAccountId: CURRENT, toAccountId: SAVINGS, amount: '150',
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    const tx = store.transactionsForAccount(CURRENT).find((t) => t.reference === res.reference)!;
    expect(store.canRecallTransaction(tx)).toBe(true);

    expect(store.reverseTransaction(tx.id, '').ok).toBe(false);
    const reversed = store.reverseTransaction(tx.id, 'Paid the wrong account');
    expect(reversed.ok).toBe(true);
    if (!reversed.ok) return;
    expect(reversed.reference).toMatch(/^REV-/);
    expect(balanceOf(CURRENT)).toBe('48230.15');
    expect(balanceOf(SAVINGS)).toBe('126400.00');

    const original = store.transactionsForAccount(CURRENT).find((t) => t.id === tx.id)!;
    expect(original.reversedBy).toBeTruthy();
    const reversal = store.transactionsForAccount(CURRENT).find((t) => t.reference === reversed.reference)!;
    expect(reversal.channel).toBe('REVERSAL');
    expect(reversal.reverses).toBe(tx.id);
    expect(store.reverseTransaction(tx.id, 'Again').ok).toBe(false);
  });

  it('lets administration reverse an older entry with a reason', () => {
    const old = store.transactionsForAccount(CURRENT).find((t) => t.reference === 'TRF-4M8Q2')!;
    expect(store.canRecallTransaction(old)).toBe(false);
    expect(store.reverseTransaction(old.id, 'Bank correction').ok).toBe(false);
    const res = store.reverseTransaction(old.id, 'Bank correction', { admin: true });
    expect(res.ok).toBe(true);
    expect(balanceOf(CURRENT)).toBe('53230.15');
  });
});

describe('standing orders', () => {
  it('skips one occurrence and cancels', () => {
    const order = store.standingOrdersForClient(DAVID).find((s) => s.id === 'so-savings')!;
    const skipped = store.skipStandingOrderNext(order.id);
    expect(skipped.ok).toBe(true);
    if (!skipped.ok) return;
    expect(skipped.nextRun > order.nextRun).toBe(true);
    expect(store.standingOrdersForClient(DAVID).find((s) => s.id === order.id)!.nextRun).toBe(skipped.nextRun);

    expect(store.cancelStandingOrder(order.id).ok).toBe(true);
    expect(store.standingOrdersForClient(DAVID).find((s) => s.id === order.id)!.active).toBe(false);
  });

  it('creates a standing order and cancels a scheduled payment', () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const p = (n: number) => String(n).padStart(2, '0');
    const startDate = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;

    const created = store.createStandingOrder({
      clientId: DAVID, fromAccountId: CURRENT, kind: 'OWN', toAccountId: SAVINGS,
      amount: '50', frequency: 'WEEKLY', startDate, endDate: null, reference: 'Weekly reserve',
    });
    expect(created.ok).toBe(true);
    expect(store.standingOrdersForClient(DAVID).some((s) => s.reference === 'Weekly reserve' && s.active)).toBe(true);

    expect(store.cancelScheduledPayment('sch-savings').ok).toBe(true);
    expect(store.cancelScheduledPayment('sch-savings').ok).toBe(false);
  });
});

describe('profile, security and statements', () => {
  it('updates own profile fields and validates the language', () => {
    expect(store.updateOwnProfile(DAVID, { phone: '+41 44 555 01 90', language: 'Deutsch' }).ok).toBe(true);
    expect(store.clientById(DAVID)!.phone).toBe('+41 44 555 01 90');
    expect(store.clientById(DAVID)!.language).toBe('Deutsch');
    expect(store.updateOwnProfile(DAVID, { language: 'Klingon' }).ok).toBe(false);
    expect(store.updateOwnProfile(DAVID, { firstName: '  ' }).ok).toBe(false);
  });

  it('changes the password with checks and manages sessions', () => {
    const userId = 'usr-david-cook';
    expect(store.changePassword(userId, 'wrong', 'NewCook2027').ok).toBe(false);
    expect(store.changePassword(userId, PASSWORD, 'short1').ok).toBe(false);
    expect(store.changePassword(userId, PASSWORD, 'NewCook2027').ok).toBe(true);
    expect(store.getUsers().find((u) => u.id === userId)!.password).toBe('NewCook2027');

    expect(store.sessionsForUser(userId).length).toBeGreaterThanOrEqual(1);
    store.signOutEverywhere(userId);
    expect(store.sessionsForUser(userId)).toHaveLength(0);
    store.ensureSession(userId);
    expect(store.sessionsForUser(userId)).toHaveLength(1);
    expect(store.sessionsForUser(userId)[0].current).toBe(true);
  });

  it('builds monthly statements from posted entries only', () => {
    const months = store.statementMonths(CURRENT);
    expect(months.length).toBeGreaterThan(0);
    const latest = months[0];
    expect(latest.key).toMatch(/^\d{4}-\d{2}$/);
    expect(latest.label.length).toBeGreaterThan(4);
    const entries = store.statementEntries(CURRENT, latest.key);
    expect(entries.length).toBeGreaterThan(0);
    expect(entries.every((tx) => tx.status === 'POSTED' || tx.status === 'SETTLED')).toBe(true);
    expect(new Date(entries[0].postedAt).getTime())
      .toBeLessThanOrEqual(new Date(entries[entries.length - 1].postedAt).getTime());
  });
});
