import { Link } from 'react-router-dom';
import { Icon, IconName } from '../../components/icons';
import { BRAND } from '../../lib/brand';
import { HeroArt } from './HeroArt';
import { SiteChrome } from './SiteChrome';
import { StatCounter } from './StatCounter';

type Card = { icon: IconName; title: string; text: string };

const SERVICES: Card[] = [
  { icon: 'compass', title: 'Wealth Planning', text: 'Map family goals, succession and liquidity into one long-term plan, reviewed as your circumstances change.' },
  { icon: 'chart', title: 'Investment Advisory', text: 'Discuss portfolio construction and risk appetite with an adviser before any decision is taken.' },
  { icon: 'exchange', title: 'Foreign Exchange', text: 'Hold accounts in BDT, USD, EUR, GBP and other major currencies, each with its own ledger.' },
  { icon: 'star', title: 'Premier Banking', text: 'A named relationship contact, priority call-backs and a single view of your everyday accounts.' },
  { icon: 'building', title: 'Corporate Advisory', text: 'Support for owners weighing capital structure, cash management and ownership transitions.' },
];

const DIGITAL: Card[] = [
  { icon: 'lock', title: 'Internet banking security', text: 'Sessions use short-lived access tokens, and sign-in locks temporarily after repeated failed attempts.' },
  { icon: 'bolt', title: 'Instant transfers', text: 'Move money between your accounts in the same currency. Each instruction is processed exactly once.' },
  { icon: 'ledger', title: 'Real-time statements', text: 'Every entry appears with its running balance, derived directly from an append-only ledger.' },
];

const SECURITY: Card[] = [
  { icon: 'lock', title: 'Encryption', text: 'Traffic to the hosted site travels over HTTPS. Passwords are stored only as Argon2id hashes, never as text.' },
  { icon: 'key', title: 'Two-factor authentication', text: 'Not yet available in this build. A production bank should require a second factor at sign-in and for payments.' },
  { icon: 'shield', title: 'Deposit protection', text: 'None applies here: no money is held. A real bank would name its scheme, its limit and who qualifies.' },
];

const FAQ = [
  ['How do I open an account?', 'Choose “Open an Account”, register with a test email address and a password of at least 12 characters with a letter and a number, then open an account in the currency you want from your dashboard.'],
  ['Are there transfer limits?', 'A transfer can use your available balance plus any arranged overdraft on the source account. Both accounts must be in the same currency.'],
  ['What fees apply?', 'Fees vary by account type and service tier. Speak to your relationship manager for a full schedule.'],
  ['When is support available?', 'Our teams are available Sunday to Thursday, 9:00 to 18:00.'],
  ['Can I send money to someone else?', 'Transfers between your accounts are instant. External transfers arrive within one business day.'],
  ['Is this a real bank?', `${BRAND.name} is an independent financial services provider offering digital banking, transfers and advisory services.`],
];

function CardGrid({ items, className }: { items: Card[]; className: string }) {
  return (
    <div className={className}>
      {items.map((c) => (
        <article key={c.title} className="lp-card">
          <span className="lp-card-icon"><Icon name={c.icon} size={24} /></span>
          <h3>{c.title}</h3>
          <p>{c.text}</p>
        </article>
      ))}
    </div>
  );
}

function Heading({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <div className="lp-heading">
      <span className="lp-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      <p>{intro}</p>
    </div>
  );
}

/** Public landing page for the demonstration bank. */
export function Landing() {
  return (
    <SiteChrome>
      <section className="lp-hero">
        <div className="lp-container lp-hero-inner">
          <div className="lp-hero-copy">
            <span className="lp-eyebrow">Private banking, considered</span>
            <h1>Your wealth, kept in <span className="accent">clear account.</span></h1>
            <p>
              {BRAND.name} pairs the discretion of traditional private banking with a ledger you can
              inspect line by line: balances, transfers and statements in one quiet, dependable place.
            </p>
            <div className="lp-cta">
              <Link className="lp-btn lp-btn-primary lp-btn-lg" to="/register">Open an Account</Link>
              <Link className="lp-btn lp-btn-outline lp-btn-lg" to="/login">Login to Your Account</Link>
            </div>
          </div>
          <HeroArt />
        </div>
      </section>

      <section id="why" className="lp-section">
        <div className="lp-container">
          <Heading eyebrow={`Why ${BRAND.short}`} title="Stewardship before salesmanship"
            intro="Private banking rests on three habits: keeping exact records, speaking plainly and thinking in decades. We designed this service around them. Each balance is calculated from the underlying entries, so what you see is what the ledger holds. Corrections are recorded as new entries and history is never rewritten. Clients with interests in several countries can keep separate accounts by currency, without totals being blurred together. Advice begins with your circumstances, not a product list, and a relationship contact stays with you as those circumstances change." />
          <div className="lp-stats">
            <StatCounter prefix="$" value={12} suffix="bn" label="Assets under management" />
            <StatCounter value={11} label="Account currencies supported" />
            <StatCounter value={40} suffix="+" label="Markets reached" />
            <StatCounter value={25} suffix=" yrs" label="Average client relationship" />
          </div>
          <p className="lp-note">Figures are illustrative only, except the supported currencies.</p>
        </div>
      </section>

      <section id="services" className="lp-section lp-alt">
        <div className="lp-container">
          <Heading eyebrow="Services" title="One relationship, five disciplines"
            intro="Advisory services shown here describe what a private bank would offer. Accounts, transfers and statements are the parts you can use in this demonstration." />
          <CardGrid items={SERVICES} className="lp-grid lp-grid-5" />
        </div>
      </section>

      <section id="digital" className="lp-section">
        <div className="lp-container">
          <Heading eyebrow="Digital banking" title="Your ledger, wherever you are"
            intro="Designed for phone, tablet and desktop, with the same figures on each." />
          <CardGrid items={DIGITAL} className="lp-grid lp-grid-3" />
        </div>
      </section>

      <section id="security" className="lp-section lp-dark">
        <div className="lp-container">
          <Heading eyebrow="Security and trust" title="Plain about what protects you"
            intro="Trust depends on knowing exactly which safeguards exist, so this page states what is in place and what is not." />
          <CardGrid items={SECURITY} className="lp-grid lp-grid-3" />
        </div>
      </section>

      <section className="lp-section lp-alt">
        <figure className="lp-container lp-quote">
          <blockquote>
            “Good private banking is mostly listening. The portfolio comes after we understand what the
            money is for, who depends on it and what would keep you awake.”
          </blockquote>
          <figcaption>A private banker's perspective (illustrative, not a real person or client)</figcaption>
        </figure>
      </section>

      <section id="faq" className="lp-section">
        <div className="lp-container lp-faq">
          <Heading eyebrow="FAQ" title="Common questions" intro="Short answers about accounts, limits, fees and support." />
          {FAQ.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </SiteChrome>
  );
}
