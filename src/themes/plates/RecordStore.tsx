// The Record Store · Golden Grooves, built 1:1 from the reference screen.
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { useStore } from '../../state/store';
import type { Heart } from '../../lib/api';
import { timeAgo } from '../../lib/time';
import { METER_MAX } from '../../config';
import { At, Plate, usePx } from './Plate';
import { HeartIcon, HomeIcon, ListIcon, StarIcon } from '../../components/Icons';

const D = 'themes/record-store/plates/';
const BROWN = '#3a1f10';
const CREAM = '#f8e8c8';
const SANS = "'DM Sans', sans-serif";
const COOPER = "'Fraunces', serif";
const GROOVY = "'Shrikhand', cursive";
const SHORT_TIER = ['Empty', 'Partners', 'Crazy', 'Hot'];

function T({ size, children, style }: { size: number; children: ReactNode; style?: CSSProperties }) {
  const px = usePx();
  return <div style={{ fontSize: px(size), lineHeight: 1.05, color: BROWN, whiteSpace: 'nowrap', ...style }}>{children}</div>;
}

export function RecordHomePlates({ onNav, onOpenHeart }: { onNav: (r: string) => void; onOpenHeart: (h: Heart) => void }) {
  const s = useStore();
  const f = Math.max(0, Math.min(1, s.warmth / METER_MAX));
  // Progress arc around the record: starts lower-left, sweeps clockwise (reference at 340 ≈ 165°).
  const cx = 318, cy = 442, r = 216, start = 238, sweep = 172 * f;
  const pt = (deg: number) => { const a = (deg - 90) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  const [x0, y0] = pt(start), [x1, y1] = pt(start + Math.max(sweep, 0.5));
  const arc = `M ${x0} ${y0} A ${r} ${r} 0 ${sweep > 180 ? 1 : 0} 1 ${x1} ${y1}`;
  const earned = s.members.filter((m) => s.weeklyCount(m.id) >= s.rewardFor(m.id, m.name).target).length;
  const todo = s.chores.filter((c) => s.checksFor(c.id).length < c.times_per_week).length;
  const items = s.groceries.filter((g) => !g.checked).length;

  return (
    <div className="-mx-4 -mt-3">
      <Plate src={D + 'top.webp'} w={671} h={700}>
        <At as="button" label="Our couple" x={20} y={95} w={66} h={66} className="rounded-full" onClick={() => onNav('settings')} />
        <At as="button" label="This week" x={595} y={95} w={66} h={66} className="rounded-full" onClick={() => onNav('weekly')} />
        <At x={0} y={0} w={671} h={700} className="pointer-events-none">
          <svg viewBox="0 0 671 700" className="h-full w-full">
            <defs><linearGradient id="rsarc" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#b8401c" /><stop offset=".55" stopColor="#d9682a" /><stop offset="1" stopColor="#f2a83a" /></linearGradient></defs>
            <path d={arc} stroke="url(#rsarc)" strokeWidth="26" fill="none" strokeLinecap="butt" opacity=".95" style={{ transition: 'd 1.2s ease' }} />
          </svg>
        </At>
        <At x={236} y={390} w={168} h={44} className="flex items-center justify-center">
          <T size={33} style={{ fontFamily: SANS, fontWeight: 700, color: '#5a2a10' }}>{s.warmth} / {METER_MAX}</T>
        </At>
        <At x={262} y={480} w={116} h={56} className="flex items-center justify-center">
          <T size={SHORT_TIER[s.meter.idx].length > 5 ? 28 : 40} style={{ fontFamily: GROOVY, color: CREAM }}>{SHORT_TIER[s.meter.idx]}</T>
        </At>
      </Plate>

      <Plate src={D + 'stats.webp'} w={671} h={100}>
        <At x={146} y={18} w={160}><T size={19} style={{ fontFamily: SANS, fontWeight: 700, textAlign: 'center' }}>Together Streak</T></At>
        <At x={466} y={18} w={142}><T size={19} style={{ fontFamily: SANS, fontWeight: 700, textAlign: 'center' }}>Lifetime XP</T></At>
        <At as="button" x={146} y={40} w={160} h={50} onClick={() => onNav('weekly')} className="flex items-center justify-center">
          <T size={34} style={{ fontFamily: COOPER, fontWeight: 900 }}>{s.streak.streak} {s.streak.streak === 1 ? 'Day' : 'Days'}</T>
        </At>
        <At as="button" x={466} y={40} w={142} h={50} onClick={() => onNav('weekly')} className="flex items-center justify-center">
          <T size={34} style={{ fontFamily: COOPER, fontWeight: 900 }}>{s.level.xp.toLocaleString()}</T>
        </At>
      </Plate>

      <Plate src={D + 'tiles.webp'} w={671} h={455}>
        <At x={53} y={161} w={244} h={26}><XpBar value={s.level.progress} /></At>
        <At x={52} y={188} w={220}><T size={17} style={{ fontFamily: SANS, fontWeight: 600, color: CREAM }}>{s.level.xp.toLocaleString()} / {s.level.next.toLocaleString()}</T></At>
        <At x={372} y={186} w={200}><T size={21} style={{ fontFamily: SANS, fontWeight: 700, color: CREAM }}>{earned} Earned</T></At>
        <At x={52} y={396} w={200}><T size={21} style={{ fontFamily: SANS, fontWeight: 700, color: CREAM }}>{todo} To Do</T></At>
        <At x={366} y={396} w={200}><T size={21} style={{ fontFamily: SANS, fontWeight: 700, color: CREAM }}>{items} {items === 1 ? 'Item' : 'Items'}</T></At>
        <At as="button" label="XP" x={22} y={10} w={306} h={214} onClick={() => onNav('weekly')} className="active:scale-[.98] transition" />
        <At as="button" label="Weekly Rewards" x={346} y={10} w={306} h={214} onClick={() => onNav('weekly')} className="active:scale-[.98] transition" />
        <At as="button" label="Chores" x={22} y={238} w={306} h={204} onClick={() => onNav('chores')} className="active:scale-[.98] transition" />
        <At as="button" label="Groceries" x={346} y={238} w={306} h={204} onClick={() => onNav('groceries')} className="active:scale-[.98] transition" />
      </Plate>

      <Below onOpenHeart={onOpenHeart} />
    </div>
  );
}

function XpBar({ value }: { value: number }) {
  const px = usePx();
  return (
    <div className="h-full w-full" style={{ border: `${px(3)} solid ${CREAM}`, borderRadius: px(14), padding: px(3) }}>
      <div className="h-full" style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, borderRadius: px(10), background: 'linear-gradient(90deg,#d9682a,#f2a83a)', transition: 'width 1s ease' }} />
    </div>
  );
}

