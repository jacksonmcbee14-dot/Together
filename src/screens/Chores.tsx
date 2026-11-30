// Chores v2: due today, a premade library, owners (person / either / alternate) and schedules.
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../state/store';
import * as api from '../lib/api';
import type { Chore } from '../lib/api';
import { CHORE_LIBRARY, WEEKDAYS, type Freq } from '../data/choreLibrary';
import { assigneeOf, freqLabel, occurrencesFor, upcoming, type Occurrence } from '../lib/chores';
import { DEFAULT_CHORE_POINTS, TAKE_OVER_CHORE } from '../config';
import { addDays, today } from '../lib/time';
import { ErrorText, ScreenHeader, Sheet } from '../components/ui';
import { CheckIcon, ChevronIcon, EditIcon, PlusIcon } from '../components/Icons';
import { nav, prettyDay } from '../lib/together';
import { buzz } from '../lib/haptics';

type Owner = { owner: Chore['owner']; assignee: string | null };

/** Shared completion logic (used by Today too). */
export function useChoreActions() {
  const s = useStore();
  const [msg, setMsg] = useState('');
  const complete = async (o: Occurrence) => {
    if (!s.uid || !s.coupleId) return;
    try {
      const d = await api.v3.completeChore(o.chore.id, o.occ, o.assignedTo);
      if (d.done_by === s.uid && !d.heart_id && Date.now() - new Date(d.created_at).getTime() < 15000) {
        const cover = !!o.assignedTo && o.assignedTo !== s.uid;
        const h = await s.logHeart({ doerId: s.uid, kind: 'chore', action: cover ? { key: TAKE_OVER_CHORE.key, label: `${TAKE_OVER_CHORE.label}: ${o.chore.name}`, points: TAKE_OVER_CHORE.points } : { key: 'chore', label: o.chore.name, points: o.chore.points } });
        if (h) await api.v3.attachHeart(d.id, h.id).catch(() => {});
      } else if (d.done_by !== s.uid) {
        setMsg(`${s.nameOf(d.done_by)} already got “${o.chore.name}”.`);
      }
      buzz(15);
      await Promise.all([s.reloaders?.chore_done(), s.reloaders?.chores()]);
    } catch (e) { setMsg(e instanceof Error ? e.message : String(e)); }
  };
  const undo = async (o: Occurrence) => {
    if (!o.done) return;
    await api.v3.undoChore(o.done.id);
    if (o.done.heart_id && o.done.done_by === s.uid) await api.deleteHeart(o.done.heart_id).catch(() => {});
    await Promise.all([s.reloaders?.chore_done(), s.reloaders?.chores(), s.reloaders?.hearts()]);
  };
  const move = async (o: Occurrence, day: string) => {
    if (!s.coupleId) return;
    await api.v3.moveChore({ chore_id: o.chore.id, couple_id: s.coupleId, occ: o.occ, to_day: day });
    await s.reloaders?.chore_moves();
  };
  return { complete, undo, move, msg, setMsg };
}

export function useOccurrencesToday() {
  const s = useStore();
  return useMemo(() => occurrencesFor(s.day, s.chores, s.choreDone, s.choreMoves), [s.day, s.chores, s.choreDone, s.choreMoves]);
}

export function ownerText(c: Chore, nameOf: (id: string) => string): string {
  if (c.owner === 'either') return 'Either of us';
  if (c.owner === 'alternate') return `Alternate · next: ${nameOf(assigneeOf(c) ?? '')}`;
  return nameOf(c.assignee_id ?? '');
}

