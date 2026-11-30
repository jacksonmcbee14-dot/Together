// Crisp home for editions whose source artwork is small (collection boards, La Dolce Vita).
// The art is never stretched past ~2.5× its real detail on a 3× iPhone screen: it sits in a family-styled
// frame over a deliberately soft-focus copy of itself. Everything else is vector UI and live text.
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { useStore } from '../../state/store';
import { useTheme } from '../ThemeProvider';
import { asset } from '../registry';
import { MeterVisual } from '../meters';
import type { Heart } from '../../lib/api';
import { timeAgo } from '../../lib/time';
import { METER_MAX } from '../../config';
import { Bar } from '../../components/ui';
import { CartIcon, FlameIcon, GearIcon, HeartIcon, ListIcon, MealIcon, StarIcon } from '../../components/Icons';
import BOARDS from './boards.json';

const MAX_STRETCH = 3; // preserve image detail without stretching small artwork across the viewport
const DPR = 2;
const B2 = new Set(Object.entries(BOARDS as Record<string, { board: number }>).filter(([, v]) => v.board === 2).map(([k]) => k));
export const FRAMED = new Set([...Object.keys(BOARDS), 'ir-dolce']);

function Art({ src, round, maxPct = 92 }: { src: string; round?: boolean; maxPct?: number }) {
  const { edition, family } = useTheme();
  const [nw, setNw] = useState(0);
  const cap = nw ? (nw * MAX_STRETCH) / DPR : 220;
  const img = <img src={asset(src)} alt="" onLoad={(e) => setNw((e.target as HTMLImageElement).naturalWidth)} className={`block w-full ${round ? 'aspect-square object-cover' : ''}`} />;
  const f = family.id;
  const wrap = (style: CSSProperties, inner: ReactNode, cls = '') => (
    <div className={`relative mx-auto ${cls}`} style={{ width: `min(${maxPct}%, ${Math.round(cap)}px)`, ...style }}>{inner}</div>
  );
  if (round) {
    return wrap({ borderRadius: 999, overflow: 'hidden', boxShadow: '0 0 0 4px var(--t-card), 0 0 0 6px var(--t-accent), 0 14px 30px -10px rgba(0,0,0,.7)' }, img);
  }
  switch (f) {
    case 'scrapbook': case 'indie-film':
      return wrap({ background: '#fbf7ee', padding: '8px 8px 26px', transform: 'rotate(-2deg)', boxShadow: '0 14px 28px -10px rgba(0,0,0,.7)' }, <>{img}<span className="absolute -top-2 left-1/2 h-5 w-16 -translate-x-1/2 rotate-3 bg-[#e6d6a2]/85" /></>);
    case 'italian-riviera': case 'americana':
      return wrap({ background: '#fbf3de', padding: 7, transform: 'rotate(1.5deg)', boxShadow: '0 14px 28px -10px rgba(0,0,0,.7)' }, <>{img}
        <span className="absolute right-2 top-2 flex h-9 w-8 rotate-6 items-center justify-center bg-pink text-[10px] font-bold text-on-accent" style={{ outline: '2px dotted #fbf3de', outlineOffset: -3 }}>T</span></>);
    case 'record-store':
      return wrap({ padding: 0, boxShadow: '0 16px 30px -10px rgba(0,0,0,.8), inset 0 0 0 1px rgba(255,255,255,.1)' }, img);
    case 'space-age':
      return wrap({ padding: 5, borderRadius: 24, background: 'linear-gradient(160deg,#f4f4f4,#8d939a 30%,#e8e8e8 55%,#6d7279 80%,#d4d7da)' }, <div className="overflow-hidden rounded-[19px]">{img}</div>);
    case 'national-park':
      return wrap({ padding: 7, borderRadius: 6, background: 'repeating-linear-gradient(90deg,#7a4a26 0 9px,#6a3e1f 9px 10px)', boxShadow: '0 12px 24px -10px rgba(0,0,0,.8)' }, img);
    case 'art-deco':
      return wrap({ padding: 6, border: '1px solid var(--t-accent)', outline: '1px solid var(--t-accent)', outlineOffset: 4 }, img, 'my-1');
    default:
      return wrap({ borderRadius: 16, overflow: 'hidden', boxShadow: edition.card === 'neon' ? '0 0 16px var(--t-accent)' : '0 14px 28px -10px rgba(0,0,0,.7)' }, img);
  }
}

function Backdrop({ src }: { src: string }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[460px] overflow-hidden" aria-hidden>
      <img src={asset(src)} alt="" className="h-full w-full object-cover opacity-20" style={{ filter: 'saturate(.85)' }} />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, transparent 30%, var(--t-bg) 96%)' }} />
    </div>
  );
}

const Chip = ({ children }: { children: ReactNode }) => (
  <span className="surface inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line bg-card px-3 text-sm font-bold">{children}</span>
);

