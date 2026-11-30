import { useMemo, useState } from 'react';
import { useStore } from '../state/store';
import * as api from '../lib/api';
import { COSTS, MEALS, METHODS, type Cost, type Meal, type Method } from '../data/meals';
import { ErrorText, Sheet } from '../components/ui';
import { CheckIcon, ClockIcon, HeartIcon, SearchIcon, StarIcon, XIcon } from '../components/Icons';
import { COOKED_DINNER } from '../config';
import { buzz } from '../lib/haptics';
import type { LogPreset } from './LogHeart';

export default function Meals({ onLog }: { onLog: (p: LogPreset) => void }) {
  const { favorites } = useStore();
  const [method, setMethod] = useState<Method | null>(null);
  const [cost, setCost] = useState<Cost | null>(null);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<Meal | null>(null);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return MEALS.filter((m) => (!method || m.method === method) && (!cost || m.cost === cost) &&
      (!needle || m.name.toLowerCase().includes(needle) || m.ingredients.some((i) => i.item.toLowerCase().includes(needle))))
      .sort((a, b) => Number(favorites.includes(b.id)) - Number(favorites.includes(a.id)));
  }, [method, cost, q, favorites]);

  return (
    <div>
      <div className="relative mb-3">
        <SearchIcon className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sub" />
        <input className="input !pl-11" placeholder="Search meals or ingredients" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="no-scrollbar -mx-4 mb-2 flex gap-2 overflow-x-auto px-4">
        {METHODS.map((m) => <button key={m} className={`chip shrink-0 ${method === m ? 'chip-on' : ''}`} onClick={() => setMethod(method === m ? null : m)}>{m}</button>)}
      </div>
      <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4">
        {COSTS.map((c) => <button key={c} className={`chip shrink-0 ${cost === c ? '!border-orange !bg-orange/15 !text-ink' : ''}`} onClick={() => setCost(cost === c ? null : c)}>{c}</button>)}
      </div>
      <p className="mb-2 px-1 text-xs text-sub">{list.length} meals</p>
      <div className="space-y-2">
        {list.map((m) => {
          const fav = favorites.includes(m.id);
          return (
            <button key={m.id} onClick={() => setOpen(m)} className="card flex w-full items-center gap-3 !py-3 text-left active:scale-[0.99]">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{m.name}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-sub">
                  {m.method} · <span className={m.cost === 'Cheap' ? 'text-emerald-300' : m.cost === 'Mid' ? 'text-orange' : 'text-pink'}>{m.cost}</span> · <ClockIcon size={12} /> {fmtTime(m.prepMin + m.cookMin)}
                </p>
              </div>
              {fav && <StarIcon filled className="shrink-0 text-orange" size={18} />}
            </button>
          );
        })}
      </div>
      <MealDetail meal={open} onClose={() => setOpen(null)} onLog={onLog} />
    </div>
  );
}

export function fmtTime(min: number) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60), m = min % 60;
  return m ? `${h} hr ${m} min` : `${h} hr`;
}

