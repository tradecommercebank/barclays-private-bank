/* ============================================================
   Barclays Private Bank — log in chooser
   Copy verbatim from privatebank.barclays.com/support-and-information/log-in
   ============================================================ */
import { SiteChrome } from './SiteChrome';
import './landing.css';

type Card = { title: string; body?: string; links: { label: string; href: string }[] };

const PBWM: Card[] = [
  {
    title: 'Private Bank clients in United Kingdom',
    body:
      'Our online service gives you secure and immediate access to all of your personal financial ' +
      'information held by Barclays UK, all in one place. This service is for clients with holdings ' +
      'in UK, Isle of Man and Jersey.',
    links: [
      { label: 'Log in with membership', href: 'https://bank.barclays.co.uk/olb/authlogin/loginAppContainer.do?mbrtyp=pbc#/identification' },
      { label: 'Log in with username', href: 'https://uksecure.barclayswealth.com/' },
    ],
  },
  {
    title: 'Private Bank clients in Singapore, Monaco, Switzerland and Europe',
    body:
      'View all of your wealth in one, convenient place – for those in Singapore, Monaco, ' +
      'Switzerland and Europe.',
    links: [{ label: 'Private Bank online', href: '/login' }],
  },
  {
    title: 'Private Clients in India',
    body: 'Private Clients in India can access and manage their accounts on dedicated platforms.',
    links: [{ label: 'Access your bank accounts', href: 'https://www.netbanking.barclays.in/B002/login.jsp' }],
  },
  {
    title: 'Barclays Wealth Management clients',
    body:
      'See your total wealth with us, including your banking and investment accounts – as well as ' +
      'the online banking service for your business.',
    links: [
      { label: 'Log in with membership', href: 'https://bank.barclays.co.uk/olb/authlogin/loginAppContainer.do?mbrtyp=pbc' },
      { label: 'Log in with username', href: 'https://uksecure.barclayswealth.com/' },
    ],
  },
  {
    title: 'iPortal / Barclays.Net',
    body: 'Access the Barclays.Net transactional banking platform.',
    links: [{ label: 'iPortal', href: 'https://iportal.barclays.com/olb/auth/login' }],
  },
  {
    title: 'Direct Investments',
    body:
      'Clients signed up to our Direct Investments platform can access potential transactions in ' +
      'illiquid investments and request introductions to Barclays Investment Bank and third-party ' +
      'providers for further information.',
    links: [{ label: 'Direct Investments', href: 'https://directinvestments.barclays.com/' }],
  },
];

const IB: Card[] = [
  {
    title: 'International Banking online banking',
    body:
      'Day to day banking – see all your accounts in one place, transfer money, pay bills, set up ' +
      'direct debits and more.',
    links: [{ label: 'Online banking log in', href: 'https://bank.barclays.co.uk/olb/authlogin/loginAppContainer.do?mbrtyp=wintc' }],
  },
  {
    title: 'International Banking online investment service',
    body:
      'Investment management – view and track your investment portfolio, move funds to your ' +
      'nominated accounts and more.',
    links: [{ label: 'Online investment service log in', href: 'https://www.wealthdirect.barclays/' }],
  },
];

function Group({ heading, cards }: { heading: string; cards: Card[] }) {
  return (
    <>
      <h2 className="pbl-h2">{heading}</h2>
      <div className="pbl-grid">
        {cards.map((c) => (
          <div className="pbl-card" key={c.title}>
            <h3>{c.title}</h3>
            {c.body && <p>{c.body}</p>}
            <div className="pbl-links">
              {c.links.map((l) => (
                <a key={l.label} href={l.href} rel="noopener noreferrer">
                  {l.label}
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export default function LogIn() {
  return (
    <SiteChrome>
      <div className="pbl">
        <div className="pbl-wrap">
          <h1>Log in</h1>
          <p className="pbl-lead">Select your banking platform and login</p>
          <Group heading="Private Bank and Wealth Management log in" cards={PBWM} />
          <Group heading="Barclays International Banking log in" cards={IB} />
        </div>
      </div>
    </SiteChrome>
  );
}
