// Theme presentation pieces: hero artwork frames, streak numerals, celebration particles.
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { asset } from './registry';
import type { Edition, Particle, StreakStyle } from './types';
import { useTheme } from './ThemeProvider';

// ───────────── Hero ─────────────
export function ThemeHero({ edition, subtitle, right }: { edition: Edition; subtitle?: ReactNode; right?: ReactNode }) {
  const h = edition.hero;
  const { reducedMotion } = useTheme();
  const wordmark = (
    <div className="min-w-0">
      <h1 className="logo leading-[0.95]" style={{ fontSize: edition.fonts.logoSize ?? 54, color: 'var(--t-bg-ink)', textShadow: edition.family === 'americana' ? '0 0 8px var(--t-accent), 0 0 22px var(--t-accent)' : '0 2px 0 rgba(0,0,0,.18)' }}>Together</h1>
      <p className="mt-1 text-sm font-semibold" style={{ color: 'var(--t-bg-sub)' }}>{edition.tagline}</p>
    </div>
  );
  const top = (
    <div className="flex items-start justify-between gap-3">
      {h?.wordmark !== false || !h ? wordmark : <div />}
      {right}
    </div>
  );
  if (!h) {
    return <div className="space-y-1">{top}{subtitle && <p className="text-sm" style={{ color: 'var(--t-bg-sub)' }}>{subtitle}</p>}</div>;
  }
  const img = (
    <img src={asset(h.src)} alt="" decoding="async" draggable={false}
      className={`block h-full w-full object-cover ${h.pixelated ? 'pixelated' : ''}`} style={{ objectPosition: h.focus ?? '50% 50%' }} />
  );
  const sub = subtitle && <p className="mt-2 text-center text-sm font-semibold" style={{ color: 'var(--t-bg-sub)' }}>{subtitle}</p>;
  const pop = { initial: { opacity: 0, y: 14, scale: 0.98 }, animate: { opacity: 1, y: 0, scale: 1 }, transition: { duration: reducedMotion ? 0 : 0.5 } };

  switch (h.frame) {
    case 'polaroid':
      return (
        <div>
          {top}
          <motion.div {...pop} className="relative mx-auto mt-3 w-[86%] -rotate-2 bg-[#fbf7ee] p-3 pb-10 shadow-[0_14px_30px_-12px_rgba(60,30,10,.55)]">
            <div className="aspect-[4/3] overflow-hidden">{img}</div>
            <span className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-3 bg-[#e6d6a2]/80" />
            <p className="absolute inset-x-0 bottom-2 text-center text-xl" style={{ fontFamily: 'var(--t-font-display)', color: '#5a3a2a' }}>us, always</p>
          </motion.div>
          {sub}
        </div>
      );
    case 'postcard':
      return (
        <div>
          {top}
          <motion.div {...pop} className="relative mt-3 rotate-1 bg-[#fbf3de] p-2.5 shadow-[0_14px_30px_-12px_rgba(0,0,0,.55)]">
            <div className="aspect-[5/4] overflow-hidden">{img}</div>
            <div className="absolute right-4 top-4 flex h-14 w-12 rotate-6 items-center justify-center bg-[#fbf3de] p-1"
              style={{ WebkitMask: 'radial-gradient(circle 3px at 3px 3px, transparent 98%, #000) -3px -3px / 8px 8px', mask: 'radial-gradient(circle 3px at 3px 3px, transparent 98%, #000) -3px -3px / 8px 8px' }}>
              <div className="flex h-full w-full items-center justify-center bg-pink text-on-accent"><span className="logo text-lg">T</span></div>
            </div>
            <svg viewBox="0 0 90 50" className="absolute right-12 top-14 h-12 w-24 opacity-50"><circle cx="25" cy="25" r="20" fill="none" stroke="#3a3a5a" strokeWidth="1.5" /><path d="M48 15 q 10 -6 20 0 t 20 0 M48 25 q 10 -6 20 0 t 20 0 M48 35 q 10 -6 20 0 t 20 0" stroke="#3a3a5a" strokeWidth="1.5" fill="none" /></svg>
          </motion.div>
          {sub}
        </div>
      );
    case 'window':
      return (
        <div>
          {h.wordmark !== false && top}
          <motion.div {...pop} className="relative mt-3 overflow-hidden rounded-[26px] p-[5px]" style={{ background: 'linear-gradient(160deg,#f4f4f4,#8d939a 30%,#e8e8e8 55%,#6d7279 80%,#d4d7da)' }}>
            <div className="relative aspect-[16/11] overflow-hidden rounded-[21px]">{img}
              {h.wordmark === false && <div className="absolute right-3 top-3">{right}</div>}
            </div>
          </motion.div>
          {sub}
        </div>
      );
    case 'filmframe':
      return (
        <div>
          {top}
          <motion.div {...pop} className="relative mt-3 bg-[#0d0c0b] px-0 py-4">
            <div className="absolute inset-x-0 top-1 h-2.5" style={{ background: 'radial-gradient(circle, #d9cfbd 0 2.6px, transparent 3px) 0 0 / 15px 10px', opacity: .55 }} />
            <div className="absolute inset-x-0 bottom-1 h-2.5" style={{ background: 'radial-gradient(circle, #d9cfbd 0 2.6px, transparent 3px) 0 0 / 15px 10px', opacity: .55 }} />
            <div className="relative aspect-[2.1/1] overflow-hidden">{img}
              <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgba(255,170,90,.18), transparent 30%, transparent 70%, rgba(255,120,90,.12))', mixBlendMode: 'screen' }} />
            </div>
          </motion.div>
          {sub}
        </div>
      );
    case 'deco':
      return (
        <div>
          {top}
          <motion.div {...pop} className="relative mt-3 p-2" style={{ border: '1px solid var(--t-accent)', clipPath: 'polygon(14% 0, 86% 0, 100% 12%, 100% 100%, 0 100%, 0 12%)' }}>
            <div className="aspect-[4/3] overflow-hidden" style={{ clipPath: 'polygon(13% 0, 87% 0, 100% 11%, 100% 100%, 0 100%, 0 11%)' }}>{img}</div>
          </motion.div>
          {sub}
        </div>
      );
    case 'pixel':
      return (
        <div>
          {top}
          <motion.div {...pop} className="relative mt-3 border-4 border-[#1a0f22] bg-[#1a0f22] shadow-[6px_6px_0_0_rgba(0,0,0,.45)]">
            <div className="relative aspect-[16/10] overflow-hidden">{img}
              {!reducedMotion && [18, 52, 80].map((l, i) => (
                <span key={l} className="absolute bottom-6 text-pink" style={{ left: `${l}%`, animation: `tg-float 3s ${i * 0.9}s ease-out infinite` }}>
                  <svg viewBox="0 0 7 6" width="14" height="12" shapeRendering="crispEdges"><path d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z" fill="currentColor" /></svg>
                </span>
              ))}
            </div>
          </motion.div>
          {sub}
        </div>
      );
    case 'neon':
      return (
        <div>
          {top}
          <motion.div {...pop} className="relative mt-3 overflow-hidden rounded-2xl border-2 border-pink" style={{ boxShadow: '0 0 18px var(--t-accent), inset 0 0 18px color-mix(in srgb, var(--t-accent) 40%, transparent)', animation: reducedMotion ? undefined : 'tg-flicker 5s infinite' }}>
            <div className="aspect-[2/1]">{img}</div>
          </motion.div>
          {sub}
        </div>
      );
    case 'sleeve':
      return (
        <div>
          {top}
          <motion.div {...pop} className="relative mt-3 flex items-center">
            <div className="relative z-10 aspect-square w-[62%] overflow-hidden rounded-sm shadow-[0_14px_28px_-10px_rgba(0,0,0,.8)]">{img}</div>
            <div className="-ml-[30%] aspect-square w-[58%] rounded-full" style={{ background: 'repeating-radial-gradient(circle, #141111 0 2px, #1f1a1a 2px 4px)', animation: reducedMotion ? undefined : 'tg-spin 8s linear infinite' }}>
              <div className="flex h-full items-center justify-center"><div className="h-[34%] w-[34%] rounded-full bg-pink" /></div>
            </div>
          </motion.div>
          {sub}
        </div>
      );
    default: // bleed
      return (
        <div className="-mx-4">
          <motion.div {...pop} className="relative">
            <div className="relative aspect-[4/3.6] overflow-hidden" style={{ WebkitMaskImage: 'linear-gradient(180deg,#000 75%,transparent)', maskImage: 'linear-gradient(180deg,#000 75%,transparent)' }}>{img}</div>
            <div className="absolute inset-x-4 top-2">{h.wordmark !== false ? (
              <div className="flex items-start justify-between gap-3">
                <div className="surface -rotate-2 px-4 pb-2 pt-3 shadow-[0_10px_24px_-10px_rgba(0,0,0,.7)]" style={{ background: 'var(--t-card)', clipPath: edition.card === 'torn' ? 'polygon(0 6%, 8% 0, 20% 5%, 34% 1%, 50% 6%, 66% 0, 82% 5%, 100% 2%, 98% 94%, 86% 100%, 70% 95%, 52% 100%, 36% 94%, 20% 100%, 6% 95%, 1% 100%)' : undefined }}>
                  <h1 className="logo leading-[0.95]" style={{ fontSize: (edition.fonts.logoSize ?? 54) * 0.9, color: 'var(--t-accent)' }}>Together</h1>
                  <p className="mt-0.5 text-xs font-semibold text-sub">{edition.tagline}</p>
                </div>
                {right}
              </div>
            ) : <div className="flex justify-end">{right}</div>}</div>
          </motion.div>
          <div className="px-4">{sub}</div>
        </div>
      );
  }
}

