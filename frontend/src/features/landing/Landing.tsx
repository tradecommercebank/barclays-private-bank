import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon, IconName } from '../../components/icons';
import { SiteChrome } from './SiteChrome';

type Card = { icon: IconName; title: string; text: string };

const SERVICES: Card[] = [
  {
    icon: 'building',
    title: 'Private Bank',
    text: 'Serving some of the world’s most influential individuals and their families, alongside Trusts, Charities and Family Offices, our global Private Bank can help if you:\n\n• Can establish an investment portfolio of at least £3 million (or local currency equivalent) in the UK, or\n• Have at least £5 million (or local currency equivalent) to invest in other jurisdictions.',
  },
  {
    icon: 'exchange',
    title: 'International Banking',
    text: 'For international clients, expats or those moving to the UK, our International Banking team are here to help make managing your wealth overseas simpler if you:\n\n• Live internationally or are a foreign national in the UK\n• Have £100,000 (or local currency equivalent) in savings and/or investments.',
  },
  {
    icon: 'compass',
    title: 'Premier Wealth Management',
    text: 'Financial planning, advice and investing services to support your financial goals. Whether you’re thinking about retirement, supporting your family, or ensuring your money works as hard as possible, we’re here to help you make confident decisions.',
  },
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

function Heading({
  eyebrow,
  title,
  intro,
}: {
  eyebrow?: string;
  title: string;
  intro?: ReactNode;
}) {
  return (
    <div className="lp-heading">
      {eyebrow ? <span className="lp-eyebrow">{eyebrow}</span> : null}
      <h2>{title}</h2>
      {intro ? <p>{intro}</p> : null}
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
              <h1>
                Private Bank and <span className="accent">Wealth Management</span>
              </h1>
              <div className="lp-cta">
                <Link className="lp-btn lp-btn-primary lp-btn-lg" to="/contact">
                  Contact us
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="lp-section" id="services">
          <div className="lp-container">
            <Heading
              title="Our services"
              intro={
                <>
                  Barclays offers a comprehensive range of investment, banking, lending and wealth
                  advisory services for clients in the UK and internationally
                  <sup>
                    <a href="#info">(1)</a>
                  </sup>
                  . To discover how we can help you protect and grow your wealth, please choose from
                  the options below.
                </>
              }
            />
            <CardGrid items={SERVICES} className="lp-grid-3" />
          </div>
        </section>

        <section className="lp-section lp-dark" id="experts">
          <div className="lp-container">
            <div className="lp-heading">
              <h2>Discuss your financial needs with our experts</h2>
              <p>Speak to one of our teams to find out how we can help you achieve your goals.</p>
            </div>
            <figure className="lp-quote">
              <blockquote>
                <strong>
                  Investments can fall as well as rise in value. Your capital may be at risk.
                </strong>
              </blockquote>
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
              title="Flexible banking on the move"
              intro="Access your bank accounts and investments, anytime and anywhere, with our safe, secure and simple-to-use online services and mobile app."
            />
            <div className="lp-cta">
              <Link className="lp-btn lp-btn-primary" to="/digital-services">
                Digital services
              </Link>
              <Link className="lp-btn lp-btn-outline" to="/digital-services/the-barclays-app">
                The Barclays app
              </Link>
            </div>
          </div>
        </section>

        <section className="lp-section" id="info">
          <div className="lp-container">
            <Heading title="Important information" />
            <ol>
              <li>
                Minimum balance requirements may vary by region, product and service{' '}
                <a href="#services">(Return to reference)</a>
              </li>
            </ol>
          </div>
        </section>
      </div>
    </SiteChrome>
  );
}