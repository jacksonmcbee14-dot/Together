// Every Supabase query lives in this file.
import { supabase } from './supabase';
import type { Stage } from '../config';
import { EFFORT_WINDOW_DAYS } from '../config';
import { dayStartISO, addDays, today, weekStart } from './time';
import type { DailyWarmth } from './game';

export type Profile = { id: string; name: string; couple_id: string | null; last_seen_at: string; created_at: string };
export type Couple = { id: string; code: string; stage: Stage; created_by: string; created_at: string };
export type HeartKind = 'action' | 'appreciation' | 'felt' | 'chore' | 'challenge';
export type Heart = {
  id: string; couple_id: string; doer_id: string; logged_by: string; kind: HeartKind;
  action_key: string | null; label: string; points: number; warmth: number; note: string | null;
  ref_heart_id: string | null; created_at: string;
};
export type TogetherDay = { id: string; couple_id: string; day: string; note: string | null; created_by: string; created_at: string };
export type Chore = { id: string; couple_id: string; name: string; assignee_id: string | null; points: number; times_per_week: number; created_at: string };
export type ChoreCheck = { id: string; couple_id: string; chore_id: string; week_start: string; done_by: string; heart_id: string | null; created_at: string };
export type Reward = { couple_id: string; user_id: string; title: string; target: number; updated_at: string };
export type ChallengeProgress = { couple_id: string; week_start: string; progress: number; completed_at: string | null };
export type GroceryItem = { id: string; couple_id: string; name: string; qty: string | null; checked: boolean; added_by: string | null; created_at: string; checked_at: string | null };

function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

// ---------- Auth ------------------------------------------------------

export async function signUp(name: string, email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { name } } });
  if (error) throw error;
  if (!data.session) {
    // Email confirmation is still on in Supabase; try signing in anyway.
    const r = await supabase.auth.signInWithPassword({ email, password });
    if (r.error) throw new Error('Check your email to confirm, or turn off email confirmation in Supabase.');
  }
}
export async function signIn(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}
export const signOut = () => supabase.auth.signOut();

// ---------- Profile & couple --------------------------------------------

export async function getProfile(uid: string): Promise<Profile | null> {
  return must(await supabase.from('profiles').select('*').eq('id', uid).maybeSingle());
}
export async function getMembers(coupleId: string): Promise<Profile[]> {
  return must(await supabase.from('profiles').select('*').eq('couple_id', coupleId).order('created_at'));
}
export async function getCouple(coupleId: string): Promise<Couple | null> {
  return must(await supabase.from('couples').select('*').eq('id', coupleId).maybeSingle());
}
export async function createCouple(): Promise<Couple> {
  return must(await supabase.rpc('create_couple')) as Couple;
}
export async function joinCouple(code: string): Promise<Couple> {
  return must(await supabase.rpc('join_couple', { join_code: code })) as Couple;
}
export async function setStage(coupleId: string, stage: Stage) {
  must(await supabase.from('couples').update({ stage }).eq('id', coupleId));
}
export async function updateName(uid: string, name: string) {
  must(await supabase.from('profiles').update({ name }).eq('id', uid));
}
export async function markSeen(uid: string) {
  must(await supabase.from('profiles').update({ last_seen_at: new Date().toISOString() }).eq('id', uid));
}

// ---------- Hearts ----------------------------------------------------

export async function getRecentHearts(coupleId: string): Promise<Heart[]> {
  // Enough history for the feed, the week, and the 7-day effort window.
  const since = dayStartISO(addDays(weekStart(), -EFFORT_WINDOW_DAYS));
  return must(
    await supabase.from('hearts').select('*').eq('couple_id', coupleId).gte('created_at', since)
      .order('created_at', { ascending: false }).limit(1000),
  );
}
export async function getDaily(): Promise<DailyWarmth[]> {
  const rows = must(await supabase.rpc('couple_daily')) as { day: string; warmth: number; hearts: number }[];
  return rows.map((r) => ({ day: r.day, warmth: Number(r.warmth), hearts: Number(r.hearts) }));
}
export async function getXp(): Promise<number> {
  return Number(must(await supabase.rpc('couple_xp')));
}
export type NewHeart = Omit<Heart, 'id' | 'created_at'>;
export async function insertHeart(h: NewHeart): Promise<Heart> {
  return must(await supabase.from('hearts').insert(h).select().single());
}
export async function deleteHeart(id: string) {
  must(await supabase.from('hearts').delete().eq('id', id));
}

// ---------- Together days ----------------------------------------------

export async function getTogetherDays(coupleId: string): Promise<TogetherDay[]> {
  return must(await supabase.from('together_days').select('*').eq('couple_id', coupleId).order('day', { ascending: false }).limit(1000));
}
export async function addTogetherDay(coupleId: string, uid: string, note: string | null) {
  const res = await supabase.from('together_days').insert({ couple_id: coupleId, day: today(), note, created_by: uid }).select().single();
  if (res.error && res.error.code === '23505') return null; // partner already logged today
  return must(res);
}

