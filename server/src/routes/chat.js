import express from 'express'
import Connection from '../models/Connection.js'
import Message from '../models/Message.js'
import auth from '../middleware/auth.js'

const router = express.Router()

export const findMyConnection = (userId) =>
  Connection.findOne({
    status: 'accepted',
    $or: [{ from: userId }, { to: userId }],
  })
    .sort({ updatedAt: -1 })
    .populate('from', 'username gender')
    .populate('to', 'username gender')

export const serialize = (m) => ({
  id: String(m._id),
  from: String(m.from),
  type: m.type,
  text: m.text,
  lat: m.lat,
  lng: m.lng,
  replyTo: m.replyTo?.text
    ? { text: m.replyTo.text, from: m.replyTo.from ? String(m.replyTo.from) : null }
    : null,
  edited: m.edited,
  deleted: m.deleted,
  reaction: m.reaction || null,
  status: m.status,
  createdAt: m.createdAt,
})

// Chat open aagumbodhu: partner + pazhaya messages
router.get('/me', auth, async (req, res) => {
  try {
    const conn = await findMyConnection(req.user.id)
    if (!conn) return res.status(404).json({ message: 'You are not connected yet' })

    const partner =
      String(conn.from._id) === String(req.user.id) ? conn.to : conn.from

    const messages = await Message.find({ connection: conn._id })
      .sort({ createdAt: 1 })
      .limit(200)

    res.json({
      partner: { id: String(partner._id), username: partner.username },
      messages: messages.map(serialize),
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router