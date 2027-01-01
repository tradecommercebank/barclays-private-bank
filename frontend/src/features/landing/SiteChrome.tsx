import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '../../lib/brand';
import './landing.css';

/** ⬇️ EDIT THIS ONE LINE — your Swiss branch address. */
const SWISS_ADDRESS = ['Barclays Private Bank', 'Beethovenstrasse 19', '8002 Zürich, Switzerland'];

const NAV = [
  ['Services', 'services'],
  ['Our experts', 'experts'],
  ['Digital banking', 'digital'],
  ['Important information', 'info'],
] as const;

const COLUMNS: [string, [string, string][]][] = [
  [
    'Banking',
    [
      ['Log in', '/support-and-information/log-in'],
      ['Enquire about an account', '/register'],
      ['Digital banking', '/#digital'],
    ],
  ],
  [
    'Services',
    [
      ['Private Bank', '/#services'],
      ['International Banking', '/#services'],
      ['Premier Wealth Management', '/#services'],
    ],
  ],
  [
    'Support',
    [
      ['Contact us', '/contact'],
      ['Important information', '/#info'],
    ],
  ],
];

/** Shared public-site header and footer. */
export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="lp-utility">
        <div className="lp-container lp-utility-inner">
          <span>{SWISS_ADDRESS[2]}</span>
          <Link to="/contact">Contact</Link>
        </div>
      </div>

      <header className="lp-header">
        <div className="lp-container lp-header-inner">
          <Link className="lp-logo-link" to="/" aria-label={BRAND.name}>
            <img className="lp-logo" src="/logo.svg" alt={BRAND.name} />
          </Link>
          <nav className="lp-nav">
            {NAV.map(([label, id]) => (
              <Link key={id} to={`/#${id}`}>
                {label}
              </Link>
            ))}
          </nav>
          <Link className="lp-btn lp-btn-primary lp-header-cta" to="/support-and-information/log-in">
            Internet Banking Login
          </Link>
        </div>
      </header>

      {children}

      <footer className="lp-footer">
        <div className="lp-container">
          <div className="lp-footer-grid">
            <div className="lp-foot-brand">
              <img className="lp-foot-logo" src="/logo.svg" alt={BRAND.name} />
              <address>
                {SWISS_ADDRESS.map((line) => (
                  <span key={line}>
                    {line}
                    <br />
                  </span>
                ))}
              </address>
              <p>
                <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
              </p>
            </div>

            {COLUMNS.map(([title, links]) => (
              <div className="lp-foot-col" key={title}>
                <h4>{title}</h4>
                {links.map(([label, to]) => (
                  <Link key={label} to={to}>
                    {label}
                  </Link>
                ))}
              </div>
            ))}
          </div>

          <div className="lp-smallprint">
            <p>
              Barclays Private Bank is a trading name of Barclays Bank PLC. Barclays Bank PLC is
              authorised by the Prudential Regulation Authority and regulated by the Financial
              Conduct Authority and the Prudential Regulation Authority. Registered in England.
              Registered No. 1026167. Registered Office: 1 Churchill Place, London E14 5HP.
            </p>
            <p>Investments can fall as well as rise in value. Your capital may be at risk.</p>
          </div>

          <div className="lp-foot-bar">
            <span>
              © {new Date().getFullYear()} {BRAND.name} · {BRAND.disclaimer}
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}