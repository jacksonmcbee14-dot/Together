// Plans: Pick our night (date rounds), surprise dates, saved matches and ideas.
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../state/store';
import * as api from '../lib/api';
import type { DateRound, Plan } from '../lib/api';
import { BUDGETS, PREFS, TIMES, deal, type Constraints, type DateIdea, type Pref } from '../data/dateIdeas';
import { allIdeas, dayWord, DRESS, hintSentence, ideaById, isPast, nav, timeOf, useDraft } from '../lib/together';
import { Reveal } from '../components/Reveal';
import { ErrorText, ScreenHeader, Sheet } from '../components/ui';
import { CheckIcon, ChevronIcon, HeartIcon, PlusIcon, SparkIcon, StarIcon, TrashIcon, XIcon } from '../components/Icons';
import { buzz } from '../lib/haptics';
import { MemoryForm } from './Memories';

const costLabel = (c: number) => (c === 0 ? 'Free' : c === 1 ? 'Under $20' : 'Under $50');
const minLabel = (m: number) => (m <= 20 ? '20 min' : m < 60 ? `${m} min` : m === 60 ? '1 hr' : m < 240 ? `${Math.round(m / 60)} hrs` : 'All evening');
const Back = ({ to = 'plans' }: { to?: string }) => (
  <button onClick={() => nav(to)} className="-ml-2 mb-1 flex min-h-11 items-center gap-1 pr-3 text-sm font-semibold" style={{ color: 'var(--t-bg-sub)' }}><ChevronIcon size={18} /> Back</button>
);

// ─────────────────────────── Router ───────────────────────────
export default function Plans({ sub }: { sub: string[] }) {
  if (sub[0] === 'new') return <NewRound quick={sub[1] === 'quick'} />;
  if (sub[0] === 'round' && sub[1]) return <RoundScreen id={sub[1]} />;
  if (sub[0] === 'surprise' && sub[1]) return <SurprisePlanner ideaId={decodeURIComponent(sub[1])} planId={sub[2]} />;
  if (sub[0] === 'plan' && sub[1]) return <PlanDetail id={sub[1]} />;
  if (sub[0] === 'idea') return <IdeaScreen />;
  return <PlansHub />;
}

// ─────────────────────────── Hub ───────────────────────────
function PlansHub() {
  const s = useStore();
  const [planFor, setPlanFor] = useState<DateIdea | null>(null);
  const ideas = useMemo(() => allIdeas(s.customIdeas), [s.customIdeas]);
  const active = s.rounds.filter((r) => r.status !== 'closed');
  const upcoming = s.plans.filter((p) => p.status === 'planned').sort((a, b) => (a.at ?? '9').localeCompare(b.at ?? '9'));
  const matches = s.savedIdeas.filter((x) => x.source === 'match');
  const saved = s.savedIdeas.filter((x) => x.source === 'saved');
  const quickStart = async () => {
    if (!s.coupleId || !s.uid) return;
    const c: Constraints = { budget: 1, minutes: 20, prefs: [], quick: true };
    const r = await api.v3.startRound({ couple_id: s.coupleId, started_by: s.uid, mode: 'pass', constraints: c, ideas: deal(ideas, c, 5).map((i) => i.id) });
    await s.reloaders?.date_rounds();
    nav(`plans/round/${r.id}`);
  };
  return (
    <div className="space-y-4">
      <ScreenHeader title="Dates" />
      <div className="card space-y-3">
        <p className="display text-[26px]">Pick our night</p>
        <p className="text-sm text-sub2">Five ideas, two private picks, one match.</p>
        <button className="btn btn-pink w-full" onClick={() => nav('plans/new')}><HeartIcon size={18} /> Start a round</button>
        <button className="btn btn-ghost w-full" onClick={quickStart}><SparkIcon size={16} /> We’ve got 20 minutes</button>
      </div>

      {active.map((r) => <RoundCard key={r.id} r={r} />)}

      {upcoming.length > 0 && (
        <Section title="Coming up">
          {upcoming.map((p) => <PlanRow key={p.id} p={p} />)}
        </Section>
      )}

      {matches.length > 0 && (
        <Section title="Our matches">
          {matches.map((m) => { const i = ideaById(m.idea_id, s.customIdeas); return i && <IdeaRow key={m.idea_id} idea={i} onPlan={() => setPlanFor(i)} onRemove={() => s.coupleId && api.v3.unsaveIdea(s.coupleId, m.idea_id).then(() => s.reloaders?.saved_ideas())} />; })}
        </Section>
      )}
      <Section title="Saved ideas" action={<button className="flex min-h-11 items-center gap-1 text-sm font-semibold text-pink" onClick={() => nav('plans/idea')}><PlusIcon size={16} /> Add your own</button>}>
        {!saved.length && <p className="py-2 text-sm text-sub">Save ideas from the + button or from a round.</p>}
        {saved.map((m) => { const i = ideaById(m.idea_id, s.customIdeas); return i && <IdeaRow key={m.idea_id} idea={i} onPlan={() => setPlanFor(i)} onRemove={() => s.coupleId && api.v3.unsaveIdea(s.coupleId, m.idea_id).then(() => s.reloaders?.saved_ideas())} />; })}
      </Section>
      <PastPlans />
      <PlanSheet idea={planFor} onClose={() => setPlanFor(null)} />
    </div>
  );
}

