import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { XIcon } from './Icons';
import { useTheme } from '../themes/ThemeProvider';

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  const controls = useDragControls();
  useEffect(() => {
    if (!open) return;
    const root = document.getElementById('root');
    if (!root) return;
    const prev = root.style.overflowY;
    root.style.overflowY = 'hidden';
    return () => { root.style.overflowY = prev; };
  }, [open]);
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-40 flex items-end justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" onClick={onClose} />
          <motion.div
            className="surface relative max-h-[92dvh] w-full max-w-[480px] overflow-y-auto rounded-t-[28px] border-t border-line bg-sheet px-5 pb-[max(env(safe-area-inset-bottom),20px)] pt-3"
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 380 }}
            drag="y" dragListener={false} dragControls={controls} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, i) => { if (i.offset.y > 120 || i.velocity.y > 600) onClose(); }}
          >
            <div className="-mx-5 -mt-3 flex touch-none justify-center pb-3 pt-3" onPointerDown={(e) => controls.start(e)}>
              <div className="h-1.5 w-10 rounded-full bg-line" />
            </div>
            {title && (
              <div className="mb-4 flex items-center justify-between">
                <h2 className="display text-[28px]">{title}</h2>
                <button onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-full bg-card2 text-sub" aria-label="Close"><XIcon size={20} /></button>
              </div>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function Bar({ value, color = 'pink', height = 10 }: { value: number; color?: 'pink' | 'orange'; height?: number }) {
  const c = color === 'pink' ? 'var(--t-accent)' : 'var(--t-accent2)';
  const bg = `linear-gradient(90deg, color-mix(in srgb, ${c} 72%, black), ${c})`;
  return (
    <div className="tg-bar w-full overflow-hidden rounded-full bg-track" style={{ height }}>
      <motion.div className="h-full rounded-full" style={{ background: bg }} initial={{ width: 0 }} animate={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} transition={{ type: 'spring', damping: 26, stiffness: 120 }} />
    </div>
  );
}

export function Dot({ color }: { color: 'pink' | 'orange' }) {
  return <span className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${color === 'pink' ? 'bg-pink' : 'bg-orange'}`} />;
}

export function Avatar({ name, color, size = 36 }: { name: string; color: 'pink' | 'orange'; size?: number }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold ${color === 'pink' ? 'bg-pink/20 text-pink' : 'bg-orange/20 text-orange'}`}
      style={{ width: size, height: size, fontSize: size * 0.42 }}
    >{(name || '?').trim().charAt(0).toUpperCase()}</span>
  );
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { key: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="surface flex rounded-full border border-line bg-field p-1">
      {options.map((o) => (
        <button key={o.key} onClick={() => onChange(o.key)} className="relative min-h-10 flex-1 rounded-full text-sm font-semibold">
          {value === o.key && <motion.span layoutId={`seg-${options.map((x) => x.key).join()}`} className="absolute inset-0 rounded-full bg-card2 ring-1 ring-line" transition={{ type: 'spring', damping: 30, stiffness: 400 }} />}
          <span className={`relative ${value === o.key ? 'text-ink' : 'text-sub'}`}>{o.label}</span>
        </button>
      ))}
    </div>
  );
}

export function ErrorText({ children }: { children: ReactNode }) {
  if (!children) return null;
  return <p className="rounded-xl bg-pink/10 px-3 py-2 text-sm text-pink">{children}</p>;
}

