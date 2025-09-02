const CACHE_NAME = 'sailor-moon-offline-v3';
const STATIC_CACHE = 'sailor-moon-static-v3';
const RUNTIME_CACHE = 'sailor-moon-runtime-v3';
const FONT_CACHE = 'sailor-moon-fonts-v3';

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest'
];

// Google Fonts for offline use
const FONT_ASSETS = [
  'https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap',
  'https://fonts.gstatic.com/s/poppins/v20/pxiEyp8kv8JHgFVrJJfecg.woff2',
  'https://fonts.gstatic.com/s/poppins/v20/pxiByp8kv8JHgFVrLCz7Z1xlFQ.woff2',
  'https://fonts.gstatic.com/s/poppins/v20/pxiByp8kv8JHgFVrLGT9Z1xlFQ.woff2',
  'https://fonts.gstatic.com/s/poppins/v20/pxiByp8kv8JHgFVrLFT_Z1xlFQ.woff2'
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
  console.log('Sailor Moon SW: Installing...');
  event.waitUntil(
    Promise.all([
      caches.open(STATIC_CACHE).then(cache => {
        console.log('Sailor Moon SW: Caching static assets...');
        return cache.addAll(STATIC_ASSETS).catch(err => {
          console.log('Sailor Moon SW: Failed to cache some static assets', err);
          // Continue even if some assets fail
        });
      }),
      caches.open(FONT_CACHE).then(cache => {
        console.log('Sailor Moon SW: Caching fonts...');
        return Promise.all(
          FONT_ASSETS.map(url => 
            fetch(url).then(response => {
              if (response.ok) {
                return cache.put(url, response);
              }
            }).catch(() => {
              // Ignore font cache failures
              console.log('Font cache failed for:', url);
            })
          )
        );
      }),
      caches.open(RUNTIME_CACHE)
    ]).then(() => {
      console.log('Sailor Moon SW: Installation complete');
      self.skipWaiting();
    }).catch(err => {
      console.log('Sailor Moon SW: Installation failed', err);
    })
  );
});

// Activate event - cleanup old caches
self.addEventListener('activate', (event) => {
  console.log('Sailor Moon SW: Activating...');
  const expectedCaches = [STATIC_CACHE, RUNTIME_CACHE, FONT_CACHE];
  event.waitUntil(
    caches.keys().then(keys => {
      console.log('Sailor Moon SW: Cleaning old caches...');
      return Promise.all(
        keys.map(key => {
          if (!expectedCaches.includes(key)) {
            console.log('Sailor Moon SW: Deleting old cache:', key);
            return caches.delete(key);
          }
        })
      );
    }).then(() => {
      console.log('Sailor Moon SW: Activated and claimed clients');
      self.clients.claim();
    })
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  const { request } = event;
  
  // Handle navigation requests
  if (request.mode === 'navigate') {
    event.respondWith(
      caches.match('./index.html').then(response => {
        return response || fetch(request);
      })
    );
    return;
  }
  
  // Handle other requests
  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) {
        return cached;
      }
      
      return fetch(request).then(response => {
        // Cache successful responses
        if (response.status === 200) {
          const responseClone = response.clone();
          caches.open(RUNTIME_CACHE).then(cache => {
            cache.put(request, responseClone);
          });
        }
        return response;
      }).catch(() => {
        // Offline fallback
        if (request.destination === 'document') {
          return caches.match('./index.html');
        }
      });
    })
  );
});

// Background sync for data when online
self.addEventListener('sync', (event) => {
  if (event.tag === 'background-sync') {
    event.waitUntil(
      console.log('Background sync triggered')
    );
  }
});

// Handle messages from main thread
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
