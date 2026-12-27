import { Branch } from '../models/Branch.js'
import { Restaurant } from '../models/Restaurant.js'
import { User } from '../models/User.js'
import { signAccessToken } from '../authentication/token.js'
import { ApiError } from '../utils/ApiError.js'
import {
  clean,
  duplicateMessage,
  hashToken,
  normalizeEmail,
  normalizePhone,
  resetToken,
  slugify,
} from '../utils/text.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    restaurantId: user.restaurantId,
    branchId: user.branchId,
  }
}

export function publicRestaurant(restaurant) {
  return {
    id: restaurant._id,
    name: restaurant.name,
    slug: restaurant.slug,
    email: restaurant.email,
    phone: restaurant.phone,
    status: restaurant.status,
    address: restaurant.address,
    city: restaurant.city,
  }
}

function assertPassword(password) {
  if (password.length < 8) throw new ApiError(400, 'Password must be at least 8 characters')
}

function assertIdentity({ name, email, phone, password }) {
  if (!name || name.length < 2) throw new ApiError(400, 'Enter a name')
  if (!EMAIL_PATTERN.test(email)) throw new ApiError(400, 'Enter a valid email')
  if (!/^\+?\d{10,15}$/.test(phone)) throw new ApiError(400, 'Enter a valid phone number')
  assertPassword(password)
}

export async function register(body) {
  const restaurantName = clean(body.restaurantName, 80)
  const name = clean(body.name, 80)
  const email = normalizeEmail(body.email)
  const phone = normalizePhone(body.phone)
  const password = String(body.password || '')

  if (restaurantName.length < 2) throw new ApiError(400, 'Enter the restaurant name')
  assertIdentity({ name, email, phone, password })

  let restaurant
  try {
    restaurant = await Restaurant.create({
      name: restaurantName,
      slug: slugify(restaurantName),
      email,
      phone,
      status: 'trial',
    })
  } catch (error) {
    const message = duplicateMessage(error)
    if (message) throw new ApiError(409, message)
    throw error
  }
  const branch = await Branch.create({
    restaurantId: restaurant._id,
    name: 'Main',
    address: '',
    isDefault: true,
  })

  try {
    const user = await User.create({
      name,
      email,
      phone,
      password,
      role: 'restaurant_admin',
      restaurantId: restaurant._id,
      branchId: branch._id,
    })
    return {
      user: publicUser(user),
      restaurant: publicRestaurant(restaurant),
      token: signAccessToken(user._id),
    }
  } catch (error) {
    await Branch.deleteOne({ _id: branch._id })
    await Restaurant.deleteOne({ _id: restaurant._id })
    const message = duplicateMessage(error)
    if (message) throw new ApiError(409, message)
    throw error
  }
}

export async function login(body) {
  const email = normalizeEmail(body.email)
  const password = String(body.password || '')
  if (!email || !password) throw new ApiError(400, 'Email and password are required')

  const user = await User.findOne({ email }).select('+password')
  if (!user) throw new ApiError(401, 'Invalid email or password')

  const matches = await user.comparePassword(password)
  if (!matches) throw new ApiError(401, 'Invalid email or password')

  const restaurant = await Restaurant.findById(user.restaurantId)
  if (!restaurant) throw new ApiError(401, 'Invalid email or password')
  if (restaurant.status === 'suspended') throw new ApiError(403, 'This restaurant is suspended')

  return {
    user: publicUser(user),
    restaurant: publicRestaurant(restaurant),
    token: signAccessToken(user._id),
  }
}

export async function updateAccount(user, body) {
  const name = clean(body.name, 80)
  const phone = normalizePhone(body.phone)
  if (name.length < 2) throw new ApiError(400, 'Enter a name')
  if (!/^\+?\d{10,15}$/.test(phone)) throw new ApiError(400, 'Enter a valid phone number')

  try {
    await User.updateOne({ _id: user._id }, { name, phone })
  } catch (error) {
    const message = duplicateMessage(error)
    if (message) throw new ApiError(409, message)
    throw error
  }
  user.name = name
  user.phone = phone
  return publicUser(user)
}

export async function changePassword(userId, body) {
  const currentPassword = String(body.currentPassword || '')
  const newPassword = String(body.newPassword || '')
  assertPassword(newPassword)

  const user = await User.findById(userId).select('+password')
  if (!user) throw new ApiError(401, 'Authentication required')
  const matches = await user.comparePassword(currentPassword)
  if (!matches) throw new ApiError(400, 'Current password is incorrect')

  user.password = newPassword
  await user.save()
}

export async function forgotPassword(body) {
  const email = normalizeEmail(body.email)
  if (!EMAIL_PATTERN.test(email)) throw new ApiError(400, 'Enter a valid email')

  const user = await User.findOne({ email })
  if (!user) throw new ApiError(404, 'No account uses that email')

  const token = resetToken()
  await User.updateOne(
    { _id: user._id },
    {
      resetPasswordTokenHash: hashToken(token),
      resetPasswordExpires: new Date(Date.now() + 60 * 60 * 1000),
    },
  )
  return { resetToken: token }
}

export async function resetPassword(body) {
  const token = clean(body.token, 80)
  const password = String(body.password || '')
  assertPassword(password)
  if (!token) throw new ApiError(400, 'Enter the reset code')

  const user = await User.findOne({
    resetPasswordTokenHash: hashToken(token),
    resetPasswordExpires: { $gt: new Date() },
  }).select('+password +resetPasswordTokenHash +resetPasswordExpires')

  if (!user) throw new ApiError(400, 'That reset code is invalid or expired')

  user.password = password
  user.resetPasswordTokenHash = undefined
  user.resetPasswordExpires = undefined
  await user.save()
}
