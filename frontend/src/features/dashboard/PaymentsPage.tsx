import { Fragment, useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button, Money, Notice, Panel } from '../../components/ui';
import { Icon } from '../../components/icons';
import { useCurrentUser } from '../../lib/auth';
import {
  STEP_UP_THRESHOLD_CHF,
  accountIban,
  accountSummary,
  accountsForClient,
  clientById,
  fxConvert,
  getFxQuote,
  isValidAmount,
  payeesForClient,
  sendPayment,
  toChf,
  useBank,
  type DestinationKind,
  type FxQuote,
  type FxSettlement,
} from '../../lib/bankStore';
import { accountLabel } from '../../lib/accounts';
import { formatMoney } from '../../lib/money';
import { UpcomingPanel } from '../money/UpcomingPanel';
import { fmtDateStr, fmtDateTime, useNow } from '../money/common';
import { PageHeader } from './PageHeader';

const KINDS: [DestinationKind, string][] = [
  ['OWN', 'Own account'],
  ['PAYEE', 'Saved payee'],
  ['IBAN', 'New IBAN'],
  ['BANK_CLIENT', 'Barclays client'],
];

function localDateOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

interface DoneInfo {
  title: string;
  statusText: string;
  rows: [string, string][];
}

export function PaymentsPage() {
  const user = useCurrentUser();
  const bank = useBank();
  useBank();
  const client = clientById(user?.clientId);
  const [params, setParams] = useSearchParams();
  const tab: 'send' | 'upcoming' = params.get('tab') === 'upcoming' ? 'upcoming' : 'send';

  const activeAccounts = client
    ? accountsForClient(client.id).filter((a) => a.status === 'ACTIVE')
    : [];
  const payees = client ? payeesForClient(client.id) : [];

  const [fromId, setFromId] = useState(() => activeAccounts[0]?.id ?? '');
  const [kind, setKind] = useState<DestinationKind>('OWN');
  const [toAccountId, setToAccountId] = useState('');
  const [payeeId, setPayeeId] = useState('');
  const [toName, setToName] = useState('');
  const [toIban, setToIban] = useState('');
  const [toBic, setToBic] = useState('');
  const [amount, setAmount] = useState('');
  const [reference, setReference] = useState('');
  const [when, setWhen] = useState<'now' | 'later'>('now');
  const [scheduleDate, setScheduleDate] = useState('');
  const [settlement, setSettlement] = useState<FxSettlement>('T2');
  const [quote, setQuote] = useState<FxQuote | null>(null);
  const [quoteAt, setQuoteAt] = useState('');
  const [step, setStep] = useState<'form' | 'review' | 'done'>('form');
  const [stepUpPassword, setStepUpPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<DoneInfo | null>(null);

  const nowTick = useNow(1000);
  void bank;

  const from = activeAccounts.find((a) => a.id === fromId);
  const toAccount = activeAccounts.find((a) => a.id === toAccountId);
  const selectedPayee = payees.find((p) => p.id === payeeId);
  const isFx = kind === 'OWN' && Boolean(from && toAccount && from.currency !== toAccount.currency);

  useEffect(() => {
    if (!isFx || !from || !toAccount) {
      setQuote(null);
      return;
    }
    if (!isValidAmount(amount) || Number(amount) <= 0) {
      setQuote(null);
      return;
    }
    const now = new Date();
    setQuote(getFxQuote(from.currency, toAccount.currency, amount, settlement, now));
    setQuoteAt(now.toISOString());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFx, from?.currency, toAccount?.currency, amount, settlement]);

  const quoteRemaining = quote
    ? Math.max(0, Math.ceil((new Date(quote.lockedUntil).getTime() - nowTick.getTime()) / 1000))
    : 0;
  const quoteExpired = !quote || quoteRemaining <= 0;

  function refreshQuote() {
    if (!from || !toAccount) return;
    const now = new Date();
    const q = getFxQuote(from.currency, toAccount.currency, amount, settlement, now);
    if (q) {
      setQuote(q);
      setQuoteAt(now.toISOString());
      setError(null);
    }
  }

  function resetForAnother() {
    setAmount('');
    setReference('');
    setToName('');
    setToIban('');
    setToBic('');
    setScheduleDate('');
    setWhen('now');
    setStepUpPassword('');
    setError(null);
    setStep('form');
    setDone(null);
  }

  function validate(): string | null {
    if (!from) return 'Choose an account to pay from.';
    if (!isValidAmount(amount) || Number(amount) <= 0) {
      return 'Enter an amount greater than zero, with up to two decimal places.';
    }
    if (kind === 'OWN') {
      if (!toAccount) return 'Choose the account to pay into.';
      if (isFx && quoteExpired) return 'Refresh the quote before continuing.';
    } else if (kind === 'PAYEE') {
      if (!selectedPayee) return 'Choose a saved payee, or add one first.';
    } else if (kind === 'IBAN') {
      if (!toName.trim()) return 'Enter the beneficiary name.';
      if (!toIban.trim()) return 'Enter the beneficiary IBAN.';
      if (!toBic.trim()) return 'Enter the beneficiary BIC.';
    } else {
      if (!toName.trim()) return 'Enter the beneficiary name.';
      if (!toIban.trim()) return 'Enter the Barclays Private Bank account number.';
    }
    if (!isFx && when === 'later' && !scheduleDate) return 'Choose the date for the scheduled payment.';
    return null;
  }

  function goReview(ev: FormEvent) {
    ev.preventDefault();
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setStepUpPassword('');
    setStep('review');
  }

  function destinationSummary(): string {
    if (kind === 'OWN' && toAccount) {
      return isFx
        ? `${toAccount.name} (${toAccount.currency})`
        : `${toAccount.name} · IBAN ${accountIban(toAccount)}`;
    }
    if (kind === 'PAYEE' && selectedPayee) {
      return `${selectedPayee.name} · ${selectedPayee.bank} · ${selectedPayee.iban}`;
    }
    if (kind === 'IBAN') {
      return `${toName.trim()} · ${toIban.trim().toUpperCase()} · BIC ${toBic.trim().toUpperCase()}`;
    }
    return `${toName.trim()} · A/C ${toIban.trim()}`;
  }

  function confirm() {
    if (!from || !client) return;
    setError(null);
    const password = stepUpPassword || undefined;

    if (isFx && toAccount) {
      if (!quote || quoteExpired) {
        setError('The quote has expired. Go back and refresh the rate.');
        return;
      }
      const res = fxConvert({
        clientId: client.id,
        fromAccountId: from.id,
        toAccountId: toAccount.id,
        amount,
        settlement,
        lockedRate: quote.clientRate,
        lockedAt: quoteAt,
      }, password);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      const valueDateStr = fmtDateStr(res.valueDate.slice(0, 10));
      const settledNow = res.status === 'SETTLED';
      setDone({
        title: settledNow ? 'Conversion completed' : 'Conversion booked',
        statusText: settledNow ? 'Settled · value today' : `Booked · settles ${valueDateStr} (T+2)`,
        rows: [
          ['From', `${from.name} · ${formatMoney(amount, from.currency)}`],
          ['To', `${toAccount.name} · ${formatMoney(res.convertedAmount, toAccount.currency)}`],
          ['Rate', `1 ${from.currency} = ${Number(res.clientRate).toFixed(4)} ${toAccount.currency} (spread ${quote.spreadPct}%)`],
          ['Settlement', settledNow ? 'T+0 · settled today' : `T+2 · value date ${valueDateStr}`],
          ['Reference', res.reference],
        ],
      });
      setStep('done');
      setAmount('');
      setReference('');
      return;
    }

    const scheduled = when === 'later';
    const res = sendPayment({
      clientId: client.id,
      kind,
      fromAccountId: from.id,
      toAccountId: kind === 'OWN' ? toAccountId : undefined,
      payeeId: kind === 'PAYEE' ? payeeId : undefined,
      toName: kind === 'IBAN' || kind === 'BANK_CLIENT' ? toName : undefined,
      toIban: kind === 'IBAN' || kind === 'BANK_CLIENT' ? toIban : undefined,
      toBic: kind === 'IBAN' ? toBic : undefined,
      amount,
      reference,
      scheduleDate: scheduled ? scheduleDate : null,
    }, password);
    if (!res.ok) {
      setError(res.message);
      return;
    }

    const whenText = scheduled
      ? `Scheduled for ${fmtDateStr(scheduleDate)}`
      : res.status === 'PENDING'
        ? `Sent now · funds on hold until cut-off${res.date ? ` (${fmtDateTime(res.date)})` : ''}`
        : 'Sent now · settled instantly';

    setDone({
      title: scheduled ? 'Payment scheduled' : 'Payment sent',
      statusText: scheduled
        ? `Scheduled for ${fmtDateStr(scheduleDate)}`
        : res.status === 'PENDING'
          ? 'Pending · funds on hold'
          : 'Settled · instant payment',
      rows: [
        ['From', `${from.name} · IBAN ${accountIban(from)}`],
        ['To', destinationSummary()],
        ['Amount', formatMoney(amount, from.currency)],
        ['When', whenText],
        ['Reference', res.reference],
        ...(reference.trim() ? ([['Your reference', reference.trim()]] as [string, string][]) : []),
      ],
    });
    setStep('done');
    setAmount('');
    setReference('');
  }

  const needsStepUp = Boolean(
    from && isValidAmount(amount) && Number(amount) > 0 && toChf(amount, from.currency) > STEP_UP_THRESHOLD_CHF,
  );

  if (!client) return null;

  return (
    <div className="stack">
      <PageHeader
        crumb="Payments"
        title="Payments"
        subtitle="Move money between your accounts, pay saved beneficiaries and send payments in Switzerland and abroad."
      />

      <div className="tab-bar" role="navigation" aria-label="Payments sections">
        <Link
          to="/dashboard/payments"
          className={`tab${tab === 'send' ? ' active' : ''}`}
          aria-current={tab === 'send' ? 'page' : undefined}
          onClick={() => { if (step === 'done') resetForAnother(); }}
        >
          Send money
        </Link>
        <Link
          to="/dashboard/payments?tab=upcoming"
          className={`tab${tab === 'upcoming' ? ' active' : ''}`}
          aria-current={tab === 'upcoming' ? 'page' : undefined}
        >
          Upcoming
        </Link>
      </div>

      {tab === 'upcoming' && <UpcomingPanel clientId={client.id} />}

      {tab === 'send' && step === 'done' && done && (
        <Panel>
          <div className="confirm-screen">
            <span className="success-badge" aria-hidden="true"><Icon name="check" size={28} /></span>
            <div>
              <h2>{done.title}</h2>
              <p className="muted">{done.statusText}</p>
            </div>
            <dl className="kv review-kv">
              {done.rows.map(([label, value]) => (
                <Fragment key={label}>
                  <dt>{label}</dt>
                  <dd className="wrap-any tnum">{value}</dd>
                </Fragment>
              ))}
            </dl>
            <div className="form-actions">
              <Button onClick={resetForAnother}>Make another payment</Button>
              <Button variant="secondary" onClick={() => { setParams({ tab: 'upcoming' }); resetForAnother(); }}>
                View upcoming payments
              </Button>
            </div>
          </div>
        </Panel>
      )}

      {tab === 'send' && step === 'review' && from && (
        <Panel title={isFx ? 'Review conversion' : when === 'later' ? 'Review scheduled payment' : 'Review payment'}>
          <div className="review-wrap stack">
            <dl className="kv review-kv">
              <dt>From</dt>
              <dd className="wrap-any">{from.name} · {from.currency} · IBAN {accountIban(from)}</dd>
              <dt>To</dt>
              <dd className="wrap-any">{destinationSummary()}</dd>
              <dt>Amount</dt>
              <dd><Money amount={amount} currency={from.currency} /></dd>
              {isFx && toAccount && quote && (
                <>
                  <dt>Rate</dt>
                  <dd className="tnum">1 {from.currency} = {Number(quote.clientRate).toFixed(4)} {toAccount.currency}</dd>
                  <dt>Spread</dt>
                  <dd className="tnum">{quote.spreadPct}% (mid {quote.midRate})</dd>
                  <dt>You receive</dt>
                  <dd><Money amount={quote.convertedAmount} currency={toAccount.currency} /></dd>
                  <dt>Settlement</dt>
                  <dd>
                    {settlement === 'T0'
                      ? 'T+0 · settles today'
                      : `T+2 · value date ${fmtDateStr(quote.settlementDate.slice(0, 10))}`}
                  </dd>
                </>
              )}
              {!isFx && (
                <>
                  <dt>When</dt>
                  <dd>
                    {when === 'later'
                      ? `Scheduled for ${fmtDateStr(scheduleDate)}`
                      : kind === 'OWN' || kind === 'BANK_CLIENT'
                        ? 'Now · settled instantly'
                        : 'Now · funds on hold until the next cut-off, then posted'}
                  </dd>
                </>
              )}
              <dt>Your reference</dt>
              <dd className="wrap-any">{reference.trim() || '—'}</dd>
              <dt>Fee</dt>
              <dd>None</dd>
            </dl>

            {needsStepUp && (
              <div className="stepup-box">
                <div className="field">
                  <label htmlFor="stepup-password">Confirm with your password</label>
                  <input
                    id="stepup-password"
                    className="input"
                    type="password"
                    autoComplete="current-password"
                    value={stepUpPassword}
                    onChange={(e) => { setStepUpPassword(e.target.value); setError(null); }}
                  />
                </div>
                <p className="muted">
                  {isFx ? 'Conversions' : 'Payments'} over CHF 5,000 need step-up confirmation. Re-enter your online banking password to authorise this one.
                </p>
              </div>
            )}

            {error && <Notice kind="error">{error}</Notice>}

            <div className="form-actions">
              <Button
                onClick={confirm}
                variant={needsStepUp && !stepUpPassword ? 'primary' : 'primary'}
              >
                {isFx
                  ? 'Confirm conversion'
                  : when === 'later'
                    ? 'Confirm scheduled payment'
                    : 'Confirm payment'}
              </Button>
              <Button variant="secondary" onClick={() => { setStep('form'); setError(null); }}>
                Back
              </Button>
            </div>
            {isFx && quoteExpired && (
              <p className="muted">The quoted rate has expired. Go back to refresh the quote, or your conversion will be re-quoted.</p>
            )}
          </div>
        </Panel>
      )}

      {tab === 'send' && step === 'form' && (
        <Panel title="Send money">
          {activeAccounts.length === 0 ? (
            <div className="stack">
              <p className="muted">You need an active account to send money.</p>
              <div>
                <Link className="btn btn-primary btn-sm" to="/dashboard/accounts">View accounts</Link>
              </div>
            </div>
          ) : (
            <form className="stack" onSubmit={goReview} noValidate>
              <div className="form-grid">
                <div className="field span-2">
                  <label htmlFor="pay-from">Pay from</label>
                  <select id="pay-from" className="select" value={fromId}
                    onChange={(e) => { setFromId(e.target.value); setError(null); }}>
                    {activeAccounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {accountLabel(a)}{a.frozen ? ' · frozen' : ''}
                      </option>
                    ))}
                  </select>
                  {from && (
                    <span className="field-hint">
                      Available: <Money amount={accountSummary(from).available} currency={from.currency} />
                      {from.frozen ? ' · This account is frozen and cannot send until unfrozen.' : ''}
                    </span>
                  )}
                </div>

                <div className="field span-2">
                  <span className="field-label" id="pay-kind-label">Pay to</span>
                  <div className="segmented segmented-wrap" role="group" aria-labelledby="pay-kind-label">
                    {KINDS.map(([k, label]) => (
                      <button
                        key={k}
                        type="button"
                        aria-pressed={kind === k}
                        onClick={() => { setKind(k); setError(null); }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {kind === 'OWN' && (
                  <div className="field span-2">
                    <label htmlFor="pay-to-account">Destination account</label>
                    <select id="pay-to-account" className="select" value={toAccountId}
                      onChange={(e) => { setToAccountId(e.target.value); setError(null); }}>
                      <option value="">Choose an account</option>
                      {activeAccounts.filter((a) => a.id !== fromId).map((a) => (
                        <option key={a.id} value={a.id}>{accountLabel(a)}</option>
                      ))}
                    </select>
                    {toAccount && toAccount.currency !== from?.currency && (
                      <span className="field-hint">
                        Different currency — this becomes a currency conversion with a live quote.
                      </span>
                    )}
                    {toAccount && toAccount.currency === from?.currency && (
                      <span className="field-hint">Instant transfer between your own accounts — no hold.</span>
                    )}
                  </div>
                )}

                {kind === 'PAYEE' && (
                  <div className="field span-2">
                    <label htmlFor="pay-to-payee">Saved payee</label>
                    {payees.length === 0 ? (
                      <div className="stack">
                        <p className="muted">No saved payees yet.</p>
                        <div>
                          <Link className="btn btn-secondary btn-sm" to="/dashboard/payees">Add a payee</Link>
                        </div>
                      </div>
                    ) : (
                      <>
                        <select id="pay-to-payee" className="select" value={payeeId}
                          onChange={(e) => { setPayeeId(e.target.value); setError(null); }}>
                          <option value="">Choose a saved payee</option>
                          {payees.map((p) => (
                            <option key={p.id} value={p.id}>{p.name} · ••{p.iban.replace(/\s+/g, '').slice(-4)}</option>
                          ))}
                        </select>
                        {selectedPayee && (
                          <span className="field-hint">
                            {new Date().getTime() < new Date(selectedPayee.coolingUntil).getTime()
                              ? `${selectedPayee.name} is in the 24-hour cooling period until ${fmtDateTime(selectedPayee.coolingUntil)}.`
                              : `Limit per payment ${formatMoney(selectedPayee.limit, 'CHF')} · ${selectedPayee.bank} · ${selectedPayee.iban}`}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                )}

                {kind === 'IBAN' && (
                  <>
                    <div className="field span-2">
                      <label htmlFor="pay-iban-name">Beneficiary name</label>
                      <input id="pay-iban-name" className="input" type="text" value={toName}
                        placeholder="Name as held at the bank"
                        onChange={(e) => { setToName(e.target.value); setError(null); }} />
                    </div>
                    <div className="field span-2">
                      <label htmlFor="pay-iban">IBAN</label>
                      <input id="pay-iban" className="input tnum" type="text" value={toIban}
                        placeholder="CH93 0076 2011 6238 5295 7" autoCapitalize="characters" spellCheck={false}
                        onChange={(e) => { setToIban(e.target.value); setError(null); }} />
                    </div>
                    <div className="field span-2">
                      <label htmlFor="pay-bic">BIC / SWIFT</label>
                      <input id="pay-bic" className="input tnum" type="text" value={toBic}
                        placeholder="UBSWCHZH80A" autoCapitalize="characters" spellCheck={false}
                        onChange={(e) => { setToBic(e.target.value); setError(null); }} />
                      <span className="field-hint">
                        External payments are held from your available balance and post at the next cut-off (16:00 CET on business days).
                      </span>
                    </div>
                  </>
                )}

                {kind === 'BANK_CLIENT' && (
                  <>
                    <div className="field span-2">
                      <label htmlFor="pay-client-name">Beneficiary name</label>
                      <input id="pay-client-name" className="input" type="text" value={toName}
                        placeholder="Name of the account holder"
                        onChange={(e) => { setToName(e.target.value); setError(null); }} />
                    </div>
                    <div className="field span-2">
                      <label htmlFor="pay-client-acct">Barclays Private Bank account number</label>
                      <input id="pay-client-acct" className="input tnum" type="text" value={toIban}
                        inputMode="numeric" placeholder="40 1184 8821"
                        onChange={(e) => { setToIban(e.target.value); setError(null); }} />
                      <span className="field-hint">Instant transfer to another client of the bank — no hold.</span>
                    </div>
                  </>
                )}

                <div className="field">
                  <label htmlFor="pay-amount">Amount{from ? ` (${from.currency})` : ''}</label>
                  <input id="pay-amount" className="input tnum" type="text" inputMode="decimal" value={amount}
                    placeholder="0.00" onChange={(e) => { setAmount(e.target.value); setError(null); }} />
                </div>
                <div className="field">
                  <label htmlFor="pay-reference">Reference (optional)</label>
                  <input id="pay-reference" className="input" type="text" value={reference}
                    placeholder="e.g. January rent"
                    onChange={(e) => { setReference(e.target.value); setError(null); }} />
                </div>

                {!isFx && (
                  <div className="field span-2">
                    <span className="field-label" id="pay-when-label">When</span>
                    <div className="segmented" role="group" aria-labelledby="pay-when-label">
                      <button type="button" aria-pressed={when === 'now'} onClick={() => { setWhen('now'); setError(null); }}>
                        Send now
                      </button>
                      <button type="button" aria-pressed={when === 'later'} onClick={() => { setWhen('later'); setError(null); }}>
                        Schedule for later
                      </button>
                    </div>
                    {when === 'later' && (
                      <div className="field schedule-field">
                        <label htmlFor="pay-date">Payment date</label>
                        <input id="pay-date" className="input" type="date" min={localDateOffset(1)} value={scheduleDate}
                          onChange={(e) => { setScheduleDate(e.target.value); setError(null); }} />
                      </div>
                    )}
                  </div>
                )}

                {isFx && from && toAccount && (
                  <div className="quote-box span-2">
                    <div className="quote-head">
                      <strong>Currency conversion</strong>
                      <div className="segmented" role="group" aria-label="Settlement">
                        <button type="button" aria-pressed={settlement === 'T2'} onClick={() => { setSettlement('T2'); setError(null); }}>
                          T+2 spot
                        </button>
                        <button type="button" aria-pressed={settlement === 'T0'} onClick={() => { setSettlement('T0'); setError(null); }}>
                          T+0 today
                        </button>
                      </div>
                    </div>
                    {quote ? (
                      <>
                        <div className="quote-rate">
                          1 {from.currency} = {Number(quote.clientRate).toFixed(4)} {toAccount.currency}
                        </div>
                        <span className="quote-lock tnum">
                          Mid {quote.midRate} · spread {quote.spreadPct}% · settles{' '}
                          {settlement === 'T0' ? 'today' : fmtDateStr(quote.settlementDate.slice(0, 10))}
                        </span>
                        <div className="quote-receive">
                          <span className="item-label">You receive</span>
                          <strong><Money amount={quote.convertedAmount} currency={toAccount.currency} /></strong>
                        </div>
                        <div className="quote-foot">
                          <span className="quote-lock" role="status">
                            {quoteExpired
                              ? 'Quote expired — refresh the rate to continue.'
                              : `Rate locked for ${quoteRemaining}s`}
                          </span>
                          <Button size="sm" variant="secondary" type="button" onClick={refreshQuote}>
                            Refresh quote
                          </Button>
                        </div>
                      </>
                    ) : (
                      <p className="muted">Enter an amount to see the rate and the amount you will receive.</p>
                    )}
                  </div>
                )}
              </div>

              {error && <Notice kind="error">{error}</Notice>}

              <div className="form-actions">
                <Button type="submit">{isFx ? 'Review conversion' : 'Review payment'}</Button>
                <Link className="btn btn-secondary" to="/dashboard/payments?tab=upcoming">View upcoming</Link>
              </div>
            </form>
          )}
        </Panel>
      )}
    </div>
  );
}
