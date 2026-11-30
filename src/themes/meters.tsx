// One signature relationship meter per family/edition. All read the SAME warmth/tier values.
import { motion } from 'framer-motion';
import { useId } from 'react';
import { METER_MAX, TIERS } from '../config';
import type { MeterSpec } from './types';

export type MeterProps = { warmth: number; idx: number; name: string; reduced?: boolean };

const frac = (w: number) => Math.max(0, Math.min(1, w / METER_MAX));
const spring = { type: 'spring' as const, damping: 22, stiffness: 70 };

export function MeterVisual({ spec, ...p }: MeterProps & { spec: MeterSpec }) {
  switch (spec.kind) {
    case 'heartSketch': return <HeartSketch {...p} />;
    case 'ring': return <Ring {...p} style={spec.style} icon={spec.icon} />;
    case 'vinyl': return <Vinyl {...p} variant={spec.variant} />;
    case 'journey': return <Journey {...p} style={spec.style} stops={spec.stops} />;
    case 'gauge': return <Gauge {...p} variant={spec.variant} />;
    case 'sign': return <Sign {...p} />;
    case 'film': return <Film {...p} />;
    case 'deco': return spec.variant === 'sunburst' ? <Sunburst {...p} /> : <Diamond {...p} />;
    case 'pixel': return spec.variant === 'hearts' ? <PixelHearts {...p} /> : <PixelBigHeart {...p} />;
    default: return null;
  }
}

const Score = ({ warmth, className = '' }: { warmth: number; className?: string }) => (
  <span className={`display ${className}`}>{warmth}<span className="opacity-60"> / {METER_MAX}</span></span>
);

// ───────────── Scrapbook: hand-drawn heart + scribbled bar ─────────────
function HeartSketch({ warmth, name }: MeterProps) {
  const id = useId().replace(/:/g, '');
  const f = frac(warmth);
  const heart = 'M50 86 C 18 64, 4 46, 10 28 C 16 12, 38 10, 50 28 C 62 10, 86 12, 90 28 C 96 46, 82 64, 50 86 Z';
  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 100 96" className="h-24 w-24 shrink-0 -rotate-6">
        <defs>
          <pattern id={`h${id}`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <line x1="0" y1="0" x2="0" y2="5" stroke="var(--t-accent)" strokeWidth="2.2" />
          </pattern>
          <clipPath id={`c${id}`}><path d={heart} /></clipPath>
        </defs>
        <g clipPath={`url(#c${id})`}>
          <motion.rect x="0" width="100" fill={`url(#h${id})`} initial={{ y: 96, height: 0 }} animate={{ y: 96 - 96 * f, height: 96 * f }} transition={spring} />
        </g>
        <path d={heart} fill={`url(#h${id})`} fillOpacity=".16" stroke="var(--t-accent)" strokeWidth="2.6" strokeLinejoin="round" />
        <path d={heart} fill="none" stroke="var(--t-accent)" strokeWidth="1.2" transform="translate(2 -1.5) rotate(1.5 50 50)" opacity=".7" />
        <path d="M2 70 L 26 58 M 74 30 L 98 20 M92 16 L 98 20 L 93 26" stroke="var(--t-accent)" strokeWidth="2" fill="none" strokeLinecap="round" />
      </svg>
      <div className="min-w-0 flex-1">
        <div className="flex items-end justify-between gap-2">
          <svg viewBox="0 0 200 26" preserveAspectRatio="none" className="h-7 flex-1">
            <rect x="2" y="3" width="196" height="20" rx="10" fill="none" stroke="var(--t-ink)" strokeWidth="2" />
            <motion.path d="M8 13 L 8 13" initial={false}
              animate={{ d: `M8 8 ${Array.from({ length: Math.max(1, Math.round(f * 46)) }, (_, i) => `L ${8 + i * 4} ${i % 2 ? 18 : 8}`).join(' ')}` }}
              stroke="var(--t-accent)" strokeWidth="3.4" fill="none" strokeLinejoin="round" transition={spring} />
          </svg>
          <Score warmth={warmth} className="shrink-0 text-2xl" />
        </div>
        <div className="mt-2 flex">
          <span className="relative inline-flex -rotate-2 items-center gap-1.5 bg-orange/35 px-3 py-1 font-semibold" style={{ boxShadow: '1px 2px 0 rgba(0,0,0,.08)' }}>
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-pink" fill="currentColor"><path d="M12 2.5c.6 3.2 2.6 5 4.3 6.9 1.6 1.8 2.7 3.6 2.7 6.1 0 3.9-3.1 6.5-7 6.5s-7-2.6-7-6.5c0-2.3 1-4.1 2.6-5.5.2 1.6 1 2.8 2.3 3.3-.6-3.9.7-7.8 2.1-10.8z" /></svg>
            {name}
          </span>
        </div>
      </div>
    </div>
  );
}

