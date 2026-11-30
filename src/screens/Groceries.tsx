import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../state/store';
import { useTheme } from '../themes/ThemeProvider';
import * as api from '../lib/api';
import { ErrorText, ScreenHeader, Segmented } from '../components/ui';
import { CheckIcon, HeartIcon, PlusIcon, TrashIcon } from '../components/Icons';
import Meals from './Meals';
import { buzz } from '../lib/haptics';
import { GROCERY_RUN } from '../config';
import type { LogPreset } from './LogHeart';

export default function Groceries({ onLog }: { onLog: (p: LogPreset) => void }) {
  const { vocab } = useTheme();
  const [tab, setTab] = useState<'list' | 'meals'>(() => (location.hash.includes('meals') ? 'meals' : 'list'));
  const pick = (t: 'list' | 'meals') => { setTab(t); history.replaceState(null, '', t === 'meals' ? '#/groceries/meals' : '#/groceries'); };
  return (
    <div>
      <ScreenHeader title={tab === 'list' ? vocab.groceries : vocab.meals} />
      <div className="mb-4"><Segmented value={tab} onChange={pick} options={[{ key: 'list', label: 'List' }, { key: 'meals', label: vocab.meals }]} /></div>
      {tab === 'list' ? <List onLog={onLog} /> : <Meals onLog={onLog} />}
    </div>
  );
}

function List({ onLog }: { onLog: (p: LogPreset) => void }) {
  const { groceries, setGroceries, coupleId, uid, nameOf, colorOf, reloaders } = useStore();
  const [name, setName] = useState('');
  const [qty, setQty] = useState('');
  const [err, setErr] = useState('');
  const [recent, setRecent] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem(`tg-grocery-recent:${coupleId}`) || '[]'); } catch { return []; } });
  const remember = (item: string) => setRecent(prev => { const next = [item,...prev.filter(p=>p.toLowerCase()!==item.toLowerCase())].slice(0,12); try { localStorage.setItem(`tg-grocery-recent:${coupleId}`, JSON.stringify(next)); } catch { /* ignore */ } return next; });

  const sorted = [...groceries].sort((a, b) => Number(a.checked) - Number(b.checked) || (a.checked ? (b.checked_at ?? '').localeCompare(a.checked_at ?? '') : a.created_at.localeCompare(b.created_at)));
  const checkedCount = groceries.filter((g) => g.checked).length;

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !coupleId || !uid) return;
    setErr('');
    try {
      const rows = await api.addGroceries([{ couple_id: coupleId, name: name.trim(), qty: qty.trim() || null, added_by: uid }]);
      setGroceries((g) => [...g.filter((x) => !rows.some((r: { id: string }) => r.id === x.id)), ...rows]);
      remember(name.trim()); setName(''); setQty(''); buzz(10);
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
  };
  const toggle = async (id: string, checked: boolean) => {
    setGroceries((g) => g.map((x) => (x.id === id ? { ...x, checked, checked_at: checked ? new Date().toISOString() : null } : x)));
    buzz(10);
    await api.setGroceryChecked(id, checked).catch(async (e) => { setErr('Could not save that change. Please try again.'); await reloaders?.grocery_items().catch(() => setErr(String(e))); });
  };
  const remove = async (id: string) => {
    setGroceries((g) => g.filter((x) => x.id !== id));
    await api.deleteGrocery(id).catch(async (e) => { setErr('Could not remove this item. Please try again.'); await reloaders?.grocery_items().catch(() => setErr(String(e))); });
  };
  const clear = async () => {
    if (!coupleId) return;
    setGroceries((g) => g.filter((x) => !x.checked));
    await api.clearChecked(coupleId).catch(async (e) => { setErr('Could not clear the list. Please try again.'); await reloaders?.grocery_items().catch(() => setErr(String(e))); });
  };

  return (
    <div>
      <form onSubmit={add} className="mb-3 flex gap-2">
        <input className="input flex-1" placeholder="Add an item" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} enterKeyHint="done" />
        <input className="input !w-20 !px-3" placeholder="Qty" value={qty} onChange={(e) => setQty(e.target.value)} maxLength={20} />
        <button className="btn btn-pink !w-11 !px-0" aria-label="Add" disabled={!name.trim()}><PlusIcon size={20} /></button>
      </form>
      <ErrorText>{err}</ErrorText>
      {recent.filter(n => !groceries.some(g => !g.checked && g.name.toLowerCase() === n.toLowerCase())).length > 0 && <div className="mb-3 flex flex-wrap gap-2"><span className="self-center text-xs text-sub">Recently added</span>{recent.filter(n => !groceries.some(g => !g.checked && g.name.toLowerCase() === n.toLowerCase())).slice(0,5).map(n=><button key={n} className="chip" onClick={()=>setName(n)}>{n}</button>)}</div>}

      {!groceries.length && <div className="card py-10 text-center text-sub">The list is empty. Add something, or grab ingredients from Meals.</div>}

      {groceries.length > 0 && (
        <div className="card !p-0">
          <AnimatePresence initial={false}>
            {sorted.map((g) => (
              <motion.div key={g.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-3 border-b border-line/60 px-3 last:border-0">
                <button onClick={() => toggle(g.id, !g.checked)} className="flex h-12 w-11 shrink-0 items-center justify-center" aria-label={g.checked ? 'Uncheck' : 'Check'}>
                  <span className={`theme-check flex h-7 w-7 items-center justify-center rounded-full border-2 ${g.checked ? 'border-pink bg-pink text-on-accent' : 'border-line text-transparent'}`}><CheckIcon size={15} /></span>
                </button>
                <button className="min-w-0 flex-1 py-2.5 text-left" onClick={() => toggle(g.id, !g.checked)}>
                  <p className={`truncate ${g.checked ? 'text-sub line-through' : 'font-medium'}`}>{g.name}{g.qty && <span className="font-normal text-sub"> · {g.qty}</span>}</p>
                  {g.added_by && <p className="text-[11px] text-sub">added by <span style={{ color: colorOf(g.added_by) === 'pink' ? 'var(--t-accent)' : 'var(--t-accent2)' }}>{nameOf(g.added_by)}</span></p>}
                </button>
                <button onClick={() => remove(g.id)} className="flex h-11 w-10 items-center justify-center text-sub/70" aria-label="Delete"><TrashIcon size={18} /></button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {checkedCount > 0 && (
        <div className="mt-3 flex gap-2">
          <button className="btn btn-ghost flex-1" onClick={clear}>Clear checked ({checkedCount})</button>
          <button className="btn btn-ghost flex-1 !text-pink" onClick={() => onLog({ who: 'me', action: GROCERY_RUN })}><HeartIcon size={16} /> Log grocery run</button>
        </div>
      )}
    </div>
  );
}
