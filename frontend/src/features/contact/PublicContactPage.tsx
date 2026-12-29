import { SiteChrome } from '../landing/SiteChrome';
import { ContactContent } from './ContactPage';

export function PublicContactPage() {
  return (
    <SiteChrome>
      <div className="lp-container lp-section">
        <div className="lp-heading">
          <span className="lp-eyebrow">Contact</span>
          <h2>Speak with a private banker</h2>
        </div>
        <ContactContent />
      </div>
    </SiteChrome>
  );
}
