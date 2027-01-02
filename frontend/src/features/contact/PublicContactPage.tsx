import { SiteChrome } from '../landing/SiteChrome';
import { ContactContent } from './ContactPage';

export function PublicContactPage() {
  return (
    <SiteChrome>
      <main className="pub-contact">
        <div className="lp-container">
          <div className="lp-heading">
            <p className="lp-eyebrow">Contact</p>
            <h1>Speak with a private banker</h1>
            <p className="lp-intro">
              Client Services is here Monday to Friday, 09:00 to 18:00 CET.
              Request a call back and we will ring you at a time that suits you.
            </p>
          </div>
          <ContactContent />
        </div>
      </main>
    </SiteChrome>
  );
}
