// Aurum Poses — Service Worker for Mobile PWA
const CACHE_NAME = 'aurum-poses-v1'

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.svg',
  '/pose-images/pose_01_crosswalk_stride.jpg',
  '/pose-images/pose_02_wall_lean.jpg',
  '/pose-images/pose_03_coffee_stroll.jpg',
  '/pose-images/pose_04_stoop_slouch.jpg',
  '/pose-images/pose_05_cufflink_adjustment.jpg',
  '/pose-images/pose_06_direct_gaze_portrait.jpg',
  '/pose-images/pose_07_rooftop_view.jpg',
  '/pose-images/pose_08_reading_cafe.jpg',
  '/pose-images/pose_09_jacket_shoulder.jpg',
  '/pose-images/pose_10_hands_in_pockets.jpg',
  '/pose-images/pose_11_architectural_frame.jpg',
  '/pose-images/pose_12_half_turn.jpg',
  '/pose-images/pose_13_seated_steps.jpg'
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS)
    }).then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key)
          }
        })
      )
    }).then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  // Navigation or asset requests
  if (event.request.method === 'GET') {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse
        }
        return fetch(event.request).then((networkResponse) => {
          if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
            return networkResponse
          }
          // Cache image assets
          if (event.request.url.includes('/pose-images/')) {
            const responseToCache = networkResponse.clone()
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache)
            })
          }
          return networkResponse
        }).catch(() => {
          // If offline and request is HTML, return root
          if (event.request.headers.get('accept')?.includes('text/html')) {
            return caches.match('/')
          }
        })
      })
    )
  }
})