export function ChoreRow({ o, actions, compact = false }: { o: Occurrence; actions: ReturnType<typeof useChoreActions>; compact?: boolean }) {
  const s = useStore();
  const [moving, setMoving] = useState(false);
  const mine = o.assignedTo === s.uid, theirs = !!o.assignedTo && o.assignedTo !== s.uid;
  const who = o.assignedTo ? s.nameOf(o.assignedTo) : 'Either of us';
  if (o.done) {
    return (
      <div className="flex min-h-12 items-center gap-3 py-2">
        <span className="theme-check flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pink text-on-accent"><CheckIcon size={16} /></span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sub line-through">{o.chore.name}</span>
          <span className="block text-xs text-sub">{s.nameOf(o.done.done_by)}{o.done.covered ? ` covered for ${s.nameOf(o.done.assigned_to ?? '')}` : ' did it'}</span>
        </span>
        <button className="min-h-11 px-2 text-sm font-semibold text-sub" onClick={() => actions.undo(o)}>Undo</button>
      </div>
    );
  }
  return (
    <div className="py-2">
      <div className="flex items-center gap-3">
        <motion.button whileTap={{ scale: 0.85 }} aria-label={`Done: ${o.chore.name}`} onClick={() => actions.complete(o)}
          className="theme-check flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-line text-transparent active:border-pink">
          <CheckIcon size={18} />
        </motion.button>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{o.chore.name}</span>
          <span className="block text-xs text-sub">{mine ? 'Yours' : who}{o.overdue ? ` · was due ${prettyDay(o.due)}` : ''}{!compact ? ` · ${freqLabel(o.chore)}` : ''}</span>
        </span>
        {!compact && <button className="min-h-11 px-2 text-xs font-semibold text-sub" onClick={() => setMoving((x) => !x)}>Move</button>}
      </div>
      {theirs && <button className="ml-14 mt-1 min-h-10 text-sm font-semibold text-pink" onClick={() => actions.complete(o)}>I’ve got this one</button>}
      {moving && (
        <div className="ml-14 mt-1 flex flex-wrap items-center gap-2">
          <button className="chip" onClick={() => { actions.move(o, addDays(s.day, 1)); setMoving(false); }}>Tomorrow</button>
          <input type="date" className="input !w-auto !py-2" min={addDays(s.day, 1)} onChange={(e) => { if (e.target.value) { actions.move(o, e.target.value); setMoving(false); } }} />
        </div>
      )}
    </div>
  );
}

export default function Chores({ sub }: { sub: string[] }) {
  const s = useStore();
  const actions = useChoreActions();
  const occ = useOccurrencesToday();
  const [adding, setAdding] = useState(sub[0] === 'add');
  const [editing, setEditing] = useState<Chore | null>(null);
  const next = useMemo(() => upcoming(s.day, 7, s.chores, s.choreMoves), [s.day, s.chores, s.choreMoves]);
  const open = occ.filter((o) => !o.done);
  const done = occ.filter((o) => o.done);
  const active = s.chores.filter((c) => !c.archived);
  return (
    <div className="space-y-4">
      <button onClick={() => nav('more')} className="-ml-2 flex min-h-11 items-center gap-1 text-sm font-semibold" style={{ color: 'var(--t-bg-sub)' }}><ChevronIcon size={18} /> Our Life</button>
      <ScreenHeader title="Chores" right={<button className="btn btn-pink !px-4" onClick={() => setAdding(true)}><PlusIcon size={18} /> Add chores</button>} />
      {actions.msg && <p className="rounded-xl bg-pink/15 px-3 py-2 text-sm" onClick={() => actions.setMsg('')}>{actions.msg}</p>}
      <div className="card">
        <p className="label mb-1">Today</p>
        {!open.length && !done.length && <p className="py-3 text-sm text-sub">Nothing due today.</p>}
        {!open.length && done.length > 0 && <p className="py-2 text-sm font-semibold text-pink">All of today’s chores are done.</p>}
        <div className="divide-y divide-line">{open.map((o) => <ChoreRow key={o.chore.id + o.occ} o={o} actions={actions} />)}</div>
        {done.length > 0 && <div className="mt-2 divide-y divide-line border-t border-line">{done.map((o) => <ChoreRow key={o.chore.id + o.occ} o={o} actions={actions} />)}</div>}
      </div>
      {next.length > 0 && (
        <div className="card">
          <p className="label mb-1">Next 7 days</p>
          {next.slice(0, 12).map((n) => (
            <div key={n.chore.id + n.day} className="flex min-h-10 items-center justify-between text-sm">
              <span className="truncate">{n.chore.name}</span>
              <span className="shrink-0 text-sub">{prettyDay(n.day)} · {assigneeOf(n.chore) ? s.nameOf(assigneeOf(n.chore)!) : 'Either'}</span>
            </div>
          ))}
        </div>
      )}
      <div className="card">
        <p className="label mb-1">All chores</p>
        {!active.length && <p className="py-3 text-sm text-sub">No chores yet. Tap “Add chores”.</p>}
        <div className="divide-y divide-line">
          {active.map((c) => (
            <button key={c.id} onClick={() => setEditing(c)} className="flex min-h-12 w-full items-center gap-3 py-2 text-left">
              <span className="min-w-0 flex-1"><span className="block font-semibold">{c.name}</span><span className="block text-xs text-sub">{freqLabel(c)} · {ownerText(c, s.nameOf)}</span></span>
              <EditIcon size={16} className="text-sub" />
            </button>
          ))}
        </div>
      </div>
      <AddChores open={adding} onClose={() => { setAdding(false); if (sub[0] === 'add') nav('chores'); }} />
      <EditChore chore={editing} onClose={() => setEditing(null)} />
    </div>
  );
}

