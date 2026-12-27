import crypto from 'node:crypto'

export function clean(value, max = 120) {
  return String(value || '').trim().slice(0, max)
}

export function normalizeEmail(value) {
  return clean(value, 160).toLowerCase()
}

export function normalizePhone(value) {
  return clean(value, 20).replace(/[^\d+]/g, '')
}

export function slugify(name) {
  const base = clean(name, 80)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 40)
  return `${base || 'restaurant'}-${crypto.randomBytes(3).toString('hex')}`
}

export function orderNumber() {
  return `ORD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
}

export function tableToken() {
  return crypto.randomBytes(9).toString('base64url')
}

export function resetToken() {
  return crypto.randomBytes(24).toString('hex')
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export function roundMoney(value) {
  return Math.round(Number(value) * 100) / 100
}

export function duplicateMessage(error) {
  if (error?.code !== 11000) return null
  const field = Object.keys(error.keyPattern || {})[0] || 'value'
  return `That ${field} is already in use`
}