function Below({ onOpenHeart }: { onOpenHeart: (h: Heart) => void }) {
  const { togetherDays, day, logTogether, nameOf, hearts, streak } = useStore();
  const [busy, setBusy] = useState(false);
  const today = togetherDays.find((t) => t.day === day);
  const feed = useMemo(() => hearts.filter((h) => h.kind !== 'felt').slice(0, 6), [hearts]);
  const card: CSSProperties = { background: '#f3e4c4', borderRadius: 18, boxShadow: '0 8px 18px -10px rgba(0,0,0,.8)', color: BROWN };
  return (
    <div className="space-y-4 px-4 pt-4">
      <div className="surface p-4" style={card}>
        <p className="text-[24px]" style={{ fontFamily: GROOVY, color: '#c4521d' }}>On Repeat</p>
        {today ? <p className="mt-1 text-[15px]">✓ Together today · {today.note || `logged by ${nameOf(today.created_by)}`}</p> : (
          <button disabled={busy} onClick={async () => { setBusy(true); try { await logTogether(''); } finally { setBusy(false); } }}
            className="mt-2 w-full rounded-full py-3 text-[15px] font-bold text-[#fff3df]" style={{ background: '#c4521d' }}>We did something together today</button>
        )}
        <p className="mt-2 text-xs opacity-70">{streak.freezeUsedThisWeek ? 'Freeze used this week' : 'Freeze available this week'}</p>
      </div>
      <div className="surface p-4" style={card}>
        <p className="text-[24px]" style={{ fontFamily: GROOVY, color: '#c4521d' }}>Now Playing</p>
        {!feed.length && <p className="py-3 text-sm">Nothing yet. Tap Log Heart.</p>}
        {feed.map((h) => (
          <button key={h.id} onClick={() => onOpenHeart(h)} className="flex w-full items-center gap-3 border-b border-[#3a1f1022] py-2.5 text-left last:border-0">
            <HeartIcon size={18} className="shrink-0 text-[#c4521d]" />
            <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-bold">{h.kind === 'appreciation' ? `${nameOf(h.logged_by)} appreciated ${nameOf(h.doer_id)}` : `${nameOf(h.doer_id)} · ${h.label}`}</span><span className="text-[11px] opacity-70">{timeAgo(h.created_at)}</span></span>
            <span className="text-lg" style={{ fontFamily: COOPER, fontWeight: 900, color: '#c4521d' }}>+{h.points}</span>
          </button>
        ))}
      </div>
      <div className="h-24" />
    </div>
  );
}

export function RecordNav({ active, onHome, onLog, onTasks, onRewards, onTogether }: {
  active: string; onHome: () => void; onLog: () => void; onTasks: () => void; onRewards: () => void; onTogether: () => void;
}) {
  const items = [
    { k: 'home', label: 'Home', x: 72, I: HomeIcon, act: onHome },
    { k: 'log', label: 'Log Heart', x: 210, I: (p: { size: number }) => <HeartIcon {...p} filled={false} />, act: onLog },
    { k: 'chores', label: 'Tasks', x: 340, I: ListIcon, act: onTasks },
    { k: 'weekly', label: 'Rewards', x: 468, I: (p: { size: number }) => <StarIcon {...p} />, act: onRewards },
    { k: 'settings', label: 'Together', x: 603, I: People, act: onTogether },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[480px]">
      <Plate src={D + 'nav.webp'} w={671} h={153}>
        {items.map((it) => (
          <At key={it.k} as="button" label={it.label} x={it.x - 62} y={12} w={124} h={100} onClick={it.act} className="flex flex-col items-center">
            <NavItem on={it.k === active} label={it.label}><it.I size={32} /></NavItem>
          </At>
        ))}
      </Plate>
    </nav>
  );
}
function NavItem({ on, label, children }: { on: boolean; label: string; children: ReactNode }) {
  const px = usePx();
  return (
    <>
      <span style={{ width: px(78), height: px(64), borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: on ? '#c4521d' : undefined, color: on ? CREAM : BROWN }}>{children}</span>
      <span style={{ fontFamily: "'Nunito Sans', 'DM Sans', sans-serif", fontSize: px(21), fontWeight: on ? 700 : 500, color: on ? '#c4521d' : BROWN, marginTop: px(2), whiteSpace: 'nowrap' }}>{label}</span>
    </>
  );
}
const People = ({ size = 32 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="9" cy="8" r="3.2" /><circle cx="16.5" cy="9" r="2.6" /><path d="M3.5 19c.6-3.3 2.8-5 5.5-5s4.9 1.7 5.5 5M14 14.3c.8-.4 1.6-.6 2.5-.6 2.3 0 4 1.5 4.5 4.3" /></svg>
);
