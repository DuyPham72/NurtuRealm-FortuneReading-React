import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App, routeOf } from './App';
import { loadPages } from './pages/ContentPage';
import '@fontsource/be-vietnam-pro/400.css';
import '@fontsource/be-vietnam-pro/500.css';
import '@fontsource/be-vietnam-pro/600.css';
import '@fontsource/be-vietnam-pro/700.css';
import '@fontsource/be-vietnam-pro/800.css';
import './styles.css';

const start = () => createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
// A text page is already in the HTML: keep it on screen until its code is here, and for good if that fails to load
// (the offline shell has no text, so there the app starts and says so).
if (routeOf(location.pathname) === 'app') start(); else loadPages().then(start, () => { if (!document.querySelector('.prose')) start(); });

// Offline support in production builds only (the dev server must never be cached).
// Inside the Android/iOS app (Capacitor) every file already ships with the app, so no service worker.
if (import.meta.env.PROD && 'serviceWorker' in navigator && !('Capacitor' in window)) {
  addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => { /* offline mode unavailable; the app still works online */ }); });
}
