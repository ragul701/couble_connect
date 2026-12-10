
import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const router = express.Router()

const makeToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' })

const userData = (user) => ({
  id: user._id,
  username: user.username,
  gender: user.gender,
})

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const findByUsername = (username) =>
  User.findOne({ username: new RegExp(`^${escapeRegex(username)}$`, 'i') })

router.post('/signup', async (req, res) => {
  try {
    const { username, password, gender } = req.body

    if (!username || !password || !gender) {
      return res.status(400).json({ message: 'Please fill in all fields' })
    }

    const name = String(username).trim()

    if (name.length < 3) {
      return res.status(400).json({ message: 'Username must be at least 3 characters' })
    }

    if (String(password).length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' })
    }

    if (!['Male', 'Female'].includes(gender)) {
      return res.status(400).json({ message: 'Please select a gender' })
    }

    const exists = await findByUsername(name)

    if (exists) {
      return res.status(409).json({ message: 'This username is already taken' })
    }

    const hashed = await bcrypt.hash(String(password), 10)

    const user = await User.create({
      username: name,
      password: hashed,
      gender,
    })

    res.status(201).json({
      token: makeToken(user._id),
      user: userData(user),
    })
  } catch (err) {
    console.error('Signup error:', err.message)
    res.status(500).json({ message: 'Something went wrong. Please try again.' })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({
        message: 'Please enter your username and password',
      })
    }

    const user = await findByUsername(String(username).trim())

    const ok = user
      ? await bcrypt.compare(String(password), user.password)
      : false

    if (!ok) {
      return res.status(401).json({
        message: 'Incorrect username or password',
      })
    }

    // Update last login time in MongoDB
    user.lastLoginAt = new Date()
    await user.save()

    res.json({
      token: makeToken(user._id),
      user: userData(user),
    })
  } catch (err) {
    console.error('Login error:', err.message)
    res.status(500).json({
      message: 'Something went wrong. Please try again.',
    })
  }
})

export default router
