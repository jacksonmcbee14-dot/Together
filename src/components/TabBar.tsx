import { motion } from 'framer-motion';
import { CartIcon, HomeIcon, ListIcon, PlusIcon, TrophyIcon } from './Icons';
import { useTheme } from '../themes/ThemeProvider';
import { ScrapbookNav } from '../themes/plates/Scrapbook';
import { AmericanaNav } from '../themes/plates/Americana';
import { RecordNav } from '../themes/plates/RecordStore';
import { ParkNav } from '../themes/plates/NationalPark';
import { SpaceNav } from '../themes/plates/SpaceAge';
import { RivieraNav } from '../themes/plates/Riviera';
import { BoardNav } from '../themes/plates/Boards';

export type Tab = 'home' | 'chores' | 'groceries' | 'weekly';

export default function TabBar({ tab, route, onTab, onPlus, onSettings }: { tab: Tab; route?: string; onTab: (t: Tab) => void; onPlus: () => void; onSettings?: () => void }) {
  const { vocab, edition } = useTheme();
  if (['sb-longway', 'rs-afterhours', 'np-outdoors', 'ir-postcards', 'sa-future77', 'us-sunset', 'if-quiet', 'ad-emerald', 'px-player2'].includes(edition.id)) {
    const active = route === 'home' ? 'home' : route === 'weekly' ? 'weekly' : route === 'settings' || route === 'themes' ? 'settings' : 'other';
    return <BoardNav id={edition.id} active={active} onHome={() => onTab('home')} onRewards={() => onTab('weekly')} onChallenges={() => onTab('chores')} onSettings={() => onSettings?.()} />;
  }
  if (edition.id === 'ir-dolce') {
    const active = route === 'home' ? 'home' : route === 'chores' ? 'chores' : route === 'weekly' ? 'weekly' : route === 'groceries' && location.hash.includes('meals') ? 'meals' : 'other';
    return <RivieraNav active={active} onHome={() => onTab('home')} onChores={() => onTab('chores')} onMeals={() => { location.hash = '#/groceries/meals'; }} onRewards={() => onTab('weekly')} onMore={onPlus} />;
  }
  if (edition.id === 'sa-mission') {
    const active = route === 'home' ? 'home' : route === 'weekly' ? 'weekly' : route === 'settings' || route === 'themes' ? 'settings' : 'other';
    return <SpaceNav active={active} onHome={() => onTab('home')} onMissions={() => onTab('weekly')} onLog={onPlus} onRewards={() => onTab('weekly')} onSettings={() => onSettings?.()} />;
  }
  if (edition.id === 'np-alpine') {
    const active = route === 'home' ? 'home' : route === 'weekly' ? 'weekly' : route === 'groceries' ? 'groceries' : route === 'settings' || route === 'themes' ? 'settings' : 'other';
    return <ParkNav active={active} onHome={() => onTab('home')} onHeart={onPlus} onAdventure={() => onTab('weekly')} onGroceries={() => onTab('groceries')} onMore={() => onSettings?.()} />;
  }
  if (edition.id === 'rs-golden') {
    const active = route === 'home' ? 'home' : route === 'chores' ? 'chores' : route === 'weekly' ? 'weekly' : route === 'settings' || route === 'themes' ? 'settings' : 'other';
    return <RecordNav active={active} onHome={() => onTab('home')} onLog={onPlus} onTasks={() => onTab('chores')} onRewards={() => onTab('weekly')} onTogether={() => onSettings?.()} />;
  }
  if (edition.id === 'us-route66') {
    const active = route === 'home' ? 'home' : route === 'chores' ? 'chores' : route === 'weekly' ? 'weekly' : route === 'groceries' && location.hash.includes('meals') ? 'meals' : 'other';
    return <AmericanaNav active={active} onHome={() => onTab('home')} onLog={onPlus} onChores={() => onTab('chores')} onMeals={() => { location.hash = '#/groceries/meals'; }} onRewards={() => onTab('weekly')} />;
  }
  if (edition.id === 'sb-sunset') {
    const active = route === 'home' ? 'home' : route === 'weekly' ? 'weekly' : route === 'chores' ? 'chores' : route === 'settings' || route === 'themes' ? 'settings' : 'other';
    return <ScrapbookNav active={active} onHome={() => onTab('home')} onLog={onPlus} onWeekly={() => onTab('weekly')} onChores={() => onTab('chores')} onSettings={() => onSettings?.()} />;
  }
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