export function ScreenHeader({ title, right }: { title: string; right?: ReactNode }) {
  const { edition } = useTheme();
  const fam = edition.family;
  const r = right ? <div className="shrink-0">{right}</div> : null;
  const wrap = (node: ReactNode) => <div className="mb-4 flex items-center justify-between gap-3">{node}{r}</div>;
  const fit = { fontSize: 'clamp(26px, 9vw, 42px)' };
  switch (fam) {
    case 'scrapbook':
      return wrap(
        <h1 className="relative -rotate-2 bg-card px-4 py-1 text-[38px] text-pink shadow-[0_6px_14px_-8px_rgba(0,0,0,.6)]" style={{ fontFamily: 'var(--t-font-display)', fontWeight: 700 }}>
          <span className="absolute -top-2 left-1/2 h-4 w-16 -translate-x-1/2 rotate-3 bg-[#e6d6a2]/85" />{title}
        </h1>,
      );
    case 'record-store':
      return wrap(
        <div className="relative min-w-0 flex-1 py-2">
          <div className="absolute inset-x-[-16px] top-1/2 h-9 -translate-y-1/2" style={{ background: 'linear-gradient(180deg,#e7a32b 0 25%,#d9772a 25% 50%,#c4521d 50% 75%,#8a3416 75%)', opacity: .9 }} />
          <h1 className="logo relative truncate" style={{ ...fit, color: '#fbeed3', textShadow: '0 3px 0 #3a1f10' }}>{title}</h1>
        </div>,
      );
    case 'national-park':
      return wrap(
        <div className="relative mx-auto -rotate-1 rounded-md px-5 py-2 text-center" style={{ background: 'repeating-linear-gradient(180deg,#7a4a26 0 9px,#6a3e1f 9px 10px)', boxShadow: 'inset 0 0 0 3px #4a2a12, 0 5px 0 #3a200c', color: '#ffe8be' }}>
          <h1 className="display" style={{ ...fit, color: '#ffe8be', textShadow: '0 2px 0 #3a200c' }}>{title}</h1>
        </div>,
      );
    case 'italian-riviera':
      return wrap(
        <div className="min-w-0 flex-1">
          <h1 className="truncate italic" style={{ ...fit, fontFamily: 'var(--t-font-logo)', fontWeight: 800, color: 'var(--t-bg-ink)' }}>{title}</h1>
          <svg viewBox="0 0 120 14" className="h-3 w-28"><ellipse cx="10" cy="7" rx="7" ry="5" fill="#f2cf3a" /><path d="M16 5 q 8 -6 14 0 q -7 5 -14 0z" fill="#4a8a3a" /><line x1="34" y1="7" x2="118" y2="7" stroke="var(--t-accent2)" strokeWidth="1.5" /></svg>
        </div>,
      );
    case 'space-age':
      return wrap(
        <div className="relative min-w-0 flex-1">
          <h1 className="display truncate italic" style={{ ...fit, color: 'var(--t-bg-ink)', textShadow: '0 3px 0 var(--t-accent)' }}>{title}</h1>
          <p className="text-[11px] font-bold uppercase tracking-[0.3em]" style={{ color: 'var(--t-accent2)' }}>✦ Retro flight deck ✦</p>
        </div>,
      );
    case 'americana':
      return wrap(
        <div className="min-w-0 flex-1">
          <h1 className="truncate" style={{ ...fit, fontFamily: "'Yellowtail', 'Pacifico', cursive", color: '#fff4f0', textShadow: '0 0 6px var(--t-accent), 0 0 16px var(--t-accent), 0 0 30px var(--t-accent)' }}>{title}</h1>
          <div className="mt-1 h-2 w-40" style={{ background: 'conic-gradient(#111 25%, #eee 0 50%, #111 0 75%, #eee 0) 0 0 / 8px 8px' }} />
        </div>,
      );
    case 'indie-film':
      return wrap(
        <div className="min-w-0 flex-1">
          <h1 className="display truncate" style={fit}>{title}</h1>
          <div className="mt-1 h-2.5 w-full" style={{ background: 'radial-gradient(circle, var(--t-bg-sub) 0 2.2px, transparent 2.6px) 0 0 / 13px 10px', opacity: .5 }} />
        </div>,
      );
    case 'art-deco':
      return wrap(
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="h-px flex-1" style={{ background: 'var(--t-accent)' }} />
          <h1 className="display truncate text-center" style={{ ...fit, color: 'var(--t-accent)' }}>{title}</h1>
          <span className="h-px flex-1" style={{ background: 'var(--t-accent)' }} />
        </div>,
      );
    case 'pixel-adventure':
      return wrap(
        <div className="surface min-w-0 flex-1 border-[3px] border-[#1a0f22] bg-card px-3 py-2" style={{ boxShadow: '4px 4px 0 rgba(0,0,0,.45)' }}>
          <h1 className="display truncate text-[18px] text-pink">{title}</h1>
        </div>,
      );
    default:
      return wrap(<h1 className="display min-w-0" style={{ fontSize: 'clamp(22px, 8vw, 40px)' }}>{title}</h1>);
  }
}
