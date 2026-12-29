import { useEffect, useState } from 'react';

const TIME_SLOTS = ['Anytime', 'Morning 9–12', 'Afternoon 12–5', 'Evening 5–8'];

function Dialog({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [slot, setSlot] = useState('Anytime');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [reference, setReference] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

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

  return (
    <div className="cb-overlay" role="dialog" aria-modal="true" aria-label="Request a call back"
         onClick={(ev) => { if (ev.target === ev.currentTarget) onClose(); }}>
      <div className="cb-panel">
        {reference ? (
          <>
            <h2><span className="cb-success-check">✓</span> Request received</h2>
            <p className="muted">
              Reference {reference} · A private banker will reach you at your
              preferred time. Nothing further is needed from you.
            </p>
            <button type="button" className="btn btn-primary" onClick={onClose}>Done</button>
          </>
        ) : (
          <form onSubmit={submit}>
            <h2>Request a call back</h2>
            <p className="muted">A dedicated private banker will call you within one business day.</p>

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
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function CallbackLink() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <a href="#" onClick={(e) => { e.preventDefault(); setOpen(true); }}>Request a call back</a>
      {' · clientcare@privatebankbarclays.com'}
      {open && <Dialog onClose={() => setOpen(false)} />}
    </>
  );
}