import 'dotenv/config'
import dns from 'node:dns'
dns.setServers(['8.8.8.8', '1.1.1.1'])
import http from 'node:http'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import authRoutes from './routes/auth.js'
import connectRoutes from './routes/connect.js'
import chatRoutes from './routes/chat.js'
import { initSocket } from './socket.js'
import User from './models/User.js'

const app = express()

app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
  res.send('Couple Connect API is running')
})

app.use('/api/auth', authRoutes)
app.use('/api/connect', connectRoutes)
app.use('/api/chat', chatRoutes)

const server = http.createServer(app)
initSocket(server)

const PORT = process.env.PORT || 5000

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('MongoDB connected')

    try {
      await User.syncIndexes()
    } catch (err) {
      console.log('Index sync skipped:', err.message)
    }

    server.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on port ${PORT}`)
    })
  })
  .catch((err) => console.error('MongoDB connection failed:', err.message))