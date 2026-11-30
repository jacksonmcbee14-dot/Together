import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTheme } from '../themes/ThemeProvider';
import { allFamilies, asset, editionsOf, ensureFont, fontHref, FEATURED, getEdition, CLASSIC_THEME } from '../themes/registry';
import type { Edition, Family } from '../themes/types';
import { ChevronIcon, CheckIcon, StarIcon } from '../components/Icons';
import { Segmented } from '../components/ui';
import { ThemeScene } from '../themes/ThemeScene';
import { buzz } from '../lib/haptics';

type Tab = 'featured' | 'favorites' | 'all';

export default function ThemeGallery({ onBack, onPreview }: { onBack: () => void; onPreview: () => void }) {
  const { savedId } = useTheme();
  const [tab, setTab] = useState<Tab>('featured');
  const [family, setFamily] = useState<Family | null>(null);
  const current = getEdition(savedId);

  // Load display fonts for what's on screen (only while browsing the gallery).
  useEffect(() => {
    const list = family ? editionsOf(family.id) : tab === 'all' ? allFamilies().map((f) => editionsOf(f.id)[0]) : FEATURED.map(getEdition);
    list.forEach((e) => e && ensureFont(fontHref(e)));
  }, [tab, family]);

  return (
    <div className="space-y-5">
      <ThemeScene title={family ? family.name : "Choose your world"} subtitle={family ? undefined : "Appearance"} right={<button onClick={family ? () => setFamily(null) : onBack} className="btn btn-ghost !px-3" aria-label="Back"><ChevronIcon /></button>} />

      <AnimatePresence mode="wait">
        {family ? (
          <motion.div key={family.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
            <p className="-mt-2 mb-4 text-sm" style={{ color: 'var(--t-bg-sub)' }}>{family.blurb}</p>
            <EditionCarousel editions={editionsOf(family.id)} onPreview={onPreview} />
          </motion.div>
        ) : (
          <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
            <div className="card flex items-center gap-3 !p-3">
              <Thumb e={current} className="h-16 w-16 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-sub">Your current look</p>
                <p className="truncate text-lg font-bold">{current.name}</p>
                <p className="truncate text-xs text-sub">{allFamilies().find((f) => f.id === current.family)?.name}</p>
              </div>
            </div>
            <Segmented value={tab} onChange={setTab} options={[{ key: 'featured', label: 'Featured' }, { key: 'favorites', label: 'Favorites' }, { key: 'all', label: 'All' }]} />
            {tab === 'featured' && <EditionCarousel editions={FEATURED.map(getEdition)} onPreview={onPreview} />}
            {tab === 'favorites' && <Favorites onPreview={onPreview} />}
            {tab === 'all' && <Collections onOpen={setFamily} />}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Thumb({ e, className = '', lazy = false, original = false }: { e: Edition; className?: string; lazy?: boolean; original?: boolean }) {
  const src = original ? e.preview : e.hero?.src ?? (e.id === 'rs-golden' ? 'themes/record-store/turntable-hd.jpg' : e.preview);
  if (!src) {
    return (
      <div className={`flex items-center justify-center overflow-hidden ${className}`} style={{ background: `linear-gradient(135deg, ${e.swatches[0]}, ${e.swatches[1]})` }}>
        <span style={{ fontFamily: `'${e.fonts.logo}'`, color: e.swatches[2], fontSize: 26 }}>T</span>
      </div>
    );
  }
  return <img src={asset(src)} alt="" loading={lazy ? 'lazy' : 'eager'} decoding="async" className={`object-cover ${e.hero?.pixelated && !original ? "pixelated" : ""} ${className}`} style={{objectPosition:e.hero?.focus ?? "center"}}/>;
}

function Swatches({ colors }: { colors: string[] }) {
  return (
    <div className="flex">
      {colors.map((c, i) => <span key={i} className="-ml-1 h-6 w-6 rounded-full border-2 first:ml-0" style={{ background: c, borderColor: 'var(--t-card)' }} />)}
    </div>
  );
}

function Collections({ onOpen }: { onOpen: (f: Family) => void }) {
  return (
    <div className="space-y-4">
      {allFamilies().map((f, i) => {
        const eds = editionsOf(f.id);
        const lead = eds[0];
        return (
          <motion.button key={f.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            onClick={() => { buzz(10); onOpen(f); }}
            className="relative block w-full overflow-hidden rounded-[22px] text-left shadow-[0_12px_30px_-14px_rgba(0,0,0,.7)] active:scale-[0.99]"
            style={{ background: lead.palette.bg }}>
            <div className="relative aspect-[16/10]">
              <Thumb e={lead} lazy className="absolute inset-0 h-full w-full" />
              <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, transparent 35%, ${lead.palette.bg}f2 92%)` }} />
              <div className="absolute inset-x-4 bottom-3">
                <p style={{ fontFamily: `'${lead.fonts.logo}', cursive`, color: lead.palette.bgInk, fontSize: 32, lineHeight: 1.05, textShadow: '0 2px 10px rgba(0,0,0,.5)' }}>{f.name}</p>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <p className="line-clamp-1 text-[13px]" style={{ color: lead.palette.bgSub }}>{f.blurb}</p>
                  <span className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold" style={{ background: lead.palette.accent, color: lead.palette.onAccent }}>{eds.length} {eds.length === 1 ? 'look' : 'editions'}</span>
                </div>
              </div>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}

function Favorites({ onPreview }: { onPreview: () => void }) {
  const { favorites } = useTheme();
  const eds = useMemo(() => favorites.map(getEdition).filter((e, i, a) => a.findIndex((x) => x.id === e.id) === i), [favorites]);
  if (!eds.length) {
    return (
      <div className="card py-10 text-center">
        <StarIcon size={28} className="mx-auto text-orange" />
        <p className="mt-2 font-semibold">No favorites yet</p>
        <p className="mt-1 text-sm text-sub">Tap the star on any edition to keep it here.</p>
      </div>
    );
  }
  return <EditionCarousel editions={eds} onPreview={onPreview} />;
}

function EditionCarousel({ editions, onPreview }: { editions: Edition[]; onPreview: () => void }) {
  return (
    <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2">
      {editions.map((e) => <EditionCard key={e.id} e={e} onPreview={onPreview} />)}
    </div>
  );
}

function EditionCard({ e, onPreview }: { e: Edition; onPreview: () => void }) {
  const { savedId, setTheme, favorites, toggleFavorite, startPreview } = useTheme();
  const [original, setOriginal] = useState(false);
  const active = savedId === e.id;
  const fav = favorites.includes(e.id);
  const fam = allFamilies().find((f) => f.id === e.family)!;
  const p = e.palette;
  return (
    <div className="relative w-[84%] shrink-0 snap-center overflow-hidden rounded-[24px] shadow-[0_16px_34px_-16px_rgba(0,0,0,.8)]"
      style={{ background: p.card, color: p.ink, border: `1px solid ${p.line}` }}>
      <div className="relative aspect-[4/3.2] overflow-hidden" style={{ background: p.bg }}>
        <Thumb e={e} original={original} lazy className="h-full w-full" />
        <button onClick={() => setOriginal(v => !v)} className="absolute bottom-2 left-2 rounded bg-black/75 px-3 py-2 text-xs font-semibold text-white">{original ? "Show app artwork" : "Original reference"}</button>
        {active && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold" style={{ background: p.accent, color: p.onAccent }}>
            <CheckIcon size={12} /> Active
          </span>
        )}
        <button onClick={() => { buzz(10); toggleFavorite(e.id); }} aria-label={fav ? 'Unfavorite' : 'Favorite'}
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full backdrop-blur" style={{ background: '#0007', color: fav ? '#ffc94a' : '#fff' }}>
          <StarIcon filled={fav} />
        </button>
      </div>
      <div className="p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: p.sub }}>{fam.name}</p>
        <p className="mt-1" style={{ fontFamily: `'${e.fonts.logo}', cursive`, fontSize: 28, lineHeight: 1.1, color: p.ink }}>{e.name}</p>
        <p className="mt-2 line-clamp-3 min-h-[3.6em] text-[13px]" style={{ color: p.sub2 }}>{e.description}</p>
        <div className="mt-3"><Swatches colors={e.swatches} /></div>
        <div className="mt-4 flex gap-2">
          <button className="flex min-h-11 flex-1 items-center justify-center rounded-full text-sm font-semibold" style={{ border: `1.5px solid ${p.line}`, color: p.ink }}
            onClick={() => { startPreview(e.id); onPreview(); }}>Live preview</button>
          <button className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full text-sm font-bold disabled:opacity-60"
            style={{ background: p.accent, color: p.onAccent }} disabled={active}
            onClick={() => { buzz([15, 30, 15]); setTheme(e.id); }}>
            {active ? <><CheckIcon size={15} /> Applied</> : 'Apply theme'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function PreviewBar() {
  const { previewId, edition, endPreview, setTheme } = useTheme();
  return (
    <AnimatePresence>
      {previewId && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} className="theme-preview-bar">
          <div className="surface flex items-center gap-2 p-2 pl-4">
            <div className="min-w-0 flex-1">
              <p className="text-[10px] uppercase tracking-[0.18em] text-sub">Previewing · explore any tab</p>
              <p className="truncate text-sm font-bold">{edition.name}</p>
            </div>
            <button className="min-h-11 btn btn-ghost px-3 text-sm" onClick={() => { endPreview(); location.hash = '#/themes'; }}>Back</button>
            <button className="min-h-11 btn btn-pink px-4 text-sm" onClick={() => { setTheme(edition.id); buzz([15, 30, 15]); }}>Apply</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export const RESTORE_CLASSIC = CLASSIC_THEME;
