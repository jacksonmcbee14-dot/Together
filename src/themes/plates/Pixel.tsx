// Pixel Adventure: Cozy Quest + Player Two, built as real pixel UI (crisp at any size).
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { useStore } from '../../state/store';
import { useTheme } from '../ThemeProvider';
import type { Heart } from '../../lib/api';
import { timeAgo } from '../../lib/time';
import { METER_MAX } from '../../config';
import { asset } from '../registry';
import { PixelHeart } from '../meters';

const PX = "'Pixelify Sans', monospace";
const TINY = "'Silkscreen', monospace";
const INK = '#1a0f22';

// Stepped pixel border box (no rounded corners, 3px outline, hard shadow).
function Box({ children, bg = '#f3e2b8', className = '', style, onClick }: { children: ReactNode; bg?: string; className?: string; style?: CSSProperties; onClick?: () => void }) {
  const s: CSSProperties = {
    background: bg, color: INK, position: 'relative',
    boxShadow: `0 -3px 0 0 ${INK}, 0 3px 0 0 ${INK}, -3px 0 0 0 ${INK}, 3px 0 0 0 ${INK}, inset -3px -3px 0 0 rgba(0,0,0,.18), inset 3px 3px 0 0 rgba(255,255,255,.45), 5px 6px 0 0 rgba(0,0,0,.35)`,
    margin: 3, ...style,
  };
  if (onClick) return <button onClick={onClick} className={`block text-left active:translate-x-[2px] active:translate-y-[2px] ${className}`} style={s}>{children}</button>;
  return <div className={className} style={s}>{children}</div>;
}

const Sprite = ({ rows, palette, size }: { rows: string[]; palette: Record<string, string>; size: number }) => (
  <svg viewBox={`0 0 ${rows[0].length} ${rows.length}`} width={size} height={size * rows.length / rows[0].length} shapeRendering="crispEdges" style={{ flexShrink: 0 }}>
    {rows.flatMap((r, y) => [...r].map((c, x) => (palette[c] ? <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={palette[c]} /> : null)))}
  </svg>
);
const P = { k: INK, r: '#e0443a', R: '#a82a2a', y: '#f2b23a', Y: '#c98a1a', w: '#fff4d6', g: '#8a8f9a', G: '#5a5f6a', b: '#7a4a26', B: '#4a2a12', o: '#f08a2c', l: '#4a9a4a' };
const FLAME = ['...o....', '..oo....', '..ooo.o.', '.oyoooo.', '.oyyooo.', 'ooyyyooo', 'oyyyyyo.', '.oyyyo..'];
const STAR = ['...y....', '...y....', '..yyy...', 'yyyyyyy.', '.yyyyy..', '..yyy...', '.yy.yy..', 'y.....y.'];
const SWORD = ['......gw', '.....gwg', '....gwg.', '.b.gwg..', '..bwg...', '..Bb....', '.B..b...', 'B.......'];
const CHEST = ['.bbbbbb.', 'bYyyyyYb', 'bbbbbbbb', 'bYyyyyYb', 'bYykkyYb', 'bYyyyyYb', 'bbbbbbbb', '........'];
const SCROLL = ['.wwwwww.', 'wkwwwwkw', '.wkkkkw.', '.wwwwww.', '.wkkkkw.', '.wwwwww.', 'wkwwwwkw', '.wwwwww.'];
const GEM = ['..yyyy..', '.yyyyyy.', 'yyYyyYyy', '.yyyyyy.', '..yyyy..', '...yy...', '........', '........'];
const POT = ['..w..w..', '.w..w...', 'kkkkkkkk', 'kgggggGk', 'kgggggGk', '.kgggGk.', '..kkkk..', '........'];

function useFeed() {
  const { hearts } = useStore();
  return useMemo(() => hearts.filter((h) => h.kind !== 'felt').slice(0, 6), [hearts]);
}

