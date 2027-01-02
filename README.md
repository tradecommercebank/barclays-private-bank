# Barclays Private Bank — site and online banking

A frontend-only recreation of the Barclays Private Bank website positioned in Switzerland, with
a working Private Bank online area for the client David S. Cook and an administration area with
full read/write access to client records and money.

There is no server to run: sign-in, accounts, payments, cards, payees, statements and call-back
requests live in the browser's localStorage, seeded automatically on first visit.

## Run it

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

Production build:

```bash
cd frontend
npm run build      # outputs frontend/dist
npm test           # unit tests (Vitest)
```

From the repository root, `nomask.json` starts the site with `npm --prefix frontend run dev` on port 5173.

## Sign in

| Role | Account number | Password |
|------|----------------|----------|
| Client — David S. Cook | `40 1182 7742` | `cook2027` |
| Administrator | `ADMIN-01` | `admin2027` |

Both are listed on the sign-in page with "Fill client" / "Fill admin" buttons. Account numbers are
matched without spaces, so `4011827742` works too.

## What is in it

- **Public site** (`/`): private banking landing page, log-in chooser
  (`/support-and-information/log-in`) and contact page (`/contact`) with a call-back form.
  Canonical URL, Open Graph and Twitter tags point to `https://privatebankbarclays.com`.
- **Sign in** (`/login`): account number and password issued by the bank. There is no
  self-registration (`/register` redirects to `/login`).
- **Client dashboard** (`/dashboard`) — seven sections:
  - **Overview**: total position per currency, each account with available, balance, held and
    pending, next five upcoming payments, last five transactions, Europe/Zurich "as at" time
    and a hide-balances toggle.
  - **Accounts**: list with IBAN, balance, available and pending; open another currency account;
    account history with filters (date, type, amount), running balance, CSV export, freeze
    account, recall same-day payments and dispute card payments.
  - **Payments**: Send money (own accounts, saved payee, new IBAN, Barclays client) with review
    screen and confirmation reference; FX conversion with live quote, spread and 30-second rate
    lock (T+0 today or T+2 spot); scheduled payments; Upcoming tab with scheduled payments,
    standing orders (skip next, cancel, new order) and payments in progress.
  - **Payees**: add payee with IBAN, BIC, bank and per-payment limit; 24-hour cooling period;
    delete only when no standing order or scheduled payment uses it.
  - **Cards**: one virtual debit card per account with freeze/unfreeze, monthly limit, replace
    card, recent authorisations, card payments with dispute (provisional credit and case).
  - **Documents**: monthly statements as PDF and CSV per account, plus a certificate of balance
    PDF.
  - **Profile & security**: name, address, phone, language, password change, active sessions
    and sign out everywhere.
  - Services: internal transfers instant, Barclays client transfers instant, external IBAN
    payments held until cut-off then posted, step-up password confirmation over CHF 5,000,
    per-transaction/daily/channel limits enforced in the store, pending vs posted vs settled.
- **Administration** (`/admin`): overview with totals, clients, open call-backs and recent
  transactions; client records with full read/write (create, edit, delete) including language
  and address; "Money & activity" tab with accounts (add, edit, delete; balance changes post an
  adjustment entry), full client ledger (post pending now, reverse with reason), payment limits,
  payees, cards and disputes (mark resolved), upcoming payments, documents, and credentials
  generation/editing; call-back requests (mark handled or remove).

## Data and domain

- `pb.bank.v2` in localStorage holds clients, accounts, transactions, users, payees, cards,
  authorisations, scheduled payments, standing orders, disputes, limits, sessions and call-back
  requests. Clearing site data resets it to the seeded David S. Cook records.
- `pb.session.v1` holds the signed-in session; `pb.cookie-consent` the public cookie notice
  choice; `pb.hide-balances` the overview balance-masking preference.
- Contact email `clientcare@privatebankbarclays.com`, website `privatebankbarclays.com`
  (`frontend/src/lib/brand.ts`).
- No environment variables are needed. It is a static single-page app and can be hosted on any
  static host (for example Vercel with root directory `frontend`, domain on Cloudflare DNS);
  see `DEPLOYMENT.md`.

## Structure

```
frontend/
├── public/                 logos, images, favicon
└── src/
    ├── lib/                bankStore.ts (money model & data), auth.ts, money.ts, documents.ts
    ├── components/         shared UI, icons, call-back form, cookie banner
    ├── features/
    │   ├── landing/        Landing, LogIn chooser, SiteChrome header/footer
    │   ├── auth/           LoginPage
    │   ├── dashboard/      Overview, Accounts, AccountHistory, Payments, Payees, Cards,
    │   │                   Documents, Profile, Contact
    │   ├── money/          shared money panels (payees, cards, upcoming, documents, limits,
    │   │                   admin ledger) and common money formatting
    │   ├── admin/          admin shell, overview, clients, client editor, call-backs
    │   └── contact/        shared contact content, public contact page
    └── styles/             design tokens and global styles
```

## Legacy backend

`backend/` still contains the original Java 21 / Spring Boot ledger-core banking engine
(double-entry ledger, transfers, JWT auth, PostgreSQL). The frontend no longer calls it. Its
deployment notes, docker-compose and Render blueprint are kept for reference. Backend
environment variables, if ever run: `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `CORS_ORIGINS`,
`SEED_ENABLED`.

Released under the MIT License. See [`LICENSE`](LICENSE).
