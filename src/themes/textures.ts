// Lightweight CSS textures (no image downloads). Layered into palette.bgImage.

const enc = (s: string) => s.replace(/#/g, '%23').replace(/"/g, "'").replace(/\n\s*/g, ' ');

/** Fractal-noise grain. `op` = opacity, `tint` = rgb triplet like "0 0 0" (0–1 values). */
export const noise = (op = 0.15, tint = '0 0 0', freq = 0.85) =>
  `url("data:image/svg+xml;utf8,${enc(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 ${tint.split(' ')[0]} 0 0 0 0 ${tint.split(' ')[1]} 0 0 0 0 ${tint.split(' ')[2]} 0 0 0 ${op} 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`)}")`;

export const TEX = {
  leather: `${noise(0.32)}, radial-gradient(ellipse at 50% 0%, rgba(160,80,40,.35), transparent 60%), radial-gradient(ellipse at 50% 110%, rgba(0,0,0,.45), transparent 60%)`,
  kraft: `${noise(0.22)}, radial-gradient(ellipse at 30% 0%, rgba(255,235,200,.45), transparent 55%), radial-gradient(ellipse at 80% 110%, rgba(70,30,10,.35), transparent 60%)`,
  cream: `${noise(0.12)}, radial-gradient(ellipse at 50% 0%, rgba(255,250,235,.6), transparent 60%), radial-gradient(ellipse at 50% 120%, rgba(120,80,40,.25), transparent 60%)`,
  walnut: `${noise(0.25)}, repeating-linear-gradient(92deg, rgba(0,0,0,.12) 0 2px, transparent 2px 9px, rgba(255,220,170,.04) 9px 11px, transparent 11px 25px), linear-gradient(180deg,#5a3219,#2e170b)`,
  darkwood: `${noise(0.25)}, repeating-linear-gradient(90deg, rgba(0,0,0,.18) 0 1px, transparent 1px 13px), linear-gradient(180deg,#2b170d,#160b06)`,
  forest: `${noise(0.2)}, radial-gradient(ellipse at 50% -10%, rgba(240,200,140,.18), transparent 55%), linear-gradient(180deg,#24382c,#16231b)`,
  parchment: `${noise(0.16)}, radial-gradient(ellipse at 50% 0%, rgba(255,248,225,.5), transparent 60%), radial-gradient(ellipse at 50% 120%, rgba(110,80,40,.25), transparent 60%)`,
  sky: `${noise(0.08)}, linear-gradient(180deg,#bfe0ee 0%,#f3ead2 55%)`,
  riviera: `${noise(0.14, '1 1 1')}, radial-gradient(ellipse at 80% -10%, rgba(255,214,90,.25), transparent 50%), linear-gradient(180deg,#183f66,#0f2a47)`,
  stars: `radial-gradient(1.5px 1.5px at 20% 30%, #fff8, transparent), radial-gradient(1px 1px at 70% 20%, #fff7, transparent), radial-gradient(1.2px 1.2px at 40% 70%, #fff6, transparent), radial-gradient(1px 1px at 85% 60%, #fff6, transparent), radial-gradient(1.6px 1.6px at 10% 85%, #fff5, transparent), radial-gradient(1px 1px at 55% 45%, #fff5, transparent)`,
  diner: `${noise(0.18)}, radial-gradient(ellipse at 50% -20%, rgba(255,120,80,.35), transparent 55%), linear-gradient(180deg,#8d1d1d,#5e0f12)`,
  dusk: `${noise(0.12)}, linear-gradient(180deg,#5b3a6e 0%,#c25a6b 35%,#2a1a35 75%)`,
  film: `${noise(0.28, '1 1 1', 0.95)}, radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(0,0,0,.55))`,
  filmLight: `${noise(0.22, '0 0 0', 0.95)}, radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(60,50,40,.35))`,
  deco: `repeating-linear-gradient(45deg, rgba(212,175,95,.07) 0 1px, transparent 1px 26px), repeating-linear-gradient(-45deg, rgba(212,175,95,.07) 0 1px, transparent 1px 26px), radial-gradient(ellipse at 50% 0%, rgba(212,175,95,.12), transparent 60%)`,
  pixelNight: `linear-gradient(180deg,#2a1d55 0%,#4b2f7a 60%,#2b4a3a 100%)`,
  pixelDay: `linear-gradient(180deg,#6fb4e8 0%,#a6d4f0 45%,#7cc46a 100%)`,
};
