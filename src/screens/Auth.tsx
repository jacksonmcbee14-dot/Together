import { useState } from 'react';
import Demo from './Demo';
import { motion } from 'framer-motion';
import * as api from '../lib/api';
import { ErrorText, Segmented } from '../components/ui';
import { HeartIcon } from '../components/Icons';

export default function Auth() {
  const [demo, setDemo] = useState(false);
  const [mode, setMode] = useState<'signup' | 'signin'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      if (mode === 'signup') {
        if (!name.trim()) throw new Error('Add your first name.');
        await api.signUp(name.trim(), email.trim(), password);
      } else {
        await api.signIn(email.trim(), password);
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally { setBusy(false); }
  };

  if (demo) return <Demo onExit={() => setDemo(false)} onSignup={() => { setDemo(false); setMode('signup'); }} />;
  return (
    <div className="safe-top mx-auto flex min-h-full max-w-[480px] flex-col px-5 pb-10">
      <div className="flex flex-1 flex-col justify-center py-10">
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 14 }} className="mb-6 flex gap-1.5">
          <HeartIcon size={40} className="text-pink drop-shadow-[0_0_14px_var(--t-accent)]" />
          <HeartIcon size={40} className="-ml-4 mt-2 text-orange drop-shadow-[0_0_14px_var(--t-accent2)]" />
        </motion.div>
        <h1 className="logo text-[64px] leading-[0.9]">Together</h1>
        <p className="mt-3 text-sub2">Small things, done for each other, every day.</p><p className="mt-3 text-sm text-sub2">Plan your nights, share the little things, and keep life in sync.</p>
      </div>

      <button className="btn btn-ghost mb-3 min-h-12 w-full" onClick={() => setDemo(true)}>Try a date round first</button>
      <form onSubmit={submit} className="card space-y-3">
        <Segmented value={mode} onChange={(m) => { setMode(m); setErr(''); }} options={[{ key: 'signup', label: 'Sign up' }, { key: 'signin', label: 'Sign in' }]} />
        {mode === 'signup' && (
          <input className="input" aria-label="First name" placeholder="First name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" />
        )}
        <input className="input" type="email" aria-label="Email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" autoCapitalize="none" required />
        <input className="input" type="password" aria-label="Password" placeholder="Password (6+ characters)" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={6} required />
        <ErrorText>{err}</ErrorText>
        <button className="btn btn-pink w-full" disabled={busy}>{busy ? 'One sec…' : mode === 'signup' ? 'Create account' : 'Sign in'}</button>
      </form>
    </div>
  );
}
