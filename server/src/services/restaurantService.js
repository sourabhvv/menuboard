import { Branch } from '../models/Branch.js'
import { Table } from '../models/Table.js'
import { User } from '../models/User.js'
import { ApiError } from '../utils/ApiError.js'
import { publicRestaurant, publicUser } from './authService.js'
import { clean, duplicateMessage, normalizePhone } from '../utils/text.js'

export async function updateRestaurant(restaurant, body) {
  const name = clean(body.name, 80)
  const phone = normalizePhone(body.phone)
  if (name.length < 2) throw new ApiError(400, 'Enter the restaurant name')
  if (!/^\+?\d{10,15}$/.test(phone)) throw new ApiError(400, 'Enter a valid phone number')

  restaurant.name = name
  restaurant.phone = phone
  restaurant.address = clean(body.address, 160)
  restaurant.city = clean(body.city, 80)
  try {
    await restaurant.save()
  } catch (error) {
    const message = duplicateMessage(error)
    if (message) throw new ApiError(409, message)
    throw error
  }
  return publicRestaurant(restaurant)
}

export async function listBranches(restaurantId) {
  return Branch.find({ restaurantId }).sort({ isDefault: -1, name: 1 })
}

export async function createBranch(restaurantId, body) {
  const name = clean(body.name, 80)
  if (name.length < 2) throw new ApiError(400, 'Enter a branch name')
  return Branch.create({
    restaurantId,
    name,
    address: clean(body.address, 160),
    isDefault: false,
  })
}

export async function updateBranch(restaurantId, branchId, body) {
  const branch = await Branch.findOne({ _id: branchId, restaurantId })
  if (!branch) throw new ApiError(404, 'Branch not found')
  const name = clean(body.name, 80)
  if (name.length < 2) throw new ApiError(400, 'Enter a branch name')
  branch.name = name
  branch.address = clean(body.address, 160)
  await branch.save()
  return branch
}

export async function deleteBranch(restaurantId, branchId) {
  const branch = await Branch.findOne({ _id: branchId, restaurantId })
  if (!branch) throw new ApiError(404, 'Branch not found')
  if (branch.isDefault) throw new ApiError(400, 'The main branch cannot be deleted')
  const tables = await Table.countDocuments({ branchId: branch._id })
  if (tables > 0) throw new ApiError(409, 'Move or delete this branch’s tables first')
  await branch.deleteOne()
}

export async function listStaff(restaurantId) {
  const staff = await User.find({ restaurantId }).sort({ createdAt: 1 })
  return staff.map(publicUser)
}

export async function createStaff(restaurantId, actor, body) {
  const name = clean(body.name, 80)
  const email = clean(body.email, 160).toLowerCase()
  const phone = normalizePhone(body.phone)
  const password = String(body.password || '')
  const role = body.role
  if (!['restaurant_staff', 'kitchen_staff'].includes(role)) {
    throw new ApiError(400, 'Choose a staff or kitchen role')
  }
  if (name.length < 2) throw new ApiError(400, 'Enter a name')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError(400, 'Enter a valid email')
  if (!/^\+?\d{10,15}$/.test(phone)) throw new ApiError(400, 'Enter a valid phone number')
  if (password.length < 8) throw new ApiError(400, 'Password must be at least 8 characters')

  const branchId = body.branchId || actor.branchId
  const branch = await Branch.findOne({ _id: branchId, restaurantId })
  if (!branch) throw new ApiError(400, 'Choose a branch')

  try {
    const user = await User.create({
      name,
      email,
      phone,
      password,
      role,
      restaurantId,
      branchId: branch._id,
    })
    return publicUser(user)
  } catch (error) {
    const message = duplicateMessage(error)
    if (message) throw new ApiError(409, message)
    throw error
  }
}

export async function assertBranch(restaurantId, branchId) {
  const branch = await Branch.findOne({ _id: branchId, restaurantId })
  if (!branch) throw new ApiError(400, 'Choose a branch')
  return branch
}

