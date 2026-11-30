import { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../state/store';
import { useTheme } from '../themes/ThemeProvider';
import * as api from '../lib/api';
import { Avatar, Bar, ErrorText, ScreenHeader, Sheet } from '../components/ui';
import { CheckIcon, EditIcon, MinusIcon, PlusIcon, SparkIcon, TrophyIcon } from '../components/Icons';
import { CHALLENGE_POINTS } from '../config';
import { addDays, weekStart } from '../lib/time';

export default function Weekly() {
  const { members, rewardFor, weeklyCount, colorOf, uid, challengeDef, challenge, bumpChallenge, day } = useStore();
  const { vocab, family } = useTheme();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const progress = challenge?.progress ?? 0;
  const done = !!challenge?.completed_at;
  const resets = new Date(addDays(weekStart(day), 7) + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' });

  const bump = async (d: 1 | -1) => { setBusy(true); try { await bumpChallenge(d); } finally { setBusy(false); } };

  return (
    <div className="space-y-4">
      <ScreenHeader title={vocab.weekly} />
      <p className="-mt-3 text-sm text-sub">Fresh week starts {resets}, midnight.</p>

      <div className="theme-challenge-card card relative overflow-hidden !p-5">
        <div className="theme-challenge-glow pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-pink/25 blur-3xl" />
        <p className="label relative flex items-center gap-1.5 text-pink"><SparkIcon size={14} /> {vocab.challenge}</p>
        <h2 className="display relative mt-2 text-[40px]">{challengeDef.title}</h2>
        <p className="relative mt-1 text-sub2">{challengeDef.detail}</p>
        <p className="relative mt-1 text-sm text-sub">Complete it for +{CHALLENGE_POINTS} each.</p>
        <div className="relative mt-5 flex items-center gap-2">
          {Array.from({ length: challengeDef.target }).map((_, i) => (
            <motion.span key={i} animate={{ scale: i < progress ? 1 : 0.9 }} className={`theme-check flex h-11 flex-1 items-center justify-center rounded-2xl border ${i < progress ? 'border-pink bg-pink text-on-accent' : 'border-line bg-track text-transparent'}`}>
              <CheckIcon size={20} />
            </motion.span>
          ))}
        </div>
        {done ? (
          <p className="relative mt-4 rounded-2xl bg-pink/15 px-4 py-3 text-center font-semibold">Done. +{CHALLENGE_POINTS} each.</p>
        ) : (
          <div className="relative mt-4 flex gap-2">
            {progress > 0 && <button className="btn btn-ghost !px-4" disabled={busy} onClick={() => bump(-1)} aria-label="Undo"><MinusIcon /></button>}
            <button className="btn btn-pink glow-pink flex-1" disabled={busy} onClick={() => bump(1)}>
              {challengeDef.target - progress === 1 ? 'Mark complete' : 'We did one'}
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between px-1 pt-2">
        <p className="display text-2xl">{vocab.rewards}</p>
        <TrophyIcon size={20} className="text-sub" />
      </div>
      {members.map((m) => {
        const r = rewardFor(m.id, m.name);
        const n = weeklyCount(m.id);
        const earned = n >= r.target;
        const mine = m.id === uid;
        return (
          <div key={m.id} className={`theme-reward-ticket card ${earned ? (colorOf(m.id) === 'pink' ? 'border-pink/60 glow-pink' : 'border-orange/60 glow-orange') : ''}`}>
            <div className="flex items-center gap-3">
              {family.id === "classic" ? <Avatar name={m.name} color={colorOf(m.id)} /> : <TrophyIcon size={32} className="shrink-0 text-pink" />}
              <div className="min-w-0 flex-1">
                <p className="text-xs text-sub">{mine ? 'Your reward' : `${m.name}’s reward`}</p>
                <p className="truncate font-semibold">{r.title}</p>
              </div>
              {mine && <button className="flex h-11 w-11 items-center justify-center rounded-full bg-card2 text-sub" onClick={() => setEditing(true)} aria-label="Change reward"><EditIcon size={18} /></button>}
            </div>
            <div className="mt-3 flex items-end justify-between">
              <span className="display text-4xl">{n}<span className="text-xl text-sub"> / {r.target} hearts</span></span>
              {earned && <span className={`text-sm font-bold uppercase tracking-wider ${colorOf(m.id) === 'pink' ? 'text-pink' : 'text-orange'}`}>Earned</span>}
            </div>
            <div className="mt-2"><Bar value={n / r.target} color={colorOf(m.id)} height={12} /></div>
          </div>
        );
      })}
      <p className="px-1 text-xs text-sub">Every heart where you did the thing counts: logged, appreciated, chores and the challenge.</p>
      <RewardEditor open={editing} onClose={() => setEditing(false)} />
    </div>
  );
}

function RewardEditor({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { uid, me, coupleId, rewardFor, reloaders } = useStore();
  const cur = uid && me ? rewardFor(uid, me.name) : null;
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState(10);
  const [err, setErr] = useState('');
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open && cur) { setTitle(cur.title); setTarget(cur.target); setErr(''); }
  }
  const save = async () => {
    if (!uid || !coupleId || !title.trim()) return;
    try {
      await api.saveReward({ couple_id: coupleId, user_id: uid, title: title.trim(), target });
      await reloaders?.rewards();
      onClose();
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
  };
  return (
    <Sheet open={open} onClose={onClose} title="Your reward">
      <div className="space-y-4">
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Round of golf" maxLength={60} />
        <div className="flex items-center justify-between">
          <div><p className="font-semibold">Hearts needed</p><p className="text-xs text-sub">Per week</p></div>
          <div className="flex items-center rounded-2xl border border-line bg-field">
            <button className="flex h-11 w-11 items-center justify-center text-sub" onClick={() => setTarget((t) => Math.max(1, t - 1))}><MinusIcon /></button>
            <span className="display w-10 text-center text-2xl">{target}</span>
            <button className="flex h-11 w-11 items-center justify-center text-sub" onClick={() => setTarget((t) => Math.min(100, t + 1))}><PlusIcon size={18} /></button>
          </div>
        </div>
        <ErrorText>{err}</ErrorText>
        <button className="btn btn-pink w-full" onClick={save} disabled={!title.trim()}>Save</button>
      </div>
    </Sheet>
  );
}
