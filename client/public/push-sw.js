self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data.json()
  } catch {
    /* ignore */
  }

  event.waitUntil(
    self.registration.showNotification(data.title || 'Couple Connect', {
      body: data.body || '',
      tag: data.tag,
      data: { url: data.url || '/' },
      actions: data.actions || [],
      requireInteraction: true,
    })
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  const base = event.notification.data?.url || '/'
  const url = event.action
    ? `${base}${base.includes('?') ? '&' : '?'}a=${event.action}`
    : base

  event.waitUntil(
    (async () => {
      const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      const client = list[0]
      if (client) {
        try {
          await client.focus()
          await client.navigate(url)
          return
        } catch {
          /* adutha vazhi */
        }
      }
      await self.clients.openWindow(url)
    })()
  )
})