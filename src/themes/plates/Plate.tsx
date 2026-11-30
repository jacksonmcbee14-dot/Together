// A "plate" is a slice of the reference artwork (live data erased by tools/plates.py).
// Children are positioned in the reference's own pixel coordinates, so overlays land
// exactly where the design puts them at any phone width.
import { createContext, useContext, type CSSProperties, type ReactNode } from 'react';
import { asset } from '../registry';

const PlateCtx = createContext<{ w: number; h: number }>({ w: 1, h: 1 });

export function Plate({ src, w, h, children, className = '', style }: { src: string; w: number; h: number; children?: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={`relative w-full select-none ${className}`} style={{ aspectRatio: `${w} / ${h}`, containerType: 'inline-size', ...style }}>
      <img src={asset(src)} alt="" draggable={false} className="pointer-events-none absolute inset-0 block h-full w-full" decoding="async" />
      <PlateCtx.Provider value={{ w, h }}>{children}</PlateCtx.Provider>
    </div>
  );
}

/** Convert reference pixels to container-width units. */
export const usePx = () => {
  const { w } = useContext(PlateCtx);
  return (px: number) => `${(px / w) * 100}cqw`;
};

type AtProps = { x: number; y: number; w?: number; h?: number; children?: ReactNode; className?: string; style?: CSSProperties; as?: 'div' | 'button'; onClick?: () => void; label?: string };
/** Absolutely positioned box in reference pixels (x, y = top-left). */
export function At({ x, y, w, h, children, className = '', style, as = 'div', onClick, label }: AtProps) {
  const ctx = useContext(PlateCtx);
  const s: CSSProperties = {
    position: 'absolute', left: `${(x / ctx.w) * 100}%`, top: `${(y / ctx.h) * 100}%`,
    width: w !== undefined ? `${(w / ctx.w) * 100}%` : undefined, height: h !== undefined ? `${(h / ctx.h) * 100}%` : undefined, ...style,
  };
  if (as === 'button') return <button type="button" aria-label={label} onClick={onClick} className={className} style={s}>{children}</button>;
  return <div className={className} style={s}>{children}</div>;
}

/** Hand-drawn style progress bar: ink outline + hatched fill. */
export function HatchBar({ value, ink = '#3b2116', fill = '#8e2a22', radius = 14, stroke = 2.5 }: { value: number; ink?: string; fill?: string; radius?: number; stroke?: number }) {
  const px = usePx();
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="relative h-full w-full" style={{ border: `${px(stroke)} solid ${ink}`, borderRadius: px(radius), padding: px(3) }}>
      <div className="h-full" style={{
        width: `${v * 100}%`, borderRadius: px(radius - 3), transition: 'width 1s cubic-bezier(.2,.9,.3,1)',
        background: `repeating-linear-gradient(62deg, ${fill} 0 ${px(2.4)}, color-mix(in srgb, ${fill} 45%, transparent) ${px(2.4)} ${px(3.6)}, ${fill} ${px(3.6)} ${px(4.8)}, transparent ${px(4.8)} ${px(5.6)})`,
      }} />
    </div>
  );
}
