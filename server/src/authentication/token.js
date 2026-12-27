import jwt from 'jsonwebtoken'

function getSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error('JWT_SECRET is required')
  }
  return secret
}

export function signAccessToken(userId) {
  return jwt.sign({ sub: String(userId) }, getSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  })
}

export function verifyAccessToken(token) {
  return jwt.verify(token, getSecret())
}
