# Deployment Guide

The site is a static single-page app (React + Vite) in `frontend/`. There is no database or
API to deploy, and no environment variables are needed. Data (clients, accounts, transactions,
cards, payees, standing orders, limits, sessions) lives in each visitor's browser localStorage
(`pb.bank.v2`, session `pb.session.v1`) and is seeded on first visit.

Canonical URL and social tags in `frontend/index.html` point to `https://privatebankbarclays.com`
(Open Graph image `/img/pb-hero.jpg`). The contact email and footer legal line use the same
domain via `src/lib/brand.ts`.

## Build

```bash
cd frontend
npm install
npm run build      # outputs frontend/dist
```

## Host it

Any static host works. `frontend/vercel.json` is ready for Vercel:

1. Push the repository to GitHub.
2. In Vercel: **Add New → Project**, import the repository, and set the **Root Directory**
   to `frontend`. Vercel picks up the Vite framework, build command and `dist` output.
3. Deploy, and point the custom domain `privatebankbarclays.com` at it (DNS through
   Cloudflare). The rewrite sends every non-asset path to `index.html`, so routes such as
   `/login`, `/dashboard` and `/admin` work on refresh and direct links.

For Netlify, Cloudflare Pages or another host use build command `npm run build`, publish
directory `dist`, and add an SPA fallback rewriting all paths to `/index.html`.

## Local development

```bash
cd frontend
npm run dev        # http://localhost:5173
npm test           # unit tests (Vitest, incl. money model tests)
```

From the repository root, `nomask.json` runs `npm --prefix frontend run dev` on port 5173.

## Sign-in details

| Role | Account number | Password |
|------|----------------|----------|
| Client — David S. Cook | `40 1182 7742` | `cook2027` |
| Administrator | `ADMIN-01` | `admin2027` |

They are also shown on the sign-in page. Clearing the site's browser data restores the seeded
client records (statements and certificates are generated in the browser as PDF/CSV downloads).

## Legacy backend

`backend/` (Java 21 / Spring Boot / PostgreSQL ledger-core engine) and `docker-compose.yml`,
`render.yaml` are kept for reference only; the frontend no longer calls the API.
