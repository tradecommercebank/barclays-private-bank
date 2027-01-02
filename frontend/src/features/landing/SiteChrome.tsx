import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '../../lib/brand';
import { CookieBanner } from '../../components/CookieBanner';
import { Icon } from '../../components/icons';
import './landing.css';

const NAV: [string, string][] = [
  ['Private Bank', '/#private-bank'],
  ['International Banking', '/#international-banking'],
  ['Digital services', '/#digital'],
  ['Insights', '/#insights'],
  ['Support and information', '/#important'],
];

const FOOTER_COLS: [string, [string, string][]][] = [
  [
    'Get in touch',
    [
      ['Contact us', '/contact'],
      ['Request a call back', '/contact'],
      ['Our services', '/#services'],
    ],
  ],
  [
    'Important information',
    [
      ['Important information', '/#important'],
      ['Digital services', '/#digital'],
      ['Insights', '/#insights'],
    ],
  ],
  [
    'Support',
    [
      ['Log in', '/support-and-information/log-in'],
      ['Private Bank online', '/login'],
      ['Premier Wealth Management', '/#premier-wealth'],
    ],
  ],
];

const LEGAL: string[] = [
  'Barclays offers private and overseas banking, credit and investment solutions to its clients through Barclays Bank PLC and its subsidiary companies. Barclays Bank PLC is authorised by the Prudential Regulation Authority and regulated by the Financial Conduct Authority and the Prudential Regulation Authority (Financial Services Register No. 122702) and is a member of the London Stock Exchange and Aquis. Registered in England. Registered No. 1026167. Registered Office: 1 Churchill Place, London E14 5HP.',
  'Barclays Bank PLC, Jersey Branch has its principal business address in Jersey at 13 Library Place, St Helier, Jersey and is regulated by the Jersey Financial Services Commission. Barclays Bank PLC, Isle of Man Branch has its principal business address in the Isle of Man at Eagle Court, 25 Circular Road, Douglas, Isle of Man and is licensed by the Isle of Man Financial Services Authority. Barclays Bank PLC, Guernsey Branch has its principal place of business at St Julian’s Court, St Julian’s Avenue, St Peter Port, Guernsey, and is licensed by the Guernsey Financial Services Commission for Banking, Lending, Credit & Finance and Investment Business.',
  'Barclays Europe SE, trading as Barclays Private Bank, is regulated by the Central Bank of Ireland. Registered in Ireland. Registered Office: One Molesworth Street, Dublin 2, Ireland, D02 RF29. Registered Number: 396330. VAT Number: IE4524196D. Calls are recorded in line with our legal and regulatory obligations, and for quality and monitoring purposes.',
  'Barclays Bank (Suisse) SA is a bank registered in Switzerland and regulated and supervised by the Swiss Financial Market Supervisory Authority FINMA. Registered No. CHE-106.002.386. Registered Office: Chemin de Grange-Canal 18-20, 1224 Chêne-Bougeries, Switzerland. Registered branch: Beethovenstrasse 19, 8002 Zürich, Switzerland. Registered VAT No. CHE-106.002.386. Barclays Bank (Suisse) SA is a subsidiary of Barclays Bank PLC.',
  'In the Principality of Monaco, Barclays Bank PLC operates through a branch which is duly authorised and falls under the dual supervision of the Monegasque regulator ‘Commission de Contrôle des Activités Financières’ (with regards to investment services) and the French regulator ‘Autorité de Contrôle Prudentiel et de Résolution’ (in respect of banking & credit services and prudential supervision). The registered office of Barclays Bank PLC Monaco branch is located at 31 avenue de La Costa, MC 98000 Monaco. Barclays Bank PLC Monaco branch is also registered with the Monaco Trade and Industry Registry under No. 68 S 01191. VAT No. FR 40 00002674 9.',
  'Barclays Bank PLC (DIFC Branch) (Registered No. 0060) is regulated by the Dubai Financial Services Authority. Barclays Bank PLC (DIFC Branch) may only undertake the financial services activities that fall within the scope of its existing DFSA licence. Principal place of business: Private Bank, Dubai International Financial Centre, The Gate Village Building No. 10, Level 6, PO Box 506674, Dubai, UAE. This information has been distributed by Barclays Bank PLC (DIFC Branch). Certain products and services are only available to Professional Clients as defined by the DFSA.',
  'Barclays Bank Plc (Incorporated in England and Wales) (Reg. No: 2018/599243/10) is an authorised financial services provider under the Financial Advisory and Intermediary Services Act (FSP 50570) in South Africa and a licensed representative office of a foreign bank under the Banks Act, 1990. Barclays Bank PLC has its principal place of business in South Africa, at Workshop 17 – Hyde Park Corner, 1st Floor, North Tower Square, 6th Road, Hyde Park, Johannesburg, 2196.',
  'Barclays Bank PLC Singapore Branch is a licenced bank in Singapore and is regulated by the Monetary Authority of Singapore. Registered in Singapore. Registered No. S73FC2302A. Registered Office: 10 Marina Boulevard, #25-01, Marina Bay Financial Centre Tower 2, Singapore 018983.',
  'Barclays Bank PLC, India branch (FCRN F01106) is regulated for its banking business and as authorized dealer by Reserve Bank of India and is registered with the Securities and Exchange Board of India as merchant banker and banker to an issue. Its principal place of business in India is at Level 32 and 33 (3301 A), Altimus, Worli Estate, Pandurang Budhkar Marg, Worli, Mumbai 400018, India. Transactions, products and services as offered from time to time are subject to the applicable laws and regulations of India. Website: www.barclays.in.',
];

/** Shared public-site header, footer and cookie notice for landing, log in and contact pages. */
export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <div className="site">
      <header className="site-head">
        <div className="site-container">
          <div className="site-head-top">
            <Link className="site-logo" to="/" aria-label={BRAND.name}>
              <img src="/logo-dark.svg" alt={BRAND.name} />
            </Link>
            <div className="site-head-actions">
              <Link className="site-contact" to="/contact">
                <Icon name="phone" size={18} />
                <span>Contact us</span>
              </Link>
              <Link className="site-login" to="/support-and-information/log-in">Log in</Link>
            </div>
          </div>
          <nav className="site-nav" aria-label="Main">
            {NAV.map(([label, to]) => (
              <Link key={to} to={to}>{label}</Link>
            ))}
          </nav>
        </div>
      </header>

      {children}

      <footer className="site-foot">
        <div className="site-container">
          <div className="site-foot-grid">
            {FOOTER_COLS.map(([title, links]) => (
              <div className="site-foot-col" key={title}>
                <h4>{title}</h4>
                {links.map(([label, to]) => (
                  <Link key={label} to={to}>{label}</Link>
                ))}
              </div>
            ))}
          </div>
          <div className="site-legal">
            {LEGAL.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <p className="site-copy">Copyright © {new Date().getFullYear()} Barclays Bank Plc · Barclays Bank (Suisse) SA, Beethovenstrasse 19, 8002 Zürich, Switzerland · https://{BRAND.website}</p>
        </div>
      </footer>

      <CookieBanner />
    </div>
  );
}
