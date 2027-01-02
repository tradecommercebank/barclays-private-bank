import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Notice, Panel } from '../../components/ui';
import { logout, useCurrentUser } from '../../lib/auth';
import {
  LANGUAGES,
  changePassword,
  clientById,
  sessionsForUser,
  signOutEverywhere,
  updateOwnProfile,
  useBank,
} from '../../lib/bankStore';
import { StatusBadge, fmtDateTime } from '../money/common';
import { PageHeader } from './PageHeader';

interface ProfileForm {
  title: string;
  firstName: string;
  lastName: string;
  phone: string;
  language: string;
  addressLine1: string;
  addressLine2: string;
  postalCode: string;
  city: string;
  country: string;
}

function formFrom(client: {
  title: string; firstName: string; lastName: string; phone: string; language: string;
  addressLine1: string; addressLine2: string; postalCode: string; city: string; country: string;
}): ProfileForm {
  return {
    title: client.title,
    firstName: client.firstName,
    lastName: client.lastName,
    phone: client.phone,
    language: client.language || 'English',
    addressLine1: client.addressLine1,
    addressLine2: client.addressLine2,
    postalCode: client.postalCode,
    city: client.city,
    country: client.country,
  };
}

export function ProfilePage() {
  const user = useCurrentUser();
  const bank = useBank();
  const navigate = useNavigate();
  const client = clientById(user?.clientId);

  const [form, setForm] = useState<ProfileForm>(() => formFrom(client ?? {
    title: '', firstName: '', lastName: '', phone: '', language: 'English',
    addressLine1: '', addressLine2: '', postalCode: '', city: '', country: 'Switzerland',
  }));
  const [loadedId, setLoadedId] = useState<string | null>(client?.id ?? null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);

  const [currentPw, setCurrentPw] = useState('');
  const [nextPw, setNextPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSaved, setPwSaved] = useState(false);

  const [confirmSignOut, setConfirmSignOut] = useState(false);

  useEffect(() => {
    if (client && client.id !== loadedId) {
      setForm(formFrom(client));
      setLoadedId(client.id);
      setProfileError(null);
      setProfileSaved(false);
    }
  }, [client, loadedId]);

  void bank;

  if (!client || !user) return null;

  const sessions = sessionsForUser(user.id);

  function set<K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setProfileSaved(false);
    setProfileError(null);
  }

  function saveProfile(ev: FormEvent) {
    ev.preventDefault();
    if (!client) return;
    const res = updateOwnProfile(client.id, { ...form });
    if (!res.ok) {
      setProfileError(res.message);
      setProfileSaved(false);
      return;
    }
    setProfileError(null);
    setProfileSaved(true);
  }

  function savePassword(ev: FormEvent) {
    ev.preventDefault();
    if (!user) return;
    if (nextPw !== confirmPw) {
      setPwError('The new password and its confirmation do not match.');
      setPwSaved(false);
      return;
    }
    const res = changePassword(user.id, currentPw, nextPw);
    if (!res.ok) {
      setPwError(res.message);
      setPwSaved(false);
      return;
    }
    setPwError(null);
    setPwSaved(true);
    setCurrentPw('');
    setNextPw('');
    setConfirmPw('');
  }

  function signOutAll() {
    if (!user) return;
    signOutEverywhere(user.id);
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="stack">
      <PageHeader
        crumb="Profile & security"
        title="Profile & security"
        subtitle="Your personal details, sign-in password and the devices signed in to your online banking."
      />

      <div className="profile-grid">
        <form className="stack" onSubmit={saveProfile} noValidate>
          <Panel title="Personal details">
            <div className="form-grid">
              <div className="field">
                <label htmlFor="prof-title">Title</label>
                <select id="prof-title" className="select" value={form.title} onChange={(e) => set('title', e.target.value)}>
                  <option value="">None</option>
                  <option>Mr</option><option>Mrs</option><option>Ms</option><option>Dr</option><option>Prof</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="prof-lang">Language</label>
                <select id="prof-lang" className="select" value={form.language} onChange={(e) => set('language', e.target.value)}>
                  {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="prof-first">First name</label>
                <input id="prof-first" className="input" type="text" autoComplete="given-name" value={form.firstName}
                  onChange={(e) => set('firstName', e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="prof-last">Last name</label>
                <input id="prof-last" className="input" type="text" autoComplete="family-name" value={form.lastName}
                  onChange={(e) => set('lastName', e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="prof-email">Email</label>
                <input id="prof-email" className="input" type="email" value={client.email} disabled
                  aria-describedby="prof-email-hint" />
                <span id="prof-email-hint" className="field-hint">Your relationship manager can change the email we write to.</span>
              </div>
              <div className="field">
                <label htmlFor="prof-phone">Phone</label>
                <input id="prof-phone" className="input" type="tel" inputMode="tel" autoComplete="tel" value={form.phone}
                  placeholder="+41 44 555 01 82" onChange={(e) => set('phone', e.target.value)} />
              </div>
            </div>
          </Panel>

          <Panel title="Address">
            <div className="form-grid">
              <div className="field span-2">
                <label htmlFor="prof-addr1">Address line 1</label>
                <input id="prof-addr1" className="input" type="text" autoComplete="address-line1" value={form.addressLine1}
                  onChange={(e) => set('addressLine1', e.target.value)} />
              </div>
              <div className="field span-2">
                <label htmlFor="prof-addr2">Address line 2</label>
                <input id="prof-addr2" className="input" type="text" autoComplete="address-line2" value={form.addressLine2}
                  onChange={(e) => set('addressLine2', e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="prof-postal">Postal code</label>
                <input id="prof-postal" className="input" type="text" autoComplete="postal-code" value={form.postalCode}
                  onChange={(e) => set('postalCode', e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="prof-city">City</label>
                <input id="prof-city" className="input" type="text" autoComplete="address-level2" value={form.city}
                  onChange={(e) => set('city', e.target.value)} />
              </div>
              <div className="field span-2">
                <label htmlFor="prof-country">Country</label>
                <input id="prof-country" className="input" type="text" autoComplete="country-name" value={form.country}
                  onChange={(e) => set('country', e.target.value)} />
              </div>
            </div>
          </Panel>

          {profileError && <Notice kind="error">{profileError}</Notice>}
          {profileSaved && <Notice kind="success">Profile updated.</Notice>}

          <div className="form-actions">
            <Button type="submit">Save profile</Button>
            <Button type="button" variant="secondary" onClick={() => { setForm(formFrom(client)); setProfileSaved(false); setProfileError(null); }}>
              Reset changes
            </Button>
          </div>
        </form>

        <div className="stack">
          <Panel title="Password">
            <form className="stack" onSubmit={savePassword} noValidate>
              <div className="field">
                <label htmlFor="pw-current">Current password</label>
                <input id="pw-current" className="input" type="password" autoComplete="current-password" value={currentPw}
                  onChange={(e) => { setCurrentPw(e.target.value); setPwError(null); setPwSaved(false); }} />
              </div>
              <div className="field">
                <label htmlFor="pw-new">New password</label>
                <input id="pw-new" className="input" type="password" autoComplete="new-password" value={nextPw}
                  onChange={(e) => { setNextPw(e.target.value); setPwError(null); setPwSaved(false); }} />
                <span className="field-hint">At least 8 characters, with at least one letter and one digit.</span>
              </div>
              <div className="field">
                <label htmlFor="pw-confirm">Confirm new password</label>
                <input id="pw-confirm" className="input" type="password" autoComplete="new-password" value={confirmPw}
                  onChange={(e) => { setConfirmPw(e.target.value); setPwError(null); setPwSaved(false); }} />
              </div>
              {pwError && <Notice kind="error">{pwError}</Notice>}
              {pwSaved && <Notice kind="success">Password changed. Use your new password the next time you sign in.</Notice>}
              <div>
                <Button type="submit" size="sm">Change password</Button>
              </div>
            </form>
          </Panel>

          <Panel title="Active sessions">
            <div className="stack">
              {sessions.length === 0 ? (
                <p className="muted">No other sessions are signed in.</p>
              ) : (
                <ul className="session-list">
                  {sessions.map((s) => (
                    <li key={s.id} className="session-item">
                      <div>
                        <strong>{s.device}</strong>{' '}
                        {s.current && <StatusBadge status="ACTIVE" label="This device" />}
                        <span className="cell-sub">{s.location} · IP {s.ip}</span>
                      </div>
                      <span className="cell-sub">Last active {fmtDateTime(s.lastActive)}</span>
                    </li>
                  ))}
                </ul>
              )}

              {confirmSignOut ? (
                <div className="confirm-bar confirm-inline">
                  <span>Sign out on every device, including this one? You will need your account number and password to sign in again.</span>
                  <div className="row">
                    <Button size="sm" variant="danger" onClick={signOutAll}>Sign out everywhere</Button>
                    <Button size="sm" variant="secondary" onClick={() => setConfirmSignOut(false)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <div>
                  <Button variant="secondary" size="sm" onClick={() => setConfirmSignOut(true)}>
                    Sign out everywhere
                  </Button>
                </div>
              )}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
