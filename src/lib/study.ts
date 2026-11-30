// Come, Follow Me: resolve the official weekly lesson and the app's suggested daily reading.
import { CFM_BOOKS, CFM_WEEKS, type CfmWeek } from '../data/cfm';
import { addDays, diffDays } from './time';

export const GL = 'https://www.churchofjesuschrist.org/study';
export const CFM_LANDING = `${GL}/come-follow-me?lang=eng`;

/** Monday (YYYY-MM-DD) of the week containing `day`. Lessons run Monday–Sunday. */
export function mondayOf(day: string): string {
  const dow = new Date(day + 'T12:00:00Z').getUTCDay(); // 0 = Sun
  return addDays(day, dow === 0 ? -6 : 1 - dow);
}

export function weekFor(day: string): CfmWeek | null {
  const mon = mondayOf(day);
  return CFM_WEEKS.find((w) => w.start === mon) ?? null;
}

export type Segment = { book: string; chapter: number; from: number; to: number; verses: number };
export type Passage = { label: string; segments: Segment[]; url: string };

const chapterUrl = (s: Segment) => {
  const b = CFM_BOOKS[s.book];
  const whole = s.from === 1 && s.to === s.verses;
  return `${GL}/scriptures/${b.col}/${b.code}/${s.chapter}?lang=eng${whole ? '' : `&id=p${s.from}-p${s.to}#p${s.from}`}`;
};
const segLabel = (s: Segment) => `${s.book} ${s.chapter}${s.from === 1 && s.to === s.verses ? '' : `:${s.from}–${s.to}`}`;

/** "Micah 1–3", "Micah 6:7–16; 7; Nahum 1:1–7" */
function passageLabel(segs: Segment[]): string {
  const parts: string[] = [];
  let i = 0;
  while (i < segs.length) {
    const s = segs[i];
    const whole = (x: Segment) => x.from === 1 && x.to === x.verses;
    let j = i;
    while (whole(segs[i]) && j + 1 < segs.length && whole(segs[j + 1]) && segs[j + 1].book === s.book && segs[j + 1].chapter === segs[j].chapter + 1) j++;
    const prevBook = i > 0 ? segs[i - 1].book : null;
    const name = prevBook === s.book ? '' : `${s.book} `;
    parts.push(j > i ? `${name}${s.chapter}–${segs[j].chapter}` : `${name}${segLabel(s).slice(s.book.length + 1)}`);
    i = j + 1;
  }
  return parts.join('; ');
}

/** Split a week's chapters into 7 balanced daily readings (by verse count). */
export function dailyPassages(week: CfmWeek): Passage[] {
  if (!week.chapters.length) return [];
  const total = week.chapters.reduce((a, c) => a + c[2], 0);
  const days = Math.min(7, total);
  const target = total / days;
  const out: Segment[][] = [];
  let cur: Segment[] = [], curN = 0, done = 0;
  for (const [book, chapter, verses] of week.chapters) {
    let v = 1;
    while (v <= verses) {
      const remainingDays = days - out.length;
      const goal = remainingDays <= 1 ? Infinity : target * (out.length + 1) - done;
      const take = Math.max(1, Math.min(verses - v + 1, Math.round(goal - curN)));
      // Prefer finishing a chapter when we're close to the goal.
      const rest = verses - v + 1;
      const n = rest - take <= 4 ? rest : take;
      cur.push({ book, chapter, from: v, to: v + n - 1, verses });
      curN += n; v += n;
      if (curN >= goal - 2 && out.length < days - 1) { out.push(cur); done += curN; cur = []; curN = 0; }
    }
  }
  if (cur.length) out.push(cur);
  return out.map((segs) => ({ segments: segs, label: passageLabel(segs), url: chapterUrl(segs[0]) }));
}

/** Day index within the lesson week (Mon = 0). */
export const dayIndex = (day: string) => diffDays(day, mondayOf(day));

const QUESTIONS = [
  'What do these verses teach us about Jesus Christ?',
  'Which verse stood out to you tonight, and why?',
  'What is one thing we could do differently this week because of what we read?',
  'How have we seen the Lord’s mercy in our marriage lately?',
  'What does this passage invite us to repent of, keep, or start?',
  'If we taught one idea from this to someone else, what would it be?',
  'Where do you see a promise from the Lord in these verses?',
  'What question does this reading raise for you?',
  'How does this connect to our covenants?',
  'What feeling did you have while reading, and what might it mean?',
  'Which person in this reading do you relate to most?',
  'What would it look like to live this more fully at home?',
];
export function questionFor(day: string, passageIdx: number): string {
  const seed = diffDays(day, '2025-01-06') + passageIdx * 5;
  return QUESTIONS[((seed % QUESTIONS.length) + QUESTIONS.length) % QUESTIONS.length];
}

/** Next scheduled week after `day` (for "next lesson starts…" messages). */
export function nextWeekAfter(day: string): CfmWeek | null {
  return CFM_WEEKS.find((w) => w.start > day) ?? null;
}
