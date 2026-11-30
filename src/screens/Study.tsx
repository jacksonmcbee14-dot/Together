// Daily Come, Follow Me study for the couple.
import { useMemo, useState } from 'react';
import { useStore } from '../state/store';
import * as api from '../lib/api';
import { CFM_LANDING, dailyPassages, dayIndex, mondayOf, nextWeekAfter, questionFor, weekFor } from '../lib/study';
import { addDays } from '../lib/time';
import { ErrorText, ScreenHeader, Sheet } from '../components/ui';
import { BookIcon, CheckIcon, ChevronIcon } from '../components/Icons';
import { nav, prettyDay, useDraft, yesterday } from '../lib/together';
import { buzz } from '../lib/haptics';

export function useStudyToday() {
  const s = useStore();
  const day = s.day;
  const week = weekFor(day);
  const passages = useMemo(() => (week ? dailyPassages(week) : []), [week]);
  const row = s.studyDays.find((d) => d.day === day);
  const idx = row?.passage ?? Math.min(dayIndex(day), Math.max(0, passages.length - 1));
  const passage = passages[idx] ?? null;
  const done = !!row?.done_by;
  const lastNight = s.studyNotes.filter((n) => n.day === yesterday() && n.user_id !== s.uid);
  const check = async (on: boolean) => {
    if (!s.coupleId || !s.uid) return;
    const next = { couple_id: s.coupleId, day, passage: row?.passage ?? null, done_by: on ? s.uid : null, done_at: on ? new Date().toISOString() : null };
    s.setStudyDays((x) => [next, ...x.filter((d) => d.day !== day)]);
    await api.v3.setStudy(next);
    if (on) buzz([15, 30, 15]);
  };
  return { day, week, passages, idx, passage, row, done, check, lastNight, question: questionFor(day, idx) };
}

