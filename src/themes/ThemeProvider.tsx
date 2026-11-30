import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import { applyToDocument, getEdition, getFamily, storedThemeId, vocabOf, DEFAULT_THEME } from './registry';
import type { Edition, Family, Vocab } from './types';
import * as api from '../lib/api';

type ThemeCtx = {
  edition: Edition;
  family: Family;
  vocab: Vocab;
  /** The saved (applied) theme id, even while previewing another */
  savedId: string;
  previewId: string | null;
  setTheme: (id: string) => void;
  startPreview: (id: string) => void;
  endPreview: () => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  reducedMotion: boolean;
};

const Ctx = createContext<ThemeCtx | null>(null);
export const useTheme = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('ThemeProvider missing');
  return v;
};

const FAV_KEY = 'tg-theme-favs';
const readFavs = (): string[] => { try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch { return []; } };

export function ThemeProvider({ uid, children }: { uid: string | null; children: ReactNode }) {
  const [savedId, setSavedId] = useState<string>(() => storedThemeId() ?? DEFAULT_THEME);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>(readFavs);
  const [reducedMotion, setReduced] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

  useEffect(() => {
    const m = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(m.matches);
    m?.addEventListener?.('change', on);
    return () => m?.removeEventListener?.('change', on);
  }, []);

  // Pull the account-level preference when signed in (it wins over this device's copy).
  useEffect(() => {
    if (!uid) return;
    let alive = true;
    api.getPrefs(uid).then((p) => {
      if (!alive || !p) return;
      if (p.theme) setSavedId(p.theme);
      if (p.favorite_themes) {
        setFavorites(p.favorite_themes);
        try { localStorage.setItem(FAV_KEY, JSON.stringify(p.favorite_themes)); } catch { /* ignore */ }
      }
    }).catch(() => {});
    return () => { alive = false; };
  }, [uid]);

  const activeId = previewId ?? savedId;
  const edition = getEdition(activeId);
  useLayoutEffect(() => { applyToDocument(edition, !previewId); }, [edition, previewId]);

  const persist = useCallback((theme: string, favs: string[]) => {
    if (uid) api.savePrefs(uid, { theme, favorite_themes: favs }).catch(() => {});
  }, [uid]);

  const setTheme = useCallback((id: string) => {
    setPreviewId(null);
    setSavedId(id);
    persist(id, favorites);
  }, [persist, favorites]);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((f) => {
      const next = f.includes(id) ? f.filter((x) => x !== id) : [...f, id];
      try { localStorage.setItem(FAV_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      persist(savedId, next);
      return next;
    });
  }, [persist, savedId]);

  const value = useMemo<ThemeCtx>(() => ({
    edition, family: getFamily(edition.family), vocab: vocabOf(edition), savedId, previewId,
    setTheme, startPreview: setPreviewId, endPreview: () => setPreviewId(null), favorites, toggleFavorite, reducedMotion,
  }), [edition, savedId, previewId, setTheme, favorites, toggleFavorite, reducedMotion]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
