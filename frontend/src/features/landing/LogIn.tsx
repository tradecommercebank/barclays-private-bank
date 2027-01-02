import { Link } from 'react-router-dom';
import { SiteChrome } from './SiteChrome';
import './landing.css';

const CARDS = [
  {
    title: 'Private Bank clients in Switzerland and Europe',
    body:
      'View all of your wealth in one, convenient place – for those living in Switzerland, Monaco ' +
      'and across Europe.',
    action: 'Private Bank online',
  },
  {
    title: 'Barclays Wealth Management clients',
    body:
      'See your total wealth with us, including your banking and investment accounts – as well ' +
      'as the online banking service for your business.',
    action: 'Private Bank online',
  },
];

/** Log in chooser, styled after the Barclays Private Bank log in page and focused on Switzerland. */
export default function LogIn() {
  return (
    <SiteChrome>
      <main>
        <section className="site-banner">
          <div className="site-container">
            <h1>Log in</h1>
            <p>Select your banking platform and login</p>
          </div>
        </section>

        <section className="chooser">
          <div className="site-container">
            <h2 className="chooser-heading">Private Bank and Wealth Management log in</h2>
            <div className="chooser-grid">
              {CARDS.map((card) => (
                <article className="chooser-card" key={card.title}>
                  <h3>{card.title}</h3>
                  <p>{card.body}</p>
                  <div className="chooser-actions">
                    <Link className="site-btn site-btn-solid chooser-btn" to="/login">{card.action}</Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </SiteChrome>
  );
}
