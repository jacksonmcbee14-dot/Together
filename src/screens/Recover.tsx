import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { ErrorText } from '../components/ui';
export default function Recover({onDone}:{onDone:()=>void}) {
  const [password,setPassword] = useState('');
  const [confirm,setConfirm] = useState('');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  return <div className="safe-top mx-auto max-w-[480px] px-5 py-10"><form className="card space-y-4" onSubmit={async e=>{e.preventDefault(); if(password!==confirm){setError('Passwords do not match.');return;}setBusy(true);setError('');try {const {error}=await supabase.auth.updateUser({password});if(error)throw error;onDone();}catch{setError('Could not update your password. Request a new reset link and try again.');}finally{setBusy(false);}}}>
    <h1 className="display text-3xl">Set a new password</h1>
    <input className="input" type="password" aria-label="New password" placeholder="New password" autoComplete="new-password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/>
    <input className="input" type="password" aria-label="Confirm new password" placeholder="Confirm password" autoComplete="new-password" minLength={8} required value={confirm} onChange={e=>setConfirm(e.target.value)}/>
    <ErrorText>{error}</ErrorText><button className="btn btn-pink w-full" disabled={busy||password.length<8||confirm!==password}>{busy?'Saving…':'Update password'}</button>
    <button type="button" className="btn btn-ghost w-full" onClick={()=>supabase.auth.signOut()}>Cancel & sign out</button>
  </form></div>;
}
