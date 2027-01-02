import type { BankAccount } from './bankStore';

export const FALLBACK_CURRENCY = 'CHF';

/** The currency most of the client's active accounts are held in; ties go to the larger holding. */
export function dominantCurrency(accounts: BankAccount[]): string {
  const tally = new Map<string, { count: number; size: number }>();
  for (const a of accounts.filter((x) => x.status === 'ACTIVE')) {
    const t = tally.get(a.currency) ?? { count: 0, size: 0 };
    tally.set(a.currency, { count: t.count + 1, size: t.size + Math.abs(Number(a.balance)) });
  }
  const ranked = [...tally].sort(([, a], [, b]) => b.count - a.count || b.size - a.size);
  return ranked[0]?.[0] ?? FALLBACK_CURRENCY;
}

/** Net available balance per currency. Currencies are never added together. */
export function totalsByCurrency(accounts: BankAccount[]): [string, string][] {
  const totals = new Map<string, number>();
  for (const a of accounts.filter((x) => x.status === 'ACTIVE')) {
    totals.set(a.currency, (totals.get(a.currency) ?? 0) + Number(a.balance));
  }
  const order = [...totals.keys()];
  return order.map((c) => [c, (totals.get(c) ?? 0).toFixed(c === 'JPY' ? 0 : 2)]);
}

/** Last four digits of the account number, for compact labels. */
export function lastFour(account: BankAccount): string {
  return account.number.replace(/[^0-9]/g, '').slice(-4);
}

export function accountLabel(a: BankAccount): string {
  return `${a.name} · ${a.currency} · ••${lastFour(a)}`;
}
