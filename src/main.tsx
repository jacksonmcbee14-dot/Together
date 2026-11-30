import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { StoreProvider, useStore } from './state/store';
import { ThemeProvider } from './themes/ThemeProvider';

function Themed() {
  const { uid } = useStore();
  return <ThemeProvider uid={uid}><App /></ThemeProvider>;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <Themed />
    </StoreProvider>
  </StrictMode>,
);

// Service worker: delivers study reminders (Web Push) on iPhone Home Screen apps and other browsers.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => { navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(() => {}); });
}
