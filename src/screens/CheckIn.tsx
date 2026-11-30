import { useState } from 'react';
import { useStore } from '../state/store';
import { ScreenHeader, ErrorText } from '../components/ui';
import { nav } from '../lib/together';
import * as api from '../lib/api';
const feelings = ['Great', 'Pretty good', 'Tired', 'Stressed', 'Having a hard day'];
const needs = ['Affection', 'Help around the house', 'Time together', 'Someone to listen', 'A little space', 'Nothing right now'];
export default function CheckIn() {
  const s = useStore();
  const [feeling,setFeeling] = useState('');
  const [need,setNeed] = useState('');
  const [note,setNote] = useState('');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [saved,setSaved] = useState(false);
  const send = async () => {
    if (!s.coupleId || !s.uid || !feeling || busy) return;
    setBusy(true); setError('');
    try {
      const body = `Checking in: ${feeling}.${need ? ` What would help: ${need}.` : ''}${note.trim() ? '\n'+note.trim() : ''}`;
      const m = await api.v3.addMemory({couple_id:s.coupleId,kind:'note',plan_id:null,title:'Daily check-in',photo_path:null,created_by:s.uid,happened_on:s.day});
      await api.v3.setMemoryNote({memory_id:m.id,couple_id:s.coupleId,user_id:s.uid,body});
      await Promise.all([s.reloaders?.memories(),s.reloaders?.memory_notes()]);
      setSaved(true);
    } catch {setError('Could not share your check-in. Please try again.');} finally {setBusy(false);}
  };
  return <div className="space-y-4"><ScreenHeader title="Check in" />
    {saved ? <section className="card space-y-3"><p className="display text-2xl">Shared with {s.partnerName}</p><p className="text-sm text-sub">Your partner will see a note on Today. There’s no score, just a little understanding.</p><button className="btn btn-pink w-full" onClick={() => nav('today')}>Back to Today</button></section> :
    <><section className="card space-y-3"><h2 className="display text-2xl">How are you feeling?</h2><div className="flex flex-wrap gap-2">{feelings.map(f => <button key={f} aria-pressed={feeling===f} className={`chip ${feeling===f?'chip-on':''}`} onClick={()=>setFeeling(f)}>{f}</button>)}</div></section>
    <section className="card space-y-3"><h2 className="display text-2xl">What would help?</h2><div className="flex flex-wrap gap-2">{needs.map(n => <button key={n} aria-pressed={need===n} className={`chip ${need===n?'chip-on':''}`} onClick={()=>setNeed(need===n?'':n)}>{n}</button>)}</div><textarea aria-label="Optional note" className="input min-h-20" placeholder="Anything else? (optional)" value={note} maxLength={500} onChange={e=>setNote(e.target.value)} /></section>
    <p className="text-sm" style={{color:'var(--t-bg-sub)'}}>Optional and private to your couple. Only shared when you tap the button, and saved as a note in your memories.</p><ErrorText>{error}</ErrorText><button className="btn btn-pink w-full" disabled={!feeling||busy} onClick={send}>{busy?'Sharing…':`Share with ${s.partnerName}`}</button><button className="btn btn-ghost w-full" onClick={()=>nav('today')}>Not now</button></>}
  </div>;
}
