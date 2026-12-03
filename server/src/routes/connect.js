import express from 'express';
import crypto from 'crypto';
import Connection from '../models/Connection.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.post('/request', auth, async (req, res) => {
  try {
    const { contact } = req.body;
    if (!contact) return res.status(400).json({ message: 'Partner email/phone venum' });

    const token = crypto.randomBytes(16).toString('hex');
    await Connection.create({ from: req.user.id, contact, token });

    const link = `${process.env.CLIENT_URL}/invite/${token}`;
    res.json({ link });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/invite/:token', async (req, res) => {
  try {
    const c = await Connection.findOne({ token: req.params.token }).populate('from', 'username');
    if (!c) return res.status(404).json({ message: 'Invalid invite' });
    res.json({ fromName: c.from.username, status: c.status });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/invite/:token/accept', auth, async (req, res) => {
  try {
    const c = await Connection.findOneAndUpdate(
      { token: req.params.token, status: 'pending' },
      { status: 'accepted', to: req.user.id },
      { new: true }
    );
    if (!c) return res.status(400).json({ message: 'Invite not available' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/invite/:token/decline', auth, async (req, res) => {
  try {
    await Connection.findOneAndUpdate(
      { token: req.params.token, status: 'pending' },
      { status: 'declined' }
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;