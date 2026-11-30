import {
  LEVEL_THRESHOLDS, METER_MAX, TIERS,
} from '../config';
import { addDays, today, weekStart } from './time';

// ---------- Meter ----------------------------------------------------

export type DailyWarmth = { day: string; warmth: number; hearts: number };

export function tierIndex(warmth: number): number {
  let i = 0;
  TIERS.forEach((t, idx) => { if (warmth >= t.min) i = idx; });
  return i;
}

/** Shared warmth celebrates accumulated effort; rest days never subtract progress. */
export function computeWarmth(days: DailyWarmth[], now = today()): number {
  return Math.min(METER_MAX, days.reduce((total, row) => total + (row.day <= now && row.hearts > 0 ? row.warmth : 0), 0));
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

/** No relationship score or penalty for a quiet day. */
export function coolingHint(_warmth: number, _heartToday: boolean): string {
  return 'Every little act counts. Rest days never take progress away.';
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
export function isHalved(_c: SelfCount): boolean {
  return false;
}

export function warmthFor(points: number, _halved: boolean): number {
  return points;
}