function Section({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="card">
      <div className="mb-1 flex items-center justify-between"><p className="label">{title}</p>{action}</div>
      <div className="divide-y divide-line">{children}</div>
    </div>
  );
}

function IdeaRow({ idea, onPlan, onRemove }: { idea: DateIdea; onPlan: () => void; onRemove: () => void }) {
  return (
    <div className="py-3">
      <p className="font-semibold">{idea.title}</p>
      <p className="text-sm text-sub2">{idea.blurb}</p>
      <p className="mt-0.5 text-xs text-sub">{costLabel(idea.cost)} · {minLabel(idea.minutes)}</p>
      <div className="mt-2 flex gap-2">
        <button className="btn btn-pink min-h-10 flex-1 !px-3 text-sm" onClick={onPlan}>Make it a plan</button>
        <button className="btn btn-ghost min-h-10 flex-1 !px-3 text-sm" onClick={() => nav(`plans/surprise/${encodeURIComponent(idea.id)}`)}>I’ll plan this one</button>
        <button className="btn btn-ghost min-h-10 !px-3" aria-label="Remove" onClick={onRemove}><TrashIcon size={16} /></button>
      </div>
    </div>
  );
}

function PlanRow({ p }: { p: Plan }) {
  const s = useStore();
  const mine = p.planner_id === s.uid;
  const secret = s.secrets.find((x) => x.plan_id === p.id);
  const hidden = p.surprise && !p.revealed_at;
  const title = hidden ? (mine ? secret?.title ?? 'Your surprise' : 'A surprise') : p.title ?? 'Date';
  return (
    <button onClick={() => nav(`plans/plan/${p.id}`)} className="flex w-full items-center gap-3 py-3 text-left">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pink/15 text-pink">{p.surprise ? <SparkIcon size={16} /> : <HeartIcon size={16} />}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{title}</span>
        <span className="block truncate text-sm text-sub2">
          {hidden && !mine ? hintSentence(s.nameOf(p.planner_id), p.at, p.hints) : p.at ? `${dayWord(p.at)[0].toUpperCase() + dayWord(p.at).slice(1)} at ${timeOf(p.at)}` : 'No time yet'}
          {hidden && mine ? ' · hidden from ' + s.partnerName : ''}
        </span>
      </span>
    </button>
  );
}

function PastPlans() {
  const s = useStore();
  const past = s.plans.filter((p) => p.status !== 'planned').slice(-5).reverse();
  if (!past.length) return null;
  return (
    <Section title="Recent dates">
      {past.map((p) => (
        <button key={p.id} onClick={() => (p.memory_id ? nav(`memories/${p.memory_id}`) : nav(`plans/plan/${p.id}`))} className="flex w-full items-center justify-between py-3 text-left">
          <span className="truncate">{p.title ?? 'Surprise date'}</span>
          <span className="text-xs text-sub">{p.status === 'done' ? 'Saved' : 'Skipped'}</span>
        </button>
      ))}
    </Section>
  );
}

function RoundCard({ r }: { r: DateRound }) {
  const s = useStore();
  const mineDone = r.done_users.includes(s.uid ?? '');
  const theirsDone = r.done_users.some((u) => u !== s.uid);
  const label = r.status === 'matched' ? 'You matched! Tap to reveal.' : r.status === 'nomatch' ? 'No overlap this time. Deal fresh ideas?' : !mineDone && theirsDone ? `${s.partnerName} made their picks. Make yours.` : mineDone ? `Waiting on ${s.partnerName}.` : 'Your round is ready to pick.';
  return (
    <button onClick={() => nav(`plans/round/${r.id}`)} className="card flex w-full items-center gap-3 text-left">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-pink text-on-accent"><HeartIcon size={18} /></span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{r.constraints.quick ? '20-minute round' : 'Date round'}</span>
        <span className="block text-sm text-sub2">{label}</span>
      </span>
    </button>
  );
}

