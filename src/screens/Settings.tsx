import { useState } from 'react';
import { useStore } from '../state/store';
import * as api from '../lib/api';
import { ChevronIcon } from '../components/Icons';
import { ErrorText } from '../components/ui';
import { StageCards } from './StagePicker';
import type { Stage } from '../config';

export default function Settings({ onBack }: { onBack: () => void }) {
  const { me, uid, partner, couple, coupleId, stage, reloaders, reloadProfile } = useStore();
  const [name, setName] = useState(me?.name ?? '');
  const [saved, setSaved] = useState('');
  const [err, setErr] = useState('');

  const pickStage = async (s: Stage) => {
    if (!coupleId || s === stage) return;
    setErr('');
    try { await api.setStage(coupleId, s); await reloaders?.couples(); } catch (e) { setErr(String(e)); }
  };
  const saveName = async () => {
    if (!uid || !name.trim()) return;
    try { await api.updateName(uid, name.trim()); await Promise.all([reloaders?.profiles(), reloadProfile()]); setSaved('Saved'); setTimeout(() => setSaved(''), 1500); } catch (e) { setErr(String(e)); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <button onClick={onBack} className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-sub" aria-label="Back"><ChevronIcon /></button>
        <h1 className="display text-[40px]">Settings</h1>
      </div>

      <section>
        <p className="label mb-2 px-1">Where are you two?</p>
        <StageCards value={stage} onPick={pickStage} />
        <p className="mt-2 px-1 text-xs text-sub">Changes the default list in Log a heart for both of you. Custom hearts work in every stage.</p>
      </section>

      <section className="card space-y-3">
        <p className="label">Your name</p>
        <div className="flex gap-2">
          <input className="input flex-1" value={name} onChange={(e) => setName(e.target.value)} maxLength={30} />
          <button className="btn btn-pink" onClick={saveName} disabled={!name.trim() || name.trim() === me?.name}>{saved || 'Save'}</button>
        </div>
      </section>

      <section className="card space-y-1">
        <p className="label">Your couple</p>
        <p className="text-sub2">{partner ? `Paired with ${partner.name}` : 'Waiting for your partner to join'}</p>
        <p className="text-sm text-sub">Couple code: <span className="display text-xl tracking-[0.2em] text-ink">{couple?.code}</span></p>
      </section>

      <section className="card space-y-2 text-sm text-sub2">
        <p className="label">Install on iPhone</p>
        <p>Open this page in Safari, tap the Share button, then “Add to Home Screen”. It opens full-screen like an app.</p>
      </section>

      <ErrorText>{err}</ErrorText>
      <button className="btn btn-ghost w-full" onClick={() => api.signOut()}>Sign out</button>
      <p className="pb-4 text-center text-xs text-sub/60">Together · made by Jackson</p>
    </div>
  );
}
