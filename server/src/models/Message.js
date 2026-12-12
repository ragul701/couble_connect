import mongoose from 'mongoose'

const messageSchema = new mongoose.Schema(
  {
    connection: { type: mongoose.Schema.Types.ObjectId, ref: 'Connection', required: true },
    from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['text', 'location'], default: 'text' },

    // Encrypted content: text, location, reply text
    payload: String,
    replyFrom: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    // Pazhaya plain-text fields (startup la thaanaa encrypt aagi neekkapadum)
    text: String,
    lat: Number,
    lng: Number,
    replyTo: {
      text: String,
      from: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    },

    edited: { type: Boolean, default: false },
    deleted: { type: Boolean, default: false },
    reaction: { type: String, default: null },
    status: { type: String, enum: ['sent', 'seen'], default: 'sent' },
  },
  { timestamps: true }
)

export default mongoose.model('Message', messageSchema)