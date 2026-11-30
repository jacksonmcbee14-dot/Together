// Theme system types. A family sets shared defaults (vocabulary, particles, signature
// components); each edition is a complete look built from config + assets.

export type Palette = {
  /** Page background colour + optional CSS background-image layers */
  bg: string;
  bgImage?: string;
  /** Text directly on the page background */
  bgInk: string;
  bgSub: string;
  /** Card surfaces */
  card: string;
  card2: string;
  line: string;
  ink: string;
  sub: string;
  sub2: string;
  /** Primary accent (was "pink") and secondary accent (was "orange") + text on them */
  accent: string;
  accent2: string;
  onAccent: string;
  onAccent2: string;
  input: string;
  sheet: string;
  track: string;
  nav: string;
  navInk: string;
  navActive: string;
  good: string;
};

export type Fonts = {
  /** Google Fonts css2 family specs, e.g. "Lobster" or "Caveat:wght@500;700" */
  google: string[];
  logo: string;
  display: string;
  body: string;
  /** Headings uppercase? */
  upper: boolean;
  /** font-size-adjust for display text (normalises very wide/tall fonts) */
  displayAdjust?: number;
  displayWeight?: number;
  displayTracking?: string;
  /** Wordmark size on Home (px), default 54 */
  logoSize?: number;
};

export type CardStyle =
  | 'rounded' | 'paper' | 'torn' | 'ticket' | 'parchment' | 'chrome' | 'pixel'
  | 'deco' | 'film' | 'postcard' | 'neon' | 'sleeve';

export type MeterSpec =
  | { kind: 'classic' }
  | { kind: 'heartSketch' }
  | { kind: 'ring'; style: 'stamp' | 'badge' | 'minimal' | 'sketch'; icon?: 'heart' | 'mountain' }
  | { kind: 'vinyl'; variant: 'turntable' | 'record' | 'glow' }
  | { kind: 'journey'; style: 'trail' | 'coast'; stops: string[] }
  | { kind: 'gauge'; variant: 'bands' | 'neon' | 'speedo' | 'dial' | 'thin' | 'arch' | 'lemon' }
  | { kind: 'sign' }
  | { kind: 'film' }
  | { kind: 'deco'; variant: 'sunburst' | 'diamond' }
  | { kind: 'pixel'; variant: 'hearts' | 'bigheart' };

export type HeroSpec = {
  src: string;
  /** How the art is framed on Home */
  frame: 'bleed' | 'polaroid' | 'postcard' | 'window' | 'filmframe' | 'deco' | 'pixel' | 'neon' | 'sleeve';
  /** Draw the "Together" wordmark over/near the art (skip when the art already contains it) */
  wordmark?: boolean;
  pixelated?: boolean;
  /** CSS object-position */
  focus?: string;
};

export type HomeLayout = 'classic' | 'scrapbook' | 'americana' | 'record' | 'riviera' | 'park' | 'space' | 'boardA' | 'boardB';

export type StreakStyle = 'default' | 'handwritten' | 'odometer' | 'neon' | 'pixel' | 'stamp' | 'deco' | 'typewriter';

export type Particle = 'heart' | 'note' | 'pine' | 'lemon' | 'star' | 'film' | 'diamond' | 'pixelheart' | 'flower';

export type Vocab = {
  home: string; chores: string; groceries: string; meals: string; weekly: string;
  challenge: string; rewards: string; feed: string; streak: string; meter: string;
  level: string; log: string; together: string;
};

export type Family = {
  id: string;
  name: string;
  blurb: string;
  vocab: Partial<Vocab>;
  particle: Particle;
  /** Kicker words used on celebrations */
  celebrate: { tier: string; reward: string; challenge: string };
};

export type Edition = {
  id: string;
  family: string;
  name: string;
  tagline: string;
  description: string;
  /** Which supplied mockup it was built from */
  source: string;
  palette: Palette;
  fonts: Fonts;
  card: CardStyle;
  /** Radius for cards (px) */
  radius: number;
  meter: MeterSpec;
  hero?: HeroSpec;
  streak: StreakStyle;
  /** Home composition (see src/themes/layouts.tsx) */
  layout?: HomeLayout;
  preview: string;
  swatches: string[];
  /** Extra decorative image paths used by the edition (polaroids, album art…) */
  decor?: string[];
};
