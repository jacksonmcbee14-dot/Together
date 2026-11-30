import { lazy, Suspense, useEffect } from 'react';
import { VisualPreviewProvider } from '../state/store';
import { useTheme } from '../themes/ThemeProvider';
import { allEditions } from '../themes/registry';
const Home = lazy(()=>import('./Home'));
export default function VisualPreview({onClose}:{onClose:()=>void}) {
  const {edition,setTheme}=useTheme();
  useEffect(()=>{document.getElementById('root')?.scrollTo({top:0});},[edition.id]);
  return <div className="mx-auto max-w-[480px]">
    <div className="surface sticky top-0 z-30 flex items-center gap-2 border-b border-line bg-card p-2">
      <button className="btn btn-ghost shrink-0 !px-3" onClick={onClose}>Back</button>
      <select aria-label="Preview edition" value={edition.id} onChange={e=>setTheme(e.target.value)} className="input min-w-0 flex-1">{allEditions().map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select>
    </div>
    <p className="py-2 text-center text-xs" style={{color:'var(--t-bg-ink)'}}>Visual preview · sample data · nothing saved</p>
    <VisualPreviewProvider><div inert className="px-4 pt-3 pb-10"><Suspense fallback={<p className="card">Loading artwork…</p>}><Home onSettings={()=>{}} onWeekly={()=>{}} onNav={()=>{}} onLog={()=>{}}/></Suspense></div></VisualPreviewProvider>
  </div>;
}
