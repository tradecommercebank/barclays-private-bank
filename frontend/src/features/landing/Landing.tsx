import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <div className="pb">

      {/* ---- utility bar ---- */}
      <div className="pb-top">
        <div className="pb-wrap">
          <span>Beethovenstrasse 19, 8002 Zürich, Switzerland</span>
          <a href="#contact">Contact</a>
        </div>
      </div>

      {/* ---- header ---- */}
      <header className="pb-head">
        <div className="pb-wrap">
          <a className="pb-logo" href="/"><img src="/logo.svg" alt="Barclays" /></a>
          <nav className="pb-nav">
            <a href="#services">Services</a>
            <a href="#experts">Our experts</a>
            <a href="#digital">Digital banking</a>
            <a href="#important">Important information</a>
          </nav>
          <a className="pb-login" href="/support-and-information/log-in">Internet Banking Login</a>
        </div>
      </header>

      {/* ---- hero ---- */}
      <section className="pb-hero">
        <div className="pb-hero-copy">
          <h1>Private Bank<br /><span>and Wealth Management</span></h1>
          <a className="pb-btn" href="#contact">Contact us</a>
        </div>
      </section>

      {/* ---- our services ---- */}
      <section className="pb-sec" id="services">
        <div className="pb-wrap">
          <h2>Our services</h2>
          <p className="pb-lead">
            Barclays offers a comprehensive range of investment, banking, lending and wealth advisory
            services for clients in the UK and internationally. To discover how we can help you protect
            and grow your wealth, please choose from the options below.
          </p>

          <div className="pb-tiles">
            <Link className="pb-tile" to="/#services">
              <img src="/img/pb-tile-1.jpg" alt="" />
              <h3>Private Bank</h3>
              <p>Serving some of the world’s most influential individuals and their families, alongside
                 Trusts, Charities and Family Offices, our global Private Bank can help if you:</p>
              <ul>
                <li>Can establish an investment portfolio of at least £3 million (or local currency
                    equivalent) in the UK, or</li>
                <li>Have at least £5 million (or local currency equivalent) to invest in other jurisdictions.</li>
              </ul>
            </Link>

            <Link className="pb-tile" to="/#services">
              <img src="/img/pb-tile-2.jpg" alt="" />
              <h3>International Banking</h3>
              <p>For international clients, expats or those moving to the UK, our International Banking
                 team are here to help make managing your wealth overseas simpler if you:</p>
              <ul>
                <li>Live internationally or are a foreign national in the UK</li>
                <li>Have £100,000 (or local currency equivalent) in savings and/or investments.</li>
              </ul>
            </Link>

            <a className="pb-tile" href="https://www.barclays.co.uk/premier-banking/premier-wealth-management/">
              <img src="/img/pb-tile-3.jpg" alt="" />
              <h3>Premier Wealth Management</h3>
              <p>Financial planning, advice and investing services to support your financial goals.
                 Whether you're thinking about retirement, supporting your family, or ensuring your money
                 works as hard as possible, we're here to help you make confident decisions.</p>
            </a>
          </div>
        </div>
      </section>

      {/* ---- experts ---- */}
      <section className="pb-sec pb-dark" id="experts">
        <div className="pb-wrap pb-split">
          <div>
            <h2>Discuss your financial needs with our experts</h2>
            <p className="pb-lead">Speak to one of our teams to find out how we can help you achieve your goals.</p>
            <p className="pb-risk"><strong>Investments can fall as well as rise in value. Your capital may be at risk.</strong></p>
            <a className="pb-btn" href="#contact">Contact us</a>
          </div>
          <img className="pb-side" src="/img/pb-contact.jpg" alt="" />
        </div>
      </section>

      {/* ---- digital ---- */}
      <section className="pb-sec pb-alt" id="digital">
        <div className="pb-wrap pb-split">
          <div>
            <h2>Flexible banking on the move</h2>
            <p className="pb-lead">
              Access your bank accounts and investments, anytime and anywhere, with our safe, secure and
              simple-to-use online services and mobile app.
            </p>
            <p className="pb-links">
              <Link to="/#digital">Digital services</Link>
              <Link to="/#digital">The Barclays app</Link>
            </p>
          </div>
          <img className="pb-side" src="/img/pb-digital.png" alt="" />
        </div>
      </section>

      {/* ---- important information ---- */}
      <section className="pb-sec" id="important">
        <div className="pb-wrap">
          <h2>Important information</h2>
          <ol className="pb-notes">
            <li>Minimum balance requirements may vary by region, product and service.</li>
          </ol>
        </div>
      </section>

      {/* ---- footer ---- */}
      <footer className="pb-foot" id="contact">
        <div className="pb-wrap">
          <img className="pb-foot-logo" src="/logo.svg" alt="Barclays" />
          <p className="pb-entity">
            Barclays Bank (Suisse) SA is a bank registered in Switzerland and regulated and supervised by the
            Swiss Financial Market Supervisory Authority FINMA. Registered No. CHE-106.002.386.
          </p>
          <p className="pb-addr">
            Registered Office: Chemin de Grange-Canal 18-20, 1224 Chêne-Bougeries, Switzerland.<br />
            Registered branch: Beethovenstrasse 19, 8002 Zürich, Switzerland.
          </p>
          <p className="pb-hours">
            Private Bank Client Services: Monday to Friday, 09:00 to 18:00 CET.
          </p>
          <p className="pb-copy">© Barclays Bank (Suisse) SA. All rights reserved. · Not a real bank.</p>
        </div>
      </footer>

    </div>
  );
}

