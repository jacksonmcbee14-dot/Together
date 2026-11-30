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
