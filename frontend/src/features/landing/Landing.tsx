import { Link } from 'react-router-dom';
import { Icon } from '../../components/icons';
import { SiteChrome } from './SiteChrome';

const INSIGHTS = [
  {
    img: '/img/insight-alpine.jpg',
    title: 'Swiss Alpine property: The premium on stability',
    meta: '11 December 2026 · Swiss Alpine property',
    excerpt: 'What is driving demand for prime property in the Swiss Alps, which resorts are attracting growing interest and what is the outlook for 2027?',
  },
  {
    img: '/img/insight-relocating.jpg',
    title: 'Thinking of relocating? Six things for your family to consider',
    meta: '15 December 2026 · Family Relocation',
    excerpt: 'A move across borders changes where you live, can change how you live and the plans you make for your family’s future. We explore six areas to consider before relocating.',
  },
  {
    img: '/img/insight-outlook.jpg',
    title: 'Outlook 2027: Until the music stops',
    meta: 'Market outlook',
    excerpt: 'After an energy shock and the impacts of AI rocked financial markets in 2026, what lies ahead in 2027?',
  },
];

export default function Landing() {
  return (
    <SiteChrome>
      <main>
        {/* ---- hero ---- */}
        <section className="pb-hero">
          <div className="pb-hero-copy">
            <div className="pb-hero-copy-inner">
              <h1>Private Bank and Wealth Management</h1>
              <Link className="site-btn site-white-btn" to="/contact">Contact us</Link>
            </div>
          </div>
          <div className="pb-hero-img">
            <img
              src="/img/pb-hero.jpg"
              alt="A person standing in still water before a sunset over the mountains"
            />
          </div>
        </section>

        {/* ---- our services ---- */}
        <section className="site-sec" id="services">
          <div className="site-container">
            <h2>Our services</h2>
            <p className="site-lead">
              Barclays offers a comprehensive range of investment, banking, lending and wealth advisory
              services for clients in the UK and internationally<sup className="site-sup">(1)</sup>. To
              discover how we can help you protect and grow your wealth, please choose from the options below.
            </p>

            <div className="pb-tiles">
              <article className="pb-tile" id="private-bank">
                <div className="pb-tile-media">
                  <img src="/img/pb-tile-1.jpg" alt="A client in glasses looking to the side" />
                  <span className="pb-tile-arrow" aria-hidden="true"><Icon name="chevron" size={18} /></span>
                </div>
                <div className="pb-tile-body">
                  <h3>Private Bank</h3>
                  <p>
                    Serving some of the world’s most influential individuals and their families, alongside
                    Trusts, Charities and Family Offices, our global Private Bank can help if you:
                  </p>
                  <ul>
                    <li>Can establish an investment portfolio of at least £3 million (or local currency
                        equivalent) in the UK, or</li>
                    <li>Have at least £5 million (or local currency equivalent) to invest in other jurisdictions.</li>
                  </ul>
                </div>
              </article>

              <article className="pb-tile" id="international-banking">
                <div className="pb-tile-media">
                  <img src="/img/pb-tile-2.jpg" alt="A man looking out over the sea at dusk" />
                  <span className="pb-tile-arrow" aria-hidden="true"><Icon name="chevron" size={18} /></span>
                </div>
                <div className="pb-tile-body">
                  <h3>International Banking</h3>
                  <p>
                    For international clients, expats or those moving to the UK, our International Banking
                    team are here to help make managing your wealth overseas simpler if you:
                  </p>
                  <ul>
                    <li>Live internationally or are a foreign national in the UK</li>
                    <li>Have £100,000 (or local currency equivalent) in savings and/or investments.</li>
                  </ul>
                </div>
              </article>

              <article className="pb-tile" id="premier-wealth">
                <div className="pb-tile-media">
                  <img src="/img/pb-tile-3.jpg" alt="A person in red standing before a waterfall" />
                  <span className="pb-tile-arrow" aria-hidden="true"><Icon name="chevron" size={18} /></span>
                </div>
                <div className="pb-tile-body">
                  <h3>Premier Wealth Management</h3>
                  <p>
                    Financial planning, advice and investing services to support your financial goals.
                    Whether you're thinking about retirement, supporting your family, or ensuring your money
                    works as hard as possible, we're here to help you make confident decisions.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* ---- experts ---- */}
        <section className="pb-experts" id="experts">
          <div className="pb-experts-copy">
            <div className="pb-experts-copy-inner">
              <h2>Discuss your financial needs with our experts</h2>
              <p>Speak to one of our teams to find out how we can help you achieve your goals.</p>
              <p className="pb-risk"><strong>Investments can fall as well as rise in value. Your capital may be at risk.</strong></p>
              <Link className="site-btn site-white-btn" to="/contact">Contact us</Link>
            </div>
          </div>
          <div className="pb-experts-img">
            <img
              src="/img/pb-contact.jpg"
              alt="A mountain lake at sunrise with a person standing at the water’s edge"
            />
          </div>
        </section>

        {/* ---- digital ---- */}
        <section className="site-sec" id="digital">
          <div className="site-container pb-digital">
            <div className="pb-digital-media">
              <img src="/img/pb-digital.png" alt="The Barclays app and online banking on a laptop and a phone" />
            </div>
            <div className="pb-digital-copy">
              <h2>Flexible banking on the move</h2>
              <p>
                Access your bank accounts and investments, anytime and anywhere, with our safe, secure and
                simple-to-use online services and mobile app.
              </p>
              <div className="pb-digital-actions">
                <button type="button" className="site-btn site-btn-solid">Digital services</button>
                <button type="button" className="site-btn site-btn-outline">The Barclays app</button>
              </div>
            </div>
          </div>
        </section>

        {/* ---- insights ---- */}
        <section className="site-sec pb-insights" id="insights">
          <div className="site-container">
            <h2>Insights</h2>
            <div className="pb-insights-grid">
              {INSIGHTS.map((item) => (
                <article className="pb-insight" key={item.title}>
                  <img src={item.img} alt="" />
                  <h3>{item.title}</h3>
                  <p>{item.excerpt}</p>
                  <span className="pb-insight-meta">{item.meta}</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---- important information ---- */}
        <section className="pb-important" id="important">
          <div className="site-container">
            <h2>Important information</h2>
            <ol>
              <li>
                Minimum balance requirements may vary by region, product and service.
                <sup className="site-sup">(1)</sup>
              </li>
            </ol>
          </div>
        </section>
      </main>
    </SiteChrome>
  );
}
