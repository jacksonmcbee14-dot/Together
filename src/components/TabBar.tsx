// One bottom nav for every theme: same labels, same positions, same behavior. Styled by theme tokens.
import { motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import { MoreIcon, PlusIcon, StarIcon, SunIcon } from './Icons';
import { useTheme } from '../themes/ThemeProvider';

export type Tab = 'today' | 'plans' | 'memories' | 'more';

const CalendarHeart = ({ size = 24 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /><path d="M12 18.2s-3-1.8-3-3.6c0-1 .8-1.6 1.6-1.6.6 0 1.1.4 1.4.9.3-.5.8-.9 1.4-.9.8 0 1.6.6 1.6 1.6 0 1.8-3 3.6-3 3.6z" fill="currentColor" stroke="none" />
  </svg>
);

export default function TabBar({ tab, onTab, onPlus }: { tab: Tab; onTab: (t: Tab) => void; onPlus: () => void }) {
  const { edition } = useTheme();
  const item = (t: Tab, label: string, Icon: (p: { size?: number }) => React.ReactNode) => (
    <button onClick={() => onTab(t)} aria-current={tab === t ? 'page' : undefined}
      className="flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold tracking-wide"
      style={{ color: tab === t ? 'var(--t-nav-active)' : 'var(--t-nav-ink)' }}>
      <Icon size={24} />
      <span>{label}</span>
    </button>
  );
  return createPortal(
    <nav className="tg-nav safe-bottom fixed inset-x-0 bottom-0 z-30 backdrop-blur-xl" data-family={edition.family}
      style={{ background: 'var(--t-nav)', borderTop: '1px solid color-mix(in srgb, var(--t-nav-ink) 25%, transparent)' }}>
      <div className="mx-auto flex max-w-[480px] items-center px-2 pt-1.5 pb-1">
        {item('today', 'Today', SunIcon)}
        {item('plans', 'Plans', CalendarHeart)}
        <div className="flex flex-1 justify-center">
          <motion.button onClick={onPlus} aria-label="Add a date idea, note or photo"
            className="tg-plus -mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-pink text-on-accent"
            style={{ boxShadow: '0 8px 24px -4px color-mix(in srgb, var(--t-accent) 70%, transparent), 0 0 0 4px var(--t-bg)' }}>
            <PlusIcon size={28} />
          </motion.button>
        </div>
        {item('memories', 'Memories', StarIcon)}
        {item('more', 'More', MoreIcon)}
      </div>
    </nav>,
    document.body,
  );
}
