// The + button: save a date idea, leave a note, add a photo, or log a heart.
import { useEffect, useState } from 'react';
import { Sheet } from './ui';
import { CameraIcon, CartIcon, HeartIcon, ListIcon, NoteIcon, StarIcon } from './Icons';
import { IdeaForm } from '../screens/Plans';
import { MemoryForm } from '../screens/Memories';
import { nav } from '../lib/together';

type Mode = 'menu' | 'idea' | 'note' | 'photo';

export default function QuickAdd({ open, onClose, onLogHeart }: { open: boolean; onClose: () => void; onLogHeart: () => void }) {
  const [mode, setMode] = useState<Mode>('menu');
  useEffect(() => { if (open) setMode('menu'); }, [open]);
  const opts: [Mode | 'heart' | 'groceries' | 'chores', string, string, typeof HeartIcon][] = [
    ['idea', 'Save a date idea', 'For a future night', StarIcon],
    ['note', 'Leave a note', 'They’ll see it on Today', NoteIcon],
    ['photo', 'Add a photo', 'Straight into Memories', CameraIcon],
    ['heart', 'Log a heart', 'Something you did for each other', HeartIcon],
    ['groceries', 'Add groceries', 'Your shared shopping list', CartIcon],
    ['chores', 'Add a chore or ritual', 'Set up a shared routine', ListIcon],
  ];
  const title = mode === 'menu' ? 'Add' : mode === 'idea' ? 'Save a date idea' : mode === 'note' ? 'Leave a note' : 'Add a photo';
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      {mode === 'menu' && (
        <div className="grid grid-cols-2 gap-3 pb-2">
          {opts.map(([k, label, sub, Icon]) => (
            <button key={k} onClick={() => (k === 'heart' ? (onClose(), setTimeout(onLogHeart, 200)) : k === 'groceries' || k === 'chores' ? (onClose(), nav(k === 'chores' ? 'chores/add' : 'groceries')) : setMode(k))}
              className="card flex min-h-28 flex-col items-start gap-2 text-left active:scale-[0.98]">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-pink/15 text-pink"><Icon size={20} /></span>
              <span className="font-semibold leading-tight">{label}</span>
              <span className="text-xs text-sub">{sub}</span>
            </button>
          ))}
        </div>
      )}
      {mode === 'idea' && <IdeaForm onDone={() => { onClose(); nav('plans'); }} />}
      {mode === 'note' && <MemoryForm kind="note" onDone={() => onClose()} />}
      {mode === 'photo' && <MemoryForm kind="photo" onDone={(id) => { onClose(); nav(`memories/${id}`); }} />}
      {mode !== 'menu' && <button className="mt-3 min-h-11 w-full text-sm text-sub" onClick={() => setMode('menu')}>Back</button>}
    </Sheet>
  );
}
