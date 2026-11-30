import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../state/store';
import { Avatar, Bar, Sheet } from '../components/ui';
import { CheckIcon, FlameIcon, GearIcon, HeartIcon, SnowIcon, SparkIcon, TrophyIcon } from '../components/Icons';
import { coolingHint } from '../lib/game';
import { timeAgo } from '../lib/time';
import { METER_MAX, TIERS } from '../config';
import type { Heart } from '../lib/api';
import FeedItem from '../components/FeedItem';
import { useTheme } from '../themes/ThemeProvider';
import { MeterVisual } from '../themes/meters';
import { StreakNumber, ThemeHero } from '../themes/decor';
import { ScrapbookHomePlates } from '../themes/plates/Scrapbook';
import { AmericanaHomePlates } from '../themes/plates/Americana';
import { RecordHomePlates } from '../themes/plates/RecordStore';
import { ParkHomePlates } from '../themes/plates/NationalPark';
import { SpaceHomePlates } from '../themes/plates/SpaceAge';
import { RivieraHomePlates } from '../themes/plates/Riviera';
import { BoardHome, hasBoard } from '../themes/plates/Boards';
import { CozyQuestHome, PlayerTwoHome } from '../themes/plates/Pixel';
import { AmericanaHome, BoardAHome, BoardBHome, ParkHome, RecordHome, RivieraHome, ScrapbookHome, SpaceHome } from '../themes/layouts';

const LAYOUTS = { scrapbook: ScrapbookHome, americana: AmericanaHome, record: RecordHome, riviera: RivieraHome, park: ParkHome, space: SpaceHome, boardA: BoardAHome, boardB: BoardBHome } as const;

export default function Home({ onSettings, onWeekly, onNav, onLog }: { onSettings: () => void; onWeekly: () => void; onNav: (r: string) => void; onLog: () => void }) {
  const s = useStore();
  const { me, partner, couple } = s;
  const { edition } = useTheme();
  const [openHeart, setOpenHeart] = useState<Heart | null>(null);
  const Layout = edition.layout && edition.layout !== 'classic' ? LAYOUTS[edition.layout] : null;
  const Plates = edition.id === 'sb-sunset' ? ScrapbookHomePlates : edition.id === 'us-route66' ? AmericanaHomePlates : edition.id === 'rs-golden' ? RecordHomePlates : edition.id === 'np-alpine' ? ParkHomePlates : edition.id === 'sa-mission' ? SpaceHomePlates : edition.id === 'ir-dolce' ? RivieraHomePlates : null;
  const PixelHome = edition.id === 'px-cozy' ? CozyQuestHome : edition.id === 'px-player2' ? PlayerTwoHome : null;
  const Board = !PixelHome && hasBoard(edition.id);
  if (Layout || Plates || Board || PixelHome) {
    return (
      <div className="space-y-4">
        {!partner && couple && (
          <div className="card border-orange/50">
            <p className="label text-orange">Waiting for your partner</p>
            <p className="mt-1 text-sub2">Send them this code to join:</p>
            <button className="display mt-2 text-5xl tracking-[0.2em]" onClick={() => navigator.share?.({ text: `Join me on Together with code ${couple.code}` }).catch(() => {})}>{couple.code}</button>
          </div>
        )}
        {PixelHome ? <PixelHome onNav={onNav} onLog={onLog} onOpenHeart={setOpenHeart} /> : Plates ? <Plates onNav={onNav} onOpenHeart={setOpenHeart} /> : Board ? <BoardHome onNav={onNav} onLog={onLog} onOpenHeart={setOpenHeart} /> : Layout && <Layout onNav={onNav} onLog={onLog} onOpenHeart={setOpenHeart} />}
        <HeartDetail heart={openHeart} onClose={() => setOpenHeart(null)} />
      </div>
    );
  }
  const classic = edition.id === 'classic';
  const names = `${me?.name ?? ''}${partner ? ` & ${partner.name}` : ''}`;
  const gear = (
    <button onClick={onSettings} className="surface flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-card text-sub" aria-label="Settings"><GearIcon size={20} /></button>
  );

  return (
    <div className="space-y-4">
      {classic ? (
        <div className="flex items-center justify-between">
          <div>
            <p className="label">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'America/Denver' })}</p>
            <h1 className="display mt-1 text-[40px]">{names}</h1>
          </div>
          {gear}
        </div>
      ) : (
        <ThemeHero edition={edition} right={gear} subtitle={names} />
      )}

      {!partner && couple && (
        <div className="card border-orange/50">
          <p className="label text-orange">Waiting for your partner</p>
          <p className="mt-1 text-sub2">Send them this code to join:</p>
          <button className="display mt-2 text-5xl tracking-[0.2em]" onClick={() => navigator.share?.({ text: `Join me on Together with code ${couple.code}` }).catch(() => {})}>{couple.code}</button>
        </div>
      )}

      {classic ? <><StreakCard /><MeterCard /></> : <><MeterCard /><StreakCard /></>}
      <LevelCard />
      <WeeklyMini onOpen={onWeekly} />
      <Feed />
    </div>
  );
}

