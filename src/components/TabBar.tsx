// One bottom nav for every theme: same labels, same positions, same behavior. Styled by theme tokens.
import { motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import { HomeIcon, HeartIcon, SunIcon, ListIcon } from './Icons';
import { useTheme } from '../themes/ThemeProvider';

export type Tab = 'today' | 'plans' | 'more' | 'hearts';

const CalendarHeart = ({ size = 24 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /><path d="M12 18.2s-3-1.8-3-3.6c0-1 .8-1.6 1.6-1.6.6 0 1.1.4 1.4.9.3-.5.8-.9 1.4-.9.8 0 1.6.6 1.6 1.6 0 1.8-3 3.6-3 3.6z" fill="currentColor" stroke="none" />
  </svg>
);

export default function TabBar({ tab, onTab, onPlus }: { tab: Tab; onTab: (t: Tab) => void; onPlus: () => void }) {
  const { edition } = useTheme();
  const item = (t: Tab, label: string, Icon: (p: { size?: number }) => React.ReactNode) => (
    <button onClick={() => onTab(t)} aria-current={tab === t ? 'page' : undefined}
      className={`theme-nav-item flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold tracking-wide ${tab === t ? "is-active" : ""}`}
      style={{ color: tab === t ? 'var(--t-nav-active)' : 'var(--t-nav-ink)' }}>
      <Icon size={24} />
      <span>{label}</span>
    </button>
  );
  return createPortal(
    <nav className="tg-nav theme-nav safe-bottom fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[480px]" data-family={edition.family}
      style={{ background: 'var(--t-nav)', borderTop: '1px solid color-mix(in srgb, var(--t-nav-ink) 25%, transparent)' }}>
      <div className="mx-auto flex max-w-[480px] items-center px-2 pt-1.5 pb-1">
        {item('hearts', 'Home', HomeIcon)}
        {item('today', 'Today', SunIcon)}
        <div className="flex flex-1 justify-center">
          <motion.button onClick={onPlus} aria-label="Quick add"
            className="theme-heart-button flex min-h-[52px] w-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold"
            style={{ color: 'var(--t-nav-ink)' }}>
            <HeartIcon size={24} filled={false} /><span>Heart</span>
          </motion.button>
        </div>
        {item('plans', 'Dates', CalendarHeart)}
        {item('more', 'Our Life', ListIcon)}
      </div>
    </nav>,
    document.body,
  );
}
