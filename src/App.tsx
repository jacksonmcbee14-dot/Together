import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from './state/store';
import { configured } from './lib/supabase';
import * as api from './lib/api';
import Auth from './screens/Auth';
import Pair from './screens/Pair';
import StagePicker from './screens/StagePicker';
const Home = lazy(() => import('./screens/Home'));
import Chores from './screens/Chores';
import Today from './screens/Today';
import Plans from './screens/Plans';
import Memories from './screens/Memories';
import Study from './screens/Study';
import More from './screens/More';
import QuickAdd from './components/QuickAdd';
const Groceries = lazy(() => import('./screens/Groceries'));
const Weekly = lazy(() => import('./screens/Weekly'));
const Settings = lazy(() => import('./screens/Settings'));
const Calendar = lazy(() => import('./screens/Calendar'));
const CheckIn = lazy(() => import('./screens/CheckIn'));
import Recover from './screens/Recover';
import ThemeGallery, { PreviewBar } from './screens/ThemeGallery';
import LogHeart, { type LogPreset } from './screens/LogHeart';
import TabBar, { type Tab } from './components/TabBar';
import { CelebrationScreen, HeartToast } from './components/Overlays';
import { HeartIcon } from './components/Icons';
import { useTheme } from './themes/ThemeProvider';

/** The app scrolls inside #root (never the page), so iOS Safari's toolbars can't shift the fixed nav. */
const scrollTop = () => document.getElementById('root')?.scrollTo({ top: 0 });

type Route = 'today' | 'plans' | 'memories' | 'more' | 'study' | 'chores' | 'hearts' | 'groceries' | 'weekly' | 'settings' | 'themes' | 'calendar' | 'checkin';
const ROUTES: Route[] = ['today', 'plans', 'memories', 'more', 'study', 'chores', 'hearts', 'groceries', 'weekly', 'settings', 'themes', 'calendar', 'checkin'];
/** #/plans/round/<id> → { route: 'plans', sub: ['round', '<id>'] } */
const readRoute = (): { route: Route; sub: string[] } => {
  const parts = location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean);
  const r = (parts[0] === 'home' ? 'hearts' : parts[0]) as Route;
  return ROUTES.includes(r) ? { route: r, sub: parts.slice(1) } : { route: 'hearts', sub: [] };
};
const tabFor = (r: Route): Tab => (r === 'today' || r === 'plans' ? r : r === 'hearts' || r === 'memories' || r === 'weekly' || r === 'checkin' ? 'hearts' : 'more');

export default function App() {
  const s = useStore();
  const { previewId } = useTheme();
  const [{ route, sub }, setLoc] = useState(readRoute);
  const [addOpen, setAddOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [preset, setPreset] = useState<LogPreset | undefined>();
  const [stageDone, setStageDone] = useState(true);
  const [offline, setOffline] = useState(!navigator.onLine);
  useEffect(() => { const sync = () => setOffline(!navigator.onLine); window.addEventListener('online', sync); window.addEventListener('offline', sync); return () => { window.removeEventListener('online', sync); window.removeEventListener('offline', sync); }; }, []);

  const scrollPositions = useRef<Record<string,number>>({});
  const currentPath = useRef(route + '/' + sub.join('/'));
  useEffect(() => {
    const on = () => {
      scrollPositions.current[currentPath.current] = document.getElementById('root')?.scrollTop ?? 0;
      setLoc(readRoute());
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  useLayoutEffect(() => {
    currentPath.current = route + '/' + sub.join('/');
    document.getElementById('root')?.scrollTo({top:previewId && route === "hearts" ? 0 : scrollPositions.current[currentPath.current] ?? 0});
  }, [route, sub, previewId]);
  useEffect(() => {
    if (!s.coupleId) return;
    try { setStageDone(!!localStorage.getItem(`tg-stage-done-${s.coupleId}`)); } catch { setStageDone(true); }
  }, [s.coupleId]);

  const go = (r: Route) => {
    if (route === r && !sub.length) { scrollTop(); return; }
    location.hash = r === 'hearts' ? '#/home' : `#/${r}`;
  };
  const openLog = (p?: LogPreset) => { setPreset(p); setLogOpen(true); };

  if (!configured) return <Center>Missing Supabase settings. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.</Center>;
  if (s.recovering) return <Recover onDone={s.finishRecovery} />;
  if (s.loadError && s.session && !s.loading) return <Center><div className="card space-y-3"><p role="alert">{s.loadError}</p><button className="btn btn-pink w-full" onClick={s.retryLoad}>Try again</button></div></Center>;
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
      <main data-route={route} className={`safe-top px-4 ${previewId ? "pb-48" : "pb-32"} ${route === "hearts" ? "theme-home" : "theme-pages"}`}>
        {offline && <p className="card mb-3 text-sm" role="status">You’re offline. Existing information may be out of date; reconnect before saving changes.</p>}
        <Suspense fallback={<div className="card py-8 text-center text-sub" role="status">Opening…</div>}>
        <AnimatePresence initial={false}>
          <motion.div key={route + sub.join('/')} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} transition={{ duration: 0.12 }}>
            {route === 'today' && <Today />}
            {route === 'plans' && <Plans sub={sub} />}
            {route === 'memories' && <Memories sub={sub} />}
            {route === 'more' && <More />}
            {route === 'study' && <Study />}
            {route === 'calendar' && <Calendar />}
            {route === 'checkin' && <CheckIn />}
            {route === 'hearts' && <><Home onSettings={() => go('settings')} onWeekly={() => go('weekly')} onNav={(r) => { location.hash = `#/${r}`; }} onLog={() => openLog()} /><section className="card theme-home-tools space-y-3"><h2 className="display text-2xl">Our life together</h2><div className="grid grid-cols-2 gap-2"><button className="btn btn-pink" onClick={() => go('today')}>Today</button><button className="btn btn-ghost" onClick={() => go('plans')}>Dates</button><button className="btn btn-ghost" onClick={() => go('memories')}>Memories</button><button className="btn btn-ghost" onClick={() => go('checkin')}>Check in</button><button className="btn btn-ghost" onClick={() => go('calendar')}>Our week</button><button className="btn btn-ghost" onClick={() => go('themes')}>Themes</button></div></section></>}
            {route === 'chores' && <Chores sub={sub} />}
            {route === 'groceries' && <Groceries onLog={openLog} />}
            {route === 'weekly' && <Weekly />}
            {route === 'settings' && <Settings onBack={() => go('more')} onThemes={() => go('themes')} />}
            {route === 'themes' && <ThemeGallery onBack={() => go('settings')} onPreview={() => go('hearts')} />}
          </motion.div>
        </AnimatePresence>
        </Suspense>
      </main>
      <TabBar tab={tabFor(route)} onTab={(t) => go(t)} onPlus={() => setAddOpen(true)} />
      <QuickAdd open={addOpen} onClose={() => setAddOpen(false)} onLogHeart={() => openLog()} />
      <LogHeart open={logOpen} onClose={() => setLogOpen(false)} preset={preset} />
      {createPortal(<><HeartToast onSendBack={() => openLog({ who: 'partner' })} /><CelebrationScreen /><PreviewBar /></>, document.body)}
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
