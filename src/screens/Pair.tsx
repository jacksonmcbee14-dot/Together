import { useState } from 'react';
import * as api from '../lib/api';
import { useStore } from '../state/store';
import { ErrorText } from '../components/ui';
import { HeartIcon } from '../components/Icons';

export default function Pair() {
  const { me, reloadProfile } = useStore();
  const invite = new URLSearchParams(location.hash.split('?')[1] ?? '').get('join')?.toUpperCase() ?? '';
  const initialCode = /^[A-Z0-9]{6}$/.test(invite) ? invite : '';
  const [mode, setMode] = useState<'choose' | 'join'>(initialCode ? 'join' : 'choose');
  const [code, setCode] = useState(initialCode);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const run = async (fn: () => Promise<unknown>) => {
    setErr(''); setBusy(true);
    try { await fn(); if (location.hash.includes('?join=')) history.replaceState(null, '', '#/today'); await reloadProfile(); } catch (e) { setErr(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  };

  return (
    <div className="safe-top mx-auto flex min-h-full max-w-[480px] flex-col px-5 pb-10">
      <div className="flex flex-1 flex-col justify-center py-8">
        <p className="label">Hey {me?.name || 'there'}</p>
        <h1 className="display mt-2 text-[52px]">Let’s pair you up</h1>
        <p className="mt-3 text-sub2">One of you creates your couple and shares the 6-character code. The other joins with it.</p>
      </div>

      {mode === 'choose' ? (
        <div className="space-y-3">
          <button className="card flex w-full items-center gap-4 text-left active:scale-[0.98]" disabled={busy} onClick={() => run(api.createCouple)}>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pink/15 text-pink"><HeartIcon /></span>
            <span>
              <span className="display block text-2xl">Create our couple</span>
              <span className="text-sm text-sub">Get a code to send your partner</span>
            </span>
          </button>
          <button className="card flex w-full items-center gap-4 text-left active:scale-[0.98]" onClick={() => setMode('join')}>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange/15 text-orange"><HeartIcon /></span>
            <span>
              <span className="display block text-2xl">Join with code</span>
              <span className="text-sm text-sub">Your partner already created it</span>
            </span>
          </button>
          <ErrorText>{err}</ErrorText>
        </div>
      ) : (
        <form className="card space-y-3" onSubmit={(e) => { e.preventDefault(); run(() => api.joinCouple(code)); }}>
          <p className="label">Partner’s code</p>
          <input
            className="input display text-center text-4xl tracking-[0.3em]" maxLength={6} value={code} autoFocus
            onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} placeholder="ABC123" autoCapitalize="characters" autoComplete="off"
          />
          <ErrorText>{err}</ErrorText>
          <button className="btn btn-orange w-full" disabled={busy || code.length !== 6}>{busy ? 'Joining…' : 'Join'}</button>
          <button type="button" className="btn btn-ghost w-full" onClick={() => setMode('choose')}>Back</button>
        </form>
      )}
      <button className="mt-8 text-sm text-sub underline-offset-4 hover:underline" onClick={() => api.signOut()}>Sign out</button>
    </div>
  );
}
