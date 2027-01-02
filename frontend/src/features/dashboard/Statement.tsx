import { useState } from 'react';
import { Balance, Button, EmptyState, Money, Panel } from '../../components/ui';
import { transactionsForAccount, type BankAccount } from '../../lib/bankStore';

type Filter = 'ALL' | 'CREDIT' | 'DEBIT';

/** Statement for one account: newest first, with the running balance after each entry. */
export function Statement({ account, onTransfer }: { account: BankAccount; onTransfer: () => void }) {
  const [filter, setFilter] = useState<Filter>('ALL');
  const lines = transactionsForAccount(account.id);
  const shown = lines.filter((l) => filter === 'ALL' || l.direction === filter);

  return (
    <Panel
      title="Transactions"
      bodyPad={false}
      actions={lines.length > 0 && (
        <div className="segmented" role="group" aria-label="Filter entries">
          {(['ALL', 'CREDIT', 'DEBIT'] as const).map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f === 'ALL' ? 'All' : f === 'CREDIT' ? 'Credits' : 'Debits'}
            </button>
          ))}
        </div>
      )}
    >
      {lines.length === 0 && (
        <EmptyState
          icon="history"
          title="No transactions yet"
          message="No transactions are recorded for this account. Entries appear here as soon as money moves."
          action={<Button onClick={onTransfer}>Make a transfer</Button>}
        />
      )}
      {lines.length > 0 && shown.length === 0 && (
        <EmptyState
          icon="history"
          title="No matching entries"
          message="None of the entries on this account match this filter."
          action={<Button variant="secondary" onClick={() => setFilter('ALL')}>Show all</Button>}
        />
      )}
      {shown.length > 0 && (
        <table className="table statement">
          <thead>
            <tr>
              <th>Date</th><th>Description</th><th>Reference</th>
              <th className="num">Amount</th><th className="num">Balance</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((line) => {
              const credit = line.direction === 'CREDIT';
              return (
                <tr key={line.id}>
                  <td data-label="Date" className="tnum">{new Date(line.postedAt).toLocaleDateString('en-GB')}</td>
                  <td data-label="Description">{line.description}</td>
                  <td data-label="Reference" className="tnum">{line.reference}</td>
                  <td data-label="Amount" className={`num ${credit ? 'money-positive' : 'money-negative'}`}>
                    {credit ? '+' : '−'} <Money amount={line.amount} currency={account.currency} />
                  </td>
                  <td data-label="Balance" className="num"><Balance amount={line.balanceAfter} currency={account.currency} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </Panel>
  );
}
