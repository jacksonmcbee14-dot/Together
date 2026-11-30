import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from './state/store';
import { configured } from './lib/supabase';
import * as api from './lib/api';
import Auth from './screens/Auth';
import Pair from './screens/Pair';
import StagePicker from './screens/StagePicker';
import Home from './screens/Home';
import Chores from './screens/Chores';
import Groceries from './screens/Groceries';
import Weekly from './screens/Weekly';
import Settings from './screens/Settings';
import ThemeGallery, { PreviewBar } from './screens/ThemeGallery';
import LogHeart, { type LogPreset } from './screens/LogHeart';
import TabBar, { type Tab } from './components/TabBar';
import { CelebrationScreen, HeartToast } from './components/Overlays';
import { HeartIcon } from './components/Icons';

/** The app scrolls inside #root (never the page), so iOS Safari's toolbars can't shift the fixed nav. */
const scrollTop = () => document.getElementById('root')?.scrollTo({ top: 0 });

type Route = Tab | 'settings' | 'themes';
const ROUTES: Route[] = ['home', 'chores', 'groceries', 'weekly', 'settings', 'themes'];
const readRoute = (): Route => {
  const r = location.hash.replace(/^#\/?/, '').split('/')[0] as Route;
  return ROUTES.includes(r) ? r : 'home';
};

export default function App() {
  const s = useStore();
  const [route, setRoute] = useState<Route>(readRoute);
  const [logOpen, setLogOpen] = useState(false);
  const [preset, setPreset] = useState<LogPreset | undefined>();
  const [stageDone, setStageDone] = useState(true);

  useEffect(() => {
    const on = () => setRoute(readRoute());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  useEffect(() => {
    if (!s.coupleId) return;
    try { setStageDone(!!localStorage.getItem(`tg-stage-done-${s.coupleId}`)); } catch { setStageDone(true); }
  }, [s.coupleId]);

  const go = (r: Route) => {
    if (r !== route) location.hash = `#/${r}`;
    scrollTop();
  };
  const openLog = (p?: LogPreset) => { setPreset(p); setLogOpen(true); };

  if (!configured) return <Center>Missing Supabase settings. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.</Center>;
  if (!s.authReady || (s.session && s.loading)) return <Splash />;
  if (!s.session) return <Auth />;
  if (!s.couple) return <Pair />;
  if (!stageDone) {
    return (
      <StagePicker value={s.stage} onPick={(st) => api.setStage(s.couple!.id, st).then(() => s.reloaders?.couples())}
        onDone={() => { try { localStorage.setItem(`tg-stage-done-${s.coupleId}`, '1'); } catch { /* ignore */ } setStageDone(true); }} />
    );
  }

  return (
    <div className="mx-auto min-h-full max-w-[480px]">
      <main className="safe-top px-4 pb-32">
        <AnimatePresence mode="wait">
          <motion.div key={route} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.16 }}>
            {route === 'home' && <Home onSettings={() => go('settings')} onWeekly={() => go('weekly')} onNav={(r) => { location.hash = `#/${r}`; scrollTop(); }} onLog={() => openLog()} />}
            {route === 'chores' && <Chores />}
            {route === 'groceries' && <Groceries onLog={openLog} />}
            {route === 'weekly' && <Weekly />}
            {route === 'settings' && <Settings onBack={() => go('home')} onThemes={() => go('themes')} />}
            {route === 'themes' && <ThemeGallery onBack={() => go('settings')} onPreview={() => go('home')} />}
          </motion.div>
        </AnimatePresence>
      </main>
      <TabBar tab={route === 'settings' || route === 'themes' ? 'home' : route} route={route} onTab={go} onPlus={() => openLog()} onSettings={() => go('settings')} />
      <LogHeart open={logOpen} onClose={() => setLogOpen(false)} preset={preset} />
      <HeartToast onSendBack={() => openLog({ who: 'partner' })} />
      <CelebrationScreen />
      <PreviewBar />
    </div>
  );
}

function Splash() {
  return (
    <div className="flex h-full items-center justify-center">
      <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1.1 }}>
        <HeartIcon size={56} className="text-pink drop-shadow-[0_0_20px_rgba(255,92,147,0.7)]" />
      </motion.div>
    </div>
  );
}
function Center({ children }: { children: React.ReactNode }) {
  return <div className="flex h-full items-center justify-center p-8 text-center text-sub2">{children}</div>;
}
