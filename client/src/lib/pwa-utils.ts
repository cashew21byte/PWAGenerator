import { PWAStatus } from "@/types/celestial";

export function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if ('serviceWorker' in navigator) {
    return navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('SW registered:', registration);
        
        // Check for updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // Notify about update
                window.dispatchEvent(new CustomEvent('sw-update-available'));
              }
            });
          }
        });
        
        return registration;
      })
      .catch(error => {
        console.log('SW registration failed:', error);
        return null;
      });
  }
  
  return Promise.resolve(null);
}

export function isIOSSafari(): boolean {
  const ua = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua);
  const isSafari = /Safari/.test(ua) && !/Chrome|CriOS|FxiOS/.test(ua);
  return isIOS && isSafari;
}

export function isPWAInstalled(): boolean {
  // Check if running in standalone mode (PWA installed)
  return window.matchMedia('(display-mode: standalone)').matches ||
         window.matchMedia('(display-mode: fullscreen)').matches ||
         (window.navigator as any).standalone === true;
}

export function shouldShowInstallPrompt(): boolean {
  // Don't show if already installed
  if (isPWAInstalled()) return false;
  
  // Check if user previously dismissed
  const dismissed = localStorage.getItem('install-prompt-dismissed');
  if (dismissed) return false;
  
  // Show for iOS Safari users
  return isIOSSafari();
}

export function dismissInstallPrompt(): void {
  localStorage.setItem('install-prompt-dismissed', 'true');
}

export function getPWAStatus(): Promise<PWAStatus> {
  return Promise.all([
    navigator.onLine,
    isPWAInstalled(),
    checkForUpdates(),
    estimateCacheSize()
  ]).then(([isOnline, isInstalled, hasUpdate, cacheSize]) => ({
    isOnline,
    isInstalled,
    hasUpdate,
    cacheSize
  }));
}

async function checkForUpdates(): Promise<boolean> {
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
    const registration = await navigator.serviceWorker.getRegistration();
    if (registration) {
      await registration.update();
      return registration.waiting !== null;
    }
  }
  return false;
}

async function estimateCacheSize(): Promise<string> {
  if ('storage' in navigator && 'estimate' in navigator.storage) {
    const estimate = await navigator.storage.estimate();
    const usage = estimate.usage || 0;
    if (usage < 1024 * 1024) {
      return `${Math.round(usage / 1024)} KB`;
    } else {
      return `${Math.round(usage / (1024 * 1024) * 10) / 10} MB`;
    }
  }
  return 'Unknown';
}

export function getCurrentPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported'));
      return;
    }
    
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 300000 // 5 minutes
    });
  });
}

export function applyServiceWorkerUpdate(): void {
  if (navigator.serviceWorker && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({ type: 'SKIP_WAITING' });
    window.location.reload();
  }
}
