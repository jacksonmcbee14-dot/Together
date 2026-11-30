// Home layouts that reproduce each mockup's composition with real, working components.
import { useMemo, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../state/store';
import { useTheme } from './ThemeProvider';
import { asset } from './registry';
import { MeterVisual } from './meters';
import { StreakNumber } from './decor';
import { METER_MAX } from '../config';
import { coolingHint } from '../lib/game';
import { timeAgo } from '../lib/time';
import type { Heart } from '../lib/api';
import { Bar } from '../components/ui';
import {
  ArrowIcon, CalendarIcon, CartIcon, CheckIcon, FlameIcon, GearIcon, GiftIcon, HeartIcon, ListIcon, MealIcon, SparkIcon, StarIcon, TrophyIcon,
} from '../components/Icons';

export type Nav = (route: string) => void;
export type LayoutProps = { onNav: Nav; onLog: () => void; onOpenHeart: (h: Heart) => void };

const img = (p: string) => asset(p);

// ───────────────────────── shared pieces ─────────────────────────

function Gear({ onNav, className = '' }: { onNav: Nav; className?: string }) {
  return (
    <button onClick={() => onNav('settings')} aria-label="Settings"
      className={`surface flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-card/90 text-sub backdrop-blur ${className}`}>
      <GearIcon size={20} />
    </button>
  );
}

/** "We did something together today": compact, works in every layout. */
export function TogetherAction({ compact = false }: { compact?: boolean }) {
  const { togetherDays, day, logTogether, nameOf } = useStore();
  const { vocab } = useTheme();
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const today = togetherDays.find((t) => t.day === day);
  if (today) {
    return (
      <div className="flex items-center gap-3 rounded-xl bg-orange/15 px-3 py-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange text-on-accent2"><CheckIcon size={16} /></span>
        <div className="min-w-0">
          <p className="text-sm font-semibold">Together today</p>
          <p className="truncate text-xs text-sub">{today.note || `Logged by ${nameOf(today.created_by)}`}</p>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-2">
      {!compact && <input className="input" placeholder="What did you do? (optional)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={120} />}
      <button className="btn btn-orange w-full whitespace-nowrap !px-3 text-[15px]" disabled={busy}
        onClick={async () => { setBusy(true); try { await logTogether(note); setNote(''); } finally { setBusy(false); } }}>
        <FlameIcon size={18} /> {vocab.together}
      </button>
    </div>
  );
}

function useFeed(n: number) {
  const { hearts, togetherDays } = useStore();
  return useMemo(() => {
    const hs = hearts.map((h) => ({ t: h.created_at, h }));
    const ts = togetherDays.slice(0, 10).map((d) => ({ t: d.created_at, d }));
    return [...hs, ...ts].sort((a, b) => b.t.localeCompare(a.t)).slice(0, n);
  }, [hearts, togetherDays, n]);
}

function feedText(it: ReturnType<typeof useFeed>[number], nameOf: (id: string) => string) {
  if ('h' in it && it.h) {
    const h = it.h;
    const title = h.kind === 'appreciation' ? `${nameOf(h.logged_by)} appreciated ${nameOf(h.doer_id)}` : h.kind === 'felt' ? `${nameOf(h.logged_by)} felt it` : `${nameOf(h.doer_id)} logged a heart`;
    return { title, body: h.note ? `“${h.note}”` : h.label, t: h.created_at, pts: h.points, heart: h };
  }
  const d = (it as { d: { note: string | null; created_by: string; created_at: string } }).d;
  return { title: 'Together', body: d.note || `Logged by ${nameOf(d.created_by)}`, t: d.created_at, pts: 0, heart: null as Heart | null };
}

export function FeedList({ n = 6, onOpenHeart, thumbs }: { n?: number; onOpenHeart: (h: Heart) => void; thumbs?: string[] }) {
  const { nameOf } = useStore();
  const items = useFeed(n);
  if (!items.length) return <p className="py-5 text-center text-sm text-sub">Nothing yet. Tap + to log your first heart.</p>;
  return (
    <div className="divide-y divide-line">
      {items.map((it, i) => {
        const f = feedText(it, nameOf);
        return (
          <button key={i} onClick={() => f.heart && onOpenHeart(f.heart)} className="flex w-full items-center gap-3 py-2.5 text-left">
            {thumbs ? (
              <img src={img(thumbs[i % thumbs.length])} alt="" className="h-12 w-14 shrink-0 rotate-[-2deg] border-[3px] border-[#fbf6ea] object-cover shadow" />
            ) : (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pink/15 text-pink">{f.heart ? <HeartIcon size={16} /> : <FlameIcon size={16} />}</span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-semibold">{f.title}</p>
              <p className="truncate text-[13px] text-sub2">{f.body}</p>
              <p className="text-[11px] text-sub">{timeAgo(f.t)}</p>
            </div>
            {f.pts > 0 && <span className="display shrink-0 text-lg text-pink">+{f.pts}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Weekly challenge + this week's chores as a checklist (mockups' "Weekly Challenges" / "This Week Together"). */
function WeekChecklist({ max = 4, onNav }: { max?: number; onNav: Nav }) {
  const { challengeDef, challenge, chores, checksFor } = useStore();
  const rows = [
    { label: challengeDef.title, done: !!challenge?.completed_at, go: 'weekly' },
    ...chores.slice(0, max - 1).map((c) => ({ label: c.name, done: checksFor(c.id).length >= c.times_per_week, go: 'chores' })),
  ];
  const done = rows.filter((r) => r.done).length;
  return (
    <div>
      <div className="space-y-1.5">
        {rows.map((r, i) => (
          <button key={i} onClick={() => onNav(r.go)} className="flex w-full items-center gap-3 text-left">
            <span className={`flex h-6 w-6 shrink-0 items-center justify-center border-2 ${r.done ? 'border-pink text-pink' : 'border-ink/50 text-transparent'}`} style={{ borderRadius: 3 }}>
              <CheckIcon size={16} />
            </span>
            <span className={`text-[16px] ${r.done ? 'text-sub line-through' : ''}`}>{r.label}</span>
          </button>
        ))}
      </div>
      <div className="mt-3">
        <div className="mb-1 text-right text-xs text-sub">{done} / {rows.length} Complete</div>
        <Bar value={rows.length ? done / rows.length : 0} height={9} />
      </div>
    </div>
  );
}

function QuickTiles({ onNav, style }: { onNav: Nav; style: 'paper' | 'glow' | 'menu' | 'pill' }) {
  const { vocab } = useTheme();
  const tiles = [
    { label: 'Chores', Icon: ListIcon, go: 'chores' },
    { label: 'Meals', Icon: MealIcon, go: 'groceries/meals' },
    { label: 'Groceries', Icon: CartIcon, go: 'groceries' },
    { label: 'Rewards', Icon: TrophyIcon, go: 'weekly' },
  ];
  void vocab;
  if (style === 'menu') {
    return (
      <div className="edition-menu space-y-2">
        {tiles.map((t) => (
          <button key={t.go} onClick={() => onNav(t.go)} className="card btn-ghost flex min-h-12 w-full items-center gap-3 !px-3 !py-2">
            <t.Icon size={20} className="text-pink" /><span className="flex-1 text-left font-semibold">{t.label}</span><ArrowIcon className="text-sub" />
          </button>
        ))}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-4 gap-2.5">
      {tiles.map((t, i) => (
        <motion.button key={t.go} whileTap={{ scale: 0.93 }} onClick={() => onNav(t.go)}
          className={`flex aspect-square flex-col items-center justify-center gap-1 text-center ${style === 'paper' ? 'card !p-1' : style === 'glow' ? 'rounded-xl border-2 border-pink bg-[#2a120a] text-pink' : 'card !p-1'}`}
          style={style === 'paper' ? { transform: `rotate(${[-1.5, 1, -0.5, 1.5][i]}deg)` } : style === 'glow' ? { boxShadow: '0 0 14px color-mix(in srgb, var(--t-accent) 60%, transparent), inset 0 0 12px color-mix(in srgb, var(--t-accent) 35%, transparent)' } : undefined}>
          <t.Icon size={28} />
          <span className={`max-w-full truncate px-0.5 leading-tight ${style === 'glow' ? 'display text-[11px]' : style === 'paper' ? 'text-[15px]' : 'text-[12px] font-semibold'}`}
            style={style === 'paper' ? { fontFamily: 'var(--t-font-display)' } : undefined}>{t.label}</span>
        </motion.button>
      ))}
    </div>
  );
}

function SectionTitle({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <h2 className={`display ${className}`}>{children}</h2>;
}

// ───────────────────────── The Scrapbook · Sunset Memories ─────────────────────────
export function ScrapbookHome({ onNav, onOpenHeart }: LayoutProps) {
  const s = useStore();
  const { edition, vocab } = useTheme();
  const me = s.uid ? s.rewardFor(s.uid, s.me?.name ?? '') : null;
  return (
    <div className="space-y-5">
      {/* Hero: art + logo label + polaroid + doodles */}
      <div className="relative -mx-4 -mt-3">
        <div className="relative overflow-hidden" style={{ clipPath: 'polygon(0 0,100% 0,100% 96%,92% 98.5%,80% 96%,66% 99%,50% 96%,34% 99%,20% 96.5%,8% 99%,0 96.5%)' }}>
          <img src={img('themes/scrapbook/hero-full.webp')} alt="" className="block w-full" />
        </div>
        <div className="absolute right-3 top-[max(env(safe-area-inset-top),10px)]"><Gear onNav={onNav} /></div>
      </div>

      <div className="card">
        <SectionTitle className="mb-2 text-[30px]">{vocab.meter}</SectionTitle>
        <MeterVisual spec={edition.meter} warmth={s.warmth} idx={s.meter.idx} name={s.meter.name} />
        <p className="mt-2 text-right text-xs text-sub">{coolingHint(s.warmth, s.heartToday)}</p>
        {s.myHeartsHalved && <p className="mt-2 text-sm text-sub2">Your hearts count half until {s.partnerName} logs one.</p>}
      </div>

      <QuickTiles onNav={onNav} style="paper" />

      {/* Our Feed in a film strip */}
      <div className="relative bg-[#1f1612] px-2 py-4" style={{ boxShadow: '0 10px 24px -12px rgba(0,0,0,.7)' }}>
        <div className="absolute inset-x-0 top-1 h-2.5" style={{ background: 'radial-gradient(circle, #e9dcc0 0 2.6px, transparent 3px) 0 0 / 15px 10px', opacity: 0.6 }} />
        <div className="absolute inset-x-0 bottom-1 h-2.5" style={{ background: 'radial-gradient(circle, #e9dcc0 0 2.6px, transparent 3px) 0 0 / 15px 10px', opacity: 0.6 }} />
        <span className="absolute -top-3 left-6 z-10 -rotate-3 bg-[#e8d49a] px-4 py-1 text-[26px]" style={{ fontFamily: 'var(--t-font-display)', fontWeight: 700, color: '#3b2116' }}>{vocab.feed}</span>
        <div className="surface bg-[#f3e6c9] px-3 pt-3"><FeedList n={4} onOpenHeart={onOpenHeart} thumbs={['themes/scrapbook/thumb-fire.webp', 'themes/scrapbook/thumb-lake.webp']} /></div>
      </div>

      <div className="card">
        <div className="flex items-center gap-2"><CalendarIcon size={26} /><SectionTitle className="text-[30px]">Weekly Challenges</SectionTitle></div>
        <div className="mt-3 flex gap-3">
          <div className="min-w-0 flex-1"><WeekChecklist onNav={onNav} /></div>
          <img src={img('themes/scrapbook/polaroid-mountain.webp')} alt="" className="w-[34%] self-start rotate-3 shadow-md" />
        </div>
      </div>

      {me && (
        <div>
          <span className="relative z-10 ml-3 inline-block -rotate-2 bg-pink px-4 py-1 text-[24px] text-on-accent" style={{ fontFamily: 'var(--t-font-display)', fontWeight: 700 }}>This Week’s Reward</span>
          <button onClick={() => onNav('weekly')} className="surface -mt-2 flex w-full items-stretch border-2 border-dashed border-ink/40 bg-card text-left" style={{ borderRadius: 4 }}>
            <div className="flex flex-1 items-center gap-3 p-4">
              <GiftIcon size={42} className="shrink-0" />
              <div className="min-w-0">
                <p className="text-lg font-bold text-pink">{me.title}</p>
                <p className="text-sm text-sub2">{s.weeklyCount(s.uid!)} of {me.target} hearts this week</p>
                <div className="mt-1.5"><Bar value={s.weeklyCount(s.uid!) / me.target} height={7} /></div>
              </div>
            </div>
            <div className="flex w-10 items-center justify-center border-l-2 border-dashed border-ink/40"><span className="rotate-90 whitespace-nowrap text-xs font-bold tracking-[0.3em]">REWARD</span></div>
          </button>
        </div>
      )}

      <div className="card">
        <div className="flex items-center gap-2"><FlameIcon size={26} className="text-pink" /><SectionTitle className="text-[30px]">{vocab.streak}</SectionTitle></div>
        <div className="mt-2 flex items-center gap-3">
          <div className="flex-1"><StreakNumber n={s.streak.streak} style="handwritten" /><span className="ml-2 text-3xl" style={{ fontFamily: 'var(--t-font-display)' }}>Days</span>
            <p className="mt-1 text-xs text-sub">{s.streak.freezeUsedThisWeek ? 'Freeze used this week' : 'Freeze available this week'}</p></div>
          <img src={img('themes/scrapbook/polaroid-campfire.webp')} alt="" className="w-[38%] -rotate-3 shadow-md" />
        </div>
        <div className="mt-3"><TogetherAction /></div>
      </div>

      <div className="card relative overflow-hidden">
        <div className="flex items-center gap-2"><img src={img('themes/scrapbook/mountain-doodle.webp')} alt="" className="h-9 mix-blend-multiply" /><SectionTitle className="text-[30px]">Lifetime XP</SectionTitle></div>
        <p className="mt-1 text-right text-2xl font-bold">{s.level.xp.toLocaleString()} XP</p>
        <div className="mt-2"><Bar value={s.level.progress} height={14} /></div>
        <p className="mt-1 text-xs text-sub">{vocab.level} {s.level.level} · {s.level.next - s.level.xp} XP to the next</p>
        <img src={img('themes/scrapbook/trees-doodle.webp')} alt="" className="mt-2 w-full opacity-80 mix-blend-multiply" />
        <img src={img('themes/scrapbook/flowers-b.webp')} alt="" className="absolute -bottom-2 -left-2 w-20 -rotate-12" />
      </div>
    </div>
  );
}

// ───────────────────────── Vintage Americana · Route 66 ─────────────────────────
export function AmericanaHome({ onNav, onOpenHeart }: LayoutProps) {
  const s = useStore();
  const { edition, vocab } = useTheme();
  return (
    <div className="space-y-4">
      <div className="relative -mx-4 -mt-3">
        <div className="relative aspect-[1/0.82] overflow-hidden"><img src={img(edition.hero!.src)} alt="" className="h-full w-full object-cover" /></div>
        <div className="absolute right-3 top-[max(env(safe-area-inset-top),10px)]"><Gear onNav={onNav} /></div>
        <div className="relative -mt-24 px-3">
          <div className="rounded-t-[140px] p-2" style={{ background: 'linear-gradient(180deg,#e9edf0,#8d939a 50%,#d4d7da)', boxShadow: '0 -6px 24px rgba(0,0,0,.5)' }}>
            <div className="rounded-t-[130px] bg-[#7d1518] px-3 pb-3 pt-1">
              <MeterVisual spec={edition.meter} warmth={s.warmth} idx={s.meter.idx} name={s.meter.name} />
            </div>
          </div>
          <div className="h-3" style={{ background: 'conic-gradient(#111 25%, #eee 0 50%, #111 0 75%, #eee 0) 0 0 / 12px 12px' }} />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[
          { k: 'Lifetime XP', v: s.level.xp.toLocaleString(), I: SparkIcon },
          { k: 'Together Streak', v: `${s.streak.streak} Days`, I: FlameIcon },
          { k: 'Current Tier', v: s.meter.name, I: TrophyIcon },
        ].map((t) => (
          <div key={t.k} className="card !p-2.5 text-center">
            <t.I size={26} className="mx-auto text-pink" />
            <p className="mt-1 text-[13px] leading-[1.1]" style={{ fontFamily: "'Kaushan Script', cursive" }}>{t.k}</p>
            <p className="mt-1 text-[15px] font-bold leading-tight" style={{ fontFamily: "'Kaushan Script', cursive" }}>{t.v}</p>
          </div>
        ))}
      </div>
      <div className="card overflow-hidden">
        <p className="mb-3 -rotate-1 text-[26px] text-pink" style={{ fontFamily: "'Kaushan Script', cursive" }}>{vocab.challenge}</p>
        <div className="flex gap-2">
          <div className="min-w-0 flex-1"><WeekChecklist onNav={onNav} /></div>
          <img src={img('themes/americana/mesa.webp')} alt="" className="w-[36%] self-start mix-blend-multiply" />
        </div>
      </div>
      <div className="card"><TogetherAction /></div>
      <div className="card"><p className="label mb-1">{vocab.feed}</p><FeedList n={5} onOpenHeart={onOpenHeart} /></div>
      <img src={img('themes/americana/road-car.webp')} alt="" className="w-full rounded-lg opacity-90" />
    </div>
  );
}

// ───────────────────────── Record Store · Golden Grooves ─────────────────────────
const RAINBOW = 'linear-gradient(180deg, transparent 0 18%, #e7a32b 18% 34%, #d9772a 34% 50%, #c4521d 50% 66%, #8a3416 66% 82%, transparent 82%)';
export function RecordHome({ onNav, onOpenHeart }: LayoutProps) {
  const s = useStore();
  const { edition, vocab } = useTheme();
  const tile = (bg: string, title: string, sub: ReactNode, go: string, extra?: ReactNode) => (
    <motion.button whileTap={{ scale: 0.96 }} onClick={() => onNav(go)} className="relative min-h-[132px] overflow-hidden rounded-xl p-3 text-left" style={{ background: bg, boxShadow: 'inset 0 0 0 2px #2a170c55, 0 8px 16px -8px rgba(0,0,0,.7)' }}>
      {extra}
      <p className="relative text-[26px] leading-none" style={{ fontFamily: "'Shrikhand', cursive", color: '#fbeed3', textShadow: '0 2px 0 #3a1f10' }}>{title}</p>
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-[#2a170cd9] px-3 py-2 text-[13px] font-bold text-[#fbeed3]">{sub}<ArrowIcon size={14} /></div>
    </motion.button>
  );
  return (
    <div className="space-y-4">
      <div className="relative -mx-4 -mt-3 pb-1 pt-[max(env(safe-area-inset-top),10px)]" style={{ background: RAINBOW }}>
        <div className="flex items-center justify-between px-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#e7a32b] text-[#fbeed3]"><HeartIcon size={18} /></span>
          <p className="text-[48px] leading-none" style={{ fontFamily: "'Shrikhand', cursive", color: '#fbeed3', textShadow: '0 3px 0 #3a1f10' }}>Together</p>
          <Gear onNav={onNav} className="!border-[#e7a32b] !bg-transparent !text-[#fbeed3]" />
        </div>
      </div>
      <div style={{ zoom: 1.3 }}><MeterVisual spec={edition.meter} warmth={s.warmth} idx={s.meter.idx} name={s.meter.name} /></div>
      <div className="surface flex items-center rounded-2xl bg-[#f3e4c4] px-4 py-3" style={{ boxShadow: '0 8px 18px -10px rgba(0,0,0,.7)' }}>
        <FlameIcon size={30} className="text-pink" />
        <div className="ml-2 flex-1"><p className="text-xs font-bold">Together Streak</p><p className="text-2xl" style={{ fontFamily: "'Fraunces', serif", fontWeight: 900 }}>{s.streak.streak} Days</p></div>
        <div className="mx-3 h-10 w-px bg-ink/20" />
        <SparkIcon size={28} className="text-orange" />
        <div className="ml-2 flex-1"><p className="text-xs font-bold">Lifetime XP</p><p className="text-2xl" style={{ fontFamily: "'Fraunces', serif", fontWeight: 900 }}>{s.level.xp.toLocaleString()}</p></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {tile('linear-gradient(180deg,#2c3440,#1a1e24)', 'XP', <span>{s.level.xp} / {s.level.next}</span>, 'weekly',
          <svg viewBox="0 0 160 120" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice"><circle cx="112" cy="52" r="22" fill="#f0a03a" /><path d="M0 110 L40 58 L60 76 L92 36 L130 84 L160 64 L160 120 L0 120 Z" fill="#e8dcc0" opacity=".9" /><path d="M0 120 L50 80 L80 98 L120 70 L160 96 L160 120 Z" fill="#3a2a20" /></svg>)}
        {tile(`${RAINBOW.replace('180deg', '170deg')}, #c4521d`, 'Weekly Rewards', <span>{s.members.filter((m) => s.weeklyCount(m.id) >= s.rewardFor(m.id, m.name).target).length} earned</span>, 'weekly')}
        {tile(`linear-gradient(165deg, transparent 40%, #e7a32b 40% 52%, #d9772a 52% 64%, #c4521d 64% 76%, transparent 76%), #4a2a16`, 'Chores', <span>{s.chores.filter((c) => s.checksFor(c.id).length < c.times_per_week).length} to do</span>, 'chores')}
        {tile(`radial-gradient(circle at 70% 40%, #f0a03a 0 22%, transparent 23%), linear-gradient(160deg,#e7c25a,#d99a2b)`, 'Groceries', <span>{s.groceries.filter((g) => !g.checked).length} items</span>, 'groceries')}
      </div>
      <div className="card"><TogetherAction /></div>
      <div className="card"><p className="label mb-1">{vocab.feed}</p><FeedList n={5} onOpenHeart={onOpenHeart} /></div>
    </div>
  );
}

// ───────────────────────── Italian Riviera · La Dolce Vita ─────────────────────────
export function RivieraHome({ onNav, onOpenHeart }: LayoutProps) {
  const s = useStore();
  const { edition, vocab } = useTheme();
  const stops = edition.meter.kind === 'journey' ? edition.meter.stops : [];
  const nextStop = stops[Math.min(stops.length - 1, Math.floor((s.warmth / METER_MAX) * (stops.length - 1)) + 1)];
  return (
    <div className="space-y-5">
      <div className="relative -mx-4 -mt-3">
        <img src={img('themes/italian-riviera/poster.webp')} alt="" className="block w-full" />
        <div className="absolute right-3 top-[max(env(safe-area-inset-top),10px)]"><Gear onNav={onNav} /></div>
        <div className="surface absolute inset-x-6 bottom-4 border-2 border-[#b8322a]/60 bg-[#f7edd3] px-4 py-3 text-center" style={{ boxShadow: '0 10px 24px -10px rgba(0,0,0,.7)', outline: '1px dashed #b8322a88', outlineOffset: -7 }}>
          <p className="text-[28px] italic text-pink" style={{ fontFamily: "'Playfair Display', serif", fontWeight: 800 }}>{vocab.meter}</p>
          <p className="text-[34px] font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>{s.warmth} / {METER_MAX}</p>
          <p className="text-sm text-sub2">Next Stop: {nextStop} →</p>
        </div>
      </div>
      <div className="card">
        <p className="text-center text-[30px] italic" style={{ fontFamily: "'Playfair Display', serif", fontWeight: 800 }}>Our Journey</p>
        <p className="-mt-1 mb-2 text-center text-[11px] uppercase tracking-[0.25em] text-sub">Relationship meter</p>
        <MeterVisual spec={edition.meter} warmth={s.warmth} idx={s.meter.idx} name={s.meter.name} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="card text-center"><FlameIcon size={26} className="mx-auto text-orange" /><p className="mt-1 text-xs uppercase tracking-widest text-sub">{vocab.streak}</p><p className="text-3xl italic" style={{ fontFamily: "'Playfair Display', serif", fontWeight: 800 }}>{s.streak.streak} giorni</p></div>
        <div className="card text-center"><SparkIcon size={26} className="mx-auto text-pink" /><p className="mt-1 text-xs uppercase tracking-widest text-sub">Lifetime XP</p><p className="text-3xl italic" style={{ fontFamily: "'Playfair Display', serif", fontWeight: 800 }}>{s.level.xp}</p></div>
      </div>
      <QuickTiles onNav={onNav} style="pill" />
      <div className="card"><TogetherAction /></div>
      <div className="card">
        <p className="text-[26px] italic" style={{ fontFamily: "'Playfair Display', serif", fontWeight: 800 }}>{vocab.feed}</p>
        <FeedList n={5} onOpenHeart={onOpenHeart} />
        <img src={img('themes/italian-riviera/postcard.webp')} alt="" className="mx-auto mt-3 w-[80%] rotate-2 shadow-lg" />
      </div>
    </div>
  );
}

// ───────────────────────── National Park · Alpine Escape ─────────────────────────
function Ribbon({ children }: { children: ReactNode }) {
  return (
    <div className="relative z-10 mx-auto -mb-4 w-fit px-8 py-1.5 text-center" style={{ background: '#22382a', color: '#efe2c2', clipPath: 'polygon(0 0,100% 0,95% 50%,100% 100%,0 100%,5% 50%)' }}>
      <span className="display text-[17px]">{children}</span>
    </div>
  );
}
export function ParkHome({ onNav, onOpenHeart }: LayoutProps) {
  const s = useStore();
  const { edition, vocab } = useTheme();
  return (
    <div className="space-y-5">
      <div className="relative -mx-4 -mt-3">
        <img src={img(edition.hero!.src)} alt="" className="block aspect-[1/0.95] w-full object-cover" style={{ WebkitMaskImage: 'linear-gradient(180deg,#000 85%,transparent)', maskImage: 'linear-gradient(180deg,#000 85%,transparent)' }} />
        <div className="absolute right-3 top-[max(env(safe-area-inset-top),10px)]"><Gear onNav={onNav} /></div>
      </div>
      <div className="-mt-10">
        <Ribbon>{vocab.meter}</Ribbon>
        <div className="card !pt-7"><MeterVisual spec={edition.meter} warmth={s.warmth} idx={s.meter.idx} name={s.meter.name} /></div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[
          { k: 'Together Streak', v: <>{s.streak.streak} <span className="text-base">Days</span></>, I: FlameIcon },
          { k: 'Relationship Warmth', v: <>{s.warmth}<span className="text-base"> / {METER_MAX}</span></>, I: HeartIcon },
          { k: 'Current Tier', v: <span className="text-[17px] leading-tight">{s.meter.name}</span>, I: StarIcon },
        ].map((t) => (
          <div key={t.k} className="card !px-1.5 !py-3 text-center">
            <t.I size={26} className="mx-auto text-pink" />
            <p className="mt-1 text-[10px] font-bold uppercase leading-tight tracking-wide text-sub2">{t.k}</p>
            <p className="display mt-1 text-[24px] text-pink">{t.v}</p>
          </div>
        ))}
      </div>
      <button onClick={() => onNav('weekly')} className="relative flex w-full items-center overflow-hidden rounded-lg border-2 border-[#d99b2b]/60 bg-[#1b2a1f] text-left" style={{ boxShadow: '0 10px 22px -10px rgba(0,0,0,.8)' }}>
        <div className="z-10 flex-1 p-4">
          <p className="display text-[13px] text-[#efe2c2]">{vocab.challenge}</p>
          <p className="display mt-1 text-[22px] text-[#efe2c2]">{s.challengeDef.title}</p>
          <p className="mt-1 text-sm text-[#cdbf9a]">{s.challenge?.completed_at ? 'Complete' : `${s.challenge?.progress ?? 0} / ${s.challengeDef.target}`}</p>
        </div>
        <img src={img('themes/national-park/campfire.webp')} alt="" className="h-28 w-[42%] object-cover" />
        <ArrowIcon className="absolute right-2 text-[#efe2c2]" />
      </button>
      <QuickTiles onNav={onNav} style="pill" />
      <div className="card"><TogetherAction /></div>
      <div>
        <Ribbon>{vocab.feed}</Ribbon>
        <div className="card !pt-7"><FeedList n={5} onOpenHeart={onOpenHeart} /></div>
      </div>
    </div>
  );
}

// ───────────────────────── Space Age · Mission Together ─────────────────────────
export function SpaceHome({ onNav, onOpenHeart }: LayoutProps) {
  const s = useStore();
  const { edition, vocab } = useTheme();
  const panel = 'rounded-2xl border-[3px] p-2.5';
  const chrome = { borderColor: '#b9bec4', background: 'linear-gradient(#f1e2c2,#e6d1a8)', boxShadow: 'inset 0 2px 6px rgba(0,0,0,.25), 0 6px 14px -6px rgba(0,0,0,.8)' };
  const tiles = [
    { label: 'Chores', I: ListIcon, go: 'chores' }, { label: 'Groceries', I: CartIcon, go: 'groceries' },
    { label: 'Meals', I: MealIcon, go: 'groceries/meals' }, { label: 'Plans', I: CalendarIcon, go: 'plans' },
  ];
  return (
    <div className="space-y-4">
      <div className="relative -mx-4 -mt-3">
        <img src={img(edition.hero!.src)} alt="" className="block aspect-[1/0.78] w-full object-cover" />
        <div className="absolute right-3 top-[max(env(safe-area-inset-top),10px)]"><Gear onNav={onNav} /></div>
        <div className="relative -mt-20 px-3">
          <div className="rounded-t-[150px] p-[6px]" style={{ background: 'linear-gradient(160deg,#f4f4f4,#8d939a 30%,#e8e8e8 55%,#6d7279 80%,#d4d7da)' }}>
            <div className="rounded-t-[144px] bg-[#1d1512] px-2 pb-3 pt-2">
              <p className="mb-[-6px] text-center text-[12px] font-bold uppercase tracking-[0.3em] text-[#f3e6cc]">Relationship Meter</p>
              <MeterVisual spec={edition.meter} warmth={s.warmth} idx={s.meter.idx} name={s.meter.name} />
            </div>
          </div>
        </div>
      </div>
      <div className="surface grid grid-cols-3 gap-2 rounded-2xl p-2" style={{ background: 'linear-gradient(#d9c7a0,#c9b58e)', border: '3px solid #9aa3ad' }}>
        <div className={`${panel} text-center`} style={chrome}>
          <p className="text-[10px] font-bold uppercase leading-tight">Together Streak</p>
          <div className="mt-1 flex justify-center gap-[3px]">{String(s.streak.streak).padStart(3, '0').split('').map((d, i) => (
            <span key={i} className="flex h-8 w-[22px] items-center justify-center rounded text-[19px] font-bold" style={{ background: 'linear-gradient(180deg,#1a1a1a,#333 48%,#111 52%,#262626)', color: '#f6ead2' }}>{d}</span>
          ))}</div>
          <p className="text-[10px] font-bold uppercase">Days</p>
        </div>
        <div className={`${panel} text-center`} style={chrome}>
          <p className="text-[10px] font-bold uppercase">Lifetime XP</p>
          <p className="mt-1 rounded-md bg-[#141414] py-1 text-[17px] font-bold text-[#f6ead2]">{s.level.xp.toLocaleString()} <span className="text-[10px]">XP</span></p>
          <div className="mt-1.5 flex gap-[2px]">{Array.from({ length: 8 }, (_, i) => <span key={i} className="h-2.5 flex-1 rounded-sm" style={{ background: i < Math.round(s.level.progress * 8) ? '#f0a83a' : '#5a4a3a', boxShadow: i < Math.round(s.level.progress * 8) ? '0 0 6px #f0a83a' : undefined }} />)}</div>
        </div>
        <div className={`${panel} text-center`} style={chrome}>
          <p className="text-[10px] font-bold uppercase">Our Tier</p>
          <img src={img('themes/space-age/planet.webp')} alt="" className="mx-auto mt-1 h-9 w-14 rounded object-cover" />
          <p className="mt-1 text-[11px] font-bold uppercase leading-tight">{s.meter.name}</p>
        </div>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {tiles.map((t) => (
          <motion.button key={t.go + t.label} whileTap={{ scale: 0.92 }} onClick={() => onNav(t.go)}
            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-[3px] text-[#ffd9a0]"
            style={{ borderColor: '#9aa3ad', background: 'radial-gradient(circle at 50% 40%, #c4581e, #6a2a10)', boxShadow: 'inset 0 0 14px rgba(255,170,80,.55), 0 6px 14px -6px rgba(0,0,0,.8)' }}>
            <t.I size={26} /><span className="display text-[10px] leading-tight">{t.label}</span>
          </motion.button>
        ))}
      </div>
      <div className="card"><TogetherAction /></div>
      <div className="card"><p className="label mb-1">{vocab.feed}</p><FeedList n={5} onOpenHeart={onOpenHeart} /></div>
    </div>
  );
}

// ───────────────────────── Collection board 1 template ─────────────────────────
// Title · streak & XP chips · artwork with the meter on top · Log a Heart / Chores
export function BoardAHome({ onNav, onLog, onOpenHeart }: LayoutProps) {
  const s = useStore();
  const { edition, vocab } = useTheme();
  const h = edition.hero;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pt-1">
        <p className="logo" style={{ fontSize: edition.fonts.logoSize ?? 50, color: 'var(--t-bg-ink)', textShadow: edition.family === 'americana' ? '0 0 10px var(--t-accent)' : undefined }}>Together</p>
        <Gear onNav={onNav} />
      </div>
      <div className="flex justify-between gap-2">
        <span className="surface inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-sm font-bold"><FlameIcon size={16} className="text-orange" />{s.streak.streak} day streak</span>
        <span className="surface inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-sm font-bold"><StarIcon size={16} filled className="text-orange" />{s.level.xp.toLocaleString()} XP</span>
      </div>
      <div className="edition-art-panel" data-frame={h?.frame ?? "deco"}>
        {h && <img src={img(h.src)} alt="" className={`edition-art block aspect-[4/3.1] w-full object-cover ${h.pixelated ? 'pixelated' : ''}`} style={{ objectPosition: h.focus ?? '50% 35%' }} />}
        <div className="edition-meter surface p-3">
          <MeterVisual spec={edition.meter} warmth={s.warmth} idx={s.meter.idx} name={s.meter.name} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button className="card flex min-h-14 items-center justify-center gap-2 !py-2 font-bold" onClick={onLog}><HeartIcon size={20} className="text-pink" /> {vocab.log}</button>
        <button className="card flex min-h-14 items-center justify-center gap-2 !py-2 font-bold" onClick={() => onNav('chores')}><ListIcon size={20} className="text-pink" /> {vocab.chores}</button>
      </div>
      <div className="card"><p className="label mb-2">{vocab.streak}</p><TogetherAction /></div>
      <div className="card space-y-3">
        <p className="label">{vocab.weekly}</p>
        {s.members.map((m) => { const r = s.rewardFor(m.id, m.name); const n = s.weeklyCount(m.id); return (
          <div key={m.id}><div className="mb-1 flex justify-between text-sm"><span><b>{m.name}</b> <span className="text-sub">· {r.title}</span></span><span>{Math.min(n, r.target)}/{r.target}</span></div><Bar value={n / r.target} color={s.colorOf(m.id)} height={8} /></div>
        ); })}
      </div>
      <div className="card"><p className="label mb-1">{vocab.feed}</p><FeedList n={5} onOpenHeart={onOpenHeart} /></div>
    </div>
  );
}

// ───────────────────────── Collection board 2 template ─────────────────────────
// Title · round meter medallion · "12 Day Streak" bar · menu list
function Medallion() {
  const s = useStore();
  const { edition } = useTheme();
  const f = Math.min(1, s.warmth / METER_MAX);
  const R = 120, C = 2 * Math.PI * R;
  if (edition.meter.kind === 'gauge' || edition.meter.kind === 'deco' || edition.meter.kind === 'pixel' || edition.meter.kind === 'vinyl') {
    return <div className="edition-art-panel" data-frame={edition.hero?.frame ?? "deco"}>{edition.hero && <img src={img(edition.hero.src)} alt="" className="edition-art block aspect-[2/1] w-full object-cover" style={{ objectPosition: edition.hero.focus ?? "50% 35%" }} />}<div className="edition-meter surface p-3"><MeterVisual spec={edition.meter} warmth={s.warmth} idx={s.meter.idx} name={s.meter.name} /></div></div>;
  }
  return (
    <div className="relative mx-auto aspect-square w-[78%]">
      <svg viewBox="0 0 260 260" className="absolute inset-0">
        <circle cx="130" cy="130" r={R} fill="none" stroke="var(--t-track)" strokeWidth="12" />
        <motion.circle cx="130" cy="130" r={R} fill="none" stroke="var(--t-accent)" strokeWidth="12" strokeLinecap="round" strokeDasharray={C}
          transform="rotate(-90 130 130)" initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - f) }} transition={{ type: 'spring', damping: 22, stiffness: 70 }} />
      </svg>
      <div className="absolute inset-[9%] overflow-hidden rounded-full" style={{ boxShadow: 'inset 0 0 0 4px var(--t-card)' }}>
        {edition.hero && <img src={img(edition.hero.src)} alt="" className="h-full w-full object-cover" />}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-5 pt-10 text-center text-white">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] opacity-85">{s.meter.name}</p>
          <p className="display text-[30px]" style={{ color: '#fff' }}>{s.warmth} / {METER_MAX}</p>
        </div>
      </div>
    </div>
  );
}
export function BoardBHome({ onNav, onLog, onOpenHeart }: LayoutProps) {
  const s = useStore();
  const { edition, vocab } = useTheme();
  const rows = [
    { label: vocab.log, I: HeartIcon, act: onLog },
    { label: vocab.chores, I: ListIcon, act: () => onNav('chores') },
    { label: vocab.groceries, I: CartIcon, act: () => onNav('groceries') },
    { label: vocab.meals, I: MealIcon, act: () => onNav('groceries/meals') },
  ];
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pt-1">
        <p className="logo" style={{ fontSize: edition.fonts.logoSize ?? 50, color: 'var(--t-bg-ink)' }}>Together</p>
        <Gear onNav={onNav} />
      </div>
      <Medallion />
      <div className="surface flex items-center justify-center gap-2 rounded-xl border border-line bg-card2 py-2.5 font-bold">
        {s.streak.streak} Day Streak <FlameIcon size={18} className="text-orange" />
      </div>
      <div className="card !p-1.5">
        {rows.map((r) => (
          <button key={r.label} onClick={r.act} className="flex min-h-12 w-full items-center gap-3 border-b border-line px-2.5 last:border-0">
            <r.I size={20} className="text-pink" /><span className="flex-1 text-left font-semibold">{r.label}</span><ArrowIcon className="text-sub" />
          </button>
        ))}
      </div>
      <div className="card"><TogetherAction /></div>
      <div className="card flex items-center gap-3">
        <div className="flex h-12 w-12 flex-col items-center justify-center rounded-xl bg-pink text-on-accent"><span className="text-[8px] font-bold uppercase">{vocab.level}</span><span className="display text-xl">{s.level.level}</span></div>
        <div className="flex-1"><div className="flex justify-between text-sm"><b>{vocab.level} {s.level.level}</b><span className="text-sub">{s.level.xp} / {s.level.next} XP</span></div><div className="mt-1.5"><Bar value={s.level.progress} color="orange" height={8} /></div></div>
      </div>
      <div className="card"><p className="label mb-1">{vocab.feed}</p><FeedList n={5} onOpenHeart={onOpenHeart} /></div>
    </div>
  );
}
