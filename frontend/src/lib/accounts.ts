import type { Account } from './services';

export const CURRENCIES = ['BDT', 'USD', 'EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'INR', 'SGD', 'ZAR'];
export const FALLBACK_CURRENCY = 'BDT';

/** The currency most of the user's active accounts are held in; ties go to the larger holding. */
export function dominantCurrency(accounts: Account[]): string {
  const tally = new Map<string, { count: number; size: number }>();
  for (const a of accounts.filter((x) => x.status === 'ACTIVE')) {
    const t = tally.get(a.currency) ?? { count: 0, size: 0 };
    tally.set(a.currency, { count: t.count + 1, size: t.size + Math.abs(Number(a.availableBalance.amount)) });
  }
  const ranked = [...tally].sort(([, a], [, b]) => b.count - a.count || b.size - a.size);
  return ranked[0]?.[0] ?? FALLBACK_CURRENCY;
}

/** Net available balance per currency. Currencies are never added together. */
export function totalsByCurrency(accounts: Account[]): [string, string][] {
  const totals = new Map<string, number>();
  for (const a of accounts) {
    totals.set(a.currency, (totals.get(a.currency) ?? 0) + Number(a.availableBalance.amount));
  }
  return [...totals].map(([c, v]) => [c, v.toFixed(c === 'JPY' ? 0 : 2)]);
}

/** Presents the account UUID as a bank-style account number. */
export function accountNumber(id: string): string {
  const digits = id.replace(/[^0-9]/g, '').padEnd(12, '0').slice(0, 12);
  return `${digits.slice(0, 4)} ${digits.slice(4, 8)} ${digits.slice(8, 12)}`;
}

export function accountLabel(a: Account): string {
  return `${a.currency} · A/C ending ${accountNumber(a.id).slice(-4)}`;
}
