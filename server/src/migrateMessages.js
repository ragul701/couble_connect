import Message from './models/Message.js'
import { encryptJson } from './crypto.js'

export async function encryptOldMessages() {
  const old = await Message.find({
    deleted: false,
    $or: [{ payload: { $exists: false } }, { payload: null }, { payload: '' }],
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