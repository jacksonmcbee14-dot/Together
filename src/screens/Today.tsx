// Today: "What's happening for us today?" — every card is actionable in place.
import { useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../state/store';
import { useTheme } from '../themes/ThemeProvider';
import { BookIcon, CalendarIcon, CartIcon, CheckIcon, ChevronIcon, FlameIcon, GearIcon, HeartIcon, ListIcon, PinIcon, SparkIcon, StarIcon } from '../components/Icons';
import { asset } from '../themes/registry';
import { ParticleIcon } from '../themes/decor';
import { dayWord, hintSentence, isPast, nav, timeOf } from '../lib/together';
import { dayOf } from '../lib/time';
import { useStudyToday } from './Study';
import { ChoreRow, useChoreActions, useOccurrencesToday } from './Chores';

type Item = { key: string; rank: number; needsMe: boolean; node: ReactNode };
type DoneItem = { key: string; label: string; by?: string; undo?: () => void };

export default function Today() {
  const s = useStore();
  const { edition, family, reducedMotion } = useTheme();
  const study = useStudyToday();
  const chores = useOccurrencesToday();
  const choreActions = useChoreActions();
  const [showDone, setShowDone] = useState(false);
  const pinned = s.prefs?.pinned ?? null;
  const partner = s.partnerName;

  const { items, done } = useMemo(() => {
    const items: Item[] = [];
    const done: DoneItem[] = [];

    // ── Date rounds ──
    for (const r of s.rounds) {
      if (r.status === 'closed') continue;
      const mine = r.done_users.includes(s.uid ?? ''), theirs = r.done_users.some((u) => u !== s.uid);
      const go = () => nav(`plans/round/${r.id}`);
      if (r.status === 'matched') items.push({ key: `round:${r.id}`, rank: 10, needsMe: true, node: <Card icon={<HeartIcon size={18} />} title="You matched!" body="Your date round has a match waiting." action={['Reveal it', go]} /> });
      else if (r.status === 'nomatch') items.push({ key: `round:${r.id}`, rank: 40, needsMe: true, node: <Card icon={<HeartIcon size={18} />} title="No overlap this time" body="Deal three fresh ideas?" action={['Try again', go]} /> });
      else if (theirs && !mine) items.push({ key: `round:${r.id}`, rank: 5, needsMe: true, node: <Card icon={<HeartIcon size={18} />} title={`${partner} made their picks`} body="Your turn. Your picks stay private." action={['Make your picks', go]} /> });
      else if (!mine) items.push({ key: `round:${r.id}`, rank: 30, needsMe: true, node: <Card icon={<HeartIcon size={18} />} title="Your date round is waiting" body="Five ideas, pick any you’d enjoy." action={['Make your picks', go]} /> });
      else items.push({ key: `round:${r.id}`, rank: 80, needsMe: false, node: <Card icon={<HeartIcon size={18} />} title={`Waiting on ${partner}`} body="Your picks are in. We’ll show the match here." action={['Open', go]} quiet /> });
    }

    // ── Plans & surprises ──
    for (const p of s.plans) {
      if (p.status !== 'planned' || !p.at) continue;
      const day = dayOf(p.at), diff = (new Date(day).getTime() - new Date(s.day).getTime()) / 86400000;
      const go = () => nav(`plans/plan/${p.id}`);
      const hidden = p.surprise && !p.revealed_at, mine = p.planner_id === s.uid;
      const sec = s.secrets.find((x) => x.plan_id === p.id);
      if (isPast(p.at) && diff > -14) {
        const t = hidden ? 'your surprise date' : p.title ?? 'your date';
        items.push({ key: `plan:${p.id}`, rank: 20, needsMe: true, node: <Card icon={<StarIcon size={18} />} title={`How was ${t}?`} body="Save it as a memory with a photo or a line. Or skip." action={['Save a memory', go]} /> });
        continue;
      }
      if (diff > 7) continue;
      if (hidden && !mine) items.push({ key: `plan:${p.id}`, rank: diff === 0 ? 3 : 25, needsMe: diff === 0, node: <Card icon={<SparkIcon size={18} />} title="A surprise is coming" body={hintSentence(s.nameOf(p.planner_id), p.at, p.hints)} action={['Details', go]} /> });
      else if (hidden && mine) items.push({ key: `plan:${p.id}`, rank: 50, needsMe: false, node: <Card icon={<SparkIcon size={18} />} title={`Your surprise: ${sec?.title ?? 'date'}`} body={`${dayWord(p.at)[0].toUpperCase()}${dayWord(p.at).slice(1)} at ${timeOf(p.at)} · hidden from ${partner}`} action={['Open', go]} quiet /> });
      else items.push({ key: `plan:${p.id}`, rank: diff === 0 ? 8 : 60, needsMe: false, node: <Card icon={<HeartIcon size={18} />} title={p.title ?? 'Date'} body={`${dayWord(p.at)[0].toUpperCase()}${dayWord(p.at).slice(1)} at ${timeOf(p.at)}${p.location ? ` · ${p.location}` : ''}`} action={['Open', go]} quiet={diff > 0} /> });
    }

    // ── Study ──
    for (const n of study.lastNight) items.push({ key: `snote:${n.id}`, rank: 35, needsMe: false, node: <Card icon={<BookIcon size={18} />} title={`Last night ${s.nameOf(n.user_id)} ${n.body.trim().endsWith('?') ? 'asked…' : 'wrote…'}`} body={`“${n.body}”`} action={['Reopen', () => nav('study')]} quiet /> });
    if (!study.done) {
      items.push({ key: 'study', rank: 15, needsMe: true, node: (
        <div className="card space-y-2">
          <div className="flex items-center gap-2"><BookIcon size={18} className="text-pink" /><p className="label">Come, Follow Me</p></div>
          <p className="display text-[22px] leading-tight">{study.passage?.label ?? (study.week ? `“${study.week.title}”` : 'Tonight’s study')}</p>
          {study.week && <p className="text-xs text-sub">{study.week.dates} · {study.week.refs}</p>}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <a className="btn btn-ghost min-h-11 !px-2 text-sm" href={study.passage?.url ?? study.week?.url ?? 'https://www.churchofjesuschrist.org/study/come-follow-me?lang=eng'} target="_blank" rel="noopener">Read tonight’s</a>
            <button className="btn btn-orange min-h-11 !px-2 text-sm" onClick={() => study.check(true)}><CheckIcon size={16} /> We studied</button>
          </div>
          <button className="min-h-10 w-full text-left text-sm font-semibold text-pink" onClick={() => nav('study')}>Open study · question & passages →</button>
        </div>
      ) });
    } else done.push({ key: 'study', label: 'Come, Follow Me', by: s.nameOf(study.row?.done_by), undo: () => study.check(false) });

    // ── Chores ──
    for (const o of chores) {
      if (o.done) { done.push({ key: `chore:${o.chore.id}:${o.occ}`, label: o.chore.name, by: s.nameOf(o.done.done_by) + (o.done.covered ? ` (covered for ${s.nameOf(o.done.assigned_to ?? '')})` : ''), undo: () => choreActions.undo(o) }); continue; }
      const mine = o.assignedTo === s.uid || !o.assignedTo;
      items.push({ key: `chore:${o.chore.id}`, rank: mine ? (o.overdue ? 12 : 18) : 70, needsMe: mine, node: <div className="card !py-1"><ChoreRow o={o} actions={choreActions} compact /></div> });
    }

    // ── Notes from partner ──
    const seen = s.prefs?.notes_seen_at ?? '1970';
    for (const m of s.memories) {
      if (m.kind !== 'note' || m.created_by === s.uid || m.created_at <= seen) continue;
      const body = s.memoryNotes.find((n) => n.memory_id === m.id)?.body ?? '';
      items.push({ key: `note:${m.id}`, rank: 9, needsMe: true, node: <Card icon={<HeartIcon size={18} />} title={`${s.nameOf(m.created_by)} left you a note`} body={body.length > 90 ? body.slice(0, 90) + '…' : body} action={['Open', () => { s.patchPrefs({ notes_seen_at: new Date().toISOString() }); nav(`memories/${m.id}`); }]} /> });
    }

    // ── Together check-in ──
    const t = s.togetherDays.find((x) => x.day === s.day);
    if (t) done.push({ key: 'together', label: 'Did something together', by: s.nameOf(t.created_by) });
    else items.push({ key: 'together', rank: 90, needsMe: false, node: <Card icon={<FlameIcon size={18} />} title="Together today?" body={`Streak: ${s.streak.streak} ${s.streak.streak === 1 ? 'day' : 'days'}`} action={['We did something together', () => s.logTogether('')]} quiet /> });

    items.sort((a, b) => (a.key === pinned ? -1 : b.key === pinned ? 1 : 0) || Number(b.needsMe) - Number(a.needsMe) || a.rank - b.rank);
    return { items, done };
  }, [s, study, chores, choreActions, pinned, partner]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = items.filter((i) => i.needsMe);
  const quiet = items.filter((i) => !i.needsMe);
  const allDone = !open.length && done.length > 0;
  const dateLine = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'America/Denver' });

  const hour = Number(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'America/Denver' }).format(new Date()));
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between gap-3 pt-1">
        <div>
          <p className="text-sm font-semibold" style={{ color: 'var(--t-bg-sub)' }}>{dateLine}</p>
          <h1 className="logo text-[44px] leading-none" style={{ color: 'var(--t-bg-ink)', fontSize: Math.min(44, edition.fonts.logoSize ?? 44) }}>Today</h1>
        </div>
        <button onClick={() => nav('hearts')} className="surface flex min-h-11 items-center gap-2 rounded-full border border-line bg-card px-3 text-sm font-semibold">
          <HeartIcon size={16} className="text-pink" /> Us
        </button>
      </div>
      <section className="today-welcome surface relative overflow-hidden rounded-[var(--t-radius)] border border-line bg-card" aria-label="Your shared day">
        {edition.hero && <img src={asset(edition.hero.src)} alt="" className={`h-28 w-full object-cover ${edition.hero.pixelated ? 'pixelated' : ''}`} style={{ objectPosition: edition.hero.focus ?? 'center' }} />}
        <div className="flex items-center justify-between gap-3 p-4">
          <div className="min-w-0"><p className="display text-2xl">{greeting}, {s.me?.name ?? 'there'}</p><p className="mt-1 text-sm text-sub">{open.length ? `${open.length} for you today` : 'Nothing needs your attention right now.'}</p></div>
          <button aria-label="Settings and themes" onClick={() => nav('settings')} className="btn btn-ghost !w-11 !px-0"><GearIcon size={20} /></button>
        </div>
      </section>
      <div className="grid grid-cols-3 gap-2" aria-label="Quick access">
        {([{path:'groceries',label:'Groceries',Icon:CartIcon},{path:'chores',label:'Chores',Icon:ListIcon},{path:'calendar',label:'Our week',Icon:CalendarIcon}]).map(({path,label,Icon}) => <button key={path} onClick={() => nav(path)} className="today-shortcut surface flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border border-line bg-card px-1 text-xs font-semibold"><Icon size={20} className="text-pink" />{label}</button>)}
      </div>
      {!s.partner && s.couple && <div className="card"><p className="font-semibold">Invite your partner</p><p className="mt-1 text-sm text-sub">Send an invite link to start together.</p><button className="btn btn-pink mt-3 w-full" onClick={() => { const message = `Join me on Together: ${location.origin}${import.meta.env.BASE_URL}#/today?join=${encodeURIComponent(s.couple?.code ?? '')}`; if (navigator.share) void navigator.share({text:message}).catch(() => {}); else void navigator.clipboard?.writeText(message).then(() => alert('Invite link copied.')).catch(() => {}); }}>{s.couple.code} · Share invite</button></div>}
      {choreActions.msg && <p className="rounded-xl bg-pink/15 px-3 py-2 text-sm" style={{ color: 'var(--t-bg-ink)' }} onClick={() => choreActions.setMsg('')}>{choreActions.msg}</p>}

      <button className="btn btn-ghost w-full" onClick={() => nav('checkin')}><HeartIcon size={18} /> Check in with each other</button>
      {allDone && (
        <motion.div initial={reducedMotion ? false : { scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card relative overflow-hidden py-6 text-center">
          {!reducedMotion && Array.from({ length: 8 }, (_, i) => (
            <motion.span key={i} className={i % 2 ? 'absolute text-pink' : 'absolute text-orange'} style={{ left: `${10 + i * 11}%`, top: '60%' }} initial={{ y: 0, opacity: 0 }} animate={{ y: -60, opacity: [0, 1, 0] }} transition={{ duration: 2, delay: i * 0.12 }}>
              <ParticleIcon kind={family.particle} size={16} />
            </motion.span>
          ))}
          <p className="display text-[28px]">That’s everything for today</p>
          <p className="mt-1 text-sub2">Nice work, you two.</p>
        </motion.div>
      )}
      {!open.length && !done.length && <div className="card py-5 text-center"><p className="font-semibold">A quiet day</p><p className="text-sm text-sub">Nothing needs you right now.</p></div>}

      {open.length > 0 && <h2 className="label" style={{color:'var(--t-bg-sub)'}}>Needs your attention</h2>}
      <AnimatePresence initial={false}>
        {[...open, ...quiet].map((i, index) => (
          <motion.div key={i.key} initial={false} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }} className="relative">
            {index === open.length && quiet.length > 0 && <p className="label mb-2" style={{color:'var(--t-bg-sub)'}}>Coming up & together</p>}
            {i.node}
            <button aria-label={pinned === i.key ? 'Unpin' : 'Pin to top'} onClick={() => s.patchPrefs({ pinned: pinned === i.key ? null : i.key })}
              className={`absolute right-1 top-1 flex h-10 w-10 items-center justify-center rounded-full ${pinned === i.key ? 'text-pink' : 'text-sub opacity-60'}`}>
              <PinIcon size={15} filled={pinned === i.key} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>

      {done.length > 0 && (
        <div className="card !py-2">
          <button className="flex min-h-11 w-full items-center justify-between" onClick={() => setShowDone((x) => !x)} aria-expanded={showDone}>
            <span className="font-semibold">Done today <span className="text-sub">({done.length})</span></span>
            <ChevronIcon size={16} className={showDone ? 'rotate-90' : '-rotate-90'} />
          </button>
          {showDone && done.map((d) => (
            <div key={d.key} className="flex min-h-11 items-center gap-3 border-t border-line">
              <CheckIcon size={16} className="text-pink" />
              <span className="min-w-0 flex-1 truncate text-sm"><span className="text-sub line-through">{d.label}</span>{d.by && <span className="text-xs text-sub"> · {d.by}</span>}</span>
              {d.undo && <button className="min-h-11 px-2 text-sm font-semibold text-sub" onClick={d.undo}>Undo</button>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Card({ icon, title, body, action, quiet }: { icon: ReactNode; title: string; body: string; action: [string, () => void]; quiet?: boolean }) {
  return (
    <div className={`card ${quiet ? 'opacity-90' : ''}`}>
      <div className="flex items-start gap-3 pr-8">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pink/15 text-pink">{icon}</span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{title}</p>
          <p className="text-sm text-sub2">{body}</p>
        </div>
      </div>
      <button className={`btn mt-3 w-full ${quiet ? 'btn-ghost' : 'btn-pink'}`} onClick={action[1]}>{action[0]}</button>
    </div>
  );
}

