// Italian Riviera · La Dolce Vita, built 1:1 from the reference screens (Home + Our Journey).
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { useStore } from '../../state/store';
import type { Heart } from '../../lib/api';
import { timeAgo } from '../../lib/time';
import { METER_MAX } from '../../config';
import { At, Plate, usePx } from './Plate';
import { GearIcon, HeartIcon, HomeIcon, ListIcon, MealIcon } from '../../components/Icons';

const D = 'themes/italian-riviera/plates/';
const NAVY = '#1d3550';
const RED = '#a8261e';
const SERIF = "'Libre Baskerville', 'Lora', serif";
const ITAL = "'Playfair Display', serif";
// Coastal stops traced from the reference map (journey-plate px), 0 → 400 warmth.
const STOPS: { name: string; at: number; p: [number, number] }[] = [
  { name: 'Sorrento', at: 0, p: [26, 378] }, { name: 'Ravello', at: 100, p: [54, 322] }, { name: 'Praiano', at: 200, p: [129, 260] },
  { name: 'Positano', at: 300, p: [157, 192] }, { name: 'Amalfi', at: 400, p: [209, 122] },
];

function T({ size, children, style }: { size: number; children: ReactNode; style?: CSSProperties }) {
  const px = usePx();
  return <div style={{ fontSize: px(size), lineHeight: 1.05, color: NAVY, whiteSpace: 'nowrap', ...style }}>{children}</div>;
}

export function RivieraHomePlates({ onNav, onOpenHeart }: { onNav: (r: string) => void; onOpenHeart: (h: Heart) => void }) {
  const s = useStore();
  const w = Math.max(0, Math.min(METER_MAX, s.warmth));
  const i = Math.min(STOPS.length - 2, Math.floor(w / 100));
  const t = (w - STOPS[i].at) / 100;
  const pin: [number, number] = [STOPS[i].p[0] + t * (STOPS[i + 1].p[0] - STOPS[i].p[0]), STOPS[i].p[1] + t * (STOPS[i + 1].p[1] - STOPS[i].p[1])];
  const current = [...STOPS].reverse().find((st) => w >= st.at)!;
  const next = STOPS.find((st) => st.at > w);
  return (
    <div className="-mx-4 -mt-3">
      <Plate src={D + 'poster.webp'} w={288} h={577}>
        <At as="button" label="Settings" x={250} y={30} w={30} h={30} onClick={() => onNav('settings')} className="flex items-center justify-center rounded-full bg-black/30 text-[#fbf1d8]"><GearIcon size={18} /></At>
        <At x={76} y={508} w={136} h={32} className="flex items-center justify-center">
          <T size={25} style={{ fontFamily: SERIF, fontWeight: 700 }}>{s.warmth} / {METER_MAX}</T>
        </At>
        <At as="button" x={76} y={542} w={140} h={20} onClick={() => onNav('weekly')} className="flex items-center justify-center">
          <T size={11.5} style={{ fontFamily: "'Lato', sans-serif", fontWeight: 600 }}>{next ? `Next Stop: ${next.name} →` : 'You made it to Amalfi →'}</T>
        </At>
      </Plate>

      <Plate src={D + 'journey.webp'} w={288} h={545}>
        <At x={0} y={0} w={288} h={545} className="pointer-events-none">
          <svg viewBox="0 0 288 545" className="h-full w-full">
            <g style={{ transform: `translate(${pin[0]}px, ${pin[1]}px)`, transition: 'transform 1.2s cubic-bezier(.2,.9,.3,1.1)' }}>
              <circle r="9" fill="#fff8ea" />
              <circle r="6.5" fill={RED} stroke="#5a120e" strokeWidth="1" />
              <circle r="2" cx="-1.5" cy="-1.5" fill="#ffb0a8" />
            </g>
          </svg>
        </At>
        <At x={86} y={453} w={126} h={34} className="flex items-center justify-center">
          <T size={current.name.length > 7 ? 27 : 30} style={{ fontFamily: ITAL, fontStyle: 'italic', fontWeight: 700, color: RED }}>{current.name}</T>
        </At>
        <At x={110} y={488} w={82} h={21} className="flex items-center justify-center">
          <T size={16} style={{ fontFamily: SERIF, fontWeight: 700 }}>{s.warmth} / {METER_MAX}</T>
        </At>
        <At x={56} y={512} w={186} h={14}>
          <div className="h-full w-full overflow-hidden rounded-full" style={{ background: '#5a5a52', boxShadow: 'inset 0 1px 2px rgba(0,0,0,.5)' }}>
            <div className="h-full rounded-full" style={{ width: `${(w / METER_MAX) * 100}%`, background: 'linear-gradient(180deg,#f6d04a,#e0a820)', transition: 'width 1s ease' }} />
          </div>
        </At>
      </Plate>

      <Below onOpenHeart={onOpenHeart} />
    </div>
  );
}

