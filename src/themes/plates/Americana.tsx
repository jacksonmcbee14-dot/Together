// Vintage Americana · Route 66, built 1:1 from the reference screen.
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { useStore } from '../../state/store';
import type { Heart } from '../../lib/api';
import { timeAgo } from '../../lib/time';
import { METER_MAX } from '../../config';
import { At, Plate, usePx } from './Plate';
import { CartIcon, GearIcon, HeartIcon, HomeIcon, MealIcon, TrophyIcon } from '../../components/Icons';

const D = 'themes/americana/plates/';
const INK = '#2a1410';
const RED = '#b3141c';
const SCRIPT = "'Kaushan Script', cursive";
const SLAB = "'Roboto Slab', 'Alfa Slab One', serif";
const COND = "'Oswald', 'Barlow Condensed', sans-serif";

function T({ size, children, style }: { size: number; children: ReactNode; style?: CSSProperties }) {
  const px = usePx();
  return <div style={{ fontSize: px(size), lineHeight: 1.1, color: INK, ...style }}>{children}</div>;
}

export function AmericanaHomePlates({ onNav, onOpenHeart }: { onNav: (r: string) => void; onOpenHeart: (h: Heart) => void }) {
  const s = useStore();
  const f = Math.max(0, Math.min(1, s.warmth / METER_MAX));
  const rows = [
    { label: s.challengeDef.title, done: !!s.challenge?.completed_at, go: 'weekly' },
    ...s.chores.slice(0, 3).map((c) => ({ label: c.name, done: s.checksFor(c.id).length >= c.times_per_week, go: 'chores' })),
  ];
  return (
    <div className="-mx-4 -mt-3">
      <Plate src={D + 'hero.webp'} w={557} h={806}>
        <At as="button" label="Settings" x={490} y={52} w={52} h={52} onClick={() => onNav('settings')} className="flex items-center justify-center rounded-full bg-black/35 text-white backdrop-blur">
          <GearIcon size={20} />
        </At>
        {/* needle */}
        <At x={0} y={0} w={557} h={806} className="pointer-events-none">
          <svg viewBox="0 0 557 806" className="h-full w-full">
            <defs><filter id="usglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
            <g transform={`rotate(${180 * f} 280 700)`} style={{ transition: 'transform 1.4s cubic-bezier(.2,.9,.3,1.15)' }} filter="url(#usglow)">
              <path d="M296 695 L 146 700 L 296 705 Z" fill="#ff2a2a" />
              <path d="M296 698 L 152 700 L 296 702 Z" fill="#ffb0a0" opacity=".7" />
            </g>
          </svg>
        </At>
        <At x={212} y={708} w={133} h={34} className="flex items-center justify-center">
          <T size={31} style={{ fontFamily: COND, fontWeight: 600, color: '#f6e8cc', letterSpacing: '0.01em' }}>{s.warmth}/{METER_MAX}</T>
        </At>
        <At x={170} y={760} w={220} h={42} className="flex items-center justify-center">
          <T size={s.meter.name.length > 14 ? 24 : 29} style={{ fontFamily: COND, fontWeight: 500, color: '#ffe3dc', textTransform: 'uppercase', whiteSpace: 'nowrap', letterSpacing: '0.02em', textShadow: '0 0 4px #ff3a3a, 0 0 10px #ff2020, 0 0 18px #ff2020' }}>{s.meter.name}</T>
        </At>
      </Plate>

      <Plate src={D + 'stats.webp'} w={557} h={149}>
        {[
          { x: 14, w: 166, go: 'weekly', v: <T size={25} style={{ fontFamily: SLAB, fontWeight: 700 }}>{s.level.xp.toLocaleString()}</T> },
          { x: 195, w: 170, go: 'home', v: <T size={25} style={{ fontFamily: SLAB, fontWeight: 700, whiteSpace: 'nowrap' }}>{s.streak.streak} <span style={{ fontFamily: SCRIPT, fontWeight: 400, color: RED }}>Days</span></T> },
          { x: 375, w: 170, go: 'weekly', v: <T size={s.meter.name.length > 13 ? 19 : 23} style={{ fontFamily: SCRIPT, color: RED, whiteSpace: 'nowrap' }}>{s.meter.name}</T> },
        ].map((t, i) => (
          <At key={i} as="button" x={t.x} y={74} w={t.w} h={40} onClick={() => onNav(t.go)} className="flex items-center justify-center">{t.v}</At>
        ))}
      </Plate>

      <Plate src={D + 'week.webp'} w={557} h={195}>
        {rows.map((r, i) => (
          <At key={i} as="button" x={50} y={50 + i * 29.7} w={300} h={28} onClick={() => onNav(r.go)} className="flex items-center text-left">
            <Box on={r.done} />
            <T size={19.5} style={{ fontFamily: SCRIPT, marginLeft: '2.6cqw', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.label}</T>
          </At>
        ))}
      </Plate>

      <Below onOpenHeart={onOpenHeart} />
    </div>
  );
}

function Box({ on }: { on: boolean }) {
  const px = usePx();
  return (
    <svg viewBox="0 0 30 28" style={{ width: px(28), height: px(26), flexShrink: 0 }}>
      <rect x="2" y="4" width="21" height="21" fill="#fbf1dc" stroke={INK} strokeWidth="2" />
      {on && <path d="M6 14 L 12 22 L 28 2" fill="none" stroke={RED} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

/** Below the reference fold: together check-in + road log, in matching diner-ticket style. */
function Below({ onOpenHeart }: { onOpenHeart: (h: Heart) => void }) {
  const { togetherDays, day, logTogether, nameOf, hearts, streak } = useStore();
  const [busy, setBusy] = useState(false);
  const today = togetherDays.find((t) => t.day === day);
  const feed = useMemo(() => hearts.filter((h) => h.kind !== 'felt').slice(0, 6), [hearts]);
  const ticket: CSSProperties = { background: '#f4e6c8', boxShadow: '0 8px 18px -10px rgba(0,0,0,.8)', outline: '2px dashed #b3141c66', outlineOffset: -7, borderRadius: 6 };
  return (
    <div className="space-y-4 px-4 pt-4" style={{ background: 'linear-gradient(#7d1518,#5e0f12)' }}>
      <div className="surface p-4" style={ticket}>
        <p className="text-[26px]" style={{ fontFamily: SCRIPT, color: RED }}>Together today</p>
        {today ? (
          <p className="mt-1 text-[15px]" style={{ color: INK }}>✓ {today.note || `Logged by ${nameOf(today.created_by)}`}</p>
        ) : (
          <button disabled={busy} onClick={async () => { setBusy(true); try { await logTogether(''); } finally { setBusy(false); } }}
            className="mt-2 w-full rounded-full py-3 text-[15px] font-bold text-white" style={{ background: RED, boxShadow: '0 0 14px #ff2a2a88' }}>
            We did something together today
          </button>
        )}
        <p className="mt-2 text-xs" style={{ color: '#7a4a3a' }}>{streak.freezeUsedThisWeek ? 'Freeze used this week' : 'Freeze available this week'}</p>
      </div>
      <div className="surface p-4" style={ticket}>
        <p className="text-[26px]" style={{ fontFamily: SCRIPT, color: RED }}>Road Log</p>
        {!feed.length && <p className="py-3 text-sm" style={{ color: INK }}>Nothing yet. Tap Log a Heart.</p>}
        {feed.map((h) => (
          <button key={h.id} onClick={() => onOpenHeart(h)} className="flex w-full items-center gap-3 border-b border-[#b3141c33] py-2.5 text-left last:border-0" style={{ color: INK }}>
            <HeartIcon size={18} className="shrink-0 text-[#b3141c]" />
            <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-bold">{h.kind === 'appreciation' ? `${nameOf(h.logged_by)} appreciated ${nameOf(h.doer_id)}` : `${nameOf(h.doer_id)} · ${h.label}`}</span><span className="text-[11px] opacity-70">{timeAgo(h.created_at)}</span></span>
            <span className="text-lg font-bold" style={{ fontFamily: SLAB, color: RED }}>+{h.points}</span>
          </button>
        ))}
      </div>
      <div className="h-24" />
    </div>
  );
}

export function AmericanaNav({ active, onHome, onLog, onChores, onMeals, onRewards }: {
  active: string; onHome: () => void; onLog: () => void; onChores: () => void; onMeals: () => void; onRewards: () => void;
}) {
  const items = [
    { k: 'home', label: 'Home', x: 50, I: HomeIcon, act: onHome },
    { k: 'log', label: 'Log a Heart', x: 162, I: (p: { size: number }) => <HeartIcon {...p} filled={false} />, act: onLog },
    { k: 'chores', label: 'Chores', x: 280, I: CheckCircle, act: onChores },
    { k: 'meals', label: 'Meals', x: 393, I: MealIcon, act: onMeals },
    { k: 'weekly', label: 'Rewards', x: 497, I: TrophyIcon, act: onRewards },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[480px]">
      <Plate src={D + 'nav.webp'} w={557} h={124}>
        {items.map((it) => {
          const on = it.k === active;
          return (
            <At key={it.k} as="button" label={it.label} x={it.x - 55} y={24} w={110} h={76} onClick={it.act} className="flex flex-col items-center">
              <NavInner on={on} label={it.label}><it.I size={30} /></NavInner>
            </At>
          );
        })}
      </Plate>
    </nav>
  );
}
function NavInner({ on, label, children }: { on: boolean; label: string; children: ReactNode }) {
  const px = usePx();
  const glow = on ? { color: '#ff6b6b', filter: 'drop-shadow(0 0 4px #ff2a2a) drop-shadow(0 0 10px #ff2a2a)' } : { color: '#fff3ea' };
  return (
    <>
      <span style={{ ...glow, height: px(40), display: 'flex', alignItems: 'center' }}>{children}</span>
      <span style={{ ...glow, fontFamily: "'Barlow', sans-serif", fontSize: px(19), marginTop: px(6), whiteSpace: 'nowrap' }}>{label}</span>
    </>
  );
}
const CheckCircle = ({ size = 30 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9.5" /><path d="M7.5 12.5l3 3 6-7" /></svg>
);
void CartIcon;
