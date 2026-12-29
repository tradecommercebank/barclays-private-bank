import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import CallbackLink from '../../components/CallbackRequestModal';
import { DemoBanner } from '../../components/ui';
import { BRAND } from '../../lib/brand';
import './landing.css';

const NAV = [
  ['Why us', 'why'], ['Services', 'services'], ['Digital banking', 'digital'], ['Security', 'security'], ['FAQ', 'faq'],
] as const;

const COLUMNS: [string, [string, string][]][] = [
  ['Banking', [['Sign in', '/login'], ['Open a demo account', '/register'], ['Digital banking', '/#digital']]],
  ['Services', [['Wealth planning', '/#services'], ['Investment advisory', '/#services'], ['Foreign exchange', '/#services']]],
  ['Support', [['Contact us', '/contact'], ['Questions', '/#faq'], ['Security', '/#security']]],
];

/** Shared public-site header and footer. */
export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <div className="lp">
      <DemoBanner />
      <div className="lp-utility">
        <div className="lp-container lp-utility-inner">
          <CallbackLink />
          <Link to="/contact">Contact</Link>
        </div>
      </div>

      <header className="lp-header">
        <div className="lp-container lp-header-inner">
          <Link to="/" className="lp-logo-link"><img src="/logo.svg" alt={BRAND.name} className="lp-logo" /></Link>
          <nav className="lp-nav" aria-label="Sections">
            {NAV.map(([label, id]) => <a key={id} href={`/#${id}`}>{label}</a>)}
          </nav>
          <Link className="lp-btn lp-btn-primary lp-header-cta" to="/login">
            <span><span className="hide-sm">Internet Banking </span>Login</span>
          </Link>
        </div>
      </header>

      <main>{children}</main>

      <footer className="lp-footer">
        <div className="lp-container lp-footer-grid">
          <div className="lp-foot-brand">
            <img src="/logo.svg" alt={BRAND.name} className="lp-foot-logo" />
            <p>A demonstration of private internet banking on a double-entry ledger.</p>
            <p>{BRAND.email}<br />Support hours (illustrative): Sunday to Thursday, 9:00 to 18:00</p>
          </div>
          {COLUMNS.map(([title, links]) => (
            <div className="lp-foot-col" key={title}>
              <h4>{title}</h4>
              {links.map(([label, to]) => to.includes('#')
                ? <a key={label} href={to}>{label}</a>
                : <Link key={label} to={to}>{label}</Link>)}
            </div>
          ))}
        </div>
        <div className="lp-container lp-smallprint">
          <p><strong>{BRAND.name} demonstration build.</strong> This is a fictional institution. It is not a bank,
            holds no licence, is not authorised or supervised by any regulator, and is not covered by any deposit
            protection scheme. No product or service described here is offered to the public.</p>
          <p>Balances, figures, quotations and statistics are illustrative and do not describe any real institution.
            Nothing on this site is financial, investment, tax or legal advice.</p>
        </div>
        <div className="lp-foot-bar">
          <div className="lp-container">© {new Date().getFullYear()} {BRAND.name} demonstration build</div>
        </div>
      </footer>
    </div>
  );
}
