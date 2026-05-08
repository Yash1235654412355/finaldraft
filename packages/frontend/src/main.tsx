import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'sonner';
import App from './App';
import './styles/index.css';
import { useUiStore } from './store/ui';

function ThemeSync() {
  const theme = useUiStore((state) => state.theme);

  React.useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    const resolved = theme === 'system' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : theme;
    root.classList.add(resolved);
    root.style.setProperty('--bg-image', resolved === 'dark' ? 'linear-gradient(180deg, rgba(2,6,23,1), rgba(15,23,42,1))' : 'linear-gradient(180deg, rgba(248,250,252,1), rgba(241,245,249,1))');
  }, [theme]);

  return null;
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <ThemeSync />
        <App />
        <Toaster position="top-right" richColors closeButton />
      </BrowserRouter>
    </HelmetProvider>
  </React.StrictMode>
);
