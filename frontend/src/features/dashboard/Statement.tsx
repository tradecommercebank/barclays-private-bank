import { useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Balance, Button, EmptyState, Money, Notice, Panel, Skeleton } from '../../components/ui';
import { accountApi } from '../../lib/services';

type Filter = 'ALL' | 'CREDIT' | 'DEBIT';

/** Paged ledger statement for one account: 50 entries per page, oldest first. */
export function Statement({ accountId, currency, onTransfer }: {
  accountId: string; currency: string; onTransfer: () => void;
}) {
  const [filter, setFilter] = useState<Filter>('ALL');
  const query = useInfiniteQuery({
    queryKey: ['statement', accountId],
    queryFn: ({ pageParam }) => accountApi.statement(accountId, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });

  const lines = query.data?.pages.flatMap((p) => p.items) ?? [];
  const shown = lines.filter((l) => filter === 'ALL' || l.direction === filter);

  return (
    <Panel
      title="Transaction History"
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
      {query.isLoading && <div className="panel-body"><Skeleton lines={6} label="Loading statement" /></div>}
      {query.isError && (
        <div className="panel-body stack">
          <Notice kind="error">The statement could not be loaded.</Notice>
          <Button variant="secondary" onClick={() => query.refetch()}>Try again</Button>
        </div>
      )}
      {query.data && lines.length === 0 && (
        <EmptyState icon="history" title="No transactions yet"
          message="No transactions are recorded for this account. Entries appear here as soon as money moves."
          action={<Button onClick={onTransfer}>Make a transfer</Button>} />
      )}
      {lines.length > 0 && shown.length === 0 && (
        <EmptyState icon="history" title="No matching entries" message="None of the loaded entries match this filter."
          action={<Button variant="secondary" onClick={() => setFilter('ALL')}>Show all</Button>} />
      )}
      {shown.length > 0 && (
        <table className="table statement">
          <thead>
            <tr>
              <th>Date &amp; Time</th><th>Reference</th><th>Type</th>
              <th className="num">Amount</th><th className="num">Balance</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((line) => {
              const credit = line.direction === 'CREDIT';
              return (
                <tr key={line.entryId}>
                  <td data-label="Date" className="tnum">{new Date(line.postedAt).toLocaleString('en-GB')}</td>
                  <td data-label="Reference" className="tnum">{line.transactionId.slice(0, 8).toUpperCase()}</td>
                  <td data-label="Type">{credit ? 'Credit' : 'Debit'}</td>
                  <td data-label="Amount" className={`num ${credit ? 'money-positive' : 'money-negative'}`}>
                    {credit ? '+' : '−'} <Money amount={line.amount} currency={currency} />
                  </td>
                  <td data-label="Balance" className="num"><Balance amount={line.runningBalance} currency={currency} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      {query.hasNextPage && (
        <div className="panel-body load-more">
          <Button variant="secondary" loading={query.isFetchingNextPage} onClick={() => query.fetchNextPage()}>
            Load newer entries
          </Button>
        </div>
      )}
    </Panel>
  );
}
