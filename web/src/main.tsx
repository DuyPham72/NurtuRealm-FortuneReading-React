import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles.css';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);

// Offline support in production builds only (the dev server must never be cached).
// Inside the Android/iOS app (Capacitor) every file already ships with the app, so no service worker.
if (import.meta.env.PROD && 'serviceWorker' in navigator && !('Capacitor' in window)) {
  addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => { /* offline mode unavailable; the app still works online */ }); });
}
