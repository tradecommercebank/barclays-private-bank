import { useEffect, useState } from 'react';

import { BRAND } from '../lib/brand';

const TIME_SLOTS = ['Anytime', 'Morning 9–12', 'Afternoon 12–5', 'Evening 5–8'];

/** Call-back request form. /** Call-back request form. */: nothing is transmitted or stored. */
export function CallbackForm({ onClose }: { onClose?: () => void }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [slot, setSlot] = useState('Anytime');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [reference, setReference] = useState<string | null>(null);

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const e: typeof errors = {};
    if (!name.trim()) e.name = 'Full name is required';
    if (!phone.trim()) e.phone = 'Phone number is required';
    else if (!/^[+0-9()\-\s]{7,}$/.test(phone.trim())) e.phone = 'Enter a valid phone number';
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    const digits = Math.floor(10000 + Math.random() * 90000);
    setReference(`CB-${new Date().getFullYear()}-${digits}`);
  };

  if (reference) {
    return (
      <>
        <h2><span className="cb-success-check">✓</span> Request recorded</h2>
        <p className="muted">
          Demo reference {reference}. This is a demonstration build, so nothing was sent and nobody will call.
        </p>
        <button type="button" className="btn btn-primary"
          onClick={onClose ?? (() => setReference(null))}>{onClose ? 'Done' : 'New request'}</button>
      </>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <h2>Request a call back</h2>
      <p className="muted">Tell us when suits you. Demonstration form: nothing is sent.</p>
      <label className="cb-field">Full name
        <input value={name} onChange={(ev) => setName(ev.target.value)} />
        {errors.name && <span className="cb-error">{errors.name}</span>}
      </label>

      <label className="cb-field">Preferred number
        <input value={phone} onChange={(ev) => setPhone(ev.target.value)} />
        {errors.phone && <span className="cb-error">{errors.phone}</span>}
      </label>

      <label className="cb-field">Best time to call
        <select value={slot} onChange={(ev) => setSlot(ev.target.value)}>
          {TIME_SLOTS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>

      <label className="cb-field">How can we help? (optional)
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
    <div className="cb-overlay" role="dialog" aria-modal="true" aria-label="Request a call back"
         onClick={(ev) => { if (ev.target === ev.currentTarget) onClose(); }}>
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
      <a href="#" onClick={(e) => { e.preventDefault(); setOpen(true); }}>Request a call back</a>
      <span className="hide-sm">{` · ${BRAND.email}`}</span>
      {open && <Dialog onClose={() => setOpen(false)} />}
    </span>
  );
}
