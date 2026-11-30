import { useState } from 'react';
import Demo from './Demo';
import VisualPreview from './VisualPreview';
import { motion } from 'framer-motion';
import * as api from '../lib/api';
import { ErrorText, Segmented } from '../components/ui';
import { HeartIcon } from '../components/Icons';
import { supabase } from '../lib/supabase';
import { useTheme } from '../themes/ThemeProvider';
import { allEditions, asset } from '../themes/registry';

export default function Auth() {
  const [demo, setDemo] = useState(false);
  const [visualPreview,setVisualPreview] = useState(false);
  const { edition, setTheme } = useTheme();
  const [resetSent,setResetSent] = useState(false);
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

  const reset = async () => {
    if (!email.trim()) { setErr('Enter your email address first.'); return; }
    setBusy(true); setErr('');
    try { const {error} = await supabase.auth.resetPasswordForEmail(email.trim(), {redirectTo: location.origin + import.meta.env.BASE_URL}); if (error) throw error; setResetSent(true); } catch { setErr('Could not request a reset link. Try again in a moment.'); } finally {setBusy(false);}
  };
  if (visualPreview) return <VisualPreview onClose={()=>setVisualPreview(false)} />;
  if (demo) return <Demo onExit={() => setDemo(false)} onSignup={() => { setDemo(false); setMode('signup'); }} />;
  return (
    <div className="safe-top mx-auto flex min-h-full max-w-[480px] flex-col px-5 pb-10">
      <div className="auth-illustration flex flex-1 flex-col justify-center py-8" style={edition.hero ? {backgroundImage:`linear-gradient(180deg,transparent,var(--t-bg) 96%), url(${asset(edition.hero.src)})`,backgroundSize:"cover",backgroundPosition:edition.hero.focus ?? "center"} : undefined}>
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 14 }} className="mb-6 flex gap-1.5">
          <HeartIcon size={40} className="text-pink drop-shadow-[0_0_14px_var(--t-accent)]" />
          <HeartIcon size={40} className="-ml-4 mt-2 text-orange drop-shadow-[0_0_14px_var(--t-accent2)]" />
        </motion.div>
        <h1 className="logo auth-wordmark text-[64px] leading-[0.9]">Together</h1>
        <p className="mt-3 text-sub2">Small things, done for each other, every day.</p><p className="mt-3 text-sm text-sub2">Plan your nights, share the little things, and keep life in sync.</p>
      </div>

      <label className="mb-3 flex items-center gap-2 text-sm"><span>Explore a look</span><select className="input min-w-0 flex-1" value={edition.id} onChange={e=>setTheme(e.target.value)} aria-label="Explore theme">{allEditions().map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select></label>
      <button className="btn btn-ghost mb-3 min-h-12 w-full" onClick={()=>setVisualPreview(true)}>Preview the illustrated home</button>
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
        {mode === 'signin' && <button type="button" className="btn btn-ghost w-full" disabled={busy} onClick={reset}>Forgot password?</button>}
        {resetSent && <p role="status" className="text-sm text-sub">If an account exists for that email, a reset link is on its way.</p>}
      </form>
    </div>
  );
}