// ───────────── Rings: stamp, park badge, minimal, sketch ─────────────
function Ring({ warmth, name, style, icon }: MeterProps & { style: 'stamp' | 'badge' | 'minimal' | 'sketch'; icon?: 'heart' | 'mountain' }) {
  const id = useId().replace(/:/g, '');
  const f = frac(warmth);
  const R = 54, C = 2 * Math.PI * R;
  return (
    <div className="flex flex-col items-center">
      <div className={`relative ${style === 'stamp' ? 'p-2.5' : ''}`}
        style={style === 'stamp' ? { background: 'var(--t-card2)', outline: '3px dotted var(--t-card)', outlineOffset: '-2px', boxShadow: '0 0 0 2px var(--t-line), 0 6px 14px -8px rgba(0,0,0,.5)' } : undefined}>
        <svg viewBox="0 0 160 160" className="h-44 w-44">
          <defs><path id={`tp${id}`} d="M 80 80 m -66 0 a 66 66 0 1 1 132 0 a 66 66 0 1 1 -132 0" /></defs>
          {style === 'badge' && (
            <>
              <circle cx="80" cy="80" r="76" fill="var(--t-card2)" stroke="var(--t-accent2)" strokeWidth="2.5" />
              <circle cx="80" cy="80" r="68" fill="none" stroke="var(--t-accent2)" strokeWidth="1" strokeDasharray="2 3" />
              <text fontSize="9.5" letterSpacing="3" fill="var(--t-accent2)" style={{ fontFamily: 'var(--t-font-display)' }}><textPath href={`#tp${id}`} startOffset="2%">ADVENTURE · TOGETHER · EST. US ·</textPath></text>
            </>
          )}
          {style === 'sketch' && <circle cx="80" cy="80" r={R + 8} fill="none" stroke="var(--t-ink)" strokeWidth="1.2" strokeDasharray="3 4" opacity=".5" transform="rotate(8 80 80)" />}
          <circle cx="80" cy="80" r={R} fill="none" stroke="var(--t-track)" strokeWidth={style === 'minimal' ? 3 : 10} />
          <motion.circle cx="80" cy="80" r={R} fill="none" stroke={style === 'badge' ? 'var(--t-accent)' : 'var(--t-accent)'} strokeWidth={style === 'minimal' ? 3 : 10}
            strokeLinecap="round" strokeDasharray={C} transform="rotate(-90 80 80)"
            initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - f) }} transition={spring} />
          {style === 'sketch' && <circle cx="80" cy="80" r={R - 9} fill="none" stroke="var(--t-accent2)" strokeWidth="1.5" opacity=".7" />}
          {icon === 'mountain' && <path d="M62 62 L74 44 L80 51 L87 40 L100 62 Z" fill="var(--t-ink)" opacity=".8" />}
          {icon === 'heart' && <path d="M80 52 C 75 45, 66 47, 68 54 C 70 59, 80 65, 80 65 C 80 65, 90 59, 92 54 C 94 47, 85 45, 80 52 Z" fill="var(--t-accent)" />}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center" style={{ paddingTop: icon ? 34 : 0 }}>
          <Score warmth={warmth} className="text-[22px]" />
          <span className="mt-1 max-w-[96px] text-center text-[11px] font-semibold leading-tight text-sub">{name}</span>
        </div>
      </div>
    </div>
  );
}

