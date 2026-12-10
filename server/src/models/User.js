
import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true },
    password: { type: String, required: true },
    gender: { type: String, enum: ['Male', 'Female'], required: true },
    contact: { type: String, trim: true },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
)

export default mongoose.model('User', userSchema)
