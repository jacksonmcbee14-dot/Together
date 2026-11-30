import { motion } from 'framer-motion';
import { CartIcon, HomeIcon, ListIcon, PlusIcon, TrophyIcon } from './Icons';
import { useTheme } from '../themes/ThemeProvider';

export type Tab = 'home' | 'chores' | 'groceries' | 'weekly';

export default function TabBar({ tab, onTab, onPlus }: { tab: Tab; onTab: (t: Tab) => void; onPlus: () => void }) {
  const { vocab, edition } = useTheme();
  const short = (s: string) => (s.length > 11 ? s.split(' ').slice(-1)[0] : s);
  const item = (t: Tab, label: string, Icon: typeof HomeIcon) => (
    <button onClick={() => onTab(t)} className="flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-semibold uppercase tracking-wider"
      style={{ color: tab === t ? 'var(--t-nav-active)' : 'var(--t-nav-ink)' }}>
      <Icon size={23} />
      <span className="max-w-[72px] truncate">{short(label)}</span>
    </button>
  );
  return (
    <nav className="tg-nav safe-bottom fixed inset-x-0 bottom-0 z-30 backdrop-blur-xl" data-family={edition.family}
      style={{ background: 'var(--t-nav)', borderTop: '1px solid color-mix(in srgb, var(--t-nav-ink) 25%, transparent)' }}>
      <div className="mx-auto flex max-w-[480px] items-center px-2 pt-1.5 pb-1">
        {item('home', vocab.home, HomeIcon)}
        {item('chores', vocab.chores, ListIcon)}
        <div className="flex flex-1 justify-center">
          <motion.button whileTap={{ scale: 0.88 }} onClick={onPlus} aria-label={vocab.log}
            className="tg-plus -mt-7 flex h-16 w-16 items-center justify-center rounded-full bg-pink text-on-accent"
            style={{ boxShadow: '0 8px 30px -4px color-mix(in srgb, var(--t-accent) 70%, transparent), 0 0 0 4px var(--t-bg)' }}>
            <PlusIcon size={30} />
          </motion.button>
        </div>
        {item('groceries', vocab.groceries, CartIcon)}
        {item('weekly', vocab.weekly, TrophyIcon)}
      </div>
    </nav>
  );
}