function Title({ size = 46 }: { size?: number }) {
  return (
    <h1 style={{ fontFamily: PX, fontWeight: 700, fontSize: size, lineHeight: 1, color: '#fff4d6', textShadow: `3px 0 0 ${INK}, -3px 0 0 ${INK}, 0 3px 0 ${INK}, 0 -3px 0 ${INK}, 3px 3px 0 ${INK}, 5px 6px 0 rgba(0,0,0,.35)` }}>Together</h1>
  );
}

function Gear({ onNav }: { onNav: (r: string) => void }) {
  return (
    <button aria-label="Settings" onClick={() => onNav('settings')} className="flex h-11 w-11 items-center justify-center">
      <Sprite size={28} palette={{ ...P, x: '#d6c6f0' }} rows={['...xx...', '.x.xx.x.', '..xxxx..', 'xxx..xxx', 'xxx..xxx', '..xxxx..', '.x.xx.x.', '...xx...']} />
    </button>
  );
}

function Scene({ src, aspect }: { src: string; aspect: string }) {
  const { reducedMotion } = useTheme();
  return (
    <div className="relative overflow-hidden" style={{ aspectRatio: aspect, boxShadow: `0 0 0 3px ${INK}, 5px 6px 0 3px rgba(0,0,0,.35)`, margin: 3 }}>
      <img src={asset(src)} alt="" className="pixelated absolute inset-0 h-full w-full object-cover" />
      {!reducedMotion && [14, 47, 81].map((l, i) => (
        <span key={l} className="pointer-events-none absolute bottom-[30%]" style={{ left: `${l}%`, animation: `tg-float 3.2s ${i * 1.1}s ease-out infinite` }}><PixelHeart fill={1} size={14} /></span>
      ))}
    </div>
  );
}

function Together() {
  const { togetherDays, day, logTogether, nameOf, streak, level } = useStore();
  const [busy, setBusy] = useState(false);
  const today = togetherDays.find((t) => t.day === day);
  return (
    <Box className="p-3">
      <p style={{ fontFamily: TINY, fontSize: 11 }}>TOGETHER TODAY</p>
      {today ? <p className="mt-1" style={{ fontFamily: PX, fontSize: 17 }}>✓ {today.note || `Logged by ${nameOf(today.created_by)}`}</p> : (
        <button disabled={busy} onClick={async () => { setBusy(true); try { await logTogether(''); } finally { setBusy(false); } }}
          className="mt-2 w-full py-2.5 text-white" style={{ fontFamily: PX, fontWeight: 700, fontSize: 17, background: '#e0443a', boxShadow: `0 0 0 3px ${INK}, 4px 4px 0 3px rgba(0,0,0,.35)` }}>
          We did something together!
        </button>
      )}
      <p className="mt-2" style={{ fontFamily: PX, fontSize: 13, opacity: 0.75 }}>{streak.freezeUsedThisWeek ? 'Freeze used' : 'Freeze ready'} · LV {level.level} · {level.xp}/{level.next} XP</p>
    </Box>
  );
}

function Feed({ onOpenHeart }: { onOpenHeart: (h: Heart) => void }) {
  const { nameOf } = useStore();
  const feed = useFeed();
  return (
    <Box className="p-3">
      <p style={{ fontFamily: TINY, fontSize: 11 }}>ADVENTURE LOG</p>
      {!feed.length && <p className="py-2" style={{ fontFamily: PX, fontSize: 16 }}>Nothing yet. Log a heart!</p>}
      {feed.map((h) => (
        <button key={h.id} onClick={() => onOpenHeart(h)} className="flex w-full items-center gap-3 py-2 text-left" style={{ borderBottom: `2px dashed ${INK}33` }}>
          <PixelHeart fill={1} size={18} />
          <span className="min-w-0 flex-1" style={{ fontFamily: PX }}>
            <span className="block truncate" style={{ fontSize: 16, fontWeight: 600 }}>{h.kind === 'appreciation' ? `${nameOf(h.logged_by)} appreciated ${nameOf(h.doer_id)}` : `${nameOf(h.doer_id)} · ${h.label}`}</span>
            <span style={{ fontSize: 12, opacity: 0.7 }}>{timeAgo(h.created_at)}</span>
          </span>
          <span style={{ fontFamily: PX, fontWeight: 700, fontSize: 18, color: '#c0302a' }}>+{h.points}</span>
        </button>
      ))}
    </Box>
  );
}

