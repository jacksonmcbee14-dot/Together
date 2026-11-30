import { motion } from 'framer-motion';
import { CartIcon, HomeIcon, ListIcon, PlusIcon, TrophyIcon } from './Icons';

export type Tab = 'home' | 'chores' | 'groceries' | 'weekly';

export default function TabBar({ tab, onTab, onPlus }: { tab: Tab; onTab: (t: Tab) => void; onPlus: () => void }) {
  const item = (t: Tab, label: string, Icon: typeof HomeIcon) => (
    <button onClick={() => onTab(t)} className={`flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-semibold uppercase tracking-wider ${tab === t ? 'text-ink' : 'text-sub/70'}`}>
      <Icon size={23} className={tab === t ? 'text-pink' : ''} />
      {label}
    </button>
  );
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line/80 bg-[#150F2B]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[480px] items-center px-2 pt-1.5 pb-1">
        {item('home', 'Home', HomeIcon)}
        {item('chores', 'Chores', ListIcon)}
        <div className="flex flex-1 justify-center">
          <motion.button whileTap={{ scale: 0.88 }} onClick={onPlus} aria-label="Log a heart"
            className="-mt-7 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-pink to-[#ff7a6b] text-[#1a0d22] shadow-[0_8px_30px_-4px_rgba(255,92,147,0.7)] ring-4 ring-[#150F2B]">
            <PlusIcon size={30} />
          </motion.button>
        </div>
        {item('groceries', 'Groceries', CartIcon)}
        {item('weekly', 'Weekly', TrophyIcon)}
      </div>
    </nav>
  );
}
