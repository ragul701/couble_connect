import Message from './models/Message.js'
import { encryptJson } from './crypto.js'

const noPayload = {
  $or: [{ payload: { $exists: false } }, { payload: null }, { payload: '' }],
}

export async function encryptOldMessages() {
  // 1. Text poyidhu, kaali-ah irukkura pazhaya messages-ah neekku
  const removed = await Message.deleteMany({
    deleted: false,
    $and: [
      noPayload,
      { $or: [{ text: { $exists: false } }, { text: null }, { text: '' }] },
      { lat: { $exists: false } },
    ],
  })
  if (removed.deletedCount) {
    console.log(`Removed ${removed.deletedCount} empty old messages`)
  }

  // 2. Plain text irukkura pazhaya messages-ah encrypt pannu
  const old = await Message.find({
    deleted: false,
    $and: [noPayload, { $or: [{ text: { $gt: '' } }, { lat: { $exists: true } }] }],
  })

  for (const m of old) {
    const set = {
      payload: encryptJson({
        text: m.text || '',
        lat: m.lat,
        lng: m.lng,
        replyText: m.replyTo?.text || '',
      }),
    }
    if (m.replyTo?.from) set.replyFrom = m.replyTo.from

    await Message.updateOne(
      { _id: m._id },
      { $set: set, $unset: { text: '', lat: '', lng: '', replyTo: '' } }
    )
  }

  if (old.length) console.log(`Encrypted ${old.length} old messages`)
}