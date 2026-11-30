// National Park · Alpine Escape, built 1:1 from the reference screen.
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { useStore } from '../../state/store';
import type { Heart } from '../../lib/api';
import { timeAgo } from '../../lib/time';
import { METER_MAX } from '../../config';
import { At, Plate, usePx } from './Plate';
import { CartIcon, GearIcon, HeartIcon, HomeIcon } from '../../components/Icons';

const D = 'themes/national-park/plates/';
const INK = '#2d2a1a';
const RUST = '#b3471f';
const CREAM = '#f3e8cf';
const CAPS = "'Oswald', sans-serif";
const SERIF = "'Arvo', 'Roboto Slab', serif";
// Trail polyline, traced from the reference map (plate-local px).
const TRAIL: [number, number][] = [[124, 143], [161, 127], [211, 145], [267, 111], [334, 126], [372, 96], [414, 62]];

function T({ size, children, style }: { size: number; children: ReactNode; style?: CSSProperties }) {
  const px = usePx();
  return <div style={{ fontSize: px(size), lineHeight: 1.05, color: INK, whiteSpace: 'nowrap', ...style }}>{children}</div>;
}

function along(f: number): [number, number] {
  const segs = TRAIL.slice(1).map((p, i) => Math.hypot(p[0] - TRAIL[i][0], p[1] - TRAIL[i][1]));
  let d = f * segs.reduce((a, b) => a + b, 0);
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i]) { const t = d / segs[i]; return [TRAIL[i][0] + t * (TRAIL[i + 1][0] - TRAIL[i][0]), TRAIL[i][1] + t * (TRAIL[i + 1][1] - TRAIL[i][1])]; }
    d -= segs[i];
  }
  return TRAIL[TRAIL.length - 1];
}

