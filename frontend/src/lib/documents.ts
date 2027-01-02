import { jsPDF } from 'jspdf';
import type { AccountSummary, BankAccount, BankTransaction, ClientRecord, StatementMonth } from './bankStore';
import { accountIban, statementEntries } from './bankStore';
import { formatMoney } from './money';
import { BRAND } from './brand';

/* ---------- shared helpers ---------- */

function localDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function csvCell(value: string): string {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

function triggerDownload(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 3000);
}

function csvDownload(filename: string, rows: string[][]): void {
  const content = `\uFEFF${rows.map((r) => r.map(csvCell).join(',')).join('\r\n')}`;
  triggerDownload(filename, new Blob([content], { type: 'text/csv;charset=utf-8' }));
}

function pdfSafe(value: string): string {
  return value
    .replace(/\u2212/g, '-')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022/g, '*')
    .replace(/\u00A0/g, ' ');
}

function shortNumber(account: Pick<BankAccount, 'number'>): string {
  return account.number.replace(/\s+/g, '');
}

function last4(account: Pick<BankAccount, 'number'>): string {
  return account.number.replace(/\D/g, '').slice(-4);
}

function typeLabel(tx: Pick<BankTransaction, 'direction'>): string {
  return tx.direction === 'CREDIT' ? 'Credit' : 'Debit';
}

function statusLabel(tx: Pick<BankTransaction, 'status'>): string {
  if (tx.status === 'PENDING') return 'Pending';
  if (tx.status === 'POSTED') return 'Posted';
  return 'Settled';
}

function signedMoney(tx: Pick<BankTransaction, 'direction' | 'amount' | 'currency'>): string {
  return `${tx.direction === 'CREDIT' ? '+' : '-'} ${formatMoney(tx.amount, tx.currency)}`;
}

function clientAddressLines(client: ClientRecord): string[] {
  const lines = [
    `${client.title} ${client.firstName} ${client.lastName}`.trim(),
    client.addressLine1,
    client.addressLine2,
    [client.postalCode, client.city].filter(Boolean).join(' '),
    client.country,
  ];
  return lines.map((l) => l.trim()).filter(Boolean);
}

/* ---------- CSV ---------- */

export function exportTransactionsCsv(
  client: ClientRecord,
  account: BankAccount,
  transactions: BankTransaction[],
): void {
  const rows: string[][] = [
    ['Date', 'Reference', 'Description', 'Type', 'Amount', 'Currency', 'Status', 'Balance after'],
    ...transactions.map((tx) => [
      localDate(tx.postedAt),
      tx.reference,
      tx.description,
      typeLabel(tx),
      tx.amount,
      tx.currency,
      statusLabel(tx),
      tx.balanceAfter,
    ]),
  ];
  csvDownload(`transactions-${account.currency}-${shortNumber(account)}.csv`, rows);
  void client;
}

export function downloadStatementCsv(client: ClientRecord, account: BankAccount, month: StatementMonth): void {
  const entries = statementEntries(account.id, month.key);
  const rows: string[][] = [
    ['Barclays Private Bank - Account statement'],
    ['Account holder', `${client.title} ${client.firstName} ${client.lastName}`.trim()],
    ['Account', account.name],
    ['Account number', account.number],
    ['IBAN', accountIban(account)],
    ['Currency', account.currency],
    ['Period', month.label],
    ['Opening balance', month.opening],
    ['Closing balance', month.closing],
    [],
    ['Date', 'Reference', 'Description', 'Type', 'Amount', 'Currency', 'Status', 'Balance after'],
    ...entries.map((tx) => [
      localDate(tx.postedAt),
      tx.reference,
      tx.description,
      typeLabel(tx),
      tx.amount,
      tx.currency,
      statusLabel(tx),
      tx.balanceAfter,
    ]),
  ];
  csvDownload(`statement-${month.key}-${account.currency}-${last4(account)}.csv`, rows);
}

/* ---------- PDF: statement ---------- */

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 46;
const RIGHT = PAGE_W - MARGIN;

function pdfHeader(doc: jsPDF, subtitle: string): number {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(26, 33, 66);
  doc.text('BARCLAYS PRIVATE BANK', MARGIN, 52);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(90, 95, 105);
  doc.text('Barclays Bank (Suisse) SA', RIGHT, 40, { align: 'right' });
  doc.text('Beethovenstrasse 19', RIGHT, 51, { align: 'right' });
  doc.text('8002 Zurich, Switzerland', RIGHT, 62, { align: 'right' });

  doc.setDrawColor(0, 109, 227);
  doc.setLineWidth(1.5);
  doc.line(MARGIN, 74, RIGHT, 74);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.setTextColor(26, 33, 66);
  doc.text(pdfSafe(subtitle), MARGIN, 104);

  return 122;
}