export function FramedHome({ onNav, onLog, onOpenHeart }: { onNav: (r: string) => void; onLog: () => void; onOpenHeart: (h: Heart) => void }) {
  const s = useStore();
  const { edition, vocab } = useTheme();
  const src = edition.hero?.src ?? edition.decor?.[0] ?? '';
  const board2 = B2.has(edition.id);
  return (
    <div className="relative isolate space-y-4">
      {src && <Backdrop src={src} />}
      <div className="flex items-center justify-between pt-1">
        <p className="logo" style={{ fontSize: Math.min(50, edition.fonts.logoSize ?? 50), color: 'var(--t-bg-ink)', textShadow: '0 2px 10px rgba(0,0,0,.35)' }}>Together</p>
        <button onClick={() => onNav('settings')} aria-label="Settings" className="surface flex h-11 w-11 items-center justify-center rounded-full border border-line bg-card/90 text-sub"><GearIcon size={20} /></button>
      </div>

      {board2 ? (
        <>
          <div className="relative mx-auto flex flex-col items-center">
            {src && <div className="relative mx-auto mb-3 flex aspect-square w-[72%] max-w-[280px] items-center justify-center">
              <svg aria-hidden="true" viewBox="0 0 280 280" className="absolute inset-0 h-full w-full -rotate-90">
                <circle cx="140" cy="140" r="130" fill="none" stroke="var(--t-track)" strokeWidth="8"/>
                <circle cx="140" cy="140" r="130" fill="none" stroke="var(--t-accent)" strokeWidth="8" strokeLinecap="round" strokeDasharray={2*Math.PI*130} strokeDashoffset={2*Math.PI*130*(1-s.warmth/METER_MAX)}/>
              </svg>
              <Art src={src} round maxPct={88} />
            </div>}
            <div className="card w-full text-center">
              <MeterVisual spec={edition.meter} warmth={s.warmth} idx={s.meter.idx} name={s.meter.name} />
            </div>
          </div>
          <div className="surface flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-line bg-card2 font-bold">{s.streak.streak} Day Streak <FlameIcon size={18} className="text-orange" /></div>
          <div className="card !p-1.5">
            {([[vocab.log, HeartIcon, onLog], [vocab.chores, ListIcon, () => onNav('chores')], [vocab.groceries, CartIcon, () => onNav('groceries')], [vocab.meals, MealIcon, () => onNav('groceries/meals')]] as const).map(([l, I, act]) => (
              <button key={l} onClick={act} className="flex min-h-12 w-full items-center gap-3 border-b border-line px-2.5 text-left font-semibold last:border-0"><I size={20} className="text-pink" />{l}</button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="flex justify-between gap-2">
            <Chip><FlameIcon size={16} className="text-orange" />{s.streak.streak} day streak</Chip>
            <Chip><StarIcon size={16} filled className="text-orange" />{s.level.xp.toLocaleString()} XP</Chip>
          </div>
          {src && <Art src={src} />}
          <div className="card"><MeterVisual spec={edition.meter} warmth={s.warmth} idx={s.meter.idx} name={s.meter.name} /></div>
          <div className="grid grid-cols-2 gap-3">
            <button className="btn btn-pink min-h-12" onClick={onLog}><HeartIcon size={18} /> {vocab.log}</button>
            <button className="btn btn-ghost min-h-12" onClick={() => onNav('chores')}><ListIcon size={18} /> {vocab.chores}</button>
          </div>
        </>
      )}
      <Below onOpenHeart={onOpenHeart} />
    </div>
  );
}

function Below({ onOpenHeart }: { onOpenHeart: (h: Heart) => void }) {
  const { togetherDays, day, logTogether, nameOf, hearts, streak, level, members, rewardFor, weeklyCount, colorOf } = useStore();
  const [busy, setBusy] = useState(false);
  const today = togetherDays.find((t) => t.day === day);
  const feed = useMemo(() => hearts.filter((h) => h.kind !== 'felt').slice(0, 6), [hearts]);
  return (
    <>
      <div className="card">
        <p className="label mb-2">Together today</p>
        {today ? <p className="text-[15px]">✓ {today.note || `Logged by ${nameOf(today.created_by)}`}</p> : (
          <button disabled={busy} onClick={async () => { setBusy(true); try { await logTogether(''); } finally { setBusy(false); } }} className="btn btn-orange w-full">We did something together today</button>
        )}
        <p className="mt-2 text-xs text-sub">{streak.freezeUsedThisWeek ? 'Freeze used this week' : 'Freeze available this week'} · Level {level.level} · {level.xp}/{level.next} XP</p>
      </div>
      <div className="card space-y-3">
        <p className="label">This week</p>
        {members.map((m) => { const r = rewardFor(m.id, m.name); const n = weeklyCount(m.id); return (
          <div key={m.id}><div className="mb-1 flex justify-between text-sm"><span><b>{m.name}</b> · {r.title}</span><span>{Math.min(n, r.target)}/{r.target}</span></div><Bar value={n / r.target} color={colorOf(m.id)} height={8} /></div>
        ); })}
      </div>
      <div className="card">
        <p className="label mb-1">Recent</p>
        {!feed.length && <p className="py-3 text-sm text-sub">Nothing yet. Log a heart.</p>}
        {feed.map((h) => (
          <button key={h.id} onClick={() => onOpenHeart(h)} className="flex w-full items-center gap-3 border-b border-line py-2.5 text-left last:border-0">
            <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-bold">{h.kind === 'appreciation' ? `${nameOf(h.logged_by)} appreciated ${nameOf(h.doer_id)}` : `${nameOf(h.doer_id)} · ${h.label}`}</span><span className="text-[11px] text-sub">{timeAgo(h.created_at)}</span></span>
            <span className="display text-lg text-pink">+{h.points}</span>
          </button>
        ))}
      </div>
    </>
  );
}