export function ParkHomePlates({ onNav, onOpenHeart }: { onNav: (r: string) => void; onOpenHeart: (h: Heart) => void }) {
  const s = useStore();
  const f = Math.max(0, Math.min(1, s.warmth / METER_MAX));
  const [px0, py0] = along(f);
  return (
    <div className="-mx-4 -mt-3">
      <Plate src={D + 'hero.webp'} w={530} h={512}>
        <At as="button" label="Settings" x={466} y={54} w={50} h={50} onClick={() => onNav('settings')} className="flex items-center justify-center rounded-full bg-black/30 text-[#f3e8cf] backdrop-blur"><GearIcon size={20} /></At>
      </Plate>

      <Plate src={D + 'trail.webp'} w={530} h={264}>
        <At x={0} y={0} w={530} h={264} className="pointer-events-none">
          <svg viewBox="0 0 530 264" className="h-full w-full">
            <g style={{ transform: `translate(${px0}px, ${py0}px)`, transition: 'transform 1.2s cubic-bezier(.2,.9,.3,1.1)' }}>
              <path d="M0 0 C -9 -12, -13 -20, -13 -27 A 13 13 0 0 1 13 -27 C 13 -20, 9 -12, 0 0 Z" fill="#d9572a" stroke="#7a2a10" strokeWidth="1.5" />
              <circle cx="0" cy="-27" r="5" fill="#f6e6c4" />
            </g>
          </svg>
        </At>
        <At x={392} y={88} w={140}><T size={15} style={{ fontFamily: CAPS, fontWeight: 600, textAlign: 'center' }}>{METER_MAX} WARMTH</T></At>
        <At x={20} y={168} w={110}><T size={15} style={{ fontFamily: CAPS, fontWeight: 600, textAlign: 'center' }}>0 WARMTH</T></At>
        <At x={60} y={175} w={412}>
          <T size={30} style={{ fontFamily: CAPS, fontWeight: 600, textAlign: 'center' }}>{s.warmth} <span style={{ fontSize: '0.72em' }}>/ {METER_MAX}</span></T>
        </At>
        <At x={60} y={215} w={412} h={29}>
          <div className="h-full w-full" style={{ border: '2px solid #3a2a18', borderRadius: 99, background: '#efe2c2', overflow: 'hidden' }}>
            <div className="h-full" style={{ width: `${f * 100}%`, background: 'linear-gradient(180deg,#d9682a,#b3471f)', borderRadius: 99, transition: 'width 1s ease' }} />
          </div>
        </At>
      </Plate>

      <Plate src={D + 'tiles.webp'} w={530} h={164}>
        {[
          { cx: 85, go: 'weekly', v: <><span>{s.streak.streak}</span> <span style={{ fontSize: '0.72em' }}>Days</span></> },
          { cx: 258, go: 'weekly', v: <><span>{s.warmth}</span> <span style={{ fontSize: '0.6em', color: INK }}>/ {METER_MAX}</span></> },
          { cx: 438, go: 'weekly', v: <span style={{ fontSize: s.meter.name.length > 10 ? '0.7em' : '0.86em' }}>{s.meter.name}</span> },
        ].map((t, i) => (
          <At key={i} as="button" x={t.cx - 80} y={104} w={160} h={44} onClick={() => onNav(t.go)} className="flex items-center justify-center">
            <T size={28} style={{ fontFamily: SERIF, fontWeight: 700, color: RUST }}>{t.v}</T>
          </At>
        ))}
      </Plate>

      <Plate src={D + 'adventure.webp'} w={530} h={146}>
        <At as="button" label="This week's adventure" x={14} y={10} w={500} h={128} onClick={() => onNav('weekly')} />
        <At x={110} y={94} w={240}>
          <T size={17} style={{ fontFamily: "'Source Sans 3', sans-serif", color: CREAM, overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {s.challengeDef.title} · {s.challenge?.completed_at ? 'done' : `${s.challenge?.progress ?? 0}/${s.challengeDef.target}`}
          </T>
        </At>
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
  const card: CSSProperties = { background: '#efe2c2', borderRadius: 10, boxShadow: 'inset 0 0 0 2px #3c4a2a44, 0 8px 18px -10px rgba(0,0,0,.8)', color: INK };
  return (
    <div className="space-y-4 px-4 pt-4">
      <div className="surface p-4" style={card}>
        <p className="text-[20px] uppercase" style={{ fontFamily: CAPS, fontWeight: 600 }}>Campfire check-in</p>
        {today ? <p className="mt-1 text-[15px]">✓ Together today · {today.note || `logged by ${nameOf(today.created_by)}`}</p> : (
          <button disabled={busy} onClick={async () => { setBusy(true); try { await logTogether(''); } finally { setBusy(false); } }}
            className="mt-2 w-full rounded-md py-3 text-[15px] font-bold text-[#fff4e2]" style={{ background: RUST }}>We did something together today</button>
        )}
        <p className="mt-2 text-xs opacity-70">{streak.freezeUsedThisWeek ? 'Freeze used this week' : 'Freeze available this week'}</p>
      </div>
      <div className="surface p-4" style={card}>
        <p className="text-[20px] uppercase" style={{ fontFamily: CAPS, fontWeight: 600 }}>Adventure log</p>
        {!feed.length && <p className="py-3 text-sm">Nothing yet. Tap Heart.</p>}
        {feed.map((h) => (
          <button key={h.id} onClick={() => onOpenHeart(h)} className="flex w-full items-center gap-3 border-b border-[#2d2a1a22] py-2.5 text-left last:border-0">
            <HeartIcon size={18} className="shrink-0 text-[#b3471f]" />
            <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-bold">{h.kind === 'appreciation' ? `${nameOf(h.logged_by)} appreciated ${nameOf(h.doer_id)}` : `${nameOf(h.doer_id)} · ${h.label}`}</span><span className="text-[11px] opacity-70">{timeAgo(h.created_at)}</span></span>
            <span className="text-lg font-bold" style={{ fontFamily: SERIF, color: RUST }}>+{h.points}</span>
          </button>
        ))}
      </div>
      <div className="h-24" />
    </div>
  );
}

export function ParkNav({ active, onHome, onHeart, onAdventure, onGroceries, onMore }: {
  active: string; onHome: () => void; onHeart: () => void; onAdventure: () => void; onGroceries: () => void; onMore: () => void;
}) {
  const items = [
    { k: 'home', label: 'Home', x: 67, I: HomeIcon, act: onHome },
    { k: 'log', label: 'Heart', x: 170, I: (p: { size: number }) => <HeartIcon {...p} filled={false} />, act: onHeart },
    { k: 'weekly', label: 'Adventure', x: 272, I: Peak, act: onAdventure },
    { k: 'groceries', label: 'Groceries', x: 374, I: CartIcon, act: onGroceries },
    { k: 'settings', label: 'More', x: 474, I: Menu, act: onMore },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[480px]">
      <Plate src={D + 'nav.webp'} w={530} h={140}>
        {items.map((it) => (
          <At key={it.k} as="button" label={it.label} x={it.x - 46} y={16} w={92} h={80} onClick={it.act} className="flex flex-col items-center justify-center">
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
    <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', height: '100%', justifyContent: 'center', borderRadius: px(12),
      background: on ? 'linear-gradient(180deg,#a64a24,#7a3418)' : undefined, boxShadow: on ? 'inset 0 0 0 1px #e8a060aa' : undefined, color: CREAM }}>
      {children}
      <span style={{ fontFamily: "'Source Sans 3', sans-serif", fontSize: px(17), marginTop: px(4) }}>{label}</span>
    </span>
  );
}
const Peak = ({ size = 30 }: { size?: number }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M2 19 L 9 8 L 13 13 L 16 9 L 22 19 Z M7.5 10.5 L 9 12 L 10.5 10.5" /></svg>;
const Menu = ({ size = 30 }: { size?: number }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16" /></svg>;
