import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import * as api from '../lib/api';
import type { Chore, ChoreCheck, Couple, GroceryItem, Heart, Profile, Reward, ChallengeProgress, TogetherDay, RealtimeTable } from '../lib/api';
import {
  ACTIONS, APPRECIATION_BONUS, CHALLENGES, CHALLENGE_POINTS, DEFAULT_REWARDS, DEFAULT_REWARD_TARGET, DEFAULT_STAGE,
  EFFORT_WINDOW_DAYS, FALLBACK_REWARD, FELT_IT_BONUS, TAKE_OVER_CHORE, TIERS, type ActionDef,
} from '../config';
import { computeStreak, computeWarmth, isHalved, levelInfo, meterInfo, tierIndex, warmthFor, type DailyWarmth } from '../lib/game';
import { addDays, dayOf, dayStartISO, today, weekNumber, weekStart } from '../lib/time';
import { buzz } from '../lib/haptics';

export type Celebration =
  | { type: 'tier'; tier: number }
  | { type: 'reward'; name: string; title: string; mine: boolean }
  | { type: 'challenge'; title: string };

export type Toast = { id: string; heart: Heart; summary?: number };

type LogOpts = { doerId: string; action: ActionDef; note?: string | null; kind?: 'action' | 'chore' };

type Store = ReturnType<typeof useStoreValue>;
const Ctx = createContext<Store | null>(null);

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('StoreProvider missing');
  return v;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const value = useStoreValue();
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** A read-only visual preview. All sample records are local and never sent to Supabase. */
export function VisualPreviewProvider({ children }: {children: ReactNode}) {
  const base=useStore();
  const stamp = new Date().toISOString();
  const me:Profile={id:'preview-a',name:'Alex',couple_id:'preview',last_seen_at:stamp,created_at:stamp};
  const partner:Profile={...me,id:'preview-b',name:'Sam'};
  const sample:Store={
    ...base, uid:me.id, me, partner, members:[me,partner], partnerName:partner.name,
    coupleId:'preview', couple:null, warmth:340, meter:meterInfo(340),level:levelInfo(4820),xp:4820,
    streak:{streak:12,doneToday:true,freezeUsedThisWeek:false},
    hearts:[{id:'preview-heart',couple_id:'preview',doer_id:me.id,logged_by:partner.id,kind:'appreciation',action_key:null,label:'Made dinner together',points:5,warmth:5,note:'Thank you for making dinner tonight.',ref_heart_id:null,created_at:stamp}],
    togetherDays:[{id:'preview-together',couple_id:'preview',day:base.day,note:'A little time together',created_by:me.id,created_at:stamp}],
    chores:['Dishes','Take out the trash','Feed the cats'].map((name,i)=>({id:'preview-chore-'+i,couple_id:'preview',name,assignee_id:i===0?me.id:partner.id,points:3,times_per_week:1,created_at:stamp,freq:'daily',days:[],owner:'person',next_assignee_id:null,once_on:null,archived:false})),
    nameOf:(id)=>id===me.id?me.name:partner.name, colorOf:(id)=>id===me.id?'pink':'orange',
    weeklyCount:()=>3, rewardFor:(id)=>({couple_id:'preview',user_id:id,title:'Movie night',target:5,updated_at:stamp}),
    checksFor:()=>[],myHeartsHalved:false,
  };
  return <Ctx.Provider value={sample}>{children}</Ctx.Provider>;
}

function lsGet(k: string) { try { return localStorage.getItem(k); } catch { return null; } }
function lsSet(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* ignore */ } }

