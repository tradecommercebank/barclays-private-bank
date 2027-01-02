import { useState } from 'react';
import { Link } from 'react-router-dom';

const STORAGE_KEY = 'pb.cookie-consent';

/** Cookie notice shown on the public site until a choice is made. */
export function CookieBanner() {
  const [choice, setChoice] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [managing, setManaging] = useState(false);

  if (choice) return null;

  function decide(value: string) {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      /* ignore unavailable storage */
    }
    setChoice(value);
  }

  return (
    <aside className="cookie-banner" aria-label="Cookies">
      <div className="site-container cookie-inner">
        <div className="cookie-copy">
          <h2>Cookies</h2>
          <p>
            Barclays uses cookies on this website. Some cookies are essential to provide our services to you.
            Other cookies help us to analyse how you use the site, so we can improve your experience on our
            site. Cookies are stored locally on your computer or mobile device. Please select ‘Accept all’ to
            consent to cookies, or select ‘Reject all’ to reject all but essential cookies, or select ‘Manage
            cookies’ to change your preferences. For more information visit our{' '}
            <Link to="/#important" className="cookie-link">cookie policy</Link>.
          </p>
          {managing && (
            <p className="cookie-manage">
              Essential cookies keep essential parts of the site working and are always on. Analytics cookies
              help us understand how the site is used; ‘Reject all’ turns them off.
            </p>
          )}
        </div>
        <div className="cookie-actions">
          <button type="button" className="site-btn site-btn-outline" onClick={() => setManaging((m) => !m)}>
            Manage cookies
          </button>
          <button type="button" className="site-btn site-btn-solid" onClick={() => decide('essential')}>
            Reject all
          </button>
          <button type="button" className="site-btn site-btn-solid" onClick={() => decide('all')}>
            Accept all
          </button>
        </div>
      </div>
    </aside>
  );
}