// ─────────────────────────── New round ───────────────────────────
function NewRound({ quick }: { quick: boolean }) {
  const s = useStore();
  const [c, setC] = useDraft<Constraints>('round-setup', { budget: 1, minutes: 120, prefs: [] });
  const [err, setErr] = useState('');
  const [starting, setStarting] = useState(false);
  const ideas = useMemo(() => allIdeas(s.customIdeas), [s.customIdeas]);
  const cons: Constraints = quick ? { budget: c.budget, minutes: 20, prefs: [], quick: true } : c;
  const pool = ideas.filter((i) => deal([i], cons, 1).length);
  const start = async () => {
    if (!s.coupleId || !s.uid || starting) return;
    const picked = deal(ideas, cons, 5);
    if (picked.length < 3) { setErr('Not enough ideas fit. Try a bigger budget or more time.'); return; }
    setStarting(true); setErr('');
    try {
      const r = await api.v3.startRound({ couple_id: s.coupleId, started_by: s.uid, mode: 'pass', constraints: cons, ideas: picked.map((i) => i.id) });
      await s.reloaders?.date_rounds();
      nav(`plans/round/${r.id}`);
    } catch (e) { setErr(String(e)); } finally { setStarting(false); }
  };
  const toggle = (p: Pref) => setC((x) => ({ ...x, prefs: x.prefs.includes(p) ? x.prefs.filter((y) => y !== p) : [...x.prefs, p] }));
  return (
    <div className="space-y-4">
      <Back />
      <ScreenHeader title="Pick our night" />
      <div className="card space-y-4">
        <div>
          <p className="label mb-2">Budget</p>
          <div className="grid grid-cols-3 gap-2">{BUDGETS.map((b) => <button key={b.key} className={`chip justify-center ${c.budget === b.key ? 'chip-on' : ''}`} onClick={() => setC((x) => ({ ...x, budget: b.key }))}>{b.label}</button>)}</div>
        </div>
        {!quick && (
          <>
            <div>
              <p className="label mb-2">Time we have</p>
              <div className="grid grid-cols-4 gap-2">{TIMES.map((t) => <button key={t.key} className={`chip justify-center !px-1 ${c.minutes === t.key ? 'chip-on' : ''}`} onClick={() => setC((x) => ({ ...x, minutes: t.key }))}>{t.label}</button>)}</div>
            </div>
            <div>
              <p className="label mb-2">Optional</p>
              <div className="flex flex-wrap gap-2">{PREFS.map((p) => <button key={p.key} className={`chip ${c.prefs.includes(p.key) ? 'chip-on' : ''}`} onClick={() => toggle(p.key)}>{p.label}</button>)}</div>
            </div>
          </>
        )}
        <p className="text-sm text-sub">{pool.length} ideas fit. We’ll deal you five.</p>
        <ErrorText>{err}</ErrorText>
        <button className="btn btn-pink w-full" disabled={pool.length < 3 || starting} onClick={start}>{starting ? 'Dealing…' : `Deal ${Math.min(5,pool.length)} ideas`}</button>
      </div>
    </div>
  );
}

// ─────────────────────────── Round ───────────────────────────
type Stage = 'me' | 'handoff-to-partner' | 'partner' | 'handoff-back';