function Below({ onOpenHeart }: { onOpenHeart: (h: Heart) => void }) {
  const { togetherDays, day, logTogether, nameOf, hearts, streak, level } = useStore();
  const [busy, setBusy] = useState(false);
  const today = togetherDays.find((t) => t.day === day);
  const feed = useMemo(() => hearts.filter((h) => h.kind !== 'felt').slice(0, 6), [hearts]);
  const card: CSSProperties = { background: '#f7edd3', borderRadius: 8, boxShadow: '0 8px 18px -10px rgba(0,0,0,.8)', outline: '1px solid #b8322a55', outlineOffset: -6, color: NAVY };
  return (
    <div className="space-y-4 px-4 pt-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="surface p-3 text-center" style={card}><p className="text-[11px] uppercase tracking-[0.2em] opacity-70">Streak</p><p className="text-[28px] italic" style={{ fontFamily: ITAL, fontWeight: 700 }}>{streak.streak} giorni</p></div>
        <div className="surface p-3 text-center" style={card}><p className="text-[11px] uppercase tracking-[0.2em] opacity-70">Lifetime XP</p><p className="text-[28px] italic" style={{ fontFamily: ITAL, fontWeight: 700 }}>{level.xp.toLocaleString()}</p></div>
      </div>
      <div className="surface p-4" style={card}>
        <p className="text-[24px] italic" style={{ fontFamily: ITAL, fontWeight: 700, color: RED }}>Insieme oggi</p>
        {today ? <p className="mt-1 text-[15px]">✓ Together today · {today.note || `logged by ${nameOf(today.created_by)}`}</p> : (
          <button disabled={busy} onClick={async () => { setBusy(true); try { await logTogether(''); } finally { setBusy(false); } }}
            className="mt-2 w-full rounded-full py-3 text-[15px] font-bold text-[#fff5e4]" style={{ background: RED }}>We did something together today</button>
        )}
        <p className="mt-2 text-xs opacity-70">{streak.freezeUsedThisWeek ? 'Freeze used this week' : 'Freeze available this week'}</p>
      </div>
      <div className="surface p-4" style={card}>
        <p className="text-[24px] italic" style={{ fontFamily: ITAL, fontWeight: 700, color: RED }}>Our Story</p>
        {!feed.length && <p className="py-3 text-sm">Nothing yet. Log a heart.</p>}
        {feed.map((h) => (
          <button key={h.id} onClick={() => onOpenHeart(h)} className="flex w-full items-center gap-3 border-b border-[#1d355022] py-2.5 text-left last:border-0">
            <HeartIcon size={18} className="shrink-0 text-[#a8261e]" />
            <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-bold">{h.kind === 'appreciation' ? `${nameOf(h.logged_by)} appreciated ${nameOf(h.doer_id)}` : `${nameOf(h.doer_id)} · ${h.label}`}</span><span className="text-[11px] opacity-70">{timeAgo(h.created_at)}</span></span>
            <span className="text-lg font-bold" style={{ fontFamily: SERIF, color: RED }}>+{h.points}</span>
          </button>
        ))}
      </div>
      <div className="h-24" />
    </div>
  );
}

export function RivieraNav({ active, onHome, onChores, onMeals, onRewards, onMore }: {
  active: string; onHome: () => void; onChores: () => void; onMeals: () => void; onRewards: () => void; onMore: () => void;
}) {
  const items = [
    { k: 'home', label: 'Home', x: 37, I: HomeIcon, act: onHome },
    { k: 'chores', label: 'Chores', x: 92, I: ListIcon, act: onChores },
    { k: 'meals', label: 'Meals', x: 146, I: MealIcon, act: onMeals },
    { k: 'weekly', label: 'Rewards', x: 201, I: Stamp, act: onRewards },
    { k: 'more', label: 'Log Heart', x: 255, I: (p: { size: number }) => <HeartIcon {...p} filled={false} />, act: onMore },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[480px]">
      <Plate src={D + 'nav.webp'} w={288} h={45}>
        {items.map((it) => (
          <At key={it.k} as="button" label={it.label} x={it.x - 27} y={1} w={54} h={38} onClick={it.act} className="flex flex-col items-center justify-center">
            <NavItem on={it.k === active} label={it.label}><it.I size={22} /></NavItem>
          </At>
        ))}
      </Plate>
    </nav>
  );
}
function NavItem({ on, label, children }: { on: boolean; label: string; children: ReactNode }) {
  const px = usePx();
  return (
    <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: on ? '#f2c84a' : '#e9dcc0' }}>
      {children}
      <span style={{ fontFamily: "'Lato', sans-serif", fontWeight: 700, fontSize: px(9.5), marginTop: px(1), whiteSpace: 'nowrap' }}>{label}</span>
    </span>
  );
}
const Stamp = ({ size = 22 }: { size?: number }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="4" y="4" width="16" height="16" rx="1.5" strokeDasharray="2 1.6" /><circle cx="12" cy="12" r="3.5" /></svg>;
