import { useEffect, useState, type FormEvent } from 'react';
import { BRAND } from '../lib/brand';
import { addCallback } from '../lib/bankStore';

const TIME_SLOTS = ['Anytime', 'Morning 9–12', 'Afternoon 12–5', 'Evening 5–8'];

/** Call-back request form. Requests are saved so the bank's administrator sees them. */
export function CallbackForm({ onClose }: { onClose?: () => void }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [slot, setSlot] = useState('Anytime');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [reference, setReference] = useState<string | null>(null);

  function submit(ev: FormEvent) {
    ev.preventDefault();
    const e: typeof errors = {};
    if (!name.trim()) e.name = 'Full name is required';
    if (!phone.trim()) e.phone = 'Preferred number is required';
    else if (!/^[+0-9()\-\s]{7,}$/.test(phone.trim())) e.phone = 'Enter a valid phone number';
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    const ref = addCallback({ name, phone, bestTime: slot, notes });
    setReference(ref);
  }

  if (reference) {
    return (
      <>
        <h2>Request recorded</h2>
        <p className="muted">
          Thank you, {name.trim().split(/\s+/)[0]}. Your reference is <strong className="tnum">{reference}</strong>.
          A member of our team will call you at the time you chose.
        </p>
        <div className="cb-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={onClose ?? (() => { setReference(null); setName(''); setPhone(''); setSlot('Anytime'); setNotes(''); })}
          >
            {onClose ? 'Done' : 'New request'}
          </button>
        </div>
      </>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <h2>Request a call back</h2>
      <p className="muted">Tell us when suits you and we will ring you.</p>
      <label className="cb-field">
        Full name
        <input value={name} onChange={(ev) => setName(ev.target.value)} autoComplete="name" />
        {errors.name && <span className="cb-error" role="alert">{errors.name}</span>}
      </label>

      <label className="cb-field">
        Preferred number
        <input
          value={phone}
          onChange={(ev) => setPhone(ev.target.value)}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="Your preferred number"
        />
        {errors.phone && <span className="cb-error" role="alert">{errors.phone}</span>}
      </label>

      <label className="cb-field">
        Best time to call
        <select value={slot} onChange={(ev) => setSlot(ev.target.value)}>
          {TIME_SLOTS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>

      <label className="cb-field">
        How can we help? (optional)
        <textarea value={notes} onChange={(ev) => setNotes(ev.target.value)} rows={3} />
      </label>

      <div className="cb-actions">
        <button type="submit" className="btn btn-primary">Request call back</button>
        {onClose && <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>}
      </div>
    </form>
  );
}

function Dialog({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="cb-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Request a call back"
      onClick={(ev) => { if (ev.target === ev.currentTarget) onClose(); }}
    >
      <div className="cb-panel">
        <CallbackForm onClose={onClose} />
      </div>
    </div>
  );
}

export default function CallbackLink() {
  const [open, setOpen] = useState(false);
  return (
    <span>
      <button type="button" className="link-button" onClick={() => setOpen(true)}>Request a call back</button>
      <span className="hide-sm">{` · ${BRAND.email}`}</span>
      {open && <Dialog onClose={() => setOpen(false)} />}
    </span>
  );
}
