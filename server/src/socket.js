import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'
import Message from './models/Message.js'
import { findMyConnection, serialize } from './routes/chat.js'

export function initSocket(httpServer) {
  const io = new Server(httpServer, { cors: { origin: true } })

  // Login token check
  io.use((socket, next) => {
    try {
      const decoded = jwt.verify(socket.handshake.auth?.token, process.env.JWT_SECRET)
      socket.userId = String(decoded.id)
      next()
    } catch {
      next(new Error('Unauthorized'))
    }
  })

  const sendPresence = async (room) => {
    const sockets = await io.in(room).fetchSockets()
    io.to(room).emit('presence', [...new Set(sockets.map((s) => s.userId))])
  }

  io.on('connection', async (socket) => {
    const conn = await findMyConnection(socket.userId)
    if (!conn) {
      socket.emit('chat:error', 'You are not connected yet')
      socket.disconnect()
      return
    }

    const room = String(conn._id)
    socket.join(room)
    sendPresence(room)

    // Message anuppu
    socket.on('message:send', async (data, ack) => {
      try {
        const type = data?.type === 'location' ? 'location' : 'text'
        const text = String(data?.text || '').trim().slice(0, 2000)
        if (type === 'text' && !text) return

        const msg = await Message.create({
          connection: conn._id,
          from: socket.userId,
          type,
          text: type === 'text' ? text : '',
          lat: data?.lat,
          lng: data?.lng,
          replyTo: data?.replyTo?.text
            ? { text: String(data.replyTo.text).slice(0, 200), from: data.replyTo.from }
            : undefined,
        })

        io.to(room).emit('message:new', serialize(msg))
        ack?.({ ok: true })
      } catch {
        ack?.({ ok: false })
      }
    })

    // Edit, delete, react, seen: ellathukkum ore pattern
    const update = async (id, change) => {
      try {
        const msg = await Message.findOne({ _id: id, connection: conn._id })
        if (!msg) return
        if (change(msg) === false) return
        await msg.save()
        io.to(room).emit('message:update', serialize(msg))
      } catch {
        /* ignore */
      }
    }

    socket.on('message:edit', ({ id, text }) =>
      update(id, (m) => {
        const value = String(text || '').trim().slice(0, 2000)
        if (String(m.from) !== socket.userId || m.deleted || m.type !== 'text' || !value) return false
        m.text = value
        m.edited = true
      })
    )

    socket.on('message:delete', ({ id }) =>
      update(id, (m) => {
        if (String(m.from) !== socket.userId) return false
        m.deleted = true
        m.text = ''
        m.reaction = null
      })
    )

    socket.on('message:react', ({ id, emoji }) =>
      update(id, (m) => {
        m.reaction = m.reaction === emoji ? null : String(emoji).slice(0, 8)
      })
    )

    socket.on('message:seen', ({ id }) =>
      update(id, (m) => {
        if (String(m.from) === socket.userId || m.status === 'seen') return false
        m.status = 'seen'
      })
    )

    socket.on('typing', (isTyping) => {
      socket.to(room).emit('typing', { userId: socket.userId, isTyping: !!isTyping })
    })

    socket.on('disconnect', () => sendPresence(room))
  })

  return io
}