function RoundScreen({ id }: { id: string }) {
  const s = useStore();
  const r = s.rounds.find((x) => x.id === id);
  const [stage, setStage] = useState<Stage>('me');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const ideas = useMemo(() => allIdeas(s.customIdeas), [s.customIdeas]);
  useEffect(() => { if (!r) s.reloaders?.date_rounds(); }, [r]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!r) return <div><Back /><p className="mt-6 text-center" style={{ color: 'var(--t-bg-sub)' }}>Loading round…</p></div>;

  const me = s.uid!, partnerName = s.partnerName, myName = s.me?.name ?? 'You';
  const mineDone = r.done_users.includes(me);
  const theirsDone = r.done_users.some((u) => u !== me);
  const dealt = r.ideas.map((x) => ideaById(x, s.customIdeas)).filter(Boolean) as DateIdea[];

  const submit = async (picks: string[], asPartner: boolean) => {
    setBusy(true); setErr('');
    try {
      await api.v3.submitPicks(r.id, picks, asPartner);
      await s.reloaders?.date_rounds();
      buzz(20);
      return true;
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); return false; } finally { setBusy(false); }
  };

  if (r.status === 'matched' || r.status === 'closed') return <MatchView r={r} />;
  if (r.status === 'nomatch') {
    const fresh = async () => {
      setBusy(true);
      try {
        const next = deal(ideas, r.constraints as Constraints, 3, r.ideas);
        const use = next.length >= 3 ? next : deal(ideas, r.constraints as Constraints, 3);
        await api.v3.redeal(r.id, use.map((i) => i.id));
        await s.reloaders?.date_rounds(); setStage('me');
      } catch (e) { setErr(String(e)); } finally { setBusy(false); }
    };
    return (
      <div className="space-y-4">
        <Back />
        <div className="card space-y-3 text-center">
          <p className="display text-[28px]">No overlap this time</p>
          <p className="text-sub2">That’s okay. You just learned something about each other’s mood tonight. Here are three fresh ideas with the same budget and time.</p>
          <ErrorText>{err}</ErrorText>
          <button className="btn btn-pink w-full" disabled={busy} onClick={fresh}>Deal three fresh ideas</button>
        </div>
      </div>
    );
  }

  // Picking
  if (stage === 'handoff-to-partner' || stage === 'handoff-back') {
    const to = stage === 'handoff-to-partner' ? partnerName : myName;
    const from = stage === 'handoff-to-partner' ? myName : partnerName;
    return (
      <div className="fixed inset-0 z-[45] flex flex-col items-center justify-center gap-5 px-8 text-center" style={{ background: 'var(--t-bg)', backgroundImage: 'var(--t-bg-image)' }}>
        <p className="display text-[40px]" style={{ color: 'var(--t-bg-ink)' }}>Pass the phone to {to}</p>
        <p style={{ color: 'var(--t-bg-sub)' }}>{from}’s picks are hidden. No peeking!</p>
        <button className="btn btn-pink min-h-14 w-full max-w-xs text-lg" onClick={() => setStage(stage === 'handoff-to-partner' ? 'partner' : 'me')}>I’m {to}. Let’s pick</button>
        <button className="text-sm underline" style={{ color: 'var(--t-bg-sub)' }} onClick={() => setStage('me')}>Cancel</button>
      </div>
    );
  }
  if (stage === 'partner') {
    return (
      <Picker key={`p-${r.deal_no}`} who={partnerName} draftKey={`round:${r.id}:${r.deal_no}:partner`} ideas={dealt} busy={busy} err={err}
        onDone={async (p) => { if (await submit(p, true)) setStage(mineDone ? 'me' : 'handoff-back'); }} />
    );
  }
  if (!mineDone) {
    return (
      <Picker key={`m-${r.deal_no}`} who={myName} draftKey={`round:${r.id}:${r.deal_no}:me`} ideas={dealt} busy={busy} err={err}
        onDone={async (p) => { if (await submit(p, false) && !theirsDone) setStage('handoff-to-partner'); }}
        secondary={!theirsDone ? <button className="btn btn-ghost w-full" onClick={() => setStage('handoff-to-partner')}>{partnerName} picks first (pass the phone)</button> : undefined}
        onLater={() => nav('today')} />
    );
  }
  return (
    <div className="space-y-4">
      <Back />
      <div className="card space-y-3 text-center">
        <CheckIcon size={36} className="mx-auto text-pink" />
        <p className="display text-[28px]">Your picks are in</p>
        <p className="text-sub2">Waiting on {partnerName}. They can pick on their phone. We’ll put it on Today. Or hand them this one.</p>
        <button className="btn btn-pink w-full" onClick={() => setStage('handoff-to-partner')}>Pass the phone to {partnerName}</button>
        <button className="btn btn-ghost w-full" onClick={() => nav('today')}>Back to Today</button>
      </div>
    </div>
  );
}