// ───────────── Streak numerals ─────────────
export function StreakNumber({ n, style }: { n: number; style: StreakStyle }) {
  switch (style) {
    case 'handwritten':
      return (
        <span className="relative inline-block">
          <span className="text-[84px] leading-none text-pink" style={{ fontFamily: 'var(--t-font-display)', fontWeight: 700 }}>{n}</span>
          <svg viewBox="0 0 120 14" className="absolute -bottom-1 left-0 w-full"><path d="M3 9 C 30 3, 70 13, 117 5" stroke="var(--t-accent)" strokeWidth="3" fill="none" strokeLinecap="round" /></svg>
        </span>
      );
    case 'odometer':
      return (
        <span className="inline-flex gap-1">
          {String(n).padStart(3, '0').split('').map((d, i) => (
            <span key={i} className="flex h-[64px] w-[44px] items-center justify-center rounded-md text-[40px] font-bold"
              style={{ background: 'linear-gradient(180deg,#1a1a1a,#333 48%,#111 52%,#262626)', color: '#f6ead2', fontFamily: 'var(--t-font-display)', boxShadow: 'inset 0 0 0 2px #555' }}>{d}</span>
          ))}
        </span>
      );
    case 'neon':
      return <span className="display text-[84px] leading-none text-pink" style={{ textShadow: '0 0 6px var(--t-accent), 0 0 18px var(--t-accent), 0 0 36px var(--t-accent)' }}>{n}</span>;
    case 'pixel':
      return (
        <span className="inline-flex items-center border-[3px] border-[var(--t-line)] bg-[#1a0f22] px-3 py-2" style={{ boxShadow: '4px 4px 0 rgba(0,0,0,.4)' }}>
          <span className="display text-[36px] text-orange">{String(n).padStart(2, '0')}</span>
        </span>
      );
    case 'stamp':
      return (
        <span className="inline-flex h-[92px] w-[92px] -rotate-6 flex-col items-center justify-center rounded-full border-[3px] border-pink text-pink" style={{ boxShadow: 'inset 0 0 0 4px var(--t-card), inset 0 0 0 5px var(--t-accent)' }}>
          <span className="display text-[40px] leading-none">{n}</span>
          <span className="text-[9px] font-bold uppercase tracking-[0.2em]">days</span>
        </span>
      );
    case 'deco':
      return (
        <span className="inline-flex items-center gap-3">
          <span className="h-px w-8 bg-pink" /><span className="display text-[64px] leading-none text-pink">{n}</span><span className="h-px w-8 bg-pink" />
        </span>
      );
    case 'typewriter':
      return <span className="display text-[44px] leading-none">Day {String(n).padStart(3, '0')}</span>;
    default:
      return <span className="display text-[88px] leading-[0.85]">{n}</span>;
  }
}

