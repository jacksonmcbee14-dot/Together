import { useStore } from '../state/store';
import { ScreenHeader } from '../components/ui';
import { addDays, dayOf } from '../lib/time';
import { upcoming, occurrencesFor, assigneeOf } from '../lib/chores';
import { nav, prettyDay, timeOf } from '../lib/together';
import { BookIcon, CheckIcon, HeartIcon, ListIcon } from '../components/Icons';

export default function Calendar() {
  const s = useStore();
  const future = upcoming(s.day, 6, s.chores, s.choreMoves);
  const due = occurrencesFor(s.day, s.chores, s.choreDone, s.choreMoves);
  return <div className="space-y-4">
    <ScreenHeader title="Our week" />
    <section className="card space-y-3">
      <p className="display text-2xl">A little Sunday reset</p>
      <p className="text-sm text-sub2">Take five minutes together. Pick a night, plan meals and decide who will do what.</p>
      <div className="grid grid-cols-2 gap-2">
        <button className="btn btn-ghost" onClick={() => nav('plans/new')}>Pick a date</button>
        <button className="btn btn-ghost" onClick={() => nav('groceries/meals')}>Choose meals</button>
        <button className="btn btn-ghost" onClick={() => nav('chores')}>Divide chores</button>
        <button className="btn btn-ghost" onClick={() => nav('checkin')}>Check in</button>
      </div>
    </section>
    {Array.from({length:7},(_,i) => {
      const day = addDays(s.day,i);
      const plans = s.plans.filter(p => p.status === 'planned' && p.at && dayOf(p.at) === day);
      const chores = i === 0 ? due.filter(o => !o.done).map(o => ({chore:o.chore,occ:o.occ,assigned:o.assignedTo})) : future.filter(o => o.day === day && !s.choreDone.some(d => d.chore_id === o.chore.id && d.occ === o.occ)).map(o => ({chore:o.chore,occ:o.occ,assigned:assigneeOf(o.chore)}));
      const studied = s.studyDays.some(d => d.day === day && d.done_by);
      return <section key={day} className="card space-y-2">
        <h2 className="font-semibold">{i === 0 ? 'Today · ' : ''}{prettyDay(day)}</h2>
        {plans.map(p => <button key={p.id} onClick={() => nav(`plans/plan/${p.id}`)} className="flex w-full items-center gap-2 min-h-11 text-left"><HeartIcon size={18} className="text-pink shrink-0" /><span className="flex-1">{p.surprise && !p.revealed_at ? 'Surprise date' : p.title || 'Date night'} <span className="text-xs text-sub">{p.at && timeOf(p.at)}</span></span></button>)}
        {chores.map(o => <button key={o.chore.id+o.occ} onClick={() => nav('chores')} className="flex w-full items-center gap-2 min-h-11 text-left"><ListIcon size={18} className="text-pink shrink-0" /><span className="flex-1">{o.chore.name}<span className="block text-xs text-sub">{o.assigned ? s.nameOf(o.assigned) : 'Either of us'}</span></span></button>)}
        <button onClick={() => nav('study')} className="flex min-h-11 items-center gap-2 w-full text-left">{studied ? <CheckIcon size={18} className="text-good" /> : <BookIcon size={18} className="text-pink" />}<span>Come, Follow Me <span className="text-xs text-sub">{studied ? 'Done' : 'Daily study'}</span></span></button>
        {!plans.length && !chores.length && <p className="text-xs text-sub">No dates or chores scheduled.</p>}
      </section>;
    })}
  </div>;
}