// ───────────── Record store: turntable / record / glow ─────────────
function Vinyl({ warmth, name, variant, reduced }: MeterProps & { variant: 'turntable' | 'record' | 'glow' }) {
  const f = frac(warmth);
  const R = 62;
  const disc = (
    <div className="relative" style={{ width: 190, height: 190 }}>
      {variant !== 'turntable' && (
        <svg viewBox="0 0 190 190" className="absolute inset-0">
          <circle cx="95" cy="95" r={R + 26} fill="none" stroke="var(--t-track)" strokeWidth="6" />
          <motion.circle cx="95" cy="95" r={R + 26} fill="none" stroke="var(--t-accent)" strokeWidth="6" strokeLinecap="round"
            strokeDasharray={2 * Math.PI * (R + 26)} transform="rotate(-90 95 95)" initial={{ strokeDashoffset: 2 * Math.PI * (R + 26) }}
            animate={{ strokeDashoffset: 2 * Math.PI * (R + 26) * (1 - f) }} transition={spring}
            style={variant === 'glow' ? { filter: 'drop-shadow(0 0 6px var(--t-accent))' } : undefined} />
        </svg>
      )}
      <svg viewBox="0 0 190 190" className="absolute inset-0" style={{ animation: reduced ? undefined : 'tg-spin 6s linear infinite' }}>
        <defs><radialGradient id="vinyl-face"><stop offset="0" stopColor="#17120e"/><stop offset=".65" stopColor="#1b1715"/><stop offset=".86" stopColor="#302721"/><stop offset="1" stopColor="#0c0908"/></radialGradient></defs><circle cx="95" cy="95" r="80" fill="url(#vinyl-face)" stroke="#483d30" strokeWidth="1.7" />
        {Array.from({ length: 28 }, (_, i) => <circle key={i} cx="95" cy="95" r={36 + i * 1.55} fill="none" stroke={i % 3 === 0 ? "#604c393e" : "#0b090799"} strokeWidth=".65" />)}
        <path d="M40 60 A 64 64 0 0 1 95 31" stroke="#ffffff22" strokeWidth="6" fill="none" />
        <circle cx="95" cy="95" r="36" fill="#f3e1b6" />
        <path d="M59 99 A 36 36 0 0 0 131 99 Z" fill="var(--t-accent2)" opacity=".85" />
        <path d="M61 108 A 36 36 0 0 0 129 108 Z" fill="var(--t-accent)" opacity=".85" />
        <circle cx="95" cy="95" r="3" fill="#121010" />
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center" style={{ color: '#7a2a10' }}>
        <span style={{ fontFamily: "'Shrikhand', var(--t-font-logo)", fontSize: 10, lineHeight: 1 }}>Together</span>
        <span className="text-[5px] font-bold tracking-[0.2em]" style={{ color: '#3a1f10' }}>WARMTH</span>
        <span className="text-[11px] font-bold leading-none" style={{ color: '#3a1f10' }}>{warmth}/{METER_MAX}</span>
        <span className="h-[9px]" />
        <span className="max-w-[58px] text-center leading-none" style={{ fontFamily: "'Shrikhand', var(--t-font-logo)", fontSize: name.length > 10 ? 7 : 10 }}>{name.replace(' Together', '')}</span>
        <span className="text-[5px] font-bold tracking-[0.2em]" style={{ color: '#3a1f10' }}>TIER</span>
      </div>
    </div>
  );
  if (variant !== 'turntable') return <div className="flex justify-center">{disc}</div>;
  // Tonearm swings in as warmth grows (rest → end of record)
  const arm = 4 + f * 26;
  return (
    <div className="relative mx-auto rounded-[14px] p-3" style={{ width: 268, background: 'var(--t-print-grain), repeating-linear-gradient(3deg,#6f3d20 0 2px,#9b5d34 3px 5px,#5c3018 6px 10px), linear-gradient(160deg,#7a4a26,#4a2a14)', boxShadow: 'inset 0 0 0 2px #b57e49, inset 0 0 0 5px #44210d, inset 0 0 16px #0009, 0 10px 22px -10px rgba(0,0,0,.7)' }}>
      <svg viewBox="0 0 244 214" className="absolute inset-3" style={{ width: 244, height: 214 }}>
        <circle cx="98" cy="107" r="100" fill="#1d1410" />
        <circle cx="98" cy="107" r={R + 33} fill="none" stroke="var(--t-track)" strokeWidth="5" />
        <motion.circle cx="98" cy="107" r={R + 33} fill="none" stroke="var(--t-accent2)" strokeWidth="5" strokeLinecap="round"
          strokeDasharray={2 * Math.PI * (R + 33)} transform="rotate(-90 98 107)" initial={{ strokeDashoffset: 2 * Math.PI * (R + 33) }}
          animate={{ strokeDashoffset: 2 * Math.PI * (R + 33) * (1 - f) }} transition={spring} />
        <circle cx="226" cy="190" r="6" fill="#c9b08a" /><circle cx="226" cy="190" r="2.5" fill="#e0703a" />
      </svg>
      <div className="relative" style={{ width: 244, height: 214 }}>
        <div className="absolute" style={{ left: 3, top: 12 }}>{disc}</div>
        <motion.svg viewBox="0 0 60 170" className="absolute" style={{ right: 6, top: 4, width: 60, height: 170, transformOrigin: '42px 18px' }}
          initial={{ rotate: 0 }} animate={{ rotate: arm }} transition={spring}>
          <circle cx="42" cy="18" r="13" fill="#c9b08a" stroke="#7a6040" strokeWidth="2" />
          <circle cx="42" cy="18" r="5" fill="#5a4630" />
          <path d="M42 18 L 40 120 L 22 150" stroke="#d8c39c" strokeWidth="5" fill="none" strokeLinecap="round" />
          <rect x="12" y="146" width="18" height="12" rx="2" fill="#a88a5a" transform="rotate(-35 21 152)" />
        </motion.svg>
      </div>
      <p className="mt-1 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-[#e8cfa0]">33⅓ RPM · Side A</p>
    </div>
  );
}

