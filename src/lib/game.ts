import {
  COOLING_FLOOR, COOLING_PER_DAY, EFFORT_FACTOR, EFFORT_GAP, LEVEL_THRESHOLDS, METER_MAX, TIERS,
  TOP_TIER_COOLING_MULTIPLIER,
} from '../config';
import { addDays, today, weekStart } from './time';

// ---------- Meter ----------------------------------------------------

export type DailyWarmth = { day: string; warmth: number; hearts: number };

export function tierIndex(warmth: number): number {
  let i = 0;
  TIERS.forEach((t, idx) => { if (warmth >= t.min) i = idx; });
  return i;
}

/**
 * Replays every day from the first heart to today.
 * Each day: add that day's warmth (cap 400). Each *finished* day with zero
 * hearts cools by 10 (20 in the top tier), never below the floor.
 */
export function computeWarmth(days: DailyWarmth[], now = today()): number {
  if (!days.length) return 0;
  const byDay = new Map(days.map((d) => [d.day, d]));
  let w = 0;
  for (let d = days[0].day; d <= now; d = addDays(d, 1)) {
    const row = byDay.get(d);
    if (row && row.hearts > 0) {
      w = Math.min(METER_MAX, w + row.warmth);
    } else if (d < now && w > COOLING_FLOOR) {
      const top = tierIndex(w) === TIERS.length - 1;
      const cool = COOLING_PER_DAY * (top ? TOP_TIER_COOLING_MULTIPLIER : 1);
      w = Math.max(COOLING_FLOOR, w - cool);
    }
  }
  return w;
}

export function meterInfo(warmth: number) {
  const idx = tierIndex(warmth);
  const tier = TIERS[idx];
  const next = TIERS[idx + 1];
  const floor = tier.min;
  const ceil = next ? next.min : METER_MAX;
  const progress = ceil === floor ? 1 : (warmth - floor) / (ceil - floor);
  return { idx, name: tier.name, next: next?.name, progress: Math.min(1, progress), toNext: next ? next.min - warmth : 0 };
}

/** Friendly hint about when cooling happens next. No guilt. */
export function coolingHint(warmth: number, heartToday: boolean): string {
  if (warmth < COOLING_FLOOR) return 'No cooling down here. Every heart counts.';
  if (warmth === COOLING_FLOOR) return 'Resting at the floor. It can’t cool any lower.';
  if (heartToday) return 'Warm through tomorrow. Cools in 2 days without a heart.';
  return 'Cools a little after tonight without a heart.';
}

// ---------- Level ----------------------------------------------------

export function levelInfo(xp: number) {
  let level = 1;
  LEVEL_THRESHOLDS.forEach((t, i) => { if (xp >= t) level = i + 1; });
  const cur = LEVEL_THRESHOLDS[level - 1];
  // Past the table: keep adding the last gap.
  const lastGap = LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1] - LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 2];
  let next = LEVEL_THRESHOLDS[level];
  if (next === undefined) {
    const extra = Math.floor((xp - cur) / lastGap);
    level += extra;
    next = cur + (extra + 1) * lastGap;
    return { level, xp, next, progress: (xp - (next - lastGap)) / lastGap };
  }
  return { level, xp, next, progress: (xp - cur) / (next - cur) };
}

// ---------- Streak ---------------------------------------------------

/**
 * Consecutive days with a together entry. Today counts once logged, and
 * not logging yet today never breaks it. One single missed day per week
 * (Sun–Sat) is covered by an automatic freeze.
 */
export function computeStreak(days: Set<string>, now = today()) {
  const usedWeeks = new Set<string>();
  let d = days.has(now) ? now : addDays(now, -1);
  let streak = 0;
  for (let guard = 0; guard < 4000; guard++) {
    if (days.has(d)) { streak++; d = addDays(d, -1); continue; }
    const wk = weekStart(d);
    if (streak >= 0 && !usedWeeks.has(wk) && days.has(addDays(d, -1))) {
      usedWeeks.add(wk);
      d = addDays(d, -1);
      continue;
    }
    break;
  }
  if (streak === 0) usedWeeks.clear();
  return { streak, doneToday: days.has(now), freezeUsedThisWeek: usedWeeks.has(weekStart(now)) };
}

// ---------- Both-effort rule -------------------------------------------

export type SelfCount = { me: number; partner: number };

/** Whether a self-logged heart from "me" should count at half warmth. */
export function isHalved(c: SelfCount): boolean {
  return c.me - c.partner >= EFFORT_GAP;
}

export function warmthFor(points: number, halved: boolean): number {
  return halved ? Math.max(1, Math.round(points * EFFORT_FACTOR)) : points;
}
