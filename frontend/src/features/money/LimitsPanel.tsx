import { useState, type FormEvent } from 'react';
import { Button, Notice, Panel } from '../../components/ui';
import { limitsForClient, updateLimits, useBank, type ClientLimits } from '../../lib/bankStore';

/** Payment, conversion and daily limits — enforced in the ledger, not in the payment form. */
export function LimitsPanel({ clientId }: { clientId: string }) {
  useBank();
  const initial = limitsForClient(clientId);
  const [form, setForm] = useState<ClientLimits>(() => ({
    perTransaction: initial.perTransaction,
    daily: initial.daily,
    channels: { ...initial.channels },
  }));
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function submit(ev: FormEvent) {
    ev.preventDefault();
    const res = updateLimits(clientId, form);
    if (!res.ok) {
      setError(res.message);
      setSaved(false);
      return;
    }
    setError(null);
    setSaved(true);
  }

  return (
    <Panel title="Payment limits">
      <form className="stack" onSubmit={submit} noValidate>
        <p className="muted">
          Limits are checked on every payment, standing order and conversion before money moves. Amounts are in CHF equivalent.
        </p>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="lim-per-txn">Per transaction (CHF)</label>
            <input id="lim-per-txn" className="input tnum" inputMode="decimal" value={form.perTransaction}
              onChange={(e) => { setForm((f) => ({ ...f, perTransaction: e.target.value })); setSaved(false); setError(null); }} />
          </div>
          <div className="field">
            <label htmlFor="lim-daily">Daily total (CHF)</label>
            <input id="lim-daily" className="input tnum" inputMode="decimal" value={form.daily}
              onChange={(e) => { setForm((f) => ({ ...f, daily: e.target.value })); setSaved(false); setError(null); }} />
          </div>
          <div className="field">
            <label htmlFor="lim-pay">Payments channel (CHF)</label>
            <input id="lim-pay" className="input tnum" inputMode="decimal" value={form.channels.payments}
              onChange={(e) => { setForm((f) => ({ ...f, channels: { ...f.channels, payments: e.target.value } })); setSaved(false); setError(null); }} />
          </div>
          <div className="field">
            <label htmlFor="lim-fx">FX channel (CHF)</label>
            <input id="lim-fx" className="input tnum" inputMode="decimal" value={form.channels.fx}
              onChange={(e) => { setForm((f) => ({ ...f, channels: { ...f.channels, fx: e.target.value } })); setSaved(false); setError(null); }} />
          </div>
        </div>
        {error && <Notice kind="error">{error}</Notice>}
        {saved && <Notice kind="success">Payment limits updated. They apply immediately.</Notice>}
        <div>
          <Button type="submit" size="sm">Save limits</Button>
        </div>
      </form>
    </Panel>
  );
}