// ---------- Chores ----------------------------------------------------

export async function getChores(coupleId: string): Promise<Chore[]> {
  return must(await supabase.from('chores').select('*').eq('couple_id', coupleId).order('created_at'));
}
export async function saveChore(c: Partial<Chore> & { couple_id: string; name: string }) {
  if (c.id) return must(await supabase.from('chores').update(c).eq('id', c.id).select().single());
  return must(await supabase.from('chores').insert(c).select().single());
}
export async function deleteChore(id: string) {
  must(await supabase.from('chores').delete().eq('id', id));
}
export async function getChoreChecks(coupleId: string): Promise<ChoreCheck[]> {
  return must(await supabase.from('chore_checks').select('*').eq('couple_id', coupleId).eq('week_start', weekStart()));
}
export async function addChoreCheck(c: Omit<ChoreCheck, 'id' | 'created_at'>) {
  return must(await supabase.from('chore_checks').insert(c).select().single());
}
export async function deleteChoreCheck(id: string) {
  must(await supabase.from('chore_checks').delete().eq('id', id));
}

// ---------- Rewards & challenge ----------------------------------------

export async function getRewards(coupleId: string): Promise<Reward[]> {
  return must(await supabase.from('rewards').select('*').eq('couple_id', coupleId));
}
export async function saveReward(r: Omit<Reward, 'updated_at'>) {
  must(await supabase.from('rewards').upsert({ ...r, updated_at: new Date().toISOString() }));
}
export async function getChallenge(coupleId: string): Promise<ChallengeProgress | null> {
  return must(await supabase.from('challenge_progress').select('*').eq('couple_id', coupleId).eq('week_start', weekStart()).maybeSingle());
}
export async function saveChallenge(p: ChallengeProgress) {
  must(await supabase.from('challenge_progress').upsert(p));
}

// ---------- Groceries -------------------------------------------------

export async function getGroceries(coupleId: string): Promise<GroceryItem[]> {
  return must(await supabase.from('grocery_items').select('*').eq('couple_id', coupleId).order('created_at'));
}
export async function addGroceries(items: { couple_id: string; name: string; qty: string | null; added_by: string }[]) {
  if (!items.length) return [];
  return must(await supabase.from('grocery_items').insert(items).select());
}
export async function setGroceryChecked(id: string, checked: boolean) {
  must(await supabase.from('grocery_items').update({ checked, checked_at: checked ? new Date().toISOString() : null }).eq('id', id));
}
export async function deleteGrocery(id: string) {
  must(await supabase.from('grocery_items').delete().eq('id', id));
}
export async function clearChecked(coupleId: string) {
  must(await supabase.from('grocery_items').delete().eq('couple_id', coupleId).eq('checked', true));
}

// ---------- Favorite meals ---------------------------------------------

export async function getFavorites(coupleId: string): Promise<string[]> {
  const rows = must(await supabase.from('favorite_meals').select('meal_id').eq('couple_id', coupleId));
  return rows.map((r: { meal_id: string }) => r.meal_id);
}
export async function setFavorite(coupleId: string, mealId: string, on: boolean) {
  if (on) must(await supabase.from('favorite_meals').upsert({ couple_id: coupleId, meal_id: mealId }));
  else must(await supabase.from('favorite_meals').delete().eq('couple_id', coupleId).eq('meal_id', mealId));
}

// ---------- Realtime --------------------------------------------------

const TABLES = ['hearts', 'together_days', 'chores', 'chore_checks', 'rewards', 'challenge_progress', 'grocery_items', 'favorite_meals', 'couples', 'profiles'] as const;
export type RealtimeTable = (typeof TABLES)[number];

export function subscribeCouple(
  coupleId: string,
  onChange: (table: RealtimeTable, event: 'INSERT' | 'UPDATE' | 'DELETE', row: Record<string, unknown>) => void,
) {
  const ch = supabase.channel(`couple-${coupleId}`);
  for (const table of TABLES) {
    const filter = table === 'couples' ? `id=eq.${coupleId}` : `couple_id=eq.${coupleId}`;
    ch.on('postgres_changes', { event: '*', schema: 'public', table, filter }, (p) => {
      const row = (p.eventType === 'DELETE' ? p.old : p.new) as Record<string, unknown>;
      onChange(table, p.eventType as 'INSERT' | 'UPDATE' | 'DELETE', row);
    });
  }
  ch.subscribe();
  return () => { supabase.removeChannel(ch); };
}

// ---------- Per-user preferences (private to each user) -------------------

export type Prefs = { user_id: string; theme: string | null; favorite_themes: string[] };
export async function getPrefs(uid: string): Promise<Prefs | null> {
  return must(await supabase.from('user_prefs').select('*').eq('user_id', uid).maybeSingle());
}
export async function savePrefs(uid: string, p: { theme: string; favorite_themes: string[] }) {
  must(await supabase.from('user_prefs').upsert({ user_id: uid, ...p, updated_at: new Date().toISOString() }));
}
