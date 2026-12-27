import { ACCESS_COOKIE, accessCookieOptions } from '../authentication/cookies.js'
import {
  changePassword,
  forgotPassword,
  login,
  publicRestaurant,
  publicUser,
  register,
  resetPassword,
  updateAccount,
} from '../services/authService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

function sendSession(res, status, result) {
  res.cookie(ACCESS_COOKIE, result.token, accessCookieOptions())
  res.status(status).json({ user: result.user, restaurant: result.restaurant })
}

export const registerUser = asyncHandler(async (req, res) => {
  sendSession(res, 201, await register(req.body))
})

export const loginUser = asyncHandler(async (req, res) => {
  sendSession(res, 200, await login(req.body))
})

export const logoutUser = asyncHandler(async (_req, res) => {
  res.clearCookie(ACCESS_COOKIE, { ...accessCookieOptions(), maxAge: undefined })
  res.json({ ok: true })
})

export const currentUser = asyncHandler(async (req, res) => {
  res.json({ user: publicUser(req.user), restaurant: publicRestaurant(req.restaurant) })
})

export const updateCurrentUser = asyncHandler(async (req, res) => {
  const user = await updateAccount(req.user, req.body)
  res.json({ user })
})

export const updatePassword = asyncHandler(async (req, res) => {
  await changePassword(req.user._id, req.body)
  res.json({ ok: true })
})

export const requestPasswordReset = asyncHandler(async (req, res) => {
  res.json(await forgotPassword(req.body))
})

export const confirmPasswordReset = asyncHandler(async (req, res) => {
  await resetPassword(req.body)
  res.json({ ok: true })
})