// ───────────── Owner + schedule pickers ─────────────
function OwnerPicker({ value, onChange }: { value: Owner; onChange: (o: Owner) => void }) {
  const s = useStore();
  const opts: [string, Owner][] = [
    ...s.members.map((m) => [m.name, { owner: 'person', assignee: m.id }] as [string, Owner]),
    ['Either of us', { owner: 'either', assignee: null }],
    ['Alternate', { owner: 'alternate', assignee: s.uid }],
  ];
  return (
    <div className="flex flex-wrap gap-2">
      {opts.map(([l, o]) => {
        const on = value.owner === o.owner && (o.owner !== 'person' || value.assignee === o.assignee);
        return <button key={l} className={`chip ${on ? 'chip-on' : ''}`} onClick={() => onChange(o)}>{l}</button>;
      })}
    </div>
  );
}

type Sched = { freq: Freq; days: number[]; once_on: string | null };
function SchedulePicker({ value, onChange }: { value: Sched; onChange: (v: Sched) => void }) {
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-4 gap-1.5">
        {([['daily', 'Daily'], ['weekdays', 'Some days'], ['weekly', 'Weekly'], ['once', 'One time']] as const).map(([k, l]) => (
          <button key={k} className={`chip justify-center !px-1 text-xs ${value.freq === k ? 'chip-on' : ''}`} onClick={() => onChange({ ...value, freq: k, days: k === 'weekdays' && !value.days.length ? [1, 4] : value.days, once_on: k === 'once' ? value.once_on ?? today() : value.once_on })}>{l}</button>
        ))}
      </div>
      {(value.freq === 'weekdays' || value.freq === 'weekly') && (
        <div className="grid grid-cols-7 gap-1">
          {WEEKDAYS.map((w, i) => {
            const on = value.days.includes(i);
            return <button key={w} aria-pressed={on} className={`chip justify-center !px-0 text-xs ${on ? 'chip-on' : ''}`}
              onClick={() => onChange({ ...value, days: value.freq === 'weekly' ? [i] : on ? value.days.filter((d) => d !== i) : [...value.days, i] })}>{w}</button>;
          })}
        </div>
      )}
      {value.freq === 'weekly' && <p className="text-xs text-sub">Shows up on that day and stays until it’s done that week.</p>}
      {value.freq === 'once' && <input type="date" className="input" value={value.once_on ?? ''} onChange={(e) => onChange({ ...value, once_on: e.target.value })} />}
    </div>
  );
}

