// Space Age · Mission Together, built 1:1 from the reference screen.
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { useStore } from '../../state/store';
import type { Heart } from '../../lib/api';
import { timeAgo } from '../../lib/time';
import { METER_MAX } from '../../config';
import { At, Plate, usePx } from './Plate';
import { GearIcon, HeartIcon, HomeIcon } from '../../components/Icons';

const D = 'themes/space-age/plates/';
const CREAM = '#f6e6c8';
const DARK = '#231309';
const COND = "'Oswald', 'Bebas Neue', sans-serif";
// Gauge geometry measured from the reference (plate px).
const GC = { x: 276, y: 756 }, SPAN = 57;

function T({ size, children, style }: { size: number; children: ReactNode; style?: CSSProperties }) {
  const px = usePx();
  return <div style={{ fontSize: px(size), lineHeight: 1.0, color: CREAM, whiteSpace: 'nowrap', ...style }}>{children}</div>;
}

export function SpaceHomePlates({ onNav, onOpenHeart }: { onNav: (r: string) => void; onOpenHeart: (h: Heart) => void }) {
  const s = useStore();
  const f = Math.max(0, Math.min(1, s.warmth / METER_MAX));
  const ang = -SPAN + 2 * SPAN * f;
  const digits = String(Math.min(999, s.streak.streak)).padStart(3, '0').split('');
  const segs = 6, lit = Math.round(s.level.progress * segs);
  return (
    <div className="-mx-4 -mt-3">
      <Plate src={D + 'top.webp'} w={572} h={778}>
        <At as="button" label="Settings" x={510} y={52} w={48} h={48} onClick={() => onNav('settings')} className="flex items-center justify-center rounded-full bg-black/40 text-[#f6e6c8]"><GearIcon size={20} /></At>
        <At x={0} y={0} w={572} h={778} className="pointer-events-none">
          <svg viewBox="0 0 572 778" className="h-full w-full">
            <defs><linearGradient id="sandl" x1="0" x2="1"><stop offset="0" stopColor="#8a8f96" /><stop offset=".5" stopColor="#f4efe4" /><stop offset="1" stopColor="#9aa0a6" /></linearGradient></defs>
            <g transform={`rotate(${ang} ${GC.x} ${GC.y})`} style={{ transition: 'transform 1.4s cubic-bezier(.2,.9,.3,1.15)' }}>
              <path d={`M${GC.x - 7} ${GC.y - 128} L ${GC.x} ${GC.y - 224} L ${GC.x + 7} ${GC.y - 128} Z`} fill="url(#sandl)" stroke="#3a2a20" strokeWidth="1.5" />
            </g>
          </svg>
        </At>
        <At x={190} y={648} w={190} h={50} className="flex items-center justify-center">
          <T size={44} style={{ fontFamily: COND, fontWeight: 600 }}>{s.warmth}<span style={{ fontSize: '0.72em', fontWeight: 500 }}> / {METER_MAX}</span></T>
        </At>
        <At x={170} y={713} w={225} h={33} className="flex items-center justify-center">
          <T size={s.meter.name.length > 14 ? 22 : 27} style={{ fontFamily: COND, fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#ffe7c8', textShadow: '0 0 6px #ff9a3a' }}>{s.meter.name}</T>
        </At>
      </Plate>

      <Plate src={D + 'stats.webp'} w={572} h={202}>
        {digits.map((d, i) => (
          <At key={i} x={46 + i * 35} y={88} w={34} h={44} className="flex items-center justify-center">
            <T size={36} style={{ fontFamily: COND, fontWeight: 600 }}>{d}</T>
          </At>
        ))}
        <At x={220} y={74} w={130} h={38} className="flex items-center justify-center">
          <T size={30} style={{ fontFamily: COND, fontWeight: 600 }}>{s.level.xp.toLocaleString()} <span style={{ fontSize: '0.6em' }}>XP</span></T>
        </At>
        <At x={210} y={124} w={155} h={20} className="flex gap-[0.6cqw]">
          {Array.from({ length: segs }, (_, i) => (
            <span key={i} className="h-full flex-1 rounded-sm" style={{ background: i < lit ? 'linear-gradient(#ffc060,#f07a1a)' : '#4a3020', boxShadow: i < lit ? '0 0 6px #ff9a3a' : undefined }} />
          ))}
        </At>
        <At as="button" x={418} y={112} w={100} h={64} onClick={() => onNav('weekly')} className="flex flex-col items-center justify-center">
          {s.meter.name.split(' ').map((w, i) => <T key={i} size={22} style={{ fontFamily: COND, fontWeight: 700, color: DARK, textTransform: 'uppercase' }}>{w}</T>)}
        </At>
        <At as="button" label="Streak" x={30} y={18} w={150} h={170} onClick={() => onNav('weekly')} />
        <At as="button" label="XP" x={195} y={18} w={185} h={170} onClick={() => onNav('weekly')} />
      </Plate>

      <Plate src={D + 'tiles.webp'} w={572} h={148}>
        {[['Chores', 'chores', 10], ['Groceries', 'groceries', 150], ['Meals', 'groceries/meals', 290], ['Plans', 'weekly', 430]].map(([l, go, x]) => (
          <At key={String(go) + l} as="button" label={String(l)} x={Number(x)} y={4} w={132} h={134} className="rounded-2xl transition active:scale-95 active:brightness-125" onClick={() => onNav(String(go))} />
        ))}
      </Plate>

      <Below onOpenHeart={onOpenHeart} />
    </div>
  );
}

function Below({ onOpenHeart }: { onOpenHeart: (h: Heart) => void }) {
  const { togetherDays, day, logTogether, nameOf, hearts, streak } = useStore();
  const [busy, setBusy] = useState(false);
  const today = togetherDays.find((t) => t.day === day);
  const feed = useMemo(() => hearts.filter((h) => h.kind !== 'felt').slice(0, 6), [hearts]);
  const panel: CSSProperties = { background: 'linear-gradient(#f1e2c2,#e6d1a8)', borderRadius: 18, border: '3px solid #b9bec4', boxShadow: 'inset 0 2px 6px rgba(0,0,0,.25), 0 8px 18px -10px rgba(0,0,0,.8)', color: DARK };
  return (
    <div className="space-y-4 px-4 pt-4">
      <div className="surface p-4" style={panel}>
        <p className="text-[20px] uppercase tracking-wide" style={{ fontFamily: COND, fontWeight: 600 }}>Mission check-in</p>
        {today ? <p className="mt-1 text-[15px]">✓ Together today · {today.note || `logged by ${nameOf(today.created_by)}`}</p> : (
          <button disabled={busy} onClick={async () => { setBusy(true); try { await logTogether(''); } finally { setBusy(false); } }}
            className="mt-2 w-full rounded-xl py-3 text-[15px] font-bold text-[#ffe7c8]" style={{ background: 'radial-gradient(circle at 50% 40%, #c4581e, #6a2a10)', boxShadow: 'inset 0 0 12px rgba(255,170,80,.6)' }}>We did something together today</button>
        )}
        <p className="mt-2 text-xs opacity-70">{streak.freezeUsedThisWeek ? 'Freeze used this week' : 'Freeze available this week'}</p>
      </div>
      <div className="surface p-4" style={panel}>
        <p className="text-[20px] uppercase tracking-wide" style={{ fontFamily: COND, fontWeight: 600 }}>Mission log</p>
        {!feed.length && <p className="py-3 text-sm">Nothing yet. Tap Log Heart.</p>}
        {feed.map((h) => (
          <button key={h.id} onClick={() => onOpenHeart(h)} className="flex w-full items-center gap-3 border-b border-[#23130922] py-2.5 text-left last:border-0">
            <HeartIcon size={18} className="shrink-0 text-[#d9541e]" />
            <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-bold">{h.kind === 'appreciation' ? `${nameOf(h.logged_by)} appreciated ${nameOf(h.doer_id)}` : `${nameOf(h.doer_id)} · ${h.label}`}</span><span className="text-[11px] opacity-70">{timeAgo(h.created_at)}</span></span>
            <span className="text-lg font-bold" style={{ fontFamily: COND, color: '#d9541e' }}>+{h.points}</span>
          </button>
        ))}
      </div>
      <div className="h-24" />
    </div>
  );
}

export function SpaceNav({ active, onHome, onMissions, onLog, onRewards, onSettings }: {
  active: string; onHome: () => void; onMissions: () => void; onLog: () => void; onRewards: () => void; onSettings: () => void;
}) {
  const items = [
    { k: 'home', label: 'Home', x: 73, I: HomeIcon, act: onHome },
    { k: 'weekly', label: 'Missions', x: 180, I: Rocket, act: onMissions },
    { k: 'rewards', label: 'Rewards', x: 287, I: Ticket, act: onRewards },
    { k: 'log', label: 'Log Heart', x: 395, I: Pulse, act: onLog },
    { k: 'settings', label: 'Settings', x: 502, I: (p: { size: number }) => <GearIcon {...p} />, act: onSettings },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[480px]">
      <Plate src={D + 'nav.webp'} w={572} h={138}>
        {items.map((it) => (
          <At key={it.k} as="button" label={it.label} x={it.x - 50} y={18} w={100} h={80} onClick={it.act} className="flex">
            <NavItem on={it.k === active} label={it.label}><it.I size={30} /></NavItem>
          </At>
        ))}
      </Plate>
    </nav>
  );
}
function NavItem({ on, label, children }: { on: boolean; label: string; children: ReactNode }) {
  const px = usePx();
  return (
    <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', borderRadius: px(14), color: '#f3e2c8',
      background: on ? 'radial-gradient(circle at 50% 40%, #d9541e, #8a2e0e)' : undefined, boxShadow: on ? 'inset 0 0 12px rgba(255,170,80,.6)' : undefined }}>
      {children}
      <span style={{ fontFamily: COND, fontWeight: 500, fontSize: px(17), letterSpacing: '0.04em', textTransform: 'uppercase', marginTop: px(5), whiteSpace: 'nowrap' }}>{label}</span>
    </span>
  );
}
const Rocket = ({ size = 30 }: { size?: number }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"><path d="M14 4c3-1.5 6-1 6-1s.5 3-1 6l-6 6-5-5zM9 10l-4 1-2 3 4 1M14 15l-1 4-3 2-1-4M15.5 8.5a1 1 0 1 0 0-.01M5 19l2-2" /></svg>;
const Ticket = ({ size = 30 }: { size?: number }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"><path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z" /><path d="M12 9.5l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3z" fill="currentColor" /></svg>;
const Pulse = ({ size = 30 }: { size?: number }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12h4l2-5 3 10 3-12 2 7h6" /></svg>;
