import { Button, EmptyState, Money, Panel } from '../../components/ui';
import {
  accountIban,
  accountSummary,
  statementMonths,
  useBank,
  type ClientRecord,
} from '../../lib/bankStore';
import {
  downloadCertificatePdf,
  downloadStatementCsv,
  downloadStatementPdf,
} from '../../lib/documents';

export function DocumentsPanel({ client }: { client: ClientRecord }) {
  const bank = useBank();
  const accounts = bank.accounts.filter((a) => a.clientId === client.id);

  if (accounts.length === 0) {
    return (
      <Panel>
        <EmptyState
          icon="document"
          title="No documents yet"
          message="Statements and certificates are produced for each account once the first account is opened."
        />
      </Panel>
    );
  }

  return (
    <div className="stack">
      {accounts.map((account) => {
        const months = statementMonths(account.id);
        return (
          <Panel key={account.id} title={account.name} actions={<span className="muted tnum">{account.currency}</span>}>
            <div className="stack">
              <div className="doc-account-meta">
                <span className="tnum">A/C {account.number}</span>
                <span className="tnum wrap-any">IBAN {accountIban(account)}</span>
                <span>{account.type} account</span>
              </div>

              <div>
                <h3 className="sub-title">Monthly statements</h3>
                {months.length === 0 ? (
                  <p className="muted">
                    No statements yet. A statement is produced for each month that has posted entries on this account.
                  </p>
                ) : (
                  <div className="table-scroll">
                    <table className="table stack-mobile">
                      <thead>
                        <tr>
                          <th scope="col">Period</th>
                          <th scope="col" className="num">Opening balance</th>
                          <th scope="col" className="num">Closing balance</th>
                          <th scope="col" className="num">Entries</th>
                          <th scope="col" className="num">Download</th>
                        </tr>
                      </thead>
                      <tbody>
                        {months.map((month) => (
                          <tr key={month.key}>
                            <td data-label="Period"><strong>{month.label}</strong></td>
                            <td data-label="Opening balance" className="num"><Money amount={month.opening} currency={account.currency} /></td>
                            <td data-label="Closing balance" className="num"><Money amount={month.closing} currency={account.currency} /></td>
                            <td data-label="Entries" className="num tnum">{month.count}</td>
                            <td data-label="Download" className="cell-action">
                              <div className="doc-actions">
                                <Button size="sm" variant="secondary" onClick={() => downloadStatementPdf(client, account, month)}>
                                  PDF
                                </Button>
                                <Button size="sm" variant="secondary" onClick={() => downloadStatementCsv(client, account, month)}>
                                  CSV
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="cert-block">
                <div>
                  <h3 className="sub-title">Certificate of balance</h3>
                  <p className="muted">
                    A signed PDF confirming the balance and IBAN as at today, for visa applications, property purchases and reference checks.
                  </p>
                </div>
                <Button
                  variant="secondary"
                  onClick={() => downloadCertificatePdf(client, account, accountSummary(account))}
                >
                  Download certificate (PDF)
                </Button>
              </div>
              <p className="muted">Certificates are issued for the position on the day they are downloaded.</p>
            </div>
          </Panel>
        );
      })}
    </div>
  );
}
