const DAY_MS = 24 * 60 * 60 * 1000

export const ACCESS_COOKIE = 'accessToken'

export function accessCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: DAY_MS,
  }
}