// ───────────── Cozy Quest (board 1 composition) ─────────────
export function CozyQuestHome({ onNav, onLog, onOpenHeart }: { onNav: (r: string) => void; onLog: () => void; onOpenHeart: (h: Heart) => void }) {
  const s = useStore();
  const per = METER_MAX / 8;
  return (
    <div className="space-y-4 pb-24">
      <div className="flex items-center justify-between pt-1"><Title /><Gear onNav={onNav} /></div>
      <div className="flex justify-between gap-3">
        <Box className="flex items-center gap-2 px-3 py-1.5"><Sprite rows={FLAME} palette={P} size={20} /><span style={{ fontFamily: PX, fontWeight: 600, fontSize: 18 }}>{s.streak.streak} day streak</span></Box>
        <Box className="flex items-center gap-2 px-3 py-1.5"><Sprite rows={STAR} palette={P} size={20} /><span style={{ fontFamily: PX, fontWeight: 600, fontSize: 18 }}>{s.level.xp.toLocaleString()} XP</span></Box>
      </div>
      <div>
        <Scene src="themes/pixel-adventure/scene-cozy-hd.png" aspect="548 / 216" />
        <Box className="relative z-10 mx-6 -mt-6 px-4 py-3">
          <div className="flex items-center justify-center gap-3">
            <PixelHeart fill={1} size={40} />
            <div>
              <p style={{ fontFamily: PX, fontWeight: 700, fontSize: 32, lineHeight: 1 }}>{s.warmth}<span style={{ fontSize: 20 }}> / {METER_MAX}</span></p>
              <p style={{ fontFamily: PX, fontWeight: 600, fontSize: 17, color: '#a82a2a' }}>{s.meter.name}</p>
            </div>
          </div>
          <div className="mt-2 flex justify-center gap-1">{Array.from({ length: 8 }, (_, i) => <PixelHeart key={i} fill={Math.max(0, Math.min(1, (s.warmth - i * per) / per))} size={24} />)}</div>
        </Box>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Box onClick={onLog} className="flex items-center justify-center gap-2 py-3"><Sprite rows={SWORD} palette={P} size={26} /><span style={{ fontFamily: PX, fontWeight: 700, fontSize: 20 }}>Log a Heart</span></Box>
        <Box onClick={() => onNav('chores')} className="flex items-center justify-center gap-2 py-3"><Sprite rows={CHEST} palette={P} size={26} /><span style={{ fontFamily: PX, fontWeight: 700, fontSize: 20 }}>Chores</span></Box>
      </div>
      <Together />
      <Box className="space-y-2 p-3">
        <p style={{ fontFamily: TINY, fontSize: 11 }}>TREASURE THIS WEEK</p>
        {s.members.map((m) => { const r = s.rewardFor(m.id, m.name); const n = s.weeklyCount(m.id); return (
          <div key={m.id} style={{ fontFamily: PX }}>
            <div className="flex justify-between" style={{ fontSize: 15 }}><span><b>{m.name}</b> · {r.title}</span><span>{Math.min(n, r.target)}/{r.target}</span></div>
            <div className="mt-1 flex h-3 gap-[2px] p-[2px]" style={{ boxShadow: `0 0 0 2px ${INK}`, background: '#00000022' }}>
              {Array.from({ length: 10 }, (_, i) => <span key={i} className="flex-1" style={{ background: i < Math.round((Math.min(n, r.target) / r.target) * 10) ? '#f2b23a' : 'transparent' }} />)}
            </div>
          </div>
        ); })}
      </Box>
      <Feed onOpenHeart={onOpenHeart} />
    </div>
  );
}

