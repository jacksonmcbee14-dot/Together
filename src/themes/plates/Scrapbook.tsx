// The Scrapbook · Sunset Memories, built 1:1 from the reference screens.
// Plates: public/themes/scrapbook/plates (from tools/specs/scrapbook.json). Coordinates = reference px.
import { useMemo, useState } from 'react';
import { useStore } from '../../state/store';
import type { Heart } from '../../lib/api';
import { timeAgo } from '../../lib/time';
import { METER_MAX } from '../../config';
import { At, HatchBar, Plate, usePx } from './Plate';
import { HomeIcon, HeartIcon, CalendarIcon, GearIcon } from '../../components/Icons';

const D = 'themes/scrapbook/plates/';
const INK = '#3b2116';
const RED = '#8e2a22';
const TYPE = "'Special Elite', 'Courier Prime', monospace";
const HAND = "'Caveat', cursive";

function T({ size, children, style, className = '' }: { size: number; children: React.ReactNode; style?: React.CSSProperties; className?: string }) {
  const px = usePx();
  return <div className={className} style={{ fontSize: px(size), lineHeight: 1.15, color: INK, fontFamily: TYPE, ...style }}>{children}</div>;
}

export function ScrapbookHomePlates({ onNav, onOpenHeart }: { onNav: (r: string) => void; onOpenHeart: (h: Heart) => void }) {
  const s = useStore();
  const feed = useMemo(() => {
    const hs = s.hearts.filter((h) => h.kind !== 'felt').map((h) => ({ t: h.created_at, h }));
    const ts = s.togetherDays.slice(0, 5).map((d) => ({ t: d.created_at, d }));
    return [...hs, ...ts].sort((a, b) => b.t.localeCompare(a.t)).slice(0, 2);
  }, [s.hearts, s.togetherDays]);
  const earned = s.members.filter((m) => s.weeklyCount(m.id) >= s.rewardFor(m.id, m.name).target).length;
  const myReward = s.uid ? s.rewardFor(s.uid, s.me?.name ?? '') : null;
  const myCount = s.uid ? s.weeklyCount(s.uid) : 0;
  const checklist = [
    { label: s.challengeDef.title, done: !!s.challenge?.completed_at, go: 'weekly' },
    ...s.chores.slice(0, 3).map((c) => ({ label: c.name, done: s.checksFor(c.id).length >= c.times_per_week, go: 'chores' })),
  ];
  const doneCount = checklist.filter((c) => c.done).length;

  return (
    <div className="-mx-4 -mt-3">
      <Plate src={D + 'hero.webp'} w={551} h={536} />

      <Plate src={D + 'meter.webp'} w={551} h={183}>
        <At x={400} y={74} w={135}><T size={25} style={{ textAlign: 'center', letterSpacing: '-0.04em', whiteSpace: 'nowrap' }}>{s.warmth} / {METER_MAX}</T></At>
        <At x={112} y={86} w={292} h={36}><HatchBar value={s.warmth / METER_MAX} radius={17} stroke={2.6} /></At>
        <At x={228} y={133} w={174} h={33} className="flex items-center"><T size={s.meter.name.length > 13 ? 19 : 23} style={{ whiteSpace: 'nowrap', letterSpacing: '-0.02em' }}>{s.meter.name}</T></At>
      </Plate>

      <Plate src={D + 'tiles.webp'} w={551} h={142}>
        {[['Chores', 'chores', 25], ['Meals', 'groceries/meals', 155], ['Groceries', 'groceries', 283], ['Rewards', 'weekly', 408]].map(([l, go, x]) => (
          <At key={String(go)} as="button" label={String(l)} x={Number(x)} y={6} w={118} h={114} className="active:scale-95 transition" onClick={() => onNav(String(go))} />
        ))}
        {earned > 0 && (
          <At x={481} y={7} w={36} h={34} className="flex items-center justify-center rounded-full" style={{ background: '#9b2a24' }}>
            <T size={20} style={{ color: '#fff3e0', fontWeight: 700 }}>{earned}</T>
          </At>
        )}
      </Plate>

      <Plate src={D + 'feed.webp'} w={551} h={280}>
        {[0, 1].map((i) => {
          const it = feed[i];
          const y = i === 0 ? 60 : 166;
          const x = i === 0 ? 172 : 182;
          if (!it) return i === 0 ? <At key={i} x={x} y={y + 22} w={270}><T size={20} style={{ fontFamily: HAND }}>Nothing yet. Tap Log a Heart.</T></At> : null;
          if ('h' in it && it.h) {
            const h = it.h;
            const who = h.kind === 'appreciation' ? `${s.nameOf(h.logged_by)} appreciated ${s.nameOf(h.doer_id)}` : `${s.nameOf(h.doer_id)} logged a heart`;
            return (
              <At key={i} as="button" x={x} y={y} w={275} h={86} className="text-left" onClick={() => onOpenHeart(h)}>
                <T size={17.5} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', letterSpacing: '-0.02em' }}>{who}</T>
                <T size={21} style={{ fontFamily: HAND, fontStyle: 'italic', marginTop: '1.2cqw', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h.note ? `“${h.note}”` : `${h.label} · +${h.points}`}</T>
                <T size={15} style={{ marginTop: '1cqw', opacity: 0.85 }}>{timeAgo(h.created_at)}</T>
              </At>
            );
          }
          const d = (it as { d: { note: string | null; created_at: string } }).d;
          return (
            <At key={i} x={x} y={y} w={250} h={86}>
              <T size={17.5} style={{ whiteSpace: 'nowrap', letterSpacing: '-0.02em' }}>Together streak: {s.streak.streak} {s.streak.streak === 1 ? 'day' : 'days'}</T>
              <T size={21} style={{ fontFamily: HAND, fontStyle: 'italic', marginTop: '1.2cqw', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.note || 'You’re showing up for each other!'}</T>
              <T size={15} style={{ marginTop: '1cqw', opacity: 0.85 }}>{timeAgo(d.created_at)}</T>
            </At>
          );
        })}
      </Plate>

      <Plate src={D + 'challenges.webp'} w={552} h={423} className="-mt-px">
        {checklist.map((c, i) => (
          <At key={i} as="button" x={46} y={170 + i * 42.7} w={326} h={38} className="flex items-center text-left" onClick={() => onNav(c.go)}>
            <Check on={c.done} />
            <T size={19} style={{ marginLeft: '2.6cqw', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textDecoration: c.done ? 'line-through' : undefined }}>{c.label}</T>
          </At>
        ))}
        <At x={200} y={346} w={140}><T size={16} style={{ textAlign: 'right' }}>{doneCount} / {checklist.length} Complete</T></At>
        <At x={36} y={368} w={302} h={22}><HatchBar value={checklist.length ? doneCount / checklist.length : 0} radius={11} stroke={2.2} /></At>
      </Plate>

      <Plate src={D + 'reward.webp'} w={552} h={235}>
        <At as="button" label="Weekly reward" x={70} y={60} w={420} h={150} onClick={() => onNav('weekly')} />
        {myReward && (
          <>
            <At x={96} y={108} w={74} h={100}><GiftSketch /></At>
            <At x={190} y={106} w={238}><T size={25} style={{ fontWeight: 700, color: '#7a2416', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{myReward.title}</T></At>
            <At x={192} y={150} w={238}>
              <T size={18}>{Math.min(myCount, myReward.target)} of {myReward.target} hearts</T>
              <T size={18}>{myCount >= myReward.target ? 'Earned. Go claim it!' : `${myReward.target - myCount} more to earn it.`}</T>
            </At>
          </>
        )}
      </Plate>

      <Plate src={D + 'streak.webp'} w={552} h={280}>
        <At x={36} y={104} w={136} h={100} className="flex items-center justify-end">
          <T size={s.streak.streak > 99 ? 66 : 88} style={{ fontFamily: HAND, fontWeight: 700, color: RED, lineHeight: 0.9 }}>{s.streak.streak}</T>
        </At>
      </Plate>
      <TogetherStrip />

      <Plate src={D + 'xp.webp'} w={552} h={242}>
        <At x={300} y={55} w={200}><T size={27} style={{ fontWeight: 700, textAlign: 'right', whiteSpace: 'nowrap' }}>{s.level.xp.toLocaleString()} XP</T></At>
        <At x={64} y={93} w={436} h={37}><HatchBar value={s.level.progress} radius={18} stroke={3} /></At>
        <At x={240} y={136} w={260}><T size={15} style={{ textAlign: 'right', opacity: 0.85 }}>Chapter {s.level.level} · {s.level.next - s.level.xp} XP to the next</T></At>
      </Plate>
      {s.myHeartsHalved && <p className="mx-4 mt-2 rounded bg-[#efe2c6] px-3 py-2 text-sm" style={{ color: INK, fontFamily: TYPE }}>Your hearts count half until {s.partnerName} logs one.</p>}
    </div>
  );
}

function Check({ on }: { on: boolean }) {
  const px = usePx();
  return (
    <svg viewBox="0 0 30 30" style={{ width: px(28), height: px(28), flexShrink: 0 }}>
      <rect x="3" y="5" width="22" height="22" rx="2" fill="none" stroke={INK} strokeWidth="2.2" />
      {on && <path d="M7 15 L 13 22 L 28 2" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

function GiftSketch() {
  return (
    <svg viewBox="0 0 70 90" className="h-full w-full" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 40 h52 v42 h-52 z M5 28 h60 v12 h-60 z M35 28 v54" />
      <path d="M35 28 c -8 -14 -24 -14 -20 -4 c 3 6 14 5 20 4 z M35 28 c 8 -14 24 -14 20 -4 c -3 6 -14 5 -20 4 z" />
      <path d="M14 50 l6 6 M14 60 l6 6 M14 70 l6 6 M50 50 l6 6 M50 60 l6 6 M50 70 l6 6" strokeWidth="1.4" opacity=".7" />
    </svg>
  );
}

function TogetherStrip() {
  const { togetherDays, day, logTogether, nameOf, streak } = useStore();
  const [busy, setBusy] = useState(false);
  const freeze = streak.freezeUsedThisWeek ? 'freeze used' : 'freeze ready';
  const today = togetherDays.find((t) => t.day === day);
  const torn = 'polygon(0 12%, 4% 0, 12% 10%, 22% 2%, 34% 12%, 46% 0, 58% 10%, 70% 2%, 82% 12%, 92% 0, 100% 10%, 99% 90%, 90% 100%, 78% 88%, 66% 100%, 54% 90%, 42% 100%, 30% 88%, 18% 100%, 6% 90%, 0 100%)';
  return (
    <div className="relative z-10 -my-2 px-5" style={{ transform: 'rotate(-1deg)' }}>
      {today ? (
        <div className="flex items-center gap-3 px-4 py-3" style={{ background: '#efe2c6', clipPath: torn, fontFamily: TYPE, color: INK }}>
          <CheckDone /> <span className="min-w-0 flex-1 leading-tight"><span className="block truncate text-[15px]">Together today · {today.note || `logged by ${nameOf(today.created_by)}`}</span><span className="text-[11px] opacity-75">❄ {freeze} this week</span></span>
        </div>
      ) : (
        <button disabled={busy} onClick={async () => { setBusy(true); try { await logTogether(''); } finally { setBusy(false); } }}
          className="flex w-full items-center justify-center gap-2 px-4 py-3.5 text-[15px] active:scale-[0.98]"
          style={{ background: '#e8d49a', clipPath: torn, fontFamily: TYPE, color: INK }}>
          <span className="flex flex-col items-center leading-tight">+ We did something together today<span className="text-[11px] opacity-75">❄ {freeze} this week</span></span>
        </button>
      )}
      {today && (
        <span className="hidden" />
      )}
    </div>
  );
}
const CheckDone = () => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke={RED} strokeWidth="3" strokeLinecap="round"><path d="M4 13l5 5L20 5" /></svg>;

// ───────────── Bottom navigation (reference: torn-paper strip) ─────────────
export function ScrapbookNav({ active, onHome, onLog, onWeekly, onChores, onSettings }: {
  active: 'home' | 'weekly' | 'chores' | 'settings' | 'other'; onHome: () => void; onLog: () => void; onWeekly: () => void; onChores: () => void; onSettings: () => void;
}) {
  const items = [
    { k: 'home', label: 'Home', x: 65, Icon: ({ on }: { on: boolean }) => <HomeIcon size={30} className={on ? '' : ''} />, act: onHome },
    { k: 'log', label: 'Log a Heart', x: 162, Icon: () => <HeartIcon size={30} filled={false} />, act: onLog },
    { k: 'weekly', label: 'Challenges', x: 283, Icon: () => <CalendarIcon size={30} />, act: onWeekly },
    { k: 'chores', label: 'Progress', x: 393, Icon: () => <Bars />, act: onChores },
    { k: 'settings', label: 'Settings', x: 492, Icon: () => <GearIcon size={30} />, act: onSettings },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[480px]">
      <Plate src={D + 'nav.webp'} w={551} h={128}>
        {items.map((it) => {
          const on = it.k === active;
          return (
            <At key={it.k} as="button" label={it.label} x={it.x - 55} y={12} w={110} h={82} onClick={it.act} className="flex flex-col items-center justify-start">
              <NavIcon on={on}><span className={on ? '[&_path]:fill-current' : ''}><it.Icon on={on} /></span></NavIcon>
              <NavLabel on={on}>{it.label}</NavLabel>
            </At>
          );
        })}
      </Plate>
    </nav>
  );
}
function NavIcon({ on, children }: { on: boolean; children: React.ReactNode }) {
  const px = usePx();
  return <span style={{ color: on ? '#8e2a22' : INK, height: px(46), display: 'flex', alignItems: 'center', filter: on ? 'drop-shadow(0 1px 0 rgba(0,0,0,.15))' : undefined }}>{children}</span>;
}
function NavLabel({ on, children }: { on: boolean; children: React.ReactNode }) {
  const px = usePx();
  return (
    <span style={{ fontFamily: TYPE, fontSize: px(15.5), color: INK, marginTop: px(3), letterSpacing: '-0.03em', padding: `${px(1)} ${px(8)}`, background: on ? 'rgba(226,170,80,.75)' : undefined, whiteSpace: 'nowrap', transform: on ? 'rotate(-1.5deg)' : undefined }}>
      {children}
    </span>
  );
}
const Bars = () => <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M5 20v-4M10 20v-8M15 20v-12M20 20v-16" /></svg>;
