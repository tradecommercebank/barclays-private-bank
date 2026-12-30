import { Link } from 'react-router-dom';
import { Icon, IconName } from '../../components/icons';
import { BRAND } from '../../lib/brand';
import { HeroArt } from './HeroArt';
import { SiteChrome } from './SiteChrome';

type Card = { icon: IconName; title: string; text: string };

const SERVICES: Card[] = [
  {
    icon: 'building',
    title: 'Private Bank',
    text: 'For some of the world\u2019s most influential individuals and their families, alongside Trusts, Charities and Family Offices. An investment portfolio of at least \u00a33 million (or local currency equivalent) in the UK, or at least \u00a35 million to invest in other jurisdictions.',
  },
  {
    icon: 'exchange',
    title: 'International Banking',
    text: 'For international clients, expats and those moving to the UK. Live internationally or be a foreign national in the UK, with \u00a3100,000 (or local currency equivalent) in savings and/or investments.',
  },
  {
    icon: 'compass',
    title: 'Premier Wealth Management',
    text: 'Financial planning, advice and investing services to support your financial goals \u2014 whether you are thinking about retirement, supporting your family, or making sure your money works as hard as possible.',
  },
];

const DIGITAL: Card[] = [
  {
    icon: 'bolt',
    title: 'Online services',
    text: 'Access your bank accounts and investments, anytime and anywhere, with safe, secure and simple-to-use online banking.',
  },
  {
    icon: 'ledger',
    title: 'The Barclays app',
    text: 'Check balances, move money and review statements from your phone. Every entry carries its running balance, derived from an append-only ledger.',
  },
  {
    icon: 'lock',
    title: 'Secure by design',
    text: 'Short-lived access tokens, Argon2id password hashes, and a sign-in that locks temporarily after repeated failed attempts.',
  },
];

const FAQ: [string, string][] = [
  ['How do I open an account?', 'Choose \u201cOpen an Account\u201d, register with an email address and a password of at least 12 characters with a letter and a number, then open an account in the currency you want from your dashboard.'],
  ['What are the minimum balances?', 'Minimum balance requirements may vary by region, product and service. Private Bank clients typically hold \u00a33 million in the UK or \u00a35 million in other jurisdictions; International Banking clients hold \u00a3100,000.'],
  ['Are there transfer limits?', 'A transfer can use your available balance plus any arranged overdraft on the source account. Both accounts must be in the same currency.'],
  ['What fees apply?', 'Fees vary by account type and service tier. Speak to your relationship manager for a full schedule.'],
  ['When is support available?', 'Our teams are available Sunday to Thursday, 9:00 to 18:00.'],
];

function CardGrid({ items, className }: { items: Card[]; className: string }) {
  return (
    <div className={`lp-grid ${className}`}>
      {items.map((c) => (
        <article className="lp-card" key={c.title}>
          <span className="lp-card-icon">
            <Icon name={c.icon} />
          </span>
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

/** Public landing page. */
export function Landing() {
  return (
    <SiteChrome>
      <div className="lp">
        <section className="lp-hero">
          <div className="lp-container lp-hero-inner">
            <div className="lp-hero-copy">
              <span className="lp-eyebrow">{BRAND.name}</span>
              <h1>
                Private Bank and <span className="accent">Wealth Management</span>
              </h1>
              <p>
                Barclays offers a comprehensive range of investment, banking, lending and wealth
                advisory services for clients in the UK and internationally. To discover how we can
                help you protect and grow your wealth, please choose from the options below.
              </p>
              <div className="lp-cta">
                <Link className="lp-btn lp-btn-primary lp-btn-lg" to="/contact">
                  Contact us
                </Link>
                <Link className="lp-btn lp-btn-outline lp-btn-lg" to="/login">
                  Internet Banking Login
                </Link>
              </div>
            </div>
            <HeroArt />
          </div>
        </section>

        <section className="lp-section" id="services">
          <div className="lp-container">
            <Heading
              eyebrow="Our services"
              title="Choose the service that fits your circumstances"
              intro="Serving some of the world\u2019s most influential individuals and their families, alongside Trusts, Charities and Family Offices, our global Private Bank can help you protect and grow your wealth."
            />
            <CardGrid items={SERVICES} className="lp-grid-3" />
          </div>
        </section>

        <section className="lp-section lp-dark" id="experts">
          <div className="lp-container">
            <div className="lp-heading">
              <span className="lp-eyebrow">Our experts</span>
              <h2>Discuss your financial needs with our experts</h2>
              <p>Speak to one of our teams to find out how we can help you achieve your goals.</p>
            </div>
            <figure className="lp-quote">
              <blockquote>
                Investments can fall as well as rise in value. Your capital may be at risk.
              </blockquote>
              <figcaption>Speak to your relationship manager before any decision is taken.</figcaption>
            </figure>
            <div className="lp-cta lp-cta-center">
              <Link className="lp-btn lp-btn-outline lp-btn-lg" to="/contact">
                Contact us
              </Link>
            </div>
          </div>
        </section>

        <section className="lp-section lp-alt" id="digital">
          <div className="lp-container">
            <Heading
              eyebrow="Digital services"
              title="Flexible banking on the move"
              intro="Access your bank accounts and investments, anytime and anywhere, with our safe, secure and simple-to-use online services and mobile app."
            />
            <CardGrid items={DIGITAL} className="lp-grid-3" />
          </div>
        </section>

        <section className="lp-section" id="info">
          <div className="lp-container">
            <Heading
              eyebrow="Important information"
              title="Before you apply"
              intro="Minimum balance requirements may vary by region, product and service."
            />
            <p className="lp-note">
              1. Minimum balance requirements may vary by region, product and service. 2. Investments
              can fall as well as rise in value. Your capital may be at risk.
            </p>
          </div>
        </section>

        <section className="lp-section lp-alt" id="faq">
          <div className="lp-container">
            <Heading
              eyebrow="Questions"
              title="Frequently asked questions"
              intro="A few things clients ask us most often."
            />
            <div className="lp-faq">
              {FAQ.map(([q, a]) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </div>
    </SiteChrome>
  );
}


