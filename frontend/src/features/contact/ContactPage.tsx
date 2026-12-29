import { CallbackForm } from '../../components/CallbackRequestModal';
import { Icon } from '../../components/icons';
import { Panel } from '../../components/ui';
import { BRAND } from '../../lib/brand';
import { PageHeader } from '../dashboard/PageHeader';

/** Contact details and call-back form; used publicly and inside the dashboard. */
export function ContactContent() {
  return (
    <div className="contact-grid">
      <Panel title="Get in touch">
        <ul className="contact-list">
          <li><Icon name="mail" /><div><strong>Email</strong><span>{BRAND.email}</span><em>Placeholder address</em></div></li>
          <li><Icon name="phone" /><div><strong>Call back</strong><span>Choose a time using the form</span><em>Sunday to Thursday, 9:00 to 18:00 (illustrative)</em></div></li>
          <li><Icon name="shield" /><div><strong>Stay safe</strong><span>We never ask for your password.</span><em>Do not include account or card details in a message.</em></div></li>
        </ul>
      </Panel>
      <Panel><CallbackForm /></Panel>
    </div>
  );
}

export function DashboardContactPage() {
  return (
    <div className="stack">
      <PageHeader crumb="Contact Bank" title="Contact Bank" subtitle="Speak with a private banker." />
      <ContactContent />
    </div>
  );
}
