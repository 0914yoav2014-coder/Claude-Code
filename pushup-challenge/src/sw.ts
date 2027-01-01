/// <reference lib="webworker" />
import { ExpirationPlugin } from 'workbox-expiration'
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import { StaleWhileRevalidate } from 'workbox-strategies'

declare const self: ServiceWorkerGlobalScope

// App shell: everything needed to open offline. API responses are never cached here;
// the app keeps its own copy of the data and knows how old it is.
precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()
registerRoute(new NavigationRoute(createHandlerBoundToURL('/index.html')))

registerRoute(
  ({ url, request }) => request.destination === 'image' && (url.pathname.includes('/storage/v1/object/public/avatars/') || /^lh\d\.googleusercontent\.com$/.test(url.hostname)),
  new StaleWhileRevalidate({ cacheName: 'avatars', plugins: [new ExpirationPlugin({ maxEntries: 200, maxAgeSeconds: 30 * 86_400 })] }),
)

self.addEventListener('message', (event) => {
  if ((event.data as { type?: string } | null)?.type === 'SKIP_WAITING') void self.skipWaiting()
})

interface PushPayload { title: string; body: string; tag: string; url: string }

self.addEventListener('push', (event) => {
  let payload: PushPayload = { title: 'PushUp Challenge', body: "Today's goal is waiting for you.", tag: 'reminder', url: '/' }
  try {
    payload = { ...payload, ...(event.data?.json() as Partial<PushPayload>) }
  } catch {
    // Not JSON. Browsers require a visible notification for every push, so show the default.
  }
  event.waitUntil(self.registration.showNotification(payload.title, {
    body: payload.body, tag: payload.tag, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', data: { url: payload.url },
  }))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = new URL((event.notification.data as { url?: string } | null)?.url ?? '/', self.location.origin)
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    const open = windows[0]
    if (open) {
      await open.focus()
      if (new URL(open.url).pathname !== url.pathname) await open.navigate(url).catch(() => {})
    } else await self.clients.openWindow(url)
  })())
})
