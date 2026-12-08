
import express from 'express'
import User from '../models/User.js'
import auth from '../middleware/auth.js'

const router = express.Router()

// Get logged-in user's profile
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password')

    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    res.json({
      user: {
        id: user._id,
        username: user.username,
        gender: user.gender,
        createdAt: user.createdAt,
      },
    })
  } catch (err) {
    console.error('Profile error:', err.message)
    res.status(500).json({ message: 'Unable to load profile' })
  }
})

export default router
