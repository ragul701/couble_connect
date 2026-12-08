import { api } from './api'

const urlBase64ToUint8Array = (base64) => {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4)
  const raw = atob((base64 + padding).replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)))
}

const waitForActive = (reg) =>
  new Promise((resolve) => {
    const worker = reg.installing || reg.waiting || reg.active
    if (worker.state === 'activated') return resolve(reg)
    worker.addEventListener('statechange', () => {
      if (worker.state === 'activated') resolve(reg)
    })
  })

export const pushSupported = () =>
  'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window

// 'unsupported' | 'default' | 'granted' | 'denied'
export const pushState = () => (pushSupported() ? Notification.permission : 'unsupported')

export async function enablePush() {
  if (!pushSupported()) throw new Error('Notifications are not supported on this device')

  const permission = await Notification.requestPermission()
  if (permission !== 'granted') throw new Error('Please allow notifications to get requests')

  const { key } = await api('/push/public-key')
  if (!key) throw new Error('Notifications are not set up on the server yet')

  const reg = await navigator.serviceWorker.register('/push-sw.js', { scope: '/cc-push/' })
  await waitForActive(reg)

  let sub = await reg.pushManager.getSubscription()
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(key),
    })
  }

  await api('/push/subscribe', { method: 'POST', body: { subscription: sub.toJSON() } })
}