// ───────────── Journey: hiking trail / coastal route ─────────────
function Journey({ warmth, style, stops }: MeterProps & { style: 'trail' | 'coast'; stops: string[] }) {
  const f = frac(warmth);
  const n = stops.length;
  const pt = (t: number) => style === 'trail'
    ? { x: 24 + t * 252, y: 118 - t * 80 + 12 * Math.sin(t * Math.PI * 3) }
    : { x: 150 + 70 * Math.sin(t * Math.PI * 2.2 + 0.6), y: 180 - t * 160 };
  const path = Array.from({ length: 61 }, (_, i) => { const p = pt(i / 60); return `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`; }).join(' ');
  const me = pt(f);
  const here = Math.min(n - 1, Math.floor(f * (n - 1) + 1e-6));
  const H = style === 'trail' ? 150 : 200;
  return (
    <div>
      <svg viewBox={`0 0 300 ${H}`} className="w-full">
        {style === 'trail' ? (
          <>
            {[[40, 40], [70, 70], [120, 30], [200, 92], [240, 66], [150, 100], [260, 108]].map(([x, y], i) => (
              <path key={i} d={`M${x} ${y} l7 -16 l7 16 z M${x + 2} ${y - 6} l5 -12 l5 12 z`} fill="var(--t-good)" opacity=".75" />
            ))}
            <path d="M6 122 l14 -18 l14 18 z" fill="var(--t-accent)" />
            <path d="M262 40 l14 -26 l14 26 z" fill="var(--t-ink)" opacity=".8" /><path d="M270 26 l6 -12 l6 12z" fill="#fff" opacity=".85" />
          </>
        ) : (
          <>
            <rect x="0" y="0" width="300" height={H} fill="var(--t-accent2)" opacity=".08" />
            {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M10 ${30 + i * 30} q 10 -6 20 0 t 20 0`} stroke="var(--t-ink)" opacity=".2" fill="none" />)}
            <path d="M40 150 l10 -18 l10 18 z M30 152 h40" stroke="var(--t-ink)" strokeWidth="1.5" fill="var(--t-card)" opacity=".6" />
          </>
        )}
        <path d={path} fill="none" stroke="var(--t-accent)" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
        {stops.map((s, i) => {
          const p = pt(i / (n - 1));
          const reached = i <= here;
          return (
            <g key={s}>
              <circle cx={p.x} cy={p.y} r="6" fill={reached ? 'var(--t-accent)' : 'var(--t-card)'} stroke="var(--t-accent)" strokeWidth="2" />
              <text x={style === 'trail' ? p.x + (i === 0 ? -6 : i === n - 1 ? 6 : 0) : p.x + (p.x > 150 ? -12 : 12)} y={style === 'trail' ? p.y + (i % 2 ? 22 : -13) : p.y + 4}
                textAnchor={style === 'trail' ? (i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle') : p.x > 150 ? 'end' : 'start'} fontSize="10" fontWeight="700" fill="var(--t-ink)" style={{ fontFamily: 'var(--t-font-body)' }}>
                {s}{style === 'coast' ? ` · ${Math.round((i / (n - 1)) * METER_MAX)}` : ''}
              </text>
            </g>
          );
        })}
        <motion.g initial={false} animate={{ x: me.x, y: me.y }} transition={spring}>
          <path d="M0 0 C -9 -10, -9 -22, 0 -24 C 9 -22, 9 -10, 0 0 Z" fill="var(--t-accent2)" stroke="var(--t-ink)" strokeWidth="1.5" />
          <circle cx="0" cy="-15" r="3.5" fill="var(--t-card)" />
        </motion.g>
      </svg>
      <div className="mt-1 flex items-end justify-between">
        <div>
          <p className="text-xs text-sub">{style === 'trail' ? 'Current camp' : 'Current stop'}</p>
          <p className="display text-2xl text-pink">{stops[here]}</p>
        </div>
        <Score warmth={warmth} className="text-2xl" />
      </div>
    </div>
  );
}

// ───────────── Gauges (Space Age / Americana / arches) ─────────────
function Gauge({ warmth, name, variant }: MeterProps & { variant: 'bands' | 'neon' | 'speedo' | 'dial' | 'thin' | 'arch' | 'lemon' }) {
  const id = useId().replace(/:/g, '');
  const f = frac(warmth);
  const cx = 150, cy = 150, R = 118;
  const pol = (t: number, r: number) => ({ x: cx - r * Math.cos(Math.PI * t), y: cy - r * Math.sin(Math.PI * t) });
  const arc = (t0: number, t1: number, r: number) => { const a = pol(t0, r), b = pol(t1, r); return `M${a.x} ${a.y} A ${r} ${r} 0 0 1 ${b.x} ${b.y}`; };
  const L = Math.PI * R;
  const face = { bands: '#1d1512', speedo: '#141414', dial: '#0e0f14', neon: 'transparent', thin: 'transparent', arch: 'transparent', lemon: 'transparent' }[variant];
  const light = variant === 'arch' || variant === 'lemon';
  const needle = variant !== 'neon' && variant !== 'arch' && variant !== 'lemon';
  const ink = face === 'transparent' ? 'var(--t-ink)' : '#f3e6cc';
  return (
    <div>
    <div className="relative">
      <svg viewBox="0 0 300 172" className="w-full">
        <defs>
          <linearGradient id={`bz${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f5f5f5" /><stop offset=".35" stopColor="#8b9097" /><stop offset=".6" stopColor="#eceff1" /><stop offset="1" stopColor="#6b7076" /></linearGradient>
          <filter id={`gl${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <pattern id={`ck${id}`} width="6" height="6" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="#111" /><rect x="3" y="3" width="3" height="3" fill="#111" /><rect x="3" width="3" height="3" fill="#eee" /><rect y="3" width="3" height="3" fill="#eee" /></pattern>
        </defs>
        {(variant === 'speedo' || variant === 'bands' || variant === 'dial') && (
          <path d={`${arc(0, 1, R + 22)} L ${cx + R + 22} ${cy + 18} L ${cx - R - 22} ${cy + 18} Z`} fill={`url(#bz${id})`} />
        )}
        {face !== 'transparent' && <path d={`${arc(0, 1, R + 14)} L ${cx + R + 14} ${cy + 12} L ${cx - R - 14} ${cy + 12} Z`} fill={face} />}
        {variant === 'bands' && [['#f3e3c0', 0, .25], ['#f0c45a', .25, .5], ['#f08a2c', .5, .75], ['#d9401e', .75, 1]].map(([c, a, b]) => (
          <path key={String(c)} d={arc(Number(a), Number(b), R - 6)} stroke={String(c)} strokeWidth="16" fill="none" />
        ))}
        {variant === 'dial' && [['#3a8fa8', 0, .5], ['var(--t-accent2)', .5, .75], ['var(--t-accent)', .75, 1]].map(([c, a, b]) => (
          <path key={String(c) + a} d={arc(Number(a), Number(b), R - 4)} stroke={String(c)} strokeWidth="6" fill="none" />
        ))}
        {(variant === 'neon' || variant === 'thin' || variant === 'arch' || variant === 'lemon' || variant === 'speedo') && (
          <>
            <path d={arc(0, 1, R - 6)} stroke={variant === 'neon' ? 'color-mix(in srgb, var(--t-accent) 22%, transparent)' : light ? 'var(--t-track)' : '#ffffff22'} strokeWidth={variant === 'thin' ? 5 : 12} fill="none" strokeLinecap="round"
              strokeDasharray={variant === 'arch' ? '6 5' : undefined} />
            <motion.path d={arc(0, 1, R - 6)} stroke={variant === 'lemon' ? 'var(--t-accent2)' : 'var(--t-accent)'} strokeWidth={variant === 'thin' ? 5 : 12} fill="none" strokeLinecap="round"
              strokeDasharray={L} initial={{ strokeDashoffset: L }} animate={{ strokeDashoffset: L * (1 - f) }} transition={spring}
              filter={variant === 'neon' ? `url(#gl${id})` : undefined} />
          </>
        )}
        {Array.from({ length: 41 }, (_, i) => {
          const t = i / 40; const a = pol(t, R - 20), b = pol(t, R - (i % 5 === 0 ? 32 : 25)), lab = pol(t, R - 44);
          return (
            <g key={i}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={ink} strokeWidth={i % 5 ? .85 : 2.5} opacity={variant === 'neon' ? .9 : .85} filter={variant === 'neon' ? `url(#gl${id})` : undefined} />
              {i % 10 === 0 && variant !== 'arch' && variant !== 'lemon' && (needle || (i !== 0 && i !== 8)) && (
                <text x={lab.x} y={lab.y + 4} fontSize="13" textAnchor="middle" fill={ink} style={{ fontFamily: 'var(--t-font-display)' }}>{i * 10}</text>
              )}
            </g>
          );
        })}
        {variant === 'lemon' && [0, .2, .4, .6, .8, 1].map((t) => { const p = pol(t, R + 8); return (
          <g key={t}><ellipse cx={p.x} cy={p.y} rx="9" ry="7" fill="#f2cf3a" stroke="#c99a1a" strokeWidth="1.2" /><path d={`M${p.x + 6} ${p.y - 4} q 9 -8 16 -2 q -8 6 -16 2z`} fill="#4a8a3a" /></g>
        ); })}
        {variant === 'speedo' && <rect x={cx - 22} y={cy - 74} width="44" height="22" fill={`url(#ck${id})`} transform={`rotate(-8 ${cx} ${cy - 63})`} opacity=".9" />}
        {needle && (
          <g transform={`rotate(${180 * f} ${cx} ${cy})`} style={{ transition: 'transform 1.2s cubic-bezier(.2,.9,.3,1.2)' }}>
            <path d={`M${cx} ${cy - 7} L ${cx - R + 14} ${cy} L ${cx} ${cy + 7} Z`} fill={variant === 'dial' || variant === 'bands' ? 'var(--t-accent)' : '#e8322a'} stroke="#00000055" strokeWidth="1" />
          </g>
        )}
        {needle && <circle cx={cx} cy={cy} r="11" fill={`url(#bz${id})`} stroke="#333" />}
        {needle && <text x={cx} y={cy - 34} textAnchor="middle" fontSize="30" fill={ink} style={{ fontFamily: 'var(--t-font-display)' }}>{warmth}<tspan fontSize="18" opacity=".7"> / {METER_MAX}</tspan></text>}
        {(variant === 'arch' || variant === 'lemon' || variant === 'thin') && (
          <path d={`M${cx} ${cy - 66} C ${cx - 7} ${cy - 76}, ${cx - 18} ${cy - 72}, ${cx - 16} ${cy - 62} C ${cx - 14} ${cy - 54}, ${cx} ${cy - 46}, ${cx} ${cy - 46} C ${cx} ${cy - 46}, ${cx + 14} ${cy - 54}, ${cx + 16} ${cy - 62} C ${cx + 18} ${cy - 72}, ${cx + 7} ${cy - 76}, ${cx} ${cy - 66} Z`} fill="var(--t-accent)" />
        )}
      </svg>
      {!needle && (
        <div className="pointer-events-none absolute inset-x-0 bottom-1 flex flex-col items-center">
          <Score warmth={warmth} className="text-[26px]" />
        </div>
      )}
    </div>
      <div className="mt-2 flex justify-center">
        <span className={`display rounded-full px-4 py-1.5 text-lg ${variant === 'neon' ? 'text-pink' : 'bg-pink text-on-accent'}`}
          style={variant === 'neon' ? { textShadow: '0 0 8px var(--t-accent), 0 0 18px var(--t-accent)', border: '1.5px solid var(--t-accent)', boxShadow: '0 0 12px var(--t-accent)' } : undefined}>
          {name}
        </span>
      </div>
    </div>
  );
}

// ───────────── National Park: carved wooden sign + campfire ─────────────
function Sign({ warmth, idx, name, reduced }: MeterProps) {
  const f = frac(warmth);
  const flame = 0.55 + idx * 0.18;
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-[290px] rounded-md px-4 py-3 text-center"
        style={{ background: 'repeating-linear-gradient(180deg,#7a4a26 0 9px,#6a3e1f 9px 10px), #7a4a26', boxShadow: 'inset 0 0 0 3px #4a2a12, 0 6px 0 #3a200c, 0 12px 18px -8px rgba(0,0,0,.6)', color: '#ffe8be' }}>
        <span className="absolute left-2 top-2 h-2 w-2 rounded-full bg-[#3a200c]" /><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#3a200c]" />
        <p className="display text-[34px]" style={{ color: '#ffe8be', textShadow: '0 2px 0 #3a200c' }}>{warmth} / {METER_MAX}</p>
        <p className="display text-lg" style={{ color: '#ffcf7a' }}>{name}</p>
      </div>
      <div className="flex w-full max-w-[290px] justify-between px-10"><span className="h-6 w-3 bg-[#4a2a12]" /><span className="h-6 w-3 bg-[#4a2a12]" /></div>
      <svg viewBox="0 0 120 80" className="-mt-1 h-20 w-28">
        <g style={{ transformOrigin: '60px 64px', transform: `scale(${flame})`, animation: reduced ? undefined : 'tg-flicker 1.6s ease-in-out infinite' }}>
          <path d="M60 64 C 38 58, 40 36, 52 26 C 52 36, 58 38, 60 30 C 62 20, 70 14, 72 6 C 82 22, 86 44, 60 64 Z" fill="#f0812a" />
          <path d="M60 64 C 48 60, 50 46, 58 40 C 60 48, 66 46, 66 38 C 74 48, 74 60, 60 64 Z" fill="#ffd35a" />
        </g>
        <rect x="30" y="62" width="60" height="8" rx="4" fill="#6a3e1f" transform="rotate(-10 60 66)" />
        <rect x="30" y="62" width="60" height="8" rx="4" fill="#7a4a26" transform="rotate(10 60 66)" />
      </svg>
      <div className="mt-1 h-2 w-full max-w-[290px] overflow-hidden rounded-full bg-track">
        <motion.div className="h-full rounded-full bg-orange" initial={{ width: 0 }} animate={{ width: `${f * 100}%` }} transition={spring} />
      </div>
    </div>
  );
}

// ───────────── Indie Film: four frames, one per tier ─────────────
function Film({ warmth, idx, name }: MeterProps) {
  return (
    <div>
      <div className="relative overflow-hidden rounded-sm bg-[#0d0c0b] px-2 py-4">
        <div className="absolute inset-x-0 top-1 h-2" style={{ background: 'radial-gradient(circle, #3a3532 0 2.4px, transparent 2.8px) 0 0 / 14px 8px' }} />
        <div className="absolute inset-x-0 bottom-1 h-2" style={{ background: 'radial-gradient(circle, #3a3532 0 2.4px, transparent 2.8px) 0 0 / 14px 8px' }} />
        <div className="grid grid-cols-4 gap-1.5">
          {TIERS.map((t, i) => {
            const fill = i < idx ? 1 : i === idx ? Math.min(1, (warmth - t.min) / 100) : 0;
            return (
              <div key={t.name} className="relative aspect-[4/5] overflow-hidden bg-[#1e1b19]">
                <motion.div className="absolute inset-x-0 bottom-0" initial={{ height: 0 }} animate={{ height: `${fill * 100}%` }} transition={spring}
                  style={{ background: 'linear-gradient(180deg, var(--t-accent2), var(--t-accent) 70%, #3a2a2a)', opacity: .9 }} />
                <span className="absolute left-1 top-0.5 text-[9px] text-[#d6ccba]" style={{ fontFamily: 'var(--t-font-display)' }}>{i + 1}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="mt-2 flex items-baseline justify-between">
        <span className="display text-xl">{name}</span>
        <Score warmth={warmth} className="text-lg" />
      </div>
    </div>
  );
}

// ───────────── Art Deco: sunburst + diamond compass ─────────────
function Sunburst({ warmth, name }: MeterProps) {
  const f = frac(warmth);
  const rays = 25;
  return (
    <div className="relative">
      <svg viewBox="0 0 300 170" className="w-full">
        <path d="M30 160 L30 90 A 120 120 0 0 1 270 90 L270 160" fill="none" stroke="var(--t-accent)" strokeWidth="1.5" />
        <path d="M42 160 L42 92 A 108 108 0 0 1 258 92 L258 160" fill="none" stroke="var(--t-accent)" strokeWidth=".8" opacity=".6" />
        {Array.from({ length: rays }, (_, i) => {
          const t = i / (rays - 1); const a = Math.PI * (1 - t);
          const x1 = 150 + 34 * Math.cos(a), y1 = 150 - 34 * Math.sin(a), x2 = 150 + 100 * Math.cos(a), y2 = 150 - 100 * Math.sin(a);
          const lit = t <= f + 1e-6;
          return <motion.line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--t-accent)" strokeWidth={i % 3 === 0 ? 2.4 : 1}
            initial={{ opacity: .15 }} animate={{ opacity: lit ? 1 : .15 }} transition={{ delay: i * 0.02 }} />;
        })}
        <path d="M150 112 C 144 104, 132 106, 134 116 C 136 124, 150 132, 150 132 C 150 132, 164 124, 166 116 C 168 106, 156 104, 150 112 Z" fill="var(--t-accent)" />
      </svg>
      <div className="-mt-4 text-center">
        <Score warmth={warmth} className="text-[30px]" />
        <p className="mt-1 text-xs uppercase tracking-[0.3em] text-sub">{name}</p>
      </div>
    </div>
  );
}

function Diamond({ warmth, name }: MeterProps) {
  const f = frac(warmth);
  const P = 'M150 14 L 236 100 L 150 186 L 64 100 Z';
  const len = 4 * Math.hypot(86, 86);
  return (
    <div className="relative">
      <svg viewBox="0 0 300 200" className="w-full">
        <path d="M150 28 L 222 100 L 150 172 L 78 100 Z" fill="none" stroke="var(--t-accent)" strokeWidth=".8" opacity=".5" />
        <path d={P} fill="none" stroke="var(--t-track)" strokeWidth="4" />
        <motion.path d={P} fill="none" stroke="var(--t-accent)" strokeWidth="4" strokeDasharray={len} initial={{ strokeDashoffset: len }} animate={{ strokeDashoffset: len * (1 - f) }} transition={spring} />
        {[[150, 14], [236, 100], [150, 186], [64, 100]].map(([x, y]) => <path key={`${x}${y}`} d={`M${x} ${y - 6} L ${x + 6} ${y} L ${x} ${y + 6} L ${x - 6} ${y} Z`} fill="var(--t-accent)" />)}
        <line x1="20" y1="100" x2="56" y2="100" stroke="var(--t-accent)" /><line x1="244" y1="100" x2="280" y2="100" stroke="var(--t-accent)" />
        <path d="M150 56 L 156 70 L 150 66 L 144 70 Z" fill="var(--t-accent)" />
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-4">
        <Score warmth={warmth} className="text-[26px]" />
        <p className="mt-1 text-[11px] uppercase tracking-[0.24em] text-sub">{name}</p>
      </div>
    </div>
  );
}

// ───────────── Pixel Adventure ─────────────
const HEART_BITS = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
export function PixelHeart({ fill, size = 26 }: { fill: number; size?: number }) {
  const rows = HEART_BITS.length, cols = 7;
  return (
    <svg viewBox={`0 0 ${cols + 2} ${rows + 2}`} width={size} height={size * (rows + 2) / (cols + 2)} shapeRendering="crispEdges">
      {HEART_BITS.flatMap((r, y) => [...r].map((b, x) => b === '1' ? (
        <rect key={`${x}-${y}`} x={x + 1} y={y + 1} width="1" height="1" fill={x / cols < fill ? 'var(--t-accent)' : '#00000033'} />
      ) : null))}
      {HEART_BITS.flatMap((r, y) => [...r].map((b, x) => {
        if (b !== '1') return null;
        const edge = [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([dx, dy]) => (HEART_BITS[y + dy]?.[x + dx] ?? '0') !== '1');
        return edge ? <rect key={`o${x}-${y}`} x={x + 1} y={y + 1} width="1" height="1" fill="none" stroke="#1a0f22" strokeWidth=".12" /> : null;
      }))}
      <rect x="2" y="2" width="1" height="1" fill="#ffffff99" />
    </svg>
  );
}

function PixelHearts({ warmth, name, reduced }: MeterProps) {
  const per = METER_MAX / 8;
  return (
    <div>
      <div className="relative flex flex-wrap justify-center gap-1">
        {Array.from({ length: 8 }, (_, i) => <PixelHeart key={i} fill={Math.max(0, Math.min(1, (warmth - i * per) / per))} size={32} />)}
        {!reduced && [12, 46, 78].map((l, i) => (
          <span key={l} className="pointer-events-none absolute -top-2" style={{ left: `${l}%`, animation: `tg-float 3.2s ${i * 1.1}s ease-out infinite` }}><PixelHeart fill={1} size={12} /></span>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span className="display text-[11px]">HP</span>
        <div className="flex h-4 flex-1 gap-[2px] border-2 border-[var(--t-line)] bg-track p-[2px]">
          {Array.from({ length: 20 }, (_, i) => <span key={i} className="flex-1" style={{ background: i < Math.round(frac(warmth) * 20) ? 'var(--t-accent)' : 'transparent' }} />)}
        </div>
        <span className="display text-[11px]">{warmth}/{METER_MAX}</span>
      </div>
      <p className="display mt-2 text-center text-[13px] text-pink">{name}</p>
    </div>
  );
}

export function PixelBigHeart({ warmth, name }: MeterProps) {
  const f = frac(warmth);
  const bits = ['00110001100', '01111011110', '11111111111', '11111111111', '11111111111', '01111111110', '00111111100', '00011111000', '00001110000', '00000100000'];
  const rows = bits.length;
  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 13 12" className="h-28 w-28 shrink-0" shapeRendering="crispEdges">
        {bits.flatMap((r, y) => [...r].map((b, x) => b === '1' ? (
          <rect key={`${x}-${y}`} x={x + 1} y={y + 1} width="1" height="1" fill={(rows - y) / rows <= f + 0.05 ? 'var(--t-accent)' : '#ffffff99'} stroke="#1d2a5a" strokeWidth=".06" />
        ) : null))}
        <rect x="3" y="3" width="1" height="1" fill="#fff" />
      </svg>
      <div className="min-w-0 flex-1">
        <p className="display text-[22px]">{warmth}<span className="opacity-60">/{METER_MAX}</span></p>
        <p className="display mt-1 text-[12px] text-pink">{name}</p>
        <div className="mt-2 flex gap-1">
          {TIERS.map((t, i) => <PixelHeart key={t.name} fill={warmth >= t.min + 100 || (i === 3 && warmth >= 400) ? 1 : warmth > t.min ? (warmth - t.min) / 100 : 0} size={22} />)}
        </div>
      </div>
    </div>
  );
}
