// Shared helpers for Today / Plans / Memories.
import { useEffect, useState } from 'react';
import { DATE_IDEAS, type DateIdea } from '../data/dateIdeas';
import type { CustomIdea } from './api';
import { TIMEZONE } from '../config';
import { addDays, dayOf, diffDays, today } from './time';

export const customToIdea = (c: CustomIdea): DateIdea => ({
  id: `c:${c.id}`, title: c.title, blurb: c.blurb, cost: c.cost, minutes: c.minutes, place: c.place, energy: c.energy, quick: c.quick, custom: true,
});
export function allIdeas(custom: CustomIdea[]): DateIdea[] { return [...DATE_IDEAS, ...custom.map(customToIdea)]; }
export function ideaById(id: string | null | undefined, custom: CustomIdea[]): DateIdea | null {
  if (!id) return null;
  return allIdeas(custom).find((i) => i.id === id) ?? null;
}

const timeFmt = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: TIMEZONE });
export const timeOf = (iso: string) => timeFmt.format(new Date(iso)).replace(':00', '').replace(' ', ' ');

/** "tonight", "tomorrow", "Friday", or "Fri, Dec 12" (Denver calendar). */
export function dayWord(iso: string, evening = true): string {
  const d = dayOf(iso), t = today();
  const n = diffDays(d, t);
  if (n === 0) return evening ? 'tonight' : 'today';
  if (n === 1) return 'tomorrow';
  if (n > 1 && n < 7) return new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' });
  return new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
}
export const prettyDay = (day: string) => new Date(day + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });

// ---------- Surprise hints ----------
// Stored as small codes so the sentence can be rebuilt anywhere: ready | dress:warm | bring:… | eat:before|there | note:…
export const DRESS = ['casual', 'warm', 'nice', 'active', 'comfy'] as const;
export function hintSentence(plannerName: string, at: string | null, hints: string[]): string {
  const when = at ? (dayWord(at) === 'tonight' ? 'tonight' : `for ${dayWord(at)}`) : 'soon';
  const parts: string[] = [];
  for (const h of hints) {
    const [k, ...rest] = h.split(':'); const v = rest.join(':');
    if (k === 'ready' && at) parts.push(`be ready at ${timeOf(at)}`);
    if (k === 'dress') parts.push(v === 'nice' ? 'dress up a little' : v === 'active' ? 'wear clothes you can move in' : `dress ${v}`);
    if (k === 'bring' && v) parts.push(`bring ${v}`);
    if (k === 'eat') parts.push(v === 'before' ? 'eat beforehand' : 'come hungry');
  }
  const note = hints.find((h) => h.startsWith('note:'))?.slice(5);
  let s = `${plannerName} planned something ${when}.`;
  if (parts.length) {
    const list = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
    s += ` ${list.charAt(0).toUpperCase()}${list.slice(1)}.`;
  }
  if (note) s += ` ${note}`;
  return s;
}

// ---------- Drafts (survive backing out / switching apps) ----------
export function useDraft<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void, () => void] {
  const k = `tg-draft:${key}`;
  const [v, setV] = useState<T>(() => {
    try { const raw = localStorage.getItem(k); return raw ? (JSON.parse(raw) as T) : initial; } catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } }, [k, v]);
  const clear = () => { try { localStorage.removeItem(k); } catch { /* ignore */ } };
  return [v, setV, clear];
}

export const nav = (route: string) => {
  if (location.hash === `#/${route}`) document.getElementById('root')?.scrollTo({ top: 0 });
  else location.hash = `#/${route}`;
};

export const isPast = (iso: string | null) => !!iso && new Date(iso).getTime() < Date.now();
export const yesterday = () => addDays(today(), -1);
