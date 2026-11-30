// More: every other part of Together, one tap away.
import { useStore } from '../state/store';
import { BookIcon, CalendarIcon, CartIcon, ChevronIcon, GearIcon, HeartIcon, ListIcon, TrophyIcon } from '../components/Icons';
import { ScreenHeader } from '../components/ui';
import { nav } from '../lib/together';
import { useStudyToday } from './Study';
import { useOccurrencesToday } from './Chores';

export default function More() {
  const s = useStore();
  const study = useStudyToday();
  const chores = useOccurrencesToday().filter((o) => !o.done).length;
  const rows: [string, string, string, typeof HeartIcon][] = [
    ['calendar', 'Our week', 'Dates, routines & chores in one place', CalendarIcon],
    ['chores', 'Chores', chores ? `${chores} due today` : 'All caught up', ListIcon],
    ['study', 'Come, Follow Me', study.done ? 'Studied today' : study.week ? `“${study.week.title}”` : 'Tonight’s study', BookIcon],
    ['memories', 'Our memories', 'Your dates, notes and photos', HeartIcon],
    ['groceries', 'Groceries & meals', `${s.groceries.filter((g) => !g.checked).length} on the list`, CartIcon],
    ['weekly', 'Rewards & challenge', s.challengeDef.title, TrophyIcon],
    ['settings', 'Settings & themes', 'Theme, reminders, your names', GearIcon],
  ];
  return (
    <div className="space-y-4">
      <ScreenHeader title="Our Life" />
      <div className="card !p-1">
        {rows.map(([to, label, sub, Icon]) => (
          <button key={to} onClick={() => nav(to)} className="flex min-h-16 w-full items-center gap-3 border-b border-line px-3 text-left last:border-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pink/15 text-pink"><Icon size={20} /></span>
            <span className="min-w-0 flex-1"><span className="block font-semibold">{label}</span><span className="block truncate text-sm text-sub">{sub}</span></span>
            <ChevronIcon size={16} className="rotate-180 text-sub" />
          </button>
        ))}
      </div>
    </div>
  );
}
