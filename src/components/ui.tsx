import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { XIcon } from './Icons';

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  const controls = useDragControls();
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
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
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <h1 className="display min-w-0" style={{ fontSize: 'clamp(22px, 8vw, 40px)' }}>{title}</h1>
      {right}
    </div>
  );
}
