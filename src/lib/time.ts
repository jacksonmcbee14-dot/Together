import { TIMEZONE } from '../config';

// All "days" are YYYY-MM-DD strings on the America/Denver calendar.

const dayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit' });

export function dayOf(d: Date | string): string {
  return dayFmt.format(typeof d === 'string' ? new Date(d) : d);
}

export function today(): string {
  return dayOf(new Date());
}

/** Add n days to a YYYY-MM-DD string (calendar math, no timezone drift). */
export function addDays(day: string, n: number): string {
  const d = new Date(day + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function diffDays(a: string, b: string): number {
  return Math.round((Date.parse(a + 'T12:00:00Z') - Date.parse(b + 'T12:00:00Z')) / 86400000);
}

/** The Sunday that starts the week containing `day`. */
export function weekStart(day: string = today()): string {
  const dow = new Date(day + 'T12:00:00Z').getUTCDay(); // 0 = Sunday
  return addDays(day, -dow);
}

/** A stable week number (weeks since Sunday 1970-01-04). */
export function weekNumber(day: string = today()): number {
  return Math.floor(diffDays(weekStart(day), '1970-01-04') / 7);
}

/** UTC instant when the Denver day `day` starts (handles DST). */
export function dayStartISO(day: string): string {
  // Try offsets -6 and -7; pick the one whose Denver date matches.
  for (const off of [6, 7]) {
    const guess = new Date(`${day}T${String(off).padStart(2, '0')}:00:00Z`);
    if (dayOf(guess) === day && dayOf(new Date(guess.getTime() - 3600_000)) !== day) return guess.toISOString();
  }
  return new Date(`${day}T07:00:00Z`).toISOString();
}

export function timeAgo(iso: string): string {
  const s = Math.max(0, (Date.now() - Date.parse(iso)) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  const d = Math.floor(s / 86400);
  if (d === 1) return 'yesterday';
  if (d < 7) return `${d}d ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: TIMEZONE });
}
