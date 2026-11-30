// Chore occurrences: which chores are due on a given local day, and who they belong to.
import type { Chore, ChoreDone, ChoreMove } from './api';
import { addDays, weekStart } from './time';

export type Occurrence = {
  chore: Chore;
  occ: string;          // occurrence key (stored in chore_done.occ)
  due: string;          // effective due day (after any reschedule)
  assignedTo: string | null; // null = either of us
  done: ChoreDone | null;
  overdue: boolean;
};

const dow = (day: string) => new Date(day + 'T12:00:00Z').getUTCDay();

/** Original due day for an occurrence key, or null if the chore has no occurrence today. */
function baseOccurrence(c: Chore, day: string): { occ: string; due: string } | null {
  switch (c.freq) {
    case 'daily': return { occ: day, due: day };
    case 'weekdays': return c.days.includes(dow(day)) ? { occ: day, due: day } : null;
    case 'weekly': {
      const ws = weekStart(day);
      const target = c.days.length ? c.days[0] : 6; // default Saturday
      return { occ: `w:${ws}`, due: addDays(ws, target) };
    }
    case 'once': return c.once_on ? { occ: 'once', due: c.once_on } : null;
  }
  return null;
}

export function assigneeOf(c: Chore): string | null {
  if (c.owner === 'person') return c.assignee_id;
  if (c.owner === 'alternate') return c.next_assignee_id ?? c.assignee_id;
  return null;
}

/** Everything relevant for `day`: due today, overdue (weekly/one-time/moved), or done today. */
export function occurrencesFor(day: string, chores: Chore[], done: ChoreDone[], moves: ChoreMove[]): Occurrence[] {
  const out: Occurrence[] = [];
  const doneBy = new Map(done.map((d) => [`${d.chore_id}|${d.occ}`, d]));
  const moved = new Map(moves.map((m) => [`${m.chore_id}|${m.occ}`, m.to_day]));
  for (const c of chores) {
    if (c.archived) continue;
    const seen = new Set<string>();
    const push = (occ: string, due: string) => {
      const key = `${c.id}|${occ}`;
      if (seen.has(key)) return;
      seen.add(key);
      const d = doneBy.get(key) ?? null;
      const eff = moved.get(key) ?? due;
      if (d) { if (d.created_at && d.done_day === day) out.push({ chore: c, occ, due: eff, assignedTo: d.assigned_to, done: d, overdue: false }); return; }
      if (eff > day) return;
      // Daily/weekday chores don't pile up: only today's (or one explicitly moved to today).
      if ((c.freq === 'daily' || c.freq === 'weekdays') && eff < day) return;
      out.push({ chore: c, occ, due: eff, assignedTo: assigneeOf(c), done: null, overdue: eff < day });
    };
    const base = baseOccurrence(c, day);
    if (base) push(base.occ, base.due);
    // Occurrences someone moved to (or before) today.
    for (const m of moves) if (m.chore_id === c.id && m.to_day <= day && m.to_day >= addDays(day, -7)) push(m.occ, m.to_day);
    // Done today but no longer "due" (e.g. weekly chore done early).
    for (const d of done) if (d.chore_id === c.id && d.done_day === day) push(d.occ, day);
  }
  return out;
}

/** Upcoming occurrences in the next `n` days (for the Chores screen). */
export function upcoming(from: string, n: number, chores: Chore[], moves: ChoreMove[]): { day: string; chore: Chore; occ: string }[] {
  const out: { day: string; chore: Chore; occ: string }[] = [];
  const moved = new Map(moves.map((m) => [`${m.chore_id}|${m.occ}`, m.to_day]));
  for (let i = 1; i <= n; i++) {
    const day = addDays(from, i);
    for (const c of chores) {
      if (c.archived) continue;
      const b = baseOccurrence(c, day);
      if (!b) continue;
      const eff = moved.get(`${c.id}|${b.occ}`) ?? b.due;
      if (eff === day) out.push({ day, chore: c, occ: b.occ });
    }
  }
  return out;
}

export function freqLabel(c: Pick<Chore, 'freq' | 'days' | 'once_on'>): string {
  const W = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  switch (c.freq) {
    case 'daily': return 'Every day';
    case 'weekdays': return c.days.length ? c.days.slice().sort().map((d) => W[d]).join(', ') : 'Pick days';
    case 'weekly': return `Weekly${c.days.length ? ` · by ${W[c.days[0]]}` : ''}`;
    case 'once': return c.once_on ? `Once · ${new Date(c.once_on + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })}` : 'Once';
  }
  return '';
}