function Picker({ who, ideas, draftKey, onDone, busy, err, secondary, onLater }: { who: string; ideas: DateIdea[]; draftKey: string; onDone: (p: string[]) => void; busy: boolean; err: string; secondary?: ReactNode; onLater?: () => void }) {
  const [picks, setPicks, clear] = useDraft<string[]>(draftKey, []);
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="display text-[30px]" style={{ color: 'var(--t-bg-ink)' }}>{who}’s picks</h1>
        {onLater && <button className="min-h-11 text-sm font-semibold" style={{ color: 'var(--t-bg-sub)' }} onClick={onLater}>Finish later</button>}
      </div>
      <p className="text-sm" style={{ color: 'var(--t-bg-sub)' }}>Tap every idea you’d enjoy. Your picks stay private.</p>
      {ideas.map((i) => {
        const on = picks.includes(i.id);
        return (
          <motion.button key={i.id} whileTap={{ scale: 0.98 }} onClick={() => { buzz(8); setPicks((p) => (on ? p.filter((x) => x !== i.id) : [...p, i.id])); }}
            className={`card flex w-full items-start gap-3 text-left ${on ? '!border-pink' : ''}`} aria-pressed={on}>
            <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${on ? 'border-pink bg-pink text-on-accent' : 'border-line text-transparent'}`}><CheckIcon size={15} /></span>
            <span className="min-w-0">
              <span className="block font-semibold">{i.title}</span>
              <span className="block text-sm text-sub2">{i.blurb}</span>
              <span className="block text-xs text-sub">{costLabel(i.cost)} · {minLabel(i.minutes)}</span>
            </span>
          </motion.button>
        );
      })}
      <ErrorText>{err}</ErrorText>
      <button className="btn btn-pink min-h-12 w-full" disabled={busy} onClick={() => { onDone(picks); clear(); }}>
        {picks.length ? `Done: ${picks.length} pick${picks.length > 1 ? 's' : ''}` : 'None of these. Done'}
      </button>
      {secondary}
    </div>
  );
}

function MatchView({ r }: { r: DateRound }) {
  const s = useStore();
  const [planFor, setPlanFor] = useState<DateIdea | null>(null);
  const [savedMsg, setSavedMsg] = useState('');
  const reveal = ideaById(r.reveal_id, s.customIdeas);
  const others = r.matches.filter((m) => m !== r.reveal_id);
  if (!reveal) return <div><Back /></div>;
  const saveOthers = async () => {
    if (!s.coupleId) return;
    await api.v3.saveIdeas(s.coupleId, others, 'match');
    await s.reloaders?.saved_ideas(); setSavedMsg(`Saved ${others.length} more match${others.length > 1 ? 'es' : ''}.`);
  };
  const done = async () => { if (r.status !== 'closed') await api.v3.closeRound(r.id); await s.reloaders?.date_rounds(); nav('plans'); };
  return (
    <div className="space-y-4">
      <Back />
      <Reveal title={reveal.title} blurb={reveal.blurb}>
        <div className="space-y-2">
          <button className="btn btn-pink w-full" onClick={() => setPlanFor(reveal)}>Make it a plan</button>
          <button className="btn btn-ghost w-full" onClick={async () => { await api.v3.closeRound(r.id); nav(`plans/surprise/${encodeURIComponent(reveal.id)}`); }}>I’ll plan this one</button>
          {others.length > 0 && !savedMsg && <button className="btn btn-ghost w-full" onClick={saveOthers}><StarIcon size={16} /> Save the other {others.length === 1 ? 'match' : `${others.length} matches`}</button>}
          {savedMsg && <p className="text-center text-sm" style={{ color: 'var(--t-bg-sub)' }}>{savedMsg}</p>}
          <button className="min-h-11 w-full text-sm font-semibold" style={{ color: 'var(--t-bg-sub)' }} onClick={done}>Done for now</button>
        </div>
      </Reveal>
      <PlanSheet idea={planFor} onClose={() => setPlanFor(null)} onSaved={async () => { await api.v3.closeRound(r.id); await s.reloaders?.date_rounds(); }} />
    </div>
  );
}

// ─────────────────────────── Make it a plan ───────────────────────────
const localInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
const defaultWhen = () => { const d = new Date(); d.setHours(d.getHours() < 18 ? 19 : d.getHours() + 1, 0, 0, 0); return localInput(d); };

export function PlanSheet({ idea, onClose, onSaved }: { idea: DateIdea | null; onClose: () => void; onSaved?: () => void | Promise<void> }) {
  const s = useStore();
  const [when, setWhen] = useState(defaultWhen());
  const [where, setWhere] = useState('');
  const [err, setErr] = useState('');
  const save = async () => {
    if (!idea || !s.coupleId || !s.uid) return;
    try {
      const p = await api.v3.addPlan({ couple_id: s.coupleId, planner_id: s.uid, idea_id: idea.id, title: idea.title, at: new Date(when).toISOString(), location: where.trim() || null, surprise: false });
      await s.reloaders?.plans(); await onSaved?.(); onClose(); nav(`plans/plan/${p.id}`); buzz(15);
    } catch (e) { setErr(String(e)); }
  };
  return (
    <Sheet open={!!idea} onClose={onClose} title="Make it a plan">
      <div className="space-y-3">
        <p className="font-semibold">{idea?.title}</p>
        <label className="block"><span className="label">When</span><input type="datetime-local" className="input mt-1" value={when} onChange={(e) => setWhen(e.target.value)} /></label>
        <label className="block"><span className="label">Where (optional)</span><input className="input mt-1" value={where} onChange={(e) => setWhere(e.target.value)} placeholder="Home, the park, …" /></label>
        <ErrorText>{err}</ErrorText>
        <button className="btn btn-pink w-full" onClick={save}>Save plan</button>
      </div>
    </Sheet>
  );
}

// ─────────────────────────── Surprise planner ───────────────────────────
type SurpriseDraft = { when: string; title: string; where: string; details: string; ready: boolean; dress: string; bring: string; eat: '' | 'before' | 'there'; note: string };

function SurprisePlanner({ ideaId, planId }: { ideaId: string; planId?: string }) {
  const s = useStore();
  const idea = ideaById(ideaId, s.customIdeas);
  const existing = planId ? s.plans.find((p) => p.id === planId) : undefined;
  const sec = planId ? s.secrets.find((x) => x.plan_id === planId) : undefined;
  const [d, setD, clear] = useDraft<SurpriseDraft>(`surprise:${planId ?? ideaId}`, {
    when: existing?.at ? localInput(new Date(existing.at)) : defaultWhen(), title: sec?.title ?? idea?.title ?? '', where: sec?.location ?? '', details: sec?.details ?? '',
    ready: true, dress: '', bring: '', eat: '', note: '',
  });
  const [err, setErr] = useState('');
  const hints = [d.ready ? 'ready' : '', d.dress ? `dress:${d.dress}` : '', d.bring.trim() ? `bring:${d.bring.trim()}` : '', d.eat ? `eat:${d.eat}` : '', d.note.trim() ? `note:${d.note.trim()}` : ''].filter(Boolean);
  const atIso = d.when ? new Date(d.when).toISOString() : null;
  const preview = hintSentence(s.me?.name ?? 'You', atIso, hints);
  const save = async () => {
    if (!s.coupleId || !s.uid || !atIso) return;
    try {
      if (existing) {
        await api.v3.updatePlan(existing.id, { at: atIso, hints });
        await api.v3.updateSecret(existing.id, { title: d.title || null, location: d.where || null, details: d.details || null });
        await s.reloaders?.plans(); clear(); nav(`plans/plan/${existing.id}`); return;
      }
      const p = await api.v3.addPlan({ couple_id: s.coupleId, planner_id: s.uid, idea_id: idea?.id ?? null, at: atIso, surprise: true, hints },
        { title: d.title.trim() || idea?.title || 'Surprise', location: d.where.trim() || null, details: d.details.trim() || null });
      await s.reloaders?.plans(); clear(); buzz([20, 30, 20]); nav(`plans/plan/${p.id}`);
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
  };
  const set = (k: keyof SurpriseDraft) => (e: { target: { value: string } }) => setD((x) => ({ ...x, [k]: e.target.value }));
  return (
    <div className="space-y-4">
      <Back />
      <ScreenHeader title="I’ll plan this one" />
      <div className="card space-y-3">
        <p className="label">Only you see this part</p>
        <label className="block"><span className="text-sm font-semibold">When</span><input type="datetime-local" className="input mt-1" value={d.when} onChange={set('when')} /></label>
        <label className="block"><span className="text-sm font-semibold">The plan</span><input className="input mt-1" value={d.title} onChange={set('title')} placeholder="What you’re doing" /></label>
        <label className="block"><span className="text-sm font-semibold">Where</span><input className="input mt-1" value={d.where} onChange={set('where')} placeholder="Place or address" /></label>
        <label className="block"><span className="text-sm font-semibold">Details</span><textarea className="input mt-1 min-h-24" value={d.details} onChange={set('details')} placeholder="Reservations, what to grab, the order of things…" /></label>
      </div>
      <div className="card space-y-3">
        <p className="label">Hints for {s.partnerName}</p>
        <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="h-5 w-5 accent-[var(--t-accent)]" checked={d.ready} onChange={(e) => setD((x) => ({ ...x, ready: e.target.checked }))} /> Tell them when to be ready</label>
        <div>
          <p className="mb-1 text-sm font-semibold">Dress</p>
          <div className="flex flex-wrap gap-2">
            <button className={`chip ${!d.dress ? 'chip-on' : ''}`} onClick={() => setD((x) => ({ ...x, dress: '' }))}>No hint</button>
            {DRESS.map((x) => <button key={x} className={`chip ${d.dress === x ? 'chip-on' : ''}`} onClick={() => setD((y) => ({ ...y, dress: x }))}>{x}</button>)}
          </div>
        </div>
        <div>
          <p className="mb-1 text-sm font-semibold">Food</p>
          <div className="flex flex-wrap gap-2">
            {([['', 'No hint'], ['before', 'Eat beforehand'], ['there', 'Come hungry']] as const).map(([k, l]) => <button key={k} className={`chip ${d.eat === k ? 'chip-on' : ''}`} onClick={() => setD((x) => ({ ...x, eat: k }))}>{l}</button>)}
          </div>
        </div>
        <label className="block"><span className="text-sm font-semibold">Bring (optional)</span><input className="input mt-1" value={d.bring} onChange={set('bring')} placeholder="a jacket" /></label>
        <label className="block"><span className="text-sm font-semibold">Extra note (optional)</span><input className="input mt-1" value={d.note} onChange={set('note')} placeholder="You’re going to love this." /></label>
      </div>
      <div className="card" style={{ borderColor: 'var(--t-accent)' }}>
        <p className="label">What {s.partnerName} will see</p>
        <p className="mt-2 text-[17px] font-semibold">{preview}</p>
        <p className="mt-2 text-xs text-sub">The plan, place and details stay hidden until you tap Reveal.</p>
      </div>
      <ErrorText>{err}</ErrorText>
      <button className="btn btn-pink min-h-12 w-full" disabled={!d.when} onClick={save}>{existing ? 'Save changes' : 'Plan the surprise'}</button>
    </div>
  );
}

// ─────────────────────────── Plan detail ───────────────────────────
function PlanDetail({ id }: { id: string }) {
  const s = useStore();
  const p = s.plans.find((x) => x.id === id);
  const [err, setErr] = useState('');
  const [memOpen, setMemOpen] = useState(false);
  if (!p) return <div><Back /><p className="mt-6 text-center" style={{ color: 'var(--t-bg-sub)' }}>This plan isn’t here anymore.</p></div>;
  const mine = p.planner_id === s.uid;
  const sec = s.secrets.find((x) => x.plan_id === p.id);
  const hidden = p.surprise && !p.revealed_at;
  const title = hidden ? (mine ? sec?.title : null) : p.title;
  const where = hidden ? (mine ? sec?.location : null) : p.location;
  const details = hidden ? (mine ? sec?.details : null) : p.details;
  const reveal = async () => { try { await api.v3.revealPlan(p.id); await s.reloaders?.plans(); buzz([20, 40, 20]); } catch (e) { setErr(String(e)); } };
  const skip = async () => { await api.v3.updatePlan(p.id, { status: 'skipped' }); await s.reloaders?.plans(); nav('plans'); };
  const remove = async () => { if (confirm('Delete this plan?')) { await api.v3.deletePlan(p.id); await s.reloaders?.plans(); nav('plans'); } };
  return (
    <div className="space-y-4">
      <Back />
      <div className="card space-y-2">
        <p className="label">{p.surprise ? (mine ? `Your surprise for ${s.partnerName}` : `Surprise from ${s.nameOf(p.planner_id)}`) : 'Plan'}</p>
        <h1 className="display text-[32px] leading-tight">{title ?? 'A surprise'}</h1>
        {p.at && <p className="font-semibold">{dayWord(p.at)[0].toUpperCase() + dayWord(p.at).slice(1)} at {timeOf(p.at)}</p>}
        {hidden && !mine && <p className="text-[17px] text-sub2">{hintSentence(s.nameOf(p.planner_id), p.at, p.hints)}</p>}
        {where && <p className="text-sub2"><b>Where:</b> {where}</p>}
        {details && <p className="whitespace-pre-wrap text-sub2">{details}</p>}
        {hidden && mine && (
          <div className="mt-2 rounded-xl bg-ink/5 p-3 text-sm">
            <p className="font-semibold">{s.partnerName} sees:</p>
            <p className="text-sub2">{hintSentence(s.me?.name ?? 'You', p.at, p.hints)}</p>
          </div>
        )}
      </div>
      <ErrorText>{err}</ErrorText>
      {hidden && mine && <button className="btn btn-pink w-full" onClick={reveal}>Reveal the plan to {s.partnerName}</button>}
      {hidden && mine && <button className="btn btn-ghost w-full" onClick={() => nav(`plans/surprise/${encodeURIComponent(p.idea_id ?? 'custom')}/${p.id}`)}>Edit</button>}
      {p.status === 'planned' && isPast(p.at) && (
        <div className="card space-y-2">
          <p className="display text-[22px]">How was it?</p>
          <p className="text-sm text-sub2">Save it as a memory with a photo or a line about the night. Or skip it.</p>
          <button className="btn btn-pink w-full" onClick={() => setMemOpen(true)}>Save a memory</button>
          <button className="btn btn-ghost w-full" onClick={skip}>Skip</button>
        </div>
      )}
      {p.status === 'done' && p.memory_id && <button className="btn btn-ghost w-full" onClick={() => nav(`memories/${p.memory_id}`)}>Open the memory</button>}
      {mine && <button className="flex min-h-11 w-full items-center justify-center gap-2 text-sm" style={{ color: 'var(--t-bg-sub)' }} onClick={remove}><XIcon size={14} /> Delete plan</button>}
      <Sheet open={memOpen} onClose={() => setMemOpen(false)} title="Save the memory">
        <MemoryForm plan={p} defaultTitle={title ?? (p.surprise ? 'Our surprise date' : 'Date')} onDone={(mid) => { setMemOpen(false); nav(`memories/${mid}`); }} />
      </Sheet>
    </div>
  );
}

// ─────────────────────────── Add your own idea ───────────────────────────
function IdeaScreen() {
  return (
    <div className="space-y-4">
      <Back />
      <ScreenHeader title="Add a date idea" />
      <div className="card"><IdeaForm onDone={() => nav('plans')} /></div>
    </div>
  );
}

export function IdeaForm({ onDone }: { onDone: () => void }) {
  const s = useStore();
  const [d, setD, clear] = useDraft('idea', { title: '', blurb: '', cost: 0 as 0 | 1 | 2, minutes: 60, place: 'either' as 'home' | 'out' | 'either', energy: 'med' as 'low' | 'med' | 'high' });
  const [err, setErr] = useState('');
  const save = async () => {
    if (!s.coupleId || !d.title.trim()) return;
    try {
      const row = await api.v3.addCustomIdea({ couple_id: s.coupleId, title: d.title.trim(), blurb: d.blurb.trim(), cost: d.cost, minutes: d.minutes, place: d.place, energy: d.energy, quick: d.minutes <= 20, created_by: s.uid });
      await api.v3.saveIdeas(s.coupleId, [`c:${row.id}`], 'saved');
      await Promise.all([s.reloaders?.custom_ideas(), s.reloaders?.saved_ideas()]);
      clear(); buzz(15); onDone();
    } catch (e) { setErr(String(e)); }
  };
  return (
    <div className="space-y-3">
      <input className="input" placeholder="The idea" value={d.title} onChange={(e) => setD((x) => ({ ...x, title: e.target.value }))} maxLength={80} />
      <input className="input" placeholder="A line about it (optional)" value={d.blurb} onChange={(e) => setD((x) => ({ ...x, blurb: e.target.value }))} maxLength={140} />
      <div className="grid grid-cols-3 gap-2">{BUDGETS.map((b) => <button key={b.key} className={`chip justify-center !px-1 ${d.cost === b.key ? 'chip-on' : ''}`} onClick={() => setD((x) => ({ ...x, cost: b.key }))}>{b.label}</button>)}</div>
      <div className="grid grid-cols-4 gap-2">{TIMES.map((t) => <button key={t.key} className={`chip justify-center !px-1 ${d.minutes === t.key ? 'chip-on' : ''}`} onClick={() => setD((x) => ({ ...x, minutes: t.key }))}>{t.label}</button>)}</div>
      <div className="grid grid-cols-3 gap-2">{([['home', 'Stay in'], ['out', 'Go out'], ['either', 'Either']] as const).map(([k, l]) => <button key={k} className={`chip justify-center ${d.place === k ? 'chip-on' : ''}`} onClick={() => setD((x) => ({ ...x, place: k }))}>{l}</button>)}</div>
      <ErrorText>{err}</ErrorText>
      <button className="btn btn-pink w-full" disabled={!d.title.trim()} onClick={save}>Save idea</button>
    </div>
  );
}