function useStoreValue() {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [recovering, setRecovering] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [members, setMembers] = useState<Profile[]>([]);
  const [couple, setCouple] = useState<Couple | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  const [hearts, setHearts] = useState<Heart[]>([]);
  const [daily, setDaily] = useState<DailyWarmth[]>([]);
  const [xp, setXp] = useState(0);
  const [togetherDays, setTogetherDays] = useState<TogetherDay[]>([]);
  const [chores, setChores] = useState<Chore[]>([]);
  const [checks, setChecks] = useState<ChoreCheck[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [challenge, setChallenge] = useState<ChallengeProgress | null>(null);
  const [groceries, setGroceries] = useState<GroceryItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  // v3
  const [customIdeas, setCustomIdeas] = useState<api.CustomIdea[]>([]);
  const [rounds, setRounds] = useState<api.DateRound[]>([]);
  const [savedIdeas, setSavedIdeas] = useState<api.SavedIdea[]>([]);
  const [plans, setPlans] = useState<api.Plan[]>([]);
  const [secrets, setSecrets] = useState<api.PlanSecret[]>([]);
  const [memories, setMemories] = useState<api.Memory[]>([]);
  const [memoryNotes, setMemoryNotes] = useState<api.MemoryNote[]>([]);
  const [studyDays, setStudyDays] = useState<api.StudyDay[]>([]);
  const [studyNotes, setStudyNotes] = useState<api.StudyNote[]>([]);
  const [choreDone, setChoreDone] = useState<api.ChoreDone[]>([]);
  const [choreMoves, setChoreMoves] = useState<api.ChoreMove[]>([]);
  const [prefs, setPrefs] = useState<api.Prefs | null>(null);

  const [toasts, setToasts] = useState<Toast[]>([]);
  const [celebrations, setCelebrations] = useState<Celebration[]>([]);
  const [day, setDay] = useState(today());

  const uid = session?.user.id ?? null;
  const coupleId = couple?.id ?? null;

  // ---------- Auth ----------
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setAuthReady(true); });
    const { data } = supabase.auth.onAuthStateChange((event, s) => { setSession(s); if (event === 'PASSWORD_RECOVERY') setRecovering(true); if (event === 'SIGNED_OUT') setRecovering(false); });
    return () => data.subscription.unsubscribe();
  }, []);

  // Roll over at midnight / when the app comes back to the foreground.
  useEffect(() => {
    const tick = () => setDay(today());
    const id = setInterval(tick, 60_000);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', tick); };
  }, []);

  // ---------- Loaders ----------
  const loadProfile = useCallback(async () => {
    if (!uid) { setProfile(null); setCouple(null); setMembers([]); setLoading(false); return; }
    const p = await api.getProfile(uid);
    setProfile(p);
    if (p?.couple_id) {
      const [c, m] = await Promise.all([api.getCouple(p.couple_id), api.getMembers(p.couple_id)]);
      setCouple(c); setMembers(m);
    } else { setCouple(null); setMembers([]); setLoading(false); }
    return p;
  }, [uid]);

  const loaders = useMemo(() => {
    if (!coupleId) return null;
    return {
      hearts: async () => {
        const [h, d, x] = await Promise.all([api.getRecentHearts(coupleId), api.getDaily(), api.getXp()]);
        setHearts(h); setDaily(d); setXp(x);
      },
      together_days: async () => setTogetherDays(await api.getTogetherDays(coupleId)),
      chores: async () => setChores(await api.getChores(coupleId)),
      chore_checks: async () => setChecks(await api.getChoreChecks(coupleId)),
      rewards: async () => setRewards(await api.getRewards(coupleId)),
      challenge_progress: async () => setChallenge(await api.getChallenge(coupleId)),
      grocery_items: async () => setGroceries(await api.getGroceries(coupleId)),
      favorite_meals: async () => setFavorites(await api.getFavorites(coupleId)),
      couples: async () => setCouple(await api.getCouple(coupleId)),
      profiles: async () => setMembers(await api.getMembers(coupleId)),
      custom_ideas: async () => setCustomIdeas(await api.v3.customIdeas(coupleId)),
      date_rounds: async () => setRounds(await api.v3.rounds(coupleId)),
      saved_ideas: async () => setSavedIdeas(await api.v3.saved(coupleId)),
      plans: async () => { const [p, sc] = await Promise.all([api.v3.plans(coupleId), api.v3.mySecrets()]); setPlans(p); setSecrets(sc); },
      memories: async () => setMemories(await api.v3.memories(coupleId)),
      memory_notes: async () => setMemoryNotes(await api.v3.memoryNotes(coupleId)),
      study_days: async () => setStudyDays(await api.v3.studyDays(coupleId)),
      study_notes: async () => setStudyNotes(await api.v3.studyNotes(coupleId)),
      chore_done: async () => setChoreDone((await api.v3.choreDone(coupleId)).map((d) => ({ ...d, done_day: dayOf(d.created_at) }))),
      chore_moves: async () => setChoreMoves(await api.v3.choreMoves(coupleId)),
    } satisfies Record<RealtimeTable, () => Promise<void>>;
  }, [coupleId]);

  useEffect(() => {
    setLoading(true); setLoadError('');
    loadProfile().catch(() => { setLoadError('Could not connect to Together. Check your connection and try again.'); setLoading(false); });
  }, [loadProfile, uid, retryCount]);

  const loadPrefs = useCallback(async () => { if (uid) setPrefs(await api.getPrefs(uid)); }, [uid]);
  const loadAll = useCallback(async (initial = false) => {
    if (!loaders) return;
    const results = await Promise.allSettled([...Object.entries(loaders).filter(([name]) => !initial || (name !== 'couples' && name !== 'profiles')).map(([, f]) => f()), loadPrefs()]);
    if (results.some((r) => r.status === 'rejected')) throw new Error('Some information could not be refreshed.');
  }, [loaders, loadPrefs]);
  const patchPrefs = async (p: Partial<api.Prefs>) => {
    if (!uid) return;
    setPrefs((x) => ({ ...(x ?? { user_id: uid, theme: null, favorite_themes: [] }), ...p }));
    await api.patchPrefs(uid, p);
  };

  // Initial load + unseen hearts
  const seenRef = useRef(false);
  useEffect(() => {
    if (!loaders || !uid) return;
    let cancelled = false;
    (async () => {
      await loadAll(true);
      if (cancelled) return;
      setLoading(false);
    })().catch((e) => { if (!cancelled) { console.error(e); setLoadError('Some information could not be loaded. Please try again.'); setLoading(false); } });
    return () => { cancelled = true; };
  }, [loaders, uid, loadAll, retryCount]);

  // Show hearts the partner sent while the app was closed (once per load).
  useEffect(() => {
    if (seenRef.current || loading || !uid || !profile || !coupleId) return;
    seenRef.current = true;
    const since = profile.last_seen_at;
    const unseen = hearts
      .filter((h) => h.logged_by !== uid && h.created_at > since && !(h.kind === 'challenge' && h.doer_id !== uid))
      .sort((a, b) => a.created_at.localeCompare(b.created_at));
    if (unseen.length > 3) {
      const last = unseen[unseen.length - 1];
      setToasts([{ id: 'summary', heart: last, summary: unseen.length }]);
    } else if (unseen.length) {
      setToasts(unseen.map((h) => ({ id: h.id, heart: h })));
    }
    api.markSeen(uid).catch(() => {});
  }, [loading, uid, profile, coupleId, hearts]);

  // Reload everything when the day or week rolls over, or the app returns.
  const lastDay = useRef(day);
  useEffect(() => {
    if (lastDay.current === day) return;
    lastDay.current = day;
    if (loaders) loadAll().catch(() => {});
  }, [day, loaders, loadAll]);

  // Catch up after a meaningful background interval; realtime covers short tab switches.
  useEffect(() => {
    let hiddenAt = document.visibilityState === 'hidden' ? Date.now() : 0;
    const onVis = () => { if (document.visibilityState === 'hidden') hiddenAt = Date.now(); else if (loaders && Date.now() - hiddenAt > 30_000) loadAll().catch(() => {}); };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [loaders, loadAll]);

  // ---------- Realtime ----------
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  useEffect(() => {
    if (!coupleId || !loaders || !uid) return;
    return api.subscribeCouple(coupleId, (table, event, row) => {
      clearTimeout(timers.current[table]);
      timers.current[table] = setTimeout(() => { loaders[table]().catch(() => {}); }, 150);
      if (table === 'hearts' && event === 'INSERT') {
        const h = row as unknown as Heart;
        if (h.logged_by !== uid && !(h.kind === 'challenge' && h.doer_id !== uid)) {
          setToasts((t) => [...t, { id: h.id, heart: h }]);
          buzz([20, 40, 20]);
          api.markSeen(uid).catch(() => {});
        }
      }
    });
  }, [coupleId, loaders, uid]);

  // ---------- Derived ----------
  const me = members.find((m) => m.id === uid) ?? profile;
  const partner = members.find((m) => m.id !== uid) ?? null;
  const stage = couple?.stage ?? DEFAULT_STAGE;
  const actions = ACTIONS[stage];

  const warmth = useMemo(() => computeWarmth(daily, day), [daily, day]);
  const meter = meterInfo(warmth);
  const level = levelInfo(xp);
  const heartToday = daily.some((d) => d.day === day && d.hearts > 0);

  const togetherSet = useMemo(() => new Set(togetherDays.map((t) => t.day)), [togetherDays]);
  const streak = useMemo(() => computeStreak(togetherSet, day), [togetherSet, day]);

  const weekStartIso = dayStartISO(weekStart(day));
  const weekHearts = hearts.filter((h) => h.created_at >= weekStartIso);
  const weeklyCount = (id: string) => weekHearts.filter((h) => h.doer_id === id && h.kind !== 'felt').length;

  const selfCounts = useMemo(() => {
    const since = dayStartISO(addDays(day, -(EFFORT_WINDOW_DAYS - 1)));
    const self = hearts.filter((h) => h.created_at >= since && h.doer_id === h.logged_by && (h.kind === 'action' || h.kind === 'chore'));
    const count = (id: string | null) => (id ? self.filter((h) => h.doer_id === id).length : 0);
    return { me: count(uid), partner: count(partner?.id ?? null) };
  }, [hearts, day, uid, partner?.id]);
  const myHeartsHalved = !!partner && isHalved(selfCounts);

  const rewardFor = (id: string, name: string): Reward => {
    const r = rewards.find((x) => x.user_id === id);
    if (r) return r;
    const first = name.trim().split(/\s+/)[0]?.toLowerCase() ?? '';
    return { couple_id: coupleId ?? '', user_id: id, title: DEFAULT_REWARDS[first] ?? FALLBACK_REWARD, target: DEFAULT_REWARD_TARGET, updated_at: '' };
  };

  const challengeDef = CHALLENGES[((weekNumber(day) % CHALLENGES.length) + CHALLENGES.length) % CHALLENGES.length];

  // Pink for whoever created the couple, orange for the other.
  const colorOf = (id: string | null | undefined) => (couple && id === couple.created_by ? 'pink' : 'orange') as 'pink' | 'orange';
  const nameOf = (id: string | null | undefined) => members.find((m) => m.id === id)?.name ?? (id === uid ? me?.name ?? 'You' : 'Partner');
  const partnerName = partner?.name ?? 'your partner';

  // ---------- Celebrations (tier up, reward earned) ----------
  useEffect(() => {
    if (loading || !coupleId) return;
    const key = `tg-tier-${coupleId}`;
    const prev = lsGet(key);
    const cur = tierIndex(warmth);
    if (prev !== null && cur > Number(prev)) setCelebrations((c) => [...c, { type: 'tier', tier: cur }]);
    lsSet(key, String(cur));
  }, [warmth, loading, coupleId]);

  useEffect(() => {
    if (loading || !coupleId) return;
    for (const m of members) {
      const r = rewardFor(m.id, m.name);
      const key = `tg-reward-${coupleId}-${weekStart(day)}-${m.id}`;
      if (weeklyCount(m.id) >= r.target && !lsGet(key)) {
        lsSet(key, '1');
        setCelebrations((c) => [...c, { type: 'reward', name: m.name, title: r.title, mine: m.id === uid }]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hearts, rewards, members, loading, coupleId, day]);

  // ---------- Actions ----------
  const afterHeart = async () => { await loaders?.hearts(); };

  const logHeart = async ({ doerId, action, note, kind = 'action' }: LogOpts) => {
    if (!uid || !coupleId) return;
    const self = doerId === uid;
    const points = self ? action.points : action.points + APPRECIATION_BONUS;
    const warmthAdd = self ? warmthFor(points, !!partner && isHalved(selfCounts)) : points;
    const h = await api.insertHeart({
      couple_id: coupleId, doer_id: doerId, logged_by: uid, kind: self ? kind : 'appreciation',
      action_key: action.key, label: action.label, points, warmth: warmthAdd, note: note?.trim() || null, ref_heart_id: null,
    });
    setHearts((x) => [h, ...x]);
    buzz(30);
    afterHeart();
    return h;
  };

  const feltIt = async (heart: Heart) => {
    if (!uid || !coupleId) return;
    try {
      const h = await api.insertHeart({
        couple_id: coupleId, doer_id: heart.doer_id, logged_by: uid, kind: 'felt', action_key: heart.action_key,
        label: heart.label, points: FELT_IT_BONUS, warmth: FELT_IT_BONUS, note: null, ref_heart_id: heart.id,
      });
      setHearts((x) => [h, ...x]);
      buzz(20);
      afterHeart();
    } catch (e) {
      if (!String(e).includes('duplicate')) throw e;
    }
  };

  const canFeel = (h: Heart) =>
    !!uid && h.logged_by !== uid && h.doer_id !== uid && h.kind !== 'felt' && h.kind !== 'challenge';
  const hasFelt = (h: Heart) => hearts.some((x) => x.kind === 'felt' && x.ref_heart_id === h.id && x.logged_by === uid);

  const logTogether = async (note: string) => {
    if (!uid || !coupleId) return;
    const r = await api.addTogetherDay(coupleId, uid, note.trim() || null);
    buzz([30, 30, 60]);
    await loaders?.together_days();
    return r;
  };

  const checksFor = (choreId: string) => checks.filter((c) => c.chore_id === choreId);

  const checkChore = async (chore: Chore) => {
    if (!uid || !coupleId) return;
    const takeOver = chore.assignee_id && chore.assignee_id !== uid;
    const action: ActionDef = takeOver
      ? { key: TAKE_OVER_CHORE.key, label: `${TAKE_OVER_CHORE.label}: ${chore.name}`, points: TAKE_OVER_CHORE.points }
      : { key: 'chore', label: chore.name, points: chore.points };
    const h = await logHeart({ doerId: uid, action, kind: 'chore' });
    await api.addChoreCheck({ couple_id: coupleId, chore_id: chore.id, week_start: weekStart(day), done_by: uid, heart_id: h?.id ?? null });
    await loaders?.chore_checks();
  };

  const uncheckChore = async (chore: Chore) => {
    const mine = checksFor(chore.id).filter((c) => c.done_by === uid).sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
    if (!mine) return false;
    await api.deleteChoreCheck(mine.id);
    if (mine.heart_id) await api.deleteHeart(mine.heart_id).catch(() => {});
    await Promise.all([loaders?.chore_checks(), loaders?.hearts()]);
    return true;
  };

  const bumpChallenge = async (delta: 1 | -1) => {
    if (!uid || !coupleId) return;
    const cur = challenge ?? { couple_id: coupleId, week_start: weekStart(day), progress: 0, completed_at: null };
    if (cur.completed_at) return;
    const progress = Math.max(0, Math.min(challengeDef.target, cur.progress + delta));
    const done = progress >= challengeDef.target;
    const next = { ...cur, progress, completed_at: done ? new Date().toISOString() : null };
    setChallenge(next);
    await api.saveChallenge(next);
    if (done) {
      for (const m of members) {
        await api.insertHeart({
          couple_id: coupleId, doer_id: m.id, logged_by: uid, kind: 'challenge', action_key: 'challenge',
          label: `Challenge: ${challengeDef.title}`, points: CHALLENGE_POINTS, warmth: CHALLENGE_POINTS, note: null, ref_heart_id: null,
        });
      }
      setCelebrations((c) => [...c, { type: 'challenge', title: challengeDef.title }]);
      buzz([40, 40, 80]);
      afterHeart();
    } else buzz(15);
  };

  const dismissToast = (id: string) => setToasts((t) => t.filter((x) => x.id !== id));
  const dismissCelebration = () => setCelebrations((c) => c.slice(1));

  return {
    // session
    session, authReady, recovering, finishRecovery: () => setRecovering(false), uid, loading, loadError, retryLoad: () => setRetryCount((n) => n + 1), profile, members, me, partner, partnerName, couple, coupleId, stage, actions,
    reloadProfile: loadProfile, reloaders: loaders,
    // data
    hearts, togetherDays, chores, checks, rewards, groceries, favorites, challenge, challengeDef, day,
    // derived
    warmth, meter, level, xp, heartToday, streak, weeklyCount, myHeartsHalved, tierName: (i: number) => TIERS[i].name,
    rewardFor, colorOf, nameOf, checksFor, canFeel, hasFelt,
    // actions
    logHeart, feltIt, logTogether, checkChore, uncheckChore, bumpChallenge,
    setGroceries, setFavorites, setChores,
    // v3
    customIdeas, rounds, savedIdeas, plans, secrets, memories, memoryNotes, studyDays, studyNotes, choreDone, choreMoves, prefs,
    setRounds, setPlans, setStudyDays, setChoreDone, setSavedIdeas, setMemories, setMemoryNotes, patchPrefs, loadPrefs,
    // overlays
    toasts, dismissToast, celebrations, dismissCelebration, setCelebrations,
    dayOf,
  };
}
