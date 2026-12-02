import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const router = express.Router()

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^\+?[0-9]{10,13}$/

const makeToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' })

// Email-a lowercase-ah, phone-a spaces illama maathum
const normalizeContact = (contact) => {
  const value = String(contact).trim().toLowerCase()
  const cleaned = value.replace(/[\s-]/g, '')
  if (EMAIL_RE.test(value)) return value
  if (PHONE_RE.test(cleaned)) return cleaned
  return null
}

const userData = (user) => ({
  id: user._id,
  username: user.username,
  contact: user.contact,
  gender: user.gender,
})

router.post('/signup', async (req, res) => {
  try {
    const { username, contact, password, gender } = req.body

    if (!username || !contact || !password || !gender) {
      return res.status(400).json({ message: 'Please fill in all fields' })
    }

    const finalContact = normalizeContact(contact)
    if (!finalContact) {
      return res.status(400).json({ message: 'Enter a valid email address or phone number' })
    }
    if (String(password).length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' })
    }
    if (!['Male', 'Female'].includes(gender)) {
      return res.status(400).json({ message: 'Please select a gender' })
    }

    const exists = await User.findOne({ contact: finalContact })
    if (exists) {
      return res.status(409).json({ message: 'An account with this email or phone already exists' })
    }

    const hashed = await bcrypt.hash(String(password), 10)
    const user = await User.create({
      username: String(username).trim(),
      contact: finalContact,
      password: hashed,
      gender,
    })

    res.status(201).json({ token: makeToken(user._id), user: userData(user) })
  } catch (err) {
    console.error('Signup error:', err.message)
    res.status(500).json({ message: 'Something went wrong. Please try again.' })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { contact, password } = req.body

    if (!contact || !password) {
      return res.status(400).json({ message: 'Please enter your email or phone and password' })
    }

    const finalContact = normalizeContact(contact)
    const user = finalContact ? await User.findOne({ contact: finalContact }) : null
    const ok = user ? await bcrypt.compare(String(password), user.password) : false

    // Same message for both cases, so nobody can find out which accounts exist
    if (!ok) {
      return res.status(401).json({ message: 'Incorrect email/phone or password' })
    }

    res.json({ token: makeToken(user._id), user: userData(user) })
  } catch (err) {
    console.error('Login error:', err.message)
    res.status(500).json({ message: 'Something went wrong. Please try again.' })
  }
})

export default router