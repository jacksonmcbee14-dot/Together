import { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../state/store';
import { useTheme } from '../themes/ThemeProvider';
import * as api from '../lib/api';
import type { Chore } from '../lib/api';
import { Bar, ErrorText, ScreenHeader, Sheet } from '../components/ui';
import { CheckIcon, EditIcon, MinusIcon, PlusIcon } from '../components/Icons';
import { DEFAULT_CHORE_POINTS, TAKE_OVER_CHORE } from '../config';
import { buzz } from '../lib/haptics';

export default function Chores() {
  const { chores, members, checksFor, colorOf } = useStore();
  const { vocab } = useTheme();
  const [editing, setEditing] = useState<Partial<Chore> | null>(null);

  const groups = [
    ...members.map((m) => ({ key: m.id, title: m.name, color: colorOf(m.id), items: chores.filter((c) => c.assignee_id === m.id) })),
    { key: 'together', title: 'Together', color: 'together' as const, items: chores.filter((c) => !c.assignee_id || !members.some((m) => m.id === c.assignee_id)) },
  ];
  const total = chores.reduce((n, c) => n + c.times_per_week, 0);
  const done = chores.reduce((n, c) => n + Math.min(c.times_per_week, checksFor(c.id).length), 0);

  return (
    <div>
      <ScreenHeader title={vocab.chores} right={<button className="btn btn-pink !px-4" onClick={() => setEditing({})}><PlusIcon size={18} /> Add</button>} />
      <div className="card mb-4">
        <div className="mb-2 flex items-baseline justify-between">
          <p className="label">This week</p>
          <p className="display text-2xl">{done}<span className="text-sub">/{total}</span></p>
        </div>
        <Bar value={total ? done / total : 0} />
        <p className="mt-2 text-xs text-sub">Resets Sunday at midnight. Doing your partner’s chore counts as “{TAKE_OVER_CHORE.label}” (+{TAKE_OVER_CHORE.points}).</p>
      </div>

      {!chores.length && (
        <div className="card py-10 text-center">
          <p className="text-sub2">No chores yet.</p>
          <button className="btn btn-ghost mt-4" onClick={() => setEditing({})}>Add your first chore</button>
        </div>
      )}

      <div className="space-y-4">
        {groups.filter((g) => g.items.length).map((g) => {
          const gTotal = g.items.reduce((n, c) => n + c.times_per_week, 0);
          const gDone = g.items.reduce((n, c) => n + Math.min(c.times_per_week, checksFor(c.id).length), 0);
          return (
            <div key={g.key}>
              <div className="mb-2 flex items-center justify-between px-1">
                <p className={`display text-2xl ${g.color === 'pink' ? 'text-pink' : g.color === 'orange' ? 'text-orange' : 'text-ink'}`}>{g.title}</p>
                <p className="text-sm text-sub">{gDone}/{gTotal}</p>
              </div>
              <div className="card divide-y divide-line/70 !py-1">
                {g.items.map((c) => <ChoreRow key={c.id} chore={c} onEdit={() => setEditing(c)} />)}
              </div>
            </div>
          );
        })}
      </div>
      <ChoreEditor chore={editing} onClose={() => setEditing(null)} />
    </div>
  );
}

function ChoreRow({ chore, onEdit }: { chore: Chore; onEdit: () => void }) {
  const { checksFor, checkChore, uncheckChore, uid, nameOf, colorOf, partnerName } = useStore();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const checks = checksFor(chore.id);
  const n = checks.length;
  const complete = n >= chore.times_per_week;
  const multi = chore.times_per_week > 1;
  const takeOver = chore.assignee_id && chore.assignee_id !== uid;

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true); setMsg('');
    try { await fn(); } catch (e) { setMsg(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  };
  const tap = () => run(async () => {
    if (!complete) { await checkChore(chore); return; }
    const ok = await uncheckChore(chore);
    if (!ok) { setMsg(`Only ${nameOf(checks[0]?.done_by)} can undo that.`); buzz(10); }
  });
  const undo = () => run(async () => {
    const ok = await uncheckChore(chore);
    if (!ok) setMsg(`Only ${partnerName} can undo their check.`);
  });
  const doneBy = checks[checks.length - 1]?.done_by;
  const c = colorOf(doneBy);

  return (
    <div className="py-2">
      <div className="flex items-center gap-3">
        <motion.button whileTap={{ scale: 0.85 }} onClick={tap} disabled={busy} aria-label={complete ? 'Undo' : 'Check off'}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 transition ${complete ? (c === 'pink' ? 'border-pink bg-pink text-on-accent' : 'border-orange bg-orange text-on-accent2') : 'border-line text-transparent'}`}>
          <CheckIcon size={20} />
        </motion.button>
        <div className="min-w-0 flex-1" onClick={onEdit}>
          <p className={`font-semibold ${complete ? 'text-sub line-through decoration-2' : ''}`}>{chore.name}</p>
          <p className="text-xs text-sub">
            +{takeOver ? TAKE_OVER_CHORE.points : chore.points}{takeOver ? ' if you take it over' : ''}
            {multi ? ` · ${n}/${chore.times_per_week} this week` : ''}
            {complete && doneBy ? ` · ${nameOf(doneBy)}` : ''}
          </p>
        </div>
        {multi && n > 0 && !complete && (
          <button onClick={undo} className="flex h-11 w-9 items-center justify-center text-sub" aria-label="Undo one"><MinusIcon size={16} /></button>
        )}
        <button onClick={onEdit} className="flex h-11 w-9 items-center justify-center text-sub" aria-label="Edit"><EditIcon size={18} /></button>
      </div>
      {msg && <p className="ml-14 mt-1 text-xs text-pink">{msg}</p>}
    </div>
  );
}

function ChoreEditor({ chore, onClose }: { chore: Partial<Chore> | null; onClose: () => void }) {
  const { coupleId, members, reloaders } = useStore();
  const [name, setName] = useState('');
  const [assignee, setAssignee] = useState<string | null>(null);
  const [points, setPoints] = useState(DEFAULT_CHORE_POINTS);
  const [times, setTimes] = useState(1);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [lastId, setLastId] = useState<string | undefined | null>(null);

  // Reset fields when a different chore is opened.
  const key = chore ? chore.id ?? 'new' : null;
  if (key !== lastId) {
    setLastId(key);
    if (chore) {
      setName(chore.name ?? ''); setAssignee(chore.assignee_id ?? null);
      setPoints(chore.points ?? DEFAULT_CHORE_POINTS); setTimes(chore.times_per_week ?? 1); setErr('');
    }
  }

  const save = async () => {
    if (!coupleId || !name.trim()) return;
    setBusy(true); setErr('');
    try {
      await api.saveChore({ ...(chore?.id ? { id: chore.id } : {}), couple_id: coupleId, name: name.trim(), assignee_id: assignee, points, times_per_week: times });
      await reloaders?.chores();
      onClose();
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  };
  const remove = async () => {
    if (!chore?.id) return;
    setBusy(true);
    try { await api.deleteChore(chore.id); await reloaders?.chores(); await reloaders?.chore_checks(); onClose(); } finally { setBusy(false); }
  };

  const Stepper = ({ value, set, min, max }: { value: number; set: (n: number) => void; min: number; max: number }) => (
    <div className="flex items-center rounded-2xl border border-line bg-field">
      <button className="flex h-11 w-11 items-center justify-center text-sub" onClick={() => set(Math.max(min, value - 1))}><MinusIcon /></button>
      <span className="display w-8 text-center text-2xl">{value}</span>
      <button className="flex h-11 w-11 items-center justify-center text-sub" onClick={() => set(Math.min(max, value + 1))}><PlusIcon size={18} /></button>
    </div>
  );

  return (
    <Sheet open={!!chore} onClose={onClose} title={chore?.id ? 'Edit chore' : 'New chore'}>
      <div className="space-y-4">
        <input className="input" placeholder="e.g. Take out the trash" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
        <div>
          <p className="label mb-2">Whose is it</p>
          <div className="flex flex-wrap gap-2">
            {members.map((m) => (
              <button key={m.id} className={`chip ${assignee === m.id ? 'chip-on' : ''}`} onClick={() => setAssignee(m.id)}>{m.name}</button>
            ))}
            <button className={`chip ${assignee === null ? 'chip-on' : ''}`} onClick={() => setAssignee(null)}>Together</button>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div><p className="font-semibold">Points</p><p className="text-xs text-sub">Default {DEFAULT_CHORE_POINTS}</p></div>
          <Stepper value={points} set={setPoints} min={1} max={10} />
        </div>
        <div className="flex items-center justify-between">
          <div><p className="font-semibold">Times per week</p><p className="text-xs text-sub">e.g. walk Priscilla 5×</p></div>
          <Stepper value={times} set={setTimes} min={1} max={14} />
        </div>
        <ErrorText>{err}</ErrorText>
        <button className="btn btn-pink w-full" onClick={save} disabled={busy || !name.trim()}>Save</button>
        {chore?.id && <button className="btn btn-ghost w-full !text-pink" onClick={remove} disabled={busy}>Delete chore</button>}
      </div>
    </Sheet>
  );
}
