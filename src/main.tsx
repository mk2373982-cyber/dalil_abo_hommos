import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { initPWAInstallListeners } from './hooks/usePWAInstall';
import './index.css';

// Capture beforeinstallprompt & appinstalled immediately before any lazy route mounts
initPWAInstallListeners();

// Google Maps Platform Tier-1 quota / auth failure listener (registered before React render)
if (typeof window !== 'undefined') {
  (window as Window & { gm_authFailure?: () => void }).gm_authFailure = () => {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  };
  const origConsoleError = console.error;
  console.error = (...args: unknown[]) => {
    origConsoleError.apply(console, args);
    const msg = args.map((a) => String(a)).join(' ');
    if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  };

  // Recover once automatically if Vite fails to fetch a stale dynamic JS chunk after a deploy
  window.addEventListener('vite:preloadError', () => {
    const key = 'abh_vite_preload_reload_v1';
    try {
      if (window.sessionStorage.getItem(key) === '1') return;
      window.sessionStorage.setItem(key, '1');
    } catch {
      // ignore restricted storage
    }
    window.location.reload();
  });
}

// Register PWA Service Worker in production; clean up any stale dev/legacy script caches
if (import.meta.env.PROD) {
  if (typeof caches !== 'undefined') {
    // Purge legacy static-resources-cache that could hold stale or mismatched script chunks
    void caches.delete('static-resources-cache').catch(() => {});
  }

  let refreshingOnSWUpdate = false;
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || refreshingOnSWUpdate) return;
      refreshingOnSWUpdate = true;
      window.location.reload();
    });
  }

  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      void updateSW(true);
    },
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      void registration.update().catch(() => {});
      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            void registration.update().catch(() => {});
          }
        });
      }
    },
  });
} else if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    for (const registration of registrations) {
      if (registration.active?.scriptURL.includes('dev-sw.js')) {
        void registration.unregister();
      }
    }
  }).catch(() => {});
}

if (typeof window !== 'undefined') {
  (window as Window & { __abhAppMounted?: boolean }).__abhAppMounted = true;
  try {
    window.sessionStorage.removeItem('abh_boot_sw_recover_v1');
  } catch {
    // ignore restricted storage
  }
}

createRoot(document.getElementById('root')!).render(<App />);
