const CACHE_NAME = 'medigo-v1.0.0';
const STATIC_CACHE_NAME = 'medigo-static-v1.0.0';

// Assets to cache for offline functionality
const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  // Add other critical assets
];

// API endpoints to cache
const API_CACHE_PATTERNS = [
  /^\/api\/hospitals/,
  /^\/api\/symptom-assessment/,
  /^\/api\/queue/,
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
  console.log('Service Worker installing...');
  
  event.waitUntil(
    Promise.all([
      caches.open(STATIC_CACHE_NAME).then((cache) => {
        return cache.addAll(STATIC_ASSETS);
      }),
      // Skip waiting to activate immediately
      self.skipWaiting()
    ])
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker activating...');
  
  event.waitUntil(
    Promise.all([
      // Clean up old caches
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME && cacheName !== STATIC_CACHE_NAME) {
              console.log('Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      }),
      // Take control of all pages
      self.clients.claim()
    ])
  );
});

// Fetch event - serve from cache when offline
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Handle API requests
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(handleApiRequest(request));
    return;
  }

  // Handle static assets and navigation
  event.respondWith(handleStaticRequest(request));
});

// Handle API requests with cache-first strategy for some endpoints
async function handleApiRequest(request) {
  const url = new URL(request.url);
  
  // For GET requests to cacheable endpoints, try cache first
  if (request.method === 'GET' && API_CACHE_PATTERNS.some(pattern => pattern.test(url.pathname))) {
    try {
      const cache = await caches.open(CACHE_NAME);
      const cachedResponse = await cache.match(request);
      
      if (cachedResponse) {
        // Return cached response and update in background
        updateCacheInBackground(request, cache);
        return cachedResponse;
      }
      
      // Not in cache, fetch from network
      const networkResponse = await fetch(request);
      if (networkResponse.ok) {
        cache.put(request, networkResponse.clone());
      }
      return networkResponse;
      
    } catch (error) {
      console.log('API request failed:', error);
      return new Response(JSON.stringify({ 
        error: 'Network unavailable', 
        message: 'Please check your internet connection' 
      }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  }
  
  // For POST/PATCH/DELETE requests, always try network first
  try {
    return await fetch(request);
  } catch (error) {
    // If network fails for mutations, return error
    return new Response(JSON.stringify({ 
      error: 'Network unavailable', 
      message: 'Unable to submit data offline' 
    }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// Handle static requests (HTML, CSS, JS, images)
async function handleStaticRequest(request) {
  try {
    // Try network first for HTML documents to get latest updates
    if (request.destination === 'document') {
      try {
        const networkResponse = await fetch(request);
        if (networkResponse.ok) {
          const cache = await caches.open(STATIC_CACHE_NAME);
          cache.put(request, networkResponse.clone());
          return networkResponse;
        }
      } catch (networkError) {
        // Network failed, try cache
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
          return cachedResponse;
        }
        
        // Return offline page
        return new Response(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>MediGo - Offline</title>
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <style>
                body { 
                  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                  display: flex; 
                  align-items: center; 
                  justify-content: center; 
                  min-height: 100vh; 
                  margin: 0;
                  background: #f3f4f6;
                  color: #374151;
                  text-align: center;
                  padding: 20px;
                }
                .offline-container {
                  max-width: 400px;
                  background: white;
                  padding: 40px;
                  border-radius: 16px;
                  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                }
                .icon {
                  width: 64px;
                  height: 64px;
                  background: #3b82f6;
                  border-radius: 50%;
                  margin: 0 auto 20px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  color: white;
                  font-size: 24px;
                }
                h1 { margin: 0 0 10px 0; color: #1f2937; }
                p { margin: 0 0 20px 0; }
                button {
                  background: #3b82f6;
                  color: white;
                  border: none;
                  padding: 12px 24px;
                  border-radius: 8px;
                  font-size: 16px;
                  cursor: pointer;
                }
                button:hover { background: #2563eb; }
              </style>
            </head>
            <body>
              <div class="offline-container">
                <div class="icon">📱</div>
                <h1>You're Offline</h1>
                <p>MediGo is not available right now. Please check your internet connection and try again.</p>
                <button onclick="window.location.reload()">Try Again</button>
              </div>
            </body>
          </html>
        `, {
          headers: { 'Content-Type': 'text/html' }
        });
      }
    }
    
    // For other static assets, cache first
    const cache = await caches.open(STATIC_CACHE_NAME);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Not in cache, fetch from network
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
    
  } catch (error) {
    console.log('Static request failed:', error);
    
    // Try to return from cache
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Return a generic offline response
    return new Response('Offline', { status: 503 });
  }
}

// Update cache in background
async function updateCacheInBackground(request, cache) {
  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
  } catch (error) {
    console.log('Background cache update failed:', error);
  }
}

// Handle push notifications for queue updates
self.addEventListener('push', (event) => {
  if (!event.data) return;
  
  const data = event.data.json();
  const options = {
    body: data.message || 'You have an update from MediGo',
    icon: '/icon-192.png',
    badge: '/badge-72.png',
    tag: data.tag || 'medigo-notification',
    data: data,
    actions: [
      {
        action: 'open',
        title: 'Open MediGo',
        icon: '/icon-32.png'
      }
    ],
    vibrate: [200, 100, 200],
    sound: '/notification.mp3'
  };
  
  event.waitUntil(
    self.registration.showNotification(data.title || 'MediGo', options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  const { action, data } = event;
  
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then((clientList) => {
      // If MediGo is already open, focus it
      for (const client of clientList) {
        if (client.url.includes(self.registration.scope)) {
          client.focus();
          if (data && data.url) {
            client.navigate(data.url);
          }
          return;
        }
      }
      
      // Open new window
      const url = data && data.url ? data.url : '/';
      clients.openWindow(url);
    })
  );
});

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  if (event.tag === 'queue-update') {
    event.waitUntil(syncQueueUpdates());
  }
});

// Sync queued actions when back online
async function syncQueueUpdates() {
  try {
    // Get any pending queue updates from IndexedDB or localStorage
    // and sync them with the server
    console.log('Syncing queue updates...');
    
    // This would implement actual sync logic
    // For now, just log that sync occurred
  } catch (error) {
    console.log('Queue sync failed:', error);
  }
}

// Periodic background sync (for browsers that support it)
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'queue-check') {
    event.waitUntil(checkQueueStatus());
  }
});

async function checkQueueStatus() {
  try {
    // Check if user has active queue entries and update them
    const response = await fetch('/api/queue/active');
    if (response.ok) {
      const queueData = await response.json();
      // Process queue updates and potentially show notifications
    }
  } catch (error) {
    console.log('Queue status check failed:', error);
  }
}