function MealDetail({ meal, onClose, onLog }: { meal: Meal | null; onClose: () => void; onLog: (p: LogPreset) => void }) {
  const { favorites, setFavorites, coupleId, uid, groceries, setGroceries } = useStore();
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [lastId, setLastId] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  if ((meal?.id ?? null) !== lastId) {
    setLastId(meal?.id ?? null);
    setMsg(''); setErr('');
    if (meal) setPicked(new Set(meal.ingredients.map((x, i) => (x.staple ? -1 : i)).filter((i) => i >= 0)));
  }
  if (!meal) return <Sheet open={false} onClose={onClose}>{null}</Sheet>;

  const fav = favorites.includes(meal.id);
  const onList = (item: string) => groceries.some((g) => !g.checked && g.name.trim().toLowerCase() === item.trim().toLowerCase());

  const toggleFav = async () => {
    if (!coupleId) return;
    setFavorites((f) => (fav ? f.filter((x) => x !== meal.id) : [...f, meal.id]));
    buzz(10);
    await api.setFavorite(coupleId, meal.id, !fav).catch((e) => setErr(String(e)));
  };

  const addToList = async () => {
    if (!coupleId || !uid) return;
    const chosen = meal.ingredients.filter((_, i) => picked.has(i));
    const fresh = chosen.filter((x) => !onList(x.item));
    setBusy(true); setErr('');
    try {
      const rows = await api.addGroceries(fresh.map((x) => ({ couple_id: coupleId, name: x.item.charAt(0).toUpperCase() + x.item.slice(1), qty: x.qty || null, added_by: uid })));
      setGroceries((g) => [...g, ...rows.filter((r: { id: string }) => !g.some((x) => x.id === r.id))]);
      const skipped = chosen.length - fresh.length;
      setMsg(`Added ${fresh.length} item${fresh.length === 1 ? '' : 's'}${skipped ? ` · ${skipped} already on the list` : ''}.`);
      buzz(20);
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  };

  return (
    <Sheet open={!!meal} onClose={onClose}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="label">{meal.method} · {meal.cost}</p>
          <h2 className="display mt-1 text-[34px]">{meal.name}</h2>
        </div>
        <div className="flex shrink-0 gap-2">
          <button onClick={toggleFav} className={`flex h-11 w-11 items-center justify-center rounded-full ${fav ? 'bg-orange/20 text-orange' : 'bg-card2 text-sub'}`} aria-label="Favorite">
            <StarIcon filled={fav} />
          </button>
          <button onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-full bg-card2 text-sub" aria-label="Close"><XIcon size={20} /></button>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        {[['Serves', String(meal.servings)], ['Prep', fmtTime(meal.prepMin)], ['Cook', fmtTime(meal.cookMin)]].map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-card p-2.5"><p className="text-[11px] uppercase tracking-wider text-sub">{k}</p><p className="font-semibold">{v}</p></div>
        ))}
      </div>

      <div className="mt-5 flex items-baseline justify-between">
        <p className="display text-2xl">Ingredients</p>
        <p className="text-xs text-sub">Tap to skip pantry items</p>
      </div>
      <div className="mt-2 divide-y divide-line/60 rounded-2xl border border-line bg-card">
        {meal.ingredients.map((x, idx) => {
          const on = picked.has(idx);
          const already = onList(x.item);
          return (
            <button key={idx} className="flex min-h-11 w-full items-center gap-3 px-3 py-2 text-left"
              onClick={() => setPicked((p) => { const n = new Set(p); if (n.has(idx)) n.delete(idx); else n.add(idx); return n; })}>
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${on ? 'border-pink bg-pink text-[#1a0d22]' : 'border-line text-transparent'}`}><CheckIcon size={13} /></span>
              <span className={`flex-1 ${on ? '' : 'text-sub'}`}>{x.qty && <span className="text-sub2">{x.qty} </span>}{x.item}</span>
              {already ? <span className="text-[11px] text-sub">on list</span> : x.staple ? <span className="text-[11px] text-sub">pantry</span> : null}
            </button>
          );
        })}
      </div>
      <button className="btn btn-pink mt-3 w-full" onClick={addToList} disabled={busy || picked.size === 0}>Add ingredients to grocery list</button>
      {msg && <p className="mt-2 text-center text-sm text-sub2">{msg}</p>}
      <ErrorText>{err}</ErrorText>

      <p className="display mt-6 text-2xl">Steps</p>
      <ol className="mt-2 space-y-3">
        {meal.steps.map((st, i) => (
          <li key={i} className="flex gap-3">
            <span className="display flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-pink/15 text-base text-pink">{i + 1}</span>
            <p className="pt-0.5 text-sub2">{st}</p>
          </li>
        ))}
      </ol>
      <button className="btn btn-ghost mt-6 w-full" onClick={() => { onClose(); setTimeout(() => onLog({ who: 'me', action: COOKED_DINNER, note: meal.name }), 250); }}>
        <HeartIcon size={16} className="text-pink" /> We made this · log “Cooked dinner”
      </button>
    </Sheet>
  );
}
