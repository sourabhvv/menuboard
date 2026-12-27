const configured = process.env.CLIENT_ORIGIN || 'http://localhost:5173'

export function isAllowedOrigin(origin) {
  if (!origin) return true
  if (origin === configured) return true
  let hostname = ''
  try {
    hostname = new URL(origin).hostname
  } catch {
    return false
  }
  const bare = hostname.replace(/^\[|\]$/g, '')
  if (bare === 'localhost' || bare === '127.0.0.1' || bare === '::1') return true
  if (bare.endsWith('.local')) return true
  if (/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(bare)) return true
  if (bare.includes(':')) return true
  return false
}