function pdfFooter(doc: jsPDF): void {
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i += 1) {
    doc.setPage(i);
    doc.setDrawColor(210, 214, 222);
    doc.setLineWidth(0.6);
    doc.line(MARGIN, PAGE_H - 52, RIGHT, PAGE_H - 52);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(105, 110, 120);
    doc.text('Barclays Bank (Suisse) SA - Beethovenstrasse 19, 8002 Zurich, Switzerland', MARGIN, PAGE_H - 38);
    doc.text(BRAND.email, MARGIN, PAGE_H - 28);
    doc.text(`Page ${i} of ${pages}`, RIGHT, PAGE_H - 28, { align: 'right' });
  }
}

function tableHeader(doc: jsPDF, y: number): number {
  doc.setFillColor(26, 33, 66);
  doc.rect(MARGIN, y, RIGHT - MARGIN, 18, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text('DATE', MARGIN + 6, y + 12);
  doc.text('DESCRIPTION', 108, y + 12);
  doc.text('REFERENCE', 292, y + 12);
  doc.text('TYPE', 390, y + 12);
  doc.text('AMOUNT', 492, y + 12, { align: 'right' });
  doc.text('BALANCE', RIGHT - 6, y + 12, { align: 'right' });
  return y + 18;
}

export function downloadStatementPdf(client: ClientRecord, account: BankAccount, month: StatementMonth): void {
  const entries = statementEntries(account.id, month.key);
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  let y = pdfHeader(doc, 'Account statement');

  // Client and account blocks
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(110, 115, 125);
  doc.text('ACCOUNT HOLDER', MARGIN, y);
  doc.text('ACCOUNT', 330, y);
  y += 12;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(35, 40, 50);
  const address = clientAddressLines(client);
  address.forEach((line, i) => doc.text(pdfSafe(line), MARGIN, y + i * 12));
  const acctLines = [
    account.name,
    `A/C ${account.number}`,
    `IBAN ${accountIban(account)}`,
    `${account.type} account - ${account.currency}`,
  ];
  acctLines.forEach((line, i) => doc.text(pdfSafe(line), 330, y + i * 12));
  y += Math.max(address.length, acctLines.length) * 12 + 9;

  doc.setDrawColor(222, 226, 232);
  doc.setLineWidth(0.6);
  doc.line(MARGIN, y, RIGHT, y);
  y += 16;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(26, 33, 66);
  doc.text(`Statement period: ${pdfSafe(month.label)}`, MARGIN, y);
  doc.setFont('helvetica', 'normal');
  doc.text(`Closing balance: ${pdfSafe(formatMoney(month.closing, account.currency))}`, RIGHT, y, { align: 'right' });
  y += 13;
  doc.setTextColor(75, 80, 92);
  doc.text(`Opening balance: ${pdfSafe(formatMoney(month.opening, account.currency))}`, MARGIN, y);
  doc.text(`Entries: ${entries.length}`, RIGHT, y, { align: 'right' });
  y += 18;

  y = tableHeader(doc, y);
  let banded = false;
  const bottomLimit = PAGE_H - 74;

  for (const tx of entries) {
    const desc = doc.splitTextToSize(pdfSafe(tx.description), 170) as string[];
    const ref = doc.splitTextToSize(pdfSafe(tx.reference), 86) as string[];
    const lines = Math.max(desc.length, ref.length, 1);
    const rowH = lines * 10 + 8;
    if (y + rowH > bottomLimit) {
      doc.addPage();
      y = pdfHeader(doc, 'Account statement (continued)');
      y = tableHeader(doc, y);
      banded = false;
    }
    if (banded) {
      doc.setFillColor(245, 246, 249);
      doc.rect(MARGIN, y, RIGHT - MARGIN, rowH, 'F');
    }
    banded = !banded;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    doc.setTextColor(55, 60, 70);
    doc.text(localDate(tx.postedAt), MARGIN + 6, y + 12);
    desc.forEach((line, i) => doc.text(line, 108, y + 12 + i * 10));
    ref.forEach((line, i) => doc.text(line, 292, y + 12 + i * 10));
    doc.text(typeLabel(tx), 390, y + 12);
    doc.setTextColor(tx.direction === 'CREDIT' ? 10 : 60, tx.direction === 'CREDIT' ? 90 : 50, tx.direction === 'CREDIT' ? 60 : 60);
    doc.text(pdfSafe(signedMoney(tx)), 492, y + 12, { align: 'right' });
    doc.setTextColor(45, 50, 60);
    doc.text(pdfSafe(formatMoney(tx.balanceAfter, account.currency)), RIGHT - 6, y + 12, { align: 'right' });
    doc.setDrawColor(228, 231, 236);
    doc.setLineWidth(0.4);
    doc.line(MARGIN, y + rowH, RIGHT, y + rowH);
    y += rowH;
  }

  if (entries.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 105, 115);
    doc.text('No posted entries in this period.', MARGIN + 6, y + 16);
    y += 28;
  }

  y += 14;
  if (y > PAGE_H - 110) {
    doc.addPage();
    y = 80;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(26, 33, 66);
  doc.text(`Closing balance: ${pdfSafe(formatMoney(month.closing, account.currency))}`, RIGHT, y, { align: 'right' });
  y += 14;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(105, 110, 120);
  doc.text('This statement is issued by Barclays Bank (Suisse) SA and reflects posted entries only.', MARGIN, y);

  pdfFooter(doc);
  doc.save(`statement-${month.key}-${account.currency}-${last4(account)}.pdf`);
}

/* ---------- PDF: certificate of balance ---------- */

export function downloadCertificatePdf(
  client: ClientRecord,
  account: BankAccount,
  summary: Pick<AccountSummary, 'balance' | 'available' | 'overdraft'>,
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  let y = pdfHeader(doc, 'Certificate of balance');
  const today = new Date();
  const issued = today.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(70, 75, 85);
  doc.text(`Issued on ${issued}`, MARGIN, y);
  y += 26;

  const paragraph =
    `We, Barclays Bank (Suisse) SA, hereby certify that as at ${issued} the account named below is held with us by the account holder at the address shown, and that the balance on the account is as stated.`;
  const wrapped = doc.splitTextToSize(paragraph, RIGHT - MARGIN) as string[];
  doc.setTextColor(35, 40, 50);
  doc.text(wrapped, MARGIN, y);
  y += wrapped.length * 14 + 20;

  // Details box
  const boxH = 150;
  doc.setFillColor(246, 247, 250);
  doc.setDrawColor(216, 221, 230);
  doc.setLineWidth(0.7);
  doc.roundedRect(MARGIN, y, RIGHT - MARGIN, boxH, 4, 4, 'FD');

  const rows: [string, string][] = [
    ['Account holder', `${client.title} ${client.firstName} ${client.lastName}`.trim()],
    ['Account', `${account.name} - ${account.type}`],
    ['Account number', account.number],
    ['IBAN', accountIban(account)],
    ['Currency', account.currency],
  ];
  let ry = y + 22;
  for (const [label, value] of rows) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(110, 115, 125);
    doc.text(label.toUpperCase(), MARGIN + 14, ry);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(26, 33, 66);
    doc.text(pdfSafe(value), MARGIN + 150, ry);
    ry += 22;
  }
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(110, 115, 125);
  doc.text('BALANCE AT DATE OF ISSUE', MARGIN + 14, ry + 4);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(26, 33, 66);
  doc.text(pdfSafe(formatMoney(summary.balance, account.currency)), RIGHT - 14, ry + 6, { align: 'right' });
  y += boxH + 22;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(60, 65, 75);
  const avail = `Available balance: ${formatMoney(summary.available, account.currency)}${Number(summary.overdraft) > 0 ? ` (including an arranged overdraft of ${formatMoney(summary.overdraft, account.currency)})` : ''}.`;
  doc.text(pdfSafe(avail), MARGIN, y);
  y += 18;
  const note = doc.splitTextToSize(
    'This certificate is issued at the request of the account holder for banking and reference purposes. It reflects the position of the account on the date shown and does not constitute advice or an offer of credit.',
    RIGHT - MARGIN,
  ) as string[];
  doc.text(note, MARGIN, y);
  y += note.length * 13 + 34;

  if (y > PAGE_H - 150) {
    doc.addPage();
    y = 90;
  }
  doc.setDrawColor(190, 196, 208);
  doc.setLineWidth(0.7);
  doc.line(MARGIN, y, MARGIN + 190, y);
  y += 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(26, 33, 66);
  doc.text('For and on behalf of Barclays Bank (Suisse) SA', MARGIN, y);
  y += 14;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(75, 80, 92);
  doc.text('Authorised signatory', MARGIN, y);
  y += 13;
  doc.text('Beethovenstrasse 19, 8002 Zurich, Switzerland', MARGIN, y);

  pdfFooter(doc);
  doc.save(`certificate-of-balance-${account.currency}-${last4(account)}.pdf`);
}
