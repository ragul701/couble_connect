
import { createRequire } from 'node:module'
import PushSubscription from './models/PushSubscription.js'

const require = createRequire(import.meta.url)
const webpush = require('web-push')

let ready = false

export function initPush() {
  const {
    VAPID_PUBLIC_KEY,
    VAPID_PRIVATE_KEY,
    VAPID_SUBJECT,
  } = process.env

  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
    console.log('Push notifications disabled: VAPID keys missing')
    return
  }

  webpush.setVapidDetails(
    VAPID_SUBJECT || 'mailto:admin@example.com',
    VAPID_PUBLIC_KEY,
    VAPID_PRIVATE_KEY
  )

  ready = true
  console.log('Push notifications initialized')
}

// User oda ellaa devices-kum push notification anuppum
export async function sendPush(userId, payload) {
  if (!ready) return 0

  const subs = await PushSubscription.find({ user: userId })
  let sent = 0

  await Promise.all(
    subs.map(async (s) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: s.endpoint,
            keys: {
              p256dh: s.keys.p256dh,
              auth: s.keys.auth,
            },
          },
          JSON.stringify(payload)
        )

        sent++
      } catch (err) {
        console.error('Push notification error:', err.message)

        // Device subscription invalid or expired
        if (err.statusCode === 404 || err.statusCode === 410) {
          await PushSubscription.deleteOne({ _id: s._id })
        }
      }
    })
  )

  return sent
}
