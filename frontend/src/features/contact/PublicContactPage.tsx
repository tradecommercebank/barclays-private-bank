import { Link } from 'react-router-dom';
import { CallbackForm } from '../../components/CallbackRequestModal';
import { Icon } from '../../components/icons';
import { BRAND } from '../../lib/brand';
import { SiteChrome } from '../landing/SiteChrome';

/** Public contact page in the Barclays Private Bank style, positioned in Switzerland. */
export function PublicContactPage() {
  return (
    <SiteChrome>
      <main>
        <section className="site-banner">
          <div className="site-container">
            <h1>Contact us</h1>
            <p>
              Collaboration begins with a conversation. To benefit from our global resources in
              Switzerland and internationally, request a call from your relationship team.
            </p>
            <p className="site-banner-risk">
              <strong>Investments can fall as well as rise in value. Your capital may be at risk.</strong>
            </p>
          </div>
        </section>

        <section className="contact-cards-sec">
          <div className="site-container contact-cards">
            <article className="contact-info-card">
              <h2>Private Bank contact info</h2>
              <p>
                Barclays Bank (Suisse) SA<br />
                Beethovenstrasse 19<br />
                8002 Zürich, Switzerland
              </p>
            </article>
            <article className="contact-info-card">
              <h2>Client Services</h2>
              <p>Monday to Friday, 09:00 to 18:00 CET</p>
              <p>{BRAND.email}</p>
            </article>
            <article className="contact-info-card">
              <h2>Online banking</h2>
              <p>Existing clients can view accounts, transfer funds and check statements online.</p>
              <Link className="site-arrow-link" to="/login">
                Private Bank online <Icon name="chevron" size={18} />
              </Link>
            </article>
          </div>
        </section>

        <section className="contact-form-sec">
          <div className="site-container contact-form-grid">
            <div className="contact-form-copy">
              <h2>Speak with our team</h2>
              <p>
                Tell us when suits you and a member of our team will ring you at the time you chose.
                We never ask for your password.
              </p>
              <dl className="contact-facts">
                <dt>Address</dt>
                <dd>Beethovenstrasse 19, 8002 Zürich, Switzerland</dd>
                <dt>Client Services</dt>
                <dd>Monday to Friday, 09:00 to 18:00 CET</dd>
                <dt>Email</dt>
                <dd>{BRAND.email}</dd>
              </dl>
            </div>
            <div className="contact-form-card">
              <CallbackForm />
            </div>
          </div>
        </section>
      </main>
    </SiteChrome>
  );
}