// ───────────── Library (multi-select) ─────────────
type Pick = Sched & Owner & { name: string };
function AddChores({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useStore();
  const [picked, setPicked] = useState<Record<string, Pick>>({});
  const [custom, setCustom] = useState('');
  const [editKey, setEditKey] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const existing = new Set(s.chores.filter((c) => !c.archived).map((c) => c.name.toLowerCase()));
  const toggle = (name: string, freq: Freq, days: number[] = []) => setPicked((p) => {
    const n = { ...p };
    if (n[name]) delete n[name]; else n[name] = { name, freq, days: freq === 'weekly' ? [new Date().getDay()] : days, once_on: freq === 'once' ? today() : null, owner: 'either', assignee: null };
    return n;
  });
  const addCustom = () => { const n = custom.trim(); if (!n) return; toggle(n, 'weekly'); setEditKey(n); setCustom(''); };
  const save = async () => {
    if (!s.coupleId) return;
    const rows = Object.values(picked).map((p) => ({
      couple_id: s.coupleId!, name: p.name, freq: p.freq, days: p.days, once_on: p.once_on, owner: p.owner,
      assignee_id: p.owner === 'person' ? p.assignee : p.owner === 'alternate' ? p.assignee : null,
      next_assignee_id: p.owner === 'alternate' ? p.assignee : null, points: DEFAULT_CHORE_POINTS, times_per_week: 1,
    }));
    try { await api.v3.addChores(rows); await s.reloaders?.chores(); setPicked({}); buzz([15, 30]); onClose(); } catch (e) { setErr(String(e)); }
  };
  const count = Object.keys(picked).length;
  const ed = editKey ? picked[editKey] : null;
  return (
    <Sheet open={open} onClose={onClose} title="Add chores">
      <div className="space-y-4 pb-24">
        <div className="flex gap-2">
          <input className="input flex-1" placeholder="Custom chore" value={custom} onChange={(e) => setCustom(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addCustom()} />
          <button className="btn btn-ghost !px-4" onClick={addCustom} disabled={!custom.trim()}>Add</button>
        </div>
        {Object.values(picked).filter((p) => !CHORE_LIBRARY.some((c) => c.chores.some((x) => x.name === p.name))).map((p) => (
          <PickedRow key={p.name} p={p} onEdit={() => setEditKey(p.name)} onRemove={() => toggle(p.name, p.freq)} />
        ))}
        {CHORE_LIBRARY.map((cat) => (
          <div key={cat.category}>
            <p className="label mb-1">{cat.category}</p>
            <div className="divide-y divide-line rounded-2xl border border-line bg-card px-3">
              {cat.chores.map((c) => {
                const p = picked[c.name];
                const have = existing.has(c.name.toLowerCase());
                return (
                  <div key={c.name} className="flex min-h-12 items-center gap-3 py-1.5">
                    <button aria-pressed={!!p} onClick={() => toggle(c.name, c.freq, c.days)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                      <span className={`theme-check flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-2 ${p ? 'border-pink bg-pink text-on-accent' : 'border-line text-transparent'}`}><CheckIcon size={14} /></span>
                      <span className="min-w-0"><span className="block">{c.name}</span>
                        <span className="block text-xs text-sub">{p ? `${freqLabel({ freq: p.freq, days: p.days, once_on: p.once_on })} · ${p.owner === 'either' ? 'Either of us' : p.owner === 'alternate' ? 'Alternate' : s.nameOf(p.assignee ?? '')}` : have ? 'Already on your list' : freqLabel({ freq: c.freq, days: c.days ?? [], once_on: null })}</span></span>
                    </button>
                    {p && <button className="min-h-11 px-2 text-xs font-semibold text-pink" onClick={() => setEditKey(c.name)}>Edit</button>}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        <ErrorText>{err}</ErrorText>
      </div>
      <div className="sticky bottom-0 -mx-5 border-t border-line bg-sheet px-5 py-3">
        <button className="btn btn-pink min-h-12 w-full" disabled={!count} onClick={save}>{count ? `Add ${count} chore${count > 1 ? 's' : ''}` : 'Pick some chores'}</button>
      </div>
      <Sheet open={!!ed} onClose={() => setEditKey(null)} title={ed?.name}>
        {ed && (
          <div className="space-y-4 pb-4">
            <div><p className="label mb-2">How often</p><SchedulePicker value={ed} onChange={(v) => setPicked((p) => ({ ...p, [ed.name]: { ...ed, ...v } }))} /></div>
            <div><p className="label mb-2">Whose</p><OwnerPicker value={ed} onChange={(v) => setPicked((p) => ({ ...p, [ed.name]: { ...ed, ...v } }))} /></div>
            <button className="btn btn-pink w-full" onClick={() => setEditKey(null)}>Done</button>
          </div>
        )}
      </Sheet>
    </Sheet>
  );
}

function PickedRow({ p, onEdit, onRemove }: { p: Pick; onEdit: () => void; onRemove: () => void }) {
  return (
    <div className="flex min-h-12 items-center gap-3 rounded-2xl border border-pink bg-card px-3">
      <span className="flex-1 font-semibold">{p.name}</span>
      <button className="min-h-11 px-2 text-xs font-semibold text-pink" onClick={onEdit}>Edit</button>
      <button className="min-h-11 px-2 text-xs text-sub" onClick={onRemove}>Remove</button>
    </div>
  );
}

function EditChore({ chore, onClose }: { chore: Chore | null; onClose: () => void }) {
  const s = useStore();
  const [d, setD] = useState<(Sched & Owner & { name: string; points: number }) | null>(null);
  const [lastId, setLastId] = useState<string | null>(null);
  if ((chore?.id ?? null) !== lastId) {
    setLastId(chore?.id ?? null);
    if (chore) setD({ name: chore.name, freq: chore.freq, days: chore.days, once_on: chore.once_on, owner: chore.owner, assignee: chore.owner === 'alternate' ? assigneeOf(chore) : chore.assignee_id, points: chore.points });
  }
  if (!chore || !d) return <Sheet open={false} onClose={onClose}>{null}</Sheet>;
  const save = async () => {
    await api.saveChore({ id: chore.id, couple_id: chore.couple_id, name: d.name.trim() || chore.name, freq: d.freq, days: d.days, once_on: d.once_on, owner: d.owner,
      assignee_id: d.owner === 'either' ? null : d.assignee, next_assignee_id: d.owner === 'alternate' ? d.assignee : null, points: d.points });
    await s.reloaders?.chores(); onClose();
  };
  const remove = async () => { if (confirm(`Delete “${chore.name}”?`)) { await api.deleteChore(chore.id); await s.reloaders?.chores(); onClose(); } };
  return (
    <Sheet open={!!chore} onClose={onClose} title="Edit chore">
      <div className="space-y-4 pb-4">
        <input className="input" value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} />
        <div><p className="label mb-2">How often</p><SchedulePicker value={d} onChange={(v) => setD({ ...d, ...v })} /></div>
        <div><p className="label mb-2">Whose</p><OwnerPicker value={d} onChange={(v) => setD({ ...d, ...v })} /></div>
        <div className="flex items-center justify-between"><span className="font-semibold">Points</span>
          <div className="flex items-center gap-2"><button className="chip" onClick={() => setD({ ...d, points: Math.max(1, d.points - 1) })}>−</button><span className="display w-6 text-center text-xl">{d.points}</span><button className="chip" onClick={() => setD({ ...d, points: Math.min(10, d.points + 1) })}>+</button></div>
        </div>
        <button className="btn btn-pink w-full" onClick={save}>Save</button>
        <button className="btn btn-ghost w-full" onClick={remove}>Delete chore</button>
      </div>
    </Sheet>
  );
}