// ───────────── Player Two (board 2 composition) ─────────────
export function PlayerTwoHome({ onNav, onLog, onOpenHeart }: { onNav: (r: string) => void; onLog: () => void; onOpenHeart: (h: Heart) => void }) {
  const s = useStore();
  const f = Math.max(0, Math.min(1, s.warmth / METER_MAX));
  const bits = ['00110001100', '01111011110', '11111111111', '11111111111', '11111111111', '01111111110', '00111111100', '00011111000', '00001110000', '00000100000'];
  const menu: [string, string[], () => void][] = [
    ['Log a Heart', [], onLog], ['Quests', SCROLL, () => onNav('chores')], ['Rewards', CHEST, () => onNav('weekly')], ['Meals', POT, () => onNav('groceries/meals')],
  ];
  return (
    <div className="space-y-4 pb-24">
      <div className="flex items-center justify-between pt-1">
        <div className="px-4 py-1" style={{ background: '#2c3d70', boxShadow: `0 0 0 3px ${INK}, 5px 6px 0 3px rgba(0,0,0,.3)` }}><Title size={40} /></div>
        <Gear onNav={onNav} />
      </div>
      <div className="relative">
        <Scene src="themes/pixel-adventure/scene-player2-hd.png" aspect="416 / 352" />
        <div className="absolute inset-x-0 top-1 flex justify-center pr-[18%]">
          <svg viewBox="0 0 13 12" className="h-[70px] w-[70px]" shapeRendering="crispEdges" style={{ filter: 'drop-shadow(3px 4px 0 rgba(0,0,0,.35))' }}>
            {bits.flatMap((r, y) => [...r].map((b, x) => b === '1' ? <rect key={`${x}-${y}`} x={x + 1} y={y + 1} width="1.02" height="1.02" fill={(bits.length - y) / bits.length <= f + 0.05 ? '#e8384a' : '#ffffffcc'} /> : null))}
            {bits.flatMap((r, y) => [...r].map((b, x) => {
              if (b !== '1') return null;
              const edge = [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([dx, dy]) => (bits[y + dy]?.[x + dx] ?? '0') !== '1');
              return edge ? <rect key={`o${x}-${y}`} x={x + 1} y={y + 1} width="1" height="1" fill="none" stroke={INK} strokeWidth=".14" /> : null;
            }))}
            <rect x="3" y="3" width="1" height="1" fill="#fff" />
          </svg>
        </div>
      </div>
      <Box bg="#2c3d70" className="mx-8 -mt-8 px-3 py-2 text-center" style={{ color: '#fff4d6' }}>
        <p style={{ fontFamily: PX, fontWeight: 700, fontSize: 34, lineHeight: 1, color: '#fff4d6' }}>{s.warmth} / {METER_MAX}</p>
        <p style={{ fontFamily: PX, fontWeight: 600, fontSize: 18, color: '#ffd84a' }}>{s.meter.name}</p>
      </Box>
      <Box bg="#2c3d70" className="mx-6 flex items-center justify-center gap-2 py-2" style={{ color: '#fff4d6' }}>
        <span style={{ fontFamily: PX, fontWeight: 700, fontSize: 21, color: '#fff4d6' }}>{s.streak.streak} Day Streak</span><Sprite rows={FLAME} palette={P} size={20} />
      </Box>
      <Box bg="#ffd86a" className="p-1">
        {menu.map(([l, icon, act], i) => (
          <button key={l} onClick={act} className="flex min-h-12 w-full items-center gap-3 px-3 text-left active:brightness-95" style={{ borderTop: i ? `3px solid ${INK}` : undefined }}>
            {icon.length ? <Sprite rows={icon} palette={P} size={26} /> : <PixelHeart fill={1} size={26} />}
            <span style={{ fontFamily: PX, fontWeight: 700, fontSize: 21 }}>{l}</span>
          </button>
        ))}
      </Box>
      <Together />
      <Feed onOpenHeart={onOpenHeart} />
    </div>
  );
}
export const GEM_ROWS = GEM;