function StreakCard() {
  const { streak, logTogether, togetherDays, day, nameOf } = useStore();
  const { edition, vocab } = useTheme();
  const classic = edition.id === 'classic';
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const todayEntry = togetherDays.find((t) => t.day === day);

  const go = async () => {
    setBusy(true);
    try { await logTogether(note); setNote(''); } finally { setBusy(false); }
  };

  return (
    <div className={`card relative overflow-hidden ${classic ? '!rounded-[24px] !border-orange/40 !bg-gradient-to-br from-[#3a2050] via-[#2a1a48] to-[#221a42] p-5' : ''}`}>
      {classic && <div className="pointer-events-none absolute -right-10 -top-12 h-48 w-48 rounded-full bg-orange/20 blur-3xl" />}
      <div className="relative flex items-start justify-between">
        <div>
          <p className="label text-orange">{vocab.streak}</p>
          <div className="mt-2 flex items-end gap-2">
            <motion.span key={streak.streak} initial={{ scale: 1.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              <StreakNumber n={streak.streak} style={edition.streak} />
            </motion.span>
            {edition.streak !== 'typewriter' && edition.streak !== 'stamp' && <span className="display mb-1 text-2xl text-sub2">{streak.streak === 1 ? 'day' : 'days'}</span>}
          </div>
        </div>
        <motion.div animate={streak.doneToday ? { scale: [1, 1.12, 1] } : {}} transition={{ repeat: Infinity, duration: 2.2 }}>
          <FlameIcon size={56} className={streak.doneToday ? 'text-orange drop-shadow-[0_0_14px_var(--t-accent2)]' : 'text-orange/35'} />
        </motion.div>
      </div>
      <div className="relative mt-2 flex items-center gap-1.5 text-xs text-sub">
        <SnowIcon size={14} className={streak.freezeUsedThisWeek ? 'text-sub/50' : 'text-orange'} />
        {streak.freezeUsedThisWeek ? 'Freeze used this week' : 'Freeze available this week'}
      </div>

      <div className="relative mt-4">
        {todayEntry ? (
          <div className="flex items-center gap-3 rounded-2xl bg-orange/15 px-4 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange text-on-accent2"><CheckIcon size={18} /></span>
            <div className="min-w-0">
              <p className="font-semibold">Together today</p>
              <p className="truncate text-sm text-sub2">{todayEntry.note || `Logged by ${nameOf(todayEntry.created_by)}`}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <input className="input" placeholder="What did you do? (optional)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={120} />
            <button className="btn btn-orange glow-orange w-full whitespace-nowrap !px-3 text-[15px]" disabled={busy} onClick={go}>
              <FlameIcon size={18} /> {vocab.together}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function MeterCard() {
  const { meter, warmth, heartToday, myHeartsHalved, partnerName } = useStore();
  const { edition, vocab, reducedMotion } = useTheme();
  const footer = (
    <>
      <div className="mt-3 flex justify-between gap-3 text-xs text-sub">
        <span className="shrink-0">{meter.next ? `${meter.toNext} to ${meter.next}` : warmth >= METER_MAX ? 'Maxed out. Keep it hot.' : 'Top tier'}</span>
        <span className="text-right">{coolingHint(warmth, heartToday)}</span>
      </div>
      {myHeartsHalved && (
        <p className="relative mt-3 rounded-xl bg-ink/5 px-3 py-2 text-sm text-sub2">Your hearts count half until {partnerName} logs one.</p>
      )}
    </>
  );
  if (edition.meter.kind !== 'classic') {
    return (
      <div className="card relative overflow-hidden">
        <p className="label mb-3">{vocab.meter}</p>
        <MeterVisual spec={edition.meter} warmth={warmth} idx={meter.idx} name={meter.name} reduced={reducedMotion} />
        {footer}
      </div>
    );
  }
  return (
    <div className="card relative overflow-hidden">
      <div className="pointer-events-none absolute -left-10 -top-16 h-44 w-44 rounded-full bg-pink/15 blur-3xl" />
      <div className="relative">
        <div className="flex items-baseline justify-between">
          <p className="label">{vocab.meter}</p>
          <span className="display text-lg text-sub2">{warmth}<span className="text-sub">/{METER_MAX}</span></span>
        </div>
        <AnimatePresence mode="wait">
          <motion.h2 key={meter.name} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }}
            className={`display mt-1 text-[38px] ${meter.idx === 3 ? 'bg-gradient-to-r from-pink to-orange bg-clip-text text-transparent' : ''}`}>{meter.name}</motion.h2>
        </AnimatePresence>
      </div>
      <div className="relative mt-3 flex gap-2">
        {TIERS.map((t, i) => (
          <motion.span key={t.name} initial={false} animate={{ scale: i <= meter.idx ? 1 : 0.85 }} transition={{ type: 'spring', damping: 12 }}>
            <HeartIcon size={30} filled={i <= meter.idx} className={i <= meter.idx ? 'text-pink drop-shadow-[0_0_10px_var(--t-accent)]' : 'text-line'} />
          </motion.span>
        ))}
      </div>
      <div className="relative mt-4">
        <Bar value={meter.idx === 3 ? (warmth - 300) / 100 : meter.progress} height={12} />
        {footer}
      </div>
    </div>
  );
}

function LevelCard() {
  const { level } = useStore();
  const { vocab } = useTheme();
  return (
    <div className="card flex items-center gap-4">
      <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-pink to-orange text-on-accent">
        <span className="text-[9px] font-bold uppercase tracking-wider">{vocab.level}</span>
        <span className="display text-[26px] leading-none">{level.level}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between">
          <p className="font-semibold">{vocab.level} {level.level}</p>
          <p className="text-sm text-sub">{level.xp} / {level.next} XP</p>
        </div>
        <div className="mt-2"><Bar value={level.progress} color="orange" height={8} /></div>
      </div>
    </div>
  );
}

function WeeklyMini({ onOpen }: { onOpen: () => void }) {
  const { members, rewardFor, weeklyCount, colorOf, challengeDef, challenge } = useStore();
  const { vocab } = useTheme();
  const done = !!challenge?.completed_at;
  return (
    <button onClick={onOpen} className="card block w-full space-y-4 text-left active:scale-[0.99]">
      <div className="flex items-center justify-between">
        <p className="label">{vocab.weekly}</p>
        <TrophyIcon size={18} className="text-sub" />
      </div>
      {members.map((m) => {
        const r = rewardFor(m.id, m.name);
        const n = weeklyCount(m.id);
        return (
          <div key={m.id}>
            <div className="mb-1.5 flex items-baseline justify-between gap-2">
              <span className="truncate text-sm"><span className="font-semibold">{m.name}</span><span className="text-sub"> · {r.title}</span></span>
              <span className="shrink-0 text-sm text-sub2">{Math.min(n, r.target)}/{r.target}</span>
            </div>
            <Bar value={n / r.target} color={colorOf(m.id)} height={8} />
          </div>
        );
      })}
      <div className="flex items-center gap-3 rounded-2xl bg-ink/5 p-3">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${done ? 'bg-pink text-on-accent' : 'bg-pink/15 text-pink'}`}>{done ? <CheckIcon size={18} /> : <SparkIcon />}</span>
        <div className="min-w-0">
          <p className="text-xs text-sub">{vocab.challenge}</p>
          <p className="truncate font-semibold">{challengeDef.title}</p>
        </div>
        <span className="ml-auto shrink-0 text-sm text-sub2">{done ? 'Done' : `${challenge?.progress ?? 0}/${challengeDef.target}`}</span>
      </div>
    </button>
  );
}

function Feed() {
  const { hearts, togetherDays, nameOf, colorOf } = useStore();
  const { vocab } = useTheme();
  const [open, setOpen] = useState<Heart | null>(null);
  const items = useMemo(() => {
    const hs = hearts.map((h) => ({ t: h.created_at, h }));
    const ts = togetherDays.slice(0, 10).map((d) => ({ t: d.created_at, d }));
    return [...hs, ...ts].sort((a, b) => b.t.localeCompare(a.t)).slice(0, 10);
  }, [hearts, togetherDays]);

  return (
    <div className="card">
      <p className="label mb-2">{vocab.feed}</p>
      {!items.length && <p className="py-6 text-center text-sub">Nothing yet. Tap the big + to log your first heart.</p>}
      <div className="divide-y divide-line/70">
        {items.map((it) =>
          'h' in it && it.h ? (
            <FeedItem key={it.h.id} heart={it.h} onClick={() => setOpen(it.h)} />
          ) : 'd' in it && it.d ? (
            <div key={it.d.id} className="flex items-center gap-3 py-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange/15 text-orange"><FlameIcon size={18} /></span>
              <div className="min-w-0 flex-1">
                <p className="text-[15px]"><span className="font-semibold">Together</span> <span className="text-sub2">{it.d.note ? `· ${it.d.note}` : ''}</span></p>
                <p className="text-xs text-sub">Logged by <span style={{ color: colorOf(it.d.created_by) === 'pink' ? 'var(--t-accent)' : 'var(--t-accent2)' }}>{nameOf(it.d.created_by)}</span> · {timeAgo(it.d.created_at)}</p>
              </div>
            </div>
          ) : null,
        )}
      </div>
      <HeartDetail heart={open} onClose={() => setOpen(null)} />
    </div>
  );
}

export function HeartDetail({ heart, onClose }: { heart: Heart | null; onClose: () => void }) {
  const { nameOf, colorOf, canFeel, hasFelt, feltIt } = useStore();
  const [busy, setBusy] = useState(false);
  if (!heart) return <Sheet open={false} onClose={onClose}>{null}</Sheet>;
  const felt = hasFelt(heart);
  return (
    <Sheet open={!!heart} onClose={onClose}>
      <div className="flex flex-col items-center pb-2 pt-2 text-center">
        <Avatar name={nameOf(heart.doer_id)} color={colorOf(heart.doer_id)} size={56} />
        <p className="display mt-3 text-5xl">+{heart.points}</p>
        <p className="mt-2 text-lg font-semibold">{heart.label}</p>
        <p className="text-sub2">{describe(heart, nameOf)}</p>
        {heart.note && <p className="mt-3 rounded-2xl bg-ink/5 px-4 py-3 text-sub2">“{heart.note}”</p>}
        <p className="mt-2 text-xs text-sub">{timeAgo(heart.created_at)}</p>
        {canFeel(heart) && (
          <button className="btn btn-pink mt-5 w-full" disabled={felt || busy}
            onClick={async () => { setBusy(true); try { await feltIt(heart); } finally { setBusy(false); } }}>
            <HeartIcon size={18} /> {felt ? 'You felt it' : `Felt it · +2 to ${nameOf(heart.doer_id)}`}
          </button>
        )}
      </div>
    </Sheet>
  );
}

export function describe(h: Heart, nameOf: (id: string) => string) {
  switch (h.kind) {
    case 'appreciation': return `${nameOf(h.logged_by)} appreciated ${nameOf(h.doer_id)}`;
    case 'felt': return `${nameOf(h.logged_by)} felt it`;
    case 'chore': return `${nameOf(h.doer_id)} checked off a chore`;
    case 'challenge': return 'Weekly challenge complete';
    default: return `${nameOf(h.doer_id)} did this`;
  }
}
