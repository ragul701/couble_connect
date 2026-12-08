import express from 'express'
import auth from '../middleware/auth.js'
import PushSubscription from '../models/PushSubscription.js'

const router = express.Router()

router.get('/public-key', (req, res) => {
  res.json({ key: process.env.VAPID_PUBLIC_KEY || null })
})

router.post('/subscribe', auth, async (req, res) => {
  try {
    const sub = req.body?.subscription
    if (!sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth) {
      return res.status(400).json({ message: 'Invalid subscription' })
    }

    await PushSubscription.findOneAndUpdate(
      { endpoint: sub.endpoint },
      {
        user: req.user.id,
        endpoint: sub.endpoint,
        keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth },
      },
      { upsert: true, new: true }
    )
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router