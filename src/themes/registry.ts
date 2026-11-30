import { EDITIONS } from './editions';
import { noise } from './textures';
import { BASE_VOCAB, FAMILIES } from './families';
import type { Edition, Family, Vocab } from './types';

export const DEFAULT_THEME = 'sb-sunset';
export const CLASSIC_THEME = 'classic';
export const FEATURED = ['sb-sunset', 'rs-golden', 'np-alpine', 'px-cozy', 'ir-dolce', 'us-route66', 'sa-mission'];

const byId = new Map(EDITIONS.map((e) => [e.id, e]));
const famById = new Map(FAMILIES.map((f) => [f.id, f]));

export const allEditions = () => EDITIONS;
export const allFamilies = () => FAMILIES;
export const getEdition = (id: string | null | undefined): Edition => byId.get(id ?? '') ?? byId.get(DEFAULT_THEME)!;
export const getFamily = (id: string): Family => famById.get(id)!;
export const editionsOf = (familyId: string) => EDITIONS.filter((e) => e.family === familyId);
export const vocabOf = (e: Edition): Vocab => ({ ...BASE_VOCAB, ...getFamily(e.family).vocab });

/** Resolve an asset path against the deployed base path. */
export const asset = (p: string) => (p ? import.meta.env.BASE_URL + p : '');

export function fontHref(e: Edition) {
  return `https://fonts.googleapis.com/css2?${e.fonts.google.map((g) => `family=${g}`).join('&')}&display=swap`;
}

const q = (f: string) => `'${f}'`;

/** CSS custom properties for an edition. */
export function cssVars(e: Edition): Record<string, string> {
  const p = e.palette;
  const f = e.fonts;
  return {
    '--t-print-grain': noise(0.28, '0 0 0', 0.72), '--t-paper-grain': noise(0.24, '0.36 0.19 0.06', 0.86),
    '--t-bg': p.bg, '--t-bg-image': p.bgImage ?? 'none', '--t-bg-ink': p.bgInk, '--t-bg-sub': p.bgSub,
    '--t-card': p.card, '--t-card2': p.card2, '--t-line': p.line, '--t-ink': p.ink, '--t-sub': p.sub, '--t-sub2': p.sub2,
    '--t-accent': p.accent, '--t-accent2': p.accent2, '--t-on-accent': p.onAccent, '--t-on-accent2': p.onAccent2,
    '--t-input': p.input, '--t-sheet': p.sheet, '--t-track': p.track, '--t-nav': p.nav, '--t-nav-ink': p.navInk,
    '--t-nav-active': p.navActive, '--t-good': p.good,
    '--t-font-logo': `${q(f.logo)}, cursive`,
    '--t-font-display': `${q(f.display)}, ${q(f.body)}, sans-serif`,
    '--t-font-body': `${q(f.body)}, system-ui, sans-serif`,
    '--t-display-transform': f.upper ? 'uppercase' : 'none',
    '--t-display-adjust': f.displayAdjust ? String(f.displayAdjust) : 'none',
    '--t-display-weight': String(f.displayWeight ?? 400),
    '--t-display-tracking': f.displayTracking ?? '0.01em',
    '--t-radius': `${e.radius}px`,
  };
}

const LS_KEY = 'tg-theme-boot';

/** Apply an edition to the document (and remember it for a flash-free next boot). */
export function applyToDocument(e: Edition, remember = true) {
  const root = document.documentElement;
  const vars = cssVars(e);
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
  root.dataset.card = e.card;
  root.dataset.family = e.family;
  root.dataset.edition = e.id;
  const href = fontHref(e);
  ensureFont(href);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', e.palette.nav.slice(0, 7));
  if (remember) {
    try { localStorage.setItem(LS_KEY, JSON.stringify({ id: e.id, vars, card: e.card, family: e.family, font: href })); } catch { /* ignore */ }
  }
}

const loaded = new Set<string>();
export function ensureFont(href: string) {
  if (loaded.has(href) || document.querySelector(`link[data-font="${CSS.escape(href)}"]`)) { loaded.add(href); return; }
  loaded.add(href);
  const l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = href; l.dataset.font = href;
  document.head.appendChild(l);
}

export function storedThemeId(): string | null {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || 'null')?.id ?? null; } catch { return null; }
}