// ───────────── Celebration particles ─────────────
export function ParticleIcon({ kind, size }: { kind: Particle; size: number }) {
  switch (kind) {
    case 'note': return <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor"><path d="M9 18.5a3 3 0 1 1-2-2.83V5l12-2.5v12a3 3 0 1 1-2-2.83V6.2L9 7.9z" /></svg>;
    case 'pine': return <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor"><path d="M12 2l5 7h-3l4 6h-4l4 5H6l4-5H6l4-6H7z" /></svg>;
    case 'lemon': return <svg viewBox="0 0 24 24" width={size} height={size}><ellipse cx="12" cy="13" rx="8" ry="6" fill="#f2cf3a" /><path d="M14 7c3-4 7-3 8-2-3 2-5 3-8 2z" fill="#4a8a3a" /></svg>;
    case 'star': return <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor"><path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z" /></svg>;
    case 'film': return <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor"><path d="M3 4h18v16H3zM5 6v2h2V6zm0 5v2h2v-2zm0 5v2h2v-2zm12-10v2h2V6zm0 5v2h2v-2zm0 5v2h2v-2zM9 6v12h6V6z" /></svg>;
    case 'diamond': return <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor"><path d="M12 2l8 10-8 10-8-10z" /></svg>;
    case 'pixelheart': return <svg viewBox="0 0 7 6" width={size} height={size} shapeRendering="crispEdges" fill="currentColor"><path d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z" /></svg>;
    case 'flower': return <svg viewBox="0 0 24 24" width={size} height={size}><g fill="currentColor">{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx="12" cy="6.5" rx="3.4" ry="5" transform={`rotate(${r} 12 12)`} />)}</g><circle cx="12" cy="12" r="3" fill="#7a4a1a" /></svg>;
    default: return <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor"><path d="M12 20.5s-7.5-4.4-9.3-9.2C1.4 7.8 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.3 4.3 6.8-1.8 4.8-9.3 9.2-9.3 9.2z" /></svg>;
  }
}
