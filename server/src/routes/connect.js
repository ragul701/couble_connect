import express from 'express'
import crypto from 'crypto'
import rateLimit from 'express-rate-limit'
import Connection from '../models/Connection.js'
import User from '../models/User.js'
import auth from '../middleware/auth.js'
import { sendPush } from '../push.js'

const router = express.Router()

const EXPIRY_MS = 48 * 60 * 60 * 1000
const isExpired = (c) => Date.now() - new Date(c.createdAt).getTime() > EXPIRY_MS
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const requestLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many requests. Please try again later.' },
})

// Indha user already oru partner kooda connected-ah?
const isConnected = (userId) =>
  Connection.exists({
    status: 'accepted',
    $or: [{ from: userId }, { to: userId }],
  })

// Naan already connected-ah? Partner yaaru?
router.get('/me', auth, async (req, res) => {
  try {
    const conn = await Connection.findOne({
      status: 'accepted',
      $or: [{ from: req.user.id }, { to: req.user.id }],
    })
      .populate('from', 'username')
      .populate('to', 'username')

    if (!conn) return res.json({ connected: false })

    const partner =
      String(conn.from._id) === String(req.user.id) ? conn.to : conn.from
    res.json({ connected: true, partner: partner.username })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Enakku vandha pending requests
router.get('/incoming', auth, async (req, res) => {
  try {
    const since = new Date(Date.now() - EXPIRY_MS)
    const list = await Connection.find({
      target: req.user.id,
      status: 'pending',
      createdAt: { $gt: since },
    })
      .sort({ createdAt: -1 })
      .populate('from', 'username')

    res.json(list.map((c) => ({ token: c.token, fromName: c.from.username })))
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Request anuppu: username kuduthaa popup pogum, illana link mattum
router.post('/request', auth, requestLimiter, async (req, res) => {
  try {
    const me = await User.findById(req.user.id)
    if (!me) return res.status(401).json({ message: 'Please sign in again' })

    if (await isConnected(me._id)) {
      return res.status(400).json({ message: 'You are already connected with a partner' })
    }

    let target = null
    const username = String(req.body?.username || '').trim()
    if (username) {
      target = await User.findOne({
        username: new RegExp(`^${escapeRegex(username)}$`, 'i'),
      })
      if (!target) {
        return res.status(404).json({ message: 'No user found with that username' })
      }
      if (String(target._id) === String(me._id)) {
        return res.status(400).json({ message: "You can't connect with yourself" })
      }
      if (await isConnected(target._id)) {
        return res.status(400).json({ message: 'This person is already connected with someone else' })
      }
    }

    // Pazhaya pending requests-ah neekku
    await Connection.deleteMany({ from: me._id, status: 'pending' })

    const token = crypto.randomBytes(16).toString('hex')
    await Connection.create({ from: me._id, target: target?._id, token })

    const link = `${process.env.CLIENT_URL}/invite/${token}`

    let notified = false
    if (target) {
      const sent = await sendPush(target._id, {
        title: `${me.username} wants to connect`,
        body: 'Tap to accept or decline',
        url: `/invite/${token}`,
        tag: `invite-${token}`,
        actions: [
          { action: 'accept', title: 'Accept' },
          { action: 'decline', title: 'Decline' },
        ],
      })
      notified = sent > 0
    }

    res.json({ link, token, partner: target?.username || null, notified })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Invite page load aagumbodhu
router.get('/invite/:token', async (req, res) => {
  try {
    const c = await Connection.findOne({ token: req.params.token }).populate('from', 'username')
    if (!c) return res.status(404).json({ message: 'Invalid invite' })
    res.json({ fromName: c.from.username, status: c.status })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Sender, request status paakka (polling)
router.get('/status/:token', auth, async (req, res) => {
  try {
    const c = await Connection.findOne({
      token: req.params.token,
      from: req.user.id,
    }).populate('to', 'username')
    if (!c) return res.status(404).json({ message: 'Request not found' })
    res.json({ status: c.status, partner: c.to?.username || null })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Accept
router.post('/invite/:token/accept', auth, async (req, res) => {
  try {
    const existing = await Connection.findOne({ token: req.params.token })
    if (!existing) return res.status(404).json({ message: 'Invalid invite' })

    if (String(existing.from) === String(req.user.id)) {
      return res.status(400).json({ message: "You can't accept your own invite" })
    }
    if (existing.target && String(existing.target) !== String(req.user.id)) {
      return res.status(403).json({ message: 'This invite was sent to someone else' })
    }
    if (existing.status !== 'pending') {
      return res.status(400).json({ message: 'This invite is no longer available' })
    }
    if (isExpired(existing)) {
      return res.status(400).json({ message: 'This invite has expired' })
    }
    if (await isConnected(req.user.id)) {
      return res.status(400).json({ message: 'You are already connected with a partner' })
    }
    if (await isConnected(existing.from)) {
      return res.status(400).json({ message: 'This person is already connected with someone else' })
    }

    const c = await Connection.findOneAndUpdate(
      { token: req.params.token, status: 'pending' },
      { status: 'accepted', to: req.user.id },
      { new: true }
    ).populate('from', 'username')
    if (!c) return res.status(400).json({ message: 'This invite is no longer available' })

    // Rendu perukkum mathi pending requests ellam neekku
    await Connection.deleteMany({
      status: 'pending',
      $or: [
        { from: { $in: [c.from._id, req.user.id] } },
        { target: { $in: [c.from._id, req.user.id] } },
      ],
    })

    res.json({ ok: true, partner: c.from.username })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Decline
router.post('/invite/:token/decline', auth, async (req, res) => {
  try {
    await Connection.findOneAndUpdate(
      {
        token: req.params.token,
        status: 'pending',
        from: { $ne: req.user.id },
        $or: [{ target: null }, { target: req.user.id }],
      },
      { status: 'declined' }
    )
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router