import crypto from 'node:crypto'

const getKey = () => {
  const hex = process.env.MESSAGE_KEY || ''
  if (!/^[0-9a-fA-F]{64}$/.test(hex)) {
    throw new Error('MESSAGE_KEY must be 64 hex characters')
  }
  return Buffer.from(hex, 'hex')
}

// Server start aagumbodhu key sariya irukka nu check
export const assertKey = () => getKey()

export function encryptJson(obj) {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', getKey(), iv)
  const data = Buffer.concat([cipher.update(JSON.stringify(obj), 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return ['v1', iv.toString('base64'), tag.toString('base64'), data.toString('base64')].join('.')
}

export function decryptJson(payload) {
  const [, iv, tag, data] = String(payload).split('.')
  const decipher = crypto.createDecipheriv('aes-256-gcm', getKey(), Buffer.from(iv, 'base64'))
  decipher.setAuthTag(Buffer.from(tag, 'base64'))
  const out = Buffer.concat([decipher.update(Buffer.from(data, 'base64')), decipher.final()])
  return JSON.parse(out.toString('utf8'))
}