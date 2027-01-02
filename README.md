# Barclays Private Bank — site and online banking

A frontend-only recreation of the Barclays Private Bank website with a working Private Bank
online dashboard for the client David S. Cook, and an administration area where every client
record can be read and changed.

There is no server to run: sign-in, accounts, transfers, statements and call-back requests all
live in the browser's localStorage, seeded automatically on first visit.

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
npm run preview    # or npm test for the unit tests
```

From the repository root, `nomask.json` starts the site with `npm --prefix frontend run dev` on port 5173.

## Sign in

| Role | Account number | Password |
|------|----------------|----------|
| Client — David S. Cook | `40 1182 7742` | `cook2027` |
| Administrator | `ADMIN-01` | `admin2027` |

Both are listed on the sign-in page with "Use client" / "Use admin" buttons. Account numbers are
matched without spaces, so `4011827742` works too.

## What is in it

- **Public site** (`/`): private banking landing page, log-in chooser
  (`/support-and-information/log-in`) and contact page (`/contact`) with a call-back form.
- **Sign in** (`/login`): account number and password issued by the bank. There is no
  self-registration (`/register` redirects to `/login`).
- **Client dashboard** (`/dashboard`): account summary with balances per currency, recent
  activity, fund transfers between own accounts in the same currency (with validation and
  references), transaction history per account with running balance, profile and contact.
- **Administration** (`/admin`): an overview with totals, clients, open call-backs and
  recent transactions; client records with full read/write (create, edit, delete),
  accounts (add, edit, close, delete; a balance change posts a "Balance adjustment" entry),
  posting a single credit or debit, online banking account number and password generation,
  and call-back requests sent from the contact form (mark handled or remove).

Links to destinations outside this site were removed; they still look like buttons or links of
the real site but deliberately go nowhere. All working links stay inside the app.

## Data

- `pb.bank.v1` in localStorage holds clients, accounts, transactions, users and call-back
  requests. Clearing site data resets it to the seeded David S. Cook records.
- `pb.session.v1` holds the signed-in session.
- `pb.cookie-consent` remembers the public cookie notice choice.
- No environment variables are needed for the site. It is a static single-page app and can be
  hosted on any static host (for example Vercel, with root directory `frontend`).

## Structure

```
frontend/
├── public/                 logos, images, favicon
└── src/
    ├── lib/                bankStore.ts (data), auth.ts (session), money/format helpers
    ├── components/         shared UI, icons, call-back form, dead links
    ├── features/
    │   ├── landing/        Landing, LogIn chooser, SiteChrome header/footer
    │   ├── auth/           LoginPage
    │   ├── dashboard/      client dashboard pages and statement
    │   ├── admin/          admin shell, clients list, client editor, call-backs
    │   └── contact/        shared contact content, public contact page
    └── styles/             design tokens and global styles
```

## Legacy backend

`backend/` still contains the original Java 21 / Spring Boot ledger-core banking engine
(double-entry ledger, transfers, JWT auth, PostgreSQL). The frontend no longer calls it. Its
deployment notes, docker-compose and Render blueprint are kept for reference; the frontend
does not call it. Backend environment variables, if ever run: `DB_URL`, `DB_USERNAME`,
`DB_PASSWORD`, `CORS_ORIGINS`, `SEED_ENABLED`.

Released under the MIT License. See [`LICENSE`](LICENSE).