export default function Study() {
  const s = useStore();
  const st = useStudyToday();
  const [showQ, setShowQ] = useState(false);
  const [choose, setChoose] = useState(false);
  const [note, setNote, clearNote] = useDraft(`study-note:${st.day}`, '');
  const [noteSaved, setNoteSaved] = useState(false);
  const [err, setErr] = useState('');
  const next = !st.week ? nextWeekAfter(st.day) : null;
  const choosePassage = async (i: number) => {
    if (!s.coupleId) return;
    const r = { couple_id: s.coupleId, day: st.day, passage: i, done_by: st.row?.done_by ?? null, done_at: st.row?.done_at ?? null };
    s.setStudyDays((x) => [r, ...x.filter((d) => d.day !== st.day)]);
    await api.v3.setStudy(r); setChoose(false);
  };
  const saveNote = async () => {
    if (!s.coupleId || !s.uid || !note.trim()) return;
    try { await api.v3.addStudyNote({ couple_id: s.coupleId, user_id: s.uid, day: st.day, body: note.trim() }); await s.reloaders?.study_notes(); clearNote(); setNote(''); setNoteSaved(true); }
    catch (e) { setErr(String(e)); }
  };
  const mon = mondayOf(st.day);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(mon, i));
  const todaysNotes = s.studyNotes.filter((n) => n.day === st.day);
  return (
    <div className="space-y-4">
      <button onClick={() => nav('today')} className="-ml-2 flex min-h-11 items-center gap-1 text-sm font-semibold" style={{ color: 'var(--t-bg-sub)' }}><ChevronIcon size={18} /> Today</button>
      <ScreenHeader title="Come, Follow Me" />

      {st.lastNight.length > 0 && (
        <div className="card">
          {st.lastNight.map((n) => <p key={n.id} className="text-sub2"><b className="text-ink">Last night {s.nameOf(n.user_id)} {n.body.trim().endsWith('?') ? 'asked' : 'wrote'}:</b> “{n.body}”</p>)}
        </div>
      )}

      {st.week ? (
        <div className="card space-y-1">
          <p className="label">This week · official lesson</p>
          <p className="text-sm text-sub">{st.week.dates}</p>
          <h2 className="display text-[26px] leading-tight">“{st.week.title}”</h2>
          <p className="font-semibold text-sub2">{st.week.refs}</p>
          <a className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-pink" href={st.week.url} target="_blank" rel="noopener">Open the lesson in Gospel Library →</a>
        </div>
      ) : (
        <div className="card space-y-2">
          <p className="label">This week</p>
          <p className="font-semibold">This week’s lesson isn’t in Together’s schedule yet.</p>
          <p className="text-sm text-sub2">
            Together’s schedule comes from the official Come, Follow Me manuals and has no entry for the week of {prettyDay(mondayOf(st.day))}.
            {next ? ` The next scheduled lesson starts ${prettyDay(next.start)}.` : ' The next year’s manual may not be added yet.'} You can still find the current lesson in Gospel Library.
          </p>
          <a className="btn btn-pink w-full" href={CFM_LANDING} target="_blank" rel="noopener">Open Come, Follow Me in Gospel Library</a>
        </div>
      )}

      {st.week && (
        <div className="card space-y-3">
          <p className="label">Together’s daily reading</p>
          {st.passage ? (
            <>
              <p className="display text-[22px] leading-tight">{st.passage.label}</p>
              <p className="text-xs text-sub">A suggested piece of this week’s reading. Not part of the official schedule.</p>
              <button className="text-sm font-semibold text-pink underline-offset-4 hover:underline" onClick={() => setChoose(true)}>Choose another passage</button>
            </>
          ) : <p className="text-sub2">This week’s lesson is a special one. Read it together in Gospel Library.</p>}
          <div className="space-y-2 pt-1">
            <a className="btn btn-pink w-full" href={st.passage?.url ?? st.week.url} target="_blank" rel="noopener"><BookIcon size={18} /> Read in Gospel Library</a>
            <button className="btn btn-ghost w-full" onClick={() => setShowQ((x) => !x)}>Discuss one question</button>
            {showQ && <p className="rounded-xl bg-ink/5 p-3 text-[17px]">{st.question}</p>}
            {st.done ? (
              <div className="flex items-center gap-3 rounded-xl bg-pink/15 px-3 py-2.5">
                <CheckIcon size={20} className="text-pink" />
                <span className="flex-1 text-sm font-semibold">Studied together · checked by {s.nameOf(st.row?.done_by)}</span>
                <button className="min-h-11 px-2 text-sm text-sub" onClick={() => st.check(false)}>Undo</button>
              </div>
            ) : <button className="btn btn-orange min-h-12 w-full" onClick={() => st.check(true)}><CheckIcon size={18} /> We studied together</button>}
          </div>
        </div>
      )}
      {!st.week && !st.done && <button className="btn btn-orange min-h-12 w-full" onClick={() => st.check(true)}><CheckIcon size={18} /> We studied together</button>}
      {!st.week && st.done && <button className="btn btn-ghost w-full" onClick={() => st.check(false)}>Studied ✓ · Undo</button>}

      {st.done && (
        <div className="card space-y-2">
          <p className="label">A thought or question (optional)</p>
          {todaysNotes.map((n) => <p key={n.id} className="text-sm text-sub2"><b>{s.nameOf(n.user_id)}:</b> {n.body}</p>)}
          {noteSaved ? <p className="text-sm text-sub">Saved. {s.partnerName} will see it tomorrow.</p> : (
            <>
              <textarea className="input min-h-20" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Something you want to remember or ask about" />
              <ErrorText>{err}</ErrorText>
              <button className="btn btn-ghost w-full" disabled={!note.trim()} onClick={saveNote}>Save it</button>
            </>
          )}
        </div>
      )}

      <div className="card">
        <p className="label mb-2">This week</p>
        <div className="grid grid-cols-7 gap-1 text-center">
          {weekDays.map((d) => {
            const on = s.studyDays.some((x) => x.day === d && x.done_by);
            return (
              <div key={d}>
                <p className="text-[11px] text-sub">{new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'narrow', timeZone: 'UTC' })}</p>
                <span className={`mx-auto mt-1 flex h-8 w-8 items-center justify-center rounded-full ${on ? 'bg-pink text-on-accent' : d === st.day ? 'border-2 border-pink' : 'border border-line'}`}>{on && <CheckIcon size={14} />}</span>
              </div>
            );
          })}
        </div>
        <button className="mt-3 min-h-11 w-full text-sm font-semibold text-pink" onClick={() => nav('settings')}>Study reminder settings</button>
      </div>

      <Sheet open={choose} onClose={() => setChoose(false)} title="Choose a passage">
        <div className="space-y-2 pb-2">
          {st.passages.map((p, i) => (
            <button key={i} onClick={() => choosePassage(i)} className={`card flex w-full items-center justify-between !py-3 text-left ${i === st.idx ? '!border-pink' : ''}`}>
              <span><span className="block text-xs text-sub">Day {i + 1}</span><span className="font-semibold">{p.label}</span></span>
              {i === st.idx && <CheckIcon size={18} className="text-pink" />}
            </button>
          ))}
        </div>
      </Sheet>
    </div>
  );
